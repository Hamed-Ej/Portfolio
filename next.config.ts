import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";

const nextConfig: NextConfig = {
  output: "standalone",
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "ghchart.rshah.org" }],
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: ["framer-motion", "react-markdown", "next-themes"],
    // The app has two root layouts ((site) and (rpdf)), so unmatched URLs need
    // app/global-not-found.tsx to render a complete 404 document.
    globalNotFound: true,
  },
  async headers() {
    return [
      {
        // Build output lives under URLs that look content-addressed but are not
        // stable across compiler upgrades: Turbopack hashes modules, so a Next
        // bump can keep a chunk filename while changing its bytes. Serving
        // those as `immutable` (Next's default) pins a stale or half-updated
        // chunk in browsers for a year - that is what produced
        // "(0, n.useReducedMotion) is not a function" after 16.3.4 -> 16.5.1.
        // Revalidate instead: a fresh build costs one 304 round trip, a stale
        // one heals on the next request.
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          {
            // Defense in depth for the blog HTML (rendered from sanitized
            // markdown). Inline scripts stay allowed because Next injects its
            // bootstrap inline; everything else is locked to this origin.
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // React's dev-mode debugging needs eval(); production stays locked down.
              process.env.NODE_ENV === "development"
                ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
                : "script-src 'self' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https:",
              "font-src 'self' data:",
              "connect-src 'self'",
              "media-src 'self'",
              // Only the Zahedan map embed on / is framed; everything else stays
              // unframeable. Without this the map shows "This content is blocked".
              "frame-src https://www.google.com",
              "object-src 'none'",
              "base-uri 'none'",
              "form-action 'self'",
              "frame-ancestors 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
      {
        // Uploaded images live on the Flask volume; proxy them when Next serves
        // the site directly (no nginx in front, e.g. Freestyle).
        source: "/uploads/:path*",
        destination: `${backendUrl}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
