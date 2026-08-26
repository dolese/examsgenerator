import { useEffect, useState } from "react";
import { Plus, RotateCcw, Trash2, X } from "lucide-react";
import type { GeneratedQuestion, QPart } from "@/lib/exam-generator";
import { withoutOption } from "@/lib/question-edits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Editing one question by hand.
 *
 * The generator sets the shape of a paper correctly but cannot know the
 * syllabus content behind a topic, so a teacher will always want to correct a
 * question or two before printing. Edits are written into the same per-slot
 * override map the AI writer uses, which means they are already saved with the
 * paper and already survive a reload.
 *
 * The editor works on a copy and commits on save, so cancelling really cancels.
 */
export function QuestionEditor({
  question,
  edited,
  onSave,
  onReset,
  onClose,
}: {
  question: GeneratedQuestion;
  /** True when this question already carries an override. */
  edited: boolean;
  onSave: (parts: QPart[]) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  // `number` is printed as "3.", which reads oddly in a label or a heading.
  const label = question.number.replace(/\.$/, "");
  const [parts, setParts] = useState<QPart[]>(() => structuredClone(question.parts));

  // Opening a different question while the panel is up must load that question.
  useEffect(() => {
    setParts(structuredClone(question.parts));
  }, [question]);

  const update = (i: number, patch: Partial<QPart>) =>
    setParts((prev) => prev.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  // Escape closes, as it does for every other dismissible thing on the page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center bg-navy-deep/40 sm:items-center">
      <div
        role="dialog"
        aria-label={`Edit question ${label}`}
        aria-modal="true"
        className="flex max-h-[90vh] w-full max-w-[720px] flex-col rounded-t-2xl bg-card shadow-lift sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border p-5">
          <div>
            <h2 className="text-lg font-semibold">Question {label}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {question.topic} · {question.marks} marks
              {edited && " · edited"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
          {parts.map((part, i) => (
            <PartEditor
              key={i}
              part={part}
              index={i}
              count={parts.length}
              onChange={(patch) => update(i, patch)}
            />
          ))}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-5">
          <Button
            type="button"
            variant="ghost"
            onClick={onReset}
            disabled={!edited}
            title={edited ? "Discard the edit and restore the generated question" : undefined}
          >
            <RotateCcw className="mr-2 size-4" /> Reset to generated
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={() => onSave(parts)}>
              Save question
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function PartEditor({
  part,
  index,
  count,
  onChange,
}: {
  part: QPart;
  index: number;
  count: number;
  onChange: (patch: Partial<QPart>) => void;
}) {
  const options = part.options ?? [];

  const setOption = (i: number, value: string) =>
    onChange({ options: options.map((o, j) => (j === i ? value : o)) });

  const removeOption = (i: number) => onChange(withoutOption(options, part.answerIndex ?? 0, i));

  return (
    <div className="space-y-3">
      {count > 1 && (
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Part {part.label ?? `(${"abcdefgh"[index]})`}
        </p>
      )}

      <label className="block">
        <span className="sr-only">Question text</span>
        <textarea
          value={part.text}
          onChange={(e) => onChange({ text: e.target.value })}
          rows={3}
          className="w-full resize-y rounded-xl border border-border bg-background p-3 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      {options.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Choices — select the correct one
          </legend>
          {options.map((option, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="radio"
                name={`answer-${index}`}
                checked={(part.answerIndex ?? 0) === i}
                onChange={() => onChange({ answerIndex: i })}
                aria-label={`Mark choice ${LETTERS[i]} as correct`}
                className="size-4 accent-green"
              />
              <span className="w-4 text-sm text-muted-foreground">{LETTERS[i]}</span>
              <Input
                value={option}
                onChange={(e) => setOption(i, e.target.value)}
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => removeOption(i)}
                disabled={options.length <= 2}
                aria-label={`Remove choice ${LETTERS[i]}`}
                className="p-2 text-muted-foreground transition-colors hover:text-destructive disabled:opacity-30"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          {options.length < 5 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange({ options: [...options, ""] })}
            >
              <Plus className="mr-1.5 size-3.5" /> Add a choice
            </Button>
          )}
        </fieldset>
      )}

      {part.markingGuide !== undefined && (
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Marking guide
          </span>
          <textarea
            value={part.markingGuide}
            onChange={(e) => onChange({ markingGuide: e.target.value })}
            rows={2}
            className="mt-1.5 w-full resize-y rounded-xl border border-border bg-background p-3 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      )}

      {part.listA && (
        <p className="rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground">
          Matching questions are edited as a whole: change the topic or reshuffle the paper to get a
          different set of items.
        </p>
      )}
    </div>
  );
}

const LETTERS = ["A", "B", "C", "D", "E"];
