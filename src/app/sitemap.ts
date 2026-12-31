import type { MetadataRoute } from "next";
import { registryItems } from "@/lib/registry";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return [];

  const routes = ["/", "/components", "/icons", "/backgrounds", "/3d-components", ...registryItems.map((item) => item.documentation.route)];
  return routes.map((route) => ({ url: new URL(route, siteUrl).toString() }));
}
