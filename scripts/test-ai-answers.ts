/**
 * The answer sanitiser, tested against the shapes a model actually returns.
 *
 * A wrong `answerIndex` does not look wrong on the paper — it silently
 * mismarks every candidate — so these cases are mostly about refusing bad
 * answers rather than accepting good ones.
 */
import { sanitisePart, validAnswerIndex, validAnswerKey, cleanText } from "../src/lib/ai-answers";

let failures = 0;
function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ok   ${label}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${label}${detail === undefined ? "" : ` — ${JSON.stringify(detail)}`}`);
  }
}

console.log("\nAnswer sanitiser\n");

const opts = ["a", "b", "c", "d"];

console.log("answerIndex");
check("keeps a valid index", validAnswerIndex(2, opts) === 2);
check("keeps index 0", validAnswerIndex(0, opts) === 0);
check("accepts a numeric string", validAnswerIndex("3", opts) === 3);
check("rejects out of range", validAnswerIndex(4, opts) === undefined);
check("rejects negative", validAnswerIndex(-1, opts) === undefined);
check("rejects a fraction", validAnswerIndex(1.5, opts) === undefined);
check("rejects a letter", validAnswerIndex("B", opts) === undefined);
check("rejects when there are no options", validAnswerIndex(0, undefined) === undefined);
// Number(null), Number([]) and Number("") are all 0 — without a type guard a
// missing answer becomes a confident "the answer is A".
check("rejects null", validAnswerIndex(null, opts) === undefined);
check("rejects undefined", validAnswerIndex(undefined, opts) === undefined);
check("rejects an empty string", validAnswerIndex("", opts) === undefined);
check("rejects an empty array", validAnswerIndex([], opts) === undefined);
check("rejects a boolean", validAnswerIndex(false, opts) === undefined);
check("rejects an object", validAnswerIndex({}, opts) === undefined);

console.log("\nanswerKey");
const listA = ["cue 1", "cue 2", "cue 3"];
const listB = ["r1", "r2", "r3", "r4", "r5"];
check(
  "keeps a valid key",
  JSON.stringify(validAnswerKey(["C", "A", "E"], listA, listB)) === '["C","A","E"]',
);
check(
  "uppercases",
  JSON.stringify(validAnswerKey(["c", "a", "e"], listA, listB)) === '["C","A","E"]',
);
check(
  "takes the first letter of 'A.'",
  JSON.stringify(validAnswerKey(["A.", "B.", "C."], listA, listB)) === '["A","B","C"]',
);
check("rejects the wrong length", validAnswerKey(["A", "B"], listA, listB) === undefined);
check("rejects a letter past List B", validAnswerKey(["A", "B", "Z"], listA, listB) === undefined);
check("rejects a digit", validAnswerKey(["1", "2", "3"], listA, listB) === undefined);
check("rejects when lists are missing", validAnswerKey(["A"], undefined, listB) === undefined);

console.log("\ntext cleaning");
check("strips LaTeX delimiters", cleanText("\\(x^2\\)") === "x^2");
check("strips a mark tag", cleanText("State four things. (9 marks)") === "State four things.");
check("rewrites a LaTeX fraction", cleanText("\\frac{1}{2}") === "(1)/(2)");
check("strips dollar delimiters", cleanText("$x + 1$") === "x + 1");

console.log("\nwhole part");
const good = sanitisePart({
  text: "Which is correct?",
  options: ["wrong", "right", "wrong", "wrong"],
  answerIndex: 1,
});
check("valid part keeps its answer", good.answerIndex === 1, good);

const bad = sanitisePart({ text: "Which is correct?", options: ["a", "b"], answerIndex: 9 });
check("bad index is dropped, not clamped", bad.answerIndex === undefined, bad);
check(
  "the question itself survives a bad answer",
  bad.text === "Which is correct?" && bad.options?.length === 2,
);

const guided = sanitisePart({ text: "Explain four causes.", markingGuide: " Any 4 of: a; b; c. " });
check("marking guide is trimmed and kept", guided.markingGuide === "Any 4 of: a; b; c.", guided);

const empty = sanitisePart({ text: "No answer here." });
check("absent answers stay absent", !("answerIndex" in empty) && !("answerKey" in empty), empty);

const matching = sanitisePart({
  text: "Match List A with List B.",
  listA: ["cue 1", "cue 2"],
  listB: ["r1", "r2", "r3", "r4"],
  answerKey: ["b", "d"],
});
check(
  "matching part keeps a checkable key",
  JSON.stringify(matching.answerKey) === '["B","D"]',
  matching,
);

console.log(failures === 0 ? "\nAll checks passed.\n" : `\n${failures} check(s) FAILED.\n`);
process.exit(failures === 0 ? 0 : 1);
