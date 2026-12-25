export const siteOrigin = "https://www.masoi1dem.io.vn";

export function roomInviteUrl(code: string, origin = siteOrigin) {
  const url = new URL("/", origin);
  url.searchParams.set("room", code);
  return url.href;
}
