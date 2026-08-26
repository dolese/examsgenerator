/**
 * Seeds the question bank with variants for every slot of one real paper, so
 * the app can be exercised end to end without an API key: the writer should
 * reuse everything and call the model for nothing.
 */
import { generatePaper } from "../src/lib/exam-generator";
import { saveToBank, type BankContext } from "../src/lib/question-bank";
import type { AiQuestionPart, AiSlotRequest } from "../src/lib/ai-questions.functions";

// Form IV History under the old syllabi — a CSEE paper, so it has the
// ten-item objective question and the matching question that exercise every
// branch of the marking scheme.
const CLASS_NAME = "Form IV";
const CURRICULUM = "old";

const paper = generatePaper({
  level: "olevel",
  curriculum: CURRICULUM,
  className: CLASS_NAME,
  subjectCode: "012",
  examType: "mock",
  schoolName: "",
  year: new Date().getFullYear(),
  topics: [],
  seed: 1,
});

if (!paper) {
  console.error("No paper generated — check the config.");
  process.exit(1);
}

const ctx: BankContext = {
  subject: "History",
  className: CLASS_NAME,
  curriculum: CURRICULUM,
  nationalExam: paper.nationalExam.toUpperCase(),
  medium: paper.medium,
};

const slots: AiSlotRequest[] = paper.slotIndex.map((s) => ({
  topic: s.topic,
  kind: s.kind,
  marks: s.marks,
  section: s.section,
  ...(s.items ? { items: s.items } : {}),
}));

/**
 * Stand-ins for what the writer returns, including the answer fields, so the
 * marking scheme can be exercised end to end without an API key.
 */
function partsFor(slot: AiSlotRequest, variant: number): AiQuestionPart[] {
  const topic = slot.topic.split("; ")[0]?.toLowerCase() ?? "the syllabus";

  if (slot.kind === "objective" && slot.items) {
    const roman = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii"];
    return Array.from({ length: slot.items }, (_, i) => ({
      label: `(${roman[i] ?? i + 1})`,
      text: `[bank v${variant}] Which statement about ${topic} is correct?`,
      options: ["First choice", "Second choice", "Third choice", "Fourth choice"],
      // Rotate so the scheme is visibly not all "A".
      answerIndex: (i + variant) % 4,
    }));
  }

  if (slot.kind === "matching" && slot.items) {
    const listA = Array.from({ length: slot.items }, (_, i) => `Cue ${i + 1} about ${topic}`);
    const listB = Array.from({ length: slot.items + 2 }, (_, i) => `Response ${i + 1}`);
    return [
      {
        text: `[bank v${variant}] Match List A with List B.`,
        listA,
        listB,
        answerKey: listA.map((_, i) => String.fromCharCode(65 + ((i + variant) % listB.length))),
      },
    ];
  }

  return [
    {
      label: "(a)",
      text: `[bank v${variant}] Work through the ${topic} problem set out below, showing every step.`,
      markingGuide: `Any ${Math.max(2, Math.round(slot.marks / 3))} of the accepted methods; 1 mark per correct step.`,
    },
    {
      label: "(b)",
      text: `[bank v${variant}] A trader in Mwanza faces the same situation. Apply ${topic} and interpret your answer.`,
      markingGuide: "Correct working 60%, interpretation 30%, stated assumption 10%.",
    },
  ];
}

async function main() {
  console.log(`Seeding ${slots.length} slots x 3 variants for ${paper!.paperCode}…`);
  for (let variant = 1; variant <= 3; variant++) {
    await saveToBank(
      ctx,
      slots.map((slot) => ({
        slot,
        parts: partsFor(slot, variant),
      })),
      "seed-script",
    );
  }
  console.log("Done. Now click “Write fresh questions with AI” with no API key set.");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
