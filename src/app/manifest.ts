import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} — Menú Digital`,
    short_name: SITE.name,
    description: `${SITE.tagline}. ${SITE.instagramBio}`,
    start_url: "/",
    display: "standalone",
    background_color: "#FEF6FB",
    theme_color: "#EA769D",
    lang: "es-DO",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
