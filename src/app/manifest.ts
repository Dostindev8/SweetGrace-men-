import type { MetadataRoute } from "next";
import { BUSINESS } from "@/config/business";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BUSINESS.name} — Menú Digital`,
    short_name: BUSINESS.name,
    description: `${BUSINESS.tagline}. ${BUSINESS.instagramBio}`,
    start_url: "/",
    display: "standalone",
    background_color: "#FFFBFC",
    theme_color: "#EE7893",
    lang: "es-DO",
    icons: [
      {
        src: "/brand/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
