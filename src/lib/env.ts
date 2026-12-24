import "server-only";
import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

const serverEnvSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    // Master switch for login/sign-up. Off means everyone is a guest and no database or SMS is needed.
    AUTH_ENABLED: optionalString
      .pipe(z.enum(["true", "false"]).default("false"))
      .transform((value) => value === "true"),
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
    DATABASE_URL: z.string().trim().min(1).default("file:./data/dev.db"),
    TRANSLATOR_PROVIDER: optionalString,
    TRANSLATOR_API_KEY: optionalString,
  })
  .superRefine((env, ctx) => {
    if (!env.AUTH_ENABLED) return;
    if (!env.SESSION_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["SESSION_SECRET"],
        message: "SESSION_SECRET is required when AUTH_ENABLED=true",
      });
    }
    if (env.SMS_PROVIDER !== "ippanel") return;
    for (const key of ["IPPANEL_API_KEY", "IPPANEL_SENDER_NUMBER"] as const) {
      if (!env[key]) {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: `${key} is required when SMS_PROVIDER=ippanel`,
        });
      }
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
