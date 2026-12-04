import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the dev-mode indicator so it never lands in /deck screenshots or PDFs.
  devIndicators: false,
  // Strip console.* (except console.error) from production builds (perf review
  // P3-11) — removes the Chladni intersection/visibility logs and any other
  // chatter from the shipped bundle.
  compiler: {
    removeConsole: { exclude: ["error"] },
  },
  // Serve next/image output as AVIF (then WebP) — far smaller than the source
  // JPEG/PNG at display size (perf review P2-7).
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Long-lived caching for static media (perf review P2-9). Replaces the
  // default max-age=0,must-revalidate that forced a revalidation round-trip for
  // every image/video on every repeat visit. Filenames are stable, so if a
  // file's content changes it should be given a versioned name (or rely on
  // Vercel's per-deploy asset invalidation).
  async headers() {
    return [
      {
        source: "/:dir(images|videos)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=2592000",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
