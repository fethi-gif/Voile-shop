import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // /compte → première rubrique de l'espace client (les paramètres d'URL sont conservés)
  async redirects() {
    return [{ source: "/compte", destination: "/compte/profil", permanent: false }];
  },
  cacheComponents: true,
  images: {
    // Photos produits stockées dans Supabase
    remotePatterns: [{ protocol: "https", hostname: "qyuuyxuzzelskdmnvjwb.supabase.co", pathname: "/storage/v1/object/public/**" }],
    formats: ["image/avif", "image/webp"],
  },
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
