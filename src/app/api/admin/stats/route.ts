import { adminStats } from "@/lib/data/admin";

/** GET /api/admin/stats — protected by src/proxy.ts. */
export async function GET() {
  return Response.json(adminStats);
}
