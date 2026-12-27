import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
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
        ],
        disallow: ["/api/", "/dashboard", "/login", "/signup"],
      },
    ],
  };
}
