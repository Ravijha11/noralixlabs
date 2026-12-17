import { readFileSync } from "node:fs";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { ogCards, ogImagePath } from "@/content/og";

// Every image is drawn at build time and served as a plain file. Nothing runs when a link is shared.
export const dynamic = "force-static";
export const dynamicParams = false;

const pageOf = new Map(Object.keys(ogCards).map((page) => [ogImagePath(page), page]));

export function generateStaticParams() {
  return Array.from(pageOf.keys(), (image) => ({ path: image.split("/").slice(2) }));
}

const asset = (name: string) => readFileSync(join(process.cwd(), "src", "assets", "og", name));
const dataUrl = (type: string, file: Buffer) => `data:${type};base64,${file.toString("base64")}`;

/** The social image of one page, in the colours of the site: sky ground, white panel, the headline and a medicine. */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const { headline, photo } = ogCards[pageOf.get(`/og/${path.join("/")}`) ?? "/"];
  const fontSize = headline.length > 75 ? 44 : headline.length > 52 ? 52 : 62;
  const logo = dataUrl("image/png", readFileSync(join(process.cwd(), "public", "logo.png")));
  const picture = dataUrl("image/jpeg", asset(`${photo}.jpg`));

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", gap: 16, padding: 32, background: "#c9e0ee", fontFamily: "Archivo" }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "40px 44px",
            borderRadius: 28,
            background: "#ffffff",
            color: "#00205b",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a PNG, not a page */}
          <img src={logo} width={234} height={72} />
          <div style={{ display: "flex", fontSize, lineHeight: 1.08, letterSpacing: "-0.035em" }}>{headline}</div>
          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", padding: "12px 24px", borderRadius: 999, background: "#d4e764", fontSize: 24 }}>noralixlabs.com</div>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a PNG, not a page */}
        <img src={picture} width={500} height={566} style={{ borderRadius: 28 }} />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Archivo", data: asset("archivo-500.woff"), weight: 500, style: "normal" }],
    },
  );
}
