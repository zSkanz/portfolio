import type { NextConfig } from "next";

// Next and the theme script rely on inline scripts, hence 'unsafe-inline'.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://*.rbxcdn.com",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

// Production only: `next dev` needs eval and websockets, and runs on plain HTTP.
const productionHeaders =
  process.env.NODE_ENV === "production"
    ? [
        { key: "Content-Security-Policy", value: contentSecurityPolicy },
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
      ]
    : [];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    // Roblox serves game icons/thumbnails from these CDNs.
    remotePatterns: [
      { protocol: "https", hostname: "tr.rbxcdn.com" },
      { protocol: "https", hostname: "t0.rbxcdn.com" },
      { protocol: "https", hostname: "t1.rbxcdn.com" },
      { protocol: "https", hostname: "t2.rbxcdn.com" },
      { protocol: "https", hostname: "t3.rbxcdn.com" },
      { protocol: "https", hostname: "t4.rbxcdn.com" },
      { protocol: "https", hostname: "t5.rbxcdn.com" },
      { protocol: "https", hostname: "t6.rbxcdn.com" },
      { protocol: "https", hostname: "t7.rbxcdn.com" },
      { protocol: "https", hostname: "**.rbxcdn.com" },
    ],
    minimumCacheTTL: 60 * 60 * 24,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          ...productionHeaders,
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
