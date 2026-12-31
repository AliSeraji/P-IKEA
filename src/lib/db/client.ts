import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { env } from "@/lib/env";
import { migrateDatabase } from "./migrate";
import * as schema from "./schema";

function ensureDirectory(url: string) {
  if (!url.startsWith("file:")) return;
  const file = url.slice("file:".length);
  if (file === ":memory:") return;
  mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
}

function createDatabaseClient(): Client {
  ensureDirectory(env.DATABASE_URL);
  return createClient({
    url: env.DATABASE_URL,
    authToken: env.DATABASE_AUTH_TOKEN,
  });
}

const globalForDb = globalThis as unknown as {
  libsqlClient?: Client;
  databaseReady?: Promise<void>;
};

// Reused across dev hot reloads so each edit doesn't open a new connection.
const client = globalForDb.libsqlClient ?? createDatabaseClient();
if (env.NODE_ENV !== "production") globalForDb.libsqlClient = client;

export const db = drizzle(client, { schema });
export type Database = typeof db;

/** Creates or changes the tables, once per server. */
export function prepareDatabase() {
  return (globalForDb.databaseReady ??= migrateDatabase(db));
}

// Login can be switched on in `.env.local` while the dev server runs, which is after
// instrumentation.ts had its turn.
if (env.NODE_ENV === "development") await prepareDatabase();
