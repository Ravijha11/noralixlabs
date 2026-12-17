import type { Metadata } from "next";
import Link from "next/link";

import { PageIntro, Panel, Prose, SiteFrame } from "@/components/site/frame";
import { pageMetadata } from "@/lib/seo";

// Kept noindex until the policy text has legal sign-off (claims register E12).
// One section was added in Phase 4: what the quote form saves in the browser. The rest of the text is unchanged.
export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How Noralix Labs handles information submitted through this website.",
  path: "/privacy",
  noindex: true,
});

export default function PrivacyPage() {
  return (
    <SiteFrame>
      <PageIntro title="Privacy Policy" lead="How Noralix Labs handles information submitted through this website." />
      <Panel>
        <Prose>
          <p>Noralix Labs respects your privacy. This policy describes what information we collect and how we use it.</p>
          <h2>Information we collect</h2>
          <ul>
            <li>
              Information you submit through forms: your name, work email, company, country and phone number, and what you tell us about your
              product and project (dosage form, stage, target markets, services, timeline and your message).
            </li>
            <li>Basic technical data needed to operate the site.</li>
          </ul>
          <h2>How we use information</h2>
          <ul>
            <li>To respond to inquiries and provide requested information.</li>
            <li>To improve website performance and reliability.</li>
          </ul>
          <h2>What the quote form saves on your device</h2>
          <p>
            While you fill in the quote form, your answers are saved in your browser, on your own device, so that they are not lost if you leave the page. They are
            not sent to us until you press &ldquo;Send request&rdquo;. They are deleted from your device when the request is sent, when you choose &ldquo;Clear the
            form&rdquo;, or after 30 days.
          </p>
          <h2>Contact</h2>
          <p>
            If you have privacy questions, contact us via the <Link href="/contact">Contact page</Link>.
          </p>
        </Prose>
      </Panel>
    </SiteFrame>
  );
}
