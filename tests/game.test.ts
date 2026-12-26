import { roomWords, roomAlphabet } from "../lib/roomCode";
import { roomInviteUrl } from "../lib/site";
import { test } from "node:test";
import assert from "node:assert/strict";
import { change, view, outcome, type State } from "../lib/gameLogic";
import { wakeExample, guestReady, guestTurn, guestVote, practiceClues, practiceStep, startPractice } from "../lib/nightPractice";
import { preset, deckIssue, allRoles, maxPlayers, order } from "../lib/roles";
import type { Command, Role } from "../types/game";

test("Link mời dùng tên miền chính và vẫn hỗ trợ phòng thử nghiệm", () => {
  assert.equal(roomInviteUrl("BTSL"), "https://www.masoi1dem.io.vn/?room=BTSL");
  assert.equal(roomInviteUrl("BTSL", "http://localhost:3107"), "http://localhost:3107/?room=BTSL");
});

test("Bốn từ gợi nhớ khớp chữ đầu kể cả khi mã phòng lặp chữ", () => {
  for (const c of roomAlphabet) {
    const code = c.repeat(4);
    const words = roomWords(code);
    assert.equal(new Set(words).size, 4);
    assert.equal(words.map((w) => w.normalize("NFD")[0]).join(""), code);
  }
  assert.deepEqual(roomWords("BTSL"), ["Bưởi", "Tre", "Sen", "Lúa"]);
  assert.deepEqual(roomWords("F9QJ"), []);
});
function room(n: number) {
  let s = change(null, "0", { op: "create", name: "An" });
  for (let i = 1; i < n; i++) s = change(s, "" + i, { op: "join", name: "Bạn " + i });
  return s;
}
const send = (s: State, who: string, c: Command) =>
  change(s, who, { round: s.round, revision: s.revision, phase: s.phase, turn: s.turn, ...c });
function game(...list: Role[]) {
  let s = send(room(list.length), "0", { op: "start" });
  s.deck = [...list, "wolf", "villager", "tanner"];
  s.original = Object.fromEntries(list.map((r, i) => [i, r]));
  s.cards = { ...s.original, ":1": "wolf", ":2": "villager", ":3": "tanner" };
  for (const p of s.players) s = send(s, p.id, { op: "ready" });
  return s;
}
const act = (s: State, who: string, ...choices: string[]) =>
  send(s, who, { op: "act", action: s.actions[who], choices });
