// ExamsTZ curriculum model.
//
// Two curricula are live in Tanzanian schools at the same time, so every
// subject declares which of them it belongs to:
//
//  - "revised" — Education and Training Policy 2014 (2023 Edition) and the TIE
//    2023 syllabi. Primary Standard I–VI (SFNA already on the new format since
//    2025) and Ordinary Secondary Form I–IV, split into a General Education and
//    a Vocational Education stream. FTNA moves to it from 2026.
//  - "old" — the syllabi still examined at PSLE (Standard VII), CSEE (Form IV)
//    and ACSEE (Form VI), because NECTA has not reissued those formats.
//
// Paper shapes are transcribed from NECTA's own approved format booklets.
// See docs/necta-exam-formats.md and docs/revised-curriculum-2023-subjects.md
// for the sources behind every number in this file.

import { isRecurring, stagesFor } from "@/data/syllabus-topics";

export type LevelId = "primary" | "olevel" | "alevel";
export type CurriculumId = "revised" | "old";
export type StreamId = "general" | "vocational";
export type NationalExamId = "sfna" | "psle" | "ftna" | "csee" | "acsee";
/** Tanzania runs two school terms a year. */
export type TermId = 1 | 2;

export type QuestionKind =
  "objective" | "matching" | "short" | "structured" | "essay" | "practical";

/* ------------------------------------------------------------------ */
/* Paper shapes                                                        */
/* ------------------------------------------------------------------ */

export interface QuestionTemplate {
  kind: QuestionKind;
  /** Marks carried by the whole question. */
  marks: number;
  /** Items inside one objective or matching question. */
  items?: number;
  /** Overrides the section instruction for this single question. */
  prompt?: string;
}

export interface SectionTemplate {
  name: string;
  instruction: string;
  questions: QuestionTemplate[];
  /** How many questions the candidate answers. Defaults to all of them. */
  answer?: number;
  /** True when the first question of a choice section is compulsory. */
  compulsoryFirst?: boolean;
}

export interface Paper {
  code: string;
  name: string;
  /** Minutes. */
  duration: number;
  practical?: boolean;
  omrSheet?: boolean;
  assessorGrid?: boolean;
  /** Verbatim instruction block; a standard one is built when absent. */
  instructions?: string[];
  sections: SectionTemplate[];
  note?: string;
}

export interface Subject {
  code: string;
  name: string;
  swahili?: string;
  level: LevelId;
  /** Curricula this subject belongs to — several subjects survived the reform. */
  curricula: CurriculumId[];
  /** Ordinary secondary only. */
  stream?: StreamId;
  compulsory?: boolean;
  /** Papers set and answered in Kiswahili. */
  medium?: "sw";
  /** Paper shapes, keyed by the national examination that defines them. */
  papers: Partial<Record<NationalExamId, Paper[]>>;
  topics: string[];
}

/* ------------------------------------------------------------------ */
/* Paper template helpers                                              */
/* ------------------------------------------------------------------ */

const rep = (n: number, kind: QuestionKind, marks: number): QuestionTemplate[] =>
  Array.from({ length: n }, () => ({ kind, marks }));

const mc = (items: number, marksPerItem = 1): QuestionTemplate => ({
  kind: "objective",
  marks: items * marksPerItem,
  items,
});

const matching = (items: number): QuestionTemplate => ({
  kind: "matching",
  marks: items,
  items,
});

const items = (
  kind: QuestionKind,
  count: number,
  marksPerItem: number,
  prompt?: string,
): QuestionTemplate => ({
  kind,
  marks: count * marksPerItem,
  items: count,
  ...(prompt ? { prompt } : {}),
});

/** CSEE theory paper — 11 questions set, 10 answered, 100 marks, 3 hours. */
const cseeTheory = (
  code: string,
  name: string,
  sectionC: QuestionKind = "essay",
  opts: { compulsoryEssay?: boolean } = {},
): Paper => ({
  code,
  name,
  duration: 180,
  sections: [
    {
      name: "SECTION A",
      instruction: "Answer ALL questions in this section.",
      questions: [mc(10), matching(6)],
    },
    {
      name: "SECTION B",
      instruction: "Answer ALL questions in this section.",
      questions: rep(6, "short", 9),
    },
    {
      name: "SECTION C",
      instruction: opts.compulsoryEssay
        ? "Answer TWO (02) questions from this section. Question number 9 is compulsory."
        : "Answer TWO (02) questions from this section.",
      questions: rep(3, sectionC, 15),
      answer: 2,
      ...(opts.compulsoryEssay ? { compulsoryFirst: true } : {}),
    },
  ],
});

/** Same shape, set in Kiswahili. */
const cseeTheorySw = (
  code: string,
  name: string,
  opts: { compulsoryEssay?: boolean } = {},
): Paper => ({
  code,
  name,
  duration: 180,
  sections: [
    {
      name: "SEHEMU A",
      instruction: "Jibu maswali YOTE katika sehemu hii.",
      questions: [mc(10), matching(6)],
    },
    {
      name: "SEHEMU B",
      instruction: "Jibu maswali YOTE katika sehemu hii.",
      questions: rep(6, "short", 9),
    },
    {
      name: "SEHEMU C",
      instruction: opts.compulsoryEssay
        ? "Jibu maswali MAWILI (02) kutoka sehemu hii. Swali la 9 ni la lazima."
        : "Jibu maswali MAWILI (02) kutoka sehemu hii.",
      questions: rep(3, "essay", 15),
      answer: 2,
      ...(opts.compulsoryEssay ? { compulsoryFirst: true } : {}),
    },
  ],
});

/** CSEE science practical — 2 questions of 25 marks, 2:30. */
const cseePractical = (code: string, name: string): Paper => ({
  code,
  name,
  duration: 150,
  practical: true,
  sections: [
    {
      name: "",
      instruction: "Answer ALL questions in this paper.",
      questions: rep(2, "practical", 25),
    },
  ],
  note: "Issued as alternatives A, B and C depending on the number of candidates.",
});

/** FTNA theory paper under the revised curriculum — 10 questions, all compulsory, 2:30. */
const ftnaTheory = (code: string, name: string, sectionC: QuestionKind = "essay"): Paper => ({
  code,
  name,
  duration: 150,
  sections: [
    {
      name: "SECTION A",
      instruction: "Answer ALL questions in this section.",
      questions: [mc(10), matching(5)],
    },
    {
      name: "SECTION B",
      instruction: "Answer ALL questions in this section.",
      questions: rep(7, "short", 10),
    },
    {
      name: "SECTION C",
      instruction: "Answer the question in this section.",
      questions: [{ kind: sectionC, marks: 15 }],
    },
  ],
});

const ftnaTheorySw = (code: string, name: string): Paper => ({
  code,
  name,
  duration: 150,
  sections: [
    {
      name: "SEHEMU A",
      instruction: "Jibu maswali YOTE katika sehemu hii.",
      questions: [mc(10), matching(5)],
    },
    {
      name: "SEHEMU B",
      instruction: "Jibu maswali YOTE katika sehemu hii.",
      questions: rep(7, "short", 10),
    },
    {
      name: "SEHEMU C",
      instruction: "Jibu swali lililo katika sehemu hii.",
      questions: [{ kind: "essay", marks: 15 }],
    },
  ],
});

/**
 * FTNA "business" shape — 9 questions: A 15, B 4 x 10, C 3 x 15.
 * Used by 062 Book Keeping and 065 Business Studies.
 */
const ftnaBusiness = (code: string, name: string, sectionCLabel: string): Paper => ({
  code,
  name,
  duration: 150,
  sections: [
    {
      name: "SECTION A",
      instruction: "Answer ALL questions in this section.",
      questions: [mc(10), matching(5)],
    },
    {
      name: "SECTION B",
      instruction: "Answer ALL questions in this section.",
      questions: rep(4, "short", 10),
    },
    {
      name: "SECTION C",
      instruction: sectionCLabel,
      questions: rep(3, "structured", 15),
    },
  ],
});

/** Vocational-stream practical — one task, assessed on performance and product. */
const vocPractical = (code: string, name: string, duration = 180): Paper => ({
  code,
  name,
  duration,
  practical: true,
  sections: [
    {
      name: "",
      instruction:
        "Perform the task given. You will be assessed on your direct performance and on the finished product.",
      questions: [{ kind: "practical", marks: 100 }],
    },
  ],
  note: "Assessed in two stages: direct performance assessment and product assessment.",
});

/** PSLE paper — 40 multiple choice + 5 short answer, 50 marks, OMR answered. */
const pslePaper = (code: string, name: string, duration: number, sw = false): Paper => ({
  code,
  name,
  duration,
  omrSheet: true,
  sections: [
    {
      name: sw ? "SEHEMU A" : "SECTION A",
      instruction: sw
        ? "Jibu maswali YOTE. Chagua jibu sahihi kisha ujaze kwenye fomu ya OMR."
        : "Answer ALL questions. Shade the letter of the correct answer on the OMR form.",
      questions: rep(40, "objective", 1),
    },
    {
      name: sw ? "SEHEMU B" : "SECTION B",
      instruction: sw
        ? "Jibu maswali YOTE. Andika majibu katika nafasi uliyoachiwa."
        : "Answer ALL questions. Write your answers in the space provided.",
      questions: rep(5, "short", 2),
    },
  ],
});

/* ------------------------------------------------------------------ */
/* Levels                                                              */
/* ------------------------------------------------------------------ */

export interface Level {
  id: LevelId;
  name: string;
  swahili: string;
  nationalExams: string[];
  description: string;
}

export const LEVELS: Level[] = [
  {
    id: "primary",
    name: "Primary School",
    swahili: "Elimu ya Msingi",
    nationalExams: ["SFNA (Standard IV)", "PSLE (Standard VII)"],
    description:
      "Under the revised curriculum primary runs six years, Standard I–VI, with the Standard IV national assessment (SFNA) already on the new competence-based format. Standard VII and the PSLE continue for the cohorts still on the old curriculum.",
  },
  {
    id: "olevel",
    name: "Ordinary Level",
    swahili: "Kidato cha 1 - 4",
    nationalExams: ["FTNA (Form II)", "CSEE (Form IV)"],
    description:
      "Four-year secondary cycle. The revised curriculum splits it into a General Education stream and a Vocational Education stream, assessed by FTNA in Form II from 2026. CSEE is still set on the old syllabi.",
  },
  {
    id: "alevel",
    name: "Advanced Level",
    swahili: "Kidato cha 5 - 6",
    nationalExams: ["ACSEE (Form VI)"],
    description:
      "Two-year specialised cycle built on subject combinations. ACSEE has not yet moved to the revised curriculum — the 2026 examination is still set on the old syllabi and still carries General Studies.",
  },
];

const PRIMARY_REVISED_CLASSES = [
  "Standard I",
  "Standard II",
  "Standard III",
  "Standard IV",
  "Standard V",
  "Standard VI",
];
const PRIMARY_OLD_CLASSES = [...PRIMARY_REVISED_CLASSES, "Standard VII"];
const OLEVEL_CLASSES = ["Form I", "Form II", "Form III", "Form IV"];
const ALEVEL_CLASSES = ["Form V", "Form VI"];

