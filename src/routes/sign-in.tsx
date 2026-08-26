import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { signIn, signUp } from "@/lib/auth.functions";
import { lookupInvite } from "@/lib/school.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const Route = createFileRoute("/sign-in")({
  validateSearch: (search: Record<string, unknown>) => ({
    ...(search["mode"] === "join" ? { mode: "join" as const } : {}),
    ...(typeof search["next"] === "string" ? { next: search["next"] } : {}),
    ...(typeof search["invite"] === "string" && search["invite"]
      ? { invite: search["invite"] }
      : {}),
  }),
  loaderDeps: ({ search }) => ({ invite: search.invite }),
  // Resolved before the form renders, so an invited teacher sees the school
  // they are joining instead of being asked to name it.
  loader: ({ deps }) => (deps.invite ? lookupInvite({ data: { code: deps.invite } }) : null),
  head: () => ({
    meta: [
      { title: "Sign in — ExamsTZ" },
      {
        name: "description",
        content: "Sign in to save exam papers to your school's library.",
      },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const { mode, next, invite } = Route.useSearch();
  const invited = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const router = useRouter();

  const joining = mode === "join" || Boolean(invite);
  const invitedSchool = invited?.schoolName;

  const [school, setSchool] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = joining
        ? await signUp({
            data: {
              name,
              email,
              password,
              ...(invite ? { invite } : { school }),
            },
          })
        : await signIn({ data: { email, password } });

      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(
        joining
          ? invitedSchool
            ? `Welcome to ${invitedSchool}, ${result.user?.name}.`
            : `Welcome, ${result.user?.name}.`
          : "Signed in.",
      );
      // The user lives in the root route's context, so it has to be re-resolved
      // before anything reads it.
      await router.invalidate();
      await navigate({ to: next ?? "/generate", search: {} });
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  // A code that is expired, spent or simply wrong is a dead end: say so rather
  // than quietly creating a second school with the same name.
  if (invite && invited?.error) {
    return (
      <div className="page-shell max-w-[520px] py-16 nav:py-24">
        <h1 className="text-3xl nav:text-4xl">This invitation has expired</h1>
        <p className="mt-3 text-muted-foreground">{invited.error}</p>
        <p className="mt-6 text-sm text-muted-foreground">
          Ask whoever invited you for a fresh code, or{" "}
          <Link to="/sign-in" search={{}} className="text-green underline">
            sign in
          </Link>{" "}
          if you already have an account.
        </p>
      </div>
    );
  }

  return (
    <div className="page-shell max-w-[520px] py-16 nav:py-24">
      <h1 className="text-3xl nav:text-4xl">
        {invitedSchool ? `Join ${invitedSchool}` : joining ? "Set up your school" : "Sign in"}
      </h1>
      <p className="mt-3 text-muted-foreground">
        {invitedSchool
          ? "You have been invited. Create your account and the school's library is yours."
          : joining
            ? "Create an account for your school. You will be its first administrator."
            : "Sign in to save papers to your school's library and reopen them later."}
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        {joining && (
          <>
            {!invitedSchool && (
              <Field label="School name">
                <Input
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="e.g. Mwanza Secondary School"
                  autoComplete="organization"
                  required
                />
              </Field>
            )}
            <Field label="Your name">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Neema Mushi"
                autoComplete="name"
                required
              />
            </Field>
          </>
        )}

        <Field label="Email">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </Field>

        <Field label="Password">
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={joining ? "new-password" : "current-password"}
            required
          />
          {joining && (
            <p className="text-xs text-muted-foreground">
              At least 10 characters, including a letter and a number.
            </p>
          )}
        </Field>

        <Button type="submit" className="w-full" disabled={busy}>
          {busy && <Loader2 className="mr-2 size-4 animate-spin" />}
          {invitedSchool ? "Join the school" : joining ? "Create account" : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        {joining ? (
          <>
            Already have an account?{" "}
            <Link to="/sign-in" search={{}} className="text-green underline">
              Sign in
            </Link>
          </>
        ) : (
          <>
            New school?{" "}
            <Link to="/sign-in" search={{ mode: "join" }} className="text-green underline">
              Set one up
            </Link>
            . Invited by a colleague? Use the link they sent you.
          </>
        )}
      </p>

      <p className="mt-8 rounded-2xl border border-border bg-card p-4 text-xs text-muted-foreground">
        You do not need an account to generate or print papers — signing in only adds a saved
        library shared with your school.
      </p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}
