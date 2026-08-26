import {
  EXAM_TYPES,
  NATIONAL_EXAM_BY_CLASS,
  SUBJECTS,
  isCandidateClass,
  nationalExamForClass,
  papersFor,
  topicsFor,
  classInWords,
  type CurriculumId,
  type ExamTypeId,
  type LevelId,
  type NationalExamId,
  type Paper,
  type QuestionKind,
  type QuestionTemplate,
  type SectionTemplate,
  type Subject,
  type TermId,
} from "@/data/curriculum";
import { topicOrderFor } from "@/data/topic-orders";
import { specTableFor } from "@/data/topic-weights";
import { generalParts, matchingParts } from "@/data/general-bank";
import { MATH_SUBJECT_CODES, mathBuilders, type QPart } from "@/data/math-bank";
import { mulberry32, pick, shuffle, type Rand } from "@/lib/rand";
import { StemDeck } from "@/lib/stem-deck";
import { topicsMatch } from "@/lib/topic-match";

export type { QPart };

/**
 * Everything on the paper above the first question that a teacher may want to
 * word differently. The generator fills all of it from the class, subject and
 * exam type; these replace whatever it produced.
 *
 * A real Tanzanian mock paper is often issued by a council, zone or syndicate
 * rather than one school, and prints that body above the school name — see
 * docs/paper-headers.md — which is what `authority` is for.
 */
export interface HeaderOverrides {
  /** Lines printed above the school name, e.g. a regional consortium. */
  authority?: string[] | undefined;
  schoolName?: string | undefined;
  examLine?: string | undefined;
  paperCode?: string | undefined;
  subjectLine?: string | undefined;
  timeLabel?: string | undefined;
  yearLabel?: string | undefined;
  instructions?: string[] | undefined;
}

export interface GenerateConfig {
  level: LevelId;
  curriculum: CurriculumId;
  className: string;
  subjectCode: string;
  /** Which of the subject's papers to set, by paper code. */
  paperCode?: string | undefined;
  examType: ExamTypeId;
  schoolName: string;
  year: number;
  topics: string[];
  /** School term the paper covers; ignored by whole-syllabus exam types. */
  term?: TermId | undefined;
  seed: number;
  /** Questions supplied by the AI writer, keyed by "sectionIndex:questionIndex". */
  aiParts?: Record<string, QPart[]> | undefined;
  /** Header and instruction wording the teacher has replaced. */
  header?: HeaderOverrides | undefined;
}

export interface GeneratedQuestion {
  number: string;
  parts: QPart[];
  marks: number;
  topic: string;
  kind: QuestionKind;
  objective: boolean;
  compulsory?: boolean;
  ai?: boolean;
}

export interface GeneratedSection {
  name: string;
  instruction: string;
  marks: number;
  questions: GeneratedQuestion[];
}

export interface GeneratedPaper {
  /** Issuing body printed above the school name; usually empty. */
  authority: string[];
  schoolName: string;
  /**
   * The examination name as it is printed, with the class inside it —
   * "FORM FOUR MOCK EXAMINATION". Real papers never carry the class on a
   * separate line. See docs/paper-headers.md.
   */
  examLine: string;
  /** "Time: 3:00 Hours" and "Year: 2026", already worded for the medium. */
  timeLabel: string;
  yearLabel: string;
  /**
   * FTNA is answered on the question paper, so the assessment number is
   * printed above the header rather than after the instructions.
   */
  numberAtTop: boolean;
  subjectLine: string;
  paperCode: string;
  className: string;
  year: number;
  duration: number;
  totalMarks: number;
  nationalRef: string | null;
  /** The national examination whose format this paper follows. */
  nationalExam: NationalExamId;
  formatNote: string;
  medium: "en" | "sw";
  omrSheet: boolean;
  assessorGrid: boolean;
  practical: boolean;
  instructions: string[];
  sections: GeneratedSection[];
  /** Slots the paper is built from, so the AI writer can fill the same shape. */
  slotIndex: {
    key: string;
    topic: string;
    kind: string;
    marks: number;
    section: string;
    items?: number;
  }[];
}

