import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Copy, Loader2, Pencil, Trash2, UserPlus } from "lucide-react";
import {
  createInvite,
  getSchool,
  removeMember,
  renameSchool,
  revokeInvite,
  setMemberRole,
  type Member,
} from "@/lib/school.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const Route = createFileRoute("/school")({
  beforeLoad: ({ context }) => {
    if (!context.user) {
      throw redirect({ to: "/sign-in", search: { next: "/school" } });
    }
  },
  loader: () => getSchool(),
  head: () => ({
    meta: [
      { title: "My school — ExamsTZ" },
      { name: "description", content: "The teachers who share your school's paper library." },
    ],
  }),
  component: SchoolPage,
});

function SchoolPage() {
  const school = Route.useLoaderData();
  const router = useRouter();

  const [inviting, setInviting] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState(school.schoolName);
  const [copied, setCopied] = useState<string | null>(null);

  /** Every mutation ends the same way: refetch, or say why it did not work. */
  async function run(action: () => Promise<{ ok?: boolean; error?: string }>, done: string) {
    const result = await action();
    if (result.error) {
      toast.error(result.error);
      return false;
    }
    toast.success(done);
    await router.invalidate();
    return true;
  }

  async function invite() {
    setInviting(true);
    try {
      const result = await createInvite({ data: {} });
      if (result.error || !result.code) {
        toast.error(result.error ?? "Could not create an invite.");
        return;
      }
      toast.success("Invitation ready — send the link or read out the code.");
      await router.invalidate();
    } finally {
      setInviting(false);
    }
  }

  async function copyLink(code: string) {
    const link = `${window.location.origin}/sign-in?invite=${code}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(code);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard access is refused in some browsers and over plain http, so
      // fall back to showing the link rather than failing silently.
      toast.info(link);
    }
  }

  return (
    <div className="page-shell py-12 nav:py-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl nav:text-5xl">{school.schoolName}</h1>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            Everyone here shares one paper library. Papers saved by any teacher can be reopened by
            all the others, exactly as they were set.
          </p>
        </div>
        {school.youAreAdmin && (
          <Button onClick={invite} disabled={inviting}>
            {inviting ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <UserPlus className="mr-2 size-4" />
            )}
            Invite a colleague
          </Button>
        )}
      </div>

      {school.youAreAdmin && (
        <section className="mt-10">
          <h2 className="text-xl">School name</h2>
          {renaming ? (
            <form
              className="mt-3 flex max-w-lg flex-wrap gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await run(
                  () => renameSchool({ data: { name: newName } }),
                  "School renamed.",
                );
                if (ok) setRenaming(false);
              }}
            >
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="min-w-[240px] flex-1"
                autoFocus
                required
              />
              <Button type="submit">Save</Button>
              <Button type="button" variant="ghost" onClick={() => setRenaming(false)}>
                Cancel
              </Button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNewName(school.schoolName);
                setRenaming(true);
              }}
              className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <Pencil className="size-4" /> Rename
            </button>
          )}
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-xl">
          Teachers <span className="text-muted-foreground">({school.members.length})</span>
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Papers</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
                {school.youAreAdmin && <th className="px-4 py-3" />}
              </tr>
            </thead>
            <tbody>
              {school.members.map((m) => (
                <MemberRow
                  key={m.id}
                  member={m}
                  youAreAdmin={school.youAreAdmin}
                  onRole={(role) =>
                    run(
                      () => setMemberRole({ data: { id: m.id, role } }),
                      role === "admin"
                        ? `${m.name} is now an administrator.`
                        : `${m.name} is now a teacher.`,
                    )
                  }
                  onRemove={() =>
                    run(() => removeMember({ data: { id: m.id } }), `Removed ${m.name}.`)
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {school.youAreAdmin && (
        <section className="mt-12">
          <h2 className="text-xl">Outstanding invitations</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            Each code works once and expires after {school.inviteDays} days. Send the link, or read
            the code out — it avoids the letters and digits that get misheard.
          </p>

          {school.invites.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No invitations outstanding.
            </p>
          ) : (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {school.invites.map((i) => (
                <li
                  key={i.code}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
                >
                  <div>
                    <p className="font-mono text-lg tracking-[0.2em]">{i.code}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {i.role === "admin" ? "Administrator" : "Teacher"} · from {i.createdBy} ·
                      expires {new Date(i.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => copyLink(i.code)}
                      aria-label={`Copy the invitation link for ${i.code}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs transition-colors hover:bg-secondary"
                    >
                      {copied === i.code ? (
                        <>
                          <Check className="size-3.5" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" /> Copy link
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        run(() => revokeInvite({ data: { code: i.code } }), "Invitation revoked.")
                      }
                      aria-label={`Revoke the invitation ${i.code}`}
                      className="p-2 text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

function MemberRow({
  member,
  youAreAdmin,
  onRole,
  onRemove,
}: {
  member: Member;
  youAreAdmin: boolean;
  onRole: (role: string) => void;
  onRemove: () => void;
}) {
  return (
    <tr className="border-t border-border">
      <td className="px-4 py-3">
        <p className="font-medium">
          {member.name}
          {member.isYou && <span className="ml-2 text-xs text-muted-foreground">you</span>}
        </p>
        <p className="text-xs text-muted-foreground">{member.email}</p>
      </td>
      <td className="px-4 py-3">
        {youAreAdmin ? (
          <select
            value={member.role}
            onChange={(e) => onRole(e.target.value)}
            aria-label={`Role for ${member.name}`}
            className="rounded-lg border border-border bg-background px-2 py-1 text-sm"
          >
            <option value="teacher">Teacher</option>
            <option value="admin">Administrator</option>
          </select>
        ) : member.role === "admin" ? (
          "Administrator"
        ) : (
          "Teacher"
        )}
      </td>
      <td className="px-4 py-3 text-muted-foreground">{member.paperCount}</td>
      <td className="px-4 py-3 text-muted-foreground">
        {new Date(member.joinedAt).toLocaleDateString()}
      </td>
      {youAreAdmin && (
        <td className="px-4 py-3 text-right">
          {!member.isYou && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${member.name}`}
              className="p-2 text-muted-foreground transition-colors hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
          )}
        </td>
      )}
    </tr>
  );
}
