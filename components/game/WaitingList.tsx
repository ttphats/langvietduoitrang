import { useState } from "react";
import type { Member } from "@/types/game";

export function WaitingList({ players, offline }: { players: Member[]; offline: string[] }) {
  const [expanded, setExpanded] = useState(false);
  if (!players.length) return null;
  const full = players.map(({ id, name }) => name + (offline.includes(id) ? " (mất kết nối)" : "")).join(", ");
  const preview = players.slice(0, 3).map((p) => p.name).join(", ");
  const long = preview !== full || full.length > 16;
  const text = "Đang đợi " + (expanded || preview === full ? full : preview + "…");
  return (
    <div className="waitingLine" role="status">
      {long ? (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {text}
        </button>
      ) : text}
    </div>
  );
}
