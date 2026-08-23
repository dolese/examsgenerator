import type { GeneratedPaper } from "@/lib/exam-generator";
import { formatDuration } from "@/lib/exam-generator";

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
        <p className="mt-1 text-base font-bold uppercase">
          {paper.paperCode} {paper.subjectLine}
        </p>
        <p className="mt-1 text-xs italic">(For Both School and Private Candidates)</p>
        <div className="mt-3 flex justify-between text-xs font-semibold uppercase">
          <span>Time: {formatDuration(paper.duration)}</span>
          <span>Year: {paper.year}</span>
          <span>Total marks: {paper.totalMarks}</span>
        </div>
      </div>

      <hr className="my-5 border-black/40" />

      <div>
        <p className="font-bold underline">INSTRUCTIONS</p>
        <ol className="mt-2 list-decimal space-y-1 pl-6 text-sm">
          {paper.instructions.map((i, idx) => (
            <li key={idx}>{i}</li>
          ))}
        </ol>
      </div>

      <div className="mt-4 flex items-center gap-3 border border-black/50 p-2 text-xs font-semibold uppercase">
        <span>
          {paper.assessorGrid ? "Candidate's Assessment Number" : "Candidate's Examination Number"}:
        </span>
        <span className="flex-1 border-b border-dotted border-black/60" />
      </div>

      {paper.assessorGrid && <AssessorGrid count={paper.sections[0]?.questions.length ?? 10} />}

      {paper.sections.map((section, si) => (
        <section key={si} className="mt-8">
          {section.name && (
            <p className="font-bold underline">
              {section.name} ({section.marks} Marks)
            </p>
          )}
          <p className="mt-1 text-sm italic">{section.instruction}</p>

          <ol className="mt-4 space-y-5">
            {section.questions.map((q, qi) => (
              <li key={qi} className="text-sm">
                <div className="flex gap-2">
                  <span className="min-w-8 font-semibold">{q.number}</span>
                  <div className="flex-1 space-y-1.5">
                    {q.parts.map((part, pi) => (
                      <div key={pi} className="flex gap-2">
                        {part.label && <span className="min-w-12 font-medium">{part.label}</span>}
                        <div className="flex-1">
                          <p className="whitespace-pre-line">
                            {part.text}
                            {!q.objective && pi === q.parts.length - 1 && (
                              <span className="whitespace-nowrap font-semibold"> ({q.marks} marks)</span>
                            )}
                          </p>
                          {part.options && (
                            <ol className="mt-1 space-y-0.5 pl-4">
                              {part.options.map((o, oi) => (
                                <li key={oi}>
                                  {LETTERS[oi]}. {o}
                                </li>
                              ))}
                            </ol>
                          )}
                        </div>
                      </div>
                    ))}
                    {showAnswerSpace && !q.objective && (
                      <div className="mt-2 space-y-3 pt-1">
                        {Array.from({ length: Math.min(8, Math.ceil(q.marks / 2)) }).map((_, li) => (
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

      {paper.omrSheet && (
        <p className="mt-8 border border-black/40 p-2 text-center text-xs italic">
          Answers to questions 1 to {paper.sections[0]?.questions.length ?? 40} are shaded on the special
          answer sheet (OMR) using an HB pencil.
        </p>
      )}

      <p className="mt-10 text-center text-xs font-semibold uppercase tracking-widest">
        End of paper — Mwisho wa mtihani
      </p>
    </div>
  );
}

function AssessorGrid({ count }: { count: number }) {
  const numbers = Array.from({ length: count }, (_, i) => i + 1);
  return (
    <table className="mt-4 w-full border-collapse text-center text-[11px]">
      <caption className="mb-1 text-left text-[11px] font-semibold uppercase">For assessor's use only</caption>
      <tbody>
        <tr>
          <th className="border border-black/50 px-1 py-1 text-left font-semibold">Question number</th>
          {numbers.map((n) => (
            <th key={n} className="border border-black/50 px-1 py-1 font-normal">
              {n}
            </th>
          ))}
          <th className="border border-black/50 px-1 py-1">Total</th>
        </tr>
        <tr>
          <td className="border border-black/50 px-1 py-2 text-left">Score</td>
          {numbers.map((n) => (
            <td key={n} className="border border-black/50 px-1 py-2" />
          ))}
          <td className="border border-black/50" />
        </tr>
        <tr>
          <td className="border border-black/50 px-1 py-2 text-left">Assessor's initials</td>
          {numbers.map((n) => (
            <td key={n} className="border border-black/50 px-1 py-2" />
          ))}
          <td className="border border-black/50" />
        </tr>
      </tbody>
    </table>
  );
}
