import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/connexion", destination: "/sign-in", permanent: false },
      { source: "/inscription", destination: "/sign-up", permanent: false },
      { source: "/opportunités", destination: "/opportunites", permanent: false },
      { source: "/opportunités/:id", destination: "/opportunites/:id", permanent: false },
      { source: "/candidature", destination: "/candidat", permanent: false },
      { source: "/candidature/:path*", destination: "/candidat/:path*", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  experimental: {
    agentFeedback: true,
    serverActions: {
      bodySizeLimit: "8mb",
    },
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
