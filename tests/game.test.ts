import { test } from "node:test";
import assert from "node:assert/strict";
import { change, view, outcome, type State } from "../lib/gameLogic";
import { preset, deckIssue, allRoles } from "../lib/roles";
import type { Command, Role } from "../types/game";

function room(n: number) {
  let s = change(null, "0", { op: "create", name: "An" });
  for (let i = 1; i < n; i++) s = change(s, "" + i, { op: "join", name: "Bạn " + i });
  return s;
}
const send = (s: State, who: string, c: Command, t = 1000) =>
  change(s, who, { round: s.round, revision: s.revision, phase: s.phase, turn: s.turn, ...c }, t);
function game(...list: Role[]) {
  let s = send(room(list.length), "0", { op: "start" });
  s.deck = [...list, "wolf", "villager", "tanner"];
  s.original = Object.fromEntries(list.map((r, i) => [i, r]));
  s.cards = { ...s.original, ":1": "wolf", ":2": "villager", ":3": "tanner" };
  for (const p of s.players) s = send(s, p.id, { op: "ready" });
  return s;
}
const next = (s: State) => send(s, "0", { op: "advance" }, s.until);
const act = (s: State, who: string, ...choices: string[]) =>
  send(s, who, { op: "act", action: s.actions[who], choices });
test("Bộ gợi ý và một ván đủ lượt từ 3 đến 15 người", () => {
  for (let n = 3; n <= 15; n++) {
    let s = room(n);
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
    while (s.phase !== "vote") s = next(s);
    assert.throws(() => send(s, "0", { op: "vote", target: "0" }));
    for (let i = 0; i < n; i++) {
      s = send(s, "" + i, { op: "vote", target: "" + ((i + 1) % n) });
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
  assert.throws(() => change(room(15), "x", { op: "join", name: "Tràn" }));
});
test("Sói đơn độc, Tiên Tri, đổi bài nối tiếp, Mất Ngủ nhìn bài cuối", () => {
  let s = game("wolf", "seer", "robber", "trouble", "drunk", "awake");
  assert.throws(() => act(s, "1", "0"));
  s = act(s, "0", ":1");
  assert.match(s.notes[0], /Ma Sói/);
  assert.equal(view(s, "1", "ABCD").note, undefined);
  s = next(s);
  assert.throws(() => act(s, "1", ":2", ":2"));
  assert.throws(() => act(s, "1", "1"));
  assert.throws(() => act(s, "1", ":1", "2"));
  s = act(s, "1", ":2", ":3");
  assert.match(s.notes[1], /Thợ Thuộc Da/);
  assert.throws(() => act(s, "1", "0"));
  s = act(next(s), "2", "0");
  assert.equal(s.cards[2], "wolf");
  s = act(next(s), "3", "2", "5");
  assert.equal(s.cards[5], "wolf");
  s = act(next(s), "4", ":3");
  assert.equal(s.cards[":3"], "drunk");
  assert.equal(s.cards[4], "tanner");
  assert.doesNotMatch(s.notes[4], /Thuộc Da/);
  s = next(s);
  assert.match(s.notes[5], /Ma Sói/);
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
    if (role === "minion") assert.match(s.notes[0], /Không có Sói/);
    while (s.phase === "night") {
      s = next(s);
      assert.equal(s.actions[0], undefined);
      if (s.turn === role && ["wolf", "awake", "mason"].includes(role)) assert.ok(s.notes[0]);
    }
  }
});
test("Tay Sai chỉ biết Sói, hai Hội Tam Điểm nhận nhau", () => {
  let s = game("wolf", "wolf", "minion", "mason", "mason");
  assert.equal(s.actions[0], undefined);
  assert.doesNotMatch(s.notes[0], /Bạn 2/);
  s = next(s);
  assert.match(s.notes[2], /An, Bạn 1/);
  s = next(s);
  assert.match(s.notes[3], /Bạn 4/);
});
test("Đồng phiếu, Thợ Săn kéo Sói, Thợ Thuộc Da đồng thắng", () => {
  const s = game("hunter", "wolf", "minion", "villager", "tanner", "villager");
  s.votes = { "0": "1", "1": "0", "2": "4", "3": "0", "4": "3", "5": "4" };
  assert.deepEqual(outcome(s).killed, ["0", "4", "1"]);
  assert.deepEqual(outcome(s).winners, ["0", "3", "4", "5"]);
  s.votes = { "0": "4", "1": "4" };
  assert.deepEqual(outcome(s).winners, ["1", "2", "4"]);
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
