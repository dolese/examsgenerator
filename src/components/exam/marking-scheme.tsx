import type { GeneratedPaper } from "@/lib/exam-generator";
import { formatDuration } from "@/lib/exam-generator";

const LETTERS = ["A", "B", "C", "D", "E"];

/**
 * The marking scheme that goes with a generated paper — what NECTA sends
 * markers alongside a mock. Objective and matching questions carry a definite
 * answer; written questions carry the allocation the marker awards against,
 * because they have no single correct response.
 */
export function MarkingScheme({ paper }: { paper: GeneratedPaper }) {
  const sw = paper.medium === "sw";

  return (
    <div className="paper-sheet mx-auto w-full max-w-[820px] rounded-sm px-5 py-8 text-[15px] leading-relaxed sm:px-8 sm:py-10 md:px-12">
      {/* The scheme mirrors the paper's header so the two can be matched at a
          glance, then names itself. */}
      <div className="text-center">
        <p className="text-sm font-bold uppercase tracking-widest">{paper.schoolName}</p>
        <p className="mt-3 text-base font-bold uppercase tracking-wide">{paper.examLine}</p>
        <p className="mt-3 text-base font-bold uppercase">
          {paper.paperCode} {paper.subjectLine}
        </p>
        <h2 className="mt-4 text-lg font-bold uppercase underline">
          {sw ? "Mwongozo wa Usahihishaji" : "Marking Scheme"}
        </h2>
      </div>

      {/* Unlike the paper, the scheme carries the total: a marker needs it in
          front of them. */}
      <div className="mt-4 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm font-semibold">
        <span>{paper.yearLabel}</span>
        <span>
          {sw ? "Jumla ya alama" : "Total marks"}: {paper.totalMarks}
        </span>
      </div>

      <hr className="my-5 border-black/40" />

      <p className="text-xs italic">
        {sw
          ? "Maswali ya kuchagua na ya kuoanisha yana jibu moja sahihi. Maswali ya maandishi yana mwongozo wa ugawaji wa alama, si jibu moja."
          : "Objective and matching questions have one correct answer. Written questions carry a mark allocation rather than a single answer — mark against the guidance, not against wording."}
      </p>

      {paper.sections.map((section, si) => (
        <section key={si} className="mt-7">
          {section.name && (
            <p className="font-bold underline">
              {section.name} ({section.marks} {sw ? "Alama" : "Marks"})
            </p>
          )}

          <ol className="mt-3 space-y-3">
            {section.questions.map((q, qi) => (
              <li key={qi} className="text-sm">
                <div className="flex gap-2">
                  <span className="min-w-8 font-semibold">{q.number}</span>
                  <div className="flex-1 space-y-1">
                    {/* A ten-item objective question carries ten topics; they
                        read better beside each item than as one long line. */}
                    <p className="text-xs uppercase tracking-wide opacity-70">
                      {itemTopics(q.topic).length > 1
                        ? `${q.marks} ${sw ? "alama" : "marks"}`
                        : `${q.topic} · ${q.marks} ${sw ? "alama" : "marks"}`}
                    </p>

                    {q.parts.map((part, pi) => {
                      // Multiple choice — name the letter that is correct.
                      if (part.options && part.answerIndex !== undefined) {
                        const letter = LETTERS[part.answerIndex] ?? "?";
                        const topics = itemTopics(q.topic);
                        const itemTopic = topics.length > 1 ? topics[pi] : undefined;
                        return (
                          <p key={pi}>
                            <span className="font-medium">{part.label ?? ""}</span>{" "}
                            <span className="font-bold">{letter}</span>
                            <span className="opacity-70"> — {part.options[part.answerIndex]}</span>
                            {itemTopic && (
                              <span className="text-xs opacity-50"> [{itemTopic}]</span>
                            )}
                          </p>
                        );
                      }

                      // Matching — one letter per List A cue.
                      if (part.answerKey && part.listA) {
                        return (
                          <div key={pi} className="mt-1">
                            <ol className="grid grid-cols-2 gap-x-6 gap-y-0.5 sm:grid-cols-3">
                              {part.answerKey.map((letter, ki) => (
                                <li key={ki}>
                                  <span className="opacity-70">({romanise(ki)})</span>{" "}
                                  <span className="font-bold">{letter}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        );
                      }

                      // Written — state what the marks are for.
                      if (part.markingGuide) {
                        return (
                          <p key={pi} className="opacity-80">
                            <span className="font-medium">{part.label ?? ""}</span>{" "}
                            {part.markingGuide}
                          </p>
                        );
                      }

                      return (
                        <p key={pi} className="opacity-60">
                          {part.label ?? ""} {sw ? "Sahihisha kwa hoja." : "Mark on points made."}
                        </p>
                      );
                    })}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <p className="mt-10 text-center text-xs font-semibold uppercase tracking-widest">
        {sw ? "Mwisho wa mwongozo" : "End of marking scheme"}
      </p>
    </div>
  );
}

/** A multi-item question stores one topic per item, joined with "; ". */
const itemTopics = (topic: string): string[] => topic.split("; ");

const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];
const romanise = (i: number) => ROMAN[i] ?? String(i + 1);
