import { useState } from "react";
import type { Command, View } from "@/types/game";
import { WaitingList } from "./WaitingList";
import { Targets } from "./PlayerCard";

type Props = { v: View; offline?: string[]; run: (c: Command) => void };

export default function Vote({ v, run, offline = [] }: Props) {
  const [target, choose] = useState("");
  const name = v.players.find((p) => p.id === (v.vote || target))?.name;
  const progress = Math.round((v.voted / Math.max(1, v.players.length)) * 100);
  return (
    <section className={"box stack ballot" + (v.vote ? " villageWait" : "")}>
      <div className="ballotHeading">
        <span className="villageSeal" aria-hidden />
        <div>
          <small>Hội đồng dân làng · Bỏ phiếu kín</small>
          <h2>{v.vote ? "Bạn đã bỏ phiếu loại " + name : "Làng mình nghi ai?"}</h2>
        </div>
      </div>
      <div className="ballotProgress">
        <div className="row">
          <span>Phiếu đã gửi</span>
          <strong>{v.voted}/{v.players.length}</strong>
        </div>
        <div
          className="ballotTrack"
          role="progressbar"
          aria-label="Tiến độ bỏ phiếu"
          aria-valuemin={0}
          aria-valuemax={v.players.length}
          aria-valuenow={v.voted}
        >
          <i style={{ width: progress + "%" }} />
        </div>
      </div>
      {v.vote ? (
        <WaitingList players={v.players.filter((p) => v.awaitingVotes?.includes(p.id))} offline={offline} />
      ) : (
        <>
          {v.revote && <aside className="ballotWarning">Người bạn chọn đã rời ván. Hãy bỏ phiếu lại.</aside>}
          <p className="ballotHint">Chọn người bạn nghi là Lang Nhân. Phiếu đã gửi không thể sửa.</p>
          <div className="ballotChoices">
            <Targets
              items={v.players.filter((p) => p.id !== v.me)}
              chosen={[target]}
              choose={choose}
              illustrated
            />
          </div>
          <div className="sticky ballotAction">
            <button className="btn gold" disabled={!name} onClick={() => run({ op: "vote", target })}>
              {name ? "Loại " + name + " khỏi làng" : "Chọn người để loại"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
