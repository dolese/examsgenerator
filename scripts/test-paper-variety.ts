/**
 * No paper should ask the same question twice.
 *
 * Stems used to be drawn independently per slot, so a ten-item multiple-choice
 * section built from five stems repeated itself by arithmetic — and did, four
 * and five times over on classes with a short topic list. `StemDeck` deals each
 * stem once before any is dealt again and refuses a filled text already used in
 * the paper. This walks every subject, class and exam type to keep it that way.
 *
 *   npx tsx scripts/test-paper-variety.ts
 */
import {
  LEVELS,
  classesFor,
  examTypesForClass,
  subjectsFor,
  type CurriculumId,
} from "../src/data/curriculum";
import { availablePapers, generatePaper, type QPart } from "../src/lib/exam-generator";

let failures = 0;
function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ok   ${label}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${label}${detail === undefined ? "" : ` — ${JSON.stringify(detail)}`}`);
  }
}

const printed = (parts: QPart[]): string[] => {
  const out: string[] = [];
  for (const part of parts) {
    if (part.text) out.push(part.text.trim());
    for (const cue of part.listA ?? []) out.push(cue.trim());
  }
  return out;
};

interface Offender {
  code: string;
  className: string;
  exam: string;
  worst: number;
  text: string;
}

const offenders: Offender[] = [];
let papers = 0;
let totalTexts = 0;
let distinctTexts = 0;

for (const level of LEVELS) {
  for (const curriculum of ["revised", "old"] as CurriculumId[]) {
    for (const className of classesFor(level.id, curriculum)) {
      for (const subject of subjectsFor(level.id, curriculum)) {
        const available = availablePapers(subject.code, className, curriculum);
        if (!available.length) continue;
        for (const type of examTypesForClass(level.id, className)) {
          const paper = generatePaper({
            level: level.id,
            curriculum,
            className,
            subjectCode: subject.code,
            ...(available[0] ? { paperCode: available[0].code } : {}),
            examType: type.id,
            schoolName: "",
            year: 2026,
            topics: [],
            seed: 1,
          });
          if (!paper) continue;
          papers += 1;

          const counts = new Map<string, number>();
          for (const section of paper.sections) {
            for (const q of section.questions) {
              for (const text of printed(q.parts)) {
                counts.set(text, (counts.get(text) ?? 0) + 1);
              }
            }
          }
          totalTexts += [...counts.values()].reduce((a, b) => a + b, 0);
          distinctTexts += counts.size;

          const worst = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
          if (worst && worst[1] > 1) {
            offenders.push({
              code: subject.code,
              className,
              exam: type.id,
              worst: worst[1],
              text: worst[0].slice(0, 60),
            });
          }
        }
      }
    }
  }
}

console.log(`\nPaper variety across ${papers} generated papers\n`);

console.log("repetition");
const variety = distinctTexts / totalTexts;
check(
  `mean within-paper variety is at least 99% (${(variety * 100).toFixed(1)}%)`,
  variety >= 0.99,
);
// A handful of papers repeat a printed *instruction* line where the class has
// too few topics for the allocator to give each question its own. That is a
// budget, not a licence: it must not grow.
check(
  `at most 25 papers repeat any printed line (${offenders.length})`,
  offenders.length <= 25,
  offenders.slice(0, 5),
);
check(
  "no paper prints the same line more than twice",
  offenders.every((o) => o.worst <= 2),
  offenders.filter((o) => o.worst > 2).slice(0, 5),
);

console.log("\nevery paper still builds");
check("2000+ papers generated", papers >= 2000, papers);

console.log(failures === 0 ? "\nAll checks passed.\n" : `\n${failures} check(s) FAILED.\n`);
process.exit(failures === 0 ? 0 : 1);