/**
 * Class names as a paper writes them: "FORM FOUR", not "Form IV". Every real
 * header spells the class out in words inside the examination name — see
 * docs/paper-headers.md.
 */
const CLASS_WORDS: Record<string, [en: string, sw: string]> = {
  "Standard I": ["STANDARD ONE", "DARASA LA KWANZA"],
  "Standard II": ["STANDARD TWO", "DARASA LA PILI"],
  "Standard III": ["STANDARD THREE", "DARASA LA TATU"],
  "Standard IV": ["STANDARD FOUR", "DARASA LA NNE"],
  "Standard V": ["STANDARD FIVE", "DARASA LA TANO"],
  "Standard VI": ["STANDARD SIX", "DARASA LA SITA"],
  "Standard VII": ["STANDARD SEVEN", "DARASA LA SABA"],
  "Form I": ["FORM ONE", "KIDATO CHA KWANZA"],
  "Form II": ["FORM TWO", "KIDATO CHA PILI"],
  "Form III": ["FORM THREE", "KIDATO CHA TATU"],
  "Form IV": ["FORM FOUR", "KIDATO CHA NNE"],
  "Form V": ["FORM FIVE", "KIDATO CHA TANO"],
  "Form VI": ["FORM SIX", "KIDATO CHA SITA"],
};

export function classInWords(className: string, medium: "en" | "sw" = "en"): string {
  const pair = CLASS_WORDS[className];
  if (!pair) return className.toUpperCase();
  return medium === "sw" ? pair[1] : pair[0];
}

export function classesFor(level: LevelId, curriculum: CurriculumId): string[] {
  if (level === "primary")
    return curriculum === "revised" ? PRIMARY_REVISED_CLASSES : PRIMARY_OLD_CLASSES;
  if (level === "olevel") return OLEVEL_CLASSES;
  return ALEVEL_CLASSES;
}

/**
 * The national examination whose format a class follows. Form I borrows the
 * FTNA shape and Form III the CSEE shape, because neither sits a national paper
 * of its own — which is exactly what published school paper series do.
 */
export function nationalExamForClass(className: string, curriculum: CurriculumId): NationalExamId {
  if (className.startsWith("Standard")) {
    if (curriculum === "revised") return "sfna";
    return ["Standard I", "Standard II", "Standard III", "Standard IV"].includes(className)
      ? "sfna"
      : "psle";
  }
  if (["Form I", "Form II"].includes(className)) return "ftna";
  if (["Form III", "Form IV"].includes(className)) return "csee";
  return "acsee";
}

/**
 * The national examination actually sat by this class, if any. Standard VI is
 * the final primary year under the revised curriculum, but NECTA has not
 * published an assessment format for it, so it is deliberately absent here.
 */
export const NATIONAL_EXAM_BY_CLASS: Record<string, string> = {
  "Standard IV": "SFNA",
  "Standard VII": "PSLE",
  "Form II": "FTNA",
  "Form IV": "CSEE",
  "Form VI": "ACSEE",
};

/* ------------------------------------------------------------------ */
/* Examination types                                                   */
/* ------------------------------------------------------------------ */

export type ExamTypeId =
  "test" | "midterm" | "terminal" | "annual" | "premock" | "mock" | "prenecta";

export interface ExamType {
  id: ExamTypeId;
  name: string;
  swahili: string;
  /**
   * How the paper titles itself, which is not the same as what we call it in
   * the interface. Real papers write "PRE-NATIONAL EXAMINATION" rather than
   * "Pre-NECTA Examination", and "MONTHLY TEST" rather than "Weekly / Monthly
   * Test". See docs/paper-headers.md.
   */
  headerName: string;
  headerNameSw: string;
  purpose: string;
  /**
   * Fraction of the national question count actually set. Terminal, annual,
   * pre-mock, mock and pre-NECTA papers are written in the full national
   * format — only tests and mid-terms genuinely set fewer questions.
   */
  questionScale: number;
  /** Fraction of the national duration. */
  durationFactor: number;
  /** Fraction of the syllabus the paper draws on. */
  coverage: number;
  /** True when the paper keeps the complete national format. */
  fullFormat: boolean;
  /** Written only by classes sitting a national examination that year. */
  candidateOnly?: boolean;
  /** Covers one term rather than the year, so the paper can be scoped to it. */
  termScoped?: boolean;
  setBy: string;
  when: string;
  levels: LevelId[];
}

export const EXAM_TYPES: ExamType[] = [
  {
    id: "test",
    name: "Weekly / Monthly Test",
    swahili: "Jaribio",
    headerName: "MONTHLY TEST",
    headerNameSw: "JARIBIO LA MWEZI",
    purpose:
      "Short formative check on the one or two topics just taught. Free-standing — it does not follow the national format.",
    questionScale: 0.2,
    durationFactor: 0.3,
    coverage: 0.15,
    fullFormat: false,
    termScoped: true,
    setBy: "Subject teacher",
    when: "Every 2-4 weeks",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "midterm",
    name: "Mid-Term Examination",
    swahili: "Mtihani wa Katikati ya Muhula",
    headerName: "MID-TERM EXAMINATION",
    headerNameSw: "MTIHANI WA KATIKATI YA MUHULA",
    purpose:
      "Half-length paper on roughly half the term's syllabus, keeping the section pattern of the national format.",
    questionScale: 0.5,
    durationFactor: 0.6,
    coverage: 0.5,
    fullFormat: false,
    termScoped: true,
    setBy: "School",
    when: "Week 6-8 of the term",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "terminal",
    name: "Terminal Examination",
    swahili: "Mtihani wa Muhula",
    headerName: "TERMINAL EXAMINATION",
    headerNameSw: "MTIHANI WA MUHULA",
    purpose: "End-of-term paper in the full national format, drawing only on the term's syllabus.",
    questionScale: 1,
    durationFactor: 1,
    coverage: 0.65,
    fullFormat: true,
    termScoped: true,
    setBy: "School or ward cluster",
    when: "End of Term I or Term II",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "annual",
    name: "Annual Examination",
    swahili: "Mtihani wa Mwaka",
    headerName: "ANNUAL EXAMINATION",
    headerNameSw: "MTIHANI WA MWAKA",
    purpose: "Full-year promotional paper in the complete national format.",
    questionScale: 1,
    durationFactor: 1,
    coverage: 1,
    fullFormat: true,
    setBy: "School or district",
    when: "November / December",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "premock",
    name: "Pre-Mock Examination",
    swahili: "Mtihani wa Kabla ya Mock",
    headerName: "PRE-MOCK EXAMINATION",
    headerNameSw: "MTIHANI WA KABLA YA MOCK",
    purpose:
      "First full-format rehearsal for candidate classes, usually set at district or regional level.",
    questionScale: 1,
    durationFactor: 1,
    coverage: 1,
    fullFormat: true,
    candidateOnly: true,
    setBy: "District or region",
    when: "March - May",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "mock",
    name: "Mock Examination",
    swahili: "Mtihani wa Mock",
    headerName: "MOCK EXAMINATION",
    headerNameSw: "MTIHANI WA MOCK",
    purpose:
      "Regional examination set to the exact national standard and marked to the NECTA marking scheme.",
    questionScale: 1,
    durationFactor: 1,
    coverage: 1,
    fullFormat: true,
    candidateOnly: true,
    setBy: "Region or district",
    when: "June - August",
    levels: ["primary", "olevel", "alevel"],
  },
  {
    id: "prenecta",
    name: "Pre-NECTA Examination",
    swahili: "Mtihani wa Kabla ya NECTA",
    headerName: "PRE-NATIONAL EXAMINATION",
    headerNameSw: "MTIHANI WA KABLA YA NECTA",
    purpose:
      "Final rehearsal weeks before the national examination, strictly national format and timing.",
    questionScale: 1,
    durationFactor: 1,
    coverage: 1,
    fullFormat: true,
    candidateOnly: true,
    setBy: "Region, school consortium or commercial setter",
    when: "Weeks before SFNA / PSLE / FTNA / CSEE / ACSEE",
    levels: ["primary", "olevel", "alevel"],
  },
];

const CANDIDATE_CLASSES = [
  "Standard IV",
  "Standard VI",
  "Standard VII",
  "Form II",
  "Form IV",
  "Form VI",
];

export const isCandidateClass = (className: string) => CANDIDATE_CLASSES.includes(className);

/* ------------------------------------------------------------------ */
/* PRIMARY — revised curriculum (Standard I–VI, SFNA formats 2025)     */
/* ------------------------------------------------------------------ */

