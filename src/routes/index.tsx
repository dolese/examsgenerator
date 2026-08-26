import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ClipboardList,
  FileText,
  Layers,
  Printer,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { EXAM_TYPES, LEVELS, SUBJECTS, classesFor } from "@/data/curriculum";
import { PaperPreview } from "@/components/home/paper-preview";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ExamsTZ — Tanzanian Exam Paper Generator (NECTA Format)" },
      {
        name: "description",
        content:
          "Build NECTA-format examination papers for Tanzanian schools in seconds — SFNA, PSLE, FTNA, CSEE and ACSEE, across Primary, Ordinary and Advanced Level.",
      },
      { property: "og:title", content: "ExamsTZ — Tanzanian Exam Paper Generator" },
      {
        property: "og:description",
        content:
          "Test, mid-term, terminal, annual, mock and pre-NECTA papers, structured on the revised curriculum.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { user } = Route.useRouteContext();
  const classCount = LEVELS.reduce((n, l) => n + classesFor(l.id, "old").length, 0);

  return (
    <div>
      {/* ---------------------------------------------------------------- */}
      {/* Hero: the claim on the left, the product itself on the right.     */}
      {/* ---------------------------------------------------------------- */}
      <section className="hero-surface relative overflow-hidden">
        <div className="page-shell relative grid gap-12 py-16 nav:grid-cols-[1.05fr_1fr] nav:items-center nav:gap-16 nav:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              <span className="size-1.5 rounded-full bg-green-mid" />
              Mtaala mpya · Revised curriculum 2023
            </span>

            <h1 className="mt-6 text-4xl leading-[1.05] sm:text-5xl nav:text-6xl">
              Exam papers for Tanzanian schools,
              <span className="text-green-mid"> ready in seconds.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed opacity-90 nav:text-lg">
              Choose a class, a subject and an exam. ExamsTZ sets the paper in NECTA's own format —
              the same sections, question counts, mark weights and timing as SFNA, PSLE, FTNA, CSEE
              and ACSEE — with a marking scheme beside it.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/generate"
                search={{}}
                className="accent-surface inline-flex items-center rounded-lg px-6 py-3.5 text-sm font-semibold shadow-soft transition-opacity hover:opacity-90"
              >
                Generate a paper <ArrowRight className="ml-2 size-4" />
              </Link>
              <Link
                to={user ? "/papers" : "/formats"}
                className="inline-flex items-center rounded-lg border border-white/30 px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                {user ? "My school library" : "See the exam formats"}
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-4 gap-y-6 border-t border-white/15 pt-8 sm:grid-cols-4">
              <Stat value={`${SUBJECTS.length}`} label="Subjects" />
              <Stat value={`${EXAM_TYPES.length}`} label="Exam types" />
              <Stat value={`${classCount}`} label="Classes" />
              <Stat value="5" label="NECTA formats" />
            </dl>
          </div>

          {/* Angled slightly so it reads as a sheet of paper on a desk, not a
              screenshot. Hidden from assistive tech: it is an illustration. */}
          <div className="nav:rotate-[1.2deg] nav:transition-transform nav:duration-500 nav:hover:rotate-0">
            <PaperPreview />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* How it works                                                      */}
      {/* ---------------------------------------------------------------- */}
      <section className="page-shell py-16 nav:py-24">
        <SectionHead
          eyebrow="How it works"
          title="Three choices, then print"
          lead="No templates to fill in and nothing to install. Everything a paper needs is decided by the class you pick."
        />
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative rounded-2xl border border-border bg-card p-6">
              <span className="font-display text-4xl text-green">{i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Exam types                                                        */}
      {/* ---------------------------------------------------------------- */}
      <section className="border-y border-border bg-secondary/40">
        <div className="page-shell py-16 nav:py-24">
          <SectionHead
            eyebrow="Coverage"
            title="Every exam a Tanzanian school sets"
            lead="From a short weekly test to a full pre-NECTA rehearsal. Terminal and above keep the whole national format; only tests and mid-terms are shorter."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 nav:grid-cols-4">
            {EXAM_TYPES.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-soft transition-shadow hover:shadow-lift"
              >
                <ClipboardList className="size-5 text-green" />
                <h3 className="mt-3 font-semibold leading-snug">{t.name}</h3>
                <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                  {t.swahili}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.purpose}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Levels                                                            */}
      {/* ---------------------------------------------------------------- */}
      <section className="page-shell py-16 nav:py-24">
        <SectionHead
          eyebrow="Levels"
          title="Primary through Advanced Level"
          lead="Two curricula are carried side by side, because both are live in Tanzanian schools at once."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {LEVELS.map((l) => (
            <div key={l.id} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <Layers className="size-5 text-green" />
              <h3 className="mt-3 text-xl font-semibold">{l.name}</h3>
              <p className="text-sm text-muted-foreground">{l.swahili}</p>
              <p className="mt-3 text-sm leading-relaxed">{l.description}</p>
              <p className="mt-5 flex flex-wrap gap-1.5">
                {l.nationalExams.map((e) => (
                  <span
                    key={e}
                    className="rounded-full bg-green-lt px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-green"
                  >
                    {e}
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* What you get                                                      */}
      {/* ---------------------------------------------------------------- */}
      <section className="border-t border-border bg-secondary/40">
        <div className="page-shell py-16 nav:py-24">
          <SectionHead
            eyebrow="What you get"
            title="A paper a head of department would sign off"
            lead="Not a worksheet with a school name on it — the structure NECTA publishes, down to the assessor grid."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 nav:grid-cols-4">
            <Feature icon={<FileText className="size-5 text-green" />} title="True NECTA sections">
              Section A objectives, Section B short and structured answers and Section C essays,
              with the correct marks and answering instructions for the subject.
            </Feature>
            <Feature icon={<Printer className="size-5 text-green" />} title="Print ready">
              A clean A4 sheet with school header, candidate number box, optional answer space and
              an assessor grid where the real paper has one.
            </Feature>
            <Feature icon={<ShieldCheck className="size-5 text-green" />} title="Topic control">
              Restrict a mid-term to what you actually taught, or reshuffle for a fresh variant of
              the same paper. No question is ever set twice in one paper.
            </Feature>
            <Feature icon={<Users className="size-5 text-green" />} title="One school library">
              Sign in and save a paper once; every teacher at your school can reopen it exactly as
              it was set, marking scheme included.
            </Feature>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Closing call to action                                            */}
      {/* ---------------------------------------------------------------- */}
      <section className="page-shell py-16 nav:py-24">
        <div className="hero-surface overflow-hidden rounded-3xl px-8 py-14 text-center nav:px-16 nav:py-20">
          <Sparkles className="mx-auto size-7 text-green-mid" />
          <h2 className="mt-5 text-3xl nav:text-4xl">Set your next paper in under a minute</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed opacity-90">
            Nothing to install and no account needed to generate, preview and print. An account only
            adds a library your whole school shares.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/generate"
              search={{}}
              className="accent-surface inline-flex items-center rounded-lg px-6 py-3.5 text-sm font-semibold shadow-soft transition-opacity hover:opacity-90"
            >
              Generate a paper <ArrowRight className="ml-2 size-4" />
            </Link>
            {!user && (
              <Link
                to="/sign-in"
                search={{ mode: "join" }}
                className="inline-flex items-center rounded-lg border border-white/30 px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                Set up your school
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

const STEPS = [
  {
    title: "Pick the class and subject",
    body: "Revised or old curriculum, Primary through Form VI. Only the subjects that class actually sits are offered, and only the papers that subject actually has.",
  },
  {
    title: "Pick the exam",
    body: "Weekly test through pre-NECTA. The exam type decides the question count, the marks, the timing and how much of the syllabus is fair game.",
  },
  {
    title: "Print, or save it",
    body: "Preview the paper and its marking scheme, print to A4 or PDF, and keep the link — it reproduces the identical paper on any machine.",
  },
];

function SectionHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green">{eyebrow}</p>
      <h2 className="mt-3 text-3xl nav:text-4xl">{title}</h2>
      <p className="mt-3 leading-relaxed text-muted-foreground">{lead}</p>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="font-display text-3xl leading-none">{value}</dt>
      <dd className="mt-1.5 text-xs uppercase tracking-wide opacity-70">{label}</dd>
    </div>
  );
}

function Feature({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      {icon}
      <h3 className="mt-3 font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}
