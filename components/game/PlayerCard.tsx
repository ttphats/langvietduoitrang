import { Crown, X, Check } from "lucide-react";
import type { Member, View } from "@/types/game";
export function Players({
  v,
  remove,
  offline = [],
}: {
  v: View;
  remove?: (id: string) => void;
  offline?: string[];
}) {
  return (
    <div className="people">
      {v.players.map((p, i) => (
        <div key={p.id} className="person">
          <span className="num">{i + 1}</span>
          <span>
            {p.name}
            {p.id === v.me && p.name !== "Bạn" ? " (bạn)" : ""}
            {offline.includes(p.id) && <small>Mất kết nối</small>}
          </span>
          {p.id === v.host ? (
            <Crown aria-label="Chủ phòng" color="var(--gold)" />
          ) : (
            remove && (
              <button
                className="icon"
                onClick={() => remove(p.id)}
                aria-label={"Mời " + p.name + " ra khỏi phòng"}
              >
                <X size={17} />
              </button>
            )
          )}
        </div>
      ))}
    </div>
  );
}
export function Targets({
  items,
  chosen,
  choose,
  illustrated = false,
}: {
  items: Member[];
  chosen: string[];
  choose: (id: string) => void;
  illustrated?: boolean;
}) {
  return (
    <div className={"people" + (illustrated ? " illustratedTargets" : "")}>
      {items.map((p, i) => (
        <button
          className="target"
          aria-pressed={chosen.includes(p.id)}
          key={p.id}
          onClick={() => choose(p.id)}
        >
          {illustrated && (
            <span
              className="villager targetPortrait"
              aria-hidden
              style={{
                backgroundPosition: ((i % 4) * 100) / 3 + "% " + (Math.floor(i / 4) % 3) * 50 + "%",
              }}
            />
          )}
          <span className="targetName">{p.name}</span>
          {chosen.includes(p.id) && (illustrated ? <span className="villageSeal" aria-hidden /> : <Check size={17} />)}
        </button>
      ))}
    </div>
  );
}
