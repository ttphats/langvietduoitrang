import type { NextConfig } from "next";
import { siteOrigin } from "./lib/site";

const config: NextConfig = {
  devIndicators: false,
  serverExternalPackages: ["firebase-admin"],
  async redirects() {
    const apex = new URL(siteOrigin).hostname.replace(/^www\./, "").replaceAll(".", "\\.");
    const hosts = process.env.VERCEL_ENV === "production" ? [apex, "[^.]+\\.vercel\\.app"] : [apex];
    return hosts.map((value) => ({
      // Keep authenticated room requests and the cleanup cron on their original host.
      source: "/:path((?!api(?:/|$)|_next(?:/|$)).*)",
      has: [{ type: "host" as const, value }],
      destination: `${siteOrigin}/:path`,
      permanent: true,
    }));
  },
};

export default config;
