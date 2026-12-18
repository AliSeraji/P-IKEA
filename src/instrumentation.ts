export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("@/lib/env");
    const { runMigrations } = await import("@/lib/db/migrate");
    await runMigrations();
  }
}
