import { MongoClient, type Db } from "mongodb";

/**
 * One source of truth: MONGODB_URI carries the whole connection string,
 * credentials included. Nothing else can inject a user or password, so a
 * stale secret in another variable can never silently override this one.
 * The value is trimmed because a pasted string can arrive with trailing
 * characters that the driver would read as part of the last option.
 */
const uri = process.env.MONGODB_URI?.trim();
const dbName = process.env.MONGODB_DB || "vitrine";

let cached: { client: MongoClient; db: Db } | null = null;

export async function getDb(): Promise<Db> {
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (!cached) {
    const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 });
    await client.connect();
    cached = { client, db: client.db(dbName) };
  }
  return cached.db;
}

export function hasDb(): boolean {
  return Boolean(uri);
}
