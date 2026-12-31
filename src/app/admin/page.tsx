import { redirect } from "next/navigation";
import { ADMIN_SECTIONS } from "@/features/admin/admin";

/** Until there is an overview (Phase 6). */
export default function AdminHomePage() {
  redirect(ADMIN_SECTIONS[0].href);
}
