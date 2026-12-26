import { DatabaseBusy, processCommand } from "@/lib/rooms";
import { GameError, RoomFull } from "@/lib/gameError";
import { Full } from "@/lib/sqlRooms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const raw = await req.text();
    if (raw.length > 2048) throw new GameError("Yêu cầu quá dài.");
    const command = JSON.parse(raw);
    if (!command || typeof command.op !== "string") throw new GameError("Yêu cầu không hợp lệ.");
    const token = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
    const result = await processCommand(token, command);
    return Response.json(result, { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    if (e instanceof RoomFull)
      return Response.json({ code: "ROOM_FULL", error: e.message }, { status: 400 });
    if (e instanceof Full)
      return Response.json({
        code: "CAPACITY_FULL",
        error: "Làng đã hết chỗ trống. Bạn vui lòng quay lại sau nhé.",
      }, { status: 400 });
    if (e instanceof DatabaseBusy)
      return Response.json({ error: "Máy chủ đang bận." }, { status: 429, headers: { "Retry-After": e.retryAfter } });
    if (e instanceof GameError) return Response.json({ error: e.message }, { status: 400 });
    console.error("Lỗi máy chủ phòng:", e instanceof Error ? `${e.name}: ${e.message}` : String(e));
    return Response.json(
      { error: "Không kết nối được máy chủ phòng. Hãy kiểm tra cấu hình hoặc thử lại." },
      { status: 503 },
    );
  }
}
