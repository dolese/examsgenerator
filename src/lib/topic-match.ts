/**
 * Matching a table-of-specifications row to a syllabus topic.
 *
 * NECTA's specification tables and its syllabus content lists are written by
 * different hands and do not agree on wording — the FTNA Music table says
 * "Rudiments of music" where the CSEE one says "Rudiment of music". A row that
 * fails to match binds no weight, and the paper silently stops following the
 * specification for that part of the syllabus, so the match has to tolerate
 * that much drift without inventing agreement that is not there.
 */

/**
 * Punctuation, case and simple plurals removed. A trailing "s" comes off words
 * of four letters or more, except after "ss", "is" or "us" — so "rudiments"
 * becomes "rudiment" while "process", "analysis", "photosynthesis" and
 * "nucleus" are left whole. Both sides get the same treatment, so a word this
 * misjudges still matches itself; the exceptions exist because science topics
 * are full of such words and mangling them reads badly in a debug dump.
 */
export function topicKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (isPlural(word) ? word.slice(0, -1) : word))
    .join("");
}

const isPlural = (word: string) =>
  word.length >= 4 && word.endsWith("s") && !/(ss|is|us)$/.test(word);

/**
 * True when a specification row and a syllabus topic name the same thing. The
 * containment test in both directions is what lets a broad row ("Friction,
 * Force and Pressure") pick up the narrower topics under it, and a narrow row
 * attach to the broader topic that covers it.
 */
export function topicsMatch(rowTopic: string, syllabusTopic: string): boolean {
  const row = topicKey(rowTopic);
  const topic = topicKey(syllabusTopic);
  if (!row || !topic) return false;
  return row.includes(topic) || topic.includes(row);
}
