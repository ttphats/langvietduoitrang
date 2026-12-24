import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ma Sói Một Đêm",
    short_name: "Ma Sói",
    lang: "vi",
    start_url: "/",
    display: "standalone",
    background_color: "#081624",
    theme_color: "#081624",
    icons: [{ src: "/trang.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
