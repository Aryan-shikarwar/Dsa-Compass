import type { MetadataRoute } from "next";
import { SEED_SHEETS, SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const configured =
    process.env["NEXT_PUBLIC_APP_URL"]?.trim() ||
    process.env["BETTER_AUTH_URL"]?.trim() ||
    "https://dsa-compass-alpha.vercel.app";
  const baseUrl = configured.replace(/\/$/, "");

  const staticRoutes = [
    "",
    "/sheets",
    "/problems",
    "/competitive",
    "/revision",
    "/progress",
    "/insights",
    "/planner",
    "/interviews",
    "/visualizer",
    "/patterns",
    "/contests",
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.8,
    })),
    ...SEED_SHEETS.map((sheet) => ({
      url: `${baseUrl}/sheets/${sheet.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...SEED_CANONICAL_PROBLEMS.map((prob) => ({
      url: `${baseUrl}/problems/${prob.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
