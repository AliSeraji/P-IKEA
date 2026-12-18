import "server-only";
import { env } from "@/lib/env";
import { normalizeIranMobile } from "./phone";

const adminPhones = new Set(
  env.ADMIN_PHONE_NUMBERS.map((phone) => normalizeIranMobile(phone)).filter(
    (phone) => phone !== null,
  ),
);

export const isBootstrapAdmin = (phone: string) => adminPhones.has(phone);
