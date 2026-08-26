import type { AiQuestionPart } from "@/lib/ai-questions.functions";

/**
 * Normalising what the question writer returns.
 *
 * The answers matter more than the question text: a wrong `answerIndex` does
 * not look wrong on the paper, it silently mismarks every candidate. So an
 * answer is kept only when it is checkable against the question it belongs to,
 * and dropped otherwise — the marking scheme then falls back to its generic
 * guidance, which is unhelpful but never wrong.
 */

/** Strip LaTeX delimiters and any mark tags the model wrote into the text. */
export function cleanText(text: string): string {
  return text
    .replace(/\\[()[\]]/g, "")
    .replace(/\$+/g, "")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\(?:left|right|displaystyle|,|;)/g, "")
    .replace(/\s*\(\s*\d+\s*marks?\s*\)/gi, "")
    .trim();
}

export function cleanList(list: unknown): string[] | undefined {
  return Array.isArray(list)
    ? list.filter((v): v is string => typeof v === "string" && v.trim().length > 0).map(cleanText)
    : undefined;
}

/**
 * An index is kept only if it points at an option that exists.
 *
 * The type check is not redundant: `Number(null)`, `Number([])` and
 * `Number("")` are all 0, so a missing answer would otherwise become a
 * confident "the answer is A" — the worst possible failure for a marking
 * scheme, because nothing about the paper looks wrong.
 */
export function validAnswerIndex(raw: unknown, options: string[] | undefined): number | undefined {
  if (!options?.length) return undefined;
  if (typeof raw !== "number" && typeof raw !== "string") return undefined;
  if (typeof raw === "string" && !/^\d+$/.test(raw.trim())) return undefined;
  const index = Number(raw);
  return Number.isInteger(index) && index >= 0 && index < options.length ? index : undefined;
}

/**
 * A matching key is kept only if there is one letter per List A cue and every
 * letter names a row that exists in List B.
 */
export function validAnswerKey(
  raw: unknown,
  listA: string[] | undefined,
  listB: string[] | undefined,
): string[] | undefined {
  if (!listA?.length || !listB?.length) return undefined;
  const letters = cleanList(raw)?.map((l) => (l.trim().toUpperCase()[0] ?? "") as string);
  if (!letters || letters.length !== listA.length) return undefined;
  const ok = letters.every((l) => /^[A-Z]$/.test(l) && l.charCodeAt(0) - 65 < listB.length);
  return ok ? letters : undefined;
}

/** Clean one part and keep only the answer information that checks out. */
export function sanitisePart(part: AiQuestionPart): AiQuestionPart {
  const options = cleanList(part.options);
  const listA = cleanList(part.listA);
  const listB = cleanList(part.listB);
  const answerIndex = validAnswerIndex(part.answerIndex, options);
  const answerKey = validAnswerKey(part.answerKey, listA, listB);
  const markingGuide =
    typeof part.markingGuide === "string" && part.markingGuide.trim()
      ? cleanText(part.markingGuide)
      : undefined;

  return {
    ...(part.label ? { label: part.label } : {}),
    text: cleanText(part.text),
    ...(options?.length ? { options } : {}),
    ...(listA?.length ? { listA } : {}),
    ...(listB?.length ? { listB } : {}),
    ...(answerIndex !== undefined ? { answerIndex } : {}),
    ...(answerKey ? { answerKey } : {}),
    ...(markingGuide ? { markingGuide } : {}),
  };
}

/** Clean a whole question, dropping parts with no usable text. */
export function sanitiseParts(parts: AiQuestionPart[] | undefined): AiQuestionPart[] {
  return (parts ?? [])
    .filter((part) => typeof part?.text === "string" && part.text.trim().length > 0)
    .map(sanitisePart);
}
