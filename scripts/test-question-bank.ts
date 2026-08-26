/**
 * Exercises the question bank against a real Postgres.
 *
 * The AI writer needs an API key, but the database layer does not — this drives
 * `saveToBank` and `reuseFromBank` directly so the SQL, the slot keying and the
 * variant selection are all verified without spending anything.
 *
 *   docker run -d --name examstz-pg -e POSTGRES_PASSWORD=examstz \
 *     -e POSTGRES_DB=examstz -p 5433:5432 postgres:16-alpine
 *   DATABASE_URL=postgres://postgres:examstz@localhost:5433/examstz \
 *     npx tsx scripts/test-question-bank.ts
 */
import { databaseConfigured, query } from "../src/lib/db";
import { reuseFromBank, saveToBank, slotKey, type BankContext } from "../src/lib/question-bank";
import type { AiQuestionPart, AiSlotRequest } from "../src/lib/ai-questions.functions";

let failures = 0;
function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ok   ${label}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${label}${detail === undefined ? "" : ` — ${JSON.stringify(detail)}`}`);
  }
}

const ctx: BankContext = {
  subject: "History",
  className: "Form IV",
  curriculum: "old",
  nationalExam: "CSEE",
  medium: "en",
};

const slots: AiSlotRequest[] = [
  { topic: "Colonial economy", kind: "short", marks: 9, section: "SECTION B" },
  { topic: "Nationalism and decolonisation", kind: "essay", marks: 15, section: "SECTION C" },
  { topic: "Colonial economy", kind: "short", marks: 9, section: "SECTION B" },
];

const parts = (text: string): AiQuestionPart[] => [{ text }];

async function main() {
  console.log("\nQuestion bank against Postgres\n");

  // The bank is the one optional part of the app, so its tests are the one part
  // of `npm test` that needs a database. Without one, say so and pass: the
  // alternative is ten failures that only mean "Docker is not running".
  if (!databaseConfigured()) {
    console.log("  skip  no DATABASE_URL — start Postgres with `npm run db:up` to run these\n");
    process.exit(0);
  }
  if ((await query(`SELECT 1 AS ok`)) === undefined) {
    console.log("  skip  DATABASE_URL is set but Postgres is unreachable\n");
    process.exit(0);
  }

  // Start from a clean slate so repeated runs are meaningful.
  await query(`DELETE FROM ai_questions WHERE subject_code = $1 AND class_name = $2`, [
    ctx.subject,
    ctx.className,
  ]);

  console.log("schema and connectivity");
  const probe = await query<{ n: string }>(`SELECT count(*)::text AS n FROM ai_questions`);
  check("table exists and is queryable", Array.isArray(probe), probe);

  console.log("\nslot keying");
  const k0 = slotKey(ctx, slots[0]!);
  const k2 = slotKey(ctx, slots[2]!);
  const k1 = slotKey(ctx, slots[1]!);
  check("identical slots share a key", k0 === k2);
  check("different slots differ", k0 !== k1);
  check("key ignores the section", k0 === slotKey(ctx, { ...slots[0]!, section: "ELSEWHERE" }));
  check("key separates classes", k0 !== slotKey({ ...ctx, className: "Form III" }, slots[0]!));

  console.log("\nempty bank");
  const none = await reuseFromBank(ctx, slots, () => 0.5);
  check("nothing reused when the bank is empty", none.size === 0, [...none.keys()]);

  console.log("\nbelow the variant threshold");
  await saveToBank(ctx, [{ slot: slots[0]!, parts: parts("variant 1") }], "test-model");
  await saveToBank(ctx, [{ slot: slots[0]!, parts: parts("variant 2") }], "test-model");
  const two = await reuseFromBank(ctx, slots, () => 0.5);
  check("two variants is not enough to reuse", two.size === 0, [...two.keys()]);

  console.log("\nat the variant threshold");
  await saveToBank(ctx, [{ slot: slots[0]!, parts: parts("variant 3") }], "test-model");
  const three = await reuseFromBank(ctx, slots, () => 0.5);
  check("both matching slots now reuse", three.has(0) && three.has(2), [...three.keys()]);
  check("the unrelated slot still needs writing", !three.has(1));

  const a = three.get(0)?.[0]?.text;
  const b = three.get(2)?.[0]?.text;
  check("the same slot twice in one paper gets different variants", a !== b, { a, b });

  console.log("\nvariety across papers");
  const seen = new Set<string>();
  for (let i = 0; i < 24; i++) {
    const picked = await reuseFromBank(ctx, [slots[0]!], Math.random);
    const text = picked.get(0)?.[0]?.text;
    if (text) seen.add(text);
  }
  check("repeated papers draw more than one variant", seen.size > 1, [...seen]);

  console.log("\nstorage shape");
  const rows = await query<{ parts: AiQuestionPart[]; model: string; items: number | null }>(
    `SELECT parts, model, items FROM ai_questions WHERE slot_key = $1 ORDER BY id`,
    [k0],
  );
  check("three rows stored", rows?.length === 3, rows?.length);
  check("parts round-trip as JSON", rows?.[0]?.parts?.[0]?.text === "variant 1", rows?.[0]?.parts);
  check("model recorded", rows?.[0]?.model === "test-model");
  check("null items stored as null", rows?.[0]?.items === null);

  console.log("\nbatch insert with many rows");
  const batch = Array.from({ length: 5 }, (_, i) => ({
    slot: { topic: `Batch topic ${i}`, kind: "short", marks: 9 } as AiSlotRequest,
    parts: parts(`batch ${i}`),
  }));
  await saveToBank(ctx, batch, "test-model");
  const batched = await query<{ n: string }>(
    `SELECT count(*)::text AS n FROM ai_questions WHERE topic LIKE 'Batch topic%'`,
  );
  check("multi-row insert wrote every row", batched?.[0]?.n === "5", batched);

  console.log("\nempty input is a no-op");
  await saveToBank(ctx, [], "test-model");
  await saveToBank(ctx, [{ slot: slots[0]!, parts: [] }], "test-model");
  const after = await query<{ n: string }>(
    `SELECT count(*)::text AS n FROM ai_questions WHERE slot_key = $1`,
    [k0],
  );
  check("nothing extra written", after?.[0]?.n === "3", after);

  // Leave the table as we found it.
  await query(`DELETE FROM ai_questions WHERE subject_code = $1 AND class_name = $2`, [
    ctx.subject,
    ctx.className,
  ]);

  console.log(failures === 0 ? "\nAll checks passed.\n" : `\n${failures} check(s) FAILED.\n`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("\nTest run threw:", error);
  process.exit(1);
});
