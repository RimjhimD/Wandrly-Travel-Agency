import type { MetadataRoute } from "next"

/** lets a phone add Wandrly to its home screen with the logo */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Wandrly Travel Agency",
    short_name: "Wandrly",
    description: "Private trips from Dhaka, planned by hand.",
    start_url: "/",
    display: "standalone",
    background_color: "#0e0c16",
    theme_color: "#0e0c16",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  }
}
