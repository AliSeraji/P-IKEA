export const ADMIN_PATH = "/admin";
export const ADMIN_LABEL = "پنل مدیریت";
export const SHIPPING_ADMIN_PATH = "/admin/shipping";

/** The sections that exist. The others of the brief come with Phase 6. */
export const ADMIN_SECTIONS = [
  { href: SHIPPING_ADMIN_PATH, label: "روش‌ها و هزینه ارسال" },
] as const;
