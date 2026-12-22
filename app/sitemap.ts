import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://decor-add.com";
  const lastModified = new Date();

  return [
    { url: baseUrl, lastModified, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/galerie`, lastModified, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/feed`, lastModified, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/archives`, lastModified, changeFrequency: "daily", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified, changeFrequency: "daily", priority: 0.6 },
  ];
}
