import { useState } from "react";
import { Check, ScrollText, Vote as VoteIcon } from "lucide-react";
import type { Command, View } from "@/types/game";
import { Targets } from "./PlayerCard";
export default function Vote({ v, run }: { v: View; run: (c: Command) => void }) {
  const [target, choose] = useState("");
  const name = v.players.find((p) => p.id === (v.vote || target))?.name;
  const progress = Math.round((v.voted / Math.max(1, v.players.length)) * 100);
  return (
    <section className="box stack ballot">
      <div className="ballotHeading">
        <span className="ballotSeal"><ScrollText aria-hidden /></span>
        <div>
          <small>Hội đồng dân làng · Bỏ phiếu kín</small>
          <h2>{v.vote ? "Bạn đã bỏ phiếu loại " + name : "Tìm Lang Nhân, loại khỏi làng!"}</h2>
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
        <aside className="ballotWaiting">
          Phiếu của bạn đã được giữ kín. Chờ cả làng bỏ phiếu xong.
        </aside>
      ) : (
        <>
          {v.revote && <aside className="ballotWarning">Người bạn chọn đã rời ván. Hãy bỏ phiếu lại.</aside>}
          <p className="ballotHint">Chạm tên người bạn nghi ngờ. Phiếu đã gửi sẽ không thể sửa.</p>
          <div className="ballotChoices">
            <h3><ScrollText size={18} aria-hidden /> Chọn một người trong làng</h3>
            <Targets
              items={v.players.filter((p) => p.id !== v.me)}
              chosen={[target]}
              choose={choose}
              illustrated
            />
          </div>
          <div className="sticky ballotAction">
            <button className="btn gold" disabled={!name} onClick={() => run({ op: "vote", target })}>
              {name ? (
                <>
                  <Check aria-hidden /> Loại {name} khỏi làng
                </>
              ) : (
                <>
                  <VoteIcon aria-hidden /> Chọn người để loại
                </>
              )}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
