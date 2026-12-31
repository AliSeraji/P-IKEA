// Creates or changes the tables, and in demo mode adds sample shipping methods to an empty shop.
//
// Runs before every build, but only does something on Vercel with login on. There it must happen once
// per deployment: servers that start at the same moment would get in each other's way. If the
// database can't be reached the deployment stops here, and the site stays as it was.
// On this computer the server does it when it starts (src/instrumentation.ts).
import { readFileSync } from "node:fs";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";

const { env } = process;
const isDemo = env.DEMO_MODE === "true";

async function addSampleShipping(client) {
  const { rows } = await client.execute("select 1 from shipping_methods");
  if (rows.length > 0) return;
  const samples = JSON.parse(readFileSync("src/mocks/demo-shipping.json"));
  const now = Date.now();
  await client.batch(
    samples.map((method, index) => ({
      sql: `insert into shipping_methods
        (id, title, note, area, provinces, cities, price_type, price, free_from, is_active, created_at, updated_at)
        values (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?) on conflict do nothing`,
      args: [
        method.id,
        method.title,
        method.note,
        method.area,
        JSON.stringify(method.provinces),
        JSON.stringify(method.cities),
        method.priceType,
        method.price,
        method.freeFrom,
        now + index,
        now,
      ],
    })),
  );
}

async function prepareDatabase(url, authToken) {
  const client = createClient({ url, authToken });
  try {
    await migrate(drizzle(client), { migrationsFolder: "drizzle" });
    if (isDemo) await addSampleShipping(client);
  } finally {
    client.close();
  }
}

if (env.VERCEL && (isDemo || env.AUTH_ENABLED === "true")) {
  const url = env.DATABASE_URL || env.TURSO_DATABASE_URL;
  if (!url) {
    console.error(
      "Login is on, but there is no online database. In Vercel: Storage > Create Database > Turso, connect it to this project, and deploy again.",
    );
    process.exit(1);
  }
  await prepareDatabase(url, env.DATABASE_AUTH_TOKEN || env.TURSO_AUTH_TOKEN);
  console.log("The online database is ready.");
}
