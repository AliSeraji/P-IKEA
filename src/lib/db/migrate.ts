import "server-only";
import path from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { db } from "./client";

export async function runMigrations() {
  await migrate(db, {
    migrationsFolder: path.join(process.cwd(), "drizzle"),
  });
}
