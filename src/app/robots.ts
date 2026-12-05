import type { MetadataRoute } from "next";

// Allow everything except the print-only /deck route.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/deck",
    },
    host: "https://bobokhat.com",
  };
}
