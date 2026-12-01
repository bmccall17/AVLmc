import type { MetadataRoute } from "next";
import { buildRobotsRules } from "@/lib/crawl-policy";

// Statically generated at build — serving robots.txt costs no function CPU.
export default function robots(): MetadataRoute.Robots {
  return { rules: buildRobotsRules() };
}
