import { Pencil } from "lucide-react";
import type { GeneratedPaper } from "@/lib/exam-generator";
import { formatDuration } from "@/lib/exam-generator";

const LETTERS = ["A", "B", "C", "D", "E"];

/** NECTA says "Assessment Number" on an assessment and "Examination Number" on
 *  an examination, in whichever language the paper is set. */
function numberLabel(paper: GeneratedPaper): string {
  if (paper.medium === "sw") {
    return paper.assessorGrid ? "Namba ya Upimaji ya Mtahiniwa" : "Namba ya Mtihani ya Mtahiniwa";
  }
  return paper.assessorGrid ? "Candidate's Assessment Number" : "Candidate's Examination Number";
}

export function PaperView({
  paper,
  showAnswerSpace,
  onEdit,
  editedKeys,
  onEditHeader,
  headerEdited,
}: {
  paper: GeneratedPaper;
  showAnswerSpace: boolean;
  /** Opens the editor for one question. Omitted when editing is not offered. */
  onEdit?: ((key: string) => void) | undefined;
  /** Slot keys carrying an override, so an edited question can be marked. */
  editedKeys?: ReadonlySet<string> | undefined;
  /** Opens the header and instructions editor. */
  onEditHeader?: (() => void) | undefined;
  headerEdited?: boolean | undefined;
}) {
  return (
    <div className="paper-sheet mx-auto w-full max-w-[820px] rounded-sm px-5 py-8 text-[15px] leading-relaxed sm:px-8 sm:py-10 md:px-12">
      {/* An FTNA-style paper is written on, so the number goes above the
          header — the way NECTA prints it. Everything else takes a signed box
          after the instructions. */}
      {paper.numberAtTop && (
        <p className="mb-6 flex items-end justify-end gap-2 text-xs font-semibold">
          <span>{numberLabel(paper)}</span>
          <span className="w-48 border-b border-dotted border-black/60" />
        </p>
      )}

      <div className="group/h relative text-center">
        {/* Above 900px the pencil sits in the margin and appears on hover. There
            is no margin on a narrow screen and no hover on a touch one, so
            below that it becomes an ordinary button above the header. */}
        {onEditHeader && (
          <p className="no-print mb-3 flex items-center justify-center gap-2 nav:mb-0 nav:block">
            <button
              type="button"
              onClick={onEditHeader}
              aria-label="Edit the header and instructions"
              className="no-print inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-opacity hover:text-foreground nav:absolute nav:-left-9 nav:top-0 nav:can-hover:opacity-0 nav:focus-visible:opacity-100 nav:group-hover/h:opacity-100"
            >
              <Pencil className="size-3.5" />
            </button>
            <span className="text-xs text-muted-foreground nav:hidden">
              {headerEdited ? "Header edited" : "Edit header and instructions"}
            </span>
          </p>
        )}
        {headerEdited && (
          <span
            className="no-print absolute -left-9 top-8 hidden text-[10px] text-green nav:block"
            title="Header edited by hand"
          >
            ✎
          </span>
        )}
        {paper.authority.map((line, i) => (
          <p key={i} className="text-xs font-semibold uppercase tracking-wide">
            {line}
          </p>
        ))}
        <p
          className={`text-sm font-bold uppercase tracking-widest ${paper.authority.length ? "mt-2" : ""}`}
        >
          {paper.schoolName}
        </p>
        <h2 className="mt-3 text-base font-bold uppercase tracking-wide">{paper.examLine}</h2>
        <p className="mt-3 text-base font-bold uppercase">
          {paper.paperCode} {paper.subjectLine}
        </p>
      </div>

      {/* Time left, year right — and no total marks: NECTA states the marks in
          the instructions, never in the header. */}
      <div className="mt-4 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm font-semibold">
        <span>{paper.timeLabel}</span>
        <span>{paper.yearLabel}</span>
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

      {!paper.numberAtTop && (
        <div className="mt-4 flex items-center gap-3 border border-black/50 p-2 text-xs font-semibold uppercase">
          <span>{numberLabel(paper)}:</span>
          <span className="flex-1 border-b border-dotted border-black/60" />
        </div>
      )}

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
              <li key={qi} className="group/q relative text-sm">
                {/* Never printed either way, so the sheet on screen is the sheet
                    that comes out of the printer. */}
                <div className="flex gap-2">
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(`${si}:${qi}`)}
                      aria-label={`Edit question ${q.number.replace(/\.$/, "")}`}
                      className="no-print inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-opacity hover:text-foreground nav:absolute nav:-left-9 nav:top-0 nav:can-hover:opacity-0 nav:focus-visible:opacity-100 nav:group-hover/q:opacity-100"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                  )}
                  <span className="min-w-8 font-semibold">
                    {q.number}
                    {editedKeys?.has(`${si}:${qi}`) && (
                      <span
                        className="no-print ml-1 align-super text-[10px] font-normal text-green"
                        title="Edited by hand"
                      >
                        ✎
                      </span>
                    )}
                  </span>
                  <div className="flex-1 space-y-1.5">
                    {q.parts.map((part, pi) => (
                      <div key={pi} className="flex gap-2">
                        {part.label && <span className="min-w-12 font-medium">{part.label}</span>}
                        <div className="flex-1">
                          <p className="whitespace-pre-line">
                            {part.text}
                            {!q.objective && pi === q.parts.length - 1 && (
                              <span className="whitespace-nowrap font-semibold">
                                {" "}
                                ({q.marks} marks)
                              </span>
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
                          {part.listA && part.listB && (
                            <MatchingLists listA={part.listA} listB={part.listB} />
                          )}
                        </div>
                      </div>
                    ))}
                    {showAnswerSpace && !q.objective && (
                      <div className="mt-2 space-y-3 pt-1">
                        {Array.from({ length: Math.min(8, Math.ceil(q.marks / 2)) }).map(
                          (_, li) => (
                            <div key={li} className="border-b border-dotted border-black/40" />
                          ),
                        )}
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
          Answers to questions 1 to {paper.sections[0]?.questions.length ?? 40} are shaded on the
          special answer sheet (OMR) using an HB pencil.
        </p>
      )}

      <p className="mt-10 text-center text-xs font-semibold uppercase tracking-widest">
        End of paper — Mwisho wa mtihani
      </p>
    </div>
  );
}

