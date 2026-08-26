/**
 * Deleting a choice must carry the correct answer with it.
 *
 * Removing an option above the correct one shifts every later option down, so
 * leaving `answerIndex` alone would silently mark a different choice correct —
 * the kind of mistake nobody notices until a class has been marked against it.
 *
 *   npx tsx scripts/test-question-edits.ts
 */
import { withoutOption } from "../src/lib/question-edits";

let failures = 0;
function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ok   ${label}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${label}${detail === undefined ? "" : ` — ${JSON.stringify(detail)}`}`);
  }
}

const OPTIONS = ["A-text", "B-text", "C-text", "D-text"];

console.log("\nRemoving a multiple-choice option\n");

console.log("the answer follows its text");
for (let answer = 0; answer < OPTIONS.length; answer += 1) {
  for (let remove = 0; remove < OPTIONS.length; remove += 1) {
    const result = withoutOption(OPTIONS, answer, remove);
    if (remove === answer) continue;
    check(
      `answer ${OPTIONS[answer]}, removed ${OPTIONS[remove]} → still ${OPTIONS[answer]}`,
      result.options[result.answerIndex] === OPTIONS[answer],
      result,
    );
  }
}

console.log("\nremoving the correct choice");
const removedCorrect = withoutOption(OPTIONS, 2, 2);
check(
  "the deleted text is gone",
  !removedCorrect.options.includes("C-text"),
  removedCorrect.options,
);
check("the first choice becomes correct", removedCorrect.answerIndex === 0, removedCorrect);

console.log("\nbounds");
check(
  "one option left keeps a valid answer index",
  withoutOption(["only", "other"], 1, 0).answerIndex === 0,
);
check(
  "the last option can be removed",
  JSON.stringify(withoutOption(OPTIONS, 0, 3).options) === '["A-text","B-text","C-text"]',
);
check(
  "an out-of-range answer never produces a negative index",
  withoutOption(OPTIONS, 9, 0).answerIndex >= 0,
  withoutOption(OPTIONS, 9, 0),
);
check(
  "every result indexes a real option",
  [0, 1, 2, 3].every((a) =>
    [0, 1, 2, 3].every((r) => {
      const out = withoutOption(OPTIONS, a, r);
      return out.answerIndex >= 0 && out.answerIndex < out.options.length;
    }),
  ),
);
check("the source array is not mutated", OPTIONS.length === 4 && OPTIONS[0] === "A-text");

console.log(failures === 0 ? "\nAll checks passed.\n" : `\n${failures} check(s) FAILED.\n`);
process.exit(failures === 0 ? 0 : 1);
