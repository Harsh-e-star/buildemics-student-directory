import type { MetadataRoute } from "next";
import { origin } from "../lib/db";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/auth/", "/login", "/signup"] },
    sitemap: `${origin()}/sitemap.xml`,
  };
}
