import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import "./redesign.css";
import { StructuredData } from "@/components/seo/StructuredData";
import ContactClicks from "@/components/analytics/ContactClicks";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

// One family for the whole site. Normal width only: no heading uses the width axis, so it is not downloaded.
const archivo = Archivo({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-archivo",
});

// No canonical here on purpose: each page sets its own self-referencing
// canonical through pageMetadata() in src/lib/seo.ts.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Pharmaceutical Product Development Company India | Noralix Labs",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Formulation development, analytical method validation, ICH stability studies and CTD Module 3 support for small and mid-size pharma companies.",
  applicationName: SITE_NAME,
  icons: {
    icon: [{ url: "/icon.png" }],
    apple: [{ url: "/apple-icon.png" }],
  },
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "IG7GRqloLvAKTZ8X_rW0q3WXituN6Pv8npVsyhBy6G0",
    ...(process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION } }
      : {}),
  },
  category: "pharmaceutical services",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#c9e0ee",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={archivo.variable}
    >
      {/* Every page brings its own header, <main> and footer through SiteFrame. */}
      <body className="redesign">
        <a href="#main-content" className="d-skip">
          Skip to main content
        </a>
        {/* Without JavaScript, controls that can do nothing are hidden. Their content stays readable. */}
        <noscript>
          <style>{".redesign [data-needs-js]{display:none!important}.redesign .d-hero-parts{display:grid!important}"}</style>
        </noscript>
        <GoogleAnalytics />
        <ContactClicks />
        <StructuredData />
        {children}
      </body>
    </html>
  );
}
