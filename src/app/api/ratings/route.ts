import { readRatings } from "@/lib/ratingsDb";

export const dynamic = "force-dynamic";

/** Ratings saved in the database. */
export async function GET() {
  try {
    return Response.json(await readRatings());
  } catch (error) {
    console.error("Reading ratings failed", error);
    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }
}
