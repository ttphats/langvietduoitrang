"use client";

import HomeLink from "../ui/HomeLink";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, Play, RotateCcw, Sunrise } from "lucide-react";
import { view, type State } from "@/lib/gameEngine";
import { guestReady, guestVote, practiceClues, practiceScenarios, practiceStep, startPractice } from "@/lib/nightPractice";
import { allRoles, phases, roles } from "@/lib/roles";
import type { Command, Role } from "@/types/game";
import Modal from "../ui/Modal";
import { Face } from "./Face";
import { VillageSky } from "./VillageSky";
import { Deal } from "./Deal";
import Night from "./NightPhase";
import Day from "./DiscussionPhase";
import Vote from "./VotingPhase";
import Reveal from "./RevealPhase";

const dealPractice = (role: Role, alternate = false) => startPractice(role, alternate, "deal");
const steps = ["deal", "night", "day", "vote", "result"];

export default function Practice({ initialRole, close }: { initialRole: Role; close?: () => void }) {
  const [role, setRole] = useState(initialRole);
  const [alternate, setAlternate] = useState(false);
  const [round, setRound] = useState(0);
  const [state, setState] = useState<State | null>(() => close ? dealPractice(initialRole) : null);
  const root = useRef<HTMLDivElement>(null);
  const v = state && view(state, "me", "DEMO");
  const phase = v?.phase ?? "lobby";
  const title = v ? phases[phase] : "Chọn vai của bạn";
  const status = v ? "Ván mẫu · Bước " + (steps.indexOf(phase) + 1) + "/5" : "Chơi thử một ván";
  const scenarios = practiceScenarios[role];

  useLayoutEffect(() => {
    const dialog = root.current?.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
    else window.scrollTo(0, 0);
  }, [round, phase, v?.turn]);

  useEffect(() => {
    if (!state) return;
    const waiting = state.phase === "deal" && state.ready.includes("me");
    if (!waiting && !(state.phase === "vote" && state.votes.me)) return;
    const advance = waiting ? guestReady : guestVote;
    const timer = setTimeout(() => setState((old) => old === state ? advance(state) : old), waiting ? 1400 : 480);
    return () => clearTimeout(timer);
  }, [state]);

  function start() {
    setState(dealPractice(role, alternate));
    setRound((n) => n + 1);
  }

  function run(command: Command) {
    if (command.op === "again") return start();
    // Ignore delayed card animations belonging to a previous attempt.
    setState((old) => old && old === state ? practiceStep(old, command) : old);
  }

  const choices = scenarios && (
    <div className="scenarios" role="group" aria-label="Tình huống">
      {scenarios.map((label, i) => (
        <button
          key={label}
          aria-pressed={alternate === (i === 1)}
          onClick={() => {
            setAlternate(i === 1);
            if (v) {
              setState(startPractice(role, i === 1, "night"));
              setRound((n) => n + 1);
            }
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );

  const content = (
    <div className="stack phase" ref={root} key={round + phase + (v?.turn ?? "")}>
      {!v && (
        <>
          <section className="stack pickRole">
            <p>Chơi cùng Phước, Bình và Phát từ lúc nhận bài đến khi tìm ra phe thắng. Cả ba sẽ tự chơi và bỏ phiếu.</p>
            <div className="gallery" role="group" aria-label="Chọn vai">
              {allRoles.map((r) => (
                <button key={r} aria-label={roles[r].name} aria-pressed={role === r} onClick={() => {
                  setRole(r);
                  setAlternate(false);
                }}>
                  <Face role={r} />
                  {role === r && <Check aria-hidden />}
                </button>
              ))}
            </div>
          </section>
          <div className="sticky stack startPractice">
            <strong aria-live="polite">{roles[role].name}</strong>
            {choices}
            <button className="btn gold" onClick={start}>
              <Play size={18} aria-hidden /> Bắt đầu ván thử
            </button>
          </div>
        </>
      )}
      {v?.phase === "deal" && <Deal v={v} run={run} offline={[]} />}
      {v?.phase === "night" && (
        <>
          {choices}
          <Night v={v} run={run} />
          {!v.turn && (
            <section className="box center stack">
              <p>{roles[role].name} ngủ suốt đêm. Bạn không cần chọn hay lật lá nào.</p>
              <button className="btn gold" onClick={() => run({ op: "finishTurn" })}>
                <Sunrise aria-hidden /> Đến sáng
              </button>
            </section>
          )}
        </>
      )}
      {v?.phase === "day" && state && (
        <Day v={v} run={run} offline={[]} clues={practiceClues(state)} />
      )}
      {v?.phase === "vote" && <Vote v={v} run={run} />}
      {v?.phase === "result" && <Reveal v={v} run={run} practice />}
    </div>
  );

  if (close) return (
    <Modal title={title} onClose={close}>
      <div className={"practice stack " + phase}>
        <div className="row">
          <small>{status}</small>
        </div>
        {content}
        <div className="row">
          <button className="text" onClick={close}>Về hướng dẫn</button>
          {phase !== "deal" && phase !== "result" && (
            <button className="text" onClick={start}>
              <RotateCcw size={16} aria-hidden /> Chơi từ đầu
            </button>
          )}
        </div>
      </div>
    </Modal>
  );

  return (
    <main className={"wrap stack playing trial " + phase}>
      <div className="villageGate" aria-hidden />
      <VillageSky phase={phase} />
      <header className="row">
        <div aria-live="polite">
          <small>{status}</small>
          <h1>{title}</h1>
        </div>
        <div className="inline">
          {v && <button className="text" onClick={() => setState(null)}>Đổi vai</button>}
          <HomeLink />
        </div>
      </header>
      {content}
    </main>
  );
}
