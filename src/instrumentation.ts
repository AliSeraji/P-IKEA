export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { env } = await import("@/lib/env");
    if (!env.AUTH_ENABLED) return;
    const { runMigrations } = await import("@/lib/db/migrate");
    await runMigrations();
  }
}
