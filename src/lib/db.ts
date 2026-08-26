import { Pool } from "pg";

/**
 * Postgres connection, used only for data the app cannot regenerate.
 *
 * The curriculum, formats, topics and weights stay in code — they are sourced
 * reference data, versioned with the repository. What goes in the database is
 * what costs money to produce and cannot be reproduced deterministically:
 * AI-written questions.
 *
 * The app runs without a database. When `DATABASE_URL` is unset every call here
 * is a no-op and the generator falls back to its own question bank, so local
 * development needs no Postgres.
 */

let pool: Pool | undefined;
let ready: Promise<void> | undefined;

export const databaseConfigured = () => Boolean(process.env["DATABASE_URL"]);

function getPool(): Pool | undefined {
  const url = process.env["DATABASE_URL"];
  if (!url) return undefined;
  if (!pool) {
    pool = new Pool({
      connectionString: url,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      // Railway's internal network is already private; its Postgres certificate
      // is self-signed, which node-postgres rejects without this.
      ssl:
        url.includes("localhost") || url.includes("127.0.0.1")
          ? false
          : { rejectUnauthorized: false },
    });
    pool.on("error", (error) => console.error("Postgres pool error", error));
  }
  return pool;
}

/**
 * Create the schema if it is missing. Runs once per process rather than as a
 * separate migration step, so a fresh Railway deploy is self-sufficient.
 */
async function ensureSchema(): Promise<void> {
  const p = getPool();
  if (!p) return;
  await p.query(`
    CREATE TABLE IF NOT EXISTS ai_questions (
      id            bigserial PRIMARY KEY,
      slot_key      text        NOT NULL,
      subject_code  text        NOT NULL,
      class_name    text        NOT NULL,
      curriculum    text        NOT NULL,
      national_exam text        NOT NULL,
      medium        text        NOT NULL,
      topic         text        NOT NULL,
      kind          text        NOT NULL,
      marks         integer     NOT NULL,
      items         integer,
      parts         jsonb       NOT NULL,
      model         text        NOT NULL,
      created_at    timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS ai_questions_slot_key_idx ON ai_questions (slot_key);

    CREATE TABLE IF NOT EXISTS schools (
      id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
      name       text        NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS users (
      id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
      school_id     uuid        NOT NULL REFERENCES schools (id) ON DELETE CASCADE,
      -- Stored lower-cased so the unique index is genuinely case-insensitive.
      email         text        NOT NULL UNIQUE,
      password_hash text        NOT NULL,
      name          text        NOT NULL,
      role          text        NOT NULL DEFAULT 'teacher',
      created_at    timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id         text        PRIMARY KEY,
      user_id    uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      expires_at timestamptz NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id);
    CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions (expires_at);

    -- How a colleague joins an existing school. Single use and short-lived, so
    -- a code that leaks is worth little and cannot be reused behind your back.
    CREATE TABLE IF NOT EXISTS invites (
      code       text        PRIMARY KEY,
      school_id  uuid        NOT NULL REFERENCES schools (id) ON DELETE CASCADE,
      created_by uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      role       text        NOT NULL DEFAULT 'teacher',
      expires_at timestamptz NOT NULL,
      used_at    timestamptz,
      used_by    uuid        REFERENCES users (id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS invites_school_id_idx ON invites (school_id, created_at DESC);

    -- A saved paper is its configuration, not its rendered text: the generator
    -- reproduces the questions from the seed. Only AI-written parts, which are
    -- not reproducible, are stored alongside.
    CREATE TABLE IF NOT EXISTS papers (
      id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
      school_id    uuid        NOT NULL REFERENCES schools (id) ON DELETE CASCADE,
      user_id      uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      title        text        NOT NULL,
      subject_name text        NOT NULL,
      class_name   text        NOT NULL,
      exam_name    text        NOT NULL,
      paper_code   text        NOT NULL,
      total_marks  integer     NOT NULL,
      config       jsonb       NOT NULL,
      ai_parts     jsonb,
      created_at   timestamptz NOT NULL DEFAULT now(),
      updated_at   timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS papers_school_id_idx ON papers (school_id, created_at DESC);

    -- Added after the first release, so it arrives as an alter rather than in
    -- the CREATE above: header and instruction wording the teacher replaced.
    ALTER TABLE papers ADD COLUMN IF NOT EXISTS header jsonb;
  `);
}

/** Run a query, returning nothing if the database is not configured or is down. */
export async function query<T extends Record<string, unknown>>(
  text: string,
  values: unknown[] = [],
): Promise<T[] | undefined> {
  const p = getPool();
  if (!p) return undefined;
  try {
    if (!ready) ready = ensureSchema();
    await ready;
    const result = await p.query<T>(text, values);
    return result.rows;
  } catch (error) {
    // A database problem must never take the generator down — it only means
    // this paper is written from scratch instead of reused.
    console.error("Postgres query failed", error);
    ready = undefined;
    return undefined;
  }
}