const PRIMARY_REVISED: Subject[] = [
  {
    code: "L01",
    name: "Kiswahili",
    swahili: "Kiswahili",
    level: "primary",
    curricula: ["revised"],
    compulsory: true,
    medium: "sw",
    topics: ["Imla", "Sarufi", "Msamiati", "Kujaza nafasi", "Mtiririko wa habari", "Ufahamu"],
    papers: {
      sfna: [
        {
          code: "L01",
          name: "KISWAHILI",
          duration: 60,
          sections: [
            {
              name: "SEHEMU A",
              instruction: "Jibu maswali YOTE katika sehemu hii.",
              questions: [
                items("short", 5, 2, "Sikiliza sentensi utakazosomewa kisha ziandike kwa usahihi."),
                mc(10),
              ],
            },
            {
              name: "SEHEMU B",
              instruction: "Jibu maswali YOTE katika sehemu hii.",
              questions: [
                items("short", 5, 2, "Jaza nafasi zilizoachwa wazi."),
                items(
                  "short",
                  5,
                  2,
                  "Panga sentensi katika mtiririko unaoleta maana kwa kuzipa herufi A, B, C, D na E.",
                ),
              ],
            },
            {
              name: "SEHEMU C",
              instruction: "Soma kifungu cha habari kisha ujibu maswali yanayofuata.",
              questions: [items("short", 5, 2)],
            },
          ],
        },
      ],
    },
  },
  {
    code: "L02",
    name: "English Language",
    level: "primary",
    curricula: ["revised"],
    compulsory: true,
    topics: [
      "Dictation",
      "Vocabulary",
      "Grammar",
      "Gap filling",
      "Word formation",
      "Reading comprehension",
    ],
    papers: {
      sfna: [
        {
          code: "L02",
          name: "ENGLISH LANGUAGE",
          duration: 60,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: [
                items(
                  "short",
                  5,
                  2,
                  "Listen carefully to the sentences read out and write them correctly.",
                ),
                mc(10),
                items("short", 5, 2, "Fill in the gaps."),
              ],
            },
            {
              name: "SECTION B",
              instruction: "Answer ALL questions in this section.",
              questions: [
                items("short", 3, 2, "Arrange the jumbled letters to form correct words."),
                items("short", 4, 1, "Change the words in brackets into their correct form."),
              ],
            },
            {
              name: "SECTION C",
              instruction: "Read the passage and answer the questions that follow.",
              questions: [items("short", 5, 2)],
            },
          ],
        },
      ],
    },
  },
  {
    code: "M08E",
    name: "Mathematics",
    swahili: "Hisabati",
    level: "primary",
    curricula: ["revised"],
    compulsory: true,
    topics: [
      "Mathematical operations",
      "Fractions and decimals",
      "Measurements",
      "Shapes and figures",
      "Money",
      "Time",
    ],
    papers: {
      sfna: [
        {
          code: "M08E",
          name: "MATHEMATICS",
          duration: 90,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions. Show your working clearly.",
              questions: [
                items("short", 6, 2),
                items("short", 5, 2),
                items("short", 3, 2),
                items("short", 4, 2),
              ],
            },
            {
              name: "SECTION B",
              instruction: "Answer ALL questions on measurements, shapes and figures.",
              questions: [items("short", 3, 2), items("short", 4, 2)],
            },
          ],
          note: "No multiple choice — every item is a short calculation worth two marks.",
        },
      ],
    },
  },
  {
    code: "S09E",
    name: "Science",
    swahili: "Sayansi",
    level: "primary",
    curricula: ["revised"],
    compulsory: true,
    topics: [
      "Human body and health",
      "Plants and animals",
      "Matter and energy",
      "Environment",
      "Simple machines",
      "Scientific procedures",
    ],
    papers: {
      sfna: [
        {
          code: "S09E",
          name: "SCIENCE",
          duration: 90,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: [
                mc(5),
                matching(5),
                items("short", 6, 2, "Fill in the gaps using the words in the box."),
              ],
            },
            {
              name: "SECTION B",
              instruction: "Answer ALL questions in this section.",
              questions: [
                items("short", 6, 2, "Arrange the steps below in their logical order."),
                items("short", 6, 2, "Interpret the pictures or figures provided."),
                items("short", 2, 2),
              ],
            },
          ],
          note: "The booklet's summary line says five questions and 25 items; its own section text sets six questions and 30 items, which is what is modelled here.",
        },
      ],
    },
  },
  {
    code: "A06E",
    name: "Geography and Environment: Arts and Sports",
    level: "primary",
    curricula: ["revised"],
    compulsory: true,
    topics: [
      "Maps and directions",
      "Weather and climate",
      "Environmental conservation",
      "Economic activities",
      "Drawing and craft",
      "Music and dance",
      "Games and athletics",
    ],
    papers: {
      sfna: [
        {
          code: "A06E",
          name: "GEOGRAPHY AND ENVIRONMENT: ARTS AND SPORTS",
          duration: 90,
          sections: [
            {
              name: "SECTION A: GEOGRAPHY AND ENVIRONMENT",
              instruction: "Answer ALL questions in this section.",
              questions: [
                mc(6),
                items("short", 4, 2, "Choose the correct answer from the box."),
                items("short", 2, 2),
                items("short", 4, 2, "Interpret the pictures, diagrams or maps provided."),
              ],
            },
            {
              name: "SECTION B: ARTS AND SPORTS",
              instruction: "Answer ALL questions in this section.",
              questions: [
                mc(4),
                items("short", 5, 2, "Choose the correct answer from the box."),
                items("short", 2, 2),
                items("short", 3, 2, "Interpret the pictures or diagrams provided."),
              ],
            },
          ],
          note: "One paper assessing two curriculum subjects, one per section.",
        },
      ],
    },
  },
  {
    code: "A07",
    name: "Historia ya Tanzania na Maadili",
    swahili: "Historia ya Tanzania na Maadili",
    level: "primary",
    curricula: ["revised"],
    compulsory: true,
    medium: "sw",
    topics: [
      "Historia ya jamii za Kitanzania",
      "Urithi wa taifa",
      "Maadili na tunu za taifa",
      "Viongozi na utawala",
      "Alama za taifa",
      "Wajibu wa raia",
    ],
    papers: {
      sfna: [
        {
          code: "A07",
          name: "HISTORIA YA TANZANIA NA MAADILI",
          duration: 90,
          sections: [
            {
              name: "SEHEMU A",
              instruction: "Jibu maswali YOTE katika sehemu hii.",
              questions: [
                mc(10),
                matching(5),
                items(
                  "short",
                  5,
                  1,
                  "Chagua jibu sahihi katika kisanduku kisha uliandike katika nafasi iliyoachwa wazi.",
                ),
              ],
            },
            {
              name: "SEHEMU B",
              instruction: "Jibu maswali YOTE katika sehemu hii.",
              questions: [
                items("short", 4, 2, "Angalia vielelezo vilivyotolewa kisha ujibu."),
                items("short", 5, 2, "Angalia picha au ramani iliyotolewa kisha ujibu."),
              ],
            },
            {
              name: "SEHEMU C",
              instruction: "Jibu swali lililo katika sehemu hii.",
              questions: [items("short", 6, 2)],
            },
          ],
        },
      ],
    },
  },
  {
    code: "L03",
    name: "French Language",
    level: "primary",
    curricula: ["revised"],
    topics: ["Salutations", "Vocabulaire", "Dialogue", "Grammaire", "Compréhension"],
    papers: {
      sfna: [
        {
          code: "L03",
          name: "FRENCH LANGUAGE",
          duration: 60,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: [
                mc(5),
                items(
                  "short",
                  5,
                  1,
                  "Fill in the gaps using the sound parts given to make meaningful words.",
                ),
              ],
            },
            {
              name: "SECTION B",
              instruction: "Answer ALL questions in this section.",
              questions: [
                items(
                  "short",
                  6,
                  2,
                  "Complete the dialogue by writing the missing words or sentences.",
                ),
                items("short", 5, 2, "Arrange the jumbled words or sentences."),
                items("short", 4, 2, "Fill in the gaps."),
              ],
            },
            {
              name: "SECTION C",
              instruction: "Read the passage and answer the questions that follow.",
              questions: [items("short", 5, 2)],
            },
          ],
        },
      ],
    },
  },
  {
    code: "L04",
    name: "Lugha ya Kiarabu",
    level: "primary",
    curricula: ["revised"],
    medium: "sw",
    topics: ["Maamkizi", "Msamiati", "Mazungumzo", "Sarufi", "Ufahamu"],
    papers: {
      sfna: [
        {
          code: "L04",
          name: "LUGHA YA KIARABU",
          duration: 60,
          sections: [
            {
              name: "SEHEMU A",
              instruction: "Jibu maswali YOTE katika sehemu hii.",
              questions: [mc(5), items("short", 5, 1)],
            },
            {
              name: "SEHEMU B",
              instruction: "Jibu maswali YOTE katika sehemu hii.",
              questions: [items("short", 6, 2), items("short", 5, 2), items("short", 4, 2)],
            },
            {
              name: "SEHEMU C",
              instruction: "Soma kifungu cha habari kisha ujibu maswali yanayofuata.",
              questions: [items("short", 5, 2)],
            },
          ],
        },
      ],
    },
  },
  {
    code: "L05",
    name: "Lugha ya Kichina",
    level: "primary",
    curricula: ["revised"],
    medium: "sw",
    topics: ["Maamkizi", "Msamiati", "Mazungumzo", "Sarufi", "Ufahamu"],
    papers: {
      sfna: [
        {
          code: "L05",
          name: "LUGHA YA KICHINA",
          duration: 60,
          sections: [
            {
              name: "SEHEMU A",
              instruction: "Jibu maswali YOTE katika sehemu hii.",
              questions: [mc(5), items("short", 5, 1)],
            },
            {
              name: "SEHEMU B",
              instruction: "Jibu maswali YOTE katika sehemu hii.",
              questions: [items("short", 6, 2), items("short", 5, 2), items("short", 4, 2)],
            },
            {
              name: "SEHEMU C",
              instruction: "Soma kifungu cha habari kisha ujibu maswali yanayofuata.",
              questions: [items("short", 5, 2)],
            },
          ],
        },
      ],
    },
  },
];

/* ------------------------------------------------------------------ */
/* PRIMARY — old curriculum (PSLE, Standard V–VII)                     */
/* ------------------------------------------------------------------ */

const PRIMARY_OLD: Subject[] = [
  {
    code: "01",
    name: "Kiswahili",
    level: "primary",
    curricula: ["old"],
    compulsory: true,
    medium: "sw",
    topics: [
      "Kusikiliza hadithi",
      "Lugha ya kifasihi",
      "Sarufi",
      "Utungaji",
      "Ufahamu",
      "Msamiati",
    ],
    papers: { psle: [pslePaper("01", "KISWAHILI", 100, true)] },
  },
  {
    code: "02",
    name: "English Language",
    level: "primary",
    curricula: ["old"],
    compulsory: true,
    topics: [
      "Reading comprehension",
      "Grammar",
      "Vocabulary",
      "Guided composition",
      "Punctuation",
      "Language use",
    ],
    papers: { psle: [pslePaper("02", "ENGLISH LANGUAGE", 100)] },
  },
  {
    code: "03",
    name: "Maarifa ya Jamii na Stadi za Kazi",
    level: "primary",
    curricula: ["old"],
    compulsory: true,
    medium: "sw",
    topics: [
      "Ramani na jiografia ya Tanzania",
      "Historia ya Tanzania",
      "Hali ya hewa",
      "Shughuli za kiuchumi",
      "Ujasiriamali",
      "Kilimo na ufugaji",
    ],
    papers: { psle: [pslePaper("03", "MAARIFA YA JAMII NA STADI ZA KAZI", 90, true)] },
  },
  {
    code: "04",
    name: "Hisabati",
    level: "primary",
    curricula: ["old"],
    compulsory: true,
    medium: "sw",
    topics: [
      "Mathematical operations",
      "Fractions",
      "Decimals and percentages",
      "Measurements",
      "Geometry",
      "Money and profit",
      "Ratio and proportion",
      "Time, speed and distance",
      "Algebra",
      "Statistics",
    ],
    papers: { psle: [pslePaper("04E", "MATHEMATICS", 120)] },
  },
  {
    code: "05",
    name: "Sayansi na Teknolojia",
    level: "primary",
    curricula: ["old"],
    compulsory: true,
    medium: "sw",
    topics: [
      "Mwili wa binadamu na afya",
      "Mimea na wanyama",
      "Maada na nishati",
      "Mazingira",
      "Mashine rahisi",
      "Misingi ya kompyuta",
    ],
    papers: { psle: [pslePaper("05E", "SCIENCE AND TECHNOLOGY", 90, true)] },
  },
  {
    code: "06",
    name: "Uraia na Maadili",
    level: "primary",
    curricula: ["old"],
    compulsory: true,
    medium: "sw",
    topics: [
      "Familia na jamii",
      "Haki na wajibu",
      "Utawala bora",
      "Alama za taifa",
      "Maadili",
      "Amani na umoja",
    ],
    papers: { psle: [pslePaper("06E", "CIVIC AND MORAL EDUCATION", 90, true)] },
  },
];

/* ------------------------------------------------------------------ */
/* O-LEVEL — General Education stream                                  */
/* ------------------------------------------------------------------ */

