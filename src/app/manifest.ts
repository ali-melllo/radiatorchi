import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${brand.name.fa} | ${brand.name.en}`,
    short_name: brand.name.fa,
    start_url: "/fa",
    display: "standalone",
    background_color: brand.themeColor.dark,
    theme_color: brand.themeColor.light,
    lang: "fa",
    dir: "rtl",
    id: "/fa",
    scope: "/",
    orientation: "any",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [{ name: "قطعه‌یاب", url: "/fa/find-part" }],
  };
}
