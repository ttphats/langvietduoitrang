import { cleanup } from "@/lib/rooms";
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== "Bearer " + secret)
    return new Response(null, { status: 403 });
  await cleanup();
  return Response.json({ ok: true });
}
