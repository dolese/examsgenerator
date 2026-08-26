import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { query } from "@/lib/db";

/**
 * Password hashing and sessions.
 *
 * `node:crypto`'s scrypt is used rather than a dependency: it is memory-hard,
 * built in, and needs no native build step — which matters for a Railway deploy
 * that should stay a plain `npm install`.
 */

const scrypt = promisify(scryptCb) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number },
) => Promise<Buffer>;

// OWASP's scrypt floor: N=2^14, r=8, p=1.
const PARAMS = { N: 16384, r: 8, p: 1 } as const;
const KEY_LENGTH = 64;

export const SESSION_COOKIE = "examstz_session";
const SESSION_DAYS = 30;

/**
 * Invite codes get read aloud and typed by hand in a staffroom, so the alphabet
 * drops the characters that get confused: I, L, O, 0 and 1. Ten characters of
 * the remaining 31 is about 2^49, which single use and a two-week expiry make
 * far more than enough.
 */
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 10;
export const INVITE_DAYS = 14;

export function newInviteCode(): string {
  // Rejection sampling: 256 is not a multiple of 31, and taking the remainder
  // would quietly make the first few letters more likely than the rest.
  const limit = 256 - (256 % CODE_ALPHABET.length);
  let code = "";
  while (code.length < CODE_LENGTH) {
    for (const byte of randomBytes(CODE_LENGTH)) {
      if (byte >= limit) continue;
      code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
      if (code.length === CODE_LENGTH) break;
    }
  }
  return code;
}

/** Accepts the code however it was typed: spaced, hyphenated or lower case. */
export const normaliseInviteCode = (code: string) =>
  code
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, CODE_LENGTH);

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, KEY_LENGTH, PARAMS);
  return `scrypt$${PARAMS.N}$${PARAMS.r}$${PARAMS.p}$${salt.toString("hex")}$${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, n, r, p, saltHex, keyHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !keyHex) return false;

  const expected = Buffer.from(keyHex, "hex");
  const derived = await scrypt(password, Buffer.from(saltHex, "hex"), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  });
  // Constant time: a length check first, because timingSafeEqual throws on a
  // mismatch and that throw would itself be a timing signal.
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
  schoolId: string;
  schoolName: string;
}

export async function createSession(userId: string): Promise<{ id: string; expiresAt: Date }> {
  // Signing in is rare and already slow from the password hash, so it is the
  // cheapest place to sweep dead rows — no scheduler needed.
  await pruneExpiredSessions();

  const id = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await query(`INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)`, [
    id,
    userId,
    expiresAt,
  ]);
  return { id, expiresAt };
}

/** The user behind a session id, or undefined if it is unknown or expired. */
export async function userForSession(
  sessionId: string | undefined,
): Promise<SessionUser | undefined> {
  if (!sessionId) return undefined;

  const rows = await query<{
    id: string;
    email: string;
    name: string;
    role: string;
    school_id: string;
    school_name: string;
  }>(
    `SELECT u.id, u.email, u.name, u.role, u.school_id, s.name AS school_name
       FROM sessions se
       JOIN users u   ON u.id = se.user_id
       JOIN schools s ON s.id = u.school_id
      WHERE se.id = $1 AND se.expires_at > now()`,
    [sessionId],
  );

  const row = rows?.[0];
  if (!row) return undefined;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    schoolId: row.school_id,
    schoolName: row.school_name,
  };
}

export async function destroySession(sessionId: string | undefined): Promise<void> {
  if (!sessionId) return;
  await query(`DELETE FROM sessions WHERE id = $1`, [sessionId]);
}

/** Called from `createSession`; the index on `expires_at` keeps it cheap. */
export async function pruneExpiredSessions(): Promise<void> {
  await query(`DELETE FROM sessions WHERE expires_at < now()`);
}

export const normaliseEmail = (email: string) => email.trim().toLowerCase();

/** Validation shared by sign-up and any future password change. */
export function passwordProblem(password: string): string | undefined {
  if (password.length < 10) return "Use at least 10 characters.";
  if (password.length > 200) return "That password is too long.";
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return "Include at least one letter and one number.";
  }
  return undefined;
}

export function emailProblem(email: string): string | undefined {
  const value = normaliseEmail(email);
  if (!value) return "Enter an email address.";
  if (value.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "That does not look like an email address.";
  }
  return undefined;
}
