import { PLANS } from "@/constants/plans";

/** GET /api/subscriptions — available plans. Start/cancel arrives with accounts (phase 8). */
export async function GET() {
  return Response.json({ plans: PLANS });
}
