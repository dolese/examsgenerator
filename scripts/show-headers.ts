/**
 * Prints the header of one paper per exam type, so the wording can be read
 * against the real papers transcribed in docs/paper-headers.md.
 *
 *   npx tsx scripts/show-headers.ts               # O-level, all seven types
 *   npx tsx scripts/show-headers.ts 01 "Standard VII"   # a Kiswahili paper
 */
import {
  EXAM_TYPES,
  examTypesForClass,
  type CurriculumId,
  type LevelId,
} from "../src/data/curriculum";
import { availablePapers, generatePaper } from "../src/lib/exam-generator";

const [code = "031", className = "Form IV"] = process.argv.slice(2);

const level: LevelId = className.startsWith("Standard")
  ? "primary"
  : ["Form V", "Form VI"].includes(className)
    ? "alevel"
    : "olevel";
const curriculum: CurriculumId = className === "Standard VII" ? "old" : "revised";

const papers = availablePapers(code, className, curriculum);
if (!papers.length) {
  console.error(`No paper for ${code} in ${className}.`);
  process.exit(1);
}

for (const type of examTypesForClass(level, className)) {
  for (const term of type.termScoped ? ([1, 2] as const) : ([undefined] as const)) {
    const paper = generatePaper({
      level,
      curriculum,
      className,
      subjectCode: code,
      ...(papers[0] ? { paperCode: papers[0].code } : {}),
      examType: type.id,
      schoolName: "MWENGE SECONDARY SCHOOL",
      year: 2026,
      topics: [],
      ...(term ? { term } : {}),
      seed: 1,
    });
    if (!paper) continue;

    const label = `${type.id}${term ? ` (term ${term})` : ""}`;
    console.log(`\n${"─".repeat(72)}\n${label}\n`);
    if (paper.numberAtTop) {
      console.log(`${" ".repeat(34)}Candidate's Assessment Number ...............\n`);
    }
    console.log(centre(paper.schoolName));
    console.log(centre(paper.examLine));
    console.log(centre(`${paper.paperCode} ${paper.subjectLine.toUpperCase()}`));
    console.log(`\n${paper.timeLabel.padEnd(54)}${paper.yearLabel}`);
    console.log(`\n${centre("Instructions")}`);
    console.log(`  1. ${paper.instructions[0]}`);
  }
}

console.log(
  `\n${"─".repeat(72)}\nExam types with header wording: ${EXAM_TYPES.map((t) => t.headerName).join(" · ")}\n`,
);

function centre(text: string, width = 72) {
  const pad = Math.max(0, Math.floor((width - text.length) / 2));
  return " ".repeat(pad) + text;
}
