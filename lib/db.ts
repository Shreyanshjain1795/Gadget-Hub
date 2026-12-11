import mongoose from "mongoose";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

// In development Next.js reloads files often. Keeping the connection on
// globalThis stops it from opening a new one every time.
const globalCache = globalThis as unknown as { mongooseCache?: Cache };
const cache = (globalCache.mongooseCache ??= { conn: null, promise: null });

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");

  if (cache.conn) return cache.conn;
  cache.promise ??= mongoose.connect(uri);
  cache.conn = await cache.promise;
  return cache.conn;
}
