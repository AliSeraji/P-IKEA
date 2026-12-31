import "server-only";
import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

const flag = optionalString
  .pipe(z.enum(["true", "false"]).default("false"))
  .transform((value) => value === "true");

const serverEnvSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    // Master switch for login/sign-up. Off means everyone is a guest and no database or SMS is needed.
    AUTH_ENABLED: flag,
    // For showing the shop before it opens: turns login on, and shows the login code on screen instead
    // of sending an SMS. Anyone can then log in with any number, so never with real customers.
    DEMO_MODE: flag,
    // Set by Vercel itself.
    VERCEL: optionalString,
    SMS_PROVIDER: z.enum(["console", "ippanel"]).default("console"),
    IPPANEL_API_KEY: optionalString,
    IPPANEL_SENDER_NUMBER: optionalString,
    IPPANEL_PATTERN_CODE: z.string().trim().min(1).default("efa0jtbqficph9i"),
    SESSION_SECRET: optionalString.pipe(z.string().min(32).optional()),
    ADMIN_PHONE_NUMBERS: optionalString.transform((value) =>
      value
        ? value
            .split(",")
            .map((phone) => phone.trim())
            .filter(Boolean)
        : [],
    ),
    DATABASE_URL: optionalString,
    DATABASE_AUTH_TOKEN: optionalString,
    // The names that Vercel's Turso integration fills in by itself.
    TURSO_DATABASE_URL: optionalString,
    TURSO_AUTH_TOKEN: optionalString,
    // "mock" moves no money. Add the real gateway's name here once it is chosen.
    PAYMENT_PROVIDER: optionalString.pipe(z.enum(["mock"]).default("mock")),
    TRANSLATOR_PROVIDER: optionalString,
    TRANSLATOR_API_KEY: optionalString,
  })
  .transform(({ TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, ...env }) => ({
    ...env,
    AUTH_ENABLED: env.AUTH_ENABLED || env.DEMO_MODE,
    DATABASE_URL:
      env.DATABASE_URL ?? TURSO_DATABASE_URL ?? "file:./data/dev.db",
    DATABASE_AUTH_TOKEN: env.DATABASE_AUTH_TOKEN ?? TURSO_AUTH_TOKEN,
  }))
  .superRefine((env, ctx) => {
    const problem = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (!env.AUTH_ENABLED) return;
    if (!env.SESSION_SECRET)
      problem("SESSION_SECRET", "SESSION_SECRET is required when login is on");
    if (env.VERCEL && env.DATABASE_URL.startsWith("file:"))
      problem(
        "DATABASE_URL",
        "login needs an online database on Vercel (add Turso under Storage)",
      );
    // Real SMS or real money mean real customers, and in demo mode anyone can log in as them.
    if (env.DEMO_MODE && env.SMS_PROVIDER !== "console")
      problem("DEMO_MODE", "turn DEMO_MODE off before sending real SMS");
    if (env.DEMO_MODE && env.PAYMENT_PROVIDER !== "mock")
      problem("DEMO_MODE", "turn DEMO_MODE off before taking real payments");
    if (env.SMS_PROVIDER !== "ippanel") return;
    for (const key of ["IPPANEL_API_KEY", "IPPANEL_SENDER_NUMBER"] as const) {
      if (!env[key])
        problem(key, `${key} is required when SMS_PROVIDER=ippanel`);
    }
  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;

function parseServerEnv(): ServerEnv {
  const result = serverEnvSchema.safeParse(process.env);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid server environment variables:\n${details}`);
  }
  return result.data;
}

export const env = parseServerEnv();
