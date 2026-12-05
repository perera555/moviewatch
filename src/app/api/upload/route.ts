import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdminRequest } from "@/lib/viewer";

/**
 * Issues short-lived Vercel Blob upload tokens so admins can upload film files
 * and posters straight from their browser (large files go directly to storage,
 * not through this server). Requires BLOB_READ_WRITE_TOKEN (Vercel → Storage → Blob).
 */
export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json(
      { error: "File uploads need Vercel Blob storage. Vercel → Storage → Create → Blob, connect it to this project, then redeploy." },
      { status: 503 },
    );
  }

  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        // Only signed-in admins may upload.
        if (!(await isAdminRequest())) throw new Error("Unauthorized");
        if (!/^(films|posters)\//.test(pathname)) throw new Error("Invalid upload path");
        return {
          allowedContentTypes: pathname.startsWith("films/")
            ? ["video/mp4", "video/webm", "video/quicktime", "video/x-matroska"]
            : ["image/jpeg", "image/png", "image/webp"],
          maximumSizeInBytes: pathname.startsWith("films/") ? 20 * 1024 ** 3 : 10 * 1024 ** 2,
          addRandomSuffix: true,
        };
      },
    });
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return Response.json({ error: message }, { status: message === "Unauthorized" ? 401 : 400 });
  }
}