/* ------------------------------------------------------------------ */
/* Paper resolution                                                    */
/* ------------------------------------------------------------------ */

export function subjectByCode(code: string): Subject | undefined {
  return SUBJECTS.find((s) => s.code === code);
}

export function availablePapers(
  subjectCode: string,
  className: string,
  curriculum: CurriculumId,
): Paper[] {
  const subject = subjectByCode(subjectCode);
  return subject ? papersFor(subject, className, curriculum) : [];
}

function resolvePaper(config: GenerateConfig, subject: Subject): Paper | undefined {
  const papers = papersFor(subject, config.className, config.curriculum);
  if (!papers.length) return undefined;
  return papers.find((p) => p.code === config.paperCode) ?? papers[0];
}

/* ------------------------------------------------------------------ */
/* Topic selection                                                     */
/* ------------------------------------------------------------------ */

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

/** Small stable string hash, so each paper of a subject seeds differently. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function topicMatches(topic: string, chosen: string[]) {
  if (!chosen.length) return true;
  const t = norm(topic);
  return chosen.some((c) => {
    const n = norm(c);
    return t.includes(n) || n.includes(t);
  });
}

/**
 * The pool a paper draws on: the class's topics, narrowed to whatever the
 * teacher picked, then narrowed again by the exam type's coverage. A shorter
 * exam takes a contiguous slice of the syllabus — a term's worth of teaching —
 * rather than always the opening topics, and which slice depends on the seed.
 */
function narrowPool(
  classTopics: string[],
  chosen: string[],
  coverage: number,
  term: TermId | undefined,
  r: Rand,
): string[] {
  let pool = classTopics.filter((t) => topicMatches(t, chosen));
  if (!pool.length) pool = classTopics;
  if (!pool.length) return ["the syllabus"];

  // A syllabus is taught in its published order, so a term is a contiguous run
  // of it. Tanzania runs two terms, so Term I is the first half of the year's
  // topics and Term II the second.
  if (term && !chosen.length && pool.length > 1) {
    const half = Math.ceil(pool.length / 2);
    const slice = term === 1 ? pool.slice(0, half) : pool.slice(half);
    return slice.length ? slice : pool;
  }

  if (coverage < 1 && !chosen.length && pool.length > 1) {
    const keep = Math.max(1, Math.round(pool.length * coverage));
    const start = pool.length > keep ? Math.floor(r() * (pool.length - keep + 1)) : 0;
    pool = pool.slice(start, start + keep);
  }
  return pool;
}

/**
 * Weights from NECTA's table of specifications, mapped onto the syllabus topic
 * names. A specification row sometimes covers several syllabus topics at once
 * ("Friction, Force and Pressure"), so its items are shared between whichever
 * topics it matches. Topics no row mentions keep the baseline weight of one.
 */
function weightsFor(subjectCode: string, nationalExam: NationalExamId, pool: string[]): number[] {
  const table = specTableFor(subjectCode);
  const rows =
    nationalExam === "csee"
      ? table?.csee
      : nationalExam === "ftna"
        ? table?.ftna
        : nationalExam === "acsee"
          ? table?.acsee
          : undefined;
  if (!rows || !rows.length) return pool.map(() => 1);

  const weights = pool.map(() => 0);
  for (const [rowTopic, items] of rows) {
    const hits: number[] = [];
    pool.forEach((topic, i) => {
      if (topicsMatch(rowTopic, topic)) hits.push(i);
    });
    if (!hits.length) continue;
    const share = items / hits.length;
    for (const i of hits) weights[i] = (weights[i] ?? 0) + share;
  }
  return weights.map((w) => (w > 0 ? w : 1));
}

/**
 * How many questions each topic gets, allocated by largest remainder so the
 * weights are honoured exactly rather than approached by sampling. The pool is
 * shuffled first, so when there are fewer slots than topics the ones that drop
 * out vary with the seed instead of always being the same tail.
 */
