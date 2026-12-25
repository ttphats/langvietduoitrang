import { useId, useState, type MouseEvent, type ReactNode } from "react";
import { Eye, EyeOff, MoonStar } from "lucide-react";
import type { Command, View } from "@/types/game";
import { roles } from "@/lib/roles";
import { Face } from "./Face";
import { Instructions } from "./Instructions";

type Props = { v: View; run: (c: Command) => void };
function Readiness({ v, offline }: { v: View; offline: string[] }) {
  const waiting = v.players.filter((p) => !v.ready.includes(p.id));
  return (
    <section className="readiness" aria-live="polite">
      <div className="row">
        <strong>Đang chờ</strong>
        <span>
          {v.ready.length}/{v.players.length} đã sẵn sàng
        </span>
      </div>
      <div className="readyMeter" aria-hidden>
        {v.players.map((p, i) => (
          <i key={p.id} className={i < v.ready.length ? "lit" : ""} />
        ))}
      </div>
      <ul>
        {waiting.map(({ id, name }) => (
          <li key={id} className={id === v.me ? "mySeat" : ""}>
            {name}
            {id === v.me && name !== "Bạn" ? " (bạn)" : offline.includes(id) ? " · mất kết nối" : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
export function Deal({ v, run, offline, children }: Props & { offline: string[]; children?: ReactNode }) {
  const roleId = useId();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  if (v.ready.includes(v.me))
    return (
      <section className="box stack readyScene">
        <div className="center stack">
          <MoonStar size={38} />
          <h2>Bạn đã sẵn sàng!</h2>
          <p>Giữ kín vai của bạn. Đêm sẽ bắt đầu khi mọi người đều sẵn sàng.</p>
        </div>
        <Readiness v={v} offline={offline} />
      </section>
    );
  const role = v.mine!;
  async function ready(event: MouseEvent<HTMLButtonElement>) {
    setClosing(true);
    setOpen(false);
    (event.currentTarget.closest("dialog") ?? window).scrollTo(0, 0);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      await new Promise((resolve) => setTimeout(resolve, 420));
    await run({ op: "ready" });
    setClosing(false);
  }
  return (
    <div className={"guide dealt" + (open ? " opened" : "") + (closing ? " closing" : "")}>
      <button
        className="discovery"
        disabled={closing}
        onClick={() => setOpen(!open)}
        aria-label={open ? "Úp bài" : "Lật lá bài"}
        aria-describedby={open ? roleId : undefined}
      >
        <span className="rotor" id={roleId} aria-hidden={!open}>
          <span className="cardBack" />
          <Face role={role} large />
        </span>
      </button>
      {open ? (
        <>
          <h2 className="sr">{roles[role].name}</h2>
          <div className="dealActions">
            <button className="text" onClick={() => setOpen(false)} aria-label="Úp bài tạm thời">
              <EyeOff size={17} /> Úp bài
            </button>
            {children}
          </div>
          <Instructions role={role} />
          <Readiness v={v} offline={offline} />
          <div className="readyAction">
            <small>Khi tất cả sẵn sàng, đêm sẽ bắt đầu.</small>
            <button className="btn gold" onClick={ready}>
              Tôi đã hiểu nhiệm vụ, sẵn sàng!
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="center">
            <button className="text prompt" disabled={closing} onClick={() => setOpen(true)}>
              <Eye size={19} />
              Chạm để khám phá vai của bạn
            </button>
            <small>Chỉ mình bạn được thấy lá bài này.</small>
          </div>
          <Readiness v={v} offline={offline} />
        </>
      )}
    </div>
  );
}
