import { Link } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";

const links = [
  { to: "/", label: "Home" },
  { to: "/generate", label: "Generate" },
  { to: "/formats", label: "Exam formats" },
  { to: "/curriculum", label: "Curriculum" },
] as const;

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="hero-surface flex size-9 items-center justify-center rounded-lg">
            <GraduationCap className="size-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            Exams<span className="text-primary">TZ</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 overflow-x-auto text-sm">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="whitespace-nowrap rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground font-medium" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-border/70 bg-secondary/40">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground">
        <p className="font-display font-semibold text-foreground">ExamsTZ</p>
        <p className="mt-1 max-w-2xl">
          Examination paper generator for Tanzanian schools — Primary, Ordinary Level and Advanced
          Level — structured on the revised curriculum and NECTA examination formats (SFNA, PSLE,
          FTNA, CSEE, ACSEE).
        </p>
        <p className="mt-3 text-xs">Not affiliated with NECTA or TIE. Formats are for school use and rehearsal.</p>
      </div>
    </footer>
  );
}