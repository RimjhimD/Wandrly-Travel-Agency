import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // a second build folder for testing while another test uses the main build (WANDRLY_DIST=.next-test)
  distDir: process.env.WANDRLY_DIST || ".next",
  allowedDevOrigins: ["127.0.0.1"],
  cacheComponents: true,
  partialPrefetching: true,
  // styles arrive inside the HTML (no extra round trip before the first paint on a slow phone line)
  experimental: { inlineCss: true },
  // photos: AVIF first (much smaller), a 1440 step so a laptop screen does not get the 1920 file,
  // and a lighter quality for the big full-screen photos that sit under a dark gradient
  images: { formats: ["image/avif", "image/webp"], qualities: [55, 75], deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2048, 3840] },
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
