import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
    "",
    "/about",
    "/business",
    "/social",
    "/projects",
    "/accounts",
    "/constitution",
    "/notices",
    "/committee",
    "/payment",
    "/contact",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/notices" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
