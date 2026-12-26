export class GameError extends Error {}
export class RoomFull extends GameError {}
export function check(ok: unknown, message = "Thao tác không hợp lệ hoặc đã hết lượt."): asserts ok {
  if (!ok) throw new GameError(message);
}
