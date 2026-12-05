import type { NextRequest } from "next/server";
import { browse } from "@/services/catalog";

/** GET /api/series?genre=&language=&page= */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const results = await browse("series", {
    genre: sp.get("genre") ?? undefined,
    language: sp.get("language") ?? undefined,
    page: Number(sp.get("page")) || 1,
  });
  return Response.json({ results });
}
