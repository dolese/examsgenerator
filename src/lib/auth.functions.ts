import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { databaseConfigured, query } from "@/lib/db";
import {
  SESSION_COOKIE,
  createSession,
  destroySession,
  emailProblem,
  hashPassword,
  normaliseEmail,
  normaliseInviteCode,
  passwordProblem,
  userForSession,
  verifyPassword,
  type SessionUser,
} from "@/lib/auth";

export interface AuthResult {
  user?: SessionUser;
  error?: string;
}

const NOT_CONFIGURED =
  "Accounts need a database. Set DATABASE_URL to enable sign in — the generator works without one.";

function setSessionCookie(id: string, expiresAt: Date) {
  setCookie(SESSION_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env["NODE_ENV"] === "production",
    path: "/",
    expires: expiresAt,
  });
}

/** Whoever the current cookie belongs to, if anyone. */
export const getCurrentUser = createServerFn({ method: "GET" }).handler(
  async (): Promise<SessionUser | null> => {
    if (!databaseConfigured()) return null;
    const user = await userForSession(getCookie(SESSION_COOKIE));
    return user ?? null;
  },
);

export const signUp = createServerFn({ method: "POST" })
  .validator(
    (data: {
      school?: string | undefined;
      name: string;
      email: string;
      password: string;
      /** Present when joining a colleague's school instead of starting one. */
      invite?: string | undefined;
    }) => data,
  )
  .handler(async ({ data }): Promise<AuthResult> => {
    if (!databaseConfigured()) return { error: NOT_CONFIGURED };

    const invite = normaliseInviteCode(data.invite ?? "");
    const school = data.school?.trim() ?? "";
    const name = data.name?.trim();
    const email = normaliseEmail(data.email ?? "");

    if (!invite && !school) return { error: "Enter your school's name." };
    if (!name) return { error: "Enter your name." };
    const badEmail = emailProblem(email);
    if (badEmail) return { error: badEmail };
    const badPassword = passwordProblem(data.password ?? "");
    if (badPassword) return { error: badPassword };

    const existing = await query<{ id: string }>(`SELECT id FROM users WHERE email = $1`, [email]);
    if (existing === undefined) return { error: "The database is unavailable. Try again shortly." };
    if (existing.length) return { error: "That email already has an account. Sign in instead." };

    const joined = invite ? await claimInvite(invite) : undefined;
    if (invite && !joined) return { error: "That invitation has expired or been used." };

    // Without an invitation you are the first person from your school, so you
    // create it and become its administrator.
    const schoolId = joined?.schoolId ?? (await createSchool(school));
    if (!schoolId) return { error: "Could not create the school record." };
    const schoolName = joined?.schoolName ?? school;
    const role = joined?.role ?? "admin";

    const passwordHash = await hashPassword(data.password);
    const users = await query<{ id: string }>(
      `INSERT INTO users (school_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [schoolId, email, passwordHash, name, role],
    );
    const userId = users?.[0]?.id;
    if (!userId) return { error: "Could not create the account." };

    // Only now is the code truly spent — marking it earlier would burn it if
    // the account could not be created.
    if (invite) {
      await query(`UPDATE invites SET used_at = now(), used_by = $1 WHERE code = $2`, [
        userId,
        invite,
      ]);
    }

    const session = await createSession(userId);
    setSessionCookie(session.id, session.expiresAt);

    return { user: { id: userId, email, name, role, schoolId, schoolName } };
  });

async function createSchool(name: string): Promise<string | undefined> {
  const rows = await query<{ id: string }>(`INSERT INTO schools (name) VALUES ($1) RETURNING id`, [
    name,
  ]);
  return rows?.[0]?.id;
}

/**
 * Resolve an invitation, without spending it. Two people racing the same code
 * both get here, but only one of them ends up marking it used — which is
 * harmless, since both were invited to the same school on the same terms.
 */
async function claimInvite(
  code: string,
): Promise<{ schoolId: string; schoolName: string; role: string } | undefined> {
  const rows = await query<{ school_id: string; school_name: string; role: string }>(
    `SELECT i.school_id, s.name AS school_name, i.role
       FROM invites i JOIN schools s ON s.id = i.school_id
      WHERE i.code = $1 AND i.used_at IS NULL AND i.expires_at > now()`,
    [code],
  );
  const row = rows?.[0];
  if (!row) return undefined;
  return { schoolId: row.school_id, schoolName: row.school_name, role: row.role };
}

export const signIn = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => data)
  .handler(async ({ data }): Promise<AuthResult> => {
    if (!databaseConfigured()) return { error: NOT_CONFIGURED };

    const email = normaliseEmail(data.email ?? "");
    const rows = await query<{
      id: string;
      password_hash: string;
      name: string;
      role: string;
      school_id: string;
      school_name: string;
    }>(
      `SELECT u.id, u.password_hash, u.name, u.role, u.school_id, s.name AS school_name
         FROM users u JOIN schools s ON s.id = u.school_id
        WHERE u.email = $1`,
      [email],
    );
    if (rows === undefined) return { error: "The database is unavailable. Try again shortly." };

    const row = rows[0];
    // Hash even when the email is unknown, so a missing account and a wrong
    // password take the same time and cannot be told apart.
    const ok = row
      ? await verifyPassword(data.password ?? "", row.password_hash)
      : await verifyPassword(data.password ?? "", await hashPassword("no such user"));

    if (!row || !ok) return { error: "Those details do not match an account." };

    const session = await createSession(row.id);
    setSessionCookie(session.id, session.expiresAt);

    return {
      user: {
        id: row.id,
        email,
        name: row.name,
        role: row.role,
        schoolId: row.school_id,
        schoolName: row.school_name,
      },
    };
  });

export const signOut = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: true }> => {
    await destroySession(getCookie(SESSION_COOKIE));
    deleteCookie(SESSION_COOKIE, { path: "/" });
    return { ok: true };
  },
);
