/**
 * Do NECTA's specification rows actually land on our syllabus topics?
 *
 * The weights are useless if the row wording never matches a topic name — the
 * generator would fall back to weighting evenly and nothing would look wrong.
 * This reports the binding rate per subject rather than asserting a number, so
 * a regression in either data set shows up as a drop.
 */
import {
  SUBJECTS,
  nationalExamForClass,
  topicsFor,
  type NationalExamId,
} from "../src/data/curriculum";
import { SPEC_TABLES } from "../src/data/topic-weights";
import { topicsMatch } from "../src/lib/topic-match";

let failures = 0;
const report: { code: string; name: string; stage: string; bound: number; rows: number }[] = [];

for (const [code, table] of Object.entries(SPEC_TABLES)) {
  const subject = SUBJECTS.find((s) => s.code === code);
  if (!subject) continue;

  for (const stage of ["ftna", "csee", "acsee"] as const) {
    const rows = table[stage];
    if (!rows?.length) continue;

    // The class whose papers this stage covers.
    const className = stage === "ftna" ? "Form II" : stage === "csee" ? "Form IV" : "Form VI";
    const curriculum = subject.curricula.includes("old") ? "old" : "revised";
    if (nationalExamForClass(className, curriculum) !== (stage as NationalExamId)) continue;

    const pool = topicsFor(subject, className, curriculum, { cumulative: true });
    if (!pool.length) continue;

    // The generator's own matcher, so this measures what a paper really does.
    const bound = rows.filter(([rowTopic]) => pool.some((t) => topicsMatch(rowTopic, t))).length;

    report.push({ code, name: subject.name, stage, bound, rows: rows.length });
  }
}

report.sort((a, b) => a.bound / a.rows - b.bound / b.rows);

console.log("\nSpecification rows binding to syllabus topics\n");
let totalRows = 0;
let totalBound = 0;
for (const r of report) {
  totalRows += r.rows;
  totalBound += r.bound;
  const pct = Math.round((r.bound / r.rows) * 100);
  const flag = pct === 0 ? "  NONE" : pct < 50 ? "  low " : "  ok  ";
  console.log(
    `${flag} ${r.code} ${r.stage.padEnd(5)} ${String(r.bound).padStart(2)}/${String(r.rows).padEnd(2)} ${pct}%  ${r.name}`,
  );
}

const overall = Math.round((totalBound / totalRows) * 100);
console.log(`\n${totalBound}/${totalRows} rows bind (${overall}%) across ${report.length} tables.`);

// A table that binds nothing is worse than no table: it means the weights are
// silently inert for that subject.
const inert = report.filter((r) => r.bound === 0);
if (inert.length) {
  failures += inert.length;
  console.log(
    `\n${inert.length} table(s) bind nothing: ${inert.map((r) => `${r.code}/${r.stage}`).join(", ")}`,
  );
} else {
  console.log("\nEvery shipped table binds at least one topic.");
}

process.exit(failures === 0 ? 0 : 1);