function next(s: State) {
  if (s.phase === "deal") {
    for (const p of s.players) s = send(s, p.id, { op: "ready" });
  } else if (s.phase === "night") {
    for (const id of s.pending) {
      while (s.actions[id]) {
        const action = s.actions[id];
        const targets =
          action === "copy"
            ? [s.players.find((p) => p.id !== id)!.id]
            : action === "drunk" || action === "wolf"
              ? [":1"]
              : [];
        s = act(s, id, ...targets);
      }
      s = send(s, id, { op: "finishTurn" });
    }
  } else if (s.phase === "day") s = send(s, s.host, { op: "skipDay" });
  else if (s.phase === "vote") {
    for (const [i, p] of s.players.entries())
      s = send(s, p.id, { op: "vote", target: s.players[(i + 1) % s.players.length].id });
  } else assert.fail("Không có lượt tiếp theo");
  return s;
}
test("Bộ gợi ý và một ván đủ lượt từ 3 đến 29 người", () => {
  for (let n = 3; n <= maxPlayers; n++) {
    let s = room(n);
    assert.deepEqual(s.deck, preset(n));
    assert.equal(deckIssue(preset(n), n), "");
    assert.throws(() => send(s, "1", { op: "start" }));
    assert.throws(() => send(s, "1", { op: "kick", target: "0" }));
    s = send(s, "0", { op: "start" });
    assert.equal(Object.keys(s.cards).length, n + 3);
    assert.deepEqual(Object.values(s.cards).sort(), [...s.deck].sort());
    assert.throws(() => change(s, "x", { op: "join", name: "Lan" }));
    const v = view(s, "1", "ABCD");
    assert.equal(v.mine, s.original["1"]);
    assert.ok(!("original" in v || "cards" in v || "log" in v || v.result));
    while (s.phase !== "vote") {
      assert.equal(view(s, "0", "ABCD").awaitingVotes, undefined);
      s = next(s);
    }
    assert.throws(() => send(s, "0", { op: "vote", target: "0" }));
    for (let i = 0; i < n; i++) {
      s = send(s, "" + i, { op: "vote", target: "" + ((i + 1) % n) });
      if (s.phase === "vote") {
        const expected = s.players.slice(i + 1).map((p) => p.id);
        for (const id of ["0", String(n - 1)]) {
          const snapshot = view(s, id, "ABCD");
          assert.deepEqual(snapshot.awaitingVotes, expected);
          assert.equal(snapshot.voted + expected.length, n);
          assert.equal("votes" in snapshot, false);
        }
      }
      if (!i) {
        assert.equal(view(s, "1", "ABCD").vote, undefined);
        assert.throws(() => send(s, "0", { op: "vote", target: "1" }));
      }
    }
    assert.equal(s.phase, "result");
    assert.deepEqual(s.result?.killed, []);
    const replay = send(s, "0", { op: "again" });
    assert.deepEqual(replay.votes, {});
    assert.equal(replay.players.length, n);
  }
  assert.throws(() => change(room(maxPlayers), "x", { op: "join", name: "Tràn" }));
});
test("Cân bằng lại bộ bài dùng đúng số người hiện tại trong phòng", () => {
  let s = room(5);
  s = send(s, "0", { op: "deck", deck: ["wolf", "seer", "villager"] });
  assert.equal(s.auto, false);
  s = send(s, "0", { op: "resetDeck" });
  assert.equal(s.auto, true);
  assert.deepEqual(s.deck, preset(s.players.length));
  s = send(s, "0", { op: "kick", target: "4" });
  assert.deepEqual(s.deck, preset(s.players.length));
});
test("Lang Nhân đơn độc phải xem đúng một lá giữa bàn, có đồng bầy thì chỉ nhận mặt", () => {
  const lone = game("wolf", "villager", "hunter");
  assert.throws(() => act(lone, "0"), /phải xem đúng một lá/);
  assert.throws(() => act(lone, "0", "1"));
  assert.throws(() => act(lone, "0", ":1", ":2"));
  assert.throws(() => send(lone, "0", { op: "finishTurn" }));
  const seen = act(lone, "0", ":2");
  assert.deepEqual(view(seen, "0", "TEST").effects?.[0].shown, { ":2": "villager" });
  assert.equal(view(seen, "1", "TEST").effects, undefined);
  assert.throws(() => act(seen, "0", ":3"));
  assert.equal(next(seen).phase, "day");
  const pack = game("wolf", "wolf", "villager");
  assert.throws(() => act(pack, "0", ":1"));
  assert.equal(next(pack).phase, "day");
});

