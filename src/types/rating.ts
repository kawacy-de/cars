export const CRITERIA = [
  { key: "design", label: "Design" },
  { key: "coupDeCoeur", label: "Coup de cœur" },
  { key: "emotion", label: "Émotion" },
  { key: "nostalgie", label: "Nostalgie" },
] as const;

export type Criterion = (typeof CRITERIA)[number]["key"];

/** Notes out of 10; a missing criterion has not been rated yet. */
export type CarRating = Partial<Record<Criterion, number>>;

/** Ratings by Notion block id. */
export type CarRatings = Record<string, CarRating>;

/** Ratings to write by Notion block id; null removes the rating. */
export type RatingChanges = Record<string, CarRating | null>;

export type SaveResult = "saved" | "locked" | "error";
