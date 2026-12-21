import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    const backend = process.env.API_ORIGIN ?? "http://127.0.0.1:3001";
    return ["goals/:path*", "categories", "activities/:path*"].map((route) => ({
      source: `/api/${route}`,
      destination: `${backend}/${route}`,
    }));
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
