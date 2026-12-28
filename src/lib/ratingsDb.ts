import { getDb } from "@/lib/mongodb";
import { CRITERIA, type CarRating, type CarRatings, type RatingChanges } from "@/types/rating";

/** One document per car, whose _id is the Notion block id. */
type RatingDoc = { _id: string; rating: CarRating };

const MAX_CHANGES = 1000;
const NOTION_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const collection = () => getDb().collection<RatingDoc>("ratings");

export async function readRatings(): Promise<CarRatings> {
  const docs = await collection().find().toArray();
  return Object.fromEntries(docs.map(({ _id, rating }) => [_id, rating]));
}

export async function writeRatings(changes: RatingChanges) {
  const operations = Object.entries(changes).map(([_id, rating]) =>
    rating
      ? { updateOne: { filter: { _id }, update: { $set: { rating } }, upsert: true } }
      : { deleteOne: { filter: { _id } } }
  );
  if (operations.length > 0) await collection().bulkWrite(operations);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function isRating(value: unknown): value is CarRating {
  if (!isRecord(value)) return false;
  const notes = Object.entries(value);
  return (
    notes.length > 0 &&
    notes.every(
      ([key, note]) =>
        CRITERIA.some((criterion) => criterion.key === key) && Number.isInteger(note) && Number(note) >= 0 && Number(note) <= 10
    )
  );
}

/** Checks what the browser sent before it reaches the database. */
export function isRatingChanges(value: unknown): value is RatingChanges {
  if (!isRecord(value)) return false;
  const entries = Object.entries(value);
  return (
    entries.length <= MAX_CHANGES &&
    entries.every(([id, rating]) => NOTION_ID.test(id) && (rating === null || isRating(rating)))
  );
}
