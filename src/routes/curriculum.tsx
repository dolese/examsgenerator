import { createFileRoute } from "@tanstack/react-router";
import { LEVELS, subjectsForLevel } from "@/data/curriculum";

export const Route = createFileRoute("/curriculum")({
  head: () => ({
    meta: [
      { title: "Tanzania Curriculum Coverage — Primary to A-Level | ExamsTZ" },
      {
        name: "description",
        content:
          "Subjects, classes and topic coverage supported by ExamsTZ across Primary School, Ordinary Level and Advanced Level under Tanzania's revised curriculum.",
      },
      { property: "og:title", content: "Curriculum Coverage — ExamsTZ" },
      {
        property: "og:description",
        content: "Every class, subject and topic ExamsTZ can build examination papers from.",
      },
    ],
  }),
  component: CurriculumPage,
});

function CurriculumPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">Curriculum coverage</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">
        The revised (competence-based) curriculum organises learning into three school levels. Each
        subject below carries its syllabus topics, which drive the questions ExamsTZ generates.
      </p>

      {LEVELS.map((level) => (
        <section key={level.id} className="mt-12">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-2xl font-bold">{level.name}</h2>
            <span className="text-sm text-muted-foreground">{level.swahili}</span>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{level.description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {level.classes.map((c) => (
              <span key={c} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">
                {c}
              </span>
            ))}
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {subjectsForLevel(level.id).map((s) => (
              <article key={s.code + s.name} className="rounded-xl border border-border bg-card p-5 shadow-soft">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{s.name}</h3>
                  <span className="font-mono text-xs text-muted-foreground">{s.code}</span>
                </div>
                <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">
                  {s.sections.length} sections · {s.duration} minutes
                </p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {s.topics.map((t) => (
                    <li key={t} className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      {t}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}