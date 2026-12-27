import { useSyncExternalStore } from "react";
import { CRITERIA, type CarRating, type CarRatings } from "@/types/rating";

const STORAGE_KEY = "car-ratings";
const EMPTY: CarRatings = {};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached = EMPTY;

function parse(raw: string | null): CarRatings {
  try {
    return (raw && (JSON.parse(raw) as CarRatings | null)) || EMPTY;
  } catch {
    return EMPTY;
  }
}

// useSyncExternalStore needs the same object as long as the storage is unchanged
function getRatings(): CarRatings {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parse(raw);
  }
  return cached;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // changes made in other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Ratings saved in this browser. */
export function useRatings(): CarRatings {
  return useSyncExternalStore(subscribe, getRatings, () => EMPTY);
}

/** Saves the rating of a car; an empty rating removes it. */
export function saveRating(carId: string, rating: CarRating) {
  const next = { ...getRatings(), [carId]: rating };
  if (Object.keys(rating).length === 0) delete next[carId];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

/** Average of all criteria, undefined until every one is rated. */
export function globalRating(rating: CarRating = {}): number | undefined {
  let sum = 0;
  for (const { key } of CRITERIA) {
    const value = rating[key];
    if (value === undefined) return undefined;
    sum += value;
  }
  return sum / CRITERIA.length;
}
