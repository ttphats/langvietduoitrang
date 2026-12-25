import { useId, useRef, useState, type ReactNode } from "react";
import { roles, goals, advanced } from "@/lib/roles";
import type { Role } from "@/types/game";

const sections = ["Nhiệm vụ", "Cách thắng", "Ví dụ"];

// Small woodcuts printed on the three chapter tabs.
function Print({ page }: { page: number }) {
  return (
    <svg viewBox="0 0 48 36" fill="currentColor" aria-hidden>
      {page === 0 ? (
        <>
          <path d="M35 2a14 14 0 1 0 10 20Q27 26 35 2ZM2 34Q20 29 46 33v2H2ZM9 32 14 4l2-1-4 29Zm7 0 4-20 2-2-3 22Z" />
          <path d="M14 10Q7 9 3 1q9 2 11 9Zm0 2Q22 2 28 3q-4 6-14 9Zm-2 7Q3 17 1 10q8 2 11 9Zm0 1Q17 13 25 14q-6 6-13 6Zm-1 4Q4 22 2 30q6-1 9-6Zm8-3q9 1 10 9-8-5-10-9Z" />
        </>
      ) : page === 1 ? (
        <>
          <path d="M2 35v-2h44v2ZM7 31V20h4v11Zm10 0V20h3v11Zm11 0V20h3v11Zm9 0V20h4v11ZM1 13q10 5 17-4h12q7 9 17 4l-6 6H7Zm22-5V0h2v8Zm3-8 13 3-13 4Z" />
          <path d="M13 31v-9h2v9Zm20 0v-9h2v9ZM2 21h3v9H2Zm41 0h3v9h-3Z" />
        </>
      ) : (
        <>
          <path fillRule="evenodd" d="M4 9h29l-3 5H10l4 14h23l-2-7 4-4 3 12q1 5-5 5H11L6 15Q0 14 4 9Zm2 1a2 2 0 1 0 .1 4A2 2 0 0 0 6 10Zm8 19a2 2 0 1 0 .1 4A2 2 0 0 0 14 29Z" />
          <path d="m28 18 15-17 3 2-15 18Zm-2 0 4 4q-2 4-10 4 3-1 6-8Zm-12-2h10l-2 2h-8Zm1 4h5l-2 2h-3Z" />
        </>
      )}
    </svg>
  );
}

export function Instructions({ role, children }: { role: Role; children?: ReactNode }) {
  const [page, setPage] = useState(0);
  const [folded, setFolded] = useState(false);
  const startY = useRef<number | null>(null);
  const id = useId();
  const r = roles[role];
  return (
    <section className={"lesson" + (folded ? " folded" : "")}>
      <button
        className="scrollHandle"
        aria-expanded={!folded}
        aria-controls={id}
        aria-label={folded ? "Mở mật chỉ" : "Thu gọn mật chỉ"}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          startY.current = e.clientY;
        }}
        onPointerCancel={() => { startY.current = null; }}
        onPointerUp={(e) => {
          if (!e.isPrimary || startY.current === null) return;
          const delta = e.clientY - startY.current;
          startY.current = null;
          if (Math.abs(delta) > 24) setFolded(delta > 0);
          else setFolded((value) => !value);
        }}
        onClick={(e) => { if (e.detail === 0) setFolded((value) => !value); }}
      >
        <span>Mật chỉ</span>
      </button>
      <div id={id} hidden={folded}>
        <div className="chapters" role="group" aria-label="Hướng dẫn vai">
          {sections.map((title, i) => (
            <button key={title} aria-pressed={page === i} onClick={() => setPage(i)}>
              <Print page={i} />{title}
            </button>
          ))}
        </div>
        <div className="chapter" key={page} aria-live="polite" tabIndex={0}>
          {page === 0 && <p>{r.skill}</p>}
          {page === 1 && (
            <>
              <p>{goals[r.team]}</p>
              {r.team === "village" && <p>Nếu không có Lang Nhân trong làng, phe Dân thắng khi không ai bị loại.</p>}
              <p>Phe của bạn được tính theo lá cuối đêm. Lá ở giữa bàn và ghế trống không tính thắng thua.</p>
            </>
          )}
          {page === 2 && (
            <>
              <p>{r.example}</p>
              <p><strong>Lưu ý</strong> · {advanced[role]}</p>
            </>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}
