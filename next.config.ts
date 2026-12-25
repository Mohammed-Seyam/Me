import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Hostinger's build sandbox refuses loopback connections, which Turbopack's
    // default child processes need to run PostCSS.
    turbopackPluginRuntimeStrategy: "workerThreads",
    optimizePackageImports: ["lucide-react", "@react-three/drei"],
  },
};

export default nextConfig;
