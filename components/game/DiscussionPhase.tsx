import { useState } from "react";
import Modal from "../ui/Modal";
import WakeGuide from "./WakeGuide";
import { Crown, UsersRound, Vote, WifiOff } from "lucide-react";
import { Players } from "./PlayerCard";
import { roles } from "@/lib/roles";
import type { Command, View } from "@/types/game";

type Props = {
  v: View;
  run: (c: Command) => void;
  offline: string[];
  clues?: { id: string; name: string; line: string }[];
};

// The three rows of the print face forward, sideways and away from the viewer.
// Seating depends only on public player order, never on the dealt cards.
function Council({ v, offline }: Pick<Props, "v" | "offline">) {
  const count = v.players.length;
  const dense = count >= 18;
  const size = Math.min(27, 175 / count);
  const rows = [0, 0, 0];
  return (
    <div className="courtyard">
      <div className="teaSteam" aria-hidden><i /><i /><i /></div>
      <ol className={"circleSeats" + (dense ? " denseSeats" : "")} aria-label="Chỗ ngồi ở sân đình">
        {v.players.map(({ id, name }, i) => {
          const angle = (2 * i + (count % 2)) * Math.PI / count;
          const x = Math.sin(angle);
          const depth = -Math.cos(angle);
          const row = depth < -0.42 ? 0 : depth > 0.62 ? 2 : 1;
          const column = (rows[row]++ + 1) % 4;
          const width = size * (1 + depth * 0.04);
          const edge = count >= 6 && Math.abs(depth) < 0.59;
          const inset = count === 6 ? 30 : dense ? 0 : 65;
          const absent = offline.includes(id);
          return (
            <li
              key={id}
              className={absent ? "away" : undefined}
              aria-current={id === v.me ? "true" : undefined}
              aria-label={dense ? `Ghế ${i + 1}: ${name}` : undefined}
              style={{
                left: 50 + x * (46 - size / 2) - width / 2 + "%",
                top: 54 + depth * (38 - size / 2) - width / 2 + "%",
                width: width + "%",
              }}
            >
              <span
                className="villager"
                aria-hidden
                style={{
                  zIndex: 2 + Math.round((depth + 1) * 20),
                  transform: x > 0.01 ? "scaleX(-1)" : undefined,
                  backgroundPosition: (column * 100) / 3 + "% " + row * 50 + "%",
                }}
              />
              {!absent && row === 0 && (
                <span
                  className="conversation"
                  aria-hidden
                  style={{ animationDelay: (column === 0 ? 9 : (column - 1) * 3) + 0.6 + "s" }}
                />
              )}
              <span
                className="seatName"
                title={dense ? `Ghế ${i + 1}: ${name}` : name}
                style={{
                  left: 50 - (edge ? Math.sign(x) * inset : 0) + "%",
                  top: edge ? "80%" : "94%",
                  maxWidth: Math.min(27, 186 / count) + "cqw",
                }}
              >
                {id === v.host && <Crown aria-label="Chủ phòng" />}
                {absent && <WifiOff aria-label="Mất kết nối" />}
                <span>{dense ? i + 1 : name}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <div className="fallingLeaves" aria-hidden><i /><i /><i /></div>
    </div>
  );
}

export default function Day({ v, run, offline, clues }: Props) {
  const [showOrder, setShowOrder] = useState(false);
  return (
    <>
      <section className="council">
        <Council v={v} offline={offline} />
        <div className="councilText">
          <h2>Trời sáng rồi!</h2>
          <p>
            Đêm qua ai đã soi bài, ai đã tráo bài? Cùng tìm người đang giữ lá {roles.wolf.name}.
          </p>
          <button type="button" className="wakeButton" onClick={() => setShowOrder(true)}>
            Thứ tự thức dậy
          </button>
        </div>
      </section>
      {showOrder && (
        <Modal title="Thứ tự thức dậy" onClose={() => setShowOrder(false)}>
          <WakeGuide />
        </Modal>
      )}
      {clues && (
        <section className="box stack testimony">
          <h2>Lời kể trong làng</h2>
          {clues.map(({ id, name, line }) => (
            <p key={id}><strong>{name}</strong> “{line}”</p>
          ))}
          <small>Có người có thể nói dối. Hãy đối chiếu với những gì bạn biết đêm qua.</small>
        </section>
      )}
      {v.host !== v.me ? (
        <p>Chủ phòng {v.players.find((p) => p.id === v.host)?.name} sẽ mở bỏ phiếu khi cả làng đã bàn xong.</p>
      ) : (
        <div className="voteAction">
          <button
            className="btn gold"
            onClick={() => run({ op: "skipDay" })}
          >
            <Vote aria-hidden /> Bắt đầu bỏ phiếu
          </button>
        </div>
      )}
      <details className="councilRoster">
        <summary>
          <UsersRound size={20} /> Dân làng · {v.players.length}
          {offline.length > 0 && <small>{offline.length} mất kết nối</small>}
        </summary>
        <Players v={v} offline={offline} />
      </details>
      {!clues && (
        <aside>
          Thảo luận trực tiếp hoặc qua cuộc gọi riêng. Giữ bài úp. Phe của bạn được tính theo lá cuối đêm.
        </aside>
      )}
    </>
  );
}
