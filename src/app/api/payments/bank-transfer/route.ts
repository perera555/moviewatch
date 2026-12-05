/**
 * Bank transfer submission. Validates the form and receipt, then notifies the
 * finance team by email (Resend) so they can verify it in /admin/payments.
 * Env: RESEND_API_KEY, PAYMENTS_NOTIFY_EMAIL, EMAIL_FROM.
 * TODO(phase 8): also store a Payment row (method=BANK_TRANSFER, status=PENDING).
 */

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/heic", "application/pdf"];

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Invalid submission." }, { status: 400 });

  const fields = ["plan", "reference", "payerName", "email", "transferDate", "amount"] as const;
  const data = Object.fromEntries(fields.map((f) => [f, String(form.get(f) ?? "").trim().slice(0, 200)]));
  if (fields.some((f) => !data[f])) return Response.json({ error: "Please complete every field." }, { status: 400 });
  if (!/^CFX-[A-Z0-9]{6}$/.test(data.reference)) return Response.json({ error: "Invalid payment reference." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return Response.json({ error: "Enter a valid email." }, { status: 400 });

  const receipt = form.get("receipt");
  if (!(receipt instanceof File) || receipt.size === 0) return Response.json({ error: "Attach your receipt." }, { status: 400 });
  if (receipt.size > MAX_BYTES) return Response.json({ error: "Receipt must be 5 MB or smaller." }, { status: 400 });
  if (!TYPES.includes(receipt.type)) return Response.json({ error: "Receipt must be an image or PDF." }, { status: 400 });

  const { RESEND_API_KEY, PAYMENTS_NOTIFY_EMAIL, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !PAYMENTS_NOTIFY_EMAIL) {
    return Response.json(
      { error: "Bank transfer verification isn't set up yet. Please contact support." },
      { status: 503 },
    );
  }

  const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: EMAIL_FROM ?? "CINEFLIX <onboarding@resend.dev>",
      to: [PAYMENTS_NOTIFY_EMAIL],
      reply_to: data.email,
      subject: `Bank transfer to verify: ${data.reference} (${data.plan})`,
      html: `<h2>Bank transfer submitted</h2><ul>${fields
        .map((f) => `<li><b>${f}</b>: ${escape(data[f])}</li>`)
        .join("")}</ul><p>Verify against the bank statement, then activate the plan.</p>`,
      attachments: [
        { filename: receipt.name || "receipt", content: Buffer.from(await receipt.arrayBuffer()).toString("base64") },
      ],
    }),
  });
  if (!res.ok) return Response.json({ error: "Could not submit right now. Please try again." }, { status: 502 });

  return Response.json({ status: "pending_verification", reference: data.reference }, { status: 202 });
}
