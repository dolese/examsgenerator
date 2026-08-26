/**
 * Matching questions must have a unique answer.
 *
 * List B is a set of responses; a repeated one means two letters are equally
 * correct, and the key — which locates a topic by its first position in List B —
 * silently points at whichever came first. Padding a short list by repeating the
 * topic, and drawing distractors without excluding what was already chosen, both
 * produced exactly that.
 *
 *   npx tsx scripts/test-matching.ts
 */
import {
  LEVELS,
  classesFor,
  examTypesForClass,
  subjectsFor,
  type CurriculumId,
} from "../src/data/curriculum";
import { availablePapers, generatePaper } from "../src/lib/exam-generator";

let failures = 0;
function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ok   ${label}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${label}${detail === undefined ? "" : ` — ${JSON.stringify(detail)}`}`);
  }
}

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

interface Problem {
  where: string;
  what: string;
  detail: unknown;
}

const problems: Problem[] = [];
let matchingQuestions = 0;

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

          const where = `${subject.code} ${className} ${type.id}`;
          for (const section of paper.sections) {
            for (const q of section.questions) {
              for (const part of q.parts) {
                if (!part.listA || !part.listB) continue;
                matchingQuestions += 1;

                const dupB = part.listB.filter((v, i) => part.listB!.indexOf(v) !== i);
                if (dupB.length) problems.push({ where, what: "repeated response", detail: dupB });

                const dupA = part.listA.filter((v, i) => part.listA!.indexOf(v) !== i);
                if (dupA.length) problems.push({ where, what: "repeated cue", detail: dupA });

                if (part.listB.length <= part.listA.length) {
                  problems.push({
                    where,
                    what: "no spare responses",
                    detail: { a: part.listA.length, b: part.listB.length },
                  });
                }

                const key = part.answerKey ?? [];
                if (key.length !== part.listA.length) {
                  problems.push({
                    where,
                    what: "key does not cover every cue",
                    detail: { cues: part.listA.length, key: key.length },
                  });
                }
                const bad = key.filter((k) => !LETTERS.slice(0, part.listB!.length).includes(k));
                if (bad.length)
                  problems.push({ where, what: "key letter out of range", detail: bad });

                if (new Set(key).size !== key.length) {
                  problems.push({ where, what: "two cues share an answer", detail: key });
                }
              }
            }
          }
        }
      }
    }
  }
}

console.log(`\nMatching questions across every paper (${matchingQuestions} found)\n`);

const of = (what: string) => problems.filter((p) => p.what === what);

console.log("responses");
check(
  "no response is repeated in List B",
  of("repeated response").length === 0,
  of("repeated response").slice(0, 3),
);
check(
  "no cue is repeated in List A",
  of("repeated cue").length === 0,
  of("repeated cue").slice(0, 3),
);
check(
  "List B always offers more responses than there are cues",
  of("no spare responses").length === 0,
  of("no spare responses").slice(0, 3),
);

console.log("\nthe answer key");
check(
  "every cue has an answer",
  of("key does not cover every cue").length === 0,
  of("key does not cover every cue").slice(0, 3),
);
check(
  "every answer is a letter that exists in List B",
  of("key letter out of range").length === 0,
  of("key letter out of range").slice(0, 3),
);
check(
  "no two cues resolve to the same response",
  of("two cues share an answer").length === 0,
  of("two cues share an answer").slice(0, 3),
);

console.log("\ncoverage");
check("matching questions were actually generated", matchingQuestions > 100, matchingQuestions);

console.log(failures === 0 ? "\nAll checks passed.\n" : `\n${failures} check(s) FAILED.\n`);
process.exit(failures === 0 ? 0 : 1);
