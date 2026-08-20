import { createFileRoute } from "@tanstack/react-router";
import { EXAM_TYPES, LEVELS, SUBJECTS } from "@/data/curriculum";

export const Route = createFileRoute("/formats")({
  head: () => ({
    meta: [
      { title: "Exam Formats — Test, Mid-Term, Mock & Pre-NECTA | ExamsTZ" },
      {
        name: "description",
        content:
          "How Tanzanian school exams are structured: tests, mid-terms, terminal, annual, pre-mock, mock and pre-NECTA papers for Primary, O-Level and A-Level.",
      },
      { property: "og:title", content: "Tanzanian Exam Formats Explained — ExamsTZ" },
      {
        property: "og:description",
        content:
          "Section structure, marks and timing for every school examination type under the revised curriculum.",
      },
    ],
  }),
  component: FormatsPage,
});

function FormatsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">How exams are structured</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">
        Every school examination in Tanzania is a scaled version of the national format. ExamsTZ
        keeps the section pattern of the national paper and adjusts coverage, question count and
        duration to the purpose of the exam.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {EXAM_TYPES.map((t) => (
          <article key={t.id} className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{t.name}</h2>
                <p className="text-sm text-muted-foreground">{t.swahili}</p>
              </div>
              <span className="gold-surface rounded-full px-2.5 py-1 text-xs font-semibold">
                {Math.round(t.scale * 100)}% coverage
              </span>
            </div>
            <p className="mt-3 text-sm">{t.purpose}</p>
            <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">
              When: {t.when} · Duration: {Math.round(t.durationFactor * 100)}% of national paper
            </p>
          </article>
        ))}
      </div>

      <h2 className="mt-14 text-2xl font-bold">National checkpoints by level</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {LEVELS.map((l) => (
          <div key={l.id} className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <h3 className="font-semibold">{l.name}</h3>
            <p className="text-sm text-muted-foreground">{l.swahili}</p>
            <p className="mt-3 text-sm">{l.description}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {l.nationalExams.map((e) => (
                <li key={e} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-primary" />
                  {e}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="mt-14 text-2xl font-bold">Paper structure per subject</h2>
      <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card shadow-soft">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-secondary/60 text-left">
            <tr>
              <th className="px-4 py-3 font-semibold">Code</th>
              <th className="px-4 py-3 font-semibold">Subject</th>
              <th className="px-4 py-3 font-semibold">Level</th>
              <th className="px-4 py-3 font-semibold">Sections</th>
              <th className="px-4 py-3 font-semibold">Time</th>
            </tr>
          </thead>
          <tbody>
            {SUBJECTS.map((s) => (
              <tr key={s.code + s.name} className="border-t border-border/70">
                <td className="px-4 py-3 font-mono text-xs">{s.code}</td>
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3 capitalize text-muted-foreground">{s.level}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {s.sections
                    .map((sec) => `${sec.name.split(" ").pop()}: ${sec.questions} × ${sec.marksPerQuestion}`)
                    .join("  |  ")}
                </td>
                <td className="px-4 py-3">{s.duration} min</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}