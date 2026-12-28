"use server";

import { cookies } from "next/headers";
import { ACCESS_COOKIE, accessToken } from "@/lib/access";
import { isRatingChanges, writeRatings } from "@/lib/ratingsDb";
import type { RatingChanges, SaveResult } from "@/types/rating";

/** Writes the changed ratings; only for visitors who typed the access code. */
export async function saveRatings(changes: RatingChanges): Promise<SaveResult> {
  const token = await accessToken();
  if (!token || (await cookies()).get(ACCESS_COOKIE)?.value !== token) return "locked";
  if (!isRatingChanges(changes)) return "error";

  try {
    await writeRatings(changes);
    return "saved";
  } catch (error) {
    console.error("Saving ratings failed", error);
    return "error";
  }
}
