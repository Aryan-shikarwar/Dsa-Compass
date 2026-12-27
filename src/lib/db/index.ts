import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { getDatabaseUrl } from "@/lib/env";
import * as schema from "./schema";

export type AppDatabase = NeonHttpDatabase<typeof schema>;

let cachedDb: AppDatabase | null = null;
let cachedUrl: string | null = null;

/**
 * Returns the lazy-initialized Drizzle ORM database instance backed by Neon Postgres,
 * or null if DATABASE_URL is not configured in the current environment.
 *
 * Never throws during module evaluation or Next.js build-time pre-rendering.
 */
export function getDb(): AppDatabase | null {
  const url = getDatabaseUrl();
  if (!url) {
    return null;
  }

  if (cachedDb && cachedUrl === url) {
    return cachedDb;
  }

  const sql = neon(url);
  cachedDb = drizzle(sql, { schema });
  cachedUrl = url;
  return cachedDb;
}

export * from "./schema";
export { schema };
