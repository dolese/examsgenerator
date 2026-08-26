import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CalendarDays, Loader2, Printer, Save } from "lucide-react";
import {
  LEVELS,
  classesFor,
  examTypesForClass,
  subjectsFor,
  type CurriculumId,
  type ExamTypeId,
  type LevelId,
  type StreamId,
  type TermId,
} from "@/data/curriculum";
import { availablePapers, formatDuration, generatePaper } from "@/lib/exam-generator";
import { PaperView } from "@/components/exam/paper-view";
import { savePaper } from "@/lib/papers.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const Route = createFileRoute("/series")({
  head: () => ({
    meta: [
      { title: "Set a whole exam series — ExamsTZ" },
      {
        name: "description",
        content:
          "Generate every subject's paper for one class at once — terminal, annual, mock or pre-NECTA — then print or save the lot.",
      },
    ],
  }),
  validateSearch: validateSeriesSearch,
  component: SeriesPage,
});

/**
 * A school does not set one paper, it sets a term's worth: every subject a
 * class sits, on the same exam type, in one sitting. This page is that unit of
 * work. It shares the URL-is-the-paper idea with `/generate`, so a whole series
 * is a single link a head of department can send round.
 */
export interface SeriesSearch {
  curriculum?: CurriculumId;
  level?: LevelId;
  stream?: StreamId;
  class?: string;
  exam?: ExamTypeId;
  term?: TermId;
  year?: number;
  seed?: number;
  school?: string;
  /**
   * Subject codes actually being set, tilde-joined. A class can sit
   * twenty-five subjects, and a JSON array of that many codes makes a URL
   * nobody can paste into a message; `011~012~013` stays readable.
   * Absent means every subject on offer, empty string means none.
   */
  subjects?: string;
}

const oneOf = <T extends string>(value: unknown, allowed: readonly T[]): T | undefined =>
  allowed.includes(value as T) ? (value as T) : undefined;

function validateSeriesSearch(search: Record<string, unknown>): SeriesSearch {
  const out: SeriesSearch = {};
  const num = (v: unknown) => (Number.isFinite(Number(v)) && v !== "" ? Number(v) : undefined);

  const curriculum = oneOf(search["curriculum"], ["revised", "old"] as const);
  if (curriculum) out.curriculum = curriculum;
  const level = oneOf(search["level"], ["primary", "olevel", "alevel"] as const);
  if (level) out.level = level;
  const stream = oneOf(search["stream"], ["general", "vocational"] as const);
  if (stream) out.stream = stream;
  if (typeof search["class"] === "string") out.class = search["class"];
  const exam = oneOf(search["exam"], [
    "test",
    "midterm",
    "terminal",
    "annual",
    "premock",
    "mock",
    "prenecta",
  ] as const);
  if (exam) out.exam = exam;
  if (search["term"] === 2 || search["term"] === "2") out.term = 2;
  const year = num(search["year"]);
  if (year) out.year = year;
  const seed = num(search["seed"]);
  if (seed) out.seed = seed;
  if (typeof search["school"] === "string" && search["school"]) out.school = search["school"];

  const subjects = search["subjects"];
  if (typeof subjects === "string") out.subjects = subjects;
  else if (Array.isArray(subjects)) {
    out.subjects = subjects.filter((s): s is string => typeof s === "string").join("~");
  }
  return out;
}

function SeriesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { user } = Route.useRouteContext();

  const set = (patch: { [K in keyof SeriesSearch]?: SeriesSearch[K] | undefined }) =>
    navigate({
      search: (prev) => {
        const next: SeriesSearch = { ...prev };
        for (const [key, value] of Object.entries(patch)) {
          if (value === undefined) delete next[key as keyof SeriesSearch];
          else (next as Record<string, unknown>)[key] = value;
        }
        return next;
      },
      replace: true,
    });

  const curriculum = search.curriculum ?? "revised";
  const level = search.level ?? "olevel";
  const stream = search.stream ?? "general";
  const classes = classesFor(level, curriculum);
  const className = classes.includes(search.class ?? "")
    ? search.class!
    : (classes[1] ?? classes[0]!);
  const types = examTypesForClass(level, className);
  const activeType = types.find((t) => t.id === search.exam) ?? types[0]!;
  const term = search.term ?? 1;
  const year = search.year ?? new Date().getFullYear();
  const seed = search.seed ?? 1;
  const schoolName = search.school ?? user?.schoolName ?? "";

  const [saving, setSaving] = useState(false);
  const [printing, setPrinting] = useState(false);

  /** Every subject this class could sit, whether or not it is being set. */
  const offered = useMemo(
    () =>
      subjectsFor(level, curriculum, level === "olevel" ? stream : undefined).filter(
        (s) => availablePapers(s.code, className, curriculum).length > 0,
      ),
    [level, curriculum, stream, className],
  );

  const searchSubjects = search.subjects;
  const chosen = useMemo(() => {
    const offeredCodes = offered.map((s) => s.code);
    if (searchSubjects === undefined) return offeredCodes;
    // Keep the offered order rather than the order they were ticked, so the
    // series reads the same however it was assembled.
    const picked = new Set(searchSubjects.split("~").filter(Boolean));
    return offeredCodes.filter((c) => picked.has(c));
  }, [searchSubjects, offered]);

  /**
   * One paper per subject *and per paper code*: Physics is examined as 1 and 2,
   * and a series that quietly dropped Paper 2 would be missing an exam.
   */
  const papers = useMemo(
    () =>
      chosen.flatMap((code) => {
        const subject = offered.find((s) => s.code === code);
        if (!subject) return [];
        return availablePapers(code, className, curriculum).flatMap((p) => {
          const generated = generatePaper({
            level,
            curriculum,
            className,
            subjectCode: code,
            paperCode: p.code,
            examType: activeType.id,
            schoolName,
            year,
            topics: [],
            term,
            seed,
          });
          return generated ? [{ subject, paper: generated }] : [];
        });
      }),
    [chosen, offered, className, curriculum, level, activeType.id, schoolName, year, term, seed],
  );

  const totals = useMemo(
    () => ({
      marks: papers.reduce((n, p) => n + p.paper.totalMarks, 0),
      minutes: papers.reduce((n, p) => n + p.paper.duration, 0),
      questions: papers.reduce(
        (n, p) => n + p.paper.sections.reduce((m, s) => m + s.questions.length, 0),
        0,
      ),
    }),
    [papers],
  );

  /**
   * Toggling reads the *previous search state* rather than the `chosen` of this
   * render. Ticking several subjects quickly would otherwise have every click
   * work from the same stale list and overwrite the ones before it — which it
   * did: nine ticks left one subject selected.
   */
  const toggleSubject = (code: string) => {
    const offeredCodes = offered.map((s) => s.code);
    navigate({
      search: (prev) => {
        const picked = new Set(
          prev.subjects === undefined ? offeredCodes : prev.subjects.split("~").filter(Boolean),
        );
        if (picked.has(code)) picked.delete(code);
        else picked.add(code);
        const next = offeredCodes.filter((c) => picked.has(c));
        // Ticking every subject is the default, so the key comes out of the URL
        // entirely rather than being set to undefined.
        const { subjects: _dropped, ...rest } = prev;
        return next.length === offeredCodes.length ? rest : { ...rest, subjects: next.join("~") };
      },
      replace: true,
    });
  };

  async function saveAll() {
    if (!papers.length) return;
    setSaving(true);
    try {
      // Saved one at a time rather than in a batch, so a single failure does not
      // lose the rest and the count reported is the count actually stored.
      let stored = 0;
      let firstError: string | undefined;
      for (const { subject, paper } of papers) {
        const result = await savePaper({
          data: {
            title: `${subject.name} — ${activeType.name} ${year}`,
            subjectName: subject.name,
            className,
            examName: activeType.name,
            paperCode: paper.paperCode,
            totalMarks: paper.totalMarks,
            config: {
              curriculum,
              level,
              stream,
              class: className,
              subject: subject.code,
              paper: paper.paperCode,
              exam: activeType.id,
              term,
              year,
              seed,
              ...(schoolName ? { school: schoolName } : {}),
            },
          },
        });
        if (result.id) stored += 1;
        else firstError ??= result.error;
      }
      if (stored === papers.length) {
        toast.success(`Saved ${stored} papers to your school library.`);
      } else if (stored) {
        toast.warning(`Saved ${stored} of ${papers.length}. ${firstError ?? ""}`.trim());
      } else {
        toast.error(firstError ?? "Could not save the series.");
      }
    } catch {
      toast.error("Could not reach the library right now.");
    } finally {
      setSaving(false);
    }
  }

  /**
   * Printing renders every paper at once, which is heavy enough to be worth
   * mounting only for the print itself rather than keeping in the page.
   */
  function printAll() {
    setPrinting(true);
    // Let the sheets paint before the print dialog freezes the page.
    setTimeout(() => {
      window.print();
      setPrinting(false);
    }, 400);
  }

  return (
    <div className="page-shell py-12 nav:py-16">
      <div className="no-print">
        <h1 className="text-3xl sm:text-4xl nav:text-5xl">Set a whole exam series</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Every subject a class sits, on one exam type, in one go. Untick the subjects your school
          does not offer, then print the lot or save it to the library.
        </p>

        {/* ------------------------------------------------------------ */}
        {/* What is being set                                            */}
        {/* ------------------------------------------------------------ */}
        <div className="mt-8 grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2 nav:grid-cols-4">
          <Field label="Curriculum">
            <Select
              value={curriculum}
              onChange={(v) =>
                set({ curriculum: v as CurriculumId, class: undefined, subjects: undefined })
              }
              options={[
                ["revised", "Revised (2023)"],
                ["old", "Old syllabi"],
              ]}
            />
          </Field>
          <Field label="Level">
            <Select
              value={level}
              onChange={(v) => set({ level: v as LevelId, class: undefined, subjects: undefined })}
              options={LEVELS.map((l) => [l.id, l.name] as [string, string])}
            />
          </Field>
          <Field label="Class">
            <Select
              value={className}
              onChange={(v) => set({ class: v, subjects: undefined })}
              options={classes.map((c) => [c, c] as [string, string])}
            />
          </Field>
          <Field label="Examination">
            <Select
              value={activeType.id}
              onChange={(v) => set({ exam: v as ExamTypeId })}
              options={types.map((t) => [t.id, t.name] as [string, string])}
            />
          </Field>
          {activeType.termScoped && (
            <Field label="Term">
              <Select
                value={String(term)}
                onChange={(v) => set({ term: v === "2" ? 2 : undefined })}
                options={[
                  ["1", "Term I"],
                  ["2", "Term II"],
                ]}
              />
            </Field>
          )}
          <Field label="School name">
            <Input
              value={schoolName}
              placeholder="e.g. Mwanza Secondary School"
              onChange={(e) => set({ school: e.target.value || undefined })}
            />
          </Field>
          <Field label="Year">
            <Input
              type="number"
              value={year}
              onChange={(e) => set({ year: Number(e.target.value) || undefined })}
            />
          </Field>
        </div>

        {/* ------------------------------------------------------------ */}
        {/* Subjects                                                     */}
        {/* ------------------------------------------------------------ */}
        <section className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl">
              Subjects{" "}
              <span className="text-muted-foreground">
                ({chosen.length} of {offered.length})
              </span>
            </h2>
            <div className="flex gap-2 text-sm">
              <button
                type="button"
                onClick={() => set({ subjects: undefined })}
                className="text-green underline-offset-2 hover:underline"
              >
                Select all
              </button>
              <span className="text-muted-foreground">·</span>
              <button
                type="button"
                onClick={() => set({ subjects: "" })}
                className="text-green underline-offset-2 hover:underline"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 nav:grid-cols-3">
            {offered.map((s) => (
              <label
                key={s.code}
                className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-card p-3 text-sm transition-colors hover:bg-secondary/50"
              >
                <input
                  type="checkbox"
                  checked={chosen.includes(s.code)}
                  onChange={() => toggleSubject(s.code)}
                  className="mt-0.5 size-4 shrink-0 accent-green"
                />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{s.name}</span>
                  <span className="text-xs text-muted-foreground">{s.code}</span>
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------------------ */}
        {/* The series                                                   */}
        {/* ------------------------------------------------------------ */}
        <section className="mt-10">
          <h2 className="text-xl">The series</h2>
          {papers.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Choose at least one subject.
            </p>
          ) : (
            <>
              <dl className="mt-4 grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-4">
                <Stat value={`${papers.length}`} label="Papers" />
                <Stat value={`${totals.questions}`} label="Questions" />
                <Stat value={`${totals.marks}`} label="Marks" />
                <Stat value={`${(totals.minutes / 60).toFixed(1)} h`} label="Exam time" />
              </dl>

              <div className="mt-4 overflow-x-auto rounded-2xl border border-border">
                <table className="w-full min-w-[620px] text-sm">
                  <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Subject</th>
                      <th className="px-4 py-3 font-semibold">Code</th>
                      <th className="px-4 py-3 font-semibold">Questions</th>
                      <th className="px-4 py-3 font-semibold">Marks</th>
                      <th className="px-4 py-3 font-semibold">Time</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {papers.map(({ subject, paper }) => (
                      <tr key={paper.paperCode} className="border-t border-border">
                        <td className="px-4 py-3 font-medium">{subject.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{paper.paperCode}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {paper.sections.reduce((n, s) => n + s.questions.length, 0)}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{paper.totalMarks}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {formatDuration(paper.duration)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            to="/generate"
                            search={{
                              curriculum,
                              level,
                              stream,
                              class: className,
                              subject: subject.code,
                              paper: paper.paperCode,
                              exam: activeType.id,
                              ...(activeType.termScoped && term === 2 ? { term: 2 as TermId } : {}),
                              year,
                              seed,
                              ...(schoolName ? { school: schoolName } : {}),
                            }}
                            className="whitespace-nowrap rounded-full border border-border px-3 py-1.5 text-xs transition-colors hover:bg-secondary"
                          >
                            Open
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Button onClick={printAll} disabled={printing}>
                  {printing ? (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  ) : (
                    <Printer className="mr-2 size-4" />
                  )}
                  Print all {papers.length} papers
                </Button>
                {user ? (
                  <Button variant="secondary" onClick={saveAll} disabled={saving}>
                    {saving ? (
                      <Loader2 className="mr-2 size-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 size-4" />
                    )}
                    Save all to library
                  </Button>
                ) : (
                  <Link
                    to="/sign-in"
                    search={{ next: "/series" }}
                    className="inline-flex items-center rounded-lg border border-border px-5 py-2.5 text-sm transition-colors hover:bg-secondary"
                  >
                    <Save className="mr-2 size-4" /> Sign in to save the series
                  </Link>
                )}
              </div>

              <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                <CalendarDays className="mt-0.5 size-3.5 shrink-0" />
                Printing lays every paper out one after another, each starting on a new sheet.
              </p>
            </>
          )}
        </section>
      </div>

      {/* Only mounted for the print itself: 30-odd papers is a lot to keep on
          the page while someone is still choosing subjects. */}
      {printing && (
        <div>
          {papers.map(({ paper }, i) => (
            <div key={paper.paperCode} className={i < papers.length - 1 ? "page-break" : ""}>
              <PaperView paper={paper} showAnswerSpace={false} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
    >
      {options.map(([v, label]) => (
        <option key={v} value={v}>
          {label}
        </option>
      ))}
    </select>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="font-display text-2xl leading-none">{value}</dt>
      <dd className="mt-1.5 text-xs uppercase tracking-wide text-muted-foreground">{label}</dd>
    </div>
  );
}
