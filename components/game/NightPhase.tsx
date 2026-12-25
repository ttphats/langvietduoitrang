import { useLayoutEffect, useRef, useState } from "react";
import { Check, MoonStar } from "lucide-react";
import type { Command, Effect, Role, View } from "@/types/game";
import { roles } from "@/lib/roles";
import { Face } from "./Face";

type Props = {
  v: Pick<View, "me" | "players" | "turn" | "action" | "effects" | "note" | "copied">;
  run: (c: Command) => void;
};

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
            {seen[id] && <Face role={seen[id]} owner={id.startsWith(":") ? undefined : name} />}
          </span>
          {!id.startsWith(":") && !done && <span>{name}</span>}
        </button>
      ))}
    </div>
  );
}

function resetTableScroll(element: HTMLElement) {
  const dialog = element.closest("dialog");
  if (dialog) dialog.scrollTop = 0;
  else window.scrollTo(0, 0);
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
    const grid = table.current;
    if (!grid) return;
    if (!v.action) resetTableScroll(grid);
    if (!previous.current.size) return;
    // Measure the surviving cards together before starting any animations.
    const positions = Array.from(grid.querySelectorAll<HTMLElement>("[data-card]"), (button) => ({
      button,
      from: previous.current.get(button.dataset.card!),
      to: button.getBoundingClientRect(),
    }));
    previous.current.clear();
    for (const { button, from, to } of positions) {
      if (!from || !to.width) continue;
      button.animate(
        [
          {
            transformOrigin: "top left",
            transform: `translate3d(${from.left - to.left}px, ${from.top - to.top}px, 0) scale(${from.width / to.width})`,
          },
          { transformOrigin: "top left", transform: "translate3d(0, 0, 0) scale(1)" },
        ],
        { duration: v.action ? 240 : 460, easing: "cubic-bezier(.2,.78,.25,1)" },
      );
    }
  }, [v.action, middleStarted]);
  async function flip(id: string) {
    if (!v.action || pending || seen[id]) return;
    previous.current.clear();
    const firstMiddle = role === "seer" && !middleStarted && id.startsWith(":");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      table.current?.querySelectorAll<HTMLElement>("[data-card]").forEach((button) => {
        const key = button.dataset.card!;
        if (key === id || seen[key] || (firstMiddle && key.startsWith(":"))) {
          previous.current.set(key, button.getBoundingClientRect());
        }
      });
    }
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
            ? `Bạn là ${roles.wolf.name} đơn độc. Chạm một lá giữa bàn để lật xem.`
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
          ? role === "robber"
            ? "Không còn ai trong làng để ăn trộm lá bài."
            : "Không đủ hai người khác để đổi bài. Hãy chọn không tráo."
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
          {role === "robber" ? "Ăn trộm lá · " : "Tráo bài · "}
          {chosen.length}/{count}
        </button>
        {role !== "drunk" && (
          <button className="text" onClick={() => commit([])}>
            {role === "robber" ? "Không ăn trộm" : "Không tráo bài"}
          </button>
        )}
      </div>
    </>
  );
}

// Names stay in fixed seats. During a swap each back travels to the other seat
// before the recipient can see any card the server allowed them to inspect.
function ActionCards({ effect, me, turn, hidden, toggle }: {
  effect: Effect;
  me: string;
  turn: Role;
  hidden: boolean;
  toggle?: () => void;
}) {
  const { kind, targets, shown } = effect;
  if (!targets.length) return null;
  const swap = kind === "swap";
  const group = kind === "recognize" ? (turn === "mason" ? "mason" : "wolf") : undefined;
  return (
    <div className={"receipt " + kind + " " + (group ?? "") + (swap && turn === "robber" ? " steal" : "")}>
      {targets.map(({ id, name }, i) => {
        const destination = swap ? targets[1 - i].id : id;
        const face = shown?.[destination] ?? group;
        const Card = toggle ? "button" : "div";
        const description = [group && name, face && roles[face].name, "Úp bài"].filter(Boolean).join(" · ");
        return (
          <div className="seat" key={id}>
            <Card
              className="journey"
              onClick={toggle}
              aria-label={toggle ? (hidden ? "Xem lại" : description) : undefined}
            >
              <span className={"rotor" + (face ? " turns" : "")} aria-hidden={hidden}>
                <span className="cardBack" aria-hidden>
                  {swap && turn !== "robber" && <span className="stamp">{i === 0 ? "I" : "II"}</span>}
                </span>
                {face && <Face role={face} owner={group ? name : undefined} />}
              </span>
            </Card>
            {!group && !id.startsWith(":") && <b>{id === me ? "Bạn" : name}</b>}
          </div>
        );
      })}
    </div>
  );
}

export default function Night({ v, run }: Props) {
  const [hidden, setHidden] = useState(false);
  const toggle = () => setHidden((value) => !value);
  const count = v.effects?.length ?? 0;
  const looking =
    v.action === "wolf" ||
    v.action === "seer" ||
    v.action === "copy" ||
    (v.turn !== "awake" && v.effects?.some((e) => e.kind === "reveal"));
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (panel.current && (!looking || (v.copied && count === 1))) resetTableScroll(panel.current);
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
    revealed ||
    v.effects?.some((effect) => effect.kind === "recognize") ||
    (["drunk", "robber"].includes(role) &&
      !v.action &&
      v.effects?.some((e) => e.kind === "swap"));
  const hasResult = cardsOnly ? !v.action : v.note && !(looking && v.action === "wolf");
  const recognition =
    ["wolf", "mason", "minion", "awake"].includes(v.turn) &&
    !v.effects?.some((e) => e.kind === "pass" || (e.kind === "reveal" && v.turn === "wolf"));
  return (
    <>
      <div className="box stack awake" ref={panel}>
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
            toggle={toggle}
          />
        )}
        {hasResult && !(looking && revealed) && (
          <div className="stack center actionResult">
            <div className={"stack resultCards" + (hidden ? " concealed" : "")}>
              {v.effects?.map((effect, i) => (
                <ActionCards
                  key={i}
                  effect={effect}
                  me={v.me}
                  turn={role}
                  hidden={hidden}
                  toggle={v.action ? undefined : toggle}
                />
              ))}
              {!cardsOnly && (
                <aside key={count} className="secret" role="status">
                  {v.note}
                </aside>
              )}
            </div>
          </div>
        )}
        {v.action ? (
          !looking && <SwapPicker v={v} run={run} key={v.action} role={v.action} />
        ) : (
          <div className="finishNight">
            <button className="btn gold" onClick={() => run({ op: "finishTurn" })}>
              {recognition ? "Tôi đã xem xong" : "Hoàn thành lượt"}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