const OLEVEL_GENERAL: Subject[] = [
  {
    code: "043",
    name: "Mathematics",
    level: "olevel",
    curricula: ["revised"],
    stream: "general",
    compulsory: true,
    topics: [
      "Mathematical language",
      "Numbers and operations",
      "Fractions, decimals and percentages",
      "Algebra",
      "Geometry",
      "Coordinate geometry",
      "Trigonometry",
      "Circles",
      "Vectors",
      "Probability",
      "Statistics",
    ],
    papers: {
      ftna: [
        {
          code: "043",
          name: "MATHEMATICS",
          duration: 150,
          assessorGrid: true,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions. Each question carries ten (10) marks.",
              questions: rep(10, "structured", 10),
            },
          ],
          note: "No sections — ten compulsory questions of ten marks each.",
        },
      ],
    },
  },
  {
    code: "060",
    name: "Historia ya Tanzania na Maadili",
    level: "olevel",
    curricula: ["revised"],
    stream: "general",
    compulsory: true,
    medium: "sw",
    topics: [
      "Jamii za Kitanzania kabla ya ukoloni",
      "Uchumi na teknolojia kabla ya ukoloni",
      "Maadili ya jamii za Kitanzania",
      "Ukoloni Tanzania",
      "Maadili ya kikoloni",
      "Ujenzi wa taifa 1961-1966",
      "Urithi na tunu za taifa",
      "Utawala bora na demokrasia",
    ],
    papers: { ftna: [ftnaTheorySw("060", "HISTORIA YA TANZANIA NA MAADILI")] },
  },
  {
    code: "065",
    name: "Business Studies",
    level: "olevel",
    curricula: ["revised"],
    stream: "general",
    compulsory: true,
    topics: [
      "Concepts of business",
      "Business environment",
      "Forms of business ownership",
      "Starting a small-scale business",
      "Book keeping for a small business",
      "Marketing and customer care",
      "Business ethics",
      "Case studies and projects",
    ],
    papers: {
      ftna: [
        ftnaBusiness(
          "065",
          "BUSINESS STUDIES",
          "Answer ALL the case study and project questions in this section.",
        ),
      ],
    },
  },
  {
    code: "020",
    name: "Sport Studies",
    level: "olevel",
    curricula: ["revised"],
    stream: "general",
    topics: [
      "Concepts and ethics of sport",
      "Safety and first aid in sport",
      "Health-related physical fitness",
      "Performance-related physical fitness",
      "Athletics",
      "Ball games",
      "Rules and officiating",
    ],
    papers: {
      ftna: [
        {
          code: "020",
          name: "SPORT STUDIES",
          duration: 150,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: [mc(10), matching(5)],
            },
            {
              name: "SECTION B",
              instruction: "Answer ALL questions in this section.",
              questions: rep(7, "short", 10),
            },
            {
              name: "SECTION C",
              instruction: "Answer ONE (01) question from this section.",
              questions: rep(2, "essay", 15),
              answer: 1,
            },
          ],
          note: "The only revised-curriculum FTNA subject that offers a choice of questions.",
        },
      ],
    },
  },
  {
    code: "037",
    name: "Computer Science",
    level: "olevel",
    curricula: ["revised"],
    stream: "general",
    topics: [
      "Introduction to Computer Science",
      "Computer systems",
      "Troubleshooting computer systems",
      "Computer security",
      "Problem solving and algorithms",
      "Programming in C",
      "Programming in Python",
    ],
    papers: { ftna: [ftnaTheory("037", "COMPUTER SCIENCE", "structured")] },
  },
  {
    code: "012",
    name: "History",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    compulsory: true,
    topics: [
      "Sources of historical information",
      "Origin of human beings",
      "Pre-colonial Africa",
      "Interactions among African societies",
      "Early contacts with Europe and Asia",
      "Colonisation of Africa",
      "Colonial administration",
      "Struggle for independence",
      "Africa after independence",
    ],
    papers: { ftna: [ftnaTheory("012", "HISTORY")], csee: [cseeTheory("012", "HISTORY")] },
  },
  {
    code: "013",
    name: "Geography",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "The earth and the solar system",
      "Structure of the earth",
      "Weather and climate",
      "Rocks and soil",
      "Water masses",
      "Map reading",
      "Photograph interpretation",
      "Agriculture",
      "Population and settlement",
      "Transport and communication",
      "Environmental issues",
      "Mining and manufacturing",
    ],
    papers: { ftna: [ftnaTheory("013", "GEOGRAPHY")], csee: [cseeTheory("013", "GEOGRAPHY")] },
  },
  {
    code: "014",
    name: "Bible Knowledge",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Creation and the Book of Genesis",
      "The Book of Exodus",
      "The Book of Joshua",
      "The Gospels",
      "The Acts of the Apostles",
      "Christian ethics",
    ],
    papers: {
      ftna: [ftnaTheory("014", "BIBLE KNOWLEDGE")],
      csee: [
        {
          code: "014",
          name: "BIBLE KNOWLEDGE",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: [mc(20), matching(5)],
            },
            {
              name: "SECTION B",
              instruction:
                "Answer FIVE (05) questions: two compulsory questions and three from either the Gospel of Matthew or the Gospel of Luke.",
              questions: rep(8, "short", 9),
              answer: 5,
              compulsoryFirst: true,
            },
            {
              name: "SECTION C",
              instruction: "Answer TWO (02) questions from this section.",
              questions: rep(3, "essay", 15),
              answer: 2,
            },
          ],
        },
      ],
    },
  },
  {
    code: "015",
    name: "Elimu ya Dini ya Kiislamu",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    medium: "sw",
    topics: [
      "Imani ya Kiislamu",
      "Nguzo za Uislamu",
      "Nguzo za Imani",
      "Fiqh",
      "Qur'an",
      "Sunnah na Hadithi",
      "Familia ya Kiislamu",
      "Historia ya Uislamu",
      "Haki na uadilifu katika Uislamu",
    ],
    papers: {
      ftna: [ftnaTheorySw("015", "ELIMU YA DINI YA KIISLAMU")],
      csee: [cseeTheorySw("015", "ELIMU YA DINI YA KIISLAMU", { compulsoryEssay: true })],
    },
  },
  {
    code: "016",
    name: "Fine Art",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Concepts and principles of Fine Art",
      "Traditional Fine Art in Tanzania",
      "Drawing",
      "Painting",
      "Designing",
      "Decoration",
      "Occupational health in Fine Art",
    ],
    papers: {
      ftna: [
        ftnaTheory("016/1", "FINE ART 1"),
        {
          code: "016/2",
          name: "FINE ART 2 (PRACTICAL)",
          duration: 300,
          practical: true,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions in this paper.",
              questions: rep(2, "practical", 50),
            },
          ],
        },
      ],
      csee: [
        cseeTheory("016/1", "FINE ART 1", "structured"),
        {
          code: "016/2",
          name: "FINE ART 2 (PRACTICAL)",
          duration: 300,
          practical: true,
          sections: [
            {
              name: "SECTION A",
              instruction:
                "Answer ONE (01) question from this section. Questions are set from the Drawing topic.",
              questions: rep(2, "practical", 50),
              answer: 1,
            },
            {
              name: "SECTION B",
              instruction:
                "Answer ONE (01) question from this section. Questions are set from the Painting and Designing topics.",
              questions: rep(2, "practical", 50),
              answer: 1,
            },
          ],
        },
      ],
    },
  },
  {
    code: "017",
    name: "Music",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Concepts and theories of music",
      "Reading and writing music",
      "Rhythm and scales",
      "Singing",
      "Musical instruments",
      "ICT in music",
    ],
    papers: {
      ftna: [ftnaTheory("017", "MUSIC")],
      csee: [
        cseeTheory("017/1", "MUSIC 1"),
        {
          code: "017/2",
          name: "MUSIC 2 (PRACTICAL)",
          duration: 120,
          practical: true,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions in this paper.",
              questions: rep(10, "practical", 10),
            },
          ],
        },
      ],
    },
  },
  {
    code: "019",
    name: "Theatre Arts",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Concepts of theatre",
      "Elements of drama",
      "Acting principles",
      "Stagecraft",
      "Traditional Tanzanian performance",
      "Play production",
      "Theatre ethics",
    ],
    papers: {
      ftna: [ftnaTheory("019", "THEATRE ARTS")],
      csee: [cseeTheory("019", "THEATRE ARTS")],
    },
  },
  {
    code: "021",
    name: "Kiswahili",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    compulsory: true,
    medium: "sw",
    topics: [
      "Ufahamu",
      "Ufupisho",
      "Sarufi",
      "Matumizi ya lugha",
      "Uandishi",
      "Maendeleo ya Kiswahili",
      "Fasihi kwa jumla",
      "Ushairi",
      "Riwaya na tamthiliya",
    ],
    papers: {
      ftna: [ftnaTheorySw("021", "KISWAHILI")],
      csee: [cseeTheorySw("021", "KISWAHILI", { compulsoryEssay: true })],
    },
  },
  {
    code: "022",
    name: "English Language",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    compulsory: true,
    topics: [
      "Comprehension",
      "Summary writing",
      "Grammar and language use",
      "Vocabulary",
      "Composition writing",
      "Letter writing",
      "Oral communication",
      "Literary appreciation",
    ],
    papers: {
      ftna: [ftnaTheory("022", "ENGLISH LANGUAGE", "essay")],
      csee: [cseeTheory("022", "ENGLISH LANGUAGE", "essay", { compulsoryEssay: true })],
    },
  },
  {
    code: "023",
    name: "French Language",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Compréhension écrite",
      "Grammaire",
      "Vocabulaire",
      "Conversation",
      "Rédaction",
      "Culture francophone",
    ],
    papers: {
      ftna: [ftnaTheory("023", "FRENCH LANGUAGE")],
      csee: [cseeTheory("023", "FRENCH LANGUAGE")],
    },
  },
  {
    code: "024",
    name: "Literature in English",
    level: "olevel",
    curricula: ["old"],
    stream: "general",
    topics: [
      "Forms of literature",
      "Oral literature",
      "Poetry",
      "Plays",
      "Novels and short stories",
      "Literary appreciation",
      "Figures of speech",
    ],
    papers: { csee: [cseeTheory("024", "LITERATURE IN ENGLISH")] },
  },
  {
    code: "025",
    name: "Arabic Language",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    // From NECTA's own table of specifications for 025 — the CSEE content list
    // is bilingual and the Arabic script does not survive text extraction, but
    // the specification table names the same topics in English.
    topics: [
      "Dialogue",
      "Verbs, their types and the five verbs",
      "Nouns, their types, definite and indefinite",
      "Prepositions and interrogative particles",
      "Object",
      "Meaningful sentences, nominal and verbal",
      "Pronouns",
      "Invalidating nouns and defective verbs",
      "Inflected and uninflected words",
      "Reading for comprehension",
      "Composition",
    ],
    papers: {
      ftna: [ftnaTheory("025", "ARABIC LANGUAGE")],
      csee: [cseeTheory("025", "ARABIC LANGUAGE", "structured")],
    },
  },
  {
    code: "026",
    name: "Chinese Language",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Vocabulary",
      "Pinyin and characters",
      "Grammar",
      "Conversation",
      "Comprehension",
      "Chinese culture",
    ],
    papers: {
      ftna: [ftnaTheory("026", "CHINESE LANGUAGE")],
      csee: [cseeTheory("026", "CHINESE LANGUAGE")],
    },
  },
  {
    code: "031",
    name: "Physics",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Measurement",
      "Forces",
      "Motion",
      "Work, energy and power",
      "Light",
      "Heat",
      "Current electricity",
      "Magnetism",
      "Waves",
      "Radioactivity",
      "Electronics",
    ],
    papers: {
      ftna: [ftnaTheory("031", "PHYSICS", "structured")],
      csee: [
        cseeTheory("031/1", "PHYSICS 1", "structured"),
        cseePractical("031/2", "PHYSICS 2 (PRACTICAL)"),
      ],
    },
  },
  {
    code: "032",
    name: "Chemistry",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Laboratory techniques and safety",
      "Matter",
      "Air, combustion, rusting and fire",
      "Water",
      "Acids, bases and salts",
      "The periodic table",
      "The mole concept",
      "Ionic theory and electrolysis",
      "Organic chemistry",
      "Extraction of metals",
      "Soil chemistry",
    ],
    papers: {
      ftna: [ftnaTheory("032", "CHEMISTRY", "structured")],
      csee: [
        cseeTheory("032/1", "CHEMISTRY 1", "essay"),
        cseePractical("032/2", "CHEMISTRY 2 (PRACTICAL)"),
      ],
    },
  },
  {
    code: "033",
    name: "Biology",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Introduction to biology",
      "Safety in the environment",
      "Cell structure",
      "Classification of organisms",
      "Movement",
      "Nutrition",
      "Transport of materials",
      "Gaseous exchange",
      "Excretion",
      "Coordination",
      "Reproduction",
      "Genetics",
      "Ecology",
    ],
    papers: {
      ftna: [ftnaTheory("033", "BIOLOGY")],
      csee: [cseeTheory("033/1", "BIOLOGY 1"), cseePractical("033/2", "BIOLOGY 2 (PRACTICAL)")],
    },
  },
  {
    code: "034",
    name: "Agriculture",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Soil science",
      "Crop production",
      "Animal husbandry",
      "Farm machinery",
      "Agricultural economics",
      "Pests and diseases",
      "Irrigation",
      "Agroforestry",
    ],
    papers: {
      ftna: [ftnaTheory("034", "AGRICULTURE", "structured")],
      csee: [
        cseeTheory("034/1", "AGRICULTURE 1"),
        cseePractical("034/2", "AGRICULTURE 2 (PRACTICAL)"),
      ],
    },
  },
  {
    code: "051",
    name: "Food and Human Nutrition",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Concept of food and nutrition",
      "Food groups and nutrients",
      "Balanced meals",
      "Kitchen and personal hygiene",
      "Cooking and serving",
      "Safety in the kitchen",
      "Beverages and appetisers",
      "Cereals, pulses and oil seeds",
      "Health and nutrition",
    ],
    papers: {
      ftna: [ftnaTheory("051", "FOOD AND HUMAN NUTRITION")],
      csee: [
        cseeTheory("051/1", "FOOD AND HUMAN NUTRITION 1"),
        {
          code: "051/2",
          name: "FOOD AND HUMAN NUTRITION 2 (PRACTICAL)",
          duration: 240,
          practical: true,
          sections: [
            {
              name: "",
              instruction:
                "Answer ONE (01) question drawn by secret ballot. Planning session 1:30 hours, practical session 2:30 hours.",
              questions: rep(3, "practical", 100),
              answer: 1,
            },
          ],
        },
      ],
    },
  },
  {
    code: "052",
    name: "Textiles and Garment Construction",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Textile fibres and fabrics",
      "Sewing equipment",
      "Seams and stitches",
      "Disposal of fullness",
      "Openings and fastenings",
      "Collars, sleeves and pockets",
      "Pattern drafting",
      "Garment making",
    ],
    papers: {
      ftna: [ftnaTheory("052", "TEXTILES AND GARMENT CONSTRUCTION", "structured")],
      csee: [
        cseeTheory("052/1", "TEXTILES AND GARMENT CONSTRUCTION 1", "structured"),
        {
          code: "052/2",
          name: "TEXTILES AND GARMENT CONSTRUCTION 2 (PRACTICAL)",
          duration: 180,
          practical: true,
          sections: [
            {
              name: "",
              instruction:
                "Answer the question in this paper. Coursework accounts for the remaining 25 marks.",
              questions: [{ kind: "practical", marks: 75 }],
            },
          ],
        },
      ],
    },
  },
  {
    code: "062",
    name: "Book Keeping",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Concepts and theories of Book Keeping",
      "Books of original entry",
      "Ledger accounts",
      "Cash books",
      "Trial balance",
      "Final accounts",
      "Bank reconciliation",
      "Depreciation",
      "Control accounts",
      "Government accounting",
    ],
    papers: {
      ftna: [ftnaBusiness("062", "BOOK KEEPING", "Answer ALL questions in this section.")],
      csee: [
        {
          code: "062",
          name: "BOOK KEEPING",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: [mc(10), matching(5)],
            },
            {
              name: "SECTION B",
              instruction: "Answer ALL questions in this section.",
              questions: rep(4, "short", 10),
            },
            {
              name: "SECTION C",
              instruction:
                "Answer ALL questions in this section on problem solving, manipulation and recording of financial transactions.",
              questions: rep(3, "structured", 15),
            },
          ],
        },
      ],
    },
  },

  /* ---- old-curriculum O-level subjects retired under the revision ---- */
  {
    code: "011",
    name: "Civics",
    level: "olevel",
    curricula: ["old"],
    stream: "general",
    topics: [
      "Our nation",
      "Promotion of life skills",
      "Human rights",
      "Responsible citizenship",
      "Work",
      "Family life",
      "Road safety education",
      "Government of Tanzania",
      "Democracy",
      "Gender",
      "Economic and social development",
      "Poverty",
      "Culture",
      "Globalisation",
    ],
    papers: { ftna: [ftnaTheory("011", "CIVICS")], csee: [cseeTheory("011", "CIVICS")] },
  },
  {
    code: "018",
    name: "Physical Education",
    level: "olevel",
    curricula: ["old"],
    stream: "general",
    topics: [
      "Concepts of physical education",
      "Physical fitness",
      "Athletics",
      "Ball games",
      "Gymnastics",
      "First aid",
      "Sports administration",
    ],
    papers: { csee: [cseeTheory("018", "PHYSICAL EDUCATION")] },
  },
  {
    code: "035",
    name: "Engineering Science",
    level: "olevel",
    curricula: ["revised", "old"],
    stream: "general",
    topics: [
      "Measurements and symbols",
      "Materials",
      "Statics and dynamics",
      "Energy and power",
      "Electrical circuits",
      "Machines",
      "Engineering applications",
    ],
    papers: {
      ftna: [ftnaTheory("035", "ENGINEERING SCIENCE", "structured")],
      csee: [cseeTheory("035", "ENGINEERING SCIENCE", "structured")],
    },
  },
  {
    code: "036",
    name: "Information and Computer Studies",
    level: "olevel",
    curricula: ["old"],
    stream: "general",
    topics: [
      "Computer basics",
      "Computer hardware",
      "Software",
      "Operating systems",
      "Word processing",
      "Spreadsheets",
      "Databases",
      "Internet and networking",
      "Computer ethics and security",
      "Programming basics",
    ],
    papers: {
      ftna: [ftnaTheory("036", "INFORMATION AND COMPUTER STUDIES", "structured")],
      csee: [
        cseeTheory("036/1", "INFORMATION AND COMPUTER STUDIES 1"),
        {
          code: "036/2",
          name: "INFORMATION AND COMPUTER STUDIES 2 (PRACTICAL)",
          duration: 180,
          practical: true,
          sections: [
            {
              name: "",
              instruction: "Answer TWO (02) questions from this paper.",
              questions: rep(3, "practical", 25),
              answer: 2,
            },
          ],
        },
      ],
    },
  },
  {
    code: "041",
    name: "Basic Mathematics",
    level: "olevel",
    curricula: ["old"],
    stream: "general",
    compulsory: true,
    topics: [
      "Numbers, fractions, decimals and percentages",
      "Exponents, radicals and logarithms",
      "Sets and probability",
      "Coordinate geometry and vectors",
      "Geometry, perimeters and areas",
      "Units, rates and variations",
      "Ratios, profit and loss",
      "Sequences and series",
      "Pythagoras' theorem and trigonometry",
      "Quadratic equations and algebra",
      "Statistics",
      "The earth as a sphere",
      "Matrices and transformations",
      "Functions and linear programming",
    ],
    papers: {
      ftna: [
        {
          code: "041",
          name: "BASIC MATHEMATICS",
          duration: 150,
          assessorGrid: true,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions. Each question carries ten (10) marks.",
              questions: rep(10, "structured", 10),
            },
          ],
        },
      ],
      csee: [
        {
          code: "041",
          name: "BASIC MATHEMATICS",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(10, "short", 6),
            },
            {
              name: "SECTION B",
              instruction: "Answer ALL questions in this section.",
              questions: rep(4, "structured", 10),
            },
          ],
          note: "The 2022 format sets four compulsory structured questions in section B, not six with a choice.",
        },
      ],
    },
  },
  {
    code: "042",
    name: "Additional Mathematics",
    level: "olevel",
    curricula: ["old"],
    stream: "general",
    topics: [
      "Sets and logic",
      "Functions",
      "Polynomials",
      "Trigonometry",
      "Differentiation",
      "Integration",
      "Vectors",
      "Matrices",
      "Probability",
      "Statistics",
    ],
    papers: {
      csee: [
        {
          code: "042",
          name: "ADDITIONAL MATHEMATICS",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(10, "short", 6),
            },
            {
              name: "SECTION B",
              instruction: "Answer ALL questions in this section.",
              questions: rep(4, "structured", 10),
            },
          ],
        },
      ],
    },
  },
  {
    code: "061",
    name: "Commerce",
    level: "olevel",
    curricula: ["old"],
    stream: "general",
    topics: [
      "Introduction to commerce",
      "Production",
      "Trade",
      "Business units",
      "Warehousing",
      "Transport",
      "Insurance",
      "Banking",
      "Marketing",
      "Consumer protection",
    ],
    papers: { ftna: [ftnaTheory("061", "COMMERCE")], csee: [cseeTheory("061", "COMMERCE")] },
  },
];