function weightedSequence(pool: string[], weights: number[], slots: number, r: Rand): string[] {
  if (!pool.length || slots <= 0) return [];

  const order = shuffle(
    r,
    pool.map((topic, i) => ({ topic, weight: weights[i] ?? 1 })),
  );
  const total = order.reduce((sum, o) => sum + o.weight, 0) || order.length;

  const exact = order.map((o) => (o.weight / total) * slots);
  const counts = exact.map(Math.floor);
  let left = slots - counts.reduce((a, b) => a + b, 0);
  const byRemainder = exact
    .map((e, i) => ({ i, frac: e - Math.floor(e) }))
    .sort((a, b) => b.frac - a.frac);
  for (const { i } of byRemainder) {
    if (left <= 0) break;
    counts[i] = (counts[i] ?? 0) + 1;
    left -= 1;
  }

  const sequence: string[] = [];
  order.forEach((o, i) => {
    for (let k = 0; k < (counts[i] ?? 0); k++) sequence.push(o.topic);
  });
  return shuffle(r, sequence.length ? sequence : order.map((o) => o.topic));
}

/** Total topic slots a paper needs — an objective question needs one per item. */
function slotsIn(sections: SectionTemplate[], questionScale: number): number {
  return sections.reduce(
    (total, section) =>
      total +
      scaleQuestions(section, questionScale).reduce(
        (n, q) => n + (q.kind === "objective" ? Math.max(1, q.items ?? 1) : 1),
        0,
      ),
    0,
  );
}

/**
 * Topics for one question. Objective questions carry one topic per item, the
 * way a real section A spans the syllabus across its ten multiple-choice items.
 */
function topicsForQuestion(
  template: QuestionTemplate,
  questionIndex: number,
  transcribed: string[] | undefined,
  next: () => string,
): string[] {
  const wanted = template.kind === "objective" ? Math.max(1, template.items ?? 1) : 1;
  const fixed = transcribed?.[questionIndex];
  if (fixed) return Array.from({ length: wanted }, () => fixed);
  return Array.from({ length: wanted }, () => next());
}

/* ------------------------------------------------------------------ */
/* Question content                                                    */
/* ------------------------------------------------------------------ */

const ROMAN = [
  "(i)",
  "(ii)",
  "(iii)",
  "(iv)",
  "(v)",
  "(vi)",
  "(vii)",
  "(viii)",
  "(ix)",
  "(x)",
  "(xi)",
  "(xii)",
];

/** One item of a question, from the curated Mathematics bank where there is one. */
/** Every piece of printed text in a question, so repeats can be spotted. */
function partTexts(parts: QPart[]): string[] {
  const out: string[] = [];
  for (const part of parts) {
    if (part.text) out.push(part.text.trim());
    for (const cue of part.listA ?? []) out.push(cue.trim());
  }
  return out;
}

function oneItem(
  subject: Subject,
  kind: QuestionKind,
  topic: string,
  template: QuestionTemplate,
  r: Rand,
  deck: StemDeck,
): QPart[] {
  if (MATH_SUBJECT_CODES.has(subject.code)) {
    const builders = mathBuilders(subject.level, topic, kind);
    // Maths questions carry their own numbers, so two draws from one builder
    // usually differ. Where they do not — a statistics question whose wording is
    // fixed — walk every builder once before accepting a repeat, rather than
    // trusting repeated random draws to find the one that is still unused.
    if (builders && builders.length) {
      for (const build of shuffle(r, [...builders])) {
        for (let attempt = 0; attempt < 3; attempt += 1) {
          const parts = build(r);
          // Check every part, not just the first: a repeated (b) inside an
          // otherwise new question is exactly what a candidate notices.
          const texts = partTexts(parts);
          if (texts.every((t) => deck.isFresh(t))) {
            texts.forEach((t) => deck.reserve(t));
            return parts;
          }
        }
      }
      // Every builder for this topic has already been used — a topic with one
      // fixed proof to set, allocated three questions. Rather than print it
      // twice, fall through to the family stems, which are still unspent.
    }
  }
  return generalParts(subject, kind, topic, r, deck, template.prompt);
}

