/**
 * Dumps generated papers so their *content* can be read, not just counted.
 *
 * The other scripts check structure — question counts, marks, whether a spec row
 * binds. This one exists to look at the questions themselves and find the ones
 * that read like filler, repeat each other, or ask something the topic cannot
 * support.
 *
 *   npx tsx scripts/audit-papers.ts                  # summary across everything
 *   npx tsx scripts/audit-papers.ts 031 "Form IV"    # print one paper in full
 */
import {
  LEVELS,
  classesFor,
  examTypesForClass,
  subjectsFor,
  type CurriculumId,
  type LevelId,
} from "../src/data/curriculum";
import { availablePapers, generatePaper } from "../src/lib/exam-generator";

const [wantSubject, wantClass] = process.argv.slice(2);

interface Row {
  subject: string;
  code: string;
  className: string;
  paper: string;
  exam: string;
  questions: number;
  marks: number;
  /** Distinct question texts over total parts: 1.0 means nothing repeats. */
  variety: number;
  duplicates: string[];
  emptyish: string[];
  topics: number;
}

function auditOne(
  level: LevelId,
  curriculum: CurriculumId,
  className: string,
  code: string,
  name: string,
  paperCode: string | undefined,
  examType: string,
  seed: number,
): Row | null {
  const paper = generatePaper({
    level,
    curriculum,
    className,
    subjectCode: code,
    ...(paperCode ? { paperCode } : {}),
    examType: examType as never,
    schoolName: "",
    year: 2026,
    topics: [],
    seed,
  });
  if (!paper) return null;

  const texts: string[] = [];
  const topics = new Set<string>();
  for (const section of paper.sections) {
    for (const q of section.questions) {
      topics.add(q.topic);
      for (const part of q.parts) {
        if (part.text) texts.push(part.text.trim());
        for (const cue of part.listA ?? []) texts.push(cue.trim());
      }
    }
  }

  const seen = new Map<string, number>();
  for (const t of texts) seen.set(t, (seen.get(t) ?? 0) + 1);
  const duplicates = [...seen.entries()]
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1])
    .map(([t, n]) => `${n}x ${t.slice(0, 70)}`);

  // A question that is barely a sentence is almost certainly a stem that never
  // got filled in.
  const emptyish = texts.filter((t) => t.length < 25).map((t) => t.slice(0, 60));

  return {
    subject: name,
    code,
    className,
    paper: paper.paperCode,
    exam: examType,
    questions: paper.sections.reduce((n, s) => n + s.questions.length, 0),
    marks: paper.totalMarks,
    variety: texts.length ? seen.size / texts.length : 1,
    duplicates,
    emptyish,
    topics: topics.size,
  };
}

/* One paper, printed in full. */
if (wantSubject && wantClass) {
  for (const level of LEVELS) {
    for (const curriculum of ["revised", "old"] as const) {
      if (!classesFor(level.id, curriculum).includes(wantClass)) continue;
      const subject = subjectsFor(level.id, curriculum).find((s) => s.code === wantSubject);
      if (!subject) continue;
      for (const p of availablePapers(subject.code, wantClass, curriculum)) {
        const paper = generatePaper({
          level: level.id,
          curriculum,
          className: wantClass,
          subjectCode: subject.code,
          paperCode: p.code,
          examType: "mock",
          schoolName: "",
          year: 2026,
          topics: [],
          seed: 1,
        });
        if (!paper) continue;
        console.log(`\n${"=".repeat(78)}\n${paper.paperCode} ${paper.subjectLine} — ${wantClass}`);
        console.log(`${paper.formatNote} · ${paper.totalMarks} marks\n`);
        for (const section of paper.sections) {
          console.log(`\n--- ${section.name} (${section.marks} marks) ---`);
          console.log(`${section.instruction}\n`);
          for (const q of section.questions) {
            console.log(`${q.number} [${q.topic} · ${q.kind} · ${q.marks}m]`);
            for (const part of q.parts) {
              if (part.label) console.log(`   ${part.label} ${part.text}`);
              else console.log(`   ${part.text}`);
              for (const cue of part.listA ?? []) console.log(`      ${cue}`);
              if (part.listB) console.log(`      List B: ${part.listB.join(" | ")}`);
              if (part.options) console.log(`      ${part.options.join(" | ")}`);
            }
            console.log("");
          }
        }
      }
      process.exit(0);
    }
  }
  console.error(`No paper for ${wantSubject} in ${wantClass}.`);
  process.exit(1);
}

/* Everything, summarised. */
const rows: Row[] = [];
for (const level of LEVELS) {
  for (const curriculum of ["revised", "old"] as const) {
    for (const className of classesFor(level.id, curriculum)) {
      for (const subject of subjectsFor(level.id, curriculum)) {
        const papers = availablePapers(subject.code, className, curriculum);
        if (!papers.length) continue;
        for (const type of examTypesForClass(level.id, className)) {
          const row = auditOne(
            level.id,
            curriculum,
            className,
            subject.code,
            subject.name,
            papers[0]?.code,
            type.id,
            1,
          );
          if (row) rows.push(row);
        }
      }
    }
  }
}

const byVariety = [...rows].sort((a, b) => a.variety - b.variety);
console.log(`\n${rows.length} papers generated across every subject, class and exam type.\n`);

console.log("Worst repetition within a single paper");
for (const r of byVariety.slice(0, 20)) {
  console.log(
    `  ${(r.variety * 100).toFixed(0).padStart(3)}%  ${r.code} ${r.paper.padEnd(7)} ${r.className.padEnd(9)} ${r.exam.padEnd(9)} ${r.subject}`,
  );
  for (const d of r.duplicates.slice(0, 3)) console.log(`          ${d}`);
}

const withEmpty = rows.filter((r) => r.emptyish.length);
console.log(`\nSuspiciously short question text: ${withEmpty.length} papers`);
for (const r of withEmpty.slice(0, 10)) {
  console.log(`  ${r.code} ${r.className} ${r.exam}: ${r.emptyish.slice(0, 3).join(" / ")}`);
}

const thinTopics = rows.filter((r) => r.topics < 4 && r.questions >= 8);
console.log(`\nPapers drawing on fewer than four topics: ${thinTopics.length}`);
for (const r of thinTopics.slice(0, 10)) {
  console.log(`  ${r.topics} topics  ${r.code} ${r.paper} ${r.className} ${r.exam} ${r.subject}`);
}

const mean = rows.reduce((n, r) => n + r.variety, 0) / rows.length;
console.log(`\nMean within-paper variety: ${(mean * 100).toFixed(1)}%`);
console.log(`Papers with any repeated question: ${rows.filter((r) => r.variety < 1).length}\n`);
