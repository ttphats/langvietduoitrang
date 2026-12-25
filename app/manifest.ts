import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ma Sói 1 Đêm · Làng Việt Dưới Trăng",
    short_name: "Ma Sói 1 Đêm",
    description: "Ma Sói 1 Đêm cùng bạn bè, giữa ngôi làng Việt dưới trăng.",
    lang: "vi",
    start_url: "/",
    display: "standalone",
    background_color: "#081624",
    theme_color: "#081624",
    icons: [
      { src: "/trang-192.png", sizes: "192x192", type: "image/png" },
      { src: "/trang-512.png", sizes: "512x512", type: "image/png" },
      { src: "/trang.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
