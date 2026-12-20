import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    if (process.env.SITE_URL?.replace(/\/$/, "") !== "https://lakshmipanchagavya.com") return [];
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "www.lakshmipanchagavya.com" }],
      destination: "https://lakshmipanchagavya.com/:path*",
      permanent: true,
    }];
  },
};
export default nextConfig;