test("Lang Nhân đơn độc, Thầy Bói, đổi bài nối tiếp, Mất Ngủ nhìn bài cuối", () => {
  let s = game("wolf", "seer", "robber", "trouble", "drunk", "awake");
  assert.throws(() => act(s, "1", "0"));
  s = act(s, "0", ":1");
  assert.match(s.notes[0], /Lang Nhân/);
  assert.equal(view(s, "1", "ABCD").note, undefined);
  s = next(s);
  assert.throws(() => act(s, "1", ":2", ":2"));
  assert.throws(() => act(s, "1", "1"));
  assert.throws(() => act(s, "1", ":1", "2"));
  s = act(s, "1", ":2", ":3");
  assert.match(s.notes[1], /Kẻ Chán Đời/);
  assert.throws(() => act(s, "1", "0"));
  s = act(next(s), "2", "0");
  assert.equal(s.cards[2], "wolf");
  s = act(next(s), "3", "2", "5");
  assert.equal(s.cards[5], "wolf");
  s = act(next(s), "4", ":3");
  assert.equal(s.cards[":3"], "drunk");
  assert.equal(s.cards[4], "tanner");
  assert.doesNotMatch(s.notes[4], /Chán Đời/);
  s = next(s);
  assert.match(s.notes[5], /Lang Nhân/);
  assert.equal(next(s).phase, "day");
});
test("Song Trùng sao chép cả 11 vai còn lại, không thức hành động hai lần", () => {
  for (const role of allRoles.filter((r) => r !== "copy")) {
    let s = act(game("copy", role, "villager"), "0", "1");
    assert.equal(s.copied, role);
    assert.equal(outcome(s).final[0], role);
    if (["seer", "robber", "drunk", "trouble"].includes(role)) assert.equal(s.actions[0], role);
    if (role === "robber") {
      s = act(s, "0", "2");
      assert.equal(outcome(s).final[2], "robber");
      assert.equal(outcome(s).final[0], "villager");
    }
    if (role === "minion") assert.equal(s.notes[0], "Bạn đã sao chép Tay Sai. Không có Lang Nhân trong làng.");
    while (s.phase === "night") {
      s = next(s);
      assert.equal(s.actions[0], undefined);
      if (s.turn === role && ["wolf", "awake", "mason"].includes(role)) assert.ok(s.notes[0]);
    }
  }
});
test("Tay Sai chỉ biết Lang Nhân, hai Huynh Đệ nhận nhau", () => {
  let s = game("wolf", "wolf", "minion", "mason", "mason");
  assert.equal(s.actions[0], undefined);
  assert.doesNotMatch(s.notes[0], /Bạn 2/);
  s = next(s);
  assert.match(s.notes[2], /An, Bạn 1/);
  s = next(s);
  assert.match(s.notes[3], /Bạn 4/);
});
test("Đồng phiếu, Thợ Săn kéo Lang Nhân, Kẻ Chán Đời đồng thắng", () => {
  const s = game("hunter", "wolf", "minion", "villager", "tanner", "villager");
  s.votes = { "0": "1", "1": "0", "2": "4", "3": "0", "4": "3", "5": "4" };
  assert.deepEqual(outcome(s).killed, ["0", "4", "1"]);
  assert.deepEqual(outcome(s).winners, ["0", "3", "4", "5"]);
  assert.match(outcome(s).reason, /Kẻ Chán Đời cũng bị loại/);
  s.votes = { "0": "4", "1": "4" };
  assert.match(outcome(s).reason, /Kẻ Chán Đời bị loại và thắng một mình/);
  assert.deepEqual(outcome(s).winners, ["4"]);
  s.cards[1] = "villager";
  assert.deepEqual(outcome(s).winners, ["4"]);
  s.votes = {};
  assert.deepEqual(outcome(s).winners, ["0", "1", "3", "5"]);
});
test("Lá Song Trùng ở giữa giữ nguyên tên và bảng kết quả tồn tại khi có người rời phòng", () => {
  let s = game("wolf", "villager", "villager");
  s.cards[":1"] = "copy";
  while (s.phase !== "result") s = next(s);
  assert.equal(s.result?.center[0], "copy");
  s = send(s, "0", { op: "leave" });
  assert.equal(s.host, "1");
  assert.equal(s.result?.players.length, 3);
  assert.equal(s.players.length, 2);
});
test("Chủ phòng rời sảnh trước ván thì toàn bộ phòng bị giải tán", () => {
  const s = send(room(3), "0", { op: "leave" });
  assert.deepEqual(s.players, []);
  assert.equal(s.host, "");
  assert.throws(() => change(s, "1", { op: "sync" }));
});
test("Lượt riêng, không lộ tiến độ, không tự hết giờ và không tráo lại khi tải lại", () => {
  let s = game("villager", "trouble", "awake");
  assert.equal(s.turn, "trouble");
  const sleeping = view(s, "0", "ABCD");
  assert.equal(sleeping.turn, undefined);
  assert.ok(!("until" in sleeping));
  assert.throws(() => send(s, "1", { op: "finishTurn" }));
  assert.throws(() => send(s, "0", { op: "finishTurn" }));
  s = act(s, "1", "0", "2");
  assert.deepEqual(view(s, "0", "ABCD"), sleeping);
  s = change(JSON.parse(JSON.stringify(s)), "1", { op: "sync" });
  assert.equal(s.cards["0"], "awake");
  assert.deepEqual(view(s, "1", "ABCD").effects?.[0].shown, {});
  assert.deepEqual(
    s.effects[1][0].targets.map((p) => p.id),
    ["0", "2"],
  );
  assert.throws(() => act(s, "1", "0", "2"));
  s = next(s);
  assert.deepEqual(view(s, "0", "ABCD"), sleeping);
  assert.deepEqual(view(s, "2", "ABCD").effects?.[0].shown, { "2": "villager" });
  assert.equal(view(s, "1", "ABCD").note, undefined);
  assert.equal(next(s).phase, "day");
});
test("Từng Lang Nhân phải xác nhận, chỉ chủ phòng quản lý và mở bỏ phiếu", () => {
  let s = game("villager", "wolf", "wolf");
  s = send(s, "1", { op: "finishTurn" });
  assert.equal(view(s, "1", "ABCD").turn, undefined);
  assert.equal(view(s, "2", "ABCD").turn, "wolf");
  for (const op of ["pause", "transferHost", "kick", "cancelGame"] as const)
    assert.throws(() => send(s, "1", { op, target: "2" }));
  s = send(s, "0", { op: "pause", turn: undefined });
  assert.equal(view(s, "2", "ABCD").effects, undefined);
  assert.throws(() => send(s, "2", { op: "finishTurn" }));
  s = send(s, "0", { op: "transferHost", target: "1" });
  assert.throws(() => send(s, "0", { op: "resume" }));
  s = send(s, "1", { op: "resume" });
  s = next(s);
  assert.equal(s.phase, "day");
  assert.throws(() => send(s, "0", { op: "skipDay" }));
  s = next(s);
  s = send(s, "1", { op: "cancelGame" });
  assert.equal(s.phase, "lobby");
  assert.deepEqual(s.cards, {});
  assert.equal(s.host, "1");
});
test("Ghế trống giữ lá, bỏ lượt và phiếu, không tính phe", () => {
  let s = game("villager", "wolf", "villager", "villager", "seer");
  s = send(s, "0", { op: "kick", target: "1", turn: undefined });
  assert.equal(s.cards["1"], "wolf");
  assert.throws(() => change(s, "1", { op: "sync" }));
  assert.throws(() => act(s, "4", "1"));
  assert.equal(s.turn, "seer");
  s = next(next(s));
  s = send(s, "2", { op: "vote", target: "3" });
  s = send(s, "3", { op: "vote", target: "0" });
  s = send(s, "0", { op: "kick", target: "3" });
  assert.deepEqual(s.votes, {});
  assert.ok(view(s, "2", "ABCD").revote);
  assert.deepEqual(view(s, "2", "ABCD").awaitingVotes, ["0", "2", "4"]);
  s = next(s);
  assert.deepEqual(s.result?.winners, ["0", "2", "4"]);
  assert.equal(s.result?.emptyCards[1], "wolf");
  assert.deepEqual(send(s, "0", { op: "again" }).vacancies, []);
});
test("Mời ra trong lúc chia, tạm dừng và khi chỉ còn hai người", () => {
  let s = send(room(3), "0", { op: "start" });
  s = send(s, "0", { op: "ready" });
  assert.deepEqual(send(s, "0", { op: "ready" }), s);
  s = send(s, "1", { op: "ready" });
  s = send(s, "0", { op: "pause" });
  s = send(s, "0", { op: "kick", target: "2" });
  assert.equal(s.phase, "deal");
  assert.ok(s.paused);
  s = send(s, "0", { op: "resume" });
  assert.notEqual(s.phase, "deal");
  s = send(s, "0", { op: "kick", target: "1" });
  assert.equal(s.phase, "lobby");
  assert.equal(s.paused, false);
});
test("Không dùng kỹ năng có lời nhắn riêng và được ghi đúng một lần khi công bố kết quả", () => {
  for (const [role, decision] of [
    ["trouble", "không tráo bài"],
    ["robber", "không ăn trộm bài"],
    ["seer", "không xem bài"],
  ] as const) {
    let s = act(game(role, "villager", "hunter"), "0");
    assert.equal(view(s, "0", "TEST").note, `Bạn đã chọn ${decision}.`);
    assert.equal(view(s, "1", "TEST").note, undefined);
    assert.equal(view(s, "1", "TEST").result, undefined);
    s = send(s, "0", { op: "sync" });
    assert.throws(() => act(s, "0"));
    while (s.phase !== "result") s = next(s);
    const log = view(s, "1", "TEST").result!.log;
    assert.equal(log.length, 1);
    assert.ok(log[0].includes(decision));
  }
  const copy = act(act(game("copy", "trouble", "villager"), "0", "1"), "0");
  assert.equal(view(copy, "0", "TEST").note, "Bạn đã chọn không tráo bài.");
  assert.equal(copy.log[1], "An (Tráo Chủ) đã chọn không tráo bài.");
});

test("Ví dụ sân đình cho cùng phiếu bầu nhưng đổi phe thắng khi An tráo bài", () => {
  const swap = wakeExample(true);
  const pass = wakeExample(false);
  assert.deepEqual(swap.turns.map((t) => t.role), ["wolf", "seer", "robber", "trouble", "awake"]);
  assert.equal(swap.turns[1].cards.Bình, "wolf");
  assert.equal(swap.turns[2].cards.Lan, "wolf");
  assert.equal(swap.turns[3].cards.Mai, "wolf");
  assert.equal(pass.turns[3].cards.Mai, "awake");
  assert.equal(pass.result.final.Lan, "wolf");
  assert.deepEqual(pass.result.votes, swap.result.votes);
  assert.deepEqual(swap.result.killed, ["Mai"]);
  assert.ok(swap.result.winners.includes("Phước"));
  assert.deepEqual(pass.result.winners, ["Lan"]);
  assert.ok(pass.result.log.includes("An (Tráo Chủ) đã chọn không tráo bài."));
});

test("Lá giữa tự bỏ qua, có thể không tráo, Bợm Rượu bắt buộc đổi", () => {
  assert.equal(game("villager", "hunter", "tanner").phase, "day");
  let s = game("trouble", "drunk", "villager");
  const before = s.cards;
  s = act(s, "0");
  assert.deepEqual(s.cards, before);
  s = next(s);
  assert.throws(() => act(s, "1"));
  assert.throws(() => send(s, "1", { op: "finishTurn" }));
  assert.deepEqual(act(s, "1", ":2").effects[1][0].shown, {});
});
test("Thầy Bói lật từng lá giữa, không được soi thêm người hoặc lật lại sau khi tải trang", () => {
  for (const copied of [false, true]) {
    let s = copied
      ? act(game("copy", "seer", "villager"), "0", "1")
      : game("seer", "villager", "hunter");
    s = act(s, "0", ":1");
    const synced = change(JSON.parse(JSON.stringify(s)), "0", { op: "sync" });
    const v = view(synced, "0", "ABCD");
    assert.equal(v.action, "seer");
    assert.equal(v.note, undefined);
    assert.deepEqual(v.effects?.at(-1)?.shown, { ":1": "wolf" });
    assert.equal(view(synced, "1", "ABCD").effects, undefined);
    assert.throws(() => act(synced, "0", "1"));
    assert.throws(() => act(synced, "0", ":1"));
    assert.throws(() => act(synced, "0", ":2", ":3"));
    assert.throws(() => act(synced, "0"));
    assert.throws(() => send(synced, "0", { op: "finishTurn" }));
    s = act(synced, "0", ":3");
    assert.equal(s.actions[0], undefined);
    assert.match(s.notes[0], /Lang Nhân.*Kẻ Chán Đời/);
    assert.equal(view(s, "0", "ABCD").note, undefined);
    assert.throws(() => act(s, "0", ":2"));
    assert.notEqual(next(s).turn, s.turn);
  }
});

