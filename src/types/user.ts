export type UserRole = "customer" | "admin";

export type SessionUser = {
  id: string;
  phone: string;
  firstName: string | null;
  lastName: string | null;
  role: UserRole;
};
