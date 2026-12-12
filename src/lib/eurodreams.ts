import fs from "node:fs";
import path from "node:path";

import { BALLS, DREAMS, PICK, type Draw } from "@/lib/eurodreamsRules";

export { BALLS, DREAMS, PICK };

const DATA_DIR = path.join(process.cwd(), "data-game");

export type NumberStat = { value: number; count: number; share: number; gap: number };

export type EuroDreamsStats = {
  draws: number;
  first: string;
  last: string;
  balls: NumberStat[];
  dreams: NumberStat[];
  pairs: { pair: [number, number]; count: number }[];
  odds: { rank: number; label: string; oneIn: number }[];
};

function choose(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** Every draw of the CSV files in data-game/, newest first. */
function readDraws(): Draw[] {
  const draws = new Map<string, Draw>();
  for (const file of fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".csv"))) {
    const [header, ...rows] = fs.readFileSync(path.join(DATA_DIR, file), "utf8").trim().split(/\r?\n/);
    const cols = header.split(";");
    const at = (name: string) => cols.indexOf(name);
    const ballCols = [1, 2, 3, 4, 5, 6].map((i) => at(`boule_${i}`));

    for (const row of rows) {
      const cells = row.split(";");
      const [d, m, y] = cells[at("date_de_tirage")].split("/");
      const date = `${y}-${m}-${d}`;
      draws.set(date, {
        date,
        balls: ballCols.map((c) => Number(cells[c])).sort((a, b) => a - b),
        dream: Number(cells[at("numero_dream")]),
        payouts: Object.fromEntries(
          [3, 4, 5, 6].map((r) => [r, Number(cells[at(`rapport_du_rang${r}_Euro_Dreams`)].replace(",", "."))])
        ),
        jackpotWinners: {
          fr: Number(cells[at("nombre_de_gagnant_au_rang1_Euro_Dreams_en_france")]),
          eu: Number(cells[at("nombre_de_gagnant_au_rang1_Euro_Dreams_en_europe")]),
        },
      });
    }
  }
  return [...draws.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export function getDraws(): Draw[] {
  return readDraws();
}

/** Draws where someone in Europe won rank 1, newest first. */
export function getJackpotDraws(): Draw[] {
  return readDraws().filter((d) => d.jackpotWinners.eu > 0);
}

export type BestGrid = { balls: number[]; won: number; wins: number };

let bestGridsCache: BestGrid[] | undefined;

function popcount(x: number): number {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

/**
 * The grids that would have earned the most at ranks 3–6 over every past draw.
 * Tries all 3.8 million grids (~5 s), so the result is cached.
 */
export function getBestGrids(count = 10): BestGrid[] {
  if (bestGridsCache) return bestGridsCache;

  // Numbers 1–20 go in `lo`, 21–40 in `hi`, so each mask fits a 32-bit integer.
  const bit = (n: number) => (n <= 20 ? [1 << (n - 1), 0] : [0, 1 << (n - 21)]);
  const draws = readDraws().map((d) => {
    const masks = d.balls.map(bit);
    return { lo: masks.reduce((m, [l]) => m | l, 0), hi: masks.reduce((m, [, h]) => m | h, 0), payouts: d.payouts };
  });

  const top: BestGrid[] = [];
  const grid: number[] = [];
  const visit = (start: number, lo: number, hi: number) => {
    if (grid.length === PICK) {
      let won = 0;
      let wins = 0;
      for (const d of draws) {
        const hits = popcount(lo & d.lo) + popcount(hi & d.hi);
        if (hits >= 2 && hits < PICK) {
          won += d.payouts[PICK + 2 - hits];
          wins++;
        }
      }
      if (top.length < count || won > top[top.length - 1].won) {
        top.push({ balls: [...grid], won, wins });
        top.sort((a, b) => b.won - a.won);
        top.length = Math.min(top.length, count);
      }
      return;
    }
    for (let n = start; n <= BALLS; n++) {
      const [l, h] = bit(n);
      grid.push(n);
      visit(n + 1, lo | l, hi | h);
      grid.pop();
    }
  };
  visit(1, 0, 0);

  return (bestGridsCache = top);
}

function numberStats(draws: Draw[], max: number, pick: (d: Draw) => number[]): NumberStat[] {
  return Array.from({ length: max }, (_, i) => {
    const value = i + 1;
    const gap = draws.findIndex((d) => pick(d).includes(value));
    const count = draws.filter((d) => pick(d).includes(value)).length;
    return { value, count, share: count / draws.length, gap: gap === -1 ? draws.length : gap };
  });
}

export function getEuroDreamsStats(): EuroDreamsStats {
  const draws = readDraws();

  const pairCounts = new Map<string, number>();
  for (const { balls } of draws)
    for (let i = 0; i < balls.length; i++)
      for (let j = i + 1; j < balls.length; j++) {
        const key = `${balls[i]}-${balls[j]}`;
        pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
      }

  const combos = choose(BALLS, PICK);
  const oneInHits = (k: number) => combos / (choose(PICK, k) * choose(BALLS - PICK, PICK - k));

  return {
    draws: draws.length,
    first: draws.at(-1)!.date,
    last: draws[0].date,
    balls: numberStats(draws, BALLS, (d) => d.balls),
    dreams: numberStats(draws, DREAMS, (d) => [d.dream]),
    pairs: [...pairCounts]
      .map(([key, count]) => ({ pair: key.split("-").map(Number) as [number, number], count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10),
    odds: [
      { rank: 1, label: "6 numéros + Dream", oneIn: combos * DREAMS },
      { rank: 2, label: "6 numéros", oneIn: (combos * DREAMS) / (DREAMS - 1) },
      ...[5, 4, 3, 2].map((k, i) => ({ rank: i + 3, label: `${k} numéros`, oneIn: oneInHits(k) })),
    ],
  };
}
