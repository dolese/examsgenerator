import { createFileRoute } from "@tanstack/react-router";
import { LEVELS, SUBJECTS, classesFor, subjectsFor, type CurriculumId } from "@/data/curriculum";
import { stagesFor } from "@/data/syllabus-topics";

export const Route = createFileRoute("/curriculum")({
  head: () => ({
    meta: [
      { title: "Tanzania Curriculum Coverage — Primary to A-Level | ExamsTZ" },
      {
        name: "description",
        content:
          "Subjects, classes and topic coverage supported by ExamsTZ across Primary School, Ordinary Level and Advanced Level, under both the revised 2023 curriculum and the syllabi still examined.",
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

const CURRICULA: { id: CurriculumId; name: string; blurb: string }[] = [
  {
    id: "revised",
    name: "Revised curriculum (2023)",
    blurb:
      "Education and Training Policy 2014 (2023 Edition) and the TIE 2023 syllabi. Primary runs Standard I–VI and ordinary secondary splits into a General Education and a Vocational Education stream. SFNA is already on this format; FTNA joins it in 2026.",
  },
  {
    id: "old",
    name: "Syllabi still examined",
    blurb:
      "What PSLE (Standard VII), CSEE (Form IV) and ACSEE (Form VI) are still set on, because NECTA has not reissued those formats for the revised curriculum.",
  },
];

function CurriculumPage() {
  return (
    <div className="page-shell py-12 nav:py-16">
      <h1 className="text-3xl sm:text-4xl nav:text-5xl">Curriculum coverage</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">
        Two curricula are live in Tanzanian schools at once, so ExamsTZ carries both. Every subject
        below lists its syllabus topics, which drive the questions the generator writes.
      </p>

      {CURRICULA.map((curriculum) => (
        <div key={curriculum.id} className="mt-14">
          <h2 className="text-2xl nav:text-3xl">{curriculum.name}</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{curriculum.blurb}</p>

          {LEVELS.map((level) => {
            const general = subjectsFor(
              level.id,
              curriculum.id,
              level.id === "olevel" ? "general" : undefined,
            );
            const vocational =
              level.id === "olevel" ? subjectsFor(level.id, curriculum.id, "vocational") : [];
            if (!general.length && !vocational.length) return null;

            return (
              <section key={level.id} className="mt-10">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="text-xl nav:text-2xl">{level.name}</h3>
                  <span className="text-sm text-muted-foreground">{level.swahili}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {classesFor(level.id, curriculum.id).map((c) => (
                    <span
                      key={c}
                      className="rounded-full bg-secondary px-3 py-1 text-xs font-medium"
                    >
                      {c}
                    </span>
                  ))}
                </div>

                <SubjectGrid subjects={general} />
                {vocational.length > 0 && (
                  <>
                    <h4 className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                      Vocational Education stream · {vocational.length} fields
                    </h4>
                    <SubjectGrid subjects={vocational} />
                  </>
                )}
              </section>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function SubjectGrid({ subjects }: { subjects: typeof SUBJECTS }) {
  if (!subjects.length) return null;
  return (
    <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {subjects.map((s) => {
        const papers = Object.values(s.papers).flat();
        const stages = stagesFor(s.code);
        return (
          <article
            key={s.code + s.name}
            className="rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold">{s.name}</h3>
              <span className="font-mono text-xs text-muted-foreground">{s.code}</span>
            </div>
            <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">
              {papers.length} paper{papers.length > 1 ? "s" : ""}
              {s.compulsory ? " · compulsory" : ""}
              {s.medium === "sw" ? " · Kiswahili" : ""}
            </p>
            {stages && (stages.ftna?.length || stages.csee?.length || stages.acsee?.length) ? (
              <>
                {stages.ftna?.length ? <TopicList label="Form I–II" topics={stages.ftna} /> : null}
                {stages.csee?.length ? (
                  <TopicList label="Form III–IV" topics={stages.csee} />
                ) : null}
                {stages.acsee?.length ? (
                  <TopicList label="Form V–VI" topics={stages.acsee} />
                ) : null}
              </>
            ) : (
              <TopicList label="Whole cycle" topics={s.topics} />
            )}
          </article>
        );
      })}
    </div>
  );
}

function TopicList({ label, topics }: { label: string; topics: string[] }) {
  return (
    <div className="mt-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label} · {topics.length}
      </p>
      <ul className="mt-1 flex flex-wrap gap-1.5">
        {topics.map((t) => (
          <li key={t} className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
