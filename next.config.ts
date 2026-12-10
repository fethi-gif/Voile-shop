import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // /compte → première rubrique de l'espace client (les paramètres d'URL sont conservés)
  async redirects() {
    return [{ source: "/compte", destination: "/compte/profil", permanent: false }];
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
