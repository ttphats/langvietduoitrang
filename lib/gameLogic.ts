import { randomInt } from "node:crypto";
import { allRoles, deckIssue, maxCards, order, preset, roles } from "./roles";
import type { Command, Member, Phase, Result, Role, View } from "../types/game";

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
  until: number;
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
  until: 0,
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
  s.players.find((p) => p.id === id)?.name ?? "Lá giữa " + id.slice(1);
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
  const wolves = hasWolf && !wolfDown;
  const winners = ids.filter((id) => {
    const team = roles[final[id]].team;
    return team === "solo" ? killed.includes(id) : team === "village" ? village : wolves;
  });
  const reason =
    (wolfDown
      ? "Dân làng đã loại được Sói."
      : wolves
        ? "Có Sói trong làng và tất cả Sói đều sống."
        : village
          ? "Không có Sói trong làng và không ai bị loại."
          : "Không có Sói trong làng nhưng có người bị loại.") +
    (killed.some((id) => final[id] === "tanner") ? " Thợ Thuộc Da bị loại nên cũng đạt mục tiêu." : "");
  return {
    original: s.original,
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

function recognize(s: State, id: string, role: Role) {
  const names = actors(s, role === "mason" ? "mason" : "wolf")
    .filter((p) => p.id !== id)
    .map((p) => p.name);
  if (role === "wolf" && !names.length) s.actions[id] = "wolf";
  return names.length
    ? (role === "mason" ? "Hội Tam Điểm cùng bạn: " : "Ma Sói: ") + names.join(", ")
    : role === "mason"
      ? "Không có ai khác thức cùng hội."
      : role === "minion"
        ? "Không có Sói nào thức dậy."
        : "Bạn là Sói đơn độc. Có thể xem một lá giữa bàn.";
}
function nextNight(s: State, now: number) {
  const start = s.turn ? order.indexOf(s.turn) + 1 : 0;
  s.turn = order.slice(start).find((r) => s.deck.includes(r));
  s.actions = {};
  s.notes = {};
  if (!s.turn) {
    s.phase = "day";
    s.until = now + 300000;
    return;
  }
  s.phase = "night";
  s.until = now + (s.turn === "copy" ? 45000 : 25000);
  for (const { id } of s.players) {
    const r = s.turn;
    if (
      s.original[id] !== r &&
      !(s.original[id] === "copy" && s.copied === r && ["wolf", "mason", "awake"].includes(r))
    )
      continue;
    if (r === "wolf" || r === "minion" || r === "mason") s.notes[id] = recognize(s, id, r);
    else if (r === "awake") s.notes[id] = "Lá bài cuối đêm của bạn là " + describe(s, id) + ".";
    else s.actions[id] = r;
  }
}
function act(s: State, id: string, role: Role, choices: string[]) {
  check(Array.isArray(choices) && choices.length <= 2 && new Set(choices).size === choices.length);
  const [a, b] = choices;
  const people = choices.every((k) => k !== id && s.players.some((p) => p.id === k));
  const middle = choices.every((k) => center.includes(k));
  const one = people && choices.length === 1;
  const who = title(s, id);
  delete s.actions[id];
  if (!choices.length) {
    check(["wolf", "seer", "robber", "trouble"].includes(role));
    s.notes[id] = "Bạn đã bỏ qua lượt.";
    return;
  }
  if (role === "copy") {
    check(one && !s.copied);
    const r = s.cards[a];
    s.copied = r;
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
    check(role === "wolf" ? middle && choices.length === 1 : one || (middle && choices.length === 2));
    s.notes[id] = choices.map((k) => title(s, k) + " — " + describe(s, k)).join(" · ");
    s.log.push(who + " xem " + choices.map((k) => title(s, k)).join(" và ") + ".");
  } else {
    check(
      (role === "robber" && one) ||
        (role === "trouble" && people && choices.length === 2) ||
        (role === "drunk" && middle && choices.length === 1),
    );
    const x = role === "trouble" ? b : id;
    [s.cards[x], s.cards[a]] = [s.cards[a], s.cards[x]];
    const msg = "Đã đổi bài của " + title(s, x) + " với " + title(s, a) + ".";
    s.notes[id] = role === "robber" ? "Bạn vừa nhận lá " + describe(s, id) + "." : msg;
    s.log.push(who + " đổi bài giữa " + title(s, x) + " và " + title(s, a) + ".");
  }
}
function finish(s: State) {
  s.phase = "result";
  s.result = outcome(s);
  s.until = 0;
}
function expire(s: State, now: number) {
  while (s.until && s.until <= now) {
    const at = s.until;
    if (s.phase === "night" || s.phase === "deal") {
      for (const p of s.players) {
        if (s.actions[p.id] === "copy") {
          const others = s.players.filter((o) => o.id !== p.id);
          act(s, p.id, "copy", [others[randomInt(others.length)].id]);
        }
        if (s.actions[p.id] === "drunk") act(s, p.id, "drunk", [center[randomInt(3)]]);
      }
      nextNight(s, at);
    } else if (s.phase === "day") {
      s.phase = "vote";
      s.until = at + 60000;
    } else finish(s);
  }
}

export function change(old: State | null, uid: string, c: Command, now = Date.now()): State {
  const s = old ? structuredClone(old) : empty();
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
  if (s.until && now >= s.until) {
    expire(s, now);
    s.revision++;
    return s;
  }
  if (c.op === "advance" || c.op === "sync") return s;
  check(c.round === s.round && c.phase === s.phase && c.turn === s.turn);
  const host = uid === s.host;
  switch (c.op) {
    case "claim": // Caller must verify absence using server-side presence first.
      check(c.target === s.host && !host);
      s.host = uid;
      break;
    case "kick":
    case "leave": {
      const target = c.op === "leave" ? uid : c.target;
      check(
        (s.phase === "lobby" || s.phase === "result") &&
          (c.op === "leave" || (host && target !== uid && s.phase === "lobby")),
      );
      check(s.players.some((p) => p.id === target));
      s.players = s.players.filter((p) => p.id !== target);
      if (target === s.host) s.host = s.players[0]?.id ?? "";
      if (s.auto && s.phase === "lobby") s.deck = preset(s.players.length);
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
      s.until = now + 60000;
      break;
    }
    case "ready":
      check(s.phase === "deal");
      if (!s.ready.includes(uid)) s.ready.push(uid);
      if (s.ready.length === s.players.length) nextNight(s, now);
      break;
    case "act":
      check(s.phase === "night" && c.action && c.action === s.actions[uid]);
      act(s, uid, c.action, c.choices ?? []);
      return s; // Do not signal a private action to other players.
    case "skipDay":
      check(host && s.phase === "day");
      s.phase = "vote";
      s.until = now + 60000;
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
      if (Object.keys(s.votes).length === s.players.length) finish(s);
      break;
    case "again":
      check(host && s.phase === "result");
      return {
        ...empty(),
        host: s.host,
        players: s.players,
        round: s.round,
        revision: s.revision + 1,
        auto: s.auto,
        deck: s.auto ? preset(s.players.length) : s.deck,
      };
    default:
      throw new GameError("Yêu cầu không hợp lệ.");
  }
  s.revision++;
  return s;
}

export function view(s: State, me: string, code: string): View {
  const { host, players, deck, auto, phase, round, revision, until, turn, ready, result } = s;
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
    until,
    turn,
    ready,
    result,
    voted: Object.keys(s.votes).length,
    vote: s.votes[me],
    mine: phase === "deal" ? s.original[me] : undefined,
    ...(phase === "night"
      ? {
          note: s.notes[me],
          action: s.actions[me],
          copied: s.original[me] === "copy" ? s.copied : undefined,
        }
      : {}),
  };
}