/* ------------------------------------------------------------------ */
/* O-LEVEL — Vocational Education stream (revised curriculum)          */
/* ------------------------------------------------------------------ */

/** Every vocational field: FTNA theory in the standard shape plus a practical. */
const voc = (
  code: string,
  name: string,
  topics: string[],
  opts: { practicalHours?: number; theoryOnly?: boolean } = {},
): Subject => ({
  code,
  name,
  level: "olevel",
  curricula: ["revised"],
  stream: "vocational",
  topics,
  papers: {
    ftna: opts.theoryOnly
      ? [ftnaTheory(code, name.toUpperCase(), "structured")]
      : [
          ftnaTheory(`${code}/1`, `${name.toUpperCase()} 1`, "structured"),
          vocPractical(
            `${code}/2`,
            `${name.toUpperCase()} 2 (PRACTICAL)`,
            (opts.practicalHours ?? 3) * 60,
          ),
        ],
  },
});

const OLEVEL_VOCATIONAL: Subject[] = [
  voc("201", "Handloom Weaving", [
    "Safety in the weaving workshop",
    "Sequence of weaving operations",
    "Selecting yarns for fabric types",
    "Interpreting and developing patterns",
    "Loom maintenance",
  ]),
  voc("204", "Design, Sewing and Cloth Technology", [
    "Workshop safety",
    "Tools and equipment maintenance",
    "Body measurements",
    "Commercial patterns",
    "Fashion styles and silhouettes",
    "Garment construction",
  ]),
  voc("205", "Leather Goods and Footwear", [
    "Designs and patterns for leather goods",
    "Selecting and using leather materials",
    "Making leather goods",
    "Making footwear",
    "Quality control",
  ]),
  voc("241", "Football Performance", [
    "Health and safety in football",
    "First aid",
    "Health-related physical fitness",
    "Performance-related physical fitness",
    "Football skills and techniques",
    "Football rules",
    "Ethics and moral values in football",
    "Offensive and defensive principles",
    "Psychological skills",
  ]),
  voc("242", "Netball Performance", [
    "Maintaining health in netball",
    "Safety in netball",
    "Preventing and managing injuries",
    "Health-related physical fitness",
    "Performance-related physical fitness",
    "Fundamental netball skills",
    "Netball rules",
    "Offensive and defensive skills",
    "Psychological skills",
  ]),
  voc("243", "Track Events Performance", [
    "Health and safety practices",
    "First aid",
    "Health-related physical fitness",
    "Performance-related physical fitness",
    "Sprint skills and techniques",
    "Rules in sprinting events",
    "4x100m and 4x400m relays",
    "Relay rules",
    "Psychological skills",
  ]),
  voc(
    "396",
    "Life Skills",
    [
      "Personality and character",
      "Interpersonal relationships and communication",
      "Problem solving and decision making",
      "Negotiation and conflict resolution",
      "Sexual and reproductive health",
      "Gender concerns in society",
      "Career goals and vision",
      "Creative and critical thinking",
      "Customer care",
    ],
    { theoryOnly: true },
  ),
  voc("397", "Technical Drawing", [
    "Plane geometry",
    "Scale drawing",
    "Pictorial drawing",
    "Orthographic projections",
    "Sectional views",
  ]),
  voc("398", "Computer Application", [
    "Introduction to computers",
    "Word processing",
    "Spreadsheets",
    "Presentations",
    "Internet and email",
  ]),
  voc("403", "Animal Health and Production", [
    "Safety of farm infrastructure",
    "Poultry rearing",
    "Rearing domestic animals",
    "Apiculture",
    "Animal health",
  ]),
  voc("404", "Horticultural Production", [
    "Farm workshop safety",
    "Preventive maintenance of farm tools",
    "Land preparation for horticultural crops",
    "Sowing, planting and transplanting",
    "Managing an ornamental garden",
    "Soil fertility management",
    "Harvesting horticultural crops",
  ]),
  voc("405", "Field Crop Production", [
    "Farm workshop safety",
    "Land preparation",
    "Applying fertilisers",
    "Sowing and planting field crops",
    "Pest control",
    "Water management for field crops",
  ]),
  voc("406", "Wood Processing", [
    "Safety and health awareness",
    "Sustainable tree harvesting",
    "Timber yard operations",
    "Preparing wood for treatment",
    "Wood treatment",
  ]),
  voc(
    "412",
    "Tourism",
    [
      "The tourism industry in Tanzania",
      "Types of hospitality facilities",
      "Tourist attractions",
      "Customer care in tourism",
    ],
    { theoryOnly: true },
  ),
  voc("463", "Food Production", [
    "Safe and healthy working environment",
    "Cooking food",
    "Breakfast dishes",
    "Basic food and beverage service",
    "Stocks, soups and sauces",
    "Vegetables, pulses and vegetarian dishes",
    "Tanzanian local dishes",
  ]),
  voc("464", "Food and Beverage Services and Sales", [
    "Safe and healthy working environment",
    "Customer care",
    "Food services",
    "Beverage services",
    "Sales and billing",
  ]),
  voc("465", "Tour Guiding", [
    "Safety in tour guiding",
    "Tanzanian tourist circuits",
    "Guiding techniques",
    "Customer care",
    "Interpretation and storytelling",
  ]),
  voc("481", "Acting", [
    "Safety of the working environment",
    "Principles of acting",
    "Ethics in acting",
    "Acting for stage play",
    "Acting for radio drama",
  ]),
  voc("483", "Ngoma Performance", [
    "Safety in performance",
    "Traditional ngoma of Tanzania",
    "Rhythm and movement",
    "Costume and props",
    "Fusion ngoma",
  ]),
  voc("485", "Music Performance", [
    "Safety of the workshop and surroundings",
    "Preventive maintenance of musical instruments",
    "Reading and writing music",
    "Performing songs",
    "Rhythm and scales",
    "Playing musical instruments",
    "Solo, choir and ensemble singing",
  ]),
  voc("487", "Drawing and Painting", [
    "Safety rules in the use of tools",
    "Drawing techniques",
    "Painting techniques",
    "Designing and creating",
    "Citizenship and national values in art",
  ]),
  voc("801", "Masonry and Bricklaying", [
    "Safety of the workshop and surroundings",
    "Preventive maintenance of tools and machines",
    "Material testing",
    "Making bricks, blocks and pavings",
    "Constructing foundations and walls",
    "Wall and floor finishes",
  ]),
  voc("804", "Carpentry and Joinery with Metal Works", [
    "Workshop safety and occupational health",
    "Timber processing and treatment",
    "Making simple furniture",
    "Making frames",
    "Door and window shutters",
    "Constructing simple roofs",
    "Temporary support",
  ]),
  voc("805", "Plumbing and Pipe Fitting", [
    "Safety and health awareness in plumbing",
    "Interpreting drawings",
    "Preparing pipe systems",
    "Installing sanitary fixtures",
    "Maintenance of pipe systems",
  ]),
  voc("806", "Painting and Sign Writing", [
    "Workshop safety and occupational health",
    "Mixing and selecting paint and colours",
    "Structure painting",
    "Basic sign writing",
    "Estimating and costing",
    "Plate spraying",
  ]),
  voc("824", "Electrical Installation", [
    "Health and safety at the workplace",
    "Basic workshop activities",
    "Simple d.c. circuits",
    "Preventive maintenance of tools and machines",
    "Basic electrical installation",
  ]),
  voc("827", "Solar Power Installation", [
    "Health, safety and environment at the workplace",
    "Preventive maintenance of tools and machines",
    "Bench work",
    "Selecting solar PV system components",
    "Electrical joints and terminations",
    "Simple d.c. circuits",
    "Basic electrical installation",
  ]),
  voc("841", "Computer Programming", [
    "Safety of the computer laboratory",
    "Preventive maintenance of equipment",
    "Basics of computer programming",
    "Web front-end development essentials",
    "Computer basics and applications",
  ]),
  voc("842", "Graphic Design", [
    "Safety of the studio and working environment",
    "Basic graphic design",
    "Digital illustration",
    "Design for graphic communication",
    "Product package design",
  ]),
  voc("843", "Electronics", [
    "Work tools, equipment and safety",
    "Bench work",
    "Electrical joints",
    "Building electric circuits",
    "Building electronic circuits",
  ]),
  voc("861", "Motor Vehicle Mechanics", [
    "Safety of the workshop and surroundings",
    "Bench work",
    "Engine systems",
    "Wheels and tyres",
    "General vehicle services",
  ]),
  voc("862", "Auto Electrics", [
    "Safety of the workshop and surroundings",
    "Bench work",
    "Welding processes",
    "Simple electric circuits",
    "Simple electronic circuits",
    "Starting systems",
    "Maintenance of electrical and electronic systems",
  ]),
  voc("881", "Welding and Metal Fabrication", [
    "Safety of the workshop and surroundings",
    "Preventive maintenance of tools and machines",
    "Bench work",
    "Sheet metal work",
    "Shielded metal arc welding and arc cutting",
    "Gas welding and brazing",
    "Arc welding of alloy and ferrous steels",
    "Fabrication works to specification",
  ]),
  voc("882", "Refrigeration and Air Conditioning", [
    "Workshop tools, equipment and safety",
    "Preventive maintenance of tools and equipment",
    "Bench work",
    "Simple electric circuits",
    "Simple electronic circuits",
    "Domestic refrigeration systems",
  ]),
];

