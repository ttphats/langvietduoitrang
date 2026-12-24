import { randomInt } from "node:crypto";
import { allRoles, deckIssue, maxCards, order, preset, roles } from "./roles";
import type { Command, Effect, Member, Phase, Result, Role, View } from "../types/game";

export class GameError extends Error {}
function check(ok: unknown, message = "Thao tác không hợp lệ hoặc đã hết lượt."): asserts ok {
  if (!ok) throw new GameError(message);
}
type Cards = Record<string, Role>;
export type State = {
  players: Member[];
  host: string;
  deck: Role[];
  auto: boolean;
  phase: Phase;
  paused: boolean;
  vacancies: Member[];
  pending: string[];
  effects: Record<string, Effect[]>;
  privateRevision: Record<string, number>;
  revote: string[];
  revision: number;
  round: number;
  turn?: Role;
  ready: string[];
  original: Cards;
  cards: Cards;
  copied?: Role;
  actions: Cards;
  notes: Record<string, string>;
  votes: Record<string, string>;
  log: string[];
  result?: Result;
};
const center = [":1", ":2", ":3"];
const empty = (): State => ({
  players: [],
  host: "",
  deck: preset(3),
  auto: true,
  phase: "lobby",
  paused: false,
  vacancies: [],
  pending: [],
  effects: {},
  privateRevision: {},
  revote: [],
  revision: 0,
  round: 0,
  ready: [],
  original: {},
  cards: {},
  actions: {},
  notes: {},
  votes: {},
  log: [],
});
const effective = (s: State, r: Role) => (r === "copy" ? (s.copied ?? "villager") : r);
const title = (s: State, id: string) =>
  s.players.find((p) => p.id === id)?.name ??
  ["lá bên trái", "lá chính giữa", "lá bên phải"][center.indexOf(id)];
const describe = (s: State, id: string) => roles[s.cards[id]].name;
const actors = (s: State, role: Role) =>
  s.players.filter(({ id }) => effective(s, s.original[id]) === role);

export function outcome(s: State): Result {
  const ids = s.players.map((p) => p.id);
  const final = Object.fromEntries(ids.map((id) => [id, effective(s, s.cards[id])])) as Cards;
  const tally = ids.map((id) => Object.values(s.votes).filter((v) => v === id).length);
  const max = Math.max(...tally);
  const killed = ids.filter((_, i) => max >= 2 && tally[i] === max);
  const log = [...s.log];
  for (const id of killed) {
    const victim = s.votes[id];
    if (final[id] === "hunter" && victim && !killed.includes(victim)) {
      killed.push(victim);
      log.push("Thợ Săn " + title(s, id) + " kéo theo " + title(s, victim) + ".");
    }
  }
  const hasWolf = ids.some((id) => final[id] === "wolf");
  const wolfDown = killed.some((id) => final[id] === "wolf");
  const village = wolfDown || (!hasWolf && !killed.length);
  const tanner = killed.some((id) => final[id] === "tanner");
  const wolves = hasWolf && !wolfDown && !tanner;
  const winners = ids.filter((id) => {
    const team = roles[final[id]].team;
    return team === "solo" ? killed.includes(id) : team === "village" ? village : wolves;
  });
  const reason = wolfDown
    ? "Dân làng đã loại được Sói." + (tanner ? ` ${roles.tanner.name} cũng bị loại và cùng thắng.` : "")
    : tanner
      ? `${roles.tanner.name} bị loại và thắng một mình.`
      : wolves
        ? "Có Sói trong làng và tất cả Sói đều sống."
        : village
          ? "Không có Sói trong làng và không ai bị loại."
          : "Không có Sói trong làng nhưng có người bị loại.";
  return {
    original: Object.fromEntries(ids.map((id) => [id, s.original[id]])),
    emptyCards: Object.fromEntries(s.vacancies.map(({ id }) => [id, s.cards[id]])),
    final,
    players: s.players,
    center: center.map((id) => s.cards[id]),
    votes: s.votes,
    killed,
    winners,
    reason,
    log,
  };
}

