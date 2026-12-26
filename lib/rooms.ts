import { createHash, randomInt, randomUUID } from "node:crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { after } from "next/server";
import { sqlRooms, Full, AdmissionUnavailable, type Room, type SqlRooms, type Update } from "./sqlRooms";
import { roomAlphabet, isSqlRoom } from "./roomCode";
import { change, GameError, view, type State } from "./gameLogic";
import { cloud, config, localOnly, lastOnline, root, ttl, type Presence } from "./firebase";
import type { Command } from "../types/game";

type CapacitySeat = { room: string; uid: string; expires: number; reservation?: boolean };
type CapacityState = {
  initialized: true;
  expires: number;
  seats: Record<string, CapacitySeat>;
};
const local = globalThis as typeof globalThis & {
  villageRooms?: Map<string, Room>;
  villageCapacity?: Map<string, CapacitySeat>;
  villageCapacityInitialized?: boolean;
};
const memory = (local.villageRooms ??= new Map<string, Room>());
const capacityMemory = (local.villageCapacity ??= new Map<string, CapacitySeat>());
const identities = new Map<string, { uid: string; expires: number }>();
const maxActivePlayers = 90;
const capacityPath = "/_capacity.json";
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
export class DatabaseBusy extends Error {
  constructor(readonly retryAfter: string) { super("Firebase 429"); }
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
  if (res.status === 402) {
    await res.body?.cancel();
    throw new Full("Làng tạm hết chỗ. Bạn vui lòng quay lại sau nhé.");
  }
  if (res.status === 429) {
    await res.body?.cancel();
    throw new DatabaseBusy(res.headers.get("Retry-After") ?? "5");
  }
  if (!res.ok && res.status !== 412) {
    const detail = (await res.text()).slice(0, 500);
    throw new Error(`Firebase ${res.status}${detail ? `: ${detail}` : ""}`);
  }
  return res;
}

function capacityKey(code: string, uid: string) {
  return code + ":" + uid;
}

async function seatsInRooms(now: number) {
  const res = await database(".json");
  const rooms = (await res.json()) as Record<string, Room> | null;
  const seats: Record<string, CapacitySeat> = {};
  for (const [code, room] of Object.entries(rooms ?? {})) {
    if (!/^[A-Z2-9]{4}$/.test(code) || !room?.data || room.expires <= now) continue;
    const state = JSON.parse(room.data) as State;
    for (const player of state.players)
      seats[capacityKey(code, player.id)] = { room: code, uid: player.id, expires: room.expires };
  }
  return seats;
}

async function capacityTransaction<T>(
  update: (seats: Record<string, CapacitySeat>, now: number) => { changed: boolean; value: T },
) {
  if (!cloud) {
    const now = Date.now();
    if (!local.villageCapacityInitialized) {
      for (const [code, room] of memory) {
        if (room.expires <= now) continue;
        const state = JSON.parse(room.data) as State;
        for (const player of state.players) {
          const key = capacityKey(code, player.id);
          if (!capacityMemory.has(key))
            capacityMemory.set(key, { room: code, uid: player.id, expires: room.expires });
        }
      }
      local.villageCapacityInitialized = true;
    }
    let seats = Object.fromEntries(capacityMemory);
    const active = Object.values(seats).some((seat) => seat.expires <= now);
    const changed = active;
    if (active) {
      const reservations = Object.fromEntries(
        Object.entries(seats).filter(([, seat]) => seat.expires > now),
      );
      seats = {};
      for (const [code, room] of memory) {
        if (room.expires <= now) continue;
        const state = JSON.parse(room.data) as State;
        for (const player of state.players)
          seats[capacityKey(code, player.id)] = {
            room: code,
            uid: player.id,
            expires: room.expires,
          };
      }
      Object.assign(seats, reservations);
    }
    const result = update(seats, now);
    if (changed || result.changed) {
      capacityMemory.clear();
      for (const [key, seat] of Object.entries(seats)) capacityMemory.set(key, seat);
    }
    return result.value;
  }

  for (let attempt = 0; attempt < 20; attempt++) {
    const res = await database(capacityPath, { headers: { "X-Firebase-ETag": "true" } });
    const tag = res.headers.get("etag");
    if (!tag) throw new Error("Firebase capacity ETag");
    const stored = (await res.json()) as CapacityState | null;
    const now = Date.now();
    const initialized = !!stored?.initialized && !!stored.seats;
    let seats = initialized ? { ...stored.seats } : await seatsInRooms(now);
    let changed = !initialized;
    const active = Object.values(seats).some((seat) => seat.expires <= now);
    if (active) {
      const reservations = Object.fromEntries(
        Object.entries(seats).filter(([, seat]) => seat.expires > now),
      );
      seats = await seatsInRooms(now);
      Object.assign(seats, reservations);
      changed = true;
    }
    const result = update(seats, now);
    if (!changed && !result.changed) return result.value;
    const next: CapacityState = { initialized: true, expires: Number.MAX_SAFE_INTEGER, seats };
    const saved = await database(capacityPath, {
      method: "PUT",
      headers: { "if-match": tag },
      body: JSON.stringify(next),
    });
    if (saved.status === 412) {
      await saved.body?.cancel();
      await new Promise((resolve) => setTimeout(resolve, randomInt(10, Math.min(800, 80 * 2 ** attempt))));
      continue;
    }
    return result.value;
  }
  throw new GameError("Hệ thống đang bận. Hãy thử lại.");
}