/* ------------------------------------------------------------------ */
/* A-LEVEL — ACSEE (still the old curriculum)                          */
/* ------------------------------------------------------------------ */

/** ACSEE "7 essays, answer 5, question 1 compulsory" paper. */
const acseeEssayPaper = (code: string, name: string): Paper => ({
  code,
  name,
  duration: 180,
  sections: [
    {
      name: "",
      instruction: "Answer FIVE (05) questions. Question number 1 is compulsory.",
      questions: rep(7, "essay", 20),
      answer: 5,
      compulsoryFirst: true,
    },
  ],
});

/** ACSEE "A: 6 or 7 short, B: 3 essays answer 2" paper. */
const acseeShortEssay = (
  code: string,
  name: string,
  shortCount: number,
  shortMarks: number,
  essayMarks: number,
): Paper => ({
  code,
  name,
  duration: 180,
  sections: [
    {
      name: "SECTION A",
      instruction: "Answer ALL questions in this section.",
      questions: rep(shortCount, "short", shortMarks),
    },
    {
      name: "SECTION B",
      instruction: "Answer TWO (02) questions from this section.",
      questions: rep(3, "essay", essayMarks),
      answer: 2,
    },
  ],
});

/** ACSEE science paper 1 — A: 7 short x 10, B: 3 structured answer 2 x 15. */
const acseeScience1 = (
  code: string,
  name: string,
  sectionB: QuestionKind = "structured",
): Paper => ({
  code,
  name,
  duration: 180,
  sections: [
    {
      name: "SECTION A",
      instruction: "Answer ALL questions in this section.",
      questions: rep(7, "short", 10),
    },
    {
      name: "SECTION B",
      instruction: "Answer TWO (02) questions from this section.",
      questions: rep(3, sectionB, 15),
      answer: 2,
    },
  ],
});

/** ACSEE actual practical — 3 questions of 20, 15 and 15 marks, 3:20. */
const acseePractical = (code: string, name: string): Paper => ({
  code,
  name,
  duration: 200,
  practical: true,
  sections: [
    {
      name: "",
      instruction: "Answer ALL questions in this paper.",
      questions: [
        { kind: "practical", marks: 20 },
        { kind: "practical", marks: 15 },
        { kind: "practical", marks: 15 },
      ],
    },
  ],
  note: "Issued as alternatives A, B and C depending on the number of candidates.",
});

