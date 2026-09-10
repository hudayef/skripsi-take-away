import type { NextConfig } from "next";

/**
 * =========================================
 * Skripizee — Next.js Configuration
 * -----------------------------------------
 * Konfigurasi Next.js dengan App Router,
 * API proxy ke backend Express.
 * =========================================
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:4000/api/:path*",
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
  webpack: (config, { isServer, webpack }) => {
    if (!isServer) {
      // pptxgenjs references Node.js built-in modules via the
      // "node:" protocol (e.g. "node:fs"). Webpack's resolve.fallback
      // only matches bare module names like "fs", not "node:fs".
      // This plugin strips the "node:" prefix so the fallback map
      // below can properly resolve them to empty stubs.
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource: any) => {
          resource.request = resource.request.replace(/^node:/, "");
        })
      );

      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        https: false,
        http: false,
        net: false,
        tls: false,
        child_process: false,
      };
    }
    return config;
  },
};

export default nextConfig;
