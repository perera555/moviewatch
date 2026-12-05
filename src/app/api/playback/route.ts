import { getTitleById } from "@/services/catalog";
import { checkEntitlement, getViewer, issuePlaybackToken } from "@/services/playback";

/** POST /api/playback { titleId } — checks rights and entitlement, returns a short-lived token. */
export async function POST(request: Request) {
  const { titleId } = (await request.json().catch(() => ({}))) as { titleId?: string };
  if (!titleId) return Response.json({ error: "titleId required" }, { status: 400 });

  const title = await getTitleById(titleId);
  if (!title) return Response.json({ error: "Not found" }, { status: 404 });

  const result = checkEntitlement(title, await getViewer());
  if (!result.ok) return Response.json({ error: result.reason }, { status: 403 });

  const token = await issuePlaybackToken(title.id);
  return Response.json({ token, expiresIn: token ? 300 : null, preview: !token });
}
