import type { MetadataRoute } from "next";
import { mainNavigation } from "@/config/navigation";
import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return mainNavigation.map((item) => ({
    url: new URL(item.href, site.url).toString(),
    changeFrequency: "monthly",
    priority: item.href === "/" ? 1 : item.href === "/contact" ? 0.6 : 0.8,
  }));
}
