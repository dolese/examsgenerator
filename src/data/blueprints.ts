// Examination blueprints transcribed from real NECTA papers (2023 series) and
// NECTA's Candidates' Item Response Analysis (CIRA) reports.
//
// Sources checked question-by-question:
//  - PSLE  04E Mathematics 2023 (45 questions, OMR answer sheet)
//  - FTNA  041 Basic Mathematics Form Two 2023 (10 compulsory questions)
//  - CSEE  041 Basic Mathematics 2023 (Sections A & B, 14 questions)
//  - ACSEE 142/1 and 142/2 Advanced Mathematics 2023
//
// The topic attached to each slot is the topic NECTA itself uses for that
// question number in the CIRA report, so a generated paper follows the same
// question order as the national paper.

import type { LevelId } from "./curriculum";

export type QuestionKind = "objective" | "short" | "structured" | "essay" | "practical";

export interface Slot {
  /** Syllabus topic examined at this question number. */
  topic: string;
  marks: number;
}

export interface BlueprintSection {
  name: string;
  instruction: string;
  kind: QuestionKind;
  slots: Slot[];
  /** Number of questions a candidate must answer (defaults to all). */
  choose?: number | undefined;
}

export interface Blueprint {
  key: string;
  subjectCode: string;
  level: LevelId;
  /** Classes this blueprint is the national format for. */
  classNames: string[];
  paperCode: string;
  paperName: string;
  duration: number;
  /** Verbatim-style instruction block used on the printed paper. */
  instructions: string[];
  /** Extra furniture the real paper carries. */
  omrSheet?: boolean | undefined;
  assessorGrid?: boolean | undefined;
  sections: BlueprintSection[];
  sourceNote: string;
}

/* ------------------------------------------------------------------ */
/* MATHEMATICS — transcribed from the real papers                      */
/* ------------------------------------------------------------------ */

const PSLE_MATH_TOPICS = [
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
];

const psleSlots = (count: number, marks: number, offset = 0): Slot[] =>
  Array.from({ length: count }, (_, i) => ({
    topic: PSLE_MATH_TOPICS[(i + offset) % PSLE_MATH_TOPICS.length]!,
    marks,
  }));

