import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output for web/Dockerfile (compose service `web`).
  output: "standalone",
  reactStrictMode: true,
};

export default nextConfig;
