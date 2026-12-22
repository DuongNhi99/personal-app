import type { MetadataRoute } from "next";

/**
 * Served at /manifest.webmanifest. `start_url: "/"` lands on the proxy, which
 * opens the language the user last chose — so an installed app keeps it.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Personal Hub",
    short_name: "MyHub",
    description: "Personal portfolio, applications, blog and technology news.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait-primary",
    theme_color: "#101326",
    background_color: "#F7F7FA",
    categories: ["productivity", "news", "education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Apps", short_name: "Apps", url: "/apps", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Blog", short_name: "Blog", url: "/blog", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "News", short_name: "News", url: "/news", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
