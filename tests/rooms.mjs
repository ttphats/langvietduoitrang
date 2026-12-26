import { pathToFileURL } from "node:url";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";

if (import.meta.url === pathToFileURL(process.argv[1]).href) await exercise();
export async function exercise(local, GameError, seatLimit = true) {
const tokens = Array.from({ length: 30 }, () => randomBytes(32).toString("hex"));
let code;
async function request(i, op, payload = {}, expected = 200) {
  if (local) {
    const result = local(tokens[i], { code, op, ...payload });
    if (expected === 400) return assert.rejects(result, GameError);
    return (await result).view;
  }
  const res = await fetch("http://localhost:3107/api/room", {
    method: "POST",
    headers: { Authorization: "Bearer " + tokens[i], "Content-Type": "application/json" },
    body: JSON.stringify({ code, op, ...payload }),
  });
  const data = await res.json();
  assert.equal(res.status, expected, data.error);
  if (op === "restore" && !data.view) {
    assert.deepEqual(data.presence, {});
    assert.equal(data.since, 0);
  }
  return data.view;
}
code = (await request(0, "create", { name: "An" })).code;
assert.equal(await request(1, "restore"), null);
assert.equal((await request(0, "restore")).players.length, 1);
const guests = Array.from({ length: 28 }, (_, i) => i + 1);
await Promise.all(guests.map((i) => request(i, "join", { name: "Bạn " + i })));
await request(29, "join", { name: "Bạn thứ 30" }, 400);
await request(29, "sync", {}, 400);
const lobby = await request(0, "sync");
assert.equal(lobby.players.length, 29);
assert.equal(lobby.deck.length, 32);
const state = ({ round, revision, phase, turn }) => ({ round, revision, phase, turn });
await request(1, "start", state(lobby), 400);
const deal = await request(0, "start", state(lobby));
const seats = [0, ...guests];
const views = await Promise.all(seats.map((i) => request(i, "sync")));
assert.equal(new Set(views.map((v) => v.me)).size, 29);
for (const v of views) {
  assert.ok(v.mine);
  assert.ok(v.players.every((p) => Object.keys(p).length === 2));
  assert.ok(!("cards" in v || "votes" in v || "result" in v));
}
assert.equal(deal.mine, views[0].mine);
await Promise.all(seats.map((i) => request(i, "ready", state(deal))));
const night = await Promise.all(seats.map((i) => request(i, "sync")));
assert.ok(night.every((v) => v.phase === "night" && !("until" in v)));
const awake = night.filter((v) => v.turn);
assert.ok(awake.length > 0 && awake.length < 29);
assert.equal(new Set(awake.map((v) => v.turn)).size, 1);
for (const v of night.filter((v) => !v.turn)) assert.ok(!v.note && !v.action && !v.effects);
const paused = await request(0, "pause", state(night[0]));
assert.equal(paused.paused, true);
await request(1, "resume", state(paused), 400);
const passed = await request(0, "transferHost", { ...state(paused), target: views[1].me });
assert.equal(passed.host, views[1].me);
const kicked = await request(1, "kick", { ...state(passed), target: views[2].me });
assert.equal(kicked.players.length, 28);
await request(2, "sync", {}, 400);
assert.equal(await request(2, "restore"), null);
const reset = await request(1, "cancelGame", state(kicked));
assert.equal(reset.phase, "lobby");
assert.equal(reset.players.length, 28);
await request(2, "join", { name: "Bình" });
const second = await request(1, "start", state(await request(1, "sync")));
await Promise.all(seats.map((i) => request(i, "ready", state(second))));
const all = () => Promise.all(seats.map((i) => request(i, "sync")));
let players = await all();
for (let stage = 0; stage < 9 && players[0].phase === "night"; stage++) {
  const awake = players.filter((v) => v.turn);
  assert.ok(awake.length);
  assert.equal(new Set(awake.map((v) => v.turn)).size, 1);
  await Promise.all(
    players.map(async (v, i) => {
      if (!v.turn) {
        assert.ok(!v.note && !v.action && !v.effects && !v.copied && !v.mine);
        return;
      }
      while (v.action) {
        const others = v.players.filter((p) => p.id !== v.me).map((p) => p.id);
        const choices = {
          copy: [others[0]],
          wolf: [":1"],
          seer: [":1", ":2"],
          trouble: others.slice(0, 2),
          robber: [others[0]],
          drunk: [":3"],
        }[v.action];
        v = await request(i, "act", { ...state(v), action: v.action, choices });
        assert.deepEqual(await request(i, "sync"), v);
      }
      await request(i, "finishTurn", state(v));
    }),
  );
  players = await all();
}
assert.ok(players.every((v) => v.phase === "day"));
await request(0, "skipDay", state(players[0]), 400);
const vote = await request(1, "skipDay", state(players[1]));
await Promise.all(
  seats.map((i) => request(i, "vote", { ...state(vote), target: players[(i + 1) % 29].me })),
);
const results = await all();
assert.ok(results.every((v) => v.phase === "result"));
for (const v of results) assert.deepEqual(v.result, results[0].result);
assert.deepEqual(results[0].result.killed, []);

async function fillRoom(name) {
  const host = await request(0, "create", { name });
  code = host.code;
  await Promise.all(
    guests.map((i) => request(i, "join", { name: `${name} ${i}` })),
  );
  assert.equal((await request(0, "sync")).players.length, 29);
}
await fillRoom("Làng B");
await fillRoom("Làng C");
const capacityLobby = await request(0, "create", { name: "Làng giới hạn" });
code = capacityLobby.code;
await request(1, "join", { name: "Khách 1" });
await request(2, "join", { name: "Khách 2" });
if (seatLimit) await request(3, "join", { name: "Khách 3" }, 400);
const beforeHostLeaves = await request(0, "sync");
assert.equal(beforeHostLeaves.players.length, 3);
assert.equal(await request(0, "leave", state(beforeHostLeaves)), null);
assert.equal(await request(1, "restore"), null);

const replacement = await request(0, "create", { name: "Làng thay thế" });
code = replacement.code;
await request(1, "join", { name: "Khách 1" });
await request(2, "join", { name: "Khách 2" });
if (seatLimit) await request(3, "join", { name: "Khách 3" }, 400);
return code;
}
