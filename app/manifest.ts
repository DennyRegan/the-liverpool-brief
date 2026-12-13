import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Liverpool Brief",
    short_name: "Liverpool Brief",
    description:
      "Independent Liverpool writing, club records and offline reading.",
    start_url: "/my-liverpool",
    scope: "/",
    display: "standalone",
    background_color: "#faf6eb",
    theme_color: "#921d23",
    icons: [
      { src: "/icon", type: "image/png", sizes: "192x192" },
      { src: "/app-icon", type: "image/png", sizes: "512x512" },
    ],
  };
}