async function reserveSeat(code: string, uid: string, limit = maxActivePlayers) {
  const memberKey = capacityKey(code, uid);
  const reservation = await capacityTransaction((seats, now) => {
    if (seats[memberKey]) return { changed: false, value: undefined };
    if (Object.keys(seats).length >= limit)
      return { changed: false, value: null };
    const key = memberKey + ":r:" + randomUUID();
    seats[key] = { room: code, uid, expires: now + ttl, reservation: true };
    return { changed: true, value: key };
  });
  if (reservation === null)
    throw new Full(
      "Máy chủ của phòng đã đầy. Vui lòng quay lại sau.",
    );
  return reservation;
}

async function releaseReservation(key: string) {
  await capacityTransaction((seats) => {
    const changed = Object.hasOwn(seats, key);
    delete seats[key];
    return { changed, value: undefined };
  });
}

async function confirmSeat(code: string, uid: string, reservation: string) {
  const key = capacityKey(code, uid);
  await capacityTransaction((seats, now) => {
    // A leave, kick or room deletion may have released this seat in the meantime.
    if (!seats[reservation]) return { changed: false, value: undefined };
    for (const [reservationKey, seat] of Object.entries(seats)) {
      if (seat.room === code && seat.uid === uid && seat.reservation) {
        delete seats[reservationKey];
      }
    }
    seats[key] ??= { room: code, uid, expires: now + ttl };
    return { changed: true, value: undefined };
  });
}

async function releaseSeat(code: string, uid: string) {
  await capacityTransaction((seats) => {
    let changed = false;
    for (const [key, seat] of Object.entries(seats)) {
      if (seat.room === code && seat.uid === uid) {
        delete seats[key];
        changed = true;
      }
    }
    return { changed, value: undefined };
  });
}

async function releaseRoomSeats(code: string) {
  await capacityTransaction((seats) => {
    let changed = false;
    for (const [key, seat] of Object.entries(seats)) {
      if (seat.room === code) {
        delete seats[key];
        changed = true;
      }
    }
    return { changed, value: undefined };
  });
}

// Keep authoritative state and all per-player projections in the same conditional write.
// JSON strings preserve empty lists and prevent RTDB from converting numeric maps to arrays.
async function transact<T>(
  code: string,
  fn: Update<T>,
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
        await new Promise((resolve) => setTimeout(resolve, randomInt(10, Math.min(800, 80 * 2 ** i))));
        continue;
      }
    } else if (next) memory.set(code, next);
    else memory.delete(code);
    return answer;
  }
  throw new GameError("Phòng đang bận. Hãy thử lại.");
}
export async function cleanup(sql = sqlRooms()) {
  await Promise.all([cleanupFirebase(), sql?.cleanup()]);
}
async function cleanupFirebase() {
  const now = Date.now();
  if (!cloud) {
    for (const [code, r] of memory) {
      if (r.expires <= now) {
        memory.delete(code);
        await releaseRoomSeats(code);
      }
    }
    return;
  }
  const res = await database(".json?orderBy=%22expires%22&endAt=" + now + "&limitToFirst=200");
  const keys = Object.keys((await res.json()) ?? {});
  for (let i = 0; i < keys.length; i += 5)
    await Promise.all(
      keys
        .slice(i, i + 5)
        .map(async (code) => {
          const deleted = await transact(code, (r) => {
            const shouldDelete = !!r && r.expires <= now;
            return [shouldDelete ? null : undefined, shouldDelete];
          });
          if (deleted) await releaseRoomSeats(code);
        }),
    );
}
// Only choose a different store before a write starts. A timeout during commit
// is ambiguous and retrying elsewhere could create a second room.
async function createRoom(id: string, c: Command, sql?: SqlRooms, limit = maxActivePlayers) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = sql ? "I" + codeOf().slice(1) : codeOf();
    try {
      if (sql) return (await applyCommand(id, c, code, sql)).response;
      return await executeCommand(id, c, code, true, limit);
    } catch (error) {
      if (!(error instanceof CodeInUse)) throw error;
    }
  }
  throw new GameError("Chưa tạo được mã phòng. Hãy thử lại.");
}