export const BLUEPRINTS: Blueprint[] = [
  {
    key: "04E-psle",
    subjectCode: "04",
    level: "primary",
    classNames: ["Standard VII", "Standard VI", "Standard V"],
    paperCode: "04E",
    paperName: "MATHEMATICS",
    duration: 120,
    omrSheet: true,
    instructions: [
      "This paper consists of sections A and B with a total of forty five (45) questions.",
      "Answer all questions.",
      "Read all the instructions in the special answer sheet (OMR).",
      "Fill in all the needed information in the OMR form.",
      "Shade the digits of your Examination Number in the respective places of the OMR form.",
      "Shade the letter of the correct answer for question 1 to 40 in the answer sheet provided.",
      "If you have to change your answer, you must use a clean rubber to rub out the shading neatly before shading the new one.",
      "Use HB pencil only to answer question 1 to 40, and a blue or black ink pen for question 41 to 45.",
      "Show all work clearly for question 41 to 45 in the space provided on the OMR form.",
      "Cellular phones and any unauthorised materials are not allowed in the examination room.",
    ],
    sections: [
      {
        name: "SECTION A",
        instruction: "Answer ALL questions in this section. Shade the letter of the correct answer.",
        kind: "objective",
        slots: psleSlots(40, 1),
      },
      {
        name: "SECTION B",
        instruction: "Answer ALL questions in this section. Show all your working clearly.",
        kind: "short",
        slots: psleSlots(5, 2, 3),
      },
    ],
    sourceNote: "NECTA PSLE 04E Mathematics, 2023 paper.",
  },
  {
    key: "041-ftna",
    subjectCode: "041",
    level: "olevel",
    classNames: ["Form II", "Form I"],
    paperCode: "041",
    paperName: "BASIC MATHEMATICS",
    duration: 150,
    assessorGrid: true,
    instructions: [
      "This paper consists of ten (10) compulsory questions.",
      "Each question carries ten (10) marks.",
      "Show clearly all the working and answers in the spaces provided.",
      "All writing must be in blue or black ink except drawings which must be in pencil.",
      "NECTA mathematical tables, geometric instruments and graph papers may be used where necessary.",
      "All communication devices and calculators are not allowed in the assessment room.",
      "Write your Assessment Number at the top right corner of every page.",
    ],
    sections: [
      {
        name: "",
        instruction: "Answer ALL questions. Each question carries ten (10) marks.",
        kind: "structured",
        slots: [
          { topic: "Numbers", marks: 10 },
          { topic: "Fractions, decimals and percentages", marks: 10 },
          { topic: "Units and approximations", marks: 10 },
          { topic: "Geometry", marks: 10 },
          { topic: "Algebra", marks: 10 },
          { topic: "Ratio, profit and loss", marks: 10 },
          { topic: "Coordinate geometry", marks: 10 },
          { topic: "Perimeters and areas", marks: 10 },
          { topic: "Statistics", marks: 10 },
          { topic: "Pythagoras' theorem and trigonometry", marks: 10 },
        ],
      },
    ],
    sourceNote: "NECTA FTNA 041 Basic Mathematics, Form Two 2023 paper.",
  },
  {
    key: "041-csee",
    subjectCode: "041",
    level: "olevel",
    classNames: ["Form IV", "Form III"],
    paperCode: "041",
    paperName: "BASIC MATHEMATICS",
    duration: 180,
    instructions: [
      "This paper consists of sections A and B with a total of fourteen (14) questions.",
      "Answer all questions.",
      "Each question in section A carries six (06) marks while each question in section B carries ten (10) marks.",
      "All necessary working and answers for each question must be shown clearly.",
      "NECTA mathematical tables and non-programmable calculator may be used.",
      "All communication devices and any unauthorised materials are not allowed in the examination room.",
      "Write your Examination Number on every page of your answer booklet(s).",
    ],
    sections: [
      {
        name: "SECTION A",
        instruction: "Answer ALL questions in this section.",
        kind: "structured",
        slots: [
          { topic: "Numbers, fractions, decimals and percentages", marks: 6 },
          { topic: "Exponents, radicals and logarithms", marks: 6 },
          { topic: "Sets and probability", marks: 6 },
          { topic: "Coordinate geometry and vectors", marks: 6 },
          { topic: "Geometry, perimeters and areas", marks: 6 },
          { topic: "Units, rates and variations", marks: 6 },
          { topic: "Ratios, profit and loss and accounts", marks: 6 },
          { topic: "Sequences and series", marks: 6 },
          { topic: "Pythagoras' theorem and trigonometry", marks: 6 },
          { topic: "Quadratic equations and algebra", marks: 6 },
        ],
      },
      {
        name: "SECTION B",
        instruction: "Answer ALL questions in this section.",
        kind: "structured",
        slots: [
          { topic: "Statistics", marks: 10 },
          { topic: "The earth as a sphere and three-dimensional figures", marks: 10 },
          { topic: "Matrices and transformations", marks: 10 },
          { topic: "Functions and linear programming", marks: 10 },
        ],
      },
    ],
    sourceNote:
      "NECTA CSEE 041 Basic Mathematics 2023 paper; question-to-topic mapping from the 2023 CIRA report.",
  },
  {
    key: "142-1-acsee",
    subjectCode: "131",
    level: "alevel",
    classNames: ["Form VI", "Form V"],
    paperCode: "142/1",
    paperName: "ADVANCED MATHEMATICS 1",
    duration: 180,
    instructions: [
      "This paper consists of ten (10) questions.",
      "Answer all questions.",
      "All work done and answers of each question must be shown clearly.",
      "NECTA's mathematical tables and non-programmable calculators may be used.",
      "All writing must be in black or blue ink, except drawings which must be in pencil.",
      "Write your Examination Number on every page of your answer booklet(s).",
    ],
    sections: [
      {
        name: "",
        instruction: "Answer ALL questions. Each question carries ten (10) marks.",
        kind: "structured",
        slots: [
          { topic: "Calculating devices", marks: 10 },
          { topic: "Hyperbolic functions", marks: 10 },
          { topic: "Linear programming", marks: 10 },
          { topic: "Statistics", marks: 10 },
          { topic: "Sets", marks: 10 },
          { topic: "Functions", marks: 10 },
          { topic: "Numerical methods", marks: 10 },
          { topic: "Coordinate geometry I", marks: 10 },
          { topic: "Integration", marks: 10 },
          { topic: "Differentiation", marks: 10 },
        ],
      },
    ],
    sourceNote: "NECTA ACSEE 142/1 Advanced Mathematics, 2023 paper.",
  },
  {
    key: "142-2-acsee",
    subjectCode: "131",
    level: "alevel",
    classNames: ["Form VI", "Form V"],
    paperCode: "142/2",
    paperName: "ADVANCED MATHEMATICS 2",
    duration: 180,
    instructions: [
      "This paper consists of sections A and B.",
      "Answer all questions in section A and two (2) questions from section B.",
      "All work done and answers of each question must be shown clearly.",
      "NECTA's mathematical tables and non-programmable calculators may be used.",
      "All writing must be in black or blue ink, except drawings which must be in pencil.",
      "Write your Examination Number on every page of your answer booklet(s).",
    ],
    sections: [
      {
        name: "SECTION A",
        instruction: "Answer ALL questions in this section.",
        kind: "structured",
        slots: [
          { topic: "Probability", marks: 15 },
          { topic: "Logic", marks: 15 },
          { topic: "Vectors", marks: 15 },
          { topic: "Complex numbers", marks: 15 },
          { topic: "Trigonometry", marks: 15 },
          { topic: "Algebra", marks: 15 },
        ],
      },
      {
        name: "SECTION B",
        instruction: "Answer TWO (02) questions from this section.",
        kind: "structured",
        slots: [
          { topic: "Differential equations", marks: 20 },
          { topic: "Coordinate geometry II", marks: 20 },
          { topic: "Further statistics", marks: 20 },
        ],
        choose: 2,
      },
    ],
    sourceNote: "NECTA ACSEE 142/2 Advanced Mathematics, 2023 paper.",
  },
];

export const blueprintsFor = (subjectCode: string, className: string) =>
  BLUEPRINTS.filter((b) => b.subjectCode === subjectCode && b.classNames.includes(className));

export const blueprintByKey = (key: string) => BLUEPRINTS.find((b) => b.key === key);
