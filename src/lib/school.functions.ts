import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { databaseConfigured, query } from "@/lib/db";
import {
  INVITE_DAYS,
  SESSION_COOKIE,
  newInviteCode,
  normaliseInviteCode,
  userForSession,
  type SessionUser,
} from "@/lib/auth";

/**
 * The school as a group of people: who is in it, and how someone else gets in.
 *
 * A school is created by whoever signs up first, and everyone after that joins
 * by invitation. Administrators can invite, remove people and rename the
 * school; teachers can see the list and nothing more.
 *
 * As with saved papers, the school scope lives inside the `WHERE` clause rather
 * than in a check before it, so an id from another school matches nothing.
 */

export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  paperCount: number;
  joinedAt: string;
  isYou: boolean;
}

export interface Invite {
  code: string;
  role: string;
  createdBy: string;
  expiresAt: string;
  createdAt: string;
}

export interface SchoolOverview {
  schoolName: string;
  youAreAdmin: boolean;
  members: Member[];
  /** Only administrators can see outstanding codes. */
  invites: Invite[];
  inviteDays: number;
}

async function requireUser(): Promise<SessionUser | undefined> {
  if (!databaseConfigured()) return undefined;
  return userForSession(getCookie(SESSION_COOKIE));
}

const EMPTY: SchoolOverview = {
  schoolName: "",
  youAreAdmin: false,
  members: [],
  invites: [],
  inviteDays: INVITE_DAYS,
};

export const getSchool = createServerFn({ method: "GET" }).handler(
  async (): Promise<SchoolOverview> => {
    const user = await requireUser();
    if (!user) return EMPTY;

    const isAdmin = user.role === "admin";

    const members = await query<{
      id: string;
      name: string;
      email: string;
      role: string;
      paper_count: string;
      created_at: Date;
    }>(
      `SELECT u.id, u.name, u.email, u.role, u.created_at,
              count(p.id) AS paper_count
         FROM users u
         LEFT JOIN papers p ON p.user_id = u.id
        WHERE u.school_id = $1
        GROUP BY u.id
        ORDER BY u.created_at`,
      [user.schoolId],
    );

    // Used and expired codes are history, not something to act on.
    const invites = isAdmin
      ? await query<{
          code: string;
          role: string;
          created_by: string;
          expires_at: Date;
          created_at: Date;
        }>(
          `SELECT i.code, i.role, u.name AS created_by, i.expires_at, i.created_at
             FROM invites i JOIN users u ON u.id = i.created_by
            WHERE i.school_id = $1 AND i.used_at IS NULL AND i.expires_at > now()
            ORDER BY i.created_at DESC`,
          [user.schoolId],
        )
      : [];

    return {
      schoolName: user.schoolName,
      youAreAdmin: isAdmin,
      inviteDays: INVITE_DAYS,
      members: (members ?? []).map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        role: m.role,
        paperCount: Number(m.paper_count),
        joinedAt: new Date(m.created_at).toISOString(),
        isYou: m.id === user.id,
      })),
      invites: (invites ?? []).map((i) => ({
        code: i.code,
        role: i.role,
        createdBy: i.created_by,
        expiresAt: new Date(i.expires_at).toISOString(),
        createdAt: new Date(i.created_at).toISOString(),
      })),
    };
  },
);

export const createInvite = createServerFn({ method: "POST" })
  .validator((data: { role?: string | undefined }) => data)
  .handler(async ({ data }): Promise<{ code?: string; error?: string }> => {
    const user = await requireUser();
    if (!user) return { error: "Sign in first." };
    if (user.role !== "admin") return { error: "Only an administrator can invite colleagues." };

    const role = data.role === "admin" ? "admin" : "teacher";
    const expiresAt = new Date(Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000);

    const rows = await query<{ code: string }>(
      `INSERT INTO invites (code, school_id, created_by, role, expires_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING code`,
      [newInviteCode(), user.schoolId, user.id, role, expiresAt],
    );

    const code = rows?.[0]?.code;
    return code ? { code } : { error: "Could not create an invite." };
  });

