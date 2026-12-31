import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const SECRET = "a-secret-that-is-only-for-these-tests";

const load = async (values: Record<string, string>) => {
  for (const [key, value] of Object.entries(values)) vi.stubEnv(key, value);
  return (await import("./env")).env;
};

beforeEach(() => {
  vi.resetModules();
  // Whatever this computer has set must not matter.
  for (const key of [
    "AUTH_ENABLED",
    "DEMO_MODE",
    "SESSION_SECRET",
    "SMS_PROVIDER",
    "DATABASE_URL",
    "TURSO_DATABASE_URL",
    "VERCEL",
  ])
    vi.stubEnv(key, undefined);
});
afterEach(() => vi.unstubAllEnvs());

describe("server settings", () => {
  it("needs nothing while login is off, also on Vercel", async () => {
    expect(await load({ VERCEL: "1" })).toMatchObject({
      AUTH_ENABLED: false,
      DEMO_MODE: false,
      DATABASE_URL: "file:./data/dev.db",
    });
  });

  it("turns login on in demo mode, with the database that Vercel adds", async () => {
    expect(
      await load({
        VERCEL: "1",
        DEMO_MODE: "true",
        SESSION_SECRET: SECRET,
        TURSO_DATABASE_URL: "libsql://demo.example",
        TURSO_AUTH_TOKEN: "token",
      }),
    ).toMatchObject({
      AUTH_ENABLED: true,
      DATABASE_URL: "libsql://demo.example",
      DATABASE_AUTH_TOKEN: "token",
    });
  });

  it("says what is missing for login", async () => {
    await expect(load({ AUTH_ENABLED: "true" })).rejects.toThrow(
      "SESSION_SECRET",
    );
    vi.resetModules();
    await expect(
      load({ AUTH_ENABLED: "true", SESSION_SECRET: SECRET, VERCEL: "1" }),
    ).rejects.toThrow("online database");
  });

  it("refuses a demo that sends real SMS", async () => {
    await expect(
      load({
        DEMO_MODE: "true",
        SESSION_SECRET: SECRET,
        SMS_PROVIDER: "ippanel",
        IPPANEL_API_KEY: "key",
        IPPANEL_SENDER_NUMBER: "+985000",
      }),
    ).rejects.toThrow("DEMO_MODE off");
  });
});
