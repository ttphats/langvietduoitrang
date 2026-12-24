import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";

const tokens = Array.from({ length: 16 }, () => randomBytes(32).toString("hex"));
let code;
async function request(i, op, payload = {}, expected = 200) {
  const res = await fetch("http://localhost:3107/api/room", {
    method: "POST",
    headers: { Authorization: "Bearer " + tokens[i], "Content-Type": "application/json" },
    body: JSON.stringify({ code, op, ...payload }),
  });
  const data = await res.json();
  assert.equal(res.status, expected, data.error);
  return data.view;
}
code = (await request(0, "create", { name: "An" })).code;
const guests = Array.from({ length: 14 }, (_, i) => i + 1);
await Promise.all(guests.map((i) => request(i, "join", { name: "Bạn " + i })));
await request(15, "join", { name: "Bạn thứ 16" }, 400);
await request(15, "sync", {}, 400);
const lobby = await request(0, "sync");
assert.equal(lobby.players.length, 15);
assert.equal(lobby.deck.length, 18);
const state = ({ round, revision, phase, turn }) => ({ round, revision, phase, turn });
await request(1, "start", state(lobby), 400);
const deal = await request(0, "start", state(lobby));
const seats = [0, ...guests];
const views = await Promise.all(seats.map((i) => request(i, "sync")));
assert.equal(new Set(views.map((v) => v.me)).size, 15);
for (const v of views) {
  assert.ok(v.mine);
  assert.ok(v.players.every((p) => Object.keys(p).length === 2));
  assert.ok(!("cards" in v || "votes" in v || "result" in v));
}
assert.equal(deal.mine, views[0].mine);
await Promise.all(seats.map((i) => request(i, "ready", state(deal))));
const night = await Promise.all(seats.map((i) => request(i, "sync")));
assert.ok(night.every((v) => v.phase === "night" && v.turn === "copy" && v.until === night[0].until));
assert.ok(night.filter((v) => !!v.action).length <= 1);
console.log("15 phiên riêng biệt, chặn người thứ 16 và chia bài đồng bộ thành công.");
