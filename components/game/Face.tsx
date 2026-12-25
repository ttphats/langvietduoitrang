import { mission, roles, teams } from "@/lib/roles";
import type { Role } from "@/types/game";

export function Face({ role, count, large = false }: { role: Role; count?: number; large?: boolean }) {
  const r = roles[role];
  return (
    <span className={"face " + r.team + (large ? " full" : "")}>
      <span
        className="print"
        aria-hidden
        style={{
          backgroundPosition: ((r.tile % 4) * 100) / 3 + "% " + Math.floor(r.tile / 4) * 50 + "%",
        }}
      />
      <span className="caption">
        {large && <small>{teams[r.team]}</small>}
        <span className="cardName">{r.name}</span>
        {large && (
          <span className="skill">
            <span>Nhiệm vụ của bạn</span>
            {mission[role]}
          </span>
        )}
      </span>
      {!!count && <span className="stamp">×{count}</span>}
    </span>
  );
}
