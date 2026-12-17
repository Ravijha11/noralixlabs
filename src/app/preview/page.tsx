import Link from "next/link";

import { HomePage } from "@/components/home/HomePage";
import { SiteFrame } from "@/components/site/frame";

/**
 * Internal test page for the homepage. It is the public homepage, and it also offers the medicines
 * whose pictures have not arrived, naming the missing files. Not indexed, and not served in production
 * (see layout.tsx). The checks in scripts/redesign/check-shared.mjs use it.
 */
export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ bar?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      {params.bar === "off" ? null : (
        <nav className="preview-bar" aria-label="Preview options">
          <span>Redesign preview. Not public.</span>
          <Link href="/preview" aria-current="page">
            Homepage
          </Link>
          <Link href="/preview/system">Shared parts</Link>
        </nav>
      )}
      <SiteFrame joined>
        <HomePage showMissing />
      </SiteFrame>
    </>
  );
}
