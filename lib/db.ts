import { MongoClient, type Db } from "mongodb";

/**
 * The connection string can carry its credentials, or they can arrive as
 * separate environment variables. Keeping the password in its own variable
 * means the URI itself is not a secret and can be edited without handling it.
 */
function connectionUri(): string | undefined {
  const base = process.env.MONGODB_URI;
  if (!base) return undefined;
  const user = process.env.MONGODB_USER;
  const pass = process.env.MONGODB_PASS;
  if (!user || !pass) return base;
  if (!/^mongodb(\+srv)?:\/\/[^@/]*@/.test(base)) {
    return base.replace(/^(mongodb(\+srv)?:\/\/)/, `$1${encodeURIComponent(user)}:${encodeURIComponent(pass)}@`);
  }
  return base;
}

const uri = connectionUri();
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
