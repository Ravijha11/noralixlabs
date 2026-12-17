import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: { absolute: "Redesign preview (not public) | Noralix Labs" },
  description: "Internal design preview. Not part of the public site.",
  robots: { index: false, follow: false },
};

/**
 * The preview pages are test pages for the team and for the automated checks.
 * On the live site (Vercel production) they answer "page not found".
 * They stay available on this computer and on Vercel preview deployments.
 */
export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  if (process.env.VERCEL_ENV === "production") notFound();
  return children;
}
