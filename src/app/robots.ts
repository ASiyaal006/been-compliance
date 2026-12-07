import type { MetadataRoute } from "next";
import { getMarketingOrigin } from "@/lib/marketing";

export default function robots(): MetadataRoute.Robots {
  const origin = getMarketingOrigin();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/assets", "/inspections", "/certificates", "/portal", "/admin", "/api", "/public/", "/login", "/auth", "/settings", "/inspector", "/product-inspections"],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