test("Lượt thử của cả 12 vai dùng đúng thao tác và không thay đổi bàn ban đầu", () => {
  const choices: Partial<Record<Role, string[]>> = {
    seer: [":1"], wolf: [":2"], robber: ["an"], trouble: ["an", "lan"], drunk: [":3"], copy: ["lan"],
  };
  for (const role of allRoles) {
    const initial = startPractice(role);
    let s = initial;
    assert.equal(view(s, "me", "DEMO").turn, order.includes(role) ? role : undefined);
    if (!order.includes(role)) assert.equal(s.actions.me, undefined);
    for (let i = 0; i < 2 && s.actions.me; i++) {
      const action = s.actions.me;
      s = practiceStep(s, { op: "act", action, choices: i && action === "seer" ? [":2"] : choices[action] });
    }
    const v = view(s, "me", "DEMO");
    assert.equal(v.action, undefined);
    if (role === "seer") assert.equal(v.effects?.length, 2);
    if (role === "drunk" || role === "trouble") assert.deepEqual(v.effects?.[0].shown, {});
    if (role === "robber") assert.deepEqual(v.effects?.[0].shown, { me: "seer" });
    if (role === "awake") assert.deepEqual(v.effects?.[0].shown, { me: "robber" });
    if (role === "copy") assert.equal(v.copied, "robber");
    assert.equal(practiceStep(s, { op: "finishTurn" }).phase, "day");
    assert.deepEqual(initial, startPractice(role));
  }
});
test("Bàn thử hỗ trợ các tình huống nhận mặt và lượt sau của Người Song Trùng", () => {
  for (const role of ["mason", "minion", "wolf"] as const) {
    const normal = startPractice(role);
    const other = startPractice(role, true);
    assert.equal(!!normal.effects.me, role !== "wolf");
    assert.equal(!!other.effects.me, role === "wolf");
  }
  assert.equal(startPractice("awake", true).cards.me, "awake");
  const copy = practiceStep(startPractice("copy"), { op: "act", action: "copy", choices: ["binh"] });
  const pack = practiceStep(copy, { op: "finishTurn" });
  assert.equal(pack.turn, "wolf");
  assert.equal(pack.effects.me[0].targets[0].id, "binh");
  assert.equal(practiceStep(pack, { op: "finishTurn" }).phase, "day");
});

