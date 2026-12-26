import type { Effect, Member, Phase, Role, View } from "../types/game";
import { check } from "./gameError";
import { roles } from "./roles";

type Cards = Record<string, Role>;
export type NightState = {
  players: Member[];
  phase: Phase;
  pending: string[];
  effects: Record<string, Effect[]>;
  turn?: Role;
  original: Cards;
  cards: Cards;
  copied?: Role;
  actions: Cards;
  notes: Record<string, string>;
  log: string[];
};
export const center = [":1", ":2", ":3"];
export const effective = (s: NightState, r: Role) => (r === "copy" ? (s.copied ?? "villager") : r);
export const title = (s: NightState, id: string) =>
  s.players.find((p) => p.id === id)?.name ??
  ["lá bên trái", "lá chính giữa", "lá bên phải"][center.indexOf(id)];
const describe = (s: NightState, id: string) => roles[s.cards[id]].name;
const actors = (s: NightState, role: Role) =>
  s.players.filter(({ id }) => effective(s, s.original[id]) === role);

function recordEffect(
  s: NightState,
  id: string,
  kind: Effect["kind"],
  targets: string[],
  visible: string[] = [],
) {
  (s.effects[id] ??= []).push({
    kind,
    targets: targets.map((key) => ({ id: key, name: title(s, key) })),
    shown: Object.fromEntries(visible.map((key) => [key, s.cards[key]])),
  });
}
function recognize(s: NightState, id: string, role: Role) {
  const group = actors(s, role === "mason" ? "mason" : "wolf").filter((p) => p.id !== id);
  const names = group.map((p) => p.name);
  // Recognition identifies who woke up, never the cards now in front of them.
  if (group.length)
    recordEffect(
      s,
      id,
      "recognize",
      group.map((p) => p.id),
    );
  if (role === "wolf" && !names.length) s.actions[id] = "wolf";
  return names.length
    ? (role === "mason" ? roles.mason.name : roles.wolf.name) + ": " + names.join(", ")
    : role === "mason"
      ? `Không có ${roles.mason.name} nào khác thức cùng bạn.`
      : role === "minion"
        ? `Không có ${roles.wolf.name} trong làng.`
        : `Bạn là ${roles.wolf.name} đơn độc. Bạn phải xem đúng một lá giữa bàn.`;
}
export function nightGroup(s: NightState, r: Role) {
  return s.players.filter(
    ({ id }) =>
      s.original[id] === r ||
      (s.original[id] === "copy" && s.copied === r && ["wolf", "mason", "awake"].includes(r)),
  );
}
export function beginTurn(s: NightState, r: Role | undefined) {
  s.turn = r;
  s.actions = {};
  s.notes = {};
  s.effects = {};
  s.pending = [];
  if (!r) {
    s.phase = "day";
    return;
  }
  s.phase = "night";
  for (const { id } of nightGroup(s, r)) {
    s.pending.push(id);
    if (r === "wolf" || r === "minion" || r === "mason") s.notes[id] = recognize(s, id, r);
    else if (r === "awake") {
      recordEffect(s, id, "reveal", [id], [id]);
      s.notes[id] = "Lá bài cuối đêm của bạn là " + describe(s, id) + ".";
    } else s.actions[id] = r;
  }
}
export function act(s: NightState, id: string, role: Role, choices: string[]) {
  check(Array.isArray(choices) && choices.length <= 2 && new Set(choices).size === choices.length);
  const [a, b] = choices;
  const people = choices.every((k) => k !== id && s.players.some((p) => p.id === k));
  const middle = choices.every((k) => center.includes(k));
  const one = people && choices.length === 1;
  const who = title(s, id);
  // After its first center card the Seer may only turn a different center card.
  const first =
    role === "seer" ? s.effects[id]?.find((e) => e.kind === "reveal")?.targets[0].id : undefined;
  if (first) check(middle && choices.length === 1 && a !== first);
  if (role === "wolf") check(middle && choices.length === 1, "Lang Nhân đơn độc phải xem đúng một lá giữa bàn.");
  delete s.actions[id];
  if (!choices.length) {
    const declined: Partial<Record<Role, string>> = {
      trouble: "không tráo bài",
      robber: "không ăn trộm bài",
      seer: "không xem bài",
    };
    const decision = declined[role];
    check(decision);
    recordEffect(s, id, "pass", []);
    s.notes[id] = `Bạn đã chọn ${decision}.`;
    s.log.push(`${who} (${roles[role].name}) đã chọn ${decision}.`);
    return;
  }
  if (role === "copy") {
    check(one && !s.copied);
    const r = s.cards[a];
    s.copied = r;
    recordEffect(s, id, "copy", [a], [a]);
    s.log.push(who + " sao chép " + roles[r].name + " của " + title(s, a) + ".");
    const immediate = ["seer", "robber", "trouble", "drunk"].includes(r);
    if (immediate) s.actions[id] = r;
    s.notes[id] =
      "Bạn đã sao chép " +
      roles[r].name +
      ". " +
      (r === "minion"
        ? recognize(s, id, r)
        : immediate
          ? "Dùng kỹ năng ngay."
          : ["wolf", "mason", "awake"].includes(r)
            ? "Chờ lượt của vai này."
            : "Bạn có thể ngủ tiếp.");
  } else if (role === "seer" || role === "wolf") {
    check(one || middle);
    recordEffect(s, id, "reveal", choices, choices);
    const seen = first ? [first, a] : choices;
    s.notes[id] = seen.map((k) => title(s, k) + " — " + describe(s, k)).join(" · ");
    if (role === "seer" && middle && seen.length === 1) s.actions[id] = "seer";
    else {
      const target = middle ? seen.map((k) => title(s, k)).join(" và ") : "bài của " + title(s, a);
      s.log.push(`${who} (${roles[role].name}) đã xem ${target}.`);
    }
  } else {
    check(
      (role === "robber" && one) ||
        (role === "trouble" && people && choices.length === 2) ||
        (role === "drunk" && middle && choices.length === 1),
    );
    const x = role === "trouble" ? b : id;
    [s.cards[x], s.cards[a]] = [s.cards[a], s.cards[x]];
    recordEffect(s, id, "swap", role === "trouble" ? [a, b] : [x, a], role === "robber" ? [id] : []);
    const action = role === "trouble"
      ? `tráo bài của ${title(s, a)} và ${title(s, b)}`
      : role === "robber"
        ? `lấy bài của ${title(s, a)} và để lại lá của mình`
        : `đổi bài của mình với ${title(s, a)}`;
    s.notes[id] = role === "robber" ? "Bạn vừa lấy được lá " + describe(s, id) + "." : `Bạn đã ${action}.`;
    s.log.push(`${who} (${roles[role].name}) đã ${action}.`);
  }
}

export function nightView(s: NightState, me: string) {
  const effects = s.effects[me];
  // These actions are shown on the cards themselves, without a text recap.
  const cardsOnly = effects?.some(
    (e) => e.kind === "reveal" || (e.kind === "swap" && e.targets.some((p) => center.includes(p.id))),
  );
  return {
    me,
    players: s.players,
    turn: s.turn,
    effects,
    note: cardsOnly ? undefined : s.notes[me],
    action: s.actions[me],
    copied: s.original[me] === "copy" ? s.copied : undefined,
  } satisfies Partial<View>;
}