function recordEffect(
  s: State,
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
function recognize(s: State, id: string, role: Role) {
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
    ? (role === "mason" ? "Hội Tam Điểm cùng bạn: " : "Ma Sói: ") + names.join(", ")
    : role === "mason"
      ? "Không có ai khác thức cùng hội."
      : role === "minion"
        ? "Không có Sói nào thức dậy."
        : "Bạn là Sói đơn độc. Có thể xem một lá giữa bàn.";
}
function nightGroup(s: State, r: Role) {
  return s.players.filter(
    ({ id }) =>
      s.original[id] === r ||
      (s.original[id] === "copy" && s.copied === r && ["wolf", "mason", "awake"].includes(r)),
  );
}
function nextNight(s: State) {
  const start = s.turn ? order.indexOf(s.turn) + 1 : 0;
  const r = order.slice(start).find((role) => nightGroup(s, role).length);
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
function act(s: State, id: string, role: Role, choices: string[]) {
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
  delete s.actions[id];
  if (!choices.length) {
    check(["wolf", "seer", "robber", "trouble"].includes(role));
    recordEffect(s, id, "pass", []);
    s.notes[id] = "Bạn đã bỏ qua lượt.";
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
    check(role === "wolf" ? middle && choices.length === 1 : one || middle);
    recordEffect(s, id, "reveal", choices, choices);
    const seen = first ? [first, a] : choices;
    s.notes[id] = seen.map((k) => title(s, k) + " — " + describe(s, k)).join(" · ");
    if (role === "seer" && middle && seen.length === 1) s.actions[id] = "seer";
    else s.log.push(who + " xem " + seen.map((k) => title(s, k)).join(" và ") + ".");
  } else {
    check(
      (role === "robber" && one) ||
        (role === "trouble" && people && choices.length === 2) ||
        (role === "drunk" && middle && choices.length === 1),
    );
    const x = role === "trouble" ? b : id;
    [s.cards[x], s.cards[a]] = [s.cards[a], s.cards[x]];
    recordEffect(s, id, "swap", role === "trouble" ? [a, b] : [x, a], role === "robber" ? [id] : []);
    const msg = "Đã đổi bài của " + title(s, x) + " với " + title(s, a) + ".";
    s.notes[id] = role === "robber" ? "Bạn vừa nhận lá " + describe(s, id) + "." : msg;
    s.log.push(who + " đổi bài giữa " + title(s, x) + " và " + title(s, a) + ".");
  }
}
function progress(s: State) {
  if (s.paused) return;
  if (
    (s.phase === "deal" && s.ready.length === s.players.length) ||
    (s.phase === "night" && !s.pending.length)
  )
    nextNight(s);
  if (s.phase === "vote" && Object.keys(s.votes).length === s.players.length) {
    s.phase = "result";
    s.result = outcome(s);
    s.paused = false;
  }
}
function lobby(s: State): State {
  return {
    ...empty(),
    host: s.host,
    players: s.players,
    round: s.round,
    revision: s.revision + 1,
    auto: s.auto,
    deck: s.auto ? preset(s.players.length) : s.deck,
  };
}
function remove(s: State, p: Member) {
  const id = p.id;
  s.players = s.players.filter((x) => x.id !== id);
  if (s.host === id) s.host = s.players[0]?.id ?? "";
  if (s.phase === "lobby" || s.phase === "result") {
    if (s.auto && s.phase === "lobby") s.deck = preset(s.players.length);
    return;
  }
  s.vacancies.push(p);
  s.ready = s.ready.filter((x) => x !== id);
  s.pending = s.pending.filter((x) => x !== id);
  delete s.actions[id];
  delete s.effects[id];
  delete s.notes[id];
  delete s.votes[id];
  for (const [voter, target] of Object.entries(s.votes)) {
    if (target === id) {
      delete s.votes[voter];
      s.revote.push(voter);
    }
  }
  progress(s);
}

export function change(old: State | null, uid: string, c: Command): State {
  const s = old ? structuredClone(old) : empty();
  // Older rooms can have a running clock and no list of pending acknowledgements.
  if (!s.pending) {
    Object.assign(s, {
      paused: false,
      vacancies: [],
      pending: [],
      privateRevision: {},
      effects: {},
      revote: [],
    });
    delete (s as State & { until?: number }).until;
    if (s.phase === "night" && s.turn) {
      s.pending = nightGroup(s, s.turn).map((p) => p.id);
      progress(s);
    }
    s.revision++;
  }
  const member = s.players.some((p) => p.id === uid);
  if (c.op === "create" || c.op === "join") {
    check(
      c.op === "create" ? !old : old,
      old ? "Mã phòng đã được dùng." : "Phòng không tồn tại hoặc đã hết hạn.",
    );
    if (member) return s;
    check(s.phase === "lobby", "Ván đã bắt đầu. Vui lòng chờ ván sau.");
    check(s.players.length < 15, "Phòng đã đủ 15 người.");
    const name = typeof c.name === "string" ? c.name.trim().replace(/\s+/g, " ").normalize("NFC") : "";
    check(
      name && name.length <= 20 && !/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(name),
      "Tên cần từ 1 đến 20 ký tự.",
    );
    check(
      !s.players.some((p) => p.name.toLowerCase() === name.toLowerCase()),
      "Tên này đã có người dùng trong phòng.",
    );
    s.players.push({ id: uid, name });
    if (!s.host) s.host = uid;
    if (s.auto) s.deck = preset(s.players.length);
    s.revision++;
    return s;
  }
  check(member, "Bạn không còn trong phòng này.");
  if (c.op === "sync") return s;
  check(c.round === s.round && c.phase === s.phase);
  const playing = s.phase !== "lobby" && s.phase !== "result";
  if (s.paused)
    check(
      ["resume", "kick", "cancelGame", "transferHost", "claim"].includes(c.op),
      "Ván đang tạm dừng.",
    );
  const host = uid === s.host;
  switch (c.op) {
    case "claim": // Caller must verify absence using server-side presence first.
      check(c.target === s.host && !host);
      s.host = uid;
      break;
    case "transferHost":
      check(host && c.target && c.target !== uid && s.players.some((p) => p.id === c.target));
      s.host = c.target;
      break;
    case "pause":
    case "resume":
      check(host && playing && s.paused === (c.op === "resume"));
      s.paused = !s.paused;
      if (!s.paused) progress(s);
      break;
    case "cancelGame":
      check(host && playing);
      return lobby(s);
    case "kick":
    case "leave": {
      const target = c.op === "leave" ? uid : c.target;
      check(c.op === "leave" ? !playing : host && target !== uid && s.phase !== "result");
      const p = s.players.find((p) => p.id === target);
      check(p);
      remove(s, p);
      if (playing && s.players.length < 2) return lobby(s);
      break;
    }
    case "deck":
    case "resetDeck":
      check(host && s.phase === "lobby" && c.revision === s.revision);
      s.auto = c.op === "resetDeck";
      if (s.auto) s.deck = preset(s.players.length);
      else {
        const deck = c.deck;
        check(
          Array.isArray(deck) &&
            deck.length <= 18 &&
            deck.every((r) => allRoles.includes(r) && deck.filter((j) => r === j).length <= maxCards(r)),
        );
        s.deck = deck;
      }
      break;
    case "start": {
      check(host && s.phase === "lobby" && c.revision === s.revision);
      const issue = deckIssue(s.deck, s.players.length);
      check(!issue, issue);
      const cards = [...s.deck];
      for (let i = cards.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }
      s.players.forEach((p, i) => {
        s.original[p.id] = s.cards[p.id] = cards[i];
      });
      center.forEach((k, i) => (s.cards[k] = cards[s.players.length + i]));
      s.round++;
      s.phase = "deal";
      break;
    }
    case "ready":
      check(s.phase === "deal");
      if (!s.ready.includes(uid)) s.ready.push(uid);
      progress(s);
      break;
    case "act":
    case "finishTurn": {
      check(s.phase === "night" && s.turn === c.turn && s.pending.includes(uid));
      const previousTurn = s.turn;
      if (c.op === "act") {
        check(c.action && c.action === s.actions[uid]);
        act(s, uid, c.action, c.choices ?? []);
      } else {
        check(!s.actions[uid], "Hãy thực hiện hoặc bỏ qua thao tác trước.");
        s.pending = s.pending.filter((id) => id !== uid);
        progress(s);
      }
      if (s.phase === "night") {
        // Prevent a stale sync from restoring a finished turn without notifying sleepers.
        for (const id of new Set([uid, ...(previousTurn === s.turn ? [] : s.pending)]))
          s.privateRevision[id] = (s.privateRevision[id] ?? 0) + 1;
        return s;
      }
      break;
    }
    case "skipDay":
      check(host && s.phase === "day");
      s.phase = "vote";
      break;
    case "vote":
      check(
        s.phase === "vote" &&
          !s.votes[uid] &&
          c.target &&
          c.target !== uid &&
          s.players.some((p) => p.id === c.target),
      );
      s.votes[uid] = c.target;
      s.revote = s.revote.filter((id) => id !== uid);
      progress(s);
      break;
    case "again":
      check(host && s.phase === "result");
      return lobby(s);
    default:
      throw new GameError("Yêu cầu không hợp lệ.");
  }
  s.revision++;
  return s;
}

export function view(s: State, me: string, code: string): View {
  const { host, players, deck, auto, phase, round, revision, paused, vacancies, ready, result } = s;
  return {
    code,
    me,
    host,
    players,
    deck,
    auto,
    phase,
    round,
    revision,
    paused,
    vacancies,
    privateRevision: s.privateRevision[me] ?? 0,
    ready: phase === "deal" ? ready : [],
    result,
    voted: Object.keys(s.votes).length,
    vote: paused ? undefined : s.votes[me],
    revote: s.revote.includes(me),
    mine: !paused && phase === "deal" && !s.ready.includes(me) ? s.original[me] : undefined,
    ...(!paused && phase === "night" && s.pending.includes(me)
      ? {
          turn: s.turn,
          effects: s.effects[me],
          note: s.effects[me]?.some(
            (e) =>
              e.kind === "reveal" || (e.kind === "swap" && e.targets.some((p) => center.includes(p.id))),
          )
            ? undefined
            : s.notes[me],
          action: s.actions[me],
          copied: s.original[me] === "copy" ? s.copied : undefined,
        }
      : {}),
  };
}
