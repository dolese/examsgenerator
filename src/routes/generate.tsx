import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Printer, RefreshCw, Wand2 } from "lucide-react";
import {
  EXAM_TYPES,
  LEVELS,
  examTypesForLevel,
  subjectsForLevel,
  type ExamTypeId,
  type LevelId,
} from "@/data/curriculum";
import { generatePaper } from "@/lib/exam-generator";
import { PaperView } from "@/components/exam/paper-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/generate")({
  head: () => ({
    meta: [
      { title: "Generate an Exam Paper — ExamsTZ" },
      {
        name: "description",
        content:
          "Build a NECTA-styled exam paper in seconds: choose level, class, subject, exam type and topics, then print or save.",
      },
      { property: "og:title", content: "Generate an Exam Paper — ExamsTZ" },
      {
        property: "og:description",
        content: "Instant test, mid-term, terminal, annual, mock and pre-NECTA papers for Tanzanian schools.",
      },
    ],
  }),
  component: GeneratePage,
});

function GeneratePage() {
  const [level, setLevel] = useState<LevelId>("olevel");
  const [className, setClassName] = useState("Form IV");
  const [subjectCode, setSubjectCode] = useState("041");
  const [examType, setExamType] = useState<ExamTypeId>("mock");
  const [schoolName, setSchoolName] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [topics, setTopics] = useState<string[]>([]);
  const [seed, setSeed] = useState(1);
  const [answerSpace, setAnswerSpace] = useState(false);

  const levelData = LEVELS.find((l) => l.id === level)!;
  const subjects = subjectsForLevel(level);
  const subject = subjects.find((s) => s.code === subjectCode) ?? subjects[0]!;
  const types = examTypesForLevel(level);

  const paper = useMemo(
    () =>
      generatePaper({
        level,
        className,
        subjectCode: subject.code,
        examType,
        schoolName,
        year,
        topics,
        seed,
      }),
    [level, className, subject.code, examType, schoolName, year, topics, seed],
  );

  function changeLevel(next: LevelId) {
    const nextLevel = LEVELS.find((l) => l.id === next)!;
    setLevel(next);
    setClassName(nextLevel.classes[nextLevel.classes.length - 1]!);
    setSubjectCode(subjectsForLevel(next)[0]!.code);
    setTopics([]);
  }

  function toggleTopic(t: string) {
    setTopics((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="no-print">
        <h1 className="text-3xl font-bold">Exam paper generator</h1>
        <p className="mt-2 text-muted-foreground">
          Pick a level, class, subject and exam type. The paper is built on the matching NECTA
          section structure and scaled to the exam's purpose.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[360px_1fr]">
        <aside className="no-print space-y-6 rounded-xl border border-border bg-card p-5 shadow-soft lg:sticky lg:top-20 lg:self-start">
          <Field label="Education level">
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-secondary p-1">
              {LEVELS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => changeLevel(l.id)}
                  className={`rounded-md px-2 py-2 text-xs font-medium transition-colors ${
                    level === l.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {l.id === "primary" ? "Primary" : l.id === "olevel" ? "O-Level" : "A-Level"}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Class">
            <select
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {levelData.classes.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="Subject">
            <select
              value={subject.code}
              onChange={(e) => {
                setSubjectCode(e.target.value);
                setTopics([]);
              }}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {subjects.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Examination type">
            <div className="grid gap-1.5">
              {types.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setExamType(t.id)}
                  className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                    examType === t.id
                      ? "border-primary bg-primary/8 text-foreground"
                      : "border-border hover:bg-secondary"
                  }`}
                >
                  <span className="font-medium">{t.name}</span>
                  <span className="block text-xs text-muted-foreground">{t.swahili} · {t.when}</span>
                </button>
              ))}
            </div>
          </Field>

          <Field label="School name">
            <Input
              value={schoolName}
              placeholder="e.g. Mwanza Secondary School"
              onChange={(e) => setSchoolName(e.target.value)}
            />
          </Field>

          <Field label="Year">
            <Input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value) || new Date().getFullYear())}
            />
          </Field>

          <Field label={`Topics (${topics.length || "all"})`}>
            <div className="flex flex-wrap gap-1.5">
              {subject.topics.map((t) => (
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

          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <Label htmlFor="answer-space" className="text-sm">
              Include answer space
            </Label>
            <Switch id="answer-space" checked={answerSpace} onCheckedChange={setAnswerSpace} />
          </div>

          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => setSeed((s) => s + 1)}>
              <RefreshCw className="mr-2 size-4" /> Reshuffle
            </Button>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer className="mr-2 size-4" /> Print
            </Button>
          </div>
        </aside>

        <div>
          <div className="no-print mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Wand2 className="size-4 text-primary" />
            <span>
              {paper.sections.length} sections · {paper.totalMarks} marks ·{" "}
              {EXAM_TYPES.find((t) => t.id === examType)!.name}
            </span>
          </div>
          <PaperView paper={paper} showAnswerSpace={answerSpace} />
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