import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoonStar, RotateCcw, Sunrise } from "lucide-react";
import { nightView } from "@/lib/night";
import { practiceScenarios, practiceStep, startPractice } from "@/lib/nightPractice";
import { advanced, mission, roles } from "@/lib/roles";
import type { Command, Role } from "@/types/game";
import Modal from "../ui/Modal";
import Night from "./NightPhase";

export function PracticeButton({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button className="btn gold" onClick={() => setOpen(true)}>
        <MoonStar aria-hidden /> Thử lượt đêm
      </button>
      {open &&
        createPortal(
          <Modal title="Thử lượt đêm" onClose={close}>
            <Practice role={role} close={close} />
          </Modal>,
          document.body,
        )}
    </>
  );
}

function Practice({ role, close }: { role: Role; close: () => void }) {
  const [alternate, setAlternate] = useState(false);
  const [round, setRound] = useState(0);
  const [state, setState] = useState(() => startPractice(role));
  const root = useRef<HTMLDivElement>(null);
  const scenarios = practiceScenarios[role];
  const done = state.phase === "day";
  const current = state.copied ?? role;
  useLayoutEffect(() => {
    const dialog = root.current?.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
  }, [round, done]);

  const run = (command: Command) => setState((old) => practiceStep(old, command));
  function restart(next = alternate) {
    setAlternate(next);
    setState(startPractice(role, next));
    setRound(round + 1);
  }

  return (
    <div ref={root} className="practice night stack">
      <small>Bàn mẫu · Không ảnh hưởng tới ván thật</small>
      {scenarios && (
        <div className="scenarios" role="group" aria-label="Tình huống">
          {scenarios.map((label, index) => (
            <button
              key={label}
              aria-pressed={alternate === (index === 1)}
              onClick={() => restart(index === 1)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {done ? (
        <section className="box stack center" role="status">
          <Sunrise size={36} aria-hidden />
          <h2>Trời sáng rồi!</h2>
          <p>{state.notes.me ?? mission[current]}</p>
          <aside>{advanced[current]}</aside>
          <button className="btn gold" onClick={() => restart()}>
            <RotateCcw size={18} aria-hidden /> Thử lại
          </button>
        </section>
      ) : (
        <>
          <Night
            key={round + "-" + state.turn}
            v={nightView(state, "me")}
            run={run}
          />
          {!state.turn && (
            <div className="center stack">
              <p>{roles[role].name} ngủ suốt đêm. Bạn không cần chọn hay lật lá nào.</p>
              <button className="btn gold" onClick={() => run({ op: "finishTurn" })}>
                <Sunrise aria-hidden /> Đến sáng
              </button>
            </div>
          )}
        </>
      )}
      <div className="row">
        <button className="text" onClick={close}>Về hướng dẫn</button>
        {!done && (
          <button className="text" onClick={() => restart()}>
            <RotateCcw size={16} aria-hidden /> Làm lại
          </button>
        )}
      </div>
    </div>
  );
}
