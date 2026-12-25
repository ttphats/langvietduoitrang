import type { CSSProperties } from "react";
import { roles } from "@/lib/roles";
import type { Result } from "@/types/game";
import { Swallows } from "./VillageSky";

function StrawMan({ index }: { index: number }) {
  // All parts share the time the arrow reaches the chest. The stake stays fixed.
  const style = { "--impact": 0.86 + index * 0.25 + "s" } as CSSProperties;
  return (
    <svg className="strawMan" viewBox="0 0 200 212" style={style} aria-hidden>
      <g stroke="#351f13" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M94 85h12l-2 125H93Z" fill="#70401e" />
        <path d="M98 124l-1 72" stroke="#d59b4f" />
        <g className="strawBody">
          <path d="M12 84L189 79v7L12 91Z" fill="#a76c35" />
          <path
            fill="#e8aa45"
            d="M80 120l-16 52 13-11-2 14 9-9 4 11 7-14 7 15 4-16 8 13 3-13 14 10-10-48zM39 81L7 74l9 9-12 3 10 3-7 10 36-8zM159 75l34-6-9 9 13 5-13 2 8 9-33-6z"
          />
          <path d="M83 148l-3 11m9-10-3 15m10-8-1-6m14 12-2-11m8-1 6 10M10 86l22 1m156-6-21 2" stroke="#985322" strokeWidth="2" />
          <path d="M26 76l45-4 17-6h23l17 5 44-2-6 38-34-6 7 54-27-5-10 5-9-6-12 7-17-5 6-49-36 11z" fill="#234e57" />
          <path d="M71 75l-8 21-15 6 20-3m60-24 6 18 20 7-22-1m-51 29-10 20 13-4 12 5 4-25 11 19 20 6-10-28" fill="#132f36" strokeWidth="2" />
          <path d="M30 77l7 31m128-37-5 31M79 75l23 34 19-35" stroke="#edcd87" strokeWidth="4" fill="none" />
          <path d="M72 119q28 7 57-2l2 11q-30 7-60 0z" fill="#bd411f" />
          <path d="M73 124q27 7 56-2" stroke="#f6ad51" strokeWidth="2" fill="none" />
          <path d="M84 63L60 57l5 10-23 4 29 5 16-5 21 10 14-17z" fill="#c94120" />
          <g className="strawHead">
            <path d="M68 42l5 13-8 8 13-2 1 10 8-6 9 7 13-5 13 3-2-6 16 1-9-9 7-19z" fill="#c77d30" />
            <path d="M74 39q1 30 27 31 25 0 26-33l-27-13z" fill="#f2c46d" />
            <path d="M81 43l4 12m21-11 5 18m9-17-2 12m-19-9v14" stroke="#ba712c" strokeWidth="1.6" />
            <path d="M86 46l6 4m-6 1 6-6m15 0 6 5m-6 0 6-6m-22 13q8 6 17 0m-12 0-2 5m9-5 1 5" fill="none" />
            <g className="strawHat">
              <path d="M45 43Q69 24 99 8l58 32q-44 12-112 3z" fill="#e8a441" />
              <path d="M56 39l43-30 43 29M76 41l23-32-6 32m12 0L99 9l24 32M68 31q28 5 64-1M84 20q16 4 31 0" fill="none" stroke="#94511e" strokeWidth="1.6" />
              <path d="M45 43q56-9 112-3-44 12-112 3z" fill="#75411e" />
              <path d="M52 40q51-8 96-3" stroke="#ffe694" fill="none" />
            </g>
          </g>
          <g className="arrowFlight">
            <g className="arrowShaft">
              <path d="M-4 126l102-22" strokeWidth="6" />
              <path d="M-4 126l102-22" strokeWidth="2" stroke="#ffdc87" />
              <path d="M1 125l-11-7 28-6 11 7-7 11-27 6z" fill="#b82f16" />
              <path d="M-4 126l30-7" strokeWidth="2" />
              <path d="M87 101l15 2-12 8z" fill="#cbc8ae" />
            </g>
          </g>
        </g>
      </g>
      <g className="chaff" strokeLinecap="round">
        {Array.from({ length: 13 }, (_, i) => (
          <g transform={"rotate(" + (i * 137) + " 100 104)"} key={i}>
            <path d="M100 98v-10" stroke={i % 2 ? "#fff0a9" : "#eb971f"} strokeWidth={i % 3 + 2} />
          </g>
        ))}
      </g>
    </svg>
  );
}

export default function Verdict({ result }: { result: Result }) {
  const fallen = result.players.filter(({ id }) => result.killed.includes(id));
  const groups = Math.max(1, Math.ceil(fallen.length / 3));
  const perRow = Math.ceil(fallen.length / groups);
  return (
    <>
      {fallen.length ? (
        Array.from({ length: groups }, (_, row) => (
          <div className="riceField" key={row}>
            {fallen.slice(row * perRow, (row + 1) * perRow).map(({ id, name }, i) => (
              <div className="effigy" key={id}>
                <StrawMan index={row * perRow + i} />
                <div className="effigyLabel">
                  <strong>{name}</strong>
                  <span>{roles[result.final[id]].name}</span>
                </div>
              </div>
            ))}
          </div>
        ))
      ) : (
        <div className="riceField spared">
          <Swallows />
          <h2>Không ai bị loại</h2>
        </div>
      )}
    </>
  );
}
