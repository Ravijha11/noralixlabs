import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

import createMDX from "@next/mdx";

// A fingerprint of the pictures in public/redesign. It goes into their addresses (src/lib/photo-url.ts),
// so browsers can keep them for a year and still get a changed picture after the next build.
function photoVersion() {
  const folder = new URL("./public/redesign/", import.meta.url);
  const hash = createHash("sha256");
  for (const name of readdirSync(folder).sort()) {
    hash.update(name);
    hash.update(readFileSync(new URL(name, folder)));
  }
  return hash.digest("hex").slice(0, 10);
}

// Options must stay serializable for Turbopack (the default bundler in Next 16).
// MDX component overrides live in src/mdx-components.tsx.
const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["js", "jsx", "ts", "tsx", "md", "mdx"],
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  env: {
    NEXT_PUBLIC_PHOTO_VERSION: photoVersion(),
  },
  async redirects() {
    return [
      // Duplicate pages consolidated into one URL each (permanent, HTTP 308).
      { source: "/expertise", destination: "/dosage-forms", permanent: true },
      { source: "/capabilities", destination: "/services", permanent: true },
      // Social images used to be drawn on request at this address. Links shared before the change still work.
      { source: "/opengraph-image", destination: "/og/home.png", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // Pictures asked for with their fingerprint never change at that address.
        source: "/redesign/:path*",
        has: [{ type: "query", key: "v" }],
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Social images and the logo: kept for a day, then refreshed in the background.
        source: "/:file(og/.*|logo\\.png)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
};

export default withMDX(nextConfig);
