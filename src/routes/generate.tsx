import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  CheckSquare,
  FileText,
  Loader2,
  Printer,
  RefreshCw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  LEVELS,
  classesFor,
  examTypesForClass,
  subjectsFor,
  topicsFor,
  type CurriculumId,
  type ExamTypeId,
  type LevelId,
  type StreamId,
  type TermId,
} from "@/data/curriculum";
import {
  availablePapers,
  generatePaper,
  type HeaderOverrides,
  type QPart,
} from "@/lib/exam-generator";
import { generateAiQuestions } from "@/lib/ai-questions.functions";
import { PaperView } from "@/components/exam/paper-view";
import { QuestionEditor } from "@/components/exam/question-editor";
import { HeaderEditor } from "@/components/exam/header-editor";
import { MarkingScheme } from "@/components/exam/marking-scheme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { getPaper, savePaper } from "@/lib/papers.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/generate")({
  head: () => ({
    meta: [
      { title: "Generate an Exam Paper — ExamsTZ" },
      {
        name: "description",
        content:
          "Build a NECTA-styled exam paper in seconds: choose curriculum, level, class, subject, exam type and topics, then print or save.",
      },
      { property: "og:title", content: "Generate an Exam Paper — ExamsTZ" },
      {
        property: "og:description",
        content:
          "Instant test, mid-term, terminal, annual, mock and pre-NECTA papers for Tanzanian schools.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: validatePaperSearch,
  loaderDeps: ({ search }) => ({ saved: search.saved }),
  // Opening a library paper restores the configuration and any AI-written
  // questions; both come from the server so the id alone reveals nothing.
  loader: ({ deps }) => (deps.saved ? getPaper({ data: { id: deps.saved } }) : null),
  component: GeneratePage,
});

/**
 * The whole paper lives in the URL. A generated paper is fully determined by
 * this config plus the seed, so the address bar is a shareable, bookmarkable,
 * reprintable reference to one exact paper — no storage needed.
 */
export interface PaperSearch {
  curriculum?: CurriculumId;
  level?: LevelId;
  stream?: StreamId;
  class?: string;
  subject?: string;
  paper?: string;
  exam?: ExamTypeId;
  term?: TermId;
  year?: number;
  seed?: number;
  topics?: string[];
  school?: string;
  answers?: boolean;
  view?: "paper" | "scheme";
  /** Opens a paper from the school library, which fills in everything else. */
  saved?: string;
}

const oneOf = <T extends string>(value: unknown, allowed: readonly T[]): T | undefined =>
  allowed.includes(value as T) ? (value as T) : undefined;

/**
 * Everything is optional, so a URL only carries what differs from the defaults
 * and `/generate` on its own stays clean. Defaults are resolved in the
 * component, not written into the address bar.
 */
function validatePaperSearch(search: Record<string, unknown>): PaperSearch {
  const topics = search["topics"];
  const num = (v: unknown) => (Number.isFinite(Number(v)) && v !== "" ? Number(v) : undefined);

  const out: PaperSearch = {};
  const curriculum = oneOf(search["curriculum"], ["revised", "old"] as const);
  if (curriculum) out.curriculum = curriculum;
  const level = oneOf(search["level"], ["primary", "olevel", "alevel"] as const);
  if (level) out.level = level;
  const stream = oneOf(search["stream"], ["general", "vocational"] as const);
  if (stream) out.stream = stream;
  if (typeof search["class"] === "string") out.class = search["class"];
  if (typeof search["subject"] === "string") out.subject = search["subject"];
  if (typeof search["paper"] === "string") out.paper = search["paper"];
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
  if (Array.isArray(topics)) {
    out.topics = topics.filter((t): t is string => typeof t === "string");
  } else if (typeof topics === "string" && topics) {
    out.topics = topics.split("~");
  }
  if (typeof search["school"] === "string" && search["school"]) out.school = search["school"];
  if (search["answers"] === true || search["answers"] === "true") out.answers = true;
  const view = oneOf(search["view"], ["paper", "scheme"] as const);
  if (view) out.view = view;
  if (typeof search["saved"] === "string" && search["saved"]) out.saved = search["saved"];
  return out;
}

/** Values that never need to appear in a shared link. */
const SEARCH_DEFAULTS: Record<string, unknown> = {
  curriculum: "revised",
  level: "olevel",
  stream: "general",
  exam: "mock",
  term: 1,
  seed: 1,
  topics: [],
  school: "",
  answers: false,
  view: "paper",
};

/**
 * Drop anything sitting at its default. Empty values have to go rather than be
 * written out: `topics=[]` would come back through the validator as a single
 * topic literally named "[]".
 */
function stripDefaults(search: PaperSearch): PaperSearch {
  const next: PaperSearch = { ...search };
  for (const [key, fallback] of Object.entries(SEARCH_DEFAULTS)) {
    const current = next[key as keyof PaperSearch];
    const isDefault = Array.isArray(current) ? current.length === 0 : current === fallback;
    if (isDefault || current === undefined) delete next[key as keyof PaperSearch];
  }
  return next;
}

function GeneratePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const savedPaper = Route.useLoaderData();
  const { user } = Route.useRouteContext();

  /**
   * Write one or more fields back to the URL. Explicit `undefined` clears a
   * field, which is how a stale paper code is dropped when the class changes.
   */
  const set = (patch: { [K in keyof PaperSearch]?: PaperSearch[K] | undefined }) =>
    navigate({
      search: (prev) => {
        const next: PaperSearch = { ...prev };
        for (const [key, value] of Object.entries(patch)) {
          if (value === undefined) delete next[key as keyof PaperSearch];
          else (next as Record<string, unknown>)[key] = value;
        }
        // Anything sitting at its default is noise in a shared link.
        return stripDefaults(next);
      },
      replace: true,
    });

  const curriculum = search.curriculum ?? "revised";
  const level = search.level ?? "olevel";
  const stream = search.stream ?? "general";
  const className = search.class ?? "Form II";
  const subjectCode = search.subject ?? "043";
  const paperCode = search.paper;
  const examType = search.exam ?? "mock";
  const term = search.term ?? 1;
  const year = search.year ?? new Date().getFullYear();
  const seed = search.seed ?? 1;
  // A fresh [] each render would re-run the generator on every render.
  const searchTopics = search.topics;
  const topics = useMemo(() => searchTopics ?? [], [searchTopics]);
  // Signed in, the paper header should already say the right school; the URL
  // only carries the name when it was typed over.
  const schoolName = search.school ?? user?.schoolName ?? "";
  const answerSpace = search.answers ?? false;
  const view = search.view ?? "paper";

  // Only genuinely transient state stays in React.
  const [aiParts, setAiParts] = useState<Record<string, QPart[]>>({});
  const [aiBusy, setAiBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  /** Slot key of the question open in the editor, if any. */
  const [editingKey, setEditingKey] = useState<string | null>(null);
  /**
   * Header and instruction wording the teacher has replaced. Unlike question
   * overrides these are not tied to a slot, so they survive a reshuffle or a
   * change of subject — the school and issuing body do not change with them.
   */
  const [header, setHeader] = useState<HeaderOverrides>({});
  const [editingHeader, setEditingHeader] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Opening a library paper writes its configuration into the URL and drops the
  // `saved` id, which leaves an ordinary shareable link and stops the loader
  // running again. The restore is guarded by id because the effect can run more
  // than once before that navigation settles, which showed up as the "Opened …"
  // toast appearing twice.
  const restored = useRef<string | null>(null);
  useEffect(() => {
    if (!savedPaper) {
      // An id that resolves to nothing means it belongs to another school, was
      // deleted, or nobody is signed in. Say so rather than silently showing
      // the default paper under a link that promised a saved one.
      if (search.saved) {
        set({ saved: undefined });
        toast.error("That paper is not in your library.");
      }
      return;
    }
    if (restored.current === savedPaper.id) return;
    restored.current = savedPaper.id;

    setAiParts((savedPaper.aiParts ?? {}) as Record<string, QPart[]>);
    setHeader(savedPaper.header ?? {});
    const { saved: _opened, ...config } = savedPaper.config as PaperSearch;
    navigate({ search: stripDefaults(config), replace: true });
    toast.success(`Opened “${savedPaper.title}”.`);
    // navigate is stable for the route; re-running on it would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedPaper]);

  const askAi = useServerFn(generateAiQuestions);

  const levelData = LEVELS.find((l) => l.id === level)!;
  const classes = classesFor(level, curriculum);
  const activeClass = classes.includes(className) ? className : classes[classes.length - 1]!;

  const allSubjects = subjectsFor(level, curriculum, level === "olevel" ? stream : undefined);
  const subjects = allSubjects.filter(
    (s) => availablePapers(s.code, activeClass, curriculum).length > 0,
  );
  const subject = subjects.find((s) => s.code === subjectCode) ?? subjects[0];

  const papers = subject ? availablePapers(subject.code, activeClass, curriculum) : [];
  const activePaper = papers.find((p) => p.code === paperCode) ?? papers[0];
  const classTopics = subject ? topicsFor(subject, activeClass, curriculum) : [];
  const types = examTypesForClass(level, activeClass);
  const activeType = types.find((t) => t.id === examType) ?? types[0]!;

  const paper = useMemo(
    () =>
      subject
        ? generatePaper({
            level,
            curriculum,
            className: activeClass,
            subjectCode: subject.code,
            paperCode: activePaper?.code,
            examType: activeType.id,
            schoolName,
            year,
            topics,
            term,
            seed,
            aiParts,
            header,
          })
        : null,
    [
      level,
      curriculum,
      activeClass,
      subject,
      activePaper?.code,
      activeType.id,
      schoolName,
      year,
      topics,
      term,
      seed,
      aiParts,
      header,
    ],
  );

  const editedKeys = useMemo(() => new Set(Object.keys(aiParts)), [aiParts]);
  const headerEdited = useMemo(() => Object.values(header).some((v) => v !== undefined), [header]);

  /**
   * Changing the class, subject or exam type rebuilds the paper, and the slot
   * keys an override is filed under stop meaning anything — a question 3 written
   * for Form II Mathematics is not question 3 of a Form III Chemistry paper. So
   * the overrides have to go; but hand-edited and AI-written questions are work,
   * so ask before discarding them rather than dropping them silently.
   *
   * Returns false when the change should not go ahead.
   */
  function clearOverrides(): boolean {
    if (!Object.keys(aiParts).length) return true;
    const ok = window.confirm(
      "This rebuilds the paper, so the questions you have edited or had written by AI will be discarded. Continue?",
    );
    if (ok) {
      setAiParts({});
      setEditingKey(null);
    }
    return ok;
  }

  /**
   * Hand-written instructions describe the paper they were written for — "this
   * paper consists of sections A, B and C with a total of eleven (11)
   * questions". Change the subject or exam type and that sentence can become a
   * lie printed on the front page, so the instruction override is dropped when
   * the structure it described no longer holds. The letterhead is not tied to
   * the paper's contents, so it stays.
   */
  const structure = paper ? `${paper.sections.length}:${paper.slotIndex.length}` : "";
  const writtenFor = useRef(structure);
  useEffect(() => {
    if (writtenFor.current === structure) return;
    const stale = writtenFor.current;
    writtenFor.current = structure;
    if (!header.instructions || !stale) return;
    setHeader((prev) => ({ ...prev, instructions: undefined }));
    toast.info("The paper changed shape, so its instructions went back to the generated ones.");
  }, [structure, header.instructions]);

  /** The question the editor is open on, resolved from its slot key. */
  const editing = useMemo(() => {
    if (!paper || !editingKey) return null;
    const [si, qi] = editingKey.split(":").map(Number);
    const question = paper.sections[si ?? -1]?.questions[qi ?? -1];
    return question ? { key: editingKey, question } : null;
  }, [paper, editingKey]);

  /** Writes one question's parts into the override map, or clears them. */
  function overrideQuestion(key: string, parts: QPart[] | null) {
    setAiParts((prev) => {
      const next = { ...prev };
      if (parts) next[key] = parts;
      else delete next[key];
      return next;
    });
  }

  /** First subject that actually has a paper for this class. */
  function firstSubject(l: LevelId, c: CurriculumId, st: StreamId, cls: string) {
    return subjectsFor(l, c, l === "olevel" ? st : undefined).filter(
      (s) => availablePapers(s.code, cls, c).length > 0,
    )[0];
  }

  function changeCurriculum(next: CurriculumId) {
    if (!clearOverrides()) return;
    // The vocational stream only exists under the revised curriculum.
    const nextStream: StreamId = next === "revised" ? stream : "general";
    const nextClasses = classesFor(level, next);
    const nextClass = nextClasses[nextClasses.length - 1]!;
    set({
      curriculum: next,
      stream: nextStream,
      class: nextClass,
      subject: firstSubject(level, next, nextStream, nextClass)?.code ?? subjectCode,
      paper: undefined,
      topics: [],
    });
  }

  function changeLevel(next: LevelId) {
    if (!clearOverrides()) return;
    const nextClasses = classesFor(next, curriculum);
    const nextClass = nextClasses[nextClasses.length - 1]!;
    set({
      level: next,
      class: nextClass,
      subject: firstSubject(next, curriculum, stream, nextClass)?.code ?? subjectCode,
      paper: undefined,
      topics: [],
    });
  }

  function changeStream(next: StreamId) {
    if (!clearOverrides()) return;
    set({
      stream: next,
      subject: firstSubject("olevel", curriculum, next, activeClass)?.code ?? subjectCode,
      paper: undefined,
      topics: [],
    });
  }

  function changeClass(next: string) {
    if (!clearOverrides()) return;
    set({ class: next, paper: undefined });
  }

  function toggleTopic(t: string) {
    if (!clearOverrides()) return;
    set({ topics: topics.includes(t) ? topics.filter((x) => x !== t) : [...topics, t] });
  }

  async function writeWithAi() {
    if (!paper || !subject) return;
    setAiBusy(true);
    try {
      const slots = paper.slotIndex.slice(0, 30);
      const result = await askAi({
        data: {
          subject: subject.name,
          level: levelData.name,
          className: activeClass,
          examName: activeType.name,
          paperName: `${paper.paperCode} ${paper.subjectLine}`,
          nationalExam: paper.nationalExam.toUpperCase(),
          curriculum,
          medium: paper.medium,
          slots: slots.map((s) => ({
            topic: s.topic,
            kind: s.kind,
            marks: s.marks,
            section: s.section,
            ...(s.items ? { items: s.items } : {}),
          })),
        },
      });
      if (result.error || !result.questions.length) {
        toast.error(result.error ?? "No questions were produced.");
        return;
      }
      const next: Record<string, QPart[]> = {};
      result.questions.forEach((q, i) => {
        const slot = slots[i];
        if (slot && q.parts.length) next[slot.key] = q.parts;
      });
      setAiParts(next);
      const reused = result.reused ?? 0;
      const written = Object.keys(next).length;
      toast.success(
        reused > 0
          ? `${written} questions ready — ${reused} reused from the bank, ${result.generated ?? 0} newly written`
          : `${written} questions rewritten by AI.`,
      );
    } catch {
      toast.error("The question writer is unavailable right now.");
    } finally {
      setAiBusy(false);
    }
  }

  /**
   * A saved paper is its configuration, not its rendered text — the generator
   * rebuilds the same questions from the same seed. AI-written parts are the
   * one thing that cannot be recomputed, so they are stored alongside.
   */
  async function handleSave() {
    if (!paper || !subject) return;
    setSaving(true);
    try {
      const config: PaperSearch = {
        curriculum,
        level,
        stream,
        class: activeClass,
        subject: subject.code,
        exam: activeType.id,
        term,
        year,
        seed,
        topics,
        ...(activePaper ? { paper: activePaper.code } : {}),
        ...(schoolName ? { school: schoolName } : {}),
        ...(answerSpace ? { answers: true } : {}),
      };
      const result = await savePaper({
        data: {
          title: `${subject.name} — ${activeType.name} ${year}`,
          subjectName: subject.name,
          className: activeClass,
          examName: activeType.name,
          paperCode: paper.paperCode,
          totalMarks: paper.totalMarks,
          config: { ...config },
          ...(Object.keys(aiParts).length ? { aiParts } : {}),
          ...(headerEdited ? { header } : {}),
        },
      });
      if (result.error || !result.id) {
        toast.error(result.error ?? "Could not save the paper.");
        return;
      }
      toast.success("Saved to your school library.");
    } catch {
      toast.error("Could not reach the library right now.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-shell max-w-[1320px] py-10 nav:py-14">
      <div className="no-print">
        <h1 className="text-3xl nav:text-4xl">Exam paper generator</h1>
        <p className="mt-2 text-muted-foreground">
          Papers follow the format NECTA publishes for the class — the same sections, question
          counts, mark weights and timing.
        </p>
      </div>

      {/* Below 900px the settings collapse so the paper itself is not buried
          under a screen and a half of controls. */}
      <button
        type="button"
        onClick={() => setSettingsOpen((v) => !v)}
        aria-expanded={settingsOpen}
        className="no-print mt-6 flex w-full items-center justify-between rounded-full border border-border bg-card px-5 py-3 text-sm font-medium shadow-soft nav:hidden"
      >
        {settingsOpen ? "Hide paper settings" : "Paper settings"}
        <SlidersHorizontal className="size-4 text-muted-foreground" />
      </button>

      <div className="mt-6 grid gap-8 nav:mt-8 nav:grid-cols-[360px_1fr]">
        <aside
          className={`no-print space-y-6 rounded-2xl border border-border bg-card p-5 shadow-soft nav:sticky nav:top-[84px] nav:block nav:self-start ${
            settingsOpen ? "block" : "hidden"
          }`}
        >
          <Field label="Curriculum">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
              {(["revised", "old"] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => changeCurriculum(c)}
                  className={`rounded-md px-2 py-2 text-xs font-medium transition-colors ${
                    curriculum === c
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {c === "revised" ? "Revised (2023)" : "Old syllabi"}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {curriculum === "revised"
                ? "TIE 2023 syllabi. Primary Standard I–VI and the Form II FTNA from 2026."
                : "Still examined at PSLE, CSEE and ACSEE."}
            </p>
          </Field>

          <Field label="Education level">
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-secondary p-1">
              {LEVELS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => changeLevel(l.id)}
                  className={`rounded-md px-2 py-2 text-xs font-medium transition-colors ${
                    level === l.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {l.id === "primary" ? "Primary" : l.id === "olevel" ? "O-Level" : "A-Level"}
                </button>
              ))}
            </div>
          </Field>

          {level === "olevel" && curriculum === "revised" && (
            <Field label="Stream">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
                {(["general", "vocational"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => changeStream(s)}
                    className={`rounded-md px-2 py-2 text-xs font-medium capitalize transition-colors ${
                      stream === s
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {s === "general" ? "General" : "Vocational"}
                  </button>
                ))}
              </div>
            </Field>
          )}

          <Field label="Class">
            <select
              value={activeClass}
              onChange={(e) => changeClass(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {classes.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="Subject">
            {subjects.length ? (
              <select
                value={subject?.code}
                onChange={(e) => {
                  if (!clearOverrides()) return;
                  set({ subject: e.target.value, paper: undefined, topics: [] });
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} — {s.name}
                    {s.compulsory ? " (compulsory)" : ""}
                  </option>
                ))}
              </select>
            ) : (
              <p className="rounded-md border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                No published format for this class under the selected curriculum.
              </p>
            )}
          </Field>

          {papers.length > 1 && (
            <Field label="Paper">
              <select
                value={activePaper?.code}
                onChange={(e) => {
                  if (!clearOverrides()) return;
                  set({ paper: e.target.value });
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {papers.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} {p.name}
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Examination type">
            <div className="grid gap-1.5">
              {types.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    if (!clearOverrides()) return;
                    set({ exam: t.id });
                  }}
                  className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                    activeType.id === t.id
                      ? "border-primary bg-primary/8 text-foreground"
                      : "border-border hover:bg-secondary"
                  }`}
                >
                  <span className="font-medium">{t.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {t.swahili} · {t.fullFormat ? "full national format" : "reduced paper"}
                  </span>
                </button>
              ))}
            </div>
          </Field>

          {activeType.termScoped && (
            <Field label="Term covered">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
                {([1, 2] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      if (!clearOverrides()) return;
                      set({ term: t });
                    }}
                    className={`rounded-md px-2 py-2 text-xs font-medium transition-colors ${
                      term === t
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Term {t === 1 ? "I" : "II"}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                A syllabus is taught in its published order, so Term I draws on the first half of
                the year's topics and Term II on the second.
              </p>
            </Field>
          )}

          <Field label="School name">
            <Input
              value={schoolName}
              placeholder="e.g. Mwanza Secondary School"
              onChange={(e) => set({ school: e.target.value })}
            />
          </Field>

          <Field label="Year">
            <Input
              type="number"
              value={year}
              onChange={(e) => set({ year: Number(e.target.value) || new Date().getFullYear() })}
            />
          </Field>

          {subject && (
            <Field
              label={`${activeClass} topics (${topics.length || "all"} of ${classTopics.length})`}
            >
              <div className="flex flex-wrap gap-1.5">
                {classTopics.map((t) => (
                  <button
                    key={t}
                    onClick={() => toggleTopic(t)}
                    className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                      topics.includes(t)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </Field>
          )}

          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <Label htmlFor="answer-space" className="text-sm">
              Include answer space
            </Label>
            <Switch
              id="answer-space"
              checked={answerSpace}
              onCheckedChange={(v) => set({ answers: v })}
            />
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => {
                  if (!clearOverrides()) return;
                  set({ seed: seed + 1 });
                }}
              >
                <RefreshCw className="mr-2 size-4" /> Reshuffle
              </Button>
              <Button variant="secondary" onClick={() => window.print()}>
                <Printer className="mr-2 size-4" /> Print
              </Button>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={writeWithAi}
              disabled={aiBusy || !paper}
            >
              {aiBusy ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 size-4" />
              )}
              {aiBusy ? "Writing fresh questions…" : "Write fresh questions with AI"}
            </Button>

            {/* Saving is the one thing that needs an account; everything else
                on this page works signed out. */}
            {user ? (
              <Button
                variant="outline"
                className="w-full"
                onClick={handleSave}
                disabled={saving || !paper}
              >
                {saving ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Save className="mr-2 size-4" />
                )}
                {saving ? "Saving…" : "Save to my papers"}
              </Button>
            ) : (
              <Link
                to="/sign-in"
                search={{ next: "/generate" }}
                className="inline-flex h-10 w-full items-center justify-center rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Save className="mr-2 size-4" /> Sign in to save papers
              </Link>
            )}
          </div>
        </aside>

        <div>
          {paper ? (
            <>
              <div className="no-print mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Wand2 className="size-4 text-primary" />
                <span>
                  {paper.sections.length} section{paper.sections.length > 1 ? "s" : ""} ·{" "}
                  {paper.sections.reduce((n, s) => n + s.questions.length, 0)} questions ·{" "}
                  {paper.totalMarks} marks · {activeType.name}
                </span>
                <span className="rounded-full bg-secondary px-2 py-0.5">{paper.formatNote}</span>
              </div>

              <div className="no-print mb-4 inline-grid grid-cols-2 gap-1 rounded-full bg-secondary p-1 text-sm">
                <button
                  onClick={() => set({ view: "paper" })}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 transition-colors ${
                    view === "paper"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <FileText className="size-4" /> Question paper
                </button>
                <button
                  onClick={() => set({ view: "scheme" })}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 transition-colors ${
                    view === "scheme"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <CheckSquare className="size-4" /> Marking scheme
                </button>
              </div>

              {view === "paper" ? (
                <PaperView
                  paper={paper}
                  showAnswerSpace={answerSpace}
                  onEdit={setEditingKey}
                  editedKeys={editedKeys}
                  onEditHeader={() => setEditingHeader(true)}
                  headerEdited={headerEdited}
                />
              ) : (
                <MarkingScheme paper={paper} />
              )}

              {editing && (
                <QuestionEditor
                  question={editing.question}
                  edited={editedKeys.has(editing.key)}
                  onSave={(parts) => {
                    overrideQuestion(editing.key, parts);
                    setEditingKey(null);
                    toast.success("Question updated.");
                  }}
                  onReset={() => {
                    overrideQuestion(editing.key, null);
                    setEditingKey(null);
                    toast.success("Question restored.");
                  }}
                  onClose={() => setEditingKey(null)}
                />
              )}

              {editingHeader && (
                <HeaderEditor
                  paper={paper}
                  overrides={header}
                  onSave={(next) => {
                    setHeader(next);
                    setEditingHeader(false);
                    toast.success("Header updated.");
                  }}
                  onReset={() => {
                    setHeader({});
                    setEditingHeader(false);
                    toast.success("Header restored.");
                  }}
                  onClose={() => setEditingHeader(false)}
                />
              )}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
              Pick a class and subject that NECTA publishes a format for.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}
