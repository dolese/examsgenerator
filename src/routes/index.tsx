import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, FileText, Layers, Printer, ShieldCheck } from "lucide-react";
import heroImage from "@/assets/hero-exam.jpg";
import { EXAM_TYPES, LEVELS, SUBJECTS } from "@/data/curriculum";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ExamsTZ — Tanzanian Exam Paper Generator (NECTA Format)" },
      {
        name: "description",
        content:
          "Generate tests, mid-terms, terminal, annual, pre-mock, mock and pre-NECTA exam papers for Primary, O-Level and A-Level, built on Tanzania's revised curriculum.",
      },
      { property: "og:title", content: "ExamsTZ — Tanzanian Exam Paper Generator" },
      {
        property: "og:description",
        content:
          "NECTA-styled exam papers for Primary, Ordinary and Advanced Level schools in Tanzania — ready to print in seconds.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div>
      <section className="hero-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <span className="gold-surface inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              Mtaala mpya · Revised curriculum
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl">
              Exam papers for Tanzanian schools, ready in seconds.
            </h1>
            <p className="mt-4 max-w-xl text-base opacity-90">
              ExamsTZ builds examination papers that follow NECTA section structures — SFNA, PSLE,
              FTNA, CSEE and ACSEE — for Primary School, Ordinary Level and Advanced Level.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/generate"
                className="gold-surface inline-flex items-center rounded-lg px-5 py-3 text-sm font-semibold shadow-soft"
              >
                Generate a paper <ArrowRight className="ml-2 size-4" />
              </Link>
              <Link
                to="/formats"
                className="inline-flex items-center rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold"
              >
                See exam structures
              </Link>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 text-sm">
              <Stat value={`${SUBJECTS.length}`} label="Subjects" />
              <Stat value={`${EXAM_TYPES.length}`} label="Exam types" />
              <Stat value={`${LEVELS.reduce((n, l) => n + l.classes.length, 0)}`} label="Classes" />
            </dl>
          </div>
          <img
            src={heroImage}
            width={1600}
            height={1000}
            alt="Examination papers laid out on desks in a Tanzanian classroom"
            className="rounded-2xl shadow-soft"
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold">Every exam a Tanzanian school sets</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          From a short weekly test to a full pre-NECTA rehearsal, each type scales coverage,
          question count and duration from the national format.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXAM_TYPES.map((t) => (
            <div key={t.id} className="rounded-xl border border-border bg-card p-5 shadow-soft">
              <ClipboardList className="size-5 text-primary" />
              <h3 className="mt-3 font-semibold">{t.name}</h3>
              <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">{t.swahili}</p>
              <p className="mt-3 text-sm text-muted-foreground">{t.purpose}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 md:grid-cols-3">
          {LEVELS.map((l) => (
            <div key={l.id} className="rounded-xl border border-border bg-card p-6 shadow-soft">
              <Layers className="size-5 text-primary" />
              <h3 className="mt-3 text-xl font-semibold">{l.name}</h3>
              <p className="text-sm text-muted-foreground">{l.swahili}</p>
              <p className="mt-3 text-sm">{l.description}</p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {l.nationalExams.join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          <Feature icon={<FileText className="size-5 text-primary" />} title="True NECTA sections">
            Section A objectives, Section B short/structured answers and Section C essays, with the
            correct marks and answering instructions per subject.
          </Feature>
          <Feature icon={<Printer className="size-5 text-primary" />} title="Print ready">
            Papers render as a clean A4 sheet with school header, candidate number box and optional
            answer space — print or save as PDF.
          </Feature>
          <Feature icon={<ShieldCheck className="size-5 text-primary" />} title="Topic control">
            Restrict a mid-term to what you actually taught, or reshuffle for a fresh variant of the
            same paper.
          </Feature>
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="text-2xl font-bold">{value}</dt>
      <dd className="text-xs uppercase tracking-wide opacity-80">{label}</dd>
    </div>
  );
}

function Feature({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
      {icon}
      <h3 className="mt-3 font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
