import postgres from "postgres";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cloud, config, type Presence } from "./firebase";
import { GameError } from "./gameLogic";

export type Room = {
  data: string;
  views: Record<string, string>;
  expires: number;
  presence?: Presence;
  since: number;
};
export type Update<T> = (room?: Room) => [Room | null | undefined, T];
type Query = (sql: string, args?: (string | number)[]) => Promise<Record<string, unknown>[]>;
export type Transaction = <T>(work: (query: Query) => Promise<T>) => Promise<T>;
export class AdmissionUnavailable extends Error {}
export class Full extends GameError {}
// Keep 50 MB of headroom for games in progress and index growth.
const admissionBytes = 450_000_000;

export class SqlRooms {
  constructor(private transaction: Transaction, private project: string) {}

  cleanup() {
    return this.transaction(async (query) => {
      const now = Date.now();
      await query("delete from village.rooms where expires <= $1", [now]);
      await query("delete from public.village_views where expires <= $1", [now]);
    });
  }

  transact<T>(code: string, update: Update<T>): Promise<T> {
    let started = false;
    return this.transaction(async (query) => {
      // Also serialize creation of a code that doesn't have a row yet.
      await query("select pg_advisory_xact_lock(2101, hashtext($1))", [code]);
      const [row] = await query("select snapshot from village.rooms where code = $1 for update", [code]);
      const old = row?.snapshot as Room | undefined;
      started = true;
      const [next, answer] = update(old);
      if (next === undefined) return answer;
      const now = Date.now();
      const views = next?.views ?? {};
      const count = Object.keys(views).length;
      const previous = old && old.expires > now ? Object.keys(old.views).length : 0;
      if (count > previous) {
        // A separate lock guards cross-room admissions under READ COMMITTED.
        await query("select pg_advisory_xact_lock(2102, 0)");
        const [usage] = await query("select sum(pg_database_size(datname)) as used from pg_database");
        if (Number(usage.used) >= admissionBytes)
          throw new Full("Kho dữ liệu của làng gần đầy. Vui lòng quay lại sau.");
      }
      if (next && old?.data === next.data && previous && old.expires === next.expires) {
        await query(
          "update village.rooms set snapshot=jsonb_set(snapshot, '{presence}', $2::text::jsonb) where code=$1",
          [code, JSON.stringify(next.presence ?? {})],
        );
        return answer;
      }
      if (next) {
        await query(
          `insert into village.rooms(code,snapshot,seats,expires) values($1,$2::text::jsonb,$3,$4)
           on conflict(code) do update set snapshot=excluded.snapshot,
           seats=excluded.seats, expires=excluded.expires`,
          [code, JSON.stringify(next), count, next.expires],
        );
      } else await query("delete from village.rooms where code=$1", [code]);

      if (old?.data !== next?.data || !previous) {
        const changes: Record<string, string | null> = { ...views };
        for (const uid of Object.keys(old?.views ?? {}))
          if (!Object.hasOwn(views, uid)) changes[uid] = null;
        await query(
          `insert into public.village_views(code,player,project,payload,expires)
           select $1,key,$2,value,case when value is null then $5::bigint else $4::bigint end
           from jsonb_each_text($3::text::jsonb)
           on conflict(code,player) do update set payload=excluded.payload,
           project=excluded.project, expires=excluded.expires`,
          [code, this.project, JSON.stringify(changes), next?.expires ?? now, now + 60000],
        );
      }
      return answer;
    }).catch((error) => {
      // PostgreSQL disk full, read-only transaction or no free connections.
      if (["53100", "25006", "53300"].includes(error?.code))
        throw new Full("Làng tạm hết chỗ. Bạn vui lòng quay lại sau nhé.");
      if (!started) throw new AdmissionUnavailable();
      throw error;
    });
  }
}

let backend: SqlRooms | undefined;
export function sqlRooms() {
  if (!["1", "drain"].includes(process.env.SUPABASE_ROOMS ?? "")) return;
  if (!cloud || !process.env.SUPABASE_DB_URL || !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return;
  if (!backend) {
    if (!URL.canParse(process.env.SUPABASE_DB_URL)) return;
    const db = postgres(process.env.SUPABASE_DB_URL, {
      ssl: {
        rejectUnauthorized: true,
        ca: readFileSync(join(process.cwd(), "supabase/prod-ca-2021.crt"), "utf8"),
      },
      prepare: false, max: 3, idle_timeout: 15,
      connect_timeout: 5, connection: { application_name: "village" },
    });
    const transaction: Transaction = async <T>(work: (query: Query) => Promise<T>) => {
      const result = await db.begin("isolation level read committed", async (tx) => {
        await tx.unsafe("set local statement_timeout = '7s'");
        return { value: await work((sql, args) => tx.unsafe(sql, args)) };
      });
      return result.value;
    };
    backend = new SqlRooms(transaction, config.projectId!);
  }
  return backend;
}
