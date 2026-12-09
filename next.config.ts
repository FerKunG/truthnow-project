import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(process.env.GITHUB_PAGES === "true"
    ? { output: "export", basePath: "/truthnow-project", trailingSlash: true }
    : {}),
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
