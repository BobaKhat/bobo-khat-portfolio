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
};

export default nextConfig;
