import {
  EXAM_TYPES,
  NATIONAL_EXAM_BY_CLASS,
  SUBJECTS,
  type ExamTypeId,
  type LevelId,
  type SectionTemplate,
} from "@/data/curriculum";
import {
  ESSAY_STEMS,
  OBJECTIVE_OPTIONS,
  OBJECTIVE_STEMS,
  PRACTICAL_STEMS,
  SHORT_STEMS,
  STRUCTURED_STEMS,
} from "@/data/stems";

export interface GenerateConfig {
  level: LevelId;
  className: string;
  subjectCode: string;
  examType: ExamTypeId;
  schoolName: string;
  year: number;
  topics: string[];
  seed: number;
}

export interface GeneratedQuestion {
  number: string;
  text: string;
  options?: string[];
  marks: number;
  topic: string;
}

export interface GeneratedSection {
  name: string;
  instruction: string;
  marks: number;
  questions: GeneratedQuestion[];
}

export interface GeneratedPaper {
  schoolName: string;
  title: string;
  subjectLine: string;
  className: string;
  year: number;
  duration: number;
  totalMarks: number;
  nationalRef: string | null;
  instructions: string[];
  sections: GeneratedSection[];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ROMAN = ["A", "B", "C", "D", "E", "F"];

function stemsFor(type: SectionTemplate["questionType"]) {
  switch (type) {
    case "objective":
      return OBJECTIVE_STEMS;
    case "short":
      return SHORT_STEMS;
    case "structured":
      return STRUCTURED_STEMS;
    case "essay":
      return ESSAY_STEMS;
    default:
      return PRACTICAL_STEMS;
  }
}

function scaleCount(count: number, scale: number) {
  return Math.max(1, Math.round(count * scale));
}

export function generatePaper(config: GenerateConfig): GeneratedPaper {
  const subject = SUBJECTS.find((s) => s.code === config.subjectCode)!;
  const examType = EXAM_TYPES.find((e) => e.id === config.examType)!;
  const rand = mulberry32(config.seed);
  const topics = config.topics.length ? config.topics : subject.topics;

  let topicCursor = Math.floor(rand() * topics.length);
  const nextTopic = (): string => {
    const t = topics[topicCursor % topics.length] ?? "the syllabus";
    topicCursor += 1;
    return t;
  };

  let objectiveIndex = 0;
  const sections: GeneratedSection[] = subject.sections.map((tpl, si) => {
    const count = scaleCount(tpl.questions, examType.scale);
    const stems = stemsFor(tpl.questionType);
    const questions: GeneratedQuestion[] = [];

    for (let i = 0; i < count; i++) {
      const topic = nextTopic();
      const stem = (stems[Math.floor(rand() * stems.length)] ?? "Explain {topic}.").replace(
        /{topic}/g,
        topic.toLowerCase(),
      );
      const isObjective = tpl.questionType === "objective";
      if (isObjective) objectiveIndex += 1;
      const base: GeneratedQuestion = {
        number: isObjective ? `(${romanize(objectiveIndex)})` : `${i + 1}.`,
        text: stem,
        marks: tpl.marksPerQuestion,
        topic,
      };
      if (isObjective) {
        base.options =
          OBJECTIVE_OPTIONS[Math.floor(rand() * OBJECTIVE_OPTIONS.length)] ?? OBJECTIVE_OPTIONS[0]!;
      }
      questions.push(base);
    }

    const answered = tpl.answerAll ? count : Math.max(1, Math.round(count * 0.6));
    void si;
    return {
      name: tpl.name,
      instruction: tpl.instruction,
      marks: answered * tpl.marksPerQuestion,
      questions,
    };
  });

  const totalMarks = sections.reduce((sum, s) => sum + s.marks, 0);
  const duration = Math.max(30, Math.round((subject.duration * examType.durationFactor) / 15) * 15);
  const nationalRef = NATIONAL_EXAM_BY_CLASS[config.className] ?? null;

  return {
    schoolName: config.schoolName || "EXAMSTZ SECONDARY SCHOOL",
    title: `${examType.name.toUpperCase()} - ${config.year}`,
    subjectLine: `${subject.code} ${subject.name.toUpperCase()}`,
    className: config.className,
    year: config.year,
    duration,
    totalMarks,
    nationalRef,
    instructions: buildInstructions(sections, duration, config, nationalRef),
    sections,
  };
}

function romanize(n: number) {
  const map: [number, string][] = [
    [10, "x"],
    [9, "ix"],
    [5, "v"],
    [4, "iv"],
    [1, "i"],
  ];
  let out = "";
  let value = n;
  for (const [num, sym] of map) {
    while (value >= num) {
      out += sym;
      value -= num;
    }
  }
  return out;
}

function buildInstructions(
  sections: GeneratedSection[],
  duration: number,
  config: GenerateConfig,
  nationalRef: string | null,
) {
  const hours = Math.floor(duration / 60);
  const mins = duration % 60;
  const time = `${hours ? `${hours} Hour${hours > 1 ? "s" : ""}` : ""}${mins ? `${hours ? " " : ""}${mins} Minutes` : ""}`;
  const list = [
    `This paper consists of ${sections.length} section${sections.length > 1 ? "s" : ""}: ${sections.map((s) => s.name.split(" ").pop()).join(", ")}.`,
    "Answer questions as instructed in each section.",
    `Time allowed: ${time}.`,
    "Write your Examination Number on every page of your answer booklet.",
    "Cellular phones and any unauthorised materials are not allowed in the examination room.",
  ];
  if (nationalRef) {
    list.push(`This paper follows the ${nationalRef} format issued by NECTA for the revised curriculum.`);
  }
  if (config.level !== "primary") {
    list.push("Non-programmable calculators and mathematical tables may be used where necessary.");
  }
  return list;
}