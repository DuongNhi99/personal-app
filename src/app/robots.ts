import type { MetadataRoute } from "next";
import { siteOrigin } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/vi/admin", "/en/admin", "/api/", "/vi/offline", "/en/offline"] }],
    sitemap: `${siteOrigin()}/sitemap.xml`,
    host: siteOrigin(),
  };
}
