import type { Command, View } from "@/types/game";
import { cloud, config, root, type Presence } from "./firebase";

import { isSqlRoom } from "./roomCode";

async function connect() {
  const [
    { initializeApp, getApps },
    { getAuth, setPersistence, browserLocalPersistence, signInAnonymously },
  ] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
  const app = getApps()[0] ?? initializeApp(config);
  const auth = getAuth(app);
  await setPersistence(auth, browserLocalPersistence);
  await auth.authStateReady();
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  return { user, app };
}
let session: ReturnType<typeof connect> | undefined;
function account() {
  return (session ??= connect().catch(() => {
    session = undefined;
    throw new Error("Chưa đăng nhập được. Hãy kiểm tra mạng và chế độ đăng nhập ẩn danh trên Firebase.");
  }));
}
export function prepareRoom() {
  if (!cloud) return;
  // Let submit report errors and retry if the connection failed while typing.
  void account().catch(() => {});
  void import("firebase/database").catch(() => {});
}
async function token() {
  if (cloud) return (await account()).user.getIdToken();
  const key = "lang-viet.local";
  const secret =
    localStorage.getItem(key) ??
    Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) => n.toString(16).padStart(2, "0")).join(
      "",
    );
  localStorage.setItem(key, secret);
  return secret;
}
type Answer = { view: View | null; presence: Presence; now: number; since: number };
// Hand off one fresh, player-specific response across a client-side navigation.
// Reloads and direct links must still check membership with the server.
let entry: { answer: Answer; expires: number } | undefined;
export function prepareEntry(answer: Answer) {
  if (!answer.view) return;
  remember(answer.view);
  entry = { answer, expires: Date.now() + 5000 };
}
export function takeEntry(code: string) {
  const pending = entry;
  entry = undefined;
  // Supabase needs the server restore step to grant the Firebase Realtime claim.
  if (isSqlRoom(code)) return;
  if (pending && pending.expires > Date.now() && pending.answer.view?.code === code)
    return pending.answer;
}
export class RoomError extends Error {
  constructor(message: string, readonly code?: string) { super(message); }
}
let retryAt = 0;
function rateLimited() {
  const seconds = Math.ceil((retryAt - Date.now()) / 1000);
  return new RoomError(`Bạn vui lòng thử lại sau ${seconds} giây.`, "RATE_LIMITED");
}
export async function send(command: Command): Promise<Answer> {
  if (Date.now() < retryAt) throw rateLimited();
  const bearer = await token();
  const res = await fetch("/api/room", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + bearer },
    signal: AbortSignal.timeout(24000),
    body: JSON.stringify(command),
  }).catch(() => {
    throw new Error("Mất kết nối. Đang thử lại…");
  });
  if (res.status === 429) {
    const after = res.headers.get("Retry-After");
    const now = Date.now();
    const until = after && /^\d+$/.test(after) ? now + Number(after) * 1000 : Date.parse(after ?? "");
    retryAt = Math.max(retryAt, now + 1000, Number.isFinite(until) ? until : now + 5000);
    throw rateLimited();
  }
  if (res.status === 402)
    throw new RoomError("Làng tạm hết chỗ. Bạn vui lòng quay lại sau nhé.", "CAPACITY_FULL");
  const data = await res.json();
  if (!res.ok) throw new RoomError(data.error, data.code);
  return data;
}
export const last = "lang-viet.room";
export function remember(view: View) {
  localStorage.setItem(last, view.code);
  localStorage.setItem("lang-viet.name", view.players.find((p) => p.id === view.me)?.name ?? "");
}
export async function subscribe(
  v: View,
  receive: (v: View) => void,
  status: (p: Presence) => void,
  online: (yes: boolean, limited?: boolean) => void,
  removed: () => void,
) {
  if (isSqlRoom(v.code)) {
    const [{ user }, { createClient }] = await Promise.all([account(), import("@supabase/supabase-js")]);
    const jwt = await user.getIdTokenResult();
    if (jwt.claims.role !== "authenticated") await user.getIdToken(true);
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { accessToken: () => user.getIdToken() },
    );
    let stopped = false;
    const channel = client.channel("views-" + v.code)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "village_views" },
        ({ new: row }) => {
          if (stopped || row.player !== user.uid || row.code !== v.code) return;
          if (row.payload === null) removed();
          else receive(JSON.parse(row.payload));
        })
      .subscribe((state, error) => {
        const limited = /too_many_connections|too_many_joins|tenant_events/.test(error?.message ?? "");
        if (!stopped) online(state === "SUBSCRIBED", limited);
      });
    const refresh = setInterval(() => {
      void client.realtime.setAuth().catch(() => online(false));
    }, 300000);
    return () => {
      stopped = true;
      clearInterval(refresh);
      void client.removeChannel(channel).finally(() => client.realtime.disconnect());
    };
  }
  const [{ app, user }, { getDatabase, ref, push, onValue, onDisconnect, set, serverTimestamp }] = await Promise.all([
    account(),
    import("firebase/database"),
  ]);
  const db = getDatabase(app);
  const path = root + "/" + v.code + "/";
  let ended = false;
  let disconnect: (() => void) | undefined;
  const listeners = [
    onValue(
      ref(db, path + "views/" + user.uid),
      (snap) => {
        if (!snap.exists()) removed();
        else receive(JSON.parse(snap.val()));
      },
      () => online(false),
    ),
    onValue(
      ref(db, path + "presence"),
      (snap) => status(snap.val() ?? {}),
      () => online(false),
    ),
    onValue(ref(db, ".info/connected"), (snap) => {
      online(snap.val() === true);
      if (snap.val() === true) {
        const link = push(ref(db, path + "presence/" + user.uid));
        onDisconnect(link)
          .set(serverTimestamp())
          .then(() => {
            if (ended) return;
            disconnect = () => {
              void set(link, serverTimestamp()).catch(() => {});
            };
            return set(link, true);
          })
          .catch(() => online(false));
      }
    }),
  ];
  return () => {
    ended = true;
    disconnect?.();
    listeners.forEach((stop) => stop());
  };
}
