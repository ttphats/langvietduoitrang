import { useState } from "react";
import { Eye, MoonStar } from "lucide-react";
import type { Command, View } from "@/types/game";
import { roles } from "@/lib/roles";
import { Face, Guide } from "./RoleCard";
import { Targets } from "./PlayerCard";

type Props = { v: View; run: (c: Command) => void };
export function Deal({ v, run }: Props) {
  const [open, setOpen] = useState(false);
  if (v.ready.includes(v.me))
    return (
      <section className="box center stack">
        <MoonStar />
        <h2>Đã ghi nhớ vai</h2>
        <p>
          {v.ready.length}/{v.players.length} người đã sẵn sàng. Hãy giữ bí mật lá của bạn.
        </p>
      </section>
    );
  return open ? (
    <>
      <section className="flip">
        <Guide role={v.mine!} />
      </section>
      <button className="btn gold" onClick={() => run({ op: "ready" })}>
        Đã nhớ vai · Úp bài
      </button>
    </>
  ) : (
    <section className="center stack">
      <button className="back" onClick={() => setOpen(true)}>
        <span className="cardBack" aria-hidden />
        <Eye />
        Chạm để xem vai
      </button>
      <p>Chỉ mình bạn được thấy lá bài này.</p>
    </section>
  );
}
export default function Night({ v, run }: Props) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [middle, setMiddle] = useState(false);
  const [hidden, setHidden] = useState(false);
  const role = v.action;
  const table = role === "wolf" || role === "drunk" || (role === "seer" && middle);
  const count = role === "trouble" || (role === "seer" && middle) ? 2 : 1;
  const items = table
    ? [":1", ":2", ":3"].map((id, i) => ({ id, name: "Lá giữa " + (i + 1) }))
    : v.players.filter((p) => p.id !== v.me);
  const choose = (id: string) =>
    setChosen((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id].slice(-count),
    );
  const turn = roles[v.turn!];
  if (!role && !v.note) return (
    <div className="sleeping center stack">
      <h2>Đang gọi</h2>
      <Face role={v.turn!}/>
      <p className="hint">Hãy chờ đến lượt của bạn. Hệ thống sẽ tự gọi vai tiếp theo.</p>
    </div>
  )
  return (
    <>
      <div className="box stack awake">
        <div className="inline">
          <Face role={v.turn!} />
          <div>
            <small>Đang gọi</small>
            <h2>{turn.name}</h2>
          </div>
        </div>
        {v.note && (
          <>
            {!hidden && <aside className="secret">{v.note}</aside>}
            {!role && (
              <button className="text" onClick={() => setHidden(!hidden)}>
                {hidden ? "Xem lại" : "Ẩn thông tin"}
              </button>
            )}
          </>
        )}
        {role && (
          <>
            <h3>Đến lượt bạn · {roles[role].name}</h3>
            <p>{roles[role].skill}</p>
            {role === "seer" && (
              <div className="people">
                {["Xem một người", "Xem hai lá giữa"].map((t, i) => (
                  <button
                    key={t}
                    className="target"
                    aria-pressed={middle === !!i}
                    onClick={() => {
                      setChosen([]);
                      setMiddle(!!i);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
            {table ? (
              <div className="centerCards">
                {items.map((item) => (
                  <button
                    key={item.id}
                    aria-pressed={chosen.includes(item.id)}
                    onClick={() => choose(item.id)}
                  >
                    <span className="cardBack" aria-hidden />
                    {item.name}
                  </button>
                ))}
              </div>
            ) : (
              <Targets items={items} chosen={chosen} choose={choose} />
            )}
            <div className="sticky stack">
              <button
                className="btn gold"
                disabled={chosen.length !== count}
                onClick={() => run({ op: "act", action: role, choices: chosen })}
              >
                Xác nhận · {chosen.length}/{count}
              </button>
              {role !== "drunk" && role !== "copy" && (
                <button className="text" onClick={() => run({ op: "act", action: role, choices: [] })}>
                  Bỏ qua lượt
                </button>
              )}
            </div>
          </>
        )}
      </div>
      <p className="center">Hệ thống tự chuyển lượt khi hết giờ.</p>
    </>
  );
}

