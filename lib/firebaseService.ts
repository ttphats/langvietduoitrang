import type { Command, View } from "@/types/game";
import { cloud, config, root, type Presence } from "./firebase";

async function connect() {
  const [
    { initializeApp, getApps },
    { getAuth, setPersistence, browserLocalPersistence, signInAnonymously },
    { getDatabase },
  ] = await Promise.all([import("firebase/app"), import("firebase/auth"), import("firebase/database")]);
  const app = getApps()[0] ?? initializeApp(config);
  const auth = getAuth(app);
  await setPersistence(auth, browserLocalPersistence);
  await auth.authStateReady();
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  return { user, db: getDatabase(app) };
}
let session: ReturnType<typeof connect> | undefined;
function account() {
  return (session ??= connect().catch(() => {
    session = undefined;
    throw new Error("Chưa đăng nhập được. Hãy kiểm tra mạng và chế độ đăng nhập ẩn danh trên Firebase.");
  }));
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
export class RoomError extends Error {}
export async function send(command: Command): Promise<Answer> {
  const bearer = await token();
  const res = await fetch("/api/room", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + bearer },
    signal: AbortSignal.timeout(24000),
    body: JSON.stringify(command),
  }).catch(() => {
    throw new Error("Mất kết nối. Đang thử lại…");
  });
  const data = await res.json();
  if (!res.ok) throw new RoomError(data.error);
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
  online: (yes: boolean) => void,
  removed: () => void,
) {
  const [{ db, user }, { ref, push, onValue, onDisconnect, set, serverTimestamp }] = await Promise.all([
    account(),
    import("firebase/database"),
  ]);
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