test("Ba vai ngủ chờ từng người trong ván mẫu rồi tự đến sáng", () => {
  for (const role of ["villager", "hunter", "tanner"] as const) {
    const initial = startPractice(role);
    let s = initial;
    for (const name of ["Bình", "Phước", "Phát"]) {
      assert.equal(s.phase, "night");
      assert.deepEqual(s.players.filter((p) => s.pending.includes(p.id)).map((p) => p.name), [name]);
      s = guestTurn(s);
    }
    assert.equal(s.phase, "day");
    assert.deepEqual(s, practiceStep(initial, { op: "finishTurn" }));
    assert.equal(guestTurn(s), s);
  }
  const active = startPractice("seer");
  assert.equal(guestTurn(active), active);
});

function practiceVote(role: Role, alternate = false) {
  const deal = startPractice(role, alternate, "deal");
  assert.equal(view(deal, "me", "DEMO").mine, role);
  assert.deepEqual(deal.ready, ["binh"]);
  assert.equal(guestReady(deal), deal);
  let s = practiceStep(deal, { op: "ready" });
  for (const names of [["Phước", "Phát"], ["Phát"]]) {
    const v = view(s, "me", "DEMO");
    assert.equal(v.phase, "deal");
    assert.equal(v.mine, undefined);
    assert.deepEqual(v.players.filter((p) => !v.ready.includes(p.id)).map((p) => p.name), names);
    s = guestReady(s);
  }
  assert.equal(guestReady(s), s);
  assert.equal(s.phase, "night");
  const choices: Partial<Record<Role, string[]>> = {
    seer: ["binh"], wolf: [":1"], robber: ["binh"], trouble: ["an", "binh"], drunk: [":2"], copy: ["binh"],
  };
  while (s.phase === "night") {
    const action = view(s, "me", "DEMO").action;
    s = practiceStep(s, action ? { op: "act", action, choices: choices[action] } : { op: "finishTurn" });
  }
  assert.equal(s.phase, "day");
  assert.equal(practiceClues(s).length, 3);
  return practiceStep(s, { op: "skipDay" });
}

