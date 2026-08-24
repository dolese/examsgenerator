import {
  EXAM_TYPES,
  NATIONAL_EXAM_BY_CLASS,
  SUBJECTS,
  type ExamTypeId,
  type LevelId,
  type Subject,
} from "@/data/curriculum";
import {
  blueprintsFor,
  blueprintByKey,
  type Blueprint,
  type BlueprintSection,
  type Slot,
} from "@/data/blueprints";
import { generalParts } from "@/data/general-bank";
import { mathBuilders, type QPart } from "@/data/math-bank";
import { mulberry32, pick, type Rand } from "@/lib/rand";

export type { QPart };

export interface GenerateConfig {
  level: LevelId;
  className: string;
  subjectCode: string;
  blueprintKey?: string | undefined;
  examType: ExamTypeId;
  schoolName: string;
  year: number;
  topics: string[];
  seed: number;
  /** Questions supplied by the AI writer, keyed by "sectionIndex:slotIndex". */
  aiParts?: Record<string, QPart[]> | undefined;
}

export interface GeneratedQuestion {
  number: string;
  parts: QPart[];
  marks: number;
  topic: string;
  objective: boolean;
  ai?: boolean;
}

export interface GeneratedSection {
  name: string;
  instruction: string;
  marks: number;
  kind: string;
  questions: GeneratedQuestion[];
}

export interface GeneratedPaper {
  schoolName: string;
  title: string;
  subjectLine: string;
  paperCode: string;
  className: string;
  year: number;
  duration: number;
  totalMarks: number;
  nationalRef: string | null;
  formatNote: string;
  omrSheet: boolean;
  assessorGrid: boolean;
  instructions: string[];
  sections: GeneratedSection[];
  /** Slots the paper is built from, so the AI writer can fill the same shape. */
  slotIndex: { key: string; topic: string; kind: string; marks: number }[];
}

/* ------------------------------------------------------------------ */
/* Blueprint resolution                                                */
/* ------------------------------------------------------------------ */

/** Subjects without a transcribed national paper fall back to their NECTA section shape. */
function deriveBlueprint(subject: Subject, className: string): Blueprint {
  let cursor = 0;
  const topics = subject.topics.length ? subject.topics : ["the syllabus"];
  const sections: BlueprintSection[] = subject.sections.map((tpl) => ({
    name: tpl.name,
    instruction: tpl.instruction,
    kind: tpl.questionType,
    choose: tpl.answerAll ? undefined : Math.max(1, Math.round(tpl.questions * 0.6)),
    slots: Array.from({ length: tpl.questions }, () => {
      const topic = topics[cursor % topics.length]!;
      cursor += 1;
      return { topic, marks: tpl.marksPerQuestion } satisfies Slot;
    }),
  }));

  return {
    key: `${subject.code}-derived`,
    subjectCode: subject.code,
    level: subject.level,
    classNames: [className],
    paperCode: subject.code,
    paperName: subject.name.toUpperCase(),
    duration: subject.duration,
    instructions: [
      `This paper consists of ${sections.length} section${sections.length > 1 ? "s" : ""}.`,
      "Answer the questions as instructed in each section.",
      "All necessary working and answers for each question must be shown clearly.",
      "All writing must be in blue or black ink, except drawings which must be in pencil.",
      "Cellular phones and any unauthorised materials are not allowed in the examination room.",
      "Write your Examination Number on every page of your answer booklet(s).",
    ],
    sections,
    sourceNote: `NECTA section structure for ${subject.code} ${subject.name}.`,
  };
}

export function availableBlueprints(subjectCode: string, className: string): Blueprint[] {
  const found = blueprintsFor(subjectCode, className);
  if (found.length) return found;
  const subject = SUBJECTS.find((s) => s.code === subjectCode);
  return subject ? [deriveBlueprint(subject, className)] : [];
}

function resolveBlueprint(config: GenerateConfig, subject: Subject): Blueprint {
  if (config.blueprintKey) {
    const explicit = blueprintByKey(config.blueprintKey);
    if (explicit) return explicit;
  }
  return availableBlueprints(subject.code, config.className)[0] ?? deriveBlueprint(subject, config.className);
}

/* ------------------------------------------------------------------ */
/* Paper building                                                      */
/* ------------------------------------------------------------------ */

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