async function enableRealtime(id: string) {
  const { getAuth } = await import("firebase-admin/auth");
  const auth = getAuth(admin());
  const { customClaims } = await auth.getUser(id);
  if (!customClaims?.role)
    await auth.setCustomUserClaims(id, { ...customClaims, role: "authenticated" });
}

export async function processCommand(token: string, c: Command, sql = sqlRooms()) {
  // On cold starts, obtain the server credential while verifying the player.
  // No database access takes place until identity() succeeds.
  const [id] = await Promise.all([
    identity(token),
    cloud && token ? admin().options.credential!.getAccessToken() : undefined,
  ]);
  if (c.op !== "create") {
    const code = typeof c.code === "string" ? c.code : "";
    if (!/^[A-Z2-9]{4}$/.test(code)) throw new GameError("Mã phòng gồm 4 ký tự.");
    if (!isSqlRoom(code)) return executeCommand(id, c, code, c.op === "join");
    if (!sql) throw new GameError("Phòng không tồn tại hoặc đã hết hạn.");
    const { response } = await applyCommand(id, c, code, sql);
    if (cloud && response.view && c.op === "restore")
      await enableRealtime(id).catch(() => console.warn("Realtime claim unavailable"));
    return response;
  }
  if (!cloud) await cleanupFirebase();
  if (!sql || process.env.SUPABASE_ROOMS !== "1") return createRoom(id, c);
  try {
    return await createRoom(id, c, undefined, 70);
  } catch (error) {
    if (!(error instanceof Full || error instanceof AdmissionUnavailable)) throw error;
  }
  try {
    return await createRoom(id, c, sql);
  } catch (error) {
    if (!(error instanceof Full || error instanceof AdmissionUnavailable)) throw error;
    return createRoom(id, c);
  }
}
async function executeCommand(id: string, c: Command, code: string, reserve: boolean, limit = maxActivePlayers) {
  const reservation = reserve ? await reserveSeat(code, id, limit).catch((error) => {
    if (limit < maxActivePlayers && !(error instanceof Full)) throw new AdmissionUnavailable();
    throw error;
  }) : undefined;
  let result: Awaited<ReturnType<typeof applyCommand>>;
  try {
    result = await applyCommand(id, c, code);
  } catch (error) {
    if (reservation) await releaseReservation(reservation);
    throw error;
  }
  if (result.deleted) await releaseRoomSeats(code);
  else {
    if (reservation) {
      // Reservations already count towards the limit. Only bookkeeping remains.
      const confirm = () => confirmSeat(code, id, reservation);
      if (cloud) after(confirm);
      else await confirm();
    }
    for (const uid of result.removed) await releaseSeat(code, uid);
  }
  return result.response;
}
function applyCommand(id: string, c: Command, code: string, sql?: SqlRooms) {
  const store: typeof transact = sql ? sql.transact.bind(sql) : transact;
  return store(code, (entry) => {
    const now = Date.now();
    const room = entry && entry.expires > now ? entry : undefined;
    if (room && c.op === "create") throw new CodeInUse();
    const current: State | null = room ? JSON.parse(room.data) : null;
    // A shared game URL may be opened before the visitor has a seat.
    // A failed restore must neither create membership nor reveal any room data.
    if (c.op === "restore" && !current?.players.some((p) => p.id === id)) {
      return [
        undefined,
        { response: { now, view: null, presence: {}, since: 0 }, removed: [], deleted: false },
      ];
    }
    if (!room && c.op !== "create") throw new GameError("Phòng không tồn tại hoặc đã hết hạn.");
    const presence: Presence = { ...room?.presence };
    if (!cloud || sql) presence[id] = { local: now };
    if (sql && (c.op === "sync" || c.op === "restore") && room && Object.hasOwn(room.views, id)) {
      return [
        { ...room, presence },
        {
          response: { now, view: JSON.parse(room.views[id]), presence, since: room.since },
          removed: [],
          deleted: false,
        },
      ];
    }
    if (c.op === "claim" && current && room) {
      const seen = lastOnline(presence[current.host]) || room.since;
      if (now - seen < 60000) throw new GameError("Chủ phòng vẫn đang kết nối.");
    }
    const s = change(current, id, c.op === "restore" ? { op: "sync" } : c);
    if (c.op === "transferHost" && now - lastOnline(presence[s.host]) > (sql ? 40000 : cloud ? 0 : 6500))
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
    const unchanged = (cloud || !!sql) && room?.data === updated.data;
    // Heartbeats must not extend the lifetime of an idle game.
    if (unchanged && room) updated.expires = room.expires;
    const removed = (current?.players ?? [])
      .filter((player) => !s.players.some((next) => next.id === player.id))
      .map((player) => player.id);
    return [
      unchanged && !sql ? undefined : s.players.length ? updated : null,
      {
        response: {
          now,
          view: mine ? JSON.parse(mine) : null,
          presence,
          since: updated.since,
        },
        removed,
        deleted: !s.players.length,
      },
    ];
  });
}