export const revokeInvite = createServerFn({ method: "POST" })
  .validator((data: { code: string }) => data)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    const user = await requireUser();
    if (!user) return { ok: false, error: "Sign in first." };
    if (user.role !== "admin") return { ok: false, error: "Only an administrator can do that." };

    const rows = await query<{ code: string }>(
      `DELETE FROM invites WHERE code = $1 AND school_id = $2 RETURNING code`,
      [normaliseInviteCode(data.code ?? ""), user.schoolId],
    );
    if (rows === undefined) return { ok: false, error: "The database is unavailable." };
    return rows.length ? { ok: true } : { ok: false, error: "That code is no longer outstanding." };
  });

export const removeMember = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => data)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    const user = await requireUser();
    if (!user) return { ok: false, error: "Sign in first." };
    if (user.role !== "admin") return { ok: false, error: "Only an administrator can do that." };
    if (data.id === user.id) return { ok: false, error: "You cannot remove yourself." };

    // Papers belong to the school, not the person, so hand them to the
    // administrator doing the removing rather than letting the cascade take
    // them: a teacher leaving should not empty the library.
    const reassigned = await query(`UPDATE papers SET user_id = $1 WHERE user_id = $2`, [
      user.id,
      data.id,
    ]);
    if (reassigned === undefined) return { ok: false, error: "The database is unavailable." };

    const rows = await query<{ id: string }>(
      `DELETE FROM users WHERE id = $1 AND school_id = $2 RETURNING id`,
      [data.id, user.schoolId],
    );
    if (rows === undefined) return { ok: false, error: "The database is unavailable." };
    return rows.length ? { ok: true } : { ok: false, error: "That person is not at your school." };
  });

export const setMemberRole = createServerFn({ method: "POST" })
  .validator((data: { id: string; role: string }) => data)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    const user = await requireUser();
    if (!user) return { ok: false, error: "Sign in first." };
    if (user.role !== "admin") return { ok: false, error: "Only an administrator can do that." };

    const role = data.role === "admin" ? "admin" : "teacher";

    // A school with no administrator can never invite or manage anyone again,
    // so the last one cannot demote themselves out of the job.
    if (role !== "admin" && data.id === user.id) {
      const admins = await query<{ count: string }>(
        `SELECT count(*) FROM users WHERE school_id = $1 AND role = 'admin'`,
        [user.schoolId],
      );
      if (Number(admins?.[0]?.count ?? 0) <= 1) {
        return { ok: false, error: "Make someone else an administrator first." };
      }
    }

    const rows = await query<{ id: string }>(
      `UPDATE users SET role = $1 WHERE id = $2 AND school_id = $3 RETURNING id`,
      [role, data.id, user.schoolId],
    );
    if (rows === undefined) return { ok: false, error: "The database is unavailable." };
    return rows.length ? { ok: true } : { ok: false, error: "That person is not at your school." };
  });

export const renameSchool = createServerFn({ method: "POST" })
  .validator((data: { name: string }) => data)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    const user = await requireUser();
    if (!user) return { ok: false, error: "Sign in first." };
    if (user.role !== "admin") return { ok: false, error: "Only an administrator can do that." };

    const name = data.name?.trim();
    if (!name) return { ok: false, error: "Enter a name." };
    if (name.length > 200) return { ok: false, error: "That name is too long." };

    const rows = await query<{ id: string }>(
      `UPDATE schools SET name = $1 WHERE id = $2 RETURNING id`,
      [name, user.schoolId],
    );
    if (rows === undefined) return { ok: false, error: "The database is unavailable." };
    return rows.length ? { ok: true } : { ok: false, error: "Could not rename the school." };
  });

/**
 * What an invite code is worth, for the sign-up page. Deliberately returns only
 * the school's name: someone holding a code is about to see it anyway, and
 * nothing else about the school is disclosed.
 */
export const lookupInvite = createServerFn({ method: "GET" })
  .validator((data: { code: string }) => data)
  .handler(async ({ data }): Promise<{ schoolName?: string; error?: string }> => {
    if (!databaseConfigured()) return { error: "Accounts need a database." };

    const code = normaliseInviteCode(data.code ?? "");
    if (!code) return { error: "Enter an invitation code." };

    const rows = await query<{ school_name: string }>(
      `SELECT s.name AS school_name
         FROM invites i JOIN schools s ON s.id = i.school_id
        WHERE i.code = $1 AND i.used_at IS NULL AND i.expires_at > now()`,
      [code],
    );
    if (rows === undefined) return { error: "The database is unavailable." };

    const schoolName = rows[0]?.school_name;
    return schoolName ? { schoolName } : { error: "That invitation has expired or been used." };
  });
