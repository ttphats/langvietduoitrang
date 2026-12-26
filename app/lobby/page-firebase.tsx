"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, BookOpen, Clock3, DoorOpen, Plus, UsersRound, Layers, Play, MoonStar } from "lucide-react";
import { Face } from "@/components/game/Face";
import RoomWords from "@/components/ui/RoomWords";
import Modal from "@/components/ui/Modal";
import Notice, { type NoticeText } from "@/components/ui/Notice";
import { last, prepareEntry, prepareRoom, RoomError, send } from "@/lib/firebaseService";
import { phases } from "@/lib/roles";
import type { Role, View } from "@/types/game";

const Guide = dynamic(() => import("@/components/game/RoleCard").then((m) => m.Guide));

export default function Entrance() {
  const param = useSearchParams().get("room")?.toUpperCase() ?? "";
  return <Landing key={param} param={param} />;
}

export function Landing({ param = "" }: { param?: string }) {
  const router = useRouter();
  const [focus, setFocus] = useState<Role>();
  const [mode, setMode] = useState<"create" | "join" | null>(param ? "join" : null);
  const [code, setCode] = useState(param);
  const [name, setName] = useState("");
  const [resume, setResume] = useState<View | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<NoticeText>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (!mode) return;
    prepareRoom();
    router.prefetch("/game");
  }, [mode, router]);
  useEffect(() => {
    let live = true;
    async function restore() {
      const room = localStorage.getItem(last);
      setName(localStorage.getItem("lang-viet.name") ?? "");
      if (room && (!param || room === param))
        try {
          const result = await send({ op: "restore", code: room });
          const { view } = result;
          if (!live || localStorage.getItem(last) !== room) return;
          if (!view) {
            localStorage.removeItem(last);
          } else {
            setResume(view);
            if (param === room) {
              prepareEntry(result);
              router.replace("/game?room=" + room);
            }
          }
        } catch {
          /* A new room can still be joined. */
        }
    }
    void restore();
    return () => {
      live = false;
    };
  }, [router, param]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!mode || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await send({ op: mode, code, name });
      const { view } = result;
      if (view) {
        prepareEntry(result);
        router.push("/game?room=" + view.code);
      }
    } catch (e) {
      if (e instanceof RoomError && e.code === "RATE_LIMITED") {
        setNotice({ title: "Làng đang bận", detail: e.message });
      } else if (e instanceof RoomError && (e.code === "ROOM_FULL" || e.code === "CAPACITY_FULL")) {
        setNotice({
          title: e.code === "ROOM_FULL" ? "Phòng đã đủ người" :
            mode === "create" ? "Tạm hết phòng trống" : "Tạm hết chỗ trong làng",
          detail: e.message,
        });
      } else setError(e instanceof Error ? e.message : "Chưa thể vào phòng.");
      setBusy(false);
    }
  }
  return (
    <main className="landing">
      {!param && <div className="villageGate" aria-hidden />}
      <div className="panorama" aria-hidden>
        <div className="moonlight" />
        {Array.from({ length: 22 }, (_, i) => (
          <i
            className="spark"
            key={i}
            style={{
              left: ((i * 37) % 99) + "%",
              top: 30 + ((i * 13) % 42) + "%",
              animationDuration: 6 + (i % 6) + "s",
              animationDelay: -(i * 0.85) + "s",
            }}
          />
        ))}
      </div>
      <div className="welcome">
        <hgroup className="gameTitle">
          <h1 aria-label="Ma Sói 1 Đêm">
            <span className="brush" aria-hidden />
            <span className="subtitle">
              <i /> 1 Đêm <i />
            </span>
          </h1>
          <p className="gameTheme">
            <MoonStar aria-hidden />
            <span className="sr">Chủ đề </span>Làng Việt Dưới Trăng
          </p>
        </hgroup>
        <div className="fan" aria-label="Xem thử ba vai">
          {(["trouble", "seer", "wolf"] as Role[]).map((role) => (
            <button type="button" key={role} onClick={() => setFocus(role)}>
              <Face role={role} />
            </button>
          ))}
        </div>
        <div className="dock">
          <div className="meta">
            <UsersRound /> 3–29 người <span /> <Clock3 /> Thời lượng tùy số người
          </div>
          <div className="actions">
            {resume && (
              <Link className="btn return" href={"/game?room=" + resume.code}>
                Tiếp tục · {resume.code} · {phases[resume.phase]} <ArrowRight />
              </Link>
            )}
            <button className="btn gold" onClick={() => setMode("create")}>
              <Plus /> Tạo phòng
            </button>
            <button className="btn" onClick={() => setMode("join")}>
              <DoorOpen /> Vào phòng
            </button>
            <Link href="/practice" className="btn tryGame">
              <Play /> Chơi thử một ván
            </Link>
          </div>
          <nav className="bookmarks">
            <Link href="/rules">
              <BookOpen /> Cách chơi
            </Link>
            <Link href="/rules#vai">
              <Layers /> 12 vai trò
            </Link>
          </nav>
        </div>
      </div>
      {focus && (
        <Modal title="Lá bài" onClose={() => setFocus(undefined)}>
          <Guide role={focus} allowPractice />
        </Modal>
      )}
      {mode && (
        <Modal
          title={mode === "create" ? "Tạo phòng" : "Vào phòng"}
          onClose={() => {
            setMode(null);
            setBusy(false);
            setError("");
          }}
        >
          <form className="stack villageEntry" onSubmit={submit}>
            <label>
              Tên của bạn
              <input
                autoFocus
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nhập tên để vào làng"
                maxLength={20}
              />
            </label>
            {mode === "join" ? (
              <label>
                Mã phòng
                <input
                  required
                  value={code}
                  onChange={(e) =>
                    setCode(
                      e.target.value
                        .toUpperCase()
                        .replace(/[^A-Z0-9]/g, "")
                        .slice(0, 4),
                    )
                  }
                  placeholder="4 ký tự"
                  autoComplete="off"
                  minLength={4}
                  maxLength={4}
                />
              </label>
            ) : (
              <p className="inline">
                Bạn có thể chọn bộ bài và mời bạn bè sau khi tạo phòng.
              </p>
            )}
            {mode === "join" && <RoomWords code={code} />}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button
              disabled={busy || !name.trim() || (mode === "join" && code.length !== 4)}
              className="btn gold"
            >
              {busy ? "Đang kết nối…" : mode === "create" ? "Tạo phòng ngay" : "Tham gia"}
            </button>
          </form>
        </Modal>
      )}
      {notice && <Notice {...notice} onClose={() => setNotice(undefined)} />}
    </main>
  );
}