function slotMatchesTopics(slot: Slot, topics: string[]) {
  if (!topics.length) return true;
  const st = norm(slot.topic);
  return topics.some((t) => {
    const nt = norm(t);
    return st.includes(nt) || nt.includes(st);
  });
}

function partsForSlot(
  level: LevelId,
  subjectCode: string,
  kind: string,
  slot: Slot,
  r: Rand,
): QPart[] {
  const builders = mathBuilders(level, slot.topic, kind);
  if (builders && builders.length) return pick(r, builders)(r);
  return generalParts(kind, slot.topic, r);
}

export function generatePaper(config: GenerateConfig): GeneratedPaper {
  const subject = SUBJECTS.find((s) => s.code === config.subjectCode)!;
  const examType = EXAM_TYPES.find((e) => e.id === config.examType)!;
  const blueprint = resolveBlueprint(config, subject);
  const r = mulberry32(config.seed * 7919 + blueprint.key.length);

  const full = examType.scale >= 1;
  let counter = 0;
  const slotIndex: GeneratedPaper["slotIndex"] = [];

  const sections: GeneratedSection[] = blueprint.sections.map((section, si) => {
    // Topic filter first, then scale down for shorter exam types.
    let slots = section.slots.filter((s) => slotMatchesTopics(s, config.topics));
    if (!slots.length) slots = section.slots;
    if (!full) {
      const keep = Math.max(1, Math.round(slots.length * examType.scale));
      slots = slots.slice(0, keep);
    }

    const questions: GeneratedQuestion[] = slots.map((slot, qi) => {
      counter += 1;
      const key = `${si}:${qi}`;
      const ai = config.aiParts?.[key];
      slotIndex.push({ key, topic: slot.topic, kind: section.kind, marks: slot.marks });
      return {
        number: `${counter}.`,
        parts: ai && ai.length ? ai : partsForSlot(blueprint.level, subject.code, section.kind, slot, r),
        marks: slot.marks,
        topic: slot.topic,
        objective: section.kind === "objective",
        ai: Boolean(ai && ai.length),
      };
    });

    const answered = section.choose ? Math.min(section.choose, questions.length) : questions.length;
    const perQuestion = questions[0]?.marks ?? 0;
    const marks = section.choose
      ? answered * perQuestion
      : questions.reduce((sum, q) => sum + q.marks, 0);

    return {
      name: section.name,
      instruction: section.instruction,
      kind: section.kind,
      marks,
      questions,
    };
  });

  const totalMarks = sections.reduce((sum, s) => sum + s.marks, 0);
  const duration = full
    ? blueprint.duration
    : Math.max(30, Math.round((blueprint.duration * examType.durationFactor) / 15) * 15);

  const nationalRef = NATIONAL_EXAM_BY_CLASS[config.className] ?? null;

  return {
    schoolName: config.schoolName || "EXAMSTZ SECONDARY SCHOOL",
    title: `${examType.name.toUpperCase()} — ${config.year}`,
    subjectLine: blueprint.paperName,
    paperCode: blueprint.paperCode,
    className: config.className,
    year: config.year,
    duration,
    totalMarks,
    nationalRef,
    formatNote: blueprint.sourceNote,
    omrSheet: Boolean(blueprint.omrSheet) && full,
    assessorGrid: Boolean(blueprint.assessorGrid),
    instructions: buildInstructions(blueprint, sections, duration, full),
    sections,
    slotIndex,
  };
}

function buildInstructions(
  blueprint: Blueprint,
  sections: GeneratedSection[],
  duration: number,
  full: boolean,
) {
  if (full) return blueprint.instructions;

  const total = sections.reduce((n, s) => n + s.questions.length, 0);
  const shortened = [
    sections.length > 1
      ? `This paper consists of ${sections.length} sections with a total of ${total} questions.`
      : `This paper consists of ${total} question${total > 1 ? "s" : ""}.`,
    "Answer all questions unless instructed otherwise.",
    ...blueprint.instructions.slice(2),
  ];
  return [...shortened, `Time allowed: ${formatDuration(duration)}.`];
}

export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} Minutes`;
  return `${h}:${String(m).padStart(2, "0")} Hours`;
}
