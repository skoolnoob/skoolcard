import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Explicitly set the project root so Turbopack doesn't get confused
    // by other package-lock.json files higher up in the directory tree.
    root: __dirname,
  },
};

export default nextConfig;
