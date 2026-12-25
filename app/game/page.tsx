"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, LogOut, MoonStar } from "lucide-react";
import type { Command, Role, View } from "@/types/game";
import { cloud, lastOnline, type Presence } from "@/lib/firebase";
import { last, remember, RoomError, send, subscribe, takeEntry } from "@/lib/firebaseService";
import { phases } from "@/lib/roles";
import HostControls from "@/components/game/HostControls";
import Lobby from "@/components/game/Lobby";
import { Deal } from "@/components/game/Deal";
import Night from "@/components/game/NightPhase";
import { useSceneImages, VillageSky } from "@/components/game/VillageSky";
import Day from "@/components/game/DiscussionPhase";
import Vote from "@/components/game/VotingPhase";
import Reveal from "@/components/game/RevealPhase";
import Modal from "@/components/ui/Modal";
import { Handbook } from "@/components/game/RoleCard";

function Room({ code }: { code: string }) {
  const router = useRouter();
  const [v, setView] = useState<View | null>(null);
  useSceneImages(v?.phase);
  const [presence, setPresence] = useState<Presence>({});
  const [error, setError] = useState("");
  const [guide, setGuide] = useState(false);
  const [online, setOnline] = useState(true);
  const [now, setNow] = useState(0);
  const [busy, setBusy] = useState(false);
  const [savingDeck, setSavingDeck] = useState(false);
  const lock = useRef(false);
  const mutation = useRef(0);
  const deckRunning = useRef(false);
  const queuedDeck = useRef<Role[] | null>(null);
  const offset = useRef(0);
  const [since, setSince] = useState(0);
  const exiting = useRef(false);
  const accept = useCallback((next: View) => {
    setView((old) => {
      if (
        old &&
        (old.revision > next.revision ||
          (old.revision === next.revision && old.privateRevision > next.privateRevision))
      )
        return old;
      const deck = deckRunning.current ? queuedDeck.current : null;
      return deck !== null && next.phase === "lobby" ? { ...next, deck, auto: false } : next;
    });
  }, []);
  const exit = useCallback(() => {
    if (exiting.current) return;
    exiting.current = true;
    if (localStorage.getItem(last) === code) localStorage.removeItem(last);
    router.replace("/");
  }, [code, router]);
  useEffect(() => {
    let live = true,
      pending = false,
      stop: (() => void) | undefined;
    let stream = false;
    let nextSync = 0;
    let failures = 0;
    async function sync() {
      if (!live || pending || lock.current || exiting.current || Date.now() < nextSync) return;
      const start = mutation.current;
      nextSync = Date.now() + 1000;
      pending = true;
      try {
        const res = (!stream && takeEntry(code)) || await send({ op: stream ? "sync" : "restore", code });
        if (!live || exiting.current || start !== mutation.current) return;
        failures = 0;
        if (!res.view) {
          if (stream) exit();
          else {
            exiting.current = true;
            if (localStorage.getItem(last) === code) localStorage.removeItem(last);
            router.replace("/?room=" + encodeURIComponent(code));
          }
          return;
        }
        const val = res.view;
        offset.current = res.now - Date.now();
        setSince(res.since);
        setNow(res.now);
        // Once subscribed, only the live stream owns connection and presence status.
        if (!cloud || !stream) {
          setPresence(res.presence);
          setOnline(true);
        }
        accept(val);
        if (!stream) {
          setError("");
          remember(val);
          if (cloud) {
            stop = await subscribe(val, accept, setPresence, setOnline, exit);
            if (!live) stop();
          }
          stream = true;
        }
      } catch (e) {
        if (!live || start !== mutation.current) return;
        nextSync = Date.now() + Math.min(30000, 1500 * 2 ** failures++) + Math.random() * 500;
        if (e instanceof RoomError && /không còn|không tồn tại|Mã phòng/.test(e.message)) {
          exit();
          return;
        }
        if (!cloud || !stream) setOnline(false);
        if (!stream) setError(e instanceof Error ? e.message : "Chưa kết nối được.");
      } finally {
        pending = false;
      }
    }
    void sync();
    const timer = setInterval(() => setNow(Date.now() + offset.current), 1500);
    const poll = setInterval(
      () => {
        if (!document.hidden && (!cloud || !stream)) void sync();
      },
      cloud ? 5000 : 1600,
    );
    const wake = () => {
      if (!document.hidden) void sync();
    };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => {
      live = false;
      stop?.();
      clearInterval(timer);
      clearInterval(poll);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, [accept, exit, code, router]);

  const run = useCallback(
    async (c: Command) => {
      if (!v || exiting.current) return;
      if (lock.current) {
        if (deckRunning.current && c.op === "deck" && c.deck) {
          queuedDeck.current = c.deck;
          setView((old) => (old ? { ...old, deck: c.deck!, auto: false } : old));
        }
        return;
      }
      lock.current = true;
      mutation.current++;
      const quiet = c.op === "claim";
      const isDeckChange = c.op === "deck" && !!c.deck;
      let authoritative = v;
      let command = c;
      deckRunning.current = isDeckChange;
      if (isDeckChange) queuedDeck.current = c.deck!;
      if (!quiet) {
        setBusy(true);
        setError("");
      }
      if (isDeckChange) {
        setSavingDeck(true);
        setView((old) => (old ? { ...old, deck: c.deck!, auto: false } : old));
      }
      try {
        while (true) {
          const res = await send({
            ...command,
            code,
            phase: authoritative.phase,
            turn: authoritative.turn,
            round: authoritative.round,
            revision: authoritative.revision,
          });
          if (!res.view) {
            exit();
            return;
          }
          authoritative = res.view;
          offset.current = res.now - Date.now();
          setSince(res.since);
          if (!cloud) {
            setPresence(res.presence);
            setOnline(true);
          }
          if (command.op === "deck" && queuedDeck.current !== null) {
            const deck = queuedDeck.current;
            const sentDeck = command.deck;
            if (
              !sentDeck ||
              deck.length !== sentDeck.length ||
              deck.some((role, index) => role !== sentDeck[index])
            ) {
              command = { op: "deck", deck };
              setView({ ...authoritative, deck, auto: false });
              continue;
            }
            queuedDeck.current = null;
          }
          accept(authoritative);
          break;
        }
      } catch (e) {
        if (!quiet) setError(e instanceof Error ? e.message : "Không thực hiện được. Vui lòng thử lại.");
        else if (!cloud && !(e instanceof RoomError)) setOnline(false);
        if (isDeckChange) {
          queuedDeck.current = null;
          setView((current) =>
            current &&
            (current.revision > authoritative.revision ||
              (current.revision === authoritative.revision &&
                current.privateRevision > authoritative.privateRevision))
              ? current
              : authoritative,
          );
        }
      } finally {
        lock.current = false;
        deckRunning.current = false;
        queuedDeck.current = null;
        setBusy(false);
        setSavingDeck(false);
      }
    },
    [v, code, accept, exit],
  );
  const lastHost = v ? lastOnline(presence[v.host]) : 0;
  const missing = online && !!v && v.host !== v.me && now - (lastHost || since) >= 60000;
  // Stagger by seat so a successful claim can reach other clients before they try.
  const claimSeat = missing ? v.players.filter((p) =>
    p.id !== v.host && (p.id === v.me || now - lastOnline(presence[p.id]) < 6500)
  ).findIndex((p) => p.id === v.me) : -1;
  const revision = v?.revision;
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  }, [run]);
  useEffect(() => {
    if (claimSeat < 0) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    async function claim() {
      if (!document.hidden) await latest.current({ op: "claim", target: v?.host });
      if (!stopped) timer = setTimeout(claim, 12000 + Math.random() * 3000);
    }
    timer = setTimeout(claim, 400 + claimSeat * 1200);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [claimSeat, v?.host]);
  useEffect(() => {
    if (!error || revision === undefined) return;
    const t = setTimeout(() => setError(""), 5500);
    return () => clearTimeout(t);
  }, [error, revision]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [v?.phase, v?.turn, v?.vote]);

  if (!v)
    return (
      <main className="wrap stack center">
        <MoonStar />
        <h2>{error || "Đang vào làng…"}</h2>
        <button className="btn" onClick={exit}>
          Về trang chủ
        </button>
      </main>
    );
  const offline = v.players
    .filter((p) => p.id !== v.me && now - (lastOnline(presence[p.id]) || since) > (cloud ? 5000 : 6500))
    .map((p) => p.id);
  const canLeave = v.phase === "lobby" || v.phase === "result";
  const props = { v, run, offline };
  return (
    <main className={"wrap stack playing " + v.phase}>
      <div className="villageGate" aria-hidden />
      <VillageSky phase={v.phase} />
      <header className="row">
        <div>
          <small>
            Phòng {code} · {v.players.find((p) => p.id === v.me)?.name}
          </small>
          <h1>{phases[v.phase]}</h1>
        </div>
        <div className="inline">
          {v.host === v.me && v.phase !== "result" && (
            <HostControls {...props} disabled={busy || !online} />
          )}
          <button className="icon" onClick={() => setGuide(true)} aria-label="Xem các vai">
            <BookOpen />
          </button>
          {canLeave && (
            <button
              className="icon"
              aria-label="Rời phòng"
              onClick={() => {
                if (confirm("Bạn muốn rời phòng?")) void run({ op: "leave" });
              }}
            >
              <LogOut />
            </button>
          )}
        </div>
      </header>
      {!online && <aside role="status">Mất kết nối · Đang kết nối lại…</aside>}
      {error && (
        <aside className="error toast" role="alert">
          {error}
        </aside>
      )}
      <fieldset
        className="stack phase"
        disabled={(busy && !savingDeck) || !online}
        key={v.phase + v.round + (v.turn ?? "")}
      >
        {v.paused ? (
          <section className="box stack center">
            <MoonStar />
            <h2>Ván đang tạm dừng</h2>
            {v.me === v.host ? (
              <button className="btn gold" onClick={() => run({ op: "resume" })}>
                Tiếp tục ván
              </button>
            ) : (
              <p>Chờ chủ phòng tiếp tục ván.</p>
            )}
          </section>
        ) : (
          <>
            {v.phase === "lobby" && <Lobby {...props} busy={busy} />}
            {v.phase === "deal" && <Deal {...props} />}
            {v.phase === "night" && <Night {...props} />}
            {v.phase === "day" && <Day {...props} />}
            {v.phase === "vote" && <Vote {...props} />}
            {v.phase === "result" && <Reveal {...props} />}
          </>
        )}
      </fieldset>
      {guide && (
        <Modal title="Các vai trong ván" onClose={() => setGuide(false)}>
          <Handbook deck={v.deck} />
        </Modal>
      )}
    </main>
  );
}
function CurrentRoom() {
  const code = useSearchParams().get("room")?.trim().toUpperCase() ?? "";
  return <Room code={code} key={code} />;
}
export default function Game() {
  return (
    <Suspense>
      <CurrentRoom />
    </Suspense>
  );
}
