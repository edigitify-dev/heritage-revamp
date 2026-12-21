export async function POST(req: Request) {
  const url = process.env.FORM_WEBHOOK_URL ?? process.env.QUOTE_WEBHOOK_URL;
  if (!url) return new Response("FORM_WEBHOOK_URL is not set", { status: 503 });
  const body = await req.text();
  if (body.length > 20000) return new Response("Too large", { status: 413 });
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
  return new Response(null, { status: res.ok ? 200 : 502 });
}
