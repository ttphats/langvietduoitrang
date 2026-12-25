import { useEffect } from "react";
import type { Phase } from "@/types/game";

const councilImages = ["/chieu-san-dinh.webp", "/dan-hop-lang.webp"];
const verdictImages = ["/dong-lua.webp"];

export function useSceneImages(phase?: Phase) {
  const upcoming = phase === "deal" || phase === "night" ? councilImages
    : phase === "day" || phase === "vote" ? verdictImages : undefined;

  useEffect(() => {
    // Decode CSS backgrounds during the preceding phase without blocking play.
    for (const src of upcoming ?? []) {
      const image = new Image();
      image.fetchPriority = "low";
      image.src = src;
      void image.decode().catch(() => {
        // CSS can retry the request when the scene appears.
      });
    }
  }, [upcoming]);
}

export function Swallows() {
  return (
    <div className="swallows" aria-hidden>
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 50 34" fill="currentColor">
          <path d="M9 18q9-4 18-3 5-6 11 0l6 2-8 1q-6 6-17 2L3 25l8-7-9-5z" />
          <path className="wing" d="M27 18Q20 6 1 1l9 8-3-1 13 11z" />
        </svg>
      ))}
    </div>
  );
}

export function VillageSky({ phase }: { phase: Phase }) {
  const day = phase === "day" || phase === "vote";
  return (
    <div className="sky" aria-hidden>
      {day && (
        <>
          <div className="sunrise" />
          <Swallows />
        </>
      )}
      {phase === "night" && (
        <div className="moonPond">
          <div className="shootingStar" />
          <div className="water">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} style={{
                left: (i * 37) % 94 + "%",
                top: (i * 29) % 95 + "%",
                animationDelay: -i * 0.7 + "s",
              }} />
            ))}
          </div>
          {Array.from({ length: 18 }, (_, i) => (
            <i key={i} className="firefly" style={{
              left: (i * 43) % 98 + "%",
              top: 31 + ((i * 23) % 66) + "%",
              animationDelay: -i * 1.9 + "s",
              animationDuration: 5 + (i % 5) + "s",
            }} />
          ))}
        </div>
      )}
    </div>
  );
}
