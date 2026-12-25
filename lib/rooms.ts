import { createHash, randomInt } from "node:crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { roomAlphabet } from "./roomCode";
import { change, GameError, view, type State } from "./gameLogic";
import { cloud, config, localOnly, lastOnline, root, ttl, type Presence } from "./firebase";
import type { Command } from "../types/game";

type Room = {
  data: string;
  views: Record<string, string>;
  expires: number;
  presence?: Presence;
  since: number;
};
const local = globalThis as typeof globalThis & { villageRooms?: Map<string, Room> };
const memory = (local.villageRooms ??= new Map<string, Room>());
const identities = new Map<string, { uid: string; expires: number }>();
const codeOf = () =>
  Array.from({ length: 4 }, () => roomAlphabet[randomInt(roomAlphabet.length)]).join("");
class CodeInUse extends GameError {}
const privateKey = () => {
  let key = process.env.FIREBASE_PRIVATE_KEY?.trim() ?? "";
  if (
    key.length >= 2 &&
    ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'")))
  ) {
    key = key.slice(1, -1);
  }
  return key
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r");
};
const admin = () =>
  getApps()[0] ??
  initializeApp({
    credential: cert({
      projectId: config.projectId,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: privateKey(),
    }),
  });

async function identity(token: string) {
  if (!cloud) {
    if (process.env.VERCEL || (!localOnly && process.env.NEXT_PUBLIC_FIREBASE_API_KEY))
      throw new GameError("Máy chủ chưa cấu hình đủ Firebase.");
    if (!/^[a-f0-9]{64}$/.test(token)) throw new GameError("Phiên đã hết hạn.");
    return createHash("sha256").update(token).digest("hex").slice(0, 24);
  }
  const key = createHash("sha256").update(token).digest("hex");
  const cached = identities.get(key);
  if (cached && cached.expires > Date.now()) {
    identities.delete(key);
    identities.set(key, cached);
    return cached.uid;
  }
  identities.delete(key);
  let response: Response;
  try {
    response = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
        encodeURIComponent(config.apiKey!),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
        signal: AbortSignal.timeout(9000),
      },
    );
  } catch {
    throw new GameError("Không xác thực được phiên. Hãy thử lại.");
  }
  if (!response.ok) throw new GameError("Không xác thực được phiên. Hãy tải lại trang.");
  const data = (await response.json()) as { users?: { localId?: string }[] };
  const uid = data.users?.[0]?.localId;
  if (!uid) throw new GameError("Không xác thực được phiên. Hãy tải lại trang.");
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) throw new GameError("Phiên không hợp lệ.");
  if (identities.size >= 512) {
    const now = Date.now();
    for (const [id, entry] of identities) if (entry.expires <= now) identities.delete(id);
    if (identities.size >= 512) {
      const oldest = identities.keys().next();
      if (!oldest.done) identities.delete(oldest.value);
    }
  }
  identities.set(key, { uid, expires: Date.now() + 60_000 });
  return uid;
}
async function database(path: string, init: RequestInit = {}) {
  const token = await admin().options.credential!.getAccessToken();
  const res = await fetch(config.databaseURL!.replace(/\/$/, "") + "/" + root + path, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
    headers: {
      Authorization: "Bearer " + token.access_token,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  if (!res.ok && res.status !== 412) {
    const detail = (await res.text()).slice(0, 500);
    throw new Error(`Firebase ${res.status}${detail ? `: ${detail}` : ""}`);
  }
  return res;
}

// Keep authoritative state and all per-player projections in the same conditional write.
// JSON strings preserve empty lists and prevent RTDB from converting numeric maps to arrays.
async function transact<T>(
  code: string,
  fn: (room: Room | undefined) => [Room | null | undefined, T],
): Promise<T> {
  const path = "/" + code + ".json";
  for (let i = 0; i < 20; i++) {
    const res = cloud ? await database(path, { headers: { "X-Firebase-ETag": "true" } }) : null;
    const [next, answer] = fn(res ? ((await res.json()) ?? undefined) : memory.get(code));
    if (next === undefined) return answer;
    if (res) {
      const tag = res.headers.get("etag");
      if (!tag) throw new Error("Firebase ETag");
      const saved = await database(path, {
        method: "PUT",
        headers: { "if-match": tag },
        body: JSON.stringify(next),
      });
      if (saved.status === 412) {
        await saved.body?.cancel();
        await new Promise((resolve) => setTimeout(resolve, randomInt(10, 80)));
        continue;
      }
    } else if (next) memory.set(code, next);
    else memory.delete(code);
    return answer;
  }
  throw new GameError("Phòng đang bận. Hãy thử lại.");
}
export async function cleanup() {
  const now = Date.now();
  if (!cloud) {
    for (const [code, r] of memory) if (r.expires <= now) memory.delete(code);
    return;
  }
  const res = await database(".json?orderBy=%22expires%22&endAt=" + now + "&limitToFirst=200");
  const keys = Object.keys((await res.json()) ?? {});
  for (let i = 0; i < keys.length; i += 5)
    await Promise.all(
      keys
        .slice(i, i + 5)
        .map((code) => transact(code, (r) => [r && r.expires <= now ? null : undefined, true])),
    );
}
export async function processCommand(token: string, c: Command) {
  const id = await identity(token);
  if (c.op !== "create") return applyCommand(id, c, c.code);
  if (!cloud) await cleanup();
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      return await applyCommand(id, c, codeOf());
    } catch (error) {
      if (!(error instanceof CodeInUse)) throw error;
    }
  }
  throw new GameError("Chưa tạo được mã phòng. Hãy thử lại.");
}
function applyCommand(id: string, c: Command, code?: string) {
  if (typeof code !== "string" || !/^[A-Z2-9]{4}$/.test(code))
    throw new GameError("Mã phòng gồm 4 ký tự.");
  return transact(code, (entry) => {
    const now = Date.now();
    const room = entry && entry.expires > now ? entry : undefined;
    if (room && c.op === "create") throw new CodeInUse();
    const current: State | null = room ? JSON.parse(room.data) : null;
    // A shared game URL may be opened before the visitor has a seat.
    // A failed restore must neither create membership nor reveal any room data.
    if (c.op === "restore" && !current?.players.some((p) => p.id === id)) {
      return [undefined, { now, view: null, presence: {}, since: 0 }];
    }
    if (!room && c.op !== "create") throw new GameError("Phòng không tồn tại hoặc đã hết hạn.");
    const presence: Presence = { ...room?.presence };
    if (!cloud) presence[id] = { local: now };
    if (c.op === "claim" && current && room) {
      const seen = lastOnline(presence[current.host]) || room.since;
      if (now - seen < 60000) throw new GameError("Chủ phòng vẫn đang kết nối.");
    }
    const s = change(current, id, c.op === "restore" ? { op: "sync" } : c);
    if (c.op === "transferHost" && now - lastOnline(presence[s.host]) > (cloud ? 0 : 6500))
      throw new GameError("Chỉ có thể chuyển quyền cho người đang kết nối.");
    const views: Record<string, string> = {};
    for (const p of s.players) views[p.id] = JSON.stringify(view(s, p.id, code));
    const mine = views[id];
    for (const key of Object.keys(presence)) if (!Object.hasOwn(views, key)) delete presence[key];
    const updated: Room = {
      data: JSON.stringify(s),
      views,
      presence,
      expires: now + ttl,
      since: room && current?.host === s.host ? room.since : now,
    };
    const unchanged = cloud && room?.data === updated.data;
    return [
      unchanged ? undefined : s.players.length ? updated : null,
      {
        now,
        view: mine ? JSON.parse(mine) : null,
        presence,
        since: updated.since,
      },
    ];
  });
}
