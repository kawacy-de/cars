export const BALLS = 40;
export const PICK = 6;
export const DREAMS = 5;
export const TICKET_PRICE = 2.5;
/** Ranks 1 and 2 are fixed annuities: 20 000 €/month for 30 years, 2 000 €/month for 5 years. */
export const FIXED_PRIZES: Record<number, number> = { 1: 20_000 * 12 * 30, 2: 2_000 * 12 * 5 };

/** payouts[r] = amount paid in France for rank r (3 to 6) on that draw. */
export type Draw = {
  date: string;
  balls: number[];
  dream: number;
  payouts: Record<number, number>;
  /** Rank 1 winners in France and in all of Europe. */
  jackpotWinners: { fr: number; eu: number };
};

/** Prize rank (1 to 6) of a grid on a draw, or null when it wins nothing. */
export function rankOf(balls: number[], dream: number, draw: Draw): number | null {
  const hits = balls.filter((b) => draw.balls.includes(b)).length;
  if (hits === PICK) return dream === draw.dream ? 1 : 2;
  return hits >= 2 ? PICK + 2 - hits : null; // 5 hits → rank 3 … 2 hits → rank 6
}

export function prizeOf(rank: number, draw: Draw): number {
  return FIXED_PRIZES[rank] ?? draw.payouts[rank] ?? 0;
}

function randomInt(max: number): number {
  return (crypto.getRandomValues(new Uint32Array(1))[0] % max) + 1;
}

/**
 * Reasons a grid looks like the ones many players pick (dates, sequences, one decade).
 * Such grids win as often as any other, but share ranks 3–6 with more winners.
 */
export function popularTraits(balls: number[]): string[] {
  const sorted = [...balls].sort((a, b) => a - b);
  const traits: string[] = [];
  if (sorted.filter((b) => b > 31).length < 2) traits.push("moins de 2 numéros au-dessus de 31 (dates)");
  if (sorted.some((b, i) => sorted[i + 2] === b + 2 && sorted[i + 1] === b + 1)) traits.push("3 numéros consécutifs");
  if (new Set(sorted.map((b) => Math.floor((b - 1) / 10))).size < 3) traits.push("concentrés sur moins de 3 dizaines");
  if (sorted.every((b) => b % 2 === 0) || sorted.every((b) => b % 2 === 1)) traits.push("tous pairs ou tous impairs");
  if (sorted.every((b) => b % 5 === 0 || b % 7 === 0)) traits.push("multiples de 5 ou 7");
  return traits;
}

/** A uniformly random grid among those without popular traits. */
export function generateGrid(): { balls: number[]; dream: number } {
  for (;;) {
    const set = new Set<number>();
    while (set.size < PICK) set.add(randomInt(BALLS));
    const balls = [...set].sort((a, b) => a - b);
    if (popularTraits(balls).length === 0) return { balls, dream: randomInt(DREAMS) };
  }
}
