import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GraduationCap, LogOut, Menu, User, X } from "lucide-react";
import { signOut } from "@/lib/auth.functions";
import type { SessionUser } from "@/lib/auth";

const links = [
  { to: "/", label: "Home" },
  { to: "/generate", label: "Generate" },
  { to: "/series", label: "Exam series" },
  { to: "/formats", label: "Exam formats" },
  { to: "/curriculum", label: "Curriculum" },
] as const;

/** Only shown once there is an account for them to belong to. */
const ACCOUNT_LINKS = [
  { to: "/papers", label: "My papers" },
  { to: "/school", label: "My school" },
] as const;

export function SiteHeader({ user }: { user?: SessionUser | null }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const navLinks = user ? [...links, ...ACCOUNT_LINKS] : links;

  async function handleSignOut() {
    await signOut();
    setOpen(false);
    router.invalidate();
  }

  // The drawer only exists below 900px, so it must not survive a resize past it.
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 900px)");
    const close = () => setOpen(false);
    mq.addEventListener("change", close);
    document.body.style.overflow = "hidden";
    return () => {
      mq.removeEventListener("change", close);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border-lt bg-background/90 backdrop-blur">
      <div className="page-shell flex h-[68px] items-center justify-between gap-4">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="hero-surface flex size-9 items-center justify-center rounded-xl">
            <GraduationCap className="size-5" />
          </span>
          <span className="font-display text-xl tracking-tight">
            Exams<span className="text-green">TZ</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm nav:flex">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="whitespace-nowrap rounded-full px-3.5 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground font-medium" }}
            >
              {l.label}
            </Link>
          ))}
          {user ? (
            <div className="ml-2 flex items-center gap-2">
              <span
                className="max-w-[180px] truncate text-xs text-muted-foreground"
                title={user.schoolName}
              >
                {user.name} · {user.schoolName}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <LogOut className="size-4" /> Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/sign-in"
              className="ml-2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <User className="size-4" /> Sign in
            </Link>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="inline-flex size-10 items-center justify-center rounded-full border border-border text-foreground nav:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 top-[68px] z-30 bg-navy-deep/30 nav:hidden"
          />
          <div className="absolute inset-x-0 top-full z-40 border-b border-border bg-card shadow-lift nav:hidden">
            <nav className="page-shell flex flex-col gap-1 py-4">
              {navLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  activeOptions={{ exact: l.to === "/" }}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-base text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  activeProps={{ className: "bg-secondary text-foreground font-medium" }}
                >
                  {l.label}
                </Link>
              ))}
              {user ? (
                <>
                  <p className="px-3 pt-3 text-xs text-muted-foreground">
                    {user.name} · {user.schoolName}
                  </p>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="mt-1 rounded-full border border-border px-5 py-3 text-center text-base"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  to="/sign-in"
                  onClick={() => setOpen(false)}
                  className="mt-2 rounded-full bg-primary px-5 py-3 text-center text-base font-medium text-primary-foreground"
                >
                  Sign in
                </Link>
              )}
            </nav>
          </div>
        </>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-border-lt bg-cream-dark/60">
      <div className="page-shell py-12 text-sm text-muted-foreground">
        <div className="flex flex-col gap-8 nav:flex-row nav:justify-between">
          <div className="max-w-xl">
            <p className="font-display text-xl text-foreground">ExamsTZ</p>
            <p className="mt-2">
              Examination paper generator for Tanzanian schools — Primary, Ordinary Level and
              Advanced Level — structured on the revised curriculum and NECTA examination formats
              (SFNA, PSLE, FTNA, CSEE, ACSEE).
            </p>
          </div>
          <nav className="flex flex-col gap-2">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="transition-colors hover:text-foreground">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-10 border-t border-border pt-6 text-xs">
          Not affiliated with NECTA or TIE. Formats are for school use and rehearsal.
        </p>
      </div>
    </footer>
  );
}
