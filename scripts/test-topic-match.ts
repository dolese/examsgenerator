/**
 * Matching specification rows to syllabus topics.
 *
 * This decides whether NECTA's weighting is applied at all: a row that matches
 * nothing contributes no weight and the paper quietly falls back to weighting
 * evenly, with nothing visibly wrong. Both the over- and under-matching cases
 * are checked, because a matcher that says yes too often is worse than one that
 * says no — it would move marks onto the wrong topic.
 *
 *   npx tsx scripts/test-topic-match.ts
 */
import { topicKey, topicsMatch } from "../src/lib/topic-match";

let failures = 0;
function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ok   ${label}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${label}${detail === undefined ? "" : ` — ${JSON.stringify(detail)}`}`);
  }
}

console.log("\nSpecification row to syllabus topic\n");

console.log("exact and near-exact wording");
check("identical names match", topicsMatch("Magnetism", "Magnetism"));
check("case is ignored", topicsMatch("MAGNETISM", "magnetism"));
check(
  "punctuation is ignored",
  topicsMatch("Eggs, milk and milk products", "Eggs milk and milk products"),
);
check("extra spacing is ignored", topicsMatch("Meat  and   Fish", "Meat and fish"));

console.log("\nthe plural drift between NECTA's own tables");
// The FTNA Music table says "Rudiments of music"; the CSEE one says "Rudiment".
check("Rudiment / Rudiments of music", topicsMatch("Rudiment of music", "Rudiments of music"));
check(
  "Opening / Openings and fastenings",
  topicsMatch("Opening and fastenings", "Openings and fastenings"),
);
check("short words keep their s", topicKey("gas") === "gas");
check("double s is left alone", topicKey("process") === "process");
check("analysis is not singularised", topicKey("analysis") === "analysis");

console.log("\nbroad rows pick up the topics under them");
check(
  "a combined row matches its parts",
  topicsMatch("Friction, Force and Pressure", "Friction") ||
    topicsMatch("Force", "Friction, Force and Pressure"),
);
check("a narrow row attaches to the broader topic", topicsMatch("Seams", "Seams and stitches"));

console.log("\nthings that must NOT match");
check("unrelated topics stay apart", !topicsMatch("Magnetism", "Photosynthesis"));
check(
  "empty strings match nothing",
  !topicsMatch("", "Magnetism") && !topicsMatch("Magnetism", ""),
);
check("punctuation-only matches nothing", !topicsMatch("—", "Magnetism"));
check("different subjects' topics stay apart", !topicsMatch("Meal planning", "Pattern drafting"));
check(
  "a shared common word is not enough",
  !topicsMatch("Food contamination", "Food and nutrition"),
);

console.log("\nsymmetry");
const pairs: [string, string][] = [
  ["Rudiment of music", "Rudiments of music"],
  ["Seams", "Seams and stitches"],
  ["Magnetism", "Photosynthesis"],
];
check(
  "the order of the arguments never changes the answer",
  pairs.every(([a, b]) => topicsMatch(a, b) === topicsMatch(b, a)),
);

console.log(failures === 0 ? "\nAll checks passed.\n" : `\n${failures} check(s) FAILED.\n`);
process.exit(failures === 0 ? 0 : 1);
