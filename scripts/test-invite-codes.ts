/**
 * Invite codes.
 *
 * The generator uses rejection sampling in a loop, which is exactly the shape
 * of code that silently produces short strings or an uneven alphabet when it
 * goes wrong, so both are checked directly.
 *
 *   npx tsx scripts/test-invite-codes.ts
 */
import { newInviteCode, normaliseInviteCode } from "../src/lib/auth";

let failures = 0;
function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ok   ${label}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${label}${detail === undefined ? "" : ` — ${JSON.stringify(detail)}`}`);
  }
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const SAMPLE = 20000;
const codes = Array.from({ length: SAMPLE }, newInviteCode);

console.log("\nInvite codes\n");

console.log("shape");
check(
  "every code is ten characters",
  codes.every((c) => c.length === 10),
  codes.find((c) => c.length !== 10),
);
check(
  "only the unambiguous alphabet is used",
  codes.every((c) => [...c].every((ch) => ALPHABET.includes(ch))),
  codes.find((c) => [...c].some((ch) => !ALPHABET.includes(ch))),
);
check(
  "the confusable characters never appear",
  !codes.some((c) => /[ILO01]/.test(c)),
  codes.find((c) => /[ILO01]/.test(c)),
);

console.log("\ndistribution");
check(`${SAMPLE} codes are all distinct`, new Set(codes).size === SAMPLE);

// Rejection sampling should leave the alphabet flat. With 200k characters over
// 31 symbols the expected count is ~6452 each; a bias from taking the remainder
// of 256 would push the first eight symbols about 12% high, far outside this.
const counts = new Map<string, number>();
for (const ch of codes.join("")) counts.set(ch, (counts.get(ch) ?? 0) + 1);
const expected = (SAMPLE * 10) / ALPHABET.length;
const worst = [...counts.entries()].reduce(
  (acc, [ch, n]) => {
    const drift = Math.abs(n - expected) / expected;
    return drift > acc.drift ? { ch, n, drift } : acc;
  },
  { ch: "", n: 0, drift: 0 },
);
check("every symbol appears at least once", counts.size === ALPHABET.length, counts.size);
check(
  `no symbol drifts more than 6% from even (worst ${worst.ch} ${(worst.drift * 100).toFixed(1)}%)`,
  worst.drift < 0.06,
  worst,
);

console.log("\nnormalising what a teacher types");
const code = codes[0]!;
check("an untouched code is unchanged", normaliseInviteCode(code) === code);
check("lower case is accepted", normaliseInviteCode(code.toLowerCase()) === code);
check(
  "spaces and hyphens are ignored",
  normaliseInviteCode(`${code.slice(0, 5)} - ${code.slice(5)}`) === code,
);
check("an empty code stays empty rather than matching anything", normaliseInviteCode("") === "");
check(
  "extra characters beyond ten are dropped",
  normaliseInviteCode(`${code}ZZZZ`) === code,
  normaliseInviteCode(`${code}ZZZZ`),
);

console.log(failures === 0 ? "\nAll checks passed.\n" : `\n${failures} check(s) FAILED.\n`);
process.exit(failures === 0 ? 0 : 1);
