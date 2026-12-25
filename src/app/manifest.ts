import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "YasminType",
    short_name: "YasminType",
    description: "Free touch typing practice in English, Turkish, Azerbaijani, Spanish, Indonesian, Malay, and Filipino.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f2",
    theme_color: "#176b4c",
    icons: [
      { src: "/app-icon/192", sizes: "192x192", type: "image/png" },
      { src: "/app-icon/512", sizes: "512x512", type: "image/png" },
    ],
  };
}