const ROMAN = ["(i)", "(ii)", "(iii)", "(iv)", "(v)", "(vi)", "(vii)", "(viii)"];
const RESPONSE_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

/**
 * A NECTA matching question is two columns, not a grid: each list runs down its
 * own cell independently. Boxing every item into its own row would draw a table
 * the real papers do not have — and worse, it would sit cue (i) beside response
 * A, hinting at an alignment that is not the answer. List B is deliberately
 * longer than List A, so the rows could not line up even in principle.
 */
function MatchingLists({ listA, listB }: { listA: string[]; listB: string[] }) {
  return (
    <div className="scroll-x mt-2">
      <table className="w-full min-w-[420px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-1/2 border border-black/50 px-2 py-1 text-center font-semibold">
              List A
            </th>
            <th className="border border-black/50 px-2 py-1 text-center font-semibold">List B</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black/50 px-2 py-2 align-top">
              <ol className="space-y-2">
                {listA.map((cue, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="shrink-0">{ROMAN[i] ?? `(${i + 1})`}</span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ol>
            </td>
            <td className="border border-black/50 px-2 py-2 align-top">
              <ol className="space-y-2">
                {listB.map((response, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="shrink-0">{RESPONSE_LETTERS[i]}</span>
                    <span>{response}</span>
                  </li>
                ))}
              </ol>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function AssessorGrid({ count }: { count: number }) {
  const numbers = Array.from({ length: count }, (_, i) => i + 1);
  return (
    <div className="scroll-x mt-4">
      <table className="w-full min-w-[520px] border-collapse text-center text-[11px]">
        <caption className="mb-1 text-left text-[11px] font-semibold uppercase">
          For assessor's use only
        </caption>
        <tbody>
          <tr>
            <th className="border border-black/50 px-1 py-1 text-left font-semibold">
              Question number
            </th>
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
    </div>
  );
}
