import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Glowify — Gentle Skincare",
    short_name: "Glowify",
    description: site.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#fff7f9",
    theme_color: "#be185d",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
