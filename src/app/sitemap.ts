import type { MetadataRoute } from "next";
import { getMarketingOrigin } from "@/lib/marketing";
import { SITEMAP_PATHS } from "@/lib/seo";

// Consumer product inspections are the main business, so their pages get the highest priority.
const PRODUCT_PATHS: string[] = [
  "/services/uk-goods-in-inspection",
  "/services/amazon-fba-inspection",
  "/services/product-inspections", "/services/pre-shipment-inspection",
  "/ireland", "/ireland/goods-in-inspection", "/ireland/gpsr-product-checks", "/northern-ireland"];

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getMarketingOrigin();
  return SITEMAP_PATHS.map((path) => ({
    url: `${origin}${path || "/"}`,
    changeFrequency: "monthly",
    priority:
      path === ""
        ? 1
        : PRODUCT_PATHS.includes(path)
          ? 0.9
          : path.startsWith("/services")
            ? 0.7
            : 0.5,
  }));
}
