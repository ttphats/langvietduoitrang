import type { Command, Role } from "../types/game";
import { act, beginTurn, type NightState } from "./night";
import { order } from "./roles";

export const practiceScenarios: Partial<Record<Role, [string, string]>> = {
  wolf: ["Đơn độc", "Có đồng bầy"],
  minion: ["Có Lang Nhân", "Không có Lang Nhân"],
  mason: ["Có huynh đệ", "Thức một mình"],
  awake: ["Bị đổi bài", "Giữ nguyên bài"],
};

export function startPractice(role: Role, alternate = false): NightState {
  const original: Record<string, Role> = {
    me: role,
    an: role === "seer" ? "villager" : "seer",
    binh: "wolf",
    lan: role === "robber" ? "villager" : "robber",
  };
  const middle: Role[] = ["villager", "wolf", role === "hunter" ? "villager" : "hunter"];
  if ((role === "wolf" && !alternate) || (role === "minion" && alternate)) original.binh = "villager";
  if (role === "mason") {
    if (alternate) middle[0] = "mason";
    else original.an = "mason";
  }
  const state: NightState = {
    players: [
      { id: "me", name: "Bạn" },
      { id: "an", name: "An" },
      { id: "binh", name: "Bình" },
      { id: "lan", name: "Lan" },
    ],
    original,
    cards: { ...original, ":1": middle[0], ":2": middle[1], ":3": middle[2] },
    phase: "night",
    pending: [],
    effects: {},
    notes: {},
    actions: {},
    log: [],
  };
  if (role === "awake" && !alternate) {
    // Lan has already taken the player's card before the last turn.
    [state.cards.me, state.cards.lan] = [state.cards.lan, state.cards.me];
  }
  if (order.includes(role)) beginTurn(state, role);
  return state;
}

export function practiceStep(previous: NightState, command: Command): NightState {
  if (previous.phase !== "night") return previous;
  const state = structuredClone(previous);
  if (command.op === "act" && command.action && command.action === state.actions.me) {
    act(state, "me", command.action, command.choices ?? []);
  } else if (command.op === "finishTurn" && !state.actions.me) {
    const { copied } = state;
    if (state.turn === "copy" && copied && ["wolf", "mason", "awake"].includes(copied)) {
      beginTurn(state, copied);
    } else {
      state.phase = "day";
    }
  }
  return state;
}
