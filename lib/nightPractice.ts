import type { Command, Role } from "../types/game";
import { applyCommand, type State } from "./gameEngine";
import { order, roles } from "./roles";

export const practiceScenarios: Partial<Record<Role, [string, string]>> = {
  wolf: ["Đơn độc", "Có đồng bầy"],
  minion: ["Có Lang Nhân", "Không có Lang Nhân"],
  mason: ["Có huynh đệ", "Thức một mình"],
  awake: ["Bị đổi bài", "Giữ nguyên bài"],
};

const guests = [
  { id: "an", name: "Phước" },
  { id: "binh", name: "Bình" },
  { id: "lan", name: "Phát" },
];

// The sample deck is dealt in a repeatable order. No room, token or network is involved.
function play(state: State | null, id: string, command: Command) {
  return applyCommand(state, id, {
    round: state?.round,
    revision: state?.revision,
    phase: state?.phase,
    turn: state?.turn,
    ...command,
  }, () => {});
}

export function startPractice(role: Role, alternate = false, from: "deal" | "night" = "night") {
  const an = role === "mason" && !alternate ? "mason" : role === "seer" ? "villager" : "seer";
  const alone = (role === "wolf" && !alternate) || (role === "minion" && alternate);
  const lan = role === "robber" || (role === "awake" && alternate) ? "villager" : "robber";
  const deck: Role[] = [
    role, an, alone ? "villager" : "wolf", lan,
    role === "mason" && alternate ? "mason" : "villager", "wolf", role === "hunter" ? "villager" : "hunter",
  ];
  let state = play(null, "me", { op: "create", name: "Bạn" });
  for (const { id, name } of guests) state = play(state, id, { op: "join", name });
  state = play(state, "me", { op: "deck", deck });
  state = play(state, "me", { op: "start" });
  if (from === "deal") return play(state, "binh", { op: "ready" });
  // The quick night preview skips the simulated wait.
  for (const { id } of guests) state = play(state, id, { op: "ready" });
  return practiceStep(state, { op: "ready" });
}

// A sleeping learner can watch the sample guests finish one at a time.
export function guestTurn(state: State): State {
  if (state.phase !== "night" || state.pending.includes("me")) return state;
  const id = state.pending[0];
  const action = state.actions[id];
  if (action) {
    const choices = action === "seer" ? ["binh"]
      : action === "wolf" ? [":1"]
      : action === "robber" && state.original.me === "awake" ? ["me"]
      : [];
    state = play(state, id, { op: "act", action, choices });
  }
  return play(state, id, { op: "finishTurn" });
}

// Stop at each turn belonging to the learner, including a copied role's later wake-up.
function playGuestTurns(state: State) {
  while (state.phase === "night" && !state.pending.includes("me")) state = guestTurn(state);
  return state;
}

export function practiceStep(state: State, command: Command): State {
  const sleeping = !order.includes(state.original.me);
  if (sleeping && state.phase === "night" && command.op === "finishTurn") return playGuestTurns(state);
  const next = play(state, "me", command);
  if (next.phase !== "night" || sleeping) return next;
  return playGuestTurns(next);
}

export function guestReady(state: State): State {
  if (state.phase !== "deal" || !state.ready.includes("me")) return state;
  const guest = guests.find(({ id }) => !state.ready.includes(id));
  if (!guest) return state;
  const next = play(state, guest.id, { op: "ready" });
  return next.phase === "night" && order.includes(next.original.me) ? playGuestTurns(next) : next;
}

export function guestVote(state: State): State {
  if (state.phase !== "vote" || !state.votes.me) return state;
  const guest = guests.find(({ id }) => !state.votes[id]);
  if (!guest) return state;
  // Split the votes so the learner can change the outcome. Demonstrate passive win conditions too.
  const targeted = state.original.me === "hunter" || state.original.me === "tanner";
  const targets: Record<string, string> = targeted
    ? { an: "me", binh: "me", lan: "binh" }
    : state.cards.lan === "wolf"
      ? { an: "binh", binh: "lan", lan: "me" }
      : { an: "binh", binh: "me", lan: "an" };
  return play(state, guest.id, { op: "vote", target: targets[guest.id] });
}

// A fixed deal lets readers compare two outcomes with identical votes.
export function wakeExample(swap: boolean) {
  const seats = ["Bình", "Phước", "Lan", "An", "Mai"];
  let s = play(null, "Bình", { op: "create", name: "Bình" });
  for (const id of seats.slice(1)) s = play(s, id, { op: "join", name: id });
  s = play(s, "Bình", {
    op: "deck",
    deck: ["wolf", "seer", "robber", "trouble", "awake", "villager", "hunter", "tanner"],
  });
  s = play(s, "Bình", { op: "start" });
  for (const id of seats) s = play(s, id, { op: "ready" });
  const choices: Record<string, string[]> = {
    Bình: [":1"], Phước: ["Bình"], Lan: ["Bình"], An: swap ? ["Lan", "Mai"] : [],
  };
  const turns = [];
  while (s.phase === "night" && s.turn) {
    const id = s.pending[0];
    const role = s.turn;
    if (s.actions[id]) s = play(s, id, { op: "act", action: s.actions[id], choices: choices[id] });
    turns.push({ id, role, cards: s.cards });
    s = play(s, id, { op: "finishTurn" });
  }
  s = play(s, "Bình", { op: "skipDay" });
  for (const id of seats)
    s = play(s, id, { op: "vote", target: id === "Mai" ? "Lan" : "Mai" });
  return { turns, result: s.result! };
}

// A copied Robber acts before the Seer gets to look. Later swaps do not change that observation.
export function practiceClues(state: State) {
  const seen = state.copied === "robber" ? state.cards.binh : state.original.binh;
  return [
    state.original.an === "seer" ? "Tôi soi thấy Bình giữ lá " + roles[seen].name + "."
      : state.original.an === "mason" ? "Đêm qua tôi thấy bạn thức cùng tôi."
      : "Tôi ngủ cả đêm. Bạn đã soi được gì?",
    "Tôi là Dân Làng. Có ai đổi bài của tôi không?",
    state.original.me === "awake" && state.original.lan === "robber"
      ? "Tôi là Đạo Chích. Tôi đã ăn trộm lá của bạn và để lại lá của mình. Cuối đêm bạn thấy lá gì?"
      : state.original.lan === "robber" ? "Tôi là Đạo Chích, nhưng đêm qua tôi không ăn trộm bài."
      : "Tôi không thức dậy. Ai đã đụng vào bài của tôi?",
  ].map((line, i) => ({ ...guests[i], line }));
}