function partsFor(
  subject: Subject,
  template: QuestionTemplate,
  topics: string[],
  r: Rand,
  classTopics: string[],
  deck: StemDeck,
): QPart[] {
  const primary = topics[0] ?? "the syllabus";

  // A matching question needs enough topics to offer a spare response; where a
  // class has too few, an ordinary question on the topic is set instead.
  if (template.kind === "matching") {
    const matching = matchingParts(subject, primary, template.items ?? 5, r, classTopics);
    if (matching) return matching;
    return oneItem(subject, "short", primary, template, r, deck);
  }

  // A multiple-choice question is a run of items, each on its own topic.
  if (template.kind === "objective" && topics.length > 1) {
    return topics.flatMap((t, i) =>
      oneItem(subject, "objective", t, template, r, deck).map((part, j) =>
        j === 0 ? { ...part, label: ROMAN[i] ?? `(${i + 1})` } : part,
      ),
    );
  }

  return oneItem(subject, template.kind, primary, template, r, deck);
}

/* ------------------------------------------------------------------ */
/* Paper building                                                      */
/* ------------------------------------------------------------------ */

/** Questions actually set in a section once the exam type has scaled it down. */
function scaleQuestions(section: SectionTemplate, questionScale: number): QuestionTemplate[] {
  if (questionScale >= 1) return section.questions;
  const answered = section.answer ?? section.questions.length;
  const keep = Math.max(1, Math.round(answered * questionScale));
  return section.questions.slice(0, keep);
}

export function generatePaper(config: GenerateConfig): GeneratedPaper | null {
  const subject = subjectByCode(config.subjectCode);
  if (!subject) return null;

  const paper = resolvePaper(config, subject);
  if (!paper) return null;

  const examType = EXAM_TYPES.find((e) => e.id === config.examType)!;
  const nationalExam = nationalExamForClass(config.className, config.curriculum);
  // Hash the paper code itself, not its length: "131/1" and "131/2" are the
  // same length, and seeding on that made both Physics papers examine the same
  // topics in the same order.
  const r = mulberry32(config.seed * 7919 + hash(paper.code) + hash(subject.code));

  // A candidate class writing a whole-syllabus paper draws on every year of the
  // course; every other paper draws only on what that class has been taught.
  const classTopics = topicsFor(subject, config.className, config.curriculum, {
    cumulative: examType.coverage >= 1 && isCandidateClass(config.className),
  });

  // One allocation serves the whole paper, so section B carries on where
  // section A stopped instead of restarting at the first topic. Question counts
  // per topic follow NECTA's table of specifications where there is one, and
  // the seed decides the order and which topics a short paper has to drop.
  const pool = narrowPool(
    classTopics,
    config.topics,
    examType.coverage,
    examType.termScoped ? config.term : undefined,
    r,
  );
  const rotation = weightedSequence(
    pool,
    weightsFor(subject.code, nationalExam, pool),
    slotsIn(paper.sections, examType.questionScale),
    r,
  );
  let cursor = 0;
  const nextTopic = () => rotation[cursor++ % rotation.length] ?? pool[0] ?? "the syllabus";

  // One deck for the whole paper: no question is set twice, in any section.
  const deck = new StemDeck();

  let counter = 0;
  const slotIndex: GeneratedPaper["slotIndex"] = [];

  const sections: GeneratedSection[] = paper.sections.map((section, si) => {
    const questions = scaleQuestions(section, examType.questionScale);
    // Papers transcribed from a real NECTA paper keep that paper's topic order.
    const transcribed =
      !config.topics.length && examType.coverage >= 1
        ? topicOrderFor(nationalExam, paper.code)?.[si]
        : undefined;

    const built: GeneratedQuestion[] = questions.map((template, qi) => {
      counter += 1;
      const key = `${si}:${qi}`;
      const questionTopics = topicsForQuestion(template, qi, transcribed, nextTopic);
      const topic = questionTopics.length > 1 ? questionTopics.join("; ") : questionTopics[0]!;
      const ai = config.aiParts?.[key];
      slotIndex.push({
        key,
        topic,
        kind: template.kind,
        marks: template.marks,
        section: section.name,
        ...(template.items ? { items: template.items } : {}),
      });
      return {
        number: `${counter}.`,
        parts:
          ai && ai.length ? ai : partsFor(subject, template, questionTopics, r, classTopics, deck),
        marks: template.marks,
        topic,
        kind: template.kind,
        objective: template.kind === "objective" || template.kind === "matching",
        ...(section.compulsoryFirst && qi === 0 ? { compulsory: true } : {}),
        ...(ai && ai.length ? { ai: true } : {}),
      };
    });

    // A choice section is worth only the questions the candidate answers.
    const answered = section.answer
      ? Math.min(Math.max(1, Math.round(section.answer * examType.questionScale)), built.length)
      : built.length;
    const marks = built
      .slice()
      .sort((a, b) => b.marks - a.marks)
      .slice(0, answered)
      .reduce((sum, q) => sum + q.marks, 0);

    return {
      name: section.name,
      instruction: rewriteInstruction(section, built.length, answered, examType.questionScale < 1),
      marks,
      questions: built,
    };
  });

  const totalMarks = sections.reduce((sum, s) => sum + s.marks, 0);
  const duration = examType.fullFormat
    ? paper.duration
    : Math.max(30, Math.round((paper.duration * examType.durationFactor) / 15) * 15);

  const over = config.header ?? {};
  const kept = <T>(value: T | undefined, fallback: T): T => value ?? fallback;

  return {
    authority: kept(over.authority, []),
    schoolName: kept(over.schoolName, config.schoolName || "EXAMSTZ SECONDARY SCHOOL"),
    ...(() => {
      const generated = headerLines(examType, config, subject, duration);
      return {
        examLine: kept(over.examLine, generated.examLine),
        timeLabel: kept(over.timeLabel, generated.timeLabel),
        yearLabel: kept(over.yearLabel, generated.yearLabel),
      };
    })(),
    subjectLine: kept(over.subjectLine, paper.name),
    paperCode: kept(over.paperCode, paper.code),
    className: config.className,
    year: config.year,
    duration,
    totalMarks,
    nationalRef: NATIONAL_EXAM_BY_CLASS[config.className] ?? null,
    nationalExam,
    formatNote: paper.note ?? formatNoteFor(nationalExam, subject, paper),
    medium: subject.medium === "sw" ? "sw" : "en",
    omrSheet: Boolean(paper.omrSheet) && examType.fullFormat,
    assessorGrid: Boolean(paper.assessorGrid),
    numberAtTop: Boolean(paper.assessorGrid),
    practical: Boolean(paper.practical),
    instructions: kept(
      over.instructions,
      buildInstructions(paper, subject, sections, examType.fullFormat, totalMarks),
    ),
    sections,
    slotIndex,
  };
}

