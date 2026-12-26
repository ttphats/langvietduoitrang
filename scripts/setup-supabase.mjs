import postgres from "postgres";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const env = process.env;
let db;
let stage = "kiểm tra cấu hình";
try {
  const url = new URL(env.NEXT_PUBLIC_SUPABASE_URL);
  const address = new URL(env.SUPABASE_DB_URL);
  const ref = url.hostname.split(".")[0];
  assert.equal(url.protocol, "https:");
  assert.match(url.hostname, /^[a-z0-9]+\.supabase\.co$/);
  assert.ok(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.startsWith("sb_publishable_"));
  assert.ok(env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
  assert.ok(address.hostname.endsWith(".pooler.supabase.com") && address.username.endsWith("." + ref)
    || address.hostname === "db." + url.hostname);
  assert.ok(address.password && !/^\[.*\]$/.test(decodeURIComponent(address.password)));
  stage = "kết nối PostgreSQL";
  db = postgres(env.SUPABASE_DB_URL, {
    prepare: false, max: 1, connect_timeout: 8, ssl: { rejectUnauthorized: true, ca: await readFile("supabase/prod-ca-2021.crt", "utf8") },
  });
  const [existing] = await db`select to_regclass('village.rooms') as rooms,
    to_regclass('public.village_views') as views`;
  if (!existing.rooms && !existing.views) {
    stage = "tạo bảng và chính sách";
    const migration = await readFile("supabase/migrations/202612260001_village.sql", "utf8");
    await db.unsafe(migration);
    console.log("Đã áp dụng migration.");
  }
  stage = "kiểm tra Realtime và quyền đọc";
  const [check] = await db`select
    exists(select 1 from pg_publication_tables where pubname='supabase_realtime'
      and schemaname='public' and tablename='village_views') as published,
    has_table_privilege('anon','public.village_views','select') as anonymous,
    has_schema_privilege('authenticated','village','usage') as exposed,
    has_table_privilege('authenticated','public.village_views','insert,update,delete') as writable`;
  assert.ok(check.published && !check.anonymous && !check.exposed && !check.writable);
  const uid = randomUUID();
  const project = env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const rollback = new Error("rollback");
  try {
    await db.begin(async (tx) => {
      await tx`insert into public.village_views(code, player, project, payload, expires)
        values ('_test', ${uid}, ${project}, '{}', ${Date.now()+60000})`;
      await tx.unsafe("set local role authenticated");
      for (const sub of [uid, randomUUID()]) {
        const claims = JSON.stringify({sub, aud:project, iss:"https://securetoken.google.com/"+project});
        await tx`select set_config('request.jwt.claims', ${claims}, true)`;
        const rows = await tx`select id from public.village_views where code='_test' and player=${uid}`;
        assert.equal(rows.length, sub === uid ? 1 : 0);
      }
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
  console.log("PostgreSQL, publication và RLS đạt. Dữ liệu kiểm tra đã rollback.");
} catch (error) {
  console.error("Không hoàn tất bước", stage, error.code ?? error.name);
  process.exitCode = 1;
} finally {
  await db?.end({timeout: 2});
}