function settle(s: State, target: string) {
  assert.equal(s.phase, "vote");
  assert.equal(guestVote(s), s);
  s = practiceStep(s, { op: "vote", target });
  assert.throws(() => practiceStep(s, { op: "vote", target }));
  for (let i = 1; i <= 3; i++) {
    assert.equal(view(s, "me", "DEMO").voted, i);
    assert.equal(s.result, undefined);
    s = guestVote(s);
  }
  assert.equal(s.phase, "result");
  assert.equal(s.result?.votes.me, target);
  assert.equal(s.result?.center.length, 3);
  return s.result!;
}

test("Chơi từ nhận bài đến kết quả với đủ vai và các tình huống mẫu", () => {
  for (const role of allRoles) {
    for (const alternate of [false, true]) {
      const s = practiceVote(role, alternate);
      assert.throws(() => practiceStep(s, { op: "vote", target: "me" }));
      const result = settle(s, "binh");
      assert.equal(result.original.me, role);
      assert.equal(result.players.length, 4);
      assert.ok(result.killed.includes("binh"));
      if (role === "robber" || role === "drunk") assert.equal(result.final.me, "wolf");
      if (role === "trouble") assert.equal(result.final.an, "wolf");
      if (role === "awake") assert.equal(result.final.me, alternate ? "awake" : "robber");
    }
  }
});

test("Phiếu của người chơi thay đổi kết quả, kể cả khi hòa hoặc Thợ Săn bị loại", () => {
  const s = practiceVote("seer");
  assert.ok(settle(s, "binh").winners.includes("me"));
  assert.ok(!settle(s, "an").winners.includes("me"));
  assert.deepEqual(settle(s, "lan").killed, []);
  assert.deepEqual(settle(practiceVote("hunter"), "lan").killed, ["me", "lan"]);
  assert.deepEqual(settle(practiceVote("tanner"), "binh").killed, ["me", "binh"]);
  assert.deepEqual(settle(practiceVote("tanner"), "an").winners, ["me"]);
});

test("Tráo Chủ có thể suy luận từ lời kể trước khi tráo và loại đúng Lang Nhân", () => {
  const night = practiceStep(startPractice("trouble"), {
    op: "act", action: "trouble", choices: ["binh", "lan"],
  });
  const day = practiceStep(night, { op: "finishTurn" });
  assert.match(practiceClues(day)[0].line, /Bình.*Lang Nhân/);
  const result = settle(practiceStep(day, { op: "skipDay" }), "lan");
  assert.deepEqual(result.killed, ["lan"]);
  assert.ok(result.winners.includes("me"));
});
