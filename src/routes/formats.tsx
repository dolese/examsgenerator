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
          "Section structure, question counts, marks and timing for every school examination type.",
      },
    ],
  }),
  component: FormatsPage,
});

function FormatsPage() {
  return (
    <div className="page-shell py-12 nav:py-16">
      <h1 className="text-3xl sm:text-4xl nav:text-5xl">How exams are structured</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">
        NECTA defines only five examinations — SFNA, PSLE, FTNA, CSEE and ACSEE. Everything a school
        writes in between borrows one of those formats. Terminal, annual, pre-mock, mock and
        pre-NECTA papers keep the <strong>full</strong> national question count; only tests and
        mid-terms genuinely set fewer questions.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {EXAM_TYPES.map((t) => (
          <article key={t.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{t.name}</h2>
                <p className="text-sm text-muted-foreground">{t.swahili}</p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  t.fullFormat ? "accent-surface" : "bg-secondary text-muted-foreground"
                }`}
              >
                {t.fullFormat
                  ? "Full format"
                  : `${Math.round(t.questionScale * 100)}% of questions`}
              </span>
            </div>
            <p className="mt-3 text-sm">{t.purpose}</p>
            <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">
              Set by {t.setBy} · {t.when} · {Math.round(t.coverage * 100)}% syllabus coverage
              {t.candidateOnly ? " · candidate classes only" : ""}
            </p>
          </article>
        ))}
      </div>

      <h2 className="mt-14 text-2xl nav:text-3xl">National checkpoints by level</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {LEVELS.map((l) => (
          <div key={l.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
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

      <h2 className="mt-14 text-2xl nav:text-3xl">Paper structure per subject</h2>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
        Question counts are written as <em>set / answered</em> where the paper offers a choice.
      </p>
      <div className="scroll-x mt-4 rounded-2xl border border-border bg-card shadow-soft">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-secondary/60 text-left">
            <tr>
              <th className="px-4 py-3 font-semibold">Paper</th>
              <th className="px-4 py-3 font-semibold">Subject</th>
              <th className="px-4 py-3 font-semibold">Exam</th>
              <th className="px-4 py-3 font-semibold">Sections</th>
              <th className="px-4 py-3 font-semibold">Marks</th>
              <th className="px-4 py-3 font-semibold">Time</th>
            </tr>
          </thead>
          <tbody>
            {SUBJECTS.flatMap((s) =>
              Object.entries(s.papers).flatMap(([exam, papers]) =>
                (papers ?? []).map((p) => {
                  const marks = p.sections.reduce((total, sec) => {
                    const answered = sec.answer ?? sec.questions.length;
                    return (
                      total +
                      sec.questions
                        .slice()
                        .sort((a, b) => b.marks - a.marks)
                        .slice(0, answered)
                        .reduce((n, q) => n + q.marks, 0)
                    );
                  }, 0);
                  return (
                    <tr key={`${s.code}-${exam}-${p.code}`} className="border-t border-border/70">
                      <td className="px-4 py-3 font-mono text-xs">{p.code}</td>
                      <td className="px-4 py-3">{s.name}</td>
                      <td className="px-4 py-3 uppercase text-muted-foreground">{exam}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {p.sections
                          .map((sec) => {
                            const label = sec.name ? sec.name.split(" ").pop() : "All";
                            const answered = sec.answer ?? sec.questions.length;
                            const shape =
                              answered < sec.questions.length
                                ? `${sec.questions.length}/${answered}`
                                : `${sec.questions.length}`;
                            return `${label}: ${shape}`;
                          })
                          .join("  |  ")}
                      </td>
                      <td className="px-4 py-3">{marks}</td>
                      <td className="px-4 py-3">{p.duration} min</td>
                    </tr>
                  );
                }),
              ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
