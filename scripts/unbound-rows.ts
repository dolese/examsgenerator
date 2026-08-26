/**
 * Prints the specification rows that never find a syllabus topic, next to the
 * topics that were actually available to them.
 *
 * A row that does not bind contributes no weight, so the paper silently stops
 * following NECTA's table of specifications for that part of the syllabus.
 *
 *   npx tsx scripts/unbound-rows.ts          # every table with a gap
 *   npx tsx scripts/unbound-rows.ts 052      # one subject
 */
import {
  SUBJECTS,
  topicsFor,
  type CurriculumId,
  type NationalExamId,
} from "../src/data/curriculum";
import { specTableFor } from "../src/data/topic-weights";
import { topicsMatch } from "../src/lib/topic-match";

const only = process.argv[2];

/** The class whose topic list a paper for this national exam would draw on. */
const CLASS_FOR: Record<NationalExamId, [string, CurriculumId]> = {
  sfna: ["Standard IV", "revised"],
  psle: ["Standard VII", "old"],
  ftna: ["Form II", "revised"],
  csee: ["Form IV", "old"],
  acsee: ["Form VI", "old"],
};

let unboundTotal = 0;

for (const subject of SUBJECTS) {
  if (only && subject.code !== only) continue;
  const table = specTableFor(subject.code);
  if (!table) continue;

  for (const exam of ["ftna", "csee", "acsee"] as const) {
    const rows = table[exam];
    if (!rows?.length) continue;

    const [className, curriculum] = CLASS_FOR[exam];
    // A candidate class writing the national paper draws on the whole course.
    const topics = topicsFor(subject, className, curriculum, { cumulative: true });
    if (!topics.length) continue;

    const unbound = rows.filter(([rowTopic]) => {
      return !topics.some((t) => topicsMatch(rowTopic, t));
    });
    if (!unbound.length) continue;

    unboundTotal += unbound.length;
    console.log(
      `\n${subject.code} ${exam} — ${subject.name}  (${unbound.length}/${rows.length} unbound)`,
    );
    console.log("  rows that bind nothing:");
    for (const [rowTopic, items] of unbound) console.log(`    · ${rowTopic}  (${items} items)`);
    console.log("  topics available:");
    for (const t of topics) console.log(`    - ${t}`);
  }
}

console.log(`\n${unboundTotal} unbound rows.\n`);
