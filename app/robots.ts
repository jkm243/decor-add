import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api"],
    },
    host: "https://decor-add.com",
    sitemap: "https://decor-add.com/sitemap.xml",
  };
}
