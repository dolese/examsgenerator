/**
 * Edits to a generated question that are easy to get subtly wrong, kept out of
 * the component so they can be tested directly.
 */

/**
 * Remove one choice from a multiple-choice question, carrying the correct
 * answer with it.
 *
 * Deleting a choice above the correct one shifts every later choice down, so
 * leaving `answerIndex` alone would silently mark a different option correct —
 * a mistake nobody would notice until the papers were marked. Deleting the
 * correct choice itself has no right answer to keep, so the first choice
 * becomes correct and the teacher is looking at that row anyway.
 */
export function withoutOption(
  options: string[],
  answerIndex: number,
  remove: number,
): { options: string[]; answerIndex: number } {
  const next = options.filter((_, j) => j !== remove);
  const moved = remove === answerIndex ? 0 : remove < answerIndex ? answerIndex - 1 : answerIndex;
  return { options: next, answerIndex: Math.min(Math.max(moved, 0), Math.max(0, next.length - 1)) };
}
