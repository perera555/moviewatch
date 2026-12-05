import type { NextRequest } from "next/server";
import { search } from "@/services/catalog";

/** GET /api/search?q=… — titles with availability for the viewer's region. */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.slice(0, 100) ?? "";
  const results = await search(q);
  return Response.json({ query: q, results });
}
