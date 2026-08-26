import { useEffect, useState } from "react";
import { GripVertical, Plus, RotateCcw, Trash2, X } from "lucide-react";
import type { GeneratedPaper, HeaderOverrides } from "@/lib/exam-generator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Editing everything above the first question.
 *
 * The generator words the header from the class, subject and exam type, which
 * is right for a school's own paper. But a real Tanzanian mock is as often
 * issued by a council, a zone or a school syndicate, printing that body above
 * the school name and its own wording underneath — see docs/paper-headers.md.
 * Rather than guess at every arrangement, the whole header and the instruction
 * list are simply editable.
 *
 * Fields left untouched keep tracking the generator: change the class and the
 * examination line follows, unless it has been typed over.
 */
export function HeaderEditor({
  paper,
  overrides,
  onSave,
  onReset,
  onClose,
}: {
  paper: GeneratedPaper;
  overrides: HeaderOverrides;
  onSave: (next: HeaderOverrides) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<HeaderOverrides>(() => structuredClone(overrides));

  useEffect(() => {
    setDraft(structuredClone(overrides));
  }, [overrides]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const edited = Object.values(overrides).some((v) => v !== undefined);

  /**
   * An empty box means "go back to what the generator produced", so clearing a
   * field is how you undo one line without resetting the whole header.
   */
  const set = (key: keyof HeaderOverrides, value: string) =>
    setDraft((prev) => ({ ...prev, [key]: value.trim() === "" ? undefined : value }));

  const authority = draft.authority ?? paper.authority;
  const instructions = draft.instructions ?? paper.instructions;

  const setAuthority = (lines: string[]) =>
    setDraft((prev) => ({ ...prev, authority: lines.length ? lines : [] }));
  const setInstructions = (lines: string[]) =>
    setDraft((prev) => ({ ...prev, instructions: lines }));

  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center bg-navy-deep/40 sm:items-center">
      <div
        role="dialog"
        aria-label="Edit the header and instructions"
        aria-modal="true"
        className="flex max-h-[92vh] w-full max-w-[760px] flex-col rounded-t-2xl bg-card shadow-lift sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border p-5">
          <div>
            <h2 className="text-lg font-semibold">Header and instructions</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Leave a box empty to keep what the generator writes.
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

        <div className="min-h-0 flex-1 space-y-7 overflow-y-auto p-5">
          <section className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold">Issuing body</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Printed above the school name. A regional mock carries the council or syndicate
                here; a school's own paper leaves it empty.
              </p>
            </div>
            <LineList
              lines={authority}
              onChange={setAuthority}
              addLabel="Add a line"
              placeholder="e.g. MBEYA CITY COUNCIL ACADEMIC COMMITTEE"
              max={5}
            />
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold">Header</h3>
            <Field label="School name" hint={paper.schoolName}>
              <Input
                value={draft.schoolName ?? ""}
                onChange={(e) => set("schoolName", e.target.value)}
                placeholder={paper.schoolName}
              />
            </Field>
            <Field label="Examination" hint={paper.examLine}>
              <Input
                value={draft.examLine ?? ""}
                onChange={(e) => set("examLine", e.target.value)}
                placeholder={paper.examLine}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <Field label="Code" hint={paper.paperCode}>
                <Input
                  value={draft.paperCode ?? ""}
                  onChange={(e) => set("paperCode", e.target.value)}
                  placeholder={paper.paperCode}
                />
              </Field>
              <Field label="Subject" hint={paper.subjectLine}>
                <Input
                  value={draft.subjectLine ?? ""}
                  onChange={(e) => set("subjectLine", e.target.value)}
                  placeholder={paper.subjectLine}
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Time" hint={paper.timeLabel}>
                <Input
                  value={draft.timeLabel ?? ""}
                  onChange={(e) => set("timeLabel", e.target.value)}
                  placeholder={paper.timeLabel}
                />
              </Field>
              <Field label="Date or year" hint={paper.yearLabel}>
                <Input
                  value={draft.yearLabel ?? ""}
                  onChange={(e) => set("yearLabel", e.target.value)}
                  placeholder={paper.yearLabel}
                />
              </Field>
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold">Instructions</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Numbered on the paper in this order.
              </p>
            </div>
            <LineList
              lines={instructions}
              onChange={setInstructions}
              addLabel="Add an instruction"
              placeholder="e.g. NECTA mathematical tables may be used."
              max={12}
              numbered
              reorderable
            />
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-5">
          <Button
            type="button"
            variant="ghost"
            onClick={onReset}
            disabled={!edited}
            title={edited ? "Restore everything the generator writes" : undefined}
          >
            <RotateCcw className="mr-2 size-4" /> Reset to generated
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={() => onSave(draft)}>
              Save header
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {children}
      {hint && (
        <span className="block truncate text-[11px] text-muted-foreground">now: {hint}</span>
      )}
    </label>
  );
}

/** A list of printed lines: edit, add, remove and — for instructions — reorder. */
function LineList({
  lines,
  onChange,
  addLabel,
  placeholder,
  max,
  numbered,
  reorderable,
}: {
  lines: string[];
  onChange: (lines: string[]) => void;
  addLabel: string;
  placeholder: string;
  max: number;
  numbered?: boolean;
  reorderable?: boolean;
}) {
  const move = (from: number, to: number) => {
    if (to < 0 || to >= lines.length) return;
    const next = [...lines];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved!);
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {lines.map((line, i) => (
        <div key={i} className="flex items-start gap-2">
          {numbered && (
            <span className="w-5 pt-2.5 text-right text-xs text-muted-foreground">{i + 1}.</span>
          )}
          <textarea
            value={line}
            rows={numbered ? 2 : 1}
            onChange={(e) => onChange(lines.map((l, j) => (j === i ? e.target.value : l)))}
            className="flex-1 resize-y rounded-xl border border-border bg-background p-2.5 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {reorderable && (
            <div className="flex flex-col pt-1">
              <button
                type="button"
                onClick={() => move(i, i - 1)}
                disabled={i === 0}
                aria-label={`Move instruction ${i + 1} up`}
                className="px-1 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => move(i, i + 1)}
                disabled={i === lines.length - 1}
                aria-label={`Move instruction ${i + 1} down`}
                className="px-1 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
              >
                ▼
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => onChange(lines.filter((_, j) => j !== i))}
            aria-label={`Remove line ${i + 1}`}
            className="p-2 text-muted-foreground transition-colors hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}

      {lines.length < max && (
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange([...lines, ""])}>
          <Plus className="mr-1.5 size-3.5" /> {addLabel}
        </Button>
      )}
      {lines.length === 0 && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <GripVertical className="size-3.5" /> {placeholder}
        </p>
      )}
    </div>
  );
}
