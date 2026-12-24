export const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
};
export const localOnly = process.env.NEXT_PUBLIC_GAME_LOCAL === "1";
export const cloud = !localOnly && Boolean(config.apiKey && config.projectId && config.databaseURL);
export const root = "langViet1";
export const ttl = 86400000;
export type Presence = Record<string, Record<string, number | true>>;
export function lastOnline(status?: Presence[string]) {
  const values = Object.values(status ?? {});
  return values.includes(true) ? Infinity : Math.max(0, ...(values as number[]));
}
