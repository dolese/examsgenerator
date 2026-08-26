import { shuffle, type Rand } from "@/lib/rand";

/**
 * Stops one paper asking the same question twice — and, just as importantly,
 * stops it asking the same question with the numbers moved.
 *
 * Stems used to be drawn independently for every slot, which meant a ten-item
 * multiple-choice section built from five stems repeated itself by simple
 * arithmetic — and did, four and five times over on classes whose topic list is
 * short. A deck deals each stem once before any is dealt again.
 *
 * Text alone is not enough to tell questions apart. A Mathematics builder
 * re-rolls its figures on every draw, so "Solve 2x + 5 = 15" and
 * "Solve 3x + 7 = 24" are different sentences testing the identical thing in
 * the identical shape. Measured across eight reshuffles of one paper, 81% of
 * Basic Mathematics texts were distinct but only 35% of *structures* were. So
 * the deck records two things for every question: its exact text, and its
 * skeleton — the same text with the digits blanked. A question is fresh only if
 * both are.
 *
 * One deck lives for one paper. It is deliberately not seeded separately: it
 * draws from the paper's own `Rand`, so a given seed still reproduces a given
 * paper exactly.
 */
export class StemDeck {
  /** Remaining stems per pile, refilled from a fresh shuffle when spent. */
  private piles = new Map<string, string[]>();
  /** Every filled question text already used in this paper. */
  private used = new Set<string>();
  /** The same texts with their figures blanked, to catch renumbering. */
  private shapes = new Set<string>();

  /**
   * Deal a stem from `list`, preferring one that is new to the paper in both
   * wording and shape. Falls back to the first drawn if every option is already
   * used, which only happens when the list is genuinely exhausted.
   */
  deal(pile: string, list: string[], r: Rand, fill: (stem: string) => string): string {
    if (!list.length) return "";

    let fallback: string | undefined;
    // At most one full pass: beyond that the deck is repeating itself anyway.
    for (let tries = 0; tries < list.length; tries += 1) {
      const stem = this.draw(pile, list, r);
      const text = fill(stem);
      if (this.isFresh(text)) {
        this.reserve(text);
        return stem;
      }
      fallback ??= stem;
    }
    return fallback ?? list[0]!;
  }

  /** Records text produced outside `deal`, so later draws know to avoid it. */
  reserve(text: string): void {
    this.used.add(text);
    this.shapes.add(shapeOf(text));
  }

  /** True while neither this text nor its shape has been used in the paper. */
  isFresh(text: string): boolean {
    return !this.used.has(text) && !this.shapes.has(shapeOf(text));
  }

  private draw(pile: string, list: string[], r: Rand): string {
    let remaining = this.piles.get(pile);
    if (!remaining || !remaining.length) {
      remaining = shuffle(r, [...list]);
      this.piles.set(pile, remaining);
    }
    return remaining.pop() ?? list[0]!;
  }
}

/**
 * A question with its figures removed, so two questions that differ only by
 * their numbers collapse to one. Punctuation and spacing are normalised too:
 * a builder that writes "Tsh 12,000" one time and "Tsh 8,500" the next should
 * not read as two different questions.
 */
export function shapeOf(text: string): string {
  return text
    .toLowerCase()
    .replace(/\d[\d,.\s]*/g, "#")
    .replace(/\s+/g, " ")
    .trim();
}
