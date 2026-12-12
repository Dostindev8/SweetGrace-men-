import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://sweetgrace-rho.vercel.app/",
      lastModified: new Date("2026-12-11"),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
