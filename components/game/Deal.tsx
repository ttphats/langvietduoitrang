import { useId, useState } from "react";
import type { Command, View } from "@/types/game";
import { roles } from "@/lib/roles";
import { Face } from "./Face";
import { Instructions } from "./Instructions";

type Props = { v: View; run: (c: Command) => void };
function Readiness({ v, offline, compact = false }: { v: View; offline: string[]; compact?: boolean }) {
  const waiting = v.players.filter((p) => !v.ready.includes(p.id));
  const crowded = v.players.length > 8;
  return (
    <section className="readiness" aria-live="polite">
      <div className="readyCount">
        {crowded ? (
          <progress value={v.ready.length} max={v.players.length} aria-label="Số người sẵn sàng" />
        ) : (
          <div className="lanterns" aria-hidden>
            {v.players.map(({ id }, i) => (
              <i key={id} className={i < v.ready.length ? "lit" : ""} />
            ))}
          </div>
        )}
        <span>{v.ready.length}/{v.players.length} đã sẵn sàng</span>
      </div>
      {!compact && (
        <ul aria-label="Đang chờ">
          {waiting.map(({ id, name }) => (
            <li key={id}>
              {name}
              {id === v.me && name !== "Bạn" ? " (bạn)" : offline.includes(id) ? " · mất kết nối" : ""}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
export function Deal({ v, run, offline }: Props & { offline: string[] }) {
  const roleId = useId();
  const [open, setOpen] = useState(false);
  if (v.ready.includes(v.me))
    return (
      <section className="box stack readyScene">
        <div className="center stack">
          <span className="seal" aria-hidden>Đã duyệt</span>
          <h2>Bạn đã sẵn sàng!</h2>
          <p>Giữ kín vai của bạn. Đêm sẽ bắt đầu khi mọi người đều sẵn sàng.</p>
        </div>
        <Readiness v={v} offline={offline} />
      </section>
    );
  const role = v.mine!;
  return (
    <div className={"guide dealt" + (open ? " opened" : "")}>
      <div className="cardSpace">
        <button
          className="discovery"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Úp bài" : "Lật lá bài"}
          aria-describedby={open ? roleId : undefined}
        >
          <span className="rotor" id={roleId} aria-hidden={!open}>
            <span className="cardBack" />
            <Face role={role} large />
          </span>
        </button>
      </div>
      {open ? (
        <>
          <h2 className="sr">{roles[role].name}</h2>
          <Instructions role={role}>
            <Readiness v={v} offline={offline} compact />
            <div className="readyAction">
              <button className="stampButton" onClick={() => run({ op: "ready" })}>
                Tôi đã sẵn sàng
              </button>
            </div>
          </Instructions>
        </>
      ) : (
        <div className="dealPrompt">
          <p>Chạm vào lá bài để xem vai của bạn</p>
          <Readiness v={v} offline={offline} compact />
        </div>
      )}
    </div>
  );
}
