import { Trophy } from "lucide-react";
import { roles, teams } from "@/lib/roles";
import type { Command, View } from "@/types/game";
import { Face } from "./Face";
import Verdict from "./Verdict";
export default function Reveal({ v, run, replayLabel = "Chơi lại cùng phòng" }: {
  v: View; run: (c: Command) => void; replayLabel?: string;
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
  return (
    <>
      <Verdict result={r} />
      <section className="box center stack">
        <Trophy size={36} />
        <h2>{sides.length ? sides.join(" và ") + " thắng" : "Không ai thắng"}</h2>
        <p>{r.reason}</p>
        <aside>
          {r.winners.includes(v.me) ? "Bạn thắng!" : "Bạn thua ván này."} Lá cuối của bạn là{" "}
          {roles[r.final[v.me]].name}.
        </aside>
        {r.killed.length > 0 && <p>Bị loại · {names(r.killed)}</p>}
      </section>
      <h2>Những lá bài cuối đêm</h2>
      {r.players.map(({ id, name }, i) => (
        <div className="roleRow result" key={id}>
          <span className="resultFlip" style={{ animationDelay: i * 150 + "ms" }}>
            <Face role={r.final[id]} />
          </span>
          <div>
            <b>
              {name} {r.winners.includes(id) && <Trophy size={15} />}
            </b>
            <small>
              {r.original[id] !== r.final[id] ? roles[r.original[id]].name + " → " : ""}
              {roles[r.final[id]].name}
            </small>
            <small>{r.votes[id] ? "Chọn " + names([r.votes[id]]) : "Không bỏ phiếu"}</small>
          </div>
          <span>{Object.values(r.votes).filter((k) => k === id).length} phiếu</span>
        </div>
      ))}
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
      {v.me === v.host ? (
        <div className="sticky">
          <button className="btn gold" onClick={() => run({ op: "again" })}>
            {replayLabel}
          </button>
        </div>
      ) : (
        <p>Đang chờ chủ phòng mở ván mới.</p>
      )}
    </>
  );
}