/**
 * The three lines above the instructions, worded the way real papers word them.
 * Terminal and mid-term papers cover one term, and say so; whole-year papers do
 * not mention a term at all.
 */
function headerLines(
  examType: (typeof EXAM_TYPES)[number],
  config: GenerateConfig,
  subject: Subject,
  duration: number,
): { examLine: string; timeLabel: string; yearLabel: string } {
  const sw = subject.medium === "sw";
  const cls = classInWords(config.className, sw ? "sw" : "en");
  const name = sw ? examType.headerNameSw : examType.headerName;

  // English puts the class first ("FORM FOUR MOCK EXAMINATION"); Kiswahili puts
  // it after ("MTIHANI WA MOCK KIDATO CHA NNE").
  let examLine = sw ? `${name} ${cls}` : `${cls} ${name}`;
  if (examType.termScoped && config.term) {
    const term = config.term === 1 ? "I" : "II";
    examLine += sw ? ` — MUHULA WA ${term}` : ` — TERM ${term}`;
  }

  return {
    examLine,
    timeLabel: timeLabelFor(duration, sw),
    yearLabel: sw ? `Mwaka: ${config.year}` : `Year: ${config.year}`,
  };
}

function formatNoteFor(nationalExam: NationalExamId, subject: Subject, paper: Paper) {
  const label: Record<NationalExamId, string> = {
    sfna: "SFNA",
    psle: "PSLE",
    ftna: "FTNA",
    csee: "CSEE",
    acsee: "ACSEE",
  };
  return `${label[nationalExam]} format for ${paper.code} ${subject.name}.`;
}

