/**
 * How much does a paper actually change when you reshuffle it?
 *
 * `test-paper-variety.ts` proves no question repeats *within* one paper. This
 * asks the harder question: across the papers one teacher would generate over a
 * term, is the variation real, or only the numbers moving?
 *
 * Three measures, from weakest to strongest:
 *   verbatim   — the same sentence, word for word
 *   skeleton   — the same sentence with the digits blanked, so "2x + 5 = 15"
 *                and "3x + 7 = 24" count as one
 *   blueprint  — the same topic, question kind and skeleton together
 *
 *   npx tsx scripts/audit-repetition.ts
 *   npx tsx scripts/audit-repetition.ts 043 "Form II" 12
 */
import { subjectsFor, type CurriculumId, type LevelId } from "../src/data/curriculum";
import { availablePapers, generatePaper, type QPart } from "../src/lib/exam-generator";

const [wantCode, wantClass, wantRuns] = process.argv.slice(2);
const RUNS = Number(wantRuns) || 8;

/** Digits and common quantities blanked, so only the shape of the sentence is left. */
const skeleton = (text: string) =>
  text
    .replace(/\d+(\.\d+)?/g, "#")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

interface Row {
  code: string;
  name: string;
  className: string;
  questions: number;
  verbatim: number;
  skeletons: number;
  blueprints: number;
}

function texts(parts: QPart[]): string[] {
  const out: string[] = [];
  for (const part of parts) {
    if (part.text) out.push(part.text.trim());
    for (const cue of part.listA ?? []) out.push(cue.trim());
  }
  return out;
}

function audit(
  level: LevelId,
  curriculum: CurriculumId,
  className: string,
  code: string,
  name: string,
): Row | null {
  const papers = availablePapers(code, className, curriculum);
  if (!papers.length) return null;

  const verbatim = new Set<string>();
  const skeletons = new Set<string>();
  const blueprints = new Set<string>();
  let questions = 0;

  for (let seed = 1; seed <= RUNS; seed += 1) {
    const paper = generatePaper({
      level,
      curriculum,
      className,
      subjectCode: code,
      ...(papers[0] ? { paperCode: papers[0].code } : {}),
      examType: "terminal",
      schoolName: "",
      year: 2026,
      topics: [],
      seed,
    });
    if (!paper) return null;
    for (const section of paper.sections) {
      for (const q of section.questions) {
        for (const t of texts(q.parts)) {
          questions += 1;
          verbatim.add(t);
          const sk = skeleton(t);
          skeletons.add(sk);
          blueprints.add(`${q.topic}|${q.kind}|${sk}`);
        }
      }
    }
  }
  return {
    code,
    name,
    className,
    questions,
    verbatim: verbatim.size,
    skeletons: skeletons.size,
    blueprints: blueprints.size,
  };
}

const rows: Row[] = [];
if (wantCode && wantClass) {
  const level: LevelId = wantClass.startsWith("Standard")
    ? "primary"
    : ["Form V", "Form VI"].includes(wantClass)
      ? "alevel"
      : "olevel";
  for (const curriculum of ["revised", "old"] as CurriculumId[]) {
    const subject = subjectsFor(level, curriculum).find((s) => s.code === wantCode);
    if (!subject) continue;
    const row = audit(level, curriculum, wantClass, subject.code, subject.name);
    if (row) rows.push(row);
    break;
  }
} else {
  for (const [level, className, curriculum] of [
    ["olevel", "Form II", "revised"],
    ["olevel", "Form IV", "old"],
    ["alevel", "Form VI", "old"],
  ] as const) {
    for (const subject of subjectsFor(
      level,
      curriculum,
      level === "olevel" ? "general" : undefined,
    )) {
      const row = audit(level, curriculum, className, subject.code, subject.name);
      if (row) rows.push(row);
    }
  }
}

console.log(`\nAcross ${RUNS} reshuffles of the same paper\n`);
console.log("  distinct as a % of all question texts produced");
console.log("  verbatim  skeleton  blueprint   subject");

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(0)}%`.padStart(8);
const sorted = [...rows].sort((a, b) => a.skeletons / a.questions - b.skeletons / b.questions);

for (const r of sorted.slice(0, 18)) {
  console.log(
    `${pct(r.verbatim, r.questions)}${pct(r.skeletons, r.questions)}${pct(r.blueprints, r.questions)}   ${r.code} ${r.name} (${r.className})`,
  );
}

const sum = (f: (r: Row) => number) => rows.reduce((n, r) => n + f(r), 0);
const q = sum((r) => r.questions);
console.log(
  `\n  ${rows.length} papers · ${q} question texts` +
    `\n  verbatim distinct   ${pct(
      sum((r) => r.verbatim),
      q,
    ).trim()}` +
    `\n  skeleton distinct   ${pct(
      sum((r) => r.skeletons),
      q,
    ).trim()}` +
    `\n  blueprint distinct  ${pct(
      sum((r) => r.blueprints),
      q,
    ).trim()}\n`,
);
console.log(
  "  A wide gap between verbatim and skeleton is the number-variation trap:\n" +
    "  the sentences differ, but only because the figures in them moved.\n",
);
