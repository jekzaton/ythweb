import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/ythweb";

const nextConfig: NextConfig = {
  // จำเป็นสำหรับการ Build Image บน Docker (.next/standalone)
  output: "standalone",
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: basePath,
        basePath: false, // บังคับให้จับคู่จาก Root "/" ด้านนอก /ythweb
        permanent: false,
      },
    ];
  },

  images: {
    // ป้องกัน Error จาก Image Optimizer เมื่ออัปโหลดรูปใหม่เข้า /public/uploads แบบ Dynamic บน Docker
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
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
