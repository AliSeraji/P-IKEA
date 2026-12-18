import { getCurrentUser } from "@/lib/auth/dal";

export async function GET() {
  const user = await getCurrentUser();
  return Response.json(
    { user },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
