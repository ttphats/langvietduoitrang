"use client";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Share2, QrCode, Plus, Minus, Check } from "lucide-react";
import { allRoles, deckIssue, maxCards, maxDeckCards, maxPlayers, roles } from "@/lib/roles";
import type { Role, Command, View } from "@/types/game";
import RoomWords from "../ui/RoomWords";
import { roomWords } from "@/lib/roomCode";
import { cloud } from "@/lib/firebase";
import { roomInviteUrl } from "@/lib/site";
import HomeLink from "../ui/HomeLink";
import Modal from "../ui/Modal";
import { Face } from "./Face";
import { Guide } from "./RoleCard";
import { Players } from "./PlayerCard";

export default function Lobby({
  v,
  run,
  offline,
  busy,
}: {
  v: View;
  run: (c: Command) => void;
  offline: string[];
  busy: boolean;
}) {
  const [qr, setQR] = useState(false);
  const [info, setInfo] = useState<Role>();
  const [copied, setCopied] = useState(false);
  const host = v.host === v.me;
  const usePublicSite =
    cloud && process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_VERCEL_ENV !== "preview";
  const invite = roomInviteUrl(v.code, usePublicSite ? undefined : location.origin);
  const issue = deckIssue(v.deck, v.players.length);
  async function share(link: boolean) {
    try {
      if (link && navigator.share) {
        const hint = roomWords(v.code).join(" · ");
        await navigator.share({
          title: "Ma Sói 1 Đêm · Làng Việt Dưới Trăng",
          text: "Mã phòng " + v.code + (hint ? " — " + hint : ""),
          url: invite,
        });
        return;
      }
      await navigator.clipboard.writeText(link ? invite : v.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setQR(true);
    }
  }
  function adjust(r: Role, more: boolean) {
    const step = r === "mason" ? 2 : 1;
    const deck = [...v.deck];
    if (more) for (let i = 0; i < step; i++) deck.push(r);
    else deck.splice(deck.indexOf(r), 1);
    run({ op: "deck", deck: !more && step === 2 ? deck.filter((x) => x !== r) : deck });
  }
  return (
    <>
      <section className="box stack register">
        <div className="row">
          <div>
            <small>Mã phòng</small>
            <button className="roomCode" onClick={() => share(false)}>
              {v.code}
              {copied ? <Check /> : <Copy />}
            </button>
          </div>
          <div className="inline">
            <button className="icon" aria-label="Mã QR" onClick={() => setQR(true)}>
              <QrCode />
            </button>
            <button className="btn small" onClick={() => share(true)}>
              <Share2 /> Mời bạn
            </button>
          </div>
        </div>
        <RoomWords code={v.code} />
        {copied && <small role="status">Đã sao chép</small>}
        <h2>Người chơi · {v.players.length}/{maxPlayers}</h2>
        <Players
          v={v}
          offline={offline}
          remove={
            host
              ? (id) => {
                  if (confirm("Mời người này ra khỏi phòng?")) run({ op: "kick", target: id });
                }
              : undefined
          }
        />
      </section>
      <div className="row">
        <h2>
          Bộ bài · {v.deck.length}
          {v.players.length >= 3 ? "/" + (v.players.length + 3) : " lá"}
        </h2>
        {host && (
          <button className="text" disabled={busy || v.auto} onClick={() => run({ op: "resetDeck" })}>
            {v.auto
              ? `Tự cân bằng · ${v.players.length} người`
              : `Cân bằng cho ${v.players.length} người`}
          </button>
        )}
      </div>
      <p>Mỗi người một lá, thêm ba lá giữa bàn. Chạm vào lá để xem cách chơi.</p>
      <div className="gallery builder">
        {allRoles.map((r) => {
          const n = v.deck.filter((x) => x === r).length;
          return (
            (host || n > 0) && (
              <div key={r} className={"slot " + (n ? "included" : "")}>
                <button className="inspect" onClick={() => setInfo(r)}>
                  <Face role={r} count={n} />
                </button>
                {host && (
                  <div className="inline counter">
                    <button
                      className="icon"
                      disabled={!n}
                      aria-label={"Bớt " + roles[r].name}
                      onClick={() => adjust(r, false)}
                    >
                      <Minus />
                    </button>

                    <button
                      className="icon"
                      disabled={
                        n >= maxCards(r) ||
                        v.deck.length + (r === "mason" ? 2 : 1) > maxDeckCards
                      }
                      aria-label={"Thêm " + roles[r].name}
                      onClick={() => adjust(r, true)}
                    >
                      <Plus />
                    </button>
                  </div>
                )}
              </div>
            )
          );
        })}
      </div>
      <div className="sticky roomActions">
        <HomeLink />
        {host ? (
          <button className="btn gold" disabled={busy || !!issue} onClick={() => run({ op: "start" })}>
            {issue || "Bắt đầu ván"}
          </button>
        ) : (
          <p>Đang chờ {v.players.find((p) => p.id === v.host)?.name} bắt đầu ván.</p>
        )}
      </div>
      {qr && (
        <Modal title="Mời bạn vào làng" onClose={() => setQR(false)}>
          <div className="center">
            <h3>{v.code}</h3>
            <RoomWords code={v.code} />
          </div>
          <QRCodeSVG value={invite} size={224} marginSize={3} style={{ alignSelf: "center" }} />
          <input aria-label="Liên kết mời" readOnly onFocus={(e) => e.target.select()} value={invite} />
        </Modal>
      )}
      {info && (
        <Modal title="Cẩm nang vai" onClose={() => setInfo(undefined)}>
          <Guide role={info} />
        </Modal>
      )}
    </>
  );
}
