import "server-only";
import path from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { env } from "@/lib/env";
import demoShipping from "@/mocks/demo-shipping.json";
import type { ShippingMethod } from "@/types/order";
import type { Database } from "./client";
import { shippingMethods } from "./schema";

/** Made-up shipping methods for an empty shop, so that a purchase can be tried at once. */
async function addSampleShipping(db: Database) {
  if ((await db.$count(shippingMethods)) > 0) return;
  const now = Date.now();
  await db.insert(shippingMethods).values(
    demoShipping.map((method, index) => ({
      ...(method as Omit<ShippingMethod, "isActive">),
      isActive: true,
      createdAt: now + index,
      updatedAt: now,
    })),
  );
}

export async function migrateDatabase(db: Database) {
  await migrate(db, {
    migrationsFolder: path.join(process.cwd(), "drizzle"),
  });
  if (env.DEMO_MODE) await addSampleShipping(db);
}
