import { allRoles, deckIssue, maxCards, maxDeckCards, maxPlayers, order, preset, roles } from "./roles";
import type { Command, Member, Result, Role, View } from "../types/game";
import { check, GameError, RoomFull } from "./gameError";
import { act, beginTurn, center, effective, nightGroup, nightView, title, type NightState } from "./night";

export { GameError };
type Cards = Record<string, Role>;
export type State = NightState & {
  host: string;
  deck: Role[];
  auto: boolean;
  paused: boolean;
  vacancies: Member[];
  privateRevision: Record<string, number>;
  revote: string[];
  revision: number;
  round: number;
  ready: string[];
  votes: Record<string, string>;
  result?: Result;
};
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
    ? `Dân làng đã loại được ${roles.wolf.name}.` +
      (tanner ? ` ${roles.tanner.name} cũng bị loại và cùng thắng.` : "")
    : tanner
      ? `${roles.tanner.name} bị loại và thắng một mình.`
      : wolves
        ? `Có ${roles.wolf.name} trong làng và cả bầy đều sống sót.`
        : village
          ? `Không có ${roles.wolf.name} trong làng và không ai bị loại.`
          : `Không có ${roles.wolf.name} trong làng nhưng có người bị loại.`;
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

function nextNight(s: State) {
  const start = s.turn ? order.indexOf(s.turn) + 1 : 0;
  const r = order.slice(start).find((role) => nightGroup(s, role).length);
  beginTurn(s, r);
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

export function applyCommand(
  old: State | null,
  uid: string,
  c: Command,
  shuffle: (cards: Role[]) => void,
): State {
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
    if (s.players.length >= maxPlayers) throw new RoomFull(`Phòng đã đủ ${maxPlayers} người. Hãy chọn phòng khác hoặc quay lại sau.`);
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
      if (c.op === "leave" && host && s.phase === "lobby") {
        s.players = [];
        s.host = "";
        break;
      }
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
            deck.length <= maxDeckCards &&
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
      shuffle(cards);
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
      if (s.ready.includes(uid)) return s;
      s.ready.push(uid);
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
        check(!s.actions[uid], "Hãy chọn cách dùng kỹ năng trước khi kết thúc lượt.");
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
    // Only expose outstanding ballots, never targets, submission order or night actors.
    awaitingVotes: phase === "vote" ? players.filter((p) => !s.votes[p.id]).map((p) => p.id) : undefined,
    vote: paused ? undefined : s.votes[me],
    revote: s.revote.includes(me),
    mine: !paused && phase === "deal" && !s.ready.includes(me) ? s.original[me] : undefined,
    ...(!paused && phase === "night" && s.pending.includes(me) ? nightView(s, me) : {}),
  };
}
