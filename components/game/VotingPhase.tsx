import { useState } from "react";
import type { Command, View } from "@/types/game";
import { Targets } from "./PlayerCard";
export default function Vote({ v, run }: { v: View; run: (c: Command) => void }) {
  const [target, choose] = useState("");
  const name = v.players.find((p) => p.id === (v.vote || target))?.name;
  return (
    <section className="box stack">
      <h2>{v.vote ? "Bạn đã chọn " + name : "Bạn nghi ngờ ai?"}</h2>
      <p>
        Đã bỏ phiếu · {v.voted}/{v.players.length}
      </p>
      {v.vote ? (
        <aside>Phiếu của bạn đã được giữ kín. Chờ cả làng bỏ phiếu xong.</aside>
      ) : (
        <>
          {v.revote && <aside>Người bạn chọn đã rời ván. Hãy bỏ phiếu lại.</aside>}
          <p>Chọn một người khác. Bạn không thể sửa phiếu sau khi xác nhận.</p>
          <Targets items={v.players.filter((p) => p.id !== v.me)} chosen={[target]} choose={choose} />
          <div className="sticky">
            <button className="btn gold" disabled={!name} onClick={() => run({ op: "vote", target })}>
              {name ? "Xác nhận chọn " + name : "Chưa chọn ai"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