/** Keeps a choice section's rubric honest when the exam type has trimmed it. */
function rewriteInstruction(
  section: SectionTemplate,
  set: number,
  answered: number,
  trimmed: boolean,
): string {
  if (!trimmed || !section.answer) return section.instruction;
  if (answered >= set) return "Answer ALL questions in this section.";
  return `Answer ${answered} question${answered > 1 ? "s" : ""} from this section.`;
}

// NECTA writes counts as "fourteen (14)". The table runs to twenty because a
// full CSEE paper can set more than ten questions.
const WORDS = [
  "",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
];
const count = (n: number) => (WORDS[n] ? `${WORDS[n]} (${n})` : `${n}`);

function buildInstructions(
  paper: Paper,
  subject: Subject,
  sections: GeneratedSection[],
  fullFormat: boolean,
  totalMarks: number,
): string[] {
  if (paper.instructions && fullFormat) return paper.instructions;

  const sw = subject.medium === "sw";
  const totalSet = sections.reduce((n, s) => n + s.questions.length, 0);
  const named = sections.filter((s) => s.name).length;

  // NECTA names the sections rather than counting them: "This paper consists of
  // sections A and B with a total of fourteen (14) questions."
  // Section names arrive as "SECTION A" or "SEHEMU A"; the instruction supplies
  // the word itself, so only the letter is wanted here.
  const names = sections
    .filter((s) => s.name)
    .map((s) => s.name.replace(/^(SECTION|SEHEMU)\s+/i, ""));
  const list = (items: string[], and: string) =>
    items.length > 1
      ? `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`
      : items[0];

  const head = sw
    ? named > 1
      ? `Karatasi hii ina sehemu ${list(names, "na")} zenye jumla ya maswali ${totalSet}.`
      : `Karatasi hii ina jumla ya maswali ${totalSet}.`
    : named > 1
      ? `This paper consists of sections ${list(names, "and")} with a total of ${count(totalSet)} questions.`
      : `This paper consists of ${count(totalSet)} question${totalSet > 1 ? "s" : ""}.`;

  const body = sw
    ? [
        head,
        "Jibu maswali kama ulivyoelekezwa katika kila sehemu.",
        `Karatasi hii ina jumla ya alama ${totalMarks}.`,
        "Onesha kazi zako zote kwa uwazi.",
        "Andika kwa wino wa buluu au mweusi, isipokuwa michoro ambayo itachorwa kwa penseli.",
        "Simu za mkononi na vitu vyovyote visivyoruhusiwa havitakiwi katika chumba cha mtihani.",
        "Andika Namba yako ya Mtihani katika kila ukurasa wa kijitabu chako cha kujibia.",
      ]
    : [
        head,
        "Answer the questions as instructed in each section.",
        `This paper carries a total of ${totalMarks} marks.`,
        paper.practical
          ? "Carry out the tasks as instructed and record your observations clearly."
          : "All necessary working and answers for each question must be shown clearly.",
        "All writing must be in blue or black ink, except drawings which must be in pencil.",
        "Cellular phones and any unauthorised materials are not allowed in the examination room.",
        "Write your Examination Number on every page of your answer booklet(s).",
      ];

  if (paper.omrSheet) {
    body.splice(
      2,
      0,
      sw
        ? "Jaza majibu ya maswali ya kuchagua katika fomu maalum ya kujibia (OMR) kwa penseli ya HB."
        : "Shade the letter of the correct answer on the special answer sheet (OMR) using an HB pencil.",
    );
  }
  return body;
}

export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} Minutes`;
  return `${h}:${String(m).padStart(2, "0")} Hours`;
}

/**
 * The header's time line. NECTA writes "Time: 2:30 Hours"; a Kiswahili-medium
 * paper writes "Muda: Saa 2:30" for hours but "Muda: Dakika 45" for a short
 * test, so the unit cannot simply be prefixed.
 */
function timeLabelFor(minutes: number, sw: boolean): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!sw) return `Time: ${formatDuration(minutes)}`;
  return h ? `Muda: Saa ${h}:${String(m).padStart(2, "0")}` : `Muda: Dakika ${m}`;
}
