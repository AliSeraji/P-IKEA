export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { env } = await import("@/lib/env");
    // On Vercel scripts/prepare-db.mjs has done this before the build.
    if (!env.AUTH_ENABLED || env.VERCEL) return;
    const { prepareDatabase } = await import("@/lib/db/client");
    await prepareDatabase();
  }
}
