import type { MetadataRoute } from "next";
import { getMarketingOrigin } from "@/lib/marketing";
import { SITEMAP_PATHS } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getMarketingOrigin();
  return SITEMAP_PATHS.map((path) => ({
    url: `${origin}${path || "/"}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : path.startsWith("/services") ? 0.9 : 0.5,
  }));
}
