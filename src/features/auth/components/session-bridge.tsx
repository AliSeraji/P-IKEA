import { getCurrentUser } from "@/lib/auth/dal";
import { SessionUserSync } from "./session-user-sync";

export async function SessionBridge() {
  const user = await getCurrentUser();
  return <SessionUserSync user={user} />;
}
