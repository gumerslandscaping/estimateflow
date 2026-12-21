import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // CotizaFlow Studio is a single page in public/studio.html, served at /studio
  async rewrites() {
    return [{ source: "/studio", destination: "/studio.html" }];
  },
};

export default nextConfig;
