import { useSyncExternalStore } from "react";
import { CRITERIA, type CarRating, type CarRatings, type RatingChanges } from "@/types/rating";

const EMPTY: CarRatings = {};

/** Ratings kept in localStorage under one key, readable from React. */
function createStore(key: string) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cached = EMPTY;

  // useSyncExternalStore needs the same object as long as the storage is unchanged
  function get(): CarRatings {
    const raw = localStorage.getItem(key);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      try {
        cached = (raw && (JSON.parse(raw) as CarRatings | null)) || EMPTY;
      } catch {
        cached = EMPTY;
      }
    }
    return cached;
  }

  function set(ratings: CarRatings) {
    localStorage.setItem(key, JSON.stringify(ratings));
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener); // changes made in other tabs
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  }

  return { get, set, use: () => useSyncExternalStore(subscribe, get, () => EMPTY) };
}

/** What the page shows, unsaved changes included. */
const draft = createStore("car-ratings");
/** Last known content of the database: what differs from it is unsaved. */
const saved = createStore("car-ratings-saved");

const sameRating = (a: CarRating = {}, b: CarRating = {}) => CRITERIA.every(({ key }) => a[key] === b[key]);

function diff(from: CarRatings, to: CarRatings): RatingChanges {
  const ids = [...new Set([...Object.keys(from), ...Object.keys(to)])];
  return Object.fromEntries(ids.filter((id) => !sameRating(from[id], to[id])).map((id) => [id, to[id] ?? null]));
}

function apply(ratings: CarRatings, changes: RatingChanges): CarRatings {
  const next = { ...ratings };
  for (const [id, rating] of Object.entries(changes)) {
    if (rating) next[id] = rating;
    else delete next[id];
  }
  return next;
}

/** Current ratings and those not yet in the database. */
export function useRatings(): { ratings: CarRatings; changes: RatingChanges } {
  const ratings = draft.use();
  return { ratings, changes: diff(saved.use(), ratings) };
}

/** Rates a car in this browser; an empty rating removes it. */
export function rateCar(carId: string, rating: CarRating) {
  draft.set(apply(draft.get(), { [carId]: Object.keys(rating).length > 0 ? rating : null }));
}

/** Takes the database content, keeping the unsaved changes of this browser on top. */
export function mergeSaved(database: CarRatings) {
  const unsaved = diff(saved.get(), draft.get());
  saved.set(database);
  draft.set(apply(database, unsaved));
}

/** Records that the changes are now in the database. */
export function markSaved(changes: RatingChanges) {
  saved.set(apply(saved.get(), changes));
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
