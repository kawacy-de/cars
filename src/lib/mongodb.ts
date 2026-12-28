import { MongoClient, type Db } from "mongodb";

const DB_NAME = "cars";

// kept on globalThis so that hot reloads in dev reuse the same connections
const store = globalThis as typeof globalThis & { mongoClient?: MongoClient };

/** The site's database; the driver connects on the first query. */
export function getDb(): Db {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  store.mongoClient ??= new MongoClient(uri, { maxPoolSize: 5, maxIdleTimeMS: 30_000, serverSelectionTimeoutMS: 8_000 });
  return store.mongoClient.db(DB_NAME);
}