const ALEVEL: Subject[] = [
  {
    code: "111",
    name: "General Studies",
    level: "alevel",
    curricula: ["old"],
    compulsory: true,
    topics: [
      "Communication skills",
      "Personal and community health",
      "Social development",
      "Economic development",
      "Political development",
      "Science, technology and environment",
      "Development of Africa",
      "International relations",
    ],
    papers: { acsee: [acseeEssayPaper("111", "GENERAL STUDIES")] },
  },
  {
    code: "112",
    name: "History",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Pre-colonial African societies",
      "Rise of capitalism",
      "Slave trade",
      "Colonial conquest",
      "Colonial economy",
      "Nationalism",
      "Pan-Africanism",
      "Post-independence Africa",
      "The Cold War and Africa",
      "Tanzania's foreign policy",
    ],
    papers: {
      acsee: [acseeEssayPaper("112/1", "HISTORY 1"), acseeEssayPaper("112/2", "HISTORY 2")],
    },
  },
  {
    code: "113",
    name: "Geography",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Practical geography",
      "Map work and statistics",
      "Geomorphology",
      "Climatology",
      "Soil and vegetation",
      "Population studies",
      "Settlement",
      "Agriculture systems",
      "Industry",
      "Regional focal studies",
      "Environmental management",
    ],
    papers: {
      acsee: [
        {
          code: "113/1",
          name: "GEOGRAPHY 1 (PRACTICAL AND PHYSICAL GEOGRAPHY)",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction:
                "Answer TWO (02) questions from this section. Question number 1 is compulsory.",
              questions: [
                { kind: "short", marks: 25 },
                { kind: "short", marks: 15 },
                { kind: "short", marks: 15 },
              ],
              answer: 2,
              compulsoryFirst: true,
            },
            {
              name: "SECTION B",
              instruction: "Answer THREE (03) questions from this section.",
              questions: rep(4, "essay", 20),
              answer: 3,
            },
          ],
        },
        acseeEssayPaper("113/2", "GEOGRAPHY 2 (HUMAN AND WORLD ECONOMIC GEOGRAPHY)"),
      ],
    },
  },
  {
    code: "114",
    name: "Divinity",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "The Pentateuch",
      "The prophets",
      "The Gospels",
      "The early Church",
      "Christian ethics",
      "Church history",
      "Comparative religion",
    ],
    papers: {
      acsee: [
        acseeShortEssay("114/1", "DIVINITY 1", 6, 10, 20),
        acseeShortEssay("114/2", "DIVINITY 2", 6, 10, 20),
      ],
    },
  },
  {
    code: "115",
    name: "Islamic Knowledge",
    level: "alevel",
    curricula: ["old"],
    medium: "sw",
    topics: [
      "Qur'an",
      "Hadithi",
      "Fiqh",
      "Aqidah",
      "Historia ya Uislamu",
      "Maadili ya Kiislamu",
      "Sheria za Kiislamu",
    ],
    papers: {
      acsee: [
        acseeShortEssay("115/1", "ISLAMIC KNOWLEDGE 1", 6, 10, 20),
        acseeShortEssay("115/2", "ISLAMIC KNOWLEDGE 2", 6, 10, 20),
      ],
    },
  },
  {
    code: "116",
    name: "Fine Art",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "History of art",
      "Drawing",
      "Painting",
      "Sculpture",
      "Design",
      "African art",
      "Art criticism",
    ],
    papers: {
      acsee: [
        acseeShortEssay("116/1", "FINE ART 1", 6, 10, 20),
        {
          code: "116/2",
          name: "FINE ART 2 (PRACTICAL)",
          duration: 200,
          practical: true,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions in this paper.",
              questions: rep(2, "practical", 50),
            },
          ],
        },
      ],
    },
  },
  {
    code: "118",
    name: "Physical Education",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Anatomy and physiology",
      "Sports psychology",
      "Training principles",
      "Athletics",
      "Team games",
      "Sports administration",
      "First aid",
    ],
    papers: {
      acsee: [
        acseeShortEssay("118/1", "PHYSICAL EDUCATION 1", 6, 10, 20),
        {
          code: "118/2",
          name: "PHYSICAL EDUCATION 2 (PRACTICAL)",
          duration: 200,
          practical: true,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions in this paper.",
              questions: rep(2, "practical", 25),
            },
          ],
        },
      ],
    },
  },
  {
    code: "121",
    name: "Kiswahili",
    level: "alevel",
    curricula: ["old"],
    medium: "sw",
    topics: [
      "Fonolojia",
      "Mofolojia",
      "Sintaksia",
      "Semantiki",
      "Historia ya Kiswahili",
      "Fasihi simulizi",
      "Riwaya",
      "Tamthiliya",
      "Ushairi",
      "Uhakiki wa kazi za fasihi",
    ],
    papers: {
      acsee: [
        {
          code: "121/1",
          name: "KISWAHILI 1",
          duration: 180,
          sections: [
            {
              name: "SEHEMU A",
              instruction: "Jibu maswali YOTE katika sehemu hii.",
              questions: rep(4, "short", 10),
            },
            {
              name: "SEHEMU B",
              instruction: "Jibu maswali MATATU (03) kutoka sehemu hii. Swali la 5 ni la lazima.",
              questions: rep(4, "essay", 20),
              answer: 3,
              compulsoryFirst: true,
            },
          ],
        },
        {
          code: "121/2",
          name: "KISWAHILI 2",
          duration: 180,
          sections: [
            {
              name: "SEHEMU A",
              instruction: "Jibu maswali YOTE katika sehemu hii.",
              questions: rep(4, "short", 10),
            },
            {
              name: "SEHEMU B",
              instruction: "Jibu maswali MATATU (03) kutoka sehemu hii. Swali la 5 ni la lazima.",
              questions: rep(4, "essay", 20),
              answer: 3,
              compulsoryFirst: true,
            },
          ],
        },
      ],
    },
  },
  {
    code: "122",
    name: "English Language",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Phonology",
      "Morphology",
      "Syntax",
      "Semantics",
      "History of English",
      "Literary appreciation",
      "Plays",
      "Novels and short stories",
      "Poetry",
    ],
    papers: {
      acsee: [
        {
          code: "122/1",
          name: "ENGLISH LANGUAGE 1",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(4, "short", 10),
            },
            {
              name: "SECTION B",
              instruction:
                "Answer THREE (03) questions from this section, two of which are compulsory.",
              questions: rep(4, "essay", 20),
              answer: 3,
              compulsoryFirst: true,
            },
          ],
        },
        {
          code: "122/2",
          name: "ENGLISH LANGUAGE 2",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(4, "short", 10),
            },
            {
              name: "SECTION B",
              instruction:
                "Answer THREE (03) questions from this section, two of which are compulsory.",
              questions: rep(4, "essay", 20),
              answer: 3,
              compulsoryFirst: true,
            },
          ],
        },
      ],
    },
  },
  {
    code: "123",
    name: "French Language",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Grammaire",
      "Compréhension",
      "Expression écrite",
      "Traduction",
      "Civilisation française",
      "Littérature",
    ],
    papers: {
      acsee: [
        {
          code: "123/1",
          name: "FRENCH LANGUAGE 1",
          duration: 180,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions. Each question carries ten (10) marks.",
              questions: rep(10, "short", 10),
            },
          ],
        },
        {
          code: "123/2",
          name: "FRENCH LANGUAGE 2",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(2, "short", 10),
            },
            {
              name: "SECTION B",
              instruction: "Answer FOUR (04) questions from this section.",
              questions: rep(5, "essay", 20),
              answer: 4,
            },
          ],
        },
      ],
    },
  },
  {
    code: "125",
    name: "Arabic Language",
    level: "alevel",
    curricula: ["old"],
    // From NECTA's table of specifications for 125, for the same reason as 025.
    topics: [
      "Inflection and uninflected words",
      "Nouns and verbs in the nominative and accusative cases",
      "First stem of a verb and derivative stems",
      "Nouns in the preposition and verbs in the imperative",
      "Transitive and intransitive verbs",
      "Gerund and indeclinable",
      "Appositions",
      "Reading a variety of texts and written expression",
    ],
    papers: {
      acsee: [
        {
          code: "125/1",
          name: "ARABIC LANGUAGE 1",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer FOUR (04) questions from this section.",
              questions: rep(5, "short", 15),
              answer: 4,
            },
            {
              name: "SECTION B",
              instruction: "Answer TWO (02) questions from this section.",
              questions: rep(3, "essay", 20),
              answer: 2,
            },
          ],
        },
        {
          code: "125/2",
          name: "ARABIC LANGUAGE 2",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer FOUR (04) questions from this section.",
              questions: rep(5, "short", 15),
              answer: 4,
            },
            {
              name: "SECTION B",
              instruction: "Answer TWO (02) questions from this section.",
              questions: rep(3, "essay", 20),
              answer: 2,
            },
          ],
        },
      ],
    },
  },
  {
    code: "126",
    name: "Chinese Language",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Grammar",
      "Characters and pinyin",
      "Comprehension",
      "Composition",
      "Translation",
      "Chinese culture",
    ],
    papers: {
      acsee: [
        {
          code: "126/1",
          name: "CHINESE LANGUAGE 1",
          duration: 180,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions. Each question carries ten (10) marks.",
              questions: rep(10, "short", 10),
            },
          ],
        },
        {
          code: "126/2",
          name: "CHINESE LANGUAGE 2",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(2, "short", 10),
            },
            {
              name: "SECTION B",
              instruction: "Answer FOUR (04) questions from this section.",
              questions: rep(5, "essay", 20),
              answer: 4,
            },
          ],
        },
      ],
    },
  },
  {
    code: "131",
    name: "Physics",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Measurement",
      "Mechanics",
      "Properties of matter",
      "Thermal physics",
      "Oscillations and waves",
      "Optics",
      "Electrostatics",
      "Current electricity",
      "Electromagnetism",
      "Atomic physics",
      "Nuclear physics",
      "Electronics",
      "Environmental physics",
    ],
    papers: {
      acsee: [
        acseeScience1("131/1", "PHYSICS 1"),
        {
          code: "131/2",
          name: "PHYSICS 2",
          duration: 180,
          sections: [
            {
              name: "",
              instruction: "Answer FIVE (05) questions. Each question carries twenty (20) marks.",
              questions: rep(6, "structured", 20),
              answer: 5,
            },
          ],
        },
        acseePractical("131/3", "PHYSICS 3 (ACTUAL PRACTICAL)"),
      ],
    },
  },
  {
    code: "132",
    name: "Chemistry",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Atomic structure",
      "Chemical bonding",
      "Gas laws",
      "Thermochemistry",
      "Chemical equilibrium",
      "Chemical kinetics",
      "Electrochemistry",
      "The periodic table",
      "Organic chemistry",
      "Qualitative analysis",
      "Volumetric analysis",
      "Polymers",
      "Environmental chemistry",
    ],
    papers: {
      acsee: [
        acseeScience1("132/1", "CHEMISTRY 1"),
        {
          code: "132/2",
          name: "CHEMISTRY 2",
          duration: 180,
          sections: [
            {
              name: "",
              instruction: "Answer FIVE (05) questions. Each question carries twenty (20) marks.",
              questions: rep(6, "short", 20),
              answer: 5,
            },
          ],
        },
        acseePractical("132/3", "CHEMISTRY 3 (ACTUAL PRACTICAL)"),
      ],
    },
  },
  {
    code: "133",
    name: "Biology",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Cell biology",
      "Biological molecules",
      "Enzymes",
      "Nutrition",
      "Transport",
      "Respiration",
      "Photosynthesis",
      "Excretion and osmoregulation",
      "Coordination",
      "Genetics",
      "Evolution",
      "Ecology",
      "Growth and development",
    ],
    papers: {
      acsee: [
        acseeScience1("133/1", "BIOLOGY 1", "essay"),
        {
          code: "133/2",
          name: "BIOLOGY 2",
          duration: 180,
          sections: [
            {
              name: "",
              instruction: "Answer FIVE (05) questions. Each question carries twenty (20) marks.",
              questions: rep(6, "essay", 20),
              answer: 5,
            },
          ],
        },
        acseePractical("133/3", "BIOLOGY 3 (ACTUAL PRACTICAL)"),
      ],
    },
  },
  {
    code: "134",
    name: "Agriculture",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Soil science",
      "Crop husbandry",
      "Animal husbandry",
      "Agricultural engineering",
      "Agricultural economics",
      "Farm management",
      "Crop protection",
      "Agricultural extension",
    ],
    papers: {
      acsee: [
        {
          code: "134/1",
          name: "AGRICULTURE 1",
          duration: 180,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions. Each question carries ten (10) marks.",
              questions: rep(10, "short", 10),
            },
          ],
        },
        {
          code: "134/2",
          name: "AGRICULTURE 2",
          duration: 180,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions. Each question carries ten (10) marks.",
              questions: rep(10, "structured", 10),
            },
          ],
        },
        acseePractical("134/3", "AGRICULTURE 3 (PRACTICAL)"),
      ],
    },
  },
  {
    code: "136",
    name: "Computer Science",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Computer systems",
      "Data representation",
      "Algorithms",
      "C++ programming",
      "Data structures",
      "Databases",
      "Networking",
      "Software engineering",
      "Computer ethics",
    ],
    papers: {
      acsee: [
        acseeScience1("136/1", "COMPUTER SCIENCE 1", "essay"),
        {
          code: "136/2",
          name: "COMPUTER SCIENCE 2 (PRACTICAL)",
          duration: 180,
          practical: true,
          sections: [
            {
              name: "",
              instruction:
                "Answer TWO (02) questions, including question 1 which is on C++ programming.",
              questions: rep(3, "practical", 25),
              answer: 2,
              compulsoryFirst: true,
            },
          ],
        },
      ],
    },
  },
  {
    code: "137",
    name: "Information and Computer Studies",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Computer hardware",
      "Software",
      "Operating systems",
      "Office applications",
      "Databases",
      "Internet and networking",
      "Information security",
      "ICT in society",
    ],
    papers: { acsee: [acseeScience1("137", "INFORMATION AND COMPUTER STUDIES", "essay")] },
  },
  {
    code: "141",
    name: "Basic Applied Mathematics",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Sets",
      "Functions",
      "Algebra",
      "Matrices",
      "Linear programming",
      "Differentiation",
      "Integration",
      "Probability",
      "Statistics",
      "Numerical methods",
    ],
    papers: {
      acsee: [
        {
          code: "141",
          name: "BASIC APPLIED MATHEMATICS",
          duration: 180,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions. Each question carries ten (10) marks.",
              questions: rep(10, "short", 10),
            },
          ],
        },
      ],
    },
  },
  {
    code: "142",
    name: "Advanced Mathematics",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Calculating devices",
      "Hyperbolic functions",
      "Linear programming",
      "Statistics",
      "Sets",
      "Functions",
      "Numerical methods",
      "Coordinate geometry I",
      "Integration",
      "Differentiation",
      "Probability",
      "Logic",
      "Vectors",
      "Complex numbers",
      "Trigonometry",
      "Algebra",
      "Differential equations",
      "Coordinate geometry II",
    ],
    papers: {
      acsee: [
        {
          code: "142/1",
          name: "ADVANCED MATHEMATICS 1",
          duration: 180,
          sections: [
            {
              name: "",
              instruction: "Answer ALL questions. Each question carries ten (10) marks.",
              questions: rep(10, "structured", 10),
            },
          ],
        },
        {
          code: "142/2",
          name: "ADVANCED MATHEMATICS 2",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(4, "structured", 15),
            },
            {
              name: "SECTION B",
              instruction: "Answer TWO (02) questions from this section.",
              questions: rep(4, "structured", 20),
              answer: 2,
            },
          ],
        },
      ],
    },
  },
  {
    code: "151",
    name: "Economics",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Basic economic concepts",
      "Demand and supply",
      "Theory of production",
      "Market structures",
      "National income",
      "Money and banking",
      "Public finance",
      "International trade",
      "Economic planning",
      "Development economics",
      "Population and labour",
    ],
    papers: {
      acsee: [
        {
          code: "151/1",
          name: "ECONOMICS 1 (ECONOMIC THEORY)",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(2, "short", 10),
            },
            {
              name: "SECTION B",
              instruction: "Answer TWO (02) questions from this section.",
              questions: rep(3, "structured", 20),
              answer: 2,
            },
            {
              name: "SECTION C",
              instruction: "Answer TWO (02) questions from this section.",
              questions: rep(3, "essay", 20),
              answer: 2,
            },
          ],
        },
        {
          code: "151/2",
          name: "ECONOMICS 2 (ECONOMIC DEVELOPMENT)",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(2, "short", 10),
            },
            {
              name: "SECTION B",
              instruction: "Answer TWO (02) questions from this section.",
              questions: rep(3, "structured", 20),
              answer: 2,
            },
            {
              name: "SECTION C",
              instruction: "Answer TWO (02) questions from this section.",
              questions: rep(3, "essay", 20),
              answer: 2,
            },
          ],
        },
      ],
    },
  },
  {
    code: "152",
    name: "Commerce",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Business organisation",
      "Trade",
      "Marketing",
      "Transport and warehousing",
      "Insurance",
      "Banking and finance",
      "International business",
      "Business law",
      "E-commerce",
    ],
    papers: {
      acsee: [acseeEssayPaper("152/1", "COMMERCE 1"), acseeEssayPaper("152/2", "COMMERCE 2")],
    },
  },
  {
    code: "153",
    name: "Accountancy",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Accounting concepts",
      "Books of original entry",
      "Final accounts",
      "Partnership accounts",
      "Company accounts",
      "Manufacturing accounts",
      "Cost accounting",
      "Budgetary control",
      "Ratio analysis",
      "Public sector accounting",
    ],
    papers: {
      acsee: [
        {
          code: "153/1",
          name: "ACCOUNTANCY 1",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(4, "short", 10),
            },
            {
              name: "SECTION B",
              instruction: "Answer THREE (03) questions from this section.",
              questions: rep(4, "structured", 20),
              answer: 3,
            },
          ],
        },
        {
          code: "153/2",
          name: "ACCOUNTANCY 2",
          duration: 180,
          sections: [
            {
              name: "SECTION A",
              instruction: "Answer ALL questions in this section.",
              questions: rep(4, "short", 10),
            },
            {
              name: "SECTION B",
              instruction: "Answer THREE (03) questions from this section.",
              questions: rep(4, "structured", 20),
              answer: 3,
            },
          ],
        },
      ],
    },
  },
  {
    code: "155",
    name: "Food and Human Nutrition",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "Nutrients and their functions",
      "Food science",
      "Meal planning",
      "Food preservation",
      "Community nutrition",
      "Food hygiene and safety",
      "Nutrition-related disorders",
      "Food service management",
    ],
    papers: {
      acsee: [
        acseeShortEssay("155/1", "FOOD AND HUMAN NUTRITION 1", 6, 10, 20),
        acseeShortEssay("155/2", "FOOD AND HUMAN NUTRITION 2", 6, 10, 20),
        acseePractical("155/3", "FOOD AND HUMAN NUTRITION 3 (PRACTICAL)"),
      ],
    },
  },
  {
    code: "161",
    name: "Education",
    level: "alevel",
    curricula: ["old"],
    topics: [
      "History of education",
      "Philosophy of education",
      "Educational psychology",
      "Curriculum studies",
      "Educational management",
      "Teaching methods",
      "Educational assessment",
    ],
    papers: { acsee: [acseeEssayPaper("161", "EDUCATION")] },
  },
];

