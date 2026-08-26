import { useMemo } from "react";
import { generatePaper } from "@/lib/exam-generator";

/**
 * A real generated paper, shown at a glance.
 *
 * This is not a mock-up: it calls the generator with a fixed seed and prints
 * what comes back, so the homepage cannot promise something the product does
 * not produce. If the generator regresses, the front page shows it.
 */
export function PaperPreview() {
  const paper = useMemo(
    () =>
      generatePaper({
        level: "olevel",
        curriculum: "revised",
        className: "Form IV",
        subjectCode: "031",
        paperCode: "031/1",
        examType: "mock",
        schoolName: "MWENGE SECONDARY SCHOOL",
        year: new Date().getFullYear(),
        topics: [],
        seed: 7,
      }),
    [],
  );

  if (!paper) return null;

  const items = paper.sections[0]?.questions[0]?.parts.slice(0, 2) ?? [];
  const written = paper.sections[1]?.questions.slice(0, 2) ?? [];

  return (
    <div
      aria-hidden
      className="paper-sheet select-none rounded-sm px-6 py-7 text-[11px] leading-relaxed sm:px-9 sm:py-10 sm:text-[13px]"
    >
      <header className="border-b border-neutral-300 pb-4 text-center">
        <p className="font-semibold tracking-wide">{paper.schoolName}</p>
        <p className="mt-2 font-semibold uppercase">{paper.examLine}</p>
        <p className="mt-2">
          {paper.paperCode} {paper.subjectLine.toUpperCase()}
        </p>
        <p className="mt-3 flex flex-wrap justify-between gap-x-5 gap-y-1 text-[0.9em] text-neutral-600">
          <span>{paper.timeLabel}</span>
          <span>{paper.yearLabel}</span>
        </p>
      </header>

      <p className="mt-5 text-[0.85em] font-semibold uppercase tracking-[0.14em] text-neutral-500">
        {paper.sections[0]?.name}
      </p>
      <p className="mt-1 text-[0.9em] italic text-neutral-600">{paper.sections[0]?.instruction}</p>

      <ol className="mt-3 space-y-3">
        {items.map((part, i) => (
          // On a phone the sheet sits above everything else on the page, so it
          // shows one item rather than pushing the rest of the page off-screen.
          <li key={i} className={`gap-2 ${i === 0 ? "flex" : "hidden nav:flex"}`}>
            <span className="shrink-0 text-neutral-500">({romanFor(i)})</span>
            <div className="min-w-0">
              <p>{part.text}</p>
              {/* One option per line: truncating them in the shop window would
                  suggest the printed paper truncates them too. */}
              {part.options && (
                <ol className="mt-1 space-y-0.5 text-neutral-700">
                  {part.options.map((option, j) => (
                    <li key={j}>
                      <span className="text-neutral-500">{LETTERS[j]}.</span> {option}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </li>
        ))}
      </ol>

      {written.length > 0 && (
        <div className="hidden nav:block">
          <p className="mt-6 text-[0.85em] font-semibold uppercase tracking-[0.14em] text-neutral-500">
            {paper.sections[1]?.name}
          </p>
          <ol className="mt-2 space-y-2">
            {written.map((q) => (
              <li key={q.number} className="flex gap-2">
                <span className="shrink-0 text-neutral-500">{q.number}</span>
                <p className="min-w-0">
                  {q.parts[0]?.text}{" "}
                  <span className="whitespace-nowrap text-neutral-500">({q.marks} marks)</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* The sheet runs off the bottom rather than stopping short, which is what
          makes it read as a page instead of a card. */}
      <div className="pointer-events-none -mx-6 -mb-7 mt-4 h-16 bg-gradient-to-b from-transparent to-white sm:-mx-9 sm:-mb-10" />
    </div>
  );
}

const LETTERS = ["A", "B", "C", "D", "E"];
const ROMAN = ["i", "ii", "iii", "iv", "v"];
const romanFor = (i: number) => ROMAN[i] ?? `${i + 1}`;
