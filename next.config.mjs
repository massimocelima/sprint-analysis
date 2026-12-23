/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // the old lists of drills: now each group has its own page (lib/drillGroups.js)
  redirects: () => [
    { source: "/drills", destination: "/drills/running-form", permanent: false },
    { source: "/strength", destination: "/drills/strength", permanent: false },
  ],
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
