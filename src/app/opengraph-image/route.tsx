import { ImageResponse } from "next/og";

export const runtime = "edge";

const DEFAULT_TITLE = "Pharmaceutical product development for generic pharma";

/**
 * Per-page social image: /opengraph-image?title=<page headline>.
 * Every page passes its own headline via pageMetadata() in src/lib/seo.ts.
 */
export function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("title") ?? DEFAULT_TITLE;
  const title = raw.trim().slice(0, 110) || DEFAULT_TITLE;
  const fontSize = title.length > 70 ? 48 : title.length > 45 ? 56 : 64;

  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #080d1a 0%, #0f1628 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", color: "#00c4b4", fontSize: 26, letterSpacing: 4 }}>
          NORALIX LABS
        </div>
        <div
          style={{
            display: "flex",
            color: "white",
            fontSize,
            fontWeight: 700,
            lineHeight: 1.12,
            maxWidth: 1000,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            color: "#8a9bb5",
            fontSize: 22,
          }}
        >
          <div style={{ display: "flex" }}>
            Formulation · Analytical validation · Stability · CTD Module 3
          </div>
          <div style={{ display: "flex" }}>noralixlabs.com</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" },
    }
  );
}
