export type Rand = () => number;

export function mulberry32(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random integer in [min, max] inclusive. */
export function ri(r: Rand, min: number, max: number): number {
  return min + Math.floor(r() * (max - min + 1));
}

export function pick<T>(r: Rand, list: readonly T[]): T {
  return list[Math.floor(r() * list.length)] ?? list[0]!;
}

export function shuffle<T>(r: Rand, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Format a number of shillings the way NECTA papers do. */
export function tsh(n: number): string {
  return `Tshs ${n.toLocaleString("en-US")}`;
}

export const TZ_NAMES = [
  "Asha",
  "Juma",
  "Neema",
  "Baraka",
  "Zawadi",
  "Mwajuma",
  "Hamisi",
  "Rehema",
  "Salum",
  "Upendo",
] as const;

export const TZ_PLACES = [
  "Mwanza",
  "Dodoma",
  "Tabora",
  "Mbeya",
  "Arusha",
  "Songea",
  "Kigoma",
  "Morogoro",
  "Tanga",
  "Iringa",
] as const;
