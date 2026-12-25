import { Trophy } from "lucide-react";
import { roles, teams } from "@/lib/roles";
import type { Command, View } from "@/types/game";
import { Face } from "./Face";
import HomeLink from "../ui/HomeLink";
import Verdict from "./Verdict";
export default function Reveal({ v, run, practice }: {
  v: View; run: (c: Command) => void; practice?: boolean;
}) {
  const r = v.result!;
  const names = (list: string[]) =>
    r.players
      .filter((p) => list.includes(p.id))
      .map((p) => p.name)
      .join(", ");
  const sides = [
    ...new Set(
      r.winners.map((id) =>
        r.final[id] === "tanner" ? roles.tanner.name : teams[roles[r.final[id]].team],
      ),
    ),
  ];
  const meWon = r.winners.includes(v.me);
  return (
    <>
      <section className="verdict" aria-label="Kết quả bỏ phiếu">
        <Verdict result={r} />
        <div className="outcome">
          <div className="winnerHeading">
            {sides.length > 0 && <span className="winnerMark"><Trophy aria-hidden /></span>}
            <div>
              <small>Kết quả ván đấu</small>
              <h2>{sides.length ? sides.join(" và ") + " thắng" : "Không ai thắng"}</h2>
            </div>
          </div>
          <p className="winnerReason">{r.reason}</p>
          <div className={"myOutcome " + (meWon ? "won" : "lost")}>
            <div className="playerResult">
              <small>Kết quả của bạn</small>
              <strong>{meWon ? "Thắng ván này" : "Thua ván này"}</strong>
            </div>
            <div className="finalRole">
              <small>Lá cuối của bạn</small>
              <b>{roles[r.final[v.me]].name}</b>
            </div>
          </div>
        </div>
      </section>
      <section className="scoreboard">
        <h2>Những lá bài cuối đêm</h2>
        {r.players.map(({ id, name }, i) => (
          <div className="roleRow result" key={id}>
            <span className="resultFlip" aria-hidden style={{ animationDelay: i * 100 + "ms" }}>
              <Face role={r.final[id]} />
            </span>
            <div>
              <b>
                {name} {r.winners.includes(id) && <Trophy size={15} aria-label="Thắng" />}
              </b>
              <small>
                {r.original[id] !== r.final[id] ? roles[r.original[id]].name + " → " : ""}
                {roles[r.final[id]].name}
              </small>
              <small>{r.votes[id] ? "Chọn " + names([r.votes[id]]) : "Không bỏ phiếu"}</small>
            </div>
            <span>
              {Object.values(r.votes).filter((k) => k === id).length} phiếu
              {r.killed.includes(id) && <small>Bị loại</small>}
            </span>
          </div>
        ))}
      </section>
      {v.vacancies.map((p) => (
        <aside key={p.id}>
          Ghế trống của {p.name} · {roles[r.emptyCards[p.id]].name} · Không tính thắng thua
        </aside>
      ))}
      <div className="box stack">
        <h2>Ba lá giữa bàn</h2>
        {r.center.map((role, i) => (
          <div className="inline" key={i}>
            <Face role={role} />
            {i + 1}. {roles[role].name}
          </div>
        ))}
      </div>
      <section className="box stack">
        <h2>Chuyện đêm qua</h2>
        {r.log.map((entry, i) => (
          <p key={i}>{entry}</p>
        ))}
        {!r.log.length && <p>Không có ai thực hiện thao tác chọn bài.</p>}
      </section>
      <div className="sticky roomActions">
        {!practice && <HomeLink />}
        {v.me === v.host ? (
          <button className="btn gold" onClick={() => run({ op: "again" })}>
            {practice ? "Chơi lại ván mẫu" : "Chơi lại cùng phòng"}
          </button>
        ) : (
          <p>Đang chờ chủ phòng mở ván mới.</p>
        )}
      </div>
    </>
  );
}
