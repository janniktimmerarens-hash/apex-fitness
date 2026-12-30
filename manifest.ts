import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "APEX — Personal Fitness",
    short_name: "APEX",
    description: "Dein persönliches Trainings- und Fitness-Dashboard.",
    start_url: "/",
    display: "standalone",
    background_color: "#090D12",
    theme_color: "#090D12",
    lang: "de",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" }
    ]
  };
}
