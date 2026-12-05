/**
 * POST /api/title-requests { titleId, title } — viewer asks for a title that
 * isn't licensed yet. TODO(phase 2): store a TitleRequest row and count demand.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { titleId?: string; title?: string } | null;
  if (!body?.titleId || !body.title) return Response.json({ error: "titleId and title required" }, { status: 400 });
  return Response.json({ status: "received", titleId: body.titleId.slice(0, 100) }, { status: 202 });
}
