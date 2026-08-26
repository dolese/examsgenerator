import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { databaseConfigured, query } from "@/lib/db";
import { SESSION_COOKIE, userForSession } from "@/lib/auth";
import type { HeaderOverrides, QPart } from "@/lib/exam-generator";

/**
 * Saved papers.
 *
 * A paper is stored as its *configuration*, not its rendered text — the
 * generator reproduces the questions from the seed, so there is nothing to gain
 * from duplicating them. The exception is AI-written parts, which are not
 * reproducible and cost money, so those ride along.
 *
 * Everything here is scoped to the signed-in user's school. A paper id alone is
 * never enough to read or delete a paper.
 */

export interface SavedPaperSummary {
  id: string;
  title: string;
  subjectName: string;
  className: string;
  examName: string;
  paperCode: string;
  totalMarks: number;
  authorName: string;
  createdAt: string;
}

/**
 * The stored configuration is the generator form as it stood, so every value is
 * a primitive or a list of them. Keeping the type narrow lets the server-function
 * boundary check that it can actually be serialised.
 */
export type PaperConfig = Record<string, string | number | boolean | string[] | undefined>;

export interface SavedPaper extends SavedPaperSummary {
  config: PaperConfig;
  aiParts: Record<string, QPart[]> | null;
  /** Header and instruction wording the teacher replaced, if any. */
  header: HeaderOverrides | null;
}

async function requireUser() {
  if (!databaseConfigured()) return undefined;
  return userForSession(getCookie(SESSION_COOKIE));
}

export const savePaper = createServerFn({ method: "POST" })
  .validator(
    (data: {
      title: string;
      subjectName: string;
      className: string;
      examName: string;
      paperCode: string;
      totalMarks: number;
      config: PaperConfig;
      aiParts?: Record<string, QPart[]> | undefined;
      header?: HeaderOverrides | undefined;
    }) => data,
  )
  .handler(async ({ data }): Promise<{ id?: string; error?: string }> => {
    const user = await requireUser();
    if (!user) return { error: "Sign in to save papers." };

    const title = data.title?.trim() || `${data.subjectName} — ${data.examName}`;
    if (title.length > 200) return { error: "That title is too long." };

    const rows = await query<{ id: string }>(
      `INSERT INTO papers
         (school_id, user_id, title, subject_name, class_name, exam_name,
          paper_code, total_marks, config, ai_parts, header)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11::jsonb)
       RETURNING id`,
      [
        user.schoolId,
        user.id,
        title,
        data.subjectName,
        data.className,
        data.examName,
        data.paperCode,
        data.totalMarks,
        JSON.stringify(data.config ?? {}),
        data.aiParts && Object.keys(data.aiParts).length ? JSON.stringify(data.aiParts) : null,
        data.header && Object.keys(data.header).length ? JSON.stringify(data.header) : null,
      ],
    );

    const id = rows?.[0]?.id;
    return id ? { id } : { error: "Could not save the paper." };
  });

export const listPapers = createServerFn({ method: "GET" }).handler(
  async (): Promise<SavedPaperSummary[]> => {
    const user = await requireUser();
    if (!user) return [];

    const rows = await query<{
      id: string;
      title: string;
      subject_name: string;
      class_name: string;
      exam_name: string;
      paper_code: string;
      total_marks: number;
      author_name: string;
      created_at: Date;
    }>(
      `SELECT p.id, p.title, p.subject_name, p.class_name, p.exam_name,
              p.paper_code, p.total_marks, u.name AS author_name, p.created_at
         FROM papers p JOIN users u ON u.id = p.user_id
        WHERE p.school_id = $1
        ORDER BY p.created_at DESC
        LIMIT 200`,
      [user.schoolId],
    );

    return (rows ?? []).map((r) => ({
      id: r.id,
      title: r.title,
      subjectName: r.subject_name,
      className: r.class_name,
      examName: r.exam_name,
      paperCode: r.paper_code,
      totalMarks: r.total_marks,
      authorName: r.author_name,
      createdAt: new Date(r.created_at).toISOString(),
    }));
  },
);

export const getPaper = createServerFn({ method: "GET" })
  .validator((data: { id: string }) => data)
  .handler(async ({ data }): Promise<SavedPaper | null> => {
    const user = await requireUser();
    if (!user) return null;

    const rows = await query<{
      id: string;
      title: string;
      subject_name: string;
      class_name: string;
      exam_name: string;
      paper_code: string;
      total_marks: number;
      author_name: string;
      created_at: Date;
      config: PaperConfig;
      ai_parts: Record<string, QPart[]> | null;
      header: HeaderOverrides | null;
    }>(
      `SELECT p.id, p.title, p.subject_name, p.class_name, p.exam_name, p.paper_code,
              p.total_marks, u.name AS author_name, p.created_at, p.config, p.ai_parts, p.header
         FROM papers p JOIN users u ON u.id = p.user_id
        WHERE p.id = $1 AND p.school_id = $2`,
      [data.id, user.schoolId],
    );

    const r = rows?.[0];
    if (!r) return null;
    return {
      id: r.id,
      title: r.title,
      subjectName: r.subject_name,
      className: r.class_name,
      examName: r.exam_name,
      paperCode: r.paper_code,
      totalMarks: r.total_marks,
      authorName: r.author_name,
      createdAt: new Date(r.created_at).toISOString(),
      config: r.config,
      aiParts: r.ai_parts,
      header: r.header,
    };
  });

export const deletePaper = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => data)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    const user = await requireUser();
    if (!user) return { ok: false, error: "Sign in first." };

    // The school scope is part of the WHERE clause, not a check before it, so a
    // guessed id from another school simply matches nothing.
    const rows = await query<{ id: string }>(
      `DELETE FROM papers WHERE id = $1 AND school_id = $2 RETURNING id`,
      [data.id, user.schoolId],
    );
    if (rows === undefined) return { ok: false, error: "The database is unavailable." };
    return rows.length ? { ok: true } : { ok: false, error: "That paper is not in your library." };
  });
