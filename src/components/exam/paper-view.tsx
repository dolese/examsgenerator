import type { GeneratedPaper } from "@/lib/exam-generator";

const LETTERS = ["A", "B", "C", "D", "E"];

export function PaperView({ paper, showAnswerSpace }: { paper: GeneratedPaper; showAnswerSpace: boolean }) {
  return (
    <div className="paper-sheet mx-auto w-full max-w-[820px] rounded-sm px-8 py-10 text-[15px] leading-relaxed sm:px-12">
      <div className="text-center">
        <p className="text-sm font-bold uppercase tracking-widest">{paper.schoolName}</p>
        <p className="mt-1 text-xs uppercase tracking-wider">
          {paper.nationalRef ? `${paper.nationalRef} format` : "School examination"} · {paper.className}
        </p>
        <h2 className="mt-4 text-lg font-bold uppercase">{paper.title}</h2>
        <p className="mt-1 text-base font-bold uppercase">{paper.subjectLine}</p>
        <div className="mt-3 flex justify-between text-xs font-semibold uppercase">
          <span>Time: {formatTime(paper.duration)}</span>
          <span>Total marks: {paper.totalMarks}</span>
        </div>
      </div>

      <hr className="my-5 border-black/40" />

      <div>
        <p className="font-bold underline">INSTRUCTIONS</p>
        <ol className="mt-2 list-decimal space-y-1 pl-6 text-sm">
          {paper.instructions.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ol>
      </div>

      <div className="mt-4 flex items-center gap-3 border border-black/50 p-2 text-xs font-semibold uppercase">
        <span>Candidate&apos;s Examination Number:</span>
        <span className="flex-1 border-b border-dotted border-black/60" />
      </div>

      {paper.sections.map((section, si) => (
        <section key={section.name + si} className="mt-8">
          <p className="font-bold underline">
            {section.name} ({section.marks} Marks)
          </p>
          <p className="mt-1 text-sm italic">{section.instruction}</p>

          <ol className="mt-4 space-y-5">
            {section.questions.map((q, qi) => (
              <li key={qi} className="text-sm">
                <div className="flex gap-2">
                  <span className="min-w-8 font-semibold">{q.number}</span>
                  <div className="flex-1">
                    <p>
                      {q.text}{" "}
                      <span className="whitespace-nowrap font-semibold">({q.marks} marks)</span>
                    </p>
                    {q.options && (
                      <ol className="mt-1 space-y-0.5 pl-4">
                        {q.options.map((o, oi) => (
                          <li key={oi}>
                            {LETTERS[oi]}. {o}
                          </li>
                        ))}
                      </ol>
                    )}
                    {showAnswerSpace && !q.options && (
                      <div className="mt-2 space-y-3">
                        {Array.from({ length: Math.min(6, Math.ceil(q.marks / 2)) }).map((_, li) => (
                          <div key={li} className="border-b border-dotted border-black/40" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <p className="mt-10 text-center text-xs font-semibold uppercase tracking-widest">
        End of paper — Mwisho wa mtihani
      </p>
    </div>
  );
}

function formatTime(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h ? `${h}:${String(m).padStart(2, "0")} Hours` : `${m} Minutes`}`;
}