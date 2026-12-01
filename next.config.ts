import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { agentFeedback: true },
  // Development only: Next.js refuses to serve its scripts to other addresses unless they are listed here.
  // This is the ngrok tunnel used to preview the site. If ngrok gives you a different address, change it
  // (host name only, without https://). The live site does not use this setting.
  allowedDevOrigins: ["unfaltering-duncan-pedipalpate.ngrok-free.dev"],
  // Keep the resized copies of the pictures for 31 days instead of 4 hours, so visitors rarely wait for one to be
  // made again. To change a picture on the live site, give the new file a new name.
  images: { minimumCacheTTL: 2678400 },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
  async redirects() {
    return [
      { source: "/web-development", destination: "/web-developer", permanent: true },
      { source: "/ui-ux-design", destination: "/video-editor", permanent: false },
      { source: "/ui-ux-designer", destination: "/video-editor", permanent: false },
      { source: "/video-editing", destination: "/video-editor", permanent: true },
      { source: "/graphic-design", destination: "/graphic-designer", permanent: true },
    ];
  },
};

export default nextConfig;
