import type { MetadataRoute } from "next";
import { APP_FULL_NAME, APP_NAME } from "@/lib/brand";

// Installable on phones (Android "Add to Home screen", iOS Share > Add to Home Screen).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_FULL_NAME,
    short_name: APP_NAME,
    description: "Lëshoni dhe verifikoni certifikata të regjistruara në Compellio Registry. Issue and verify certificates recorded on the Compellio Registry.",
    lang: "sq",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#070b1f",
    theme_color: "#070b1f",
    categories: ["education", "productivity"],
    icons: [
      { src: "/pwa-icon/any-192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/any-512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/maskable-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Verifiko një certifikatë", short_name: "Verifiko", url: "/v", icons: [{ src: "/pwa-icon/any-192", sizes: "192x192" }] },
      { name: "Hyr", short_name: "Hyr", url: "/login", icons: [{ src: "/pwa-icon/any-192", sizes: "192x192" }] },
    ],
  };
}
