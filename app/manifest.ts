import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Luqman Ismat",
    short_name: "Luqman Ismat",
    description: "Luqman Ismat, industrial engineer in Houston: case studies, current projects and updates.",
    start_url: "/",
    display: "browser",
    background_color: "#0b0b0a",
    theme_color: "#0b0b0a",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
