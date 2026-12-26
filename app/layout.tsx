import type { Metadata, Viewport } from "next";
import { siteOrigin } from "@/lib/site";
import "./globals.css";
import "./folklore.css";
import "./game/cards.css";
import "./game/scenes.css";
import "./game/edict.css";
import "./game/village.css";
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  alternates: { canonical: "./" },
  openGraph: { url: "./" },
  title: "Ma Sói 1 Đêm · Làng Việt Dưới Trăng",
  description:
    "Về làng khi trăng lên. Chơi Ma Sói 1 Đêm cùng 3–29 người bạn, có quản trò tự động và hướng dẫn bằng tiếng Việt.",
  icons: { icon: "/trang.svg", apple: "/trang-180.png" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#081624",
  viewportFit: "cover",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        {children}
        <footer className="siteFooter">
          <small>
            <strong>ttphats</strong> đã dựng làng, sói tự mò vào.
          </small>
        </footer>
      </body>
    </html>
  );
}