/* ------------------------------------------------------------------ */
/* Exports                                                             */
/* ------------------------------------------------------------------ */

export const SUBJECTS: Subject[] = [
  ...PRIMARY_REVISED,
  ...PRIMARY_OLD,
  ...OLEVEL_GENERAL,
  ...OLEVEL_VOCATIONAL,
  ...ALEVEL,
];

export function subjectsFor(
  level: LevelId,
  curriculum: CurriculumId,
  stream?: StreamId,
): Subject[] {
  return SUBJECTS.filter((s) => {
    if (s.level !== level) return false;
    if (!s.curricula.includes(curriculum)) return false;
    if (level === "olevel" && stream && s.stream !== stream) return false;
    return true;
  });
}

/**
 * Syllabus topics a class is actually taught, rather than the whole cycle.
 * Form III and IV draw on the Form III–IV content for a school paper, and on
 * the whole four years when the paper follows the full national format, which
 * is what CSEE examines. Subjects with no published split fall back to the
 * subject's whole-cycle list.
 */
export function topicsFor(
  subject: Subject,
  className: string,
  curriculum: CurriculumId,
  opts: { cumulative?: boolean } = {},
): string[] {
  const exam = nationalExamForClass(className, curriculum);
  const stages = stagesFor(subject.code);
  if (!stages) return subject.topics;

  if (exam === "csee") {
    const later = stages.csee ?? [];
    const earlier = stages.ftna ?? [];
    if (opts.cumulative || isRecurring(subject.code) || !later.length) {
      const union = [...earlier, ...later];
      return union.length ? union : subject.topics;
    }
    return later;
  }

  const list = stages[exam];
  return list && list.length ? list : subject.topics;
}

/** Papers this subject offers to a class, following that class's national format. */
export function papersFor(subject: Subject, className: string, curriculum: CurriculumId): Paper[] {
  const exam = nationalExamForClass(className, curriculum);
  return subject.papers[exam] ?? [];
}

/** True when the subject can actually be examined in this class. */
export const subjectAvailableFor = (
  subject: Subject,
  className: string,
  curriculum: CurriculumId,
) => papersFor(subject, className, curriculum).length > 0;

export const examTypesForLevel = (level: LevelId) =>
  EXAM_TYPES.filter((e) => e.levels.includes(level));

export const examTypesForClass = (level: LevelId, className: string) =>
  examTypesForLevel(level).filter((e) => !e.candidateOnly || isCandidateClass(className));
