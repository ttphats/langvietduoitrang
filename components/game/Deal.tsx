import { useId, useState, type MouseEvent, type ReactNode } from "react";
import { Check, MoonStar, UsersRound } from "lucide-react";
import type { Command, View } from "@/types/game";
import { roles } from "@/lib/roles";
import { Face } from "./Face";
import { Instructions } from "./Instructions";

type Props = { v: View; run: (c: Command) => void };
function Readiness({ v, offline }: { v: View; offline: string[] }) {
  const waiting = v.players.filter((p) => !v.ready.includes(p.id));
  const onlyMe = waiting.length === 1 && waiting[0].id === v.me;
  return (
    <section className="readiness" aria-live="polite">
      <div className="row">
        <strong><UsersRound size={17} aria-hidden /> Sẵn sàng</strong>
        <span>
          {v.ready.length}/{v.players.length} người
        </span>
      </div>
      <div className="readyMeter" aria-hidden>
        {v.players.map((p, i) => (
          <i key={p.id} className={i < v.ready.length ? "lit" : ""} />
        ))}
      </div>
      {onlyMe ? (
        <small>Cả làng đang chờ bạn.</small>
      ) : (
        <ul aria-label="Đang chờ">
          {waiting.map(({ id, name }) => (
            <li key={id} className={id === v.me ? "mySeat" : ""}>
              {name}
              {id === v.me && name !== "Bạn" ? " (bạn)" : offline.includes(id) ? " · mất kết nối" : ""}
            </li>
          ))}
        </ul>
      )}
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
          {children && <div className="dealActions">{children}</div>}
          <Instructions role={role} />
          <div className="dealStatus">
            <Readiness v={v} offline={offline} />
            <div className="readyAction">
              <button className="btn gold" onClick={ready}>
                <Check size={20} aria-hidden /> Tôi đã sẵn sàng
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="center">
            <p className="prompt">Chạm vào lá bài để xem vai của bạn</p>
            <small>Chỉ mình bạn được thấy lá bài này.</small>
          </div>
          <Readiness v={v} offline={offline} />
        </>
      )}
    </div>
  );
}
