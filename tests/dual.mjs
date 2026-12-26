import { PGlite } from "@electric-sql/pglite";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { exercise } from "./rooms.mjs";

process.env.NEXT_PUBLIC_GAME_LOCAL = "1";
process.env.SUPABASE_ROOMS = "1";
const { processCommand, cleanup } = await import("../.next/room-checks/lib/rooms.js");
const { SqlRooms, Full } = await import("../.next/room-checks/lib/sqlRooms.js");
const { GameError } = await import("../.next/room-checks/lib/gameError.js");
const token = () => randomBytes(32).toString("hex");

test("Dual storage: storage threshold, private views, fallback and cleanup", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    grant usage on schema auth to authenticated;
    create function auth.jwt() returns jsonb language sql stable as
      $$select current_setting('request.jwt.claims')::jsonb$$;
    create publication supabase_realtime;
  `);
  await db.exec(await readFile("supabase/migrations/202612260001_village.sql", "utf8"));
  let simulatedBytes;
  const store = new SqlRooms((work) => db.transaction((tx) =>
    work(async (sql, args) => {
      if (simulatedBytes !== undefined && sql.includes("pg_database_size"))
        return [{ used: String(simulatedBytes) }];
      return (await tx.query(sql, args)).rows;
    })), "test-project");
  const send = (id, command) => processCommand(id, command, store);
  await t.test("Switch at 70, fallback before writing, drain and keep existing routes", async () => {
    const host = token();
    const first = await Promise.all(Array.from({ length: 70 }, () =>
      send(host, { op: "create", name: "An" })));
    assert.ok(first.every(({ view }) => !view.code.startsWith("I")));
    const { view } = await send(host, { op: "create", name: "An" });
    assert.match(view.code, /^I/);
    const unavailable = new SqlRooms(async () => { throw new Error("offline"); }, "test-project");
    const fallback = await processCommand(host, { op: "create", name: "An" }, unavailable);
    assert.ok(!fallback.view.code.startsWith("I"));
    process.env.SUPABASE_ROOMS = "drain";
    assert.equal((await send(host, { op: "restore", code: view.code })).view.me, view.me);
    for (const { view: v } of [...first, fallback, { view }]) {
      const { code, phase, revision, round } = v;
      await send(host, { op: "leave", code, phase, revision, round });
    }
    process.env.SUPABASE_ROOMS = "1";
  });
  await t.test("Primary store alone accepts 90 seats", async () => {
    await exercise(processCommand, GameError);
  });
  const code = await exercise(send, GameError, false);
  assert.match(code, /^I[A-Z]{3}$/);
  const usage = async () => Number((await db.query("select sum(seats) as n from village.rooms")).rows[0].n);
  assert.equal(await usage(), 90);
  simulatedBytes = 449_999_999;
  const guest = token();
  const join = { op: "join", name: "Khách mới", code };
  await send(guest, join);
  assert.equal(await usage(), 91);
  simulatedBytes = 450_000_000;
  await assert.rejects(send(token(), { op: "create", name: "Overflow" }), Full);
  await assert.rejects(send(token(), { ...join, name: "Hồng" }), Full);
  assert.equal((await send(guest, join)).view.players.length, 4);
  const { view } = await send(guest, { op: "restore", code });
  const { phase, revision, round } = view;
  await send(guest, { op: "leave", code, phase, revision, round });
  assert.equal(await usage(), 90);
  const [row] = (await db.query("select player from public.village_views where code=$1 and payload is not null", [code])).rows;
  const visible = (project) => db.transaction(async (tx) => {
    await tx.query("set local role authenticated");
    await tx.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({
      sub: row.player, aud: project, iss: "https://securetoken.google.com/" + project,
    })]);
    return (await tx.query("select code,player,payload from public.village_views")).rows;
  });
  const mine = await visible("test-project");
  assert.ok(mine.every((entry) => entry.player === row.player));
  assert.equal(JSON.parse(mine.find((entry) => entry.code === code).payload).me, row.player);
  assert.deepEqual(await visible("other-project"), []);
  await assert.rejects(db.exec("set role anon; select * from public.village_views"));
  await db.exec("reset role");
  await db.query("update village.rooms set expires=0 where code=$1", [code]);
  await db.query("update public.village_views set expires=0 where code=$1", [code]);
  await cleanup(store);
  assert.equal(await usage(), 87);
  assert.equal((await visible("test-project")).filter((entry) => entry.code === code).length, 0);
  process.env.SUPABASE_ROOMS = "drain";
  await assert.rejects(send(token(), { op: "create", name: "Drain" }), Full);
  process.env.SUPABASE_ROOMS = "1";
  simulatedBytes = undefined;
  const attempts = await Promise.allSettled(Array.from({ length: 12 }, () =>
    send(token(), { op: "create", name: "Khách" })));
  assert.equal(attempts.filter((x) => x.status === "fulfilled").length, 12);
  assert.equal(await usage(), 99);
});
