import type { NextConfig } from "next";

// Export estático para o GitHub Pages (repositório brava-ecommerce).
const nextConfig: NextConfig = {
  output: "export",
  basePath: "/brava-ecommerce",
  assetPrefix: "/brava-ecommerce",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
