import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

/** Origin of the chain RPC the browser calls directly (lib/verify/chain.ts); /api/rpc is same-origin and covered by 'self'. */
function rpcOrigin(): string {
  try { return new URL(process.env.NEXT_PUBLIC_RPC_URL || "http://localhost:8545").origin; } catch { return ""; }
}

// Next.js inlines its hydration scripts and styles, so script-src/style-src need 'unsafe-inline' (a nonce would force every
// page to be rendered per request). What the policy still blocks: framing, plugins, <base> hijacking, form posts and
// fetches to any origin other than this one and the configured chain RPC.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${rpcOrigin()}${dev ? " ws: wss:" : ""}`.trim(),
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Standalone output for web/Dockerfile (compose service `web`).
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          // Browsers only honour this over HTTPS (the hosted demo); on http://localhost it is ignored.
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;
