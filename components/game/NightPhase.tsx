import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, Eye, EyeOff, MoonStar } from "lucide-react";
import type { Command, Effect, Role, View } from "@/types/game";
import { roles } from "@/lib/roles";
import { Face, Instructions } from "./RoleCard";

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
            {id === v.me ? " (bạn)" : offline.includes(id) ? " · mất kết nối" : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
export function Deal({ v, run, offline }: Props & { offline: string[] }) {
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
  async function ready() {
    setClosing(true);
    setOpen(false);
    window.scrollTo(0, 0);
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
        aria-describedby={open ? "my-role" : undefined}
      >
        <span className="rotor" id="my-role" aria-hidden={!open}>
          <span className="cardBack" />
          <Face role={role} large />
        </span>
      </button>
      {open ? (
        <>
          <h2 className="sr">{roles[role].name}</h2>
          <button className="text" onClick={() => setOpen(false)}>
            <EyeOff size={17} /> Úp bài tạm thời
          </button>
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

const center = ["Bên trái", "Chính giữa", "Bên phải"].map((name, i) => ({ id: ":" + (i + 1), name }));
function SightGrid({
  items,
  seen,
  pending,
  done,
  hidden,
  flip,
}: {
  items: View["players"];
  seen: Record<string, Role>;
  pending: string;
  done: boolean;
  hidden: boolean;
  flip: (id: string) => void;
}) {
  if (done) items = items.filter(({ id }) => seen[id]);
  if (!items.length) return null;
  return (
    <div className="nightTable sight" aria-live="polite">
      {items.map(({ id, name }) => (
        <button
          key={id}
          data-card={id}
          aria-label={
            hidden
              ? "Xem lại " + name
              : seen[id]
                ? name + " · " + roles[seen[id]].name + (done ? " · Úp bài" : "")
                : name
          }
          className={hidden ? "covered" : seen[id] ? "seen" : pending === id ? "lifting" : ""}
          disabled={!done && !!seen[id]}
          onClick={() => flip(id)}
        >
          <span className="rotor" aria-hidden={hidden}>
            <span className="cardBack" />
            {seen[id] && <Face role={seen[id]} />}
          </span>
          {!id.startsWith(":") && <span>{name}</span>}
        </button>
      ))}
    </div>
  );
}

function Look({
  v,
  run,
  role,
  hidden,
  toggle,
}: Props & { role: Role; hidden: boolean; toggle: () => void }) {
  const [pending, setPending] = useState("");
  const reveals = v.effects?.filter((e) => e.kind === "reveal") ?? [];
  const seen = Object.assign({}, ...reveals.map((e) => e.shown)) as Record<string, Role>;
  const middleStarted = center.some(({ id }) => seen[id]);
  const table = useRef<HTMLDivElement>(null);
  const previous = useRef(new Map<string, DOMRect>());
  useLayoutEffect(() => {
    if (v.action || !table.current || !previous.current.size) return;
    window.scrollTo(0, 0);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const button of table.current.querySelectorAll("button[data-card]")) {
        const from = previous.current.get(button.getAttribute("data-card")!);
        if (!from) continue;
        const to = button.getBoundingClientRect();
        button.animate(
          [
            {
              transformOrigin: "top left",
              transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width})`,
            },
            { transformOrigin: "top left", transform: "none" },
          ],
          { duration: 510, easing: "cubic-bezier(.22,.06,.2,1)" },
        );
      }
    }
    previous.current.clear();
  }, [v.action]);
  async function flip(id: string) {
    if (!v.action || pending || seen[id]) return;
    previous.current.clear();
    table.current?.querySelectorAll("button[data-card]").forEach((button) => {
      previous.current.set(button.getAttribute("data-card")!, button.getBoundingClientRect());
    });
    setPending(id);
    try {
      await run({ op: "act", action: v.action, choices: [id] });
    } finally {
      setPending("");
    }
  }
  const gridProps = { seen, pending, done: !v.action, hidden, flip: v.action ? flip : toggle };
  const players = v.action ? v.players.filter((p) => p.id !== v.me) : reveals.flatMap((e) => e.targets);
  return (
    <div ref={table} className={"stack lookTable" + (v.action ? "" : " focused")}>
      {v.action && (
        <p>
          {role === "wolf"
            ? "Bạn là Sói đơn độc. Chạm một lá giữa bàn để lật xem."
            : role === "copy"
              ? "Chạm lá của một người để xem và sao chép vai của họ."
              : middleStarted
                ? "Chạm một lá giữa bàn nữa để xem."
                : "Chạm lá của một người hoặc lật lần lượt hai lá giữa bàn."}
        </p>
      )}
      {role !== "copy" && <SightGrid {...gridProps} items={center} />}
      {role !== "wolf" && !middleStarted && <SightGrid {...gridProps} items={players} />}
      {v.action && role !== "copy" && !middleStarted && (
        <button className="text" onClick={() => run({ op: "act", action: v.action, choices: [] })}>
          Không xem bài
        </button>
      )}
    </div>
  );
}

function SwapPicker({ v, run, role }: Props & { role: Role }) {
  const [selected, setSelected] = useState<string[]>([]);
  const count = role === "trouble" ? 2 : 1;
  const items = role === "drunk" ? center : v.players.filter((p) => p.id !== v.me);
  const chosen = items.map((p) => p.id).filter((id) => selected.includes(id));
  function choose(id: string) {
    const current = selected.filter((key) => chosen.includes(key));
    setSelected(current.includes(id) ? current.filter((x) => x !== id) : [...current, id].slice(-count));
  }
  const commit = (choices: string[]) => run({ op: "act", action: role, choices });
  return (
    <>
      <p>
        {items.length < count
          ? "Không đủ hai người khác để đổi bài. Hãy chọn không tráo."
          : roles[role].skill}
      </p>
      <div className="nightTable">
        {items.map(({ id, name }) => (
          <button
            key={id}
            aria-label={name}
            aria-pressed={chosen.includes(id)}
            onClick={() => choose(id)}
          >
            <span className="cardBack">
              {chosen.includes(id) && (
                <span className="stamp">
                  <Check size={17} />
                </span>
              )}
            </span>
            {role !== "drunk" && <span>{name}</span>}
          </button>
        ))}
      </div>
      <div className="sticky stack">
        <button className="btn gold" disabled={chosen.length !== count} onClick={() => commit(chosen)}>
          Tráo bài · {chosen.length}/{count}
        </button>
        {role !== "drunk" && (
          <button className="text" onClick={() => commit([])}>
            Không tráo bài
          </button>
        )}
      </div>
    </>
  );
}

// Names stay in fixed seats. During a swap each back travels to the other seat
// before the recipient can see any card the server allowed them to inspect.
function ActionCards({ effect, me, turn }: { effect: Effect; me: string; turn: Role }) {
  const { kind, targets, shown } = effect;
  if (!targets.length) return null;
  const swap = kind === "swap";
  const group = kind === "recognize" ? (turn === "mason" ? "mason" : "wolf") : undefined;
  return (
    <div className={"receipt " + kind + " " + (group ?? "")}>
      {targets.map(({ id, name }, i) => {
        const destination = swap ? targets[1 - i].id : id;
        const face = shown?.[destination] ?? group;
        return (
          <div className="seat" key={id}>
            <div className="journey">
              <div className={"rotor" + (face ? " turns" : "")}>
                <span className="cardBack" aria-hidden>
                  {swap && <span className="stamp">{i === 0 ? "I" : "II"}</span>}
                </span>
                {face && <Face role={face} />}
              </div>
            </div>
            {!id.startsWith(":") && <b>{id === me ? "Bạn" : name}</b>}
          </div>
        );
      })}
    </div>
  );
}

export default function Night({ v, run }: Props) {
  const [hidden, setHidden] = useState(false);
  const count = v.effects?.length ?? 0;
  const looking =
    v.action === "wolf" ||
    v.action === "seer" ||
    v.action === "copy" ||
    (v.turn !== "awake" && v.effects?.some((e) => e.kind === "reveal"));
  useEffect(() => {
    if (!looking || (v.copied && count === 1)) window.scrollTo(0, 0);
  }, [count, looking, v.copied]);
  if (!v.turn)
    return (
      <div className="sleeping center stack" role="status">
        <MoonStar size={42} />
        <h2>Làng đang ngủ…</h2>
      </div>
    );
  const role = v.copied ?? v.turn;
  const revealed = v.effects?.some((e) => e.kind === "reveal");
  const cardsOnly =
    !!revealed || (role === "drunk" && !v.action && v.effects?.some((e) => e.kind === "swap"));
  const recognition =
    ["wolf", "mason", "minion", "awake"].includes(v.turn) &&
    !v.effects?.some((e) => e.kind === "pass" || (e.kind === "reveal" && v.turn === "wolf"));
  return (
    <>
      <div className="box stack awake">
        <div className="inline">
          <Face role={role} />
          <div>
            <small>{v.turn === "copy" && v.copied ? "Vai bạn sao chép" : "Đến lượt bạn"}</small>
            <h2>{roles[role].name}</h2>
          </div>
        </div>
        {looking && (
          <Look
            v={v}
            run={run}
            role={role}
            key={role}
            hidden={hidden}
            toggle={() => setHidden(!hidden)}
          />
        )}
        {(cardsOnly ? !v.action : v.note && !(looking && v.action === "wolf")) && (
          <div className="stack center actionResult">
            {!hidden && (
              <>
                {!(looking && revealed) &&
                  v.effects?.map((effect, i) => (
                    <ActionCards key={i} effect={effect} me={v.me} turn={v.turn!} />
                  ))}
                {!cardsOnly && (
                  <aside key={count} className="secret" role="status">
                    {v.note}
                  </aside>
                )}
              </>
            )}
            {!v.action && (
              <button className="text" onClick={() => setHidden(!hidden)}>
                {hidden ? (
                  <>
                    <Eye size={18} /> Xem lại
                  </>
                ) : (
                  <>
                    <EyeOff size={18} /> Ẩn thông tin
                  </>
                )}
              </button>
            )}
          </div>
        )}
        {v.action ? (
          !looking && <SwapPicker v={v} run={run} key={v.action} role={v.action} />
        ) : (
          <button className="btn gold" onClick={() => run({ op: "finishTurn" })}>
            {recognition ? "Tôi đã xem xong" : "Hoàn thành lượt"}
          </button>
        )}
      </div>
    </>
  );
}
