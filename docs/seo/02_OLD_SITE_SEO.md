# 02 — Technical and on-page SEO of the existing site

Date: 11 December 2026 · Branch: `seo/old-site-seo` (from `main` @ `257d752`) · Status: **committed locally, not pushed, not deployed**

The redesign was deleted at the owner's request. This pass keeps the existing design and URLs and fixes SEO, claims and performance problems.

## 1. What was wrong on the live site (checked 11 Dec 2026)

| Problem | Effect |
|---|---|
| Root layout set `canonical: https://www.noralixlabs.com` on **every page** | Google is told /services, /expertise, the blog etc. are duplicates of the homepage |
| /about, /services, /contact had **no H1**; every blog article had **two H1s** | Weak topic signals |
| Organization and WebSite JSON-LD printed **twice** on the home page; fake SearchAction; FAQPage with "Is Noralixlabs ICH compliant? Yes" and "within 24 hours" | Invalid/misleading structured data; breaks the claims register |
| Claims: "ICH Q2(R1)" (superseded), "CTD Modules 1–5 … FDA, EMA, CDSCO, WHO", "ICH-compliant stability chambers", "We respond within 24 hours", E&L/CCI and supplier-audit claims | Unverified or outdated public statements |
| 6.2 MB background video, 2.2 MB logo, 1.8–2.6 MB PNG illustrations, a 2.5 s loading overlay, Lenis smooth-scroll, a GSAP hero intro | Slow LCP and heavy pages |
| Header at opacity 0 until scroll; "Get in Touch" was a `<button>`, not a link | Navigation hidden from users on first view |
| Hot-linked third-party lab photos (fernandotazon, isspllab, pharmsky) and an AI-generated "scientist" in a NoralixLabs coat | Unlicensed images; fake people |
| /contact rendered only an empty placeholder on the server (`useSearchParams` in a static page) | No contact content in the HTML crawlers receive |
| /expertise and /dosage-forms, /capabilities and /services were near-duplicates | Split ranking signals |
| Blog article "prose" styles never applied (typography plugin not installed) | Articles were walls of text |
| Debug `fetch("http://127.0.0.1:7801/ingest/…")` calls in the hero | Leftover telemetry in production code |

## 2. What changed

### Crawling and indexing
- `robots.txt`: all user agents allowed, including AI search bots; only `/api/` disallowed. `/_next/` is no longer blocked, so Google can render CSS/JS. API responses also send `X-Robots-Tag: noindex`.
- `sitemap.xml`: 14 canonical URLs only, with real last-modified dates (no more `new Date()` on every build). Redirected and noindex pages are excluded.
- `public/llms.txt`: a plain summary of the company, services and guides for AI assistants.
- 308 permanent redirects: `/expertise` → `/dosage-forms`, `/capabilities` → `/services`.
- `/privacy` is `noindex, follow` until the policy text has legal sign-off. **You asked to remove noindex tags. There were none on the live site. This is the only one, and it is deliberate.** Remove `noindex: true` in `src/app/privacy/page.tsx` once the policy is approved.

### Canonicals, titles, descriptions, social cards
- One helper (`src/lib/seo.ts` → `pageMetadata`) gives every page a self-referencing canonical, a unique title (≤ 65 characters) and description (≤ 160), Open Graph and Twitter tags.
- Brand is "Noralix Labs" everywhere. Title template `%s | Noralix Labs`.
- Per-page social images: `/opengraph-image?title=…`. The "ICH Compliant" badge is gone.
- Removed: `keywords` meta, `revisit-after`, `rating`, the unconfirmed `@noralixlabs` Twitter handle, the missing `og-image-square.jpg`, the OG preload.
- Optional Bing verification via the `NEXT_PUBLIC_BING_VERIFICATION` env var (nothing is set yet).

### Headings and structure
- Exactly one H1 and one `<main>` on every page. The duplicate MDX `# Title` lines are removed; article H1s live in `src/content/blog/index.ts`.
- Service names, FAQ questions and card titles became real H2/H3 headings.
- Visible breadcrumbs plus BreadcrumbList schema on inner pages.

### Structured data
- One Organization (`Noralix Labs`, legal name `Noralix Labs Pvt Ltd`, country IN, contact via /contact) and one WebSite, from the root layout.
- Article schema on each guide (published and modified dates, publisher).
- Removed: FAQPage, speakable, fake SearchAction, `sameAs` to unconfirmed profiles, the Hindi language claim, and the offer catalogue that contained the unverified claims.

### Claims (claims register)
- ICH Q2(R1) → ICH Q2(R2) with ICH Q14 everywhere. The method-validation article was rewritten around what changed in Q2(R2), with links to the ICH PDFs (both checked: HTTP 200 on 11 Dec 2026).
- Dossier wording: "CTD-format quality documentation (Module 3) and support for dossier compilation in the format your target authority requires".
- Removed: "within 24 hours", "ICH compliant: Yes", "ICH-compliant stability chambers", the E&L/CCI claim (now "coordinated with specialist laboratories where required"), "supplier audit frameworks", the "0+" counter, "Dossier Format Expertise", and the designer note that was showing in the process section.
- **For scientist review:** the Q2(R2) article (section "What changed from ICH Q2(R1) to Q2(R2)") and the stability conditions on /services (25/60, 30/65, 30/75, 40/75). Also check the "specialist laboratories" wording.

### Images and performance
| Asset | Before | After |
|---|---|---|
| Hero | 6.2 MB MP4 video | 55 KB WebP still from the same footage (no faces, no branding), preloaded |
| Logo | 2.17 MB PNG, mostly whitespace | 23 KB trimmed PNG |
| Dosage-form illustrations | 1.8–2.6 MB PNG each | 27–95 KB WebP each, honest "Illustration of …" alt text |
| AI "scientist" images, hot-linked third-party photos, unused SVGs/PNGs | present | deleted |
| `public/` total | 32.4 MB | 464 KB |

- Removed the loading overlay, Lenis smooth-scroll and the GSAP hero intro. Analytics now loads `lazyOnload`.
- Reveal animations no longer start at opacity 0, so headings paint immediately and count for LCP.
- Only the hero image is preloaded. Images get AVIF/WebP via `next/image`, and `/images/*` is cached for a year.
- Measured on a local production build (11 Dec 2026): home page ≈ 52 KB transferred after first load, CLS 0.000. LCP could not be read in the embedded browser pane. **Run PageSpeed Insights after deploy for real numbers.**

### Internal links
- Footer: services (four anchors), dosage forms, quality, guides, about, contact, RFQ.
- Navbar: Services, Dosage Forms, Quality, Guides, About, Contact, Request a Quote, all plain links.
- Home: new "Pharmaceutical development guides" block linking all six articles.
- Each service card links to its matching guide; each guide links back to its service anchor, /rfq, /services and two related guides.
- About, dosage-forms, quality and blog index link contextually to services and guides.
- URL slugs unchanged. They were already clean, and renaming them would discard what indexing exists.

## 3. Verification (11 Dec 2026)
- `npm run build` ✔, `npm run lint` ✔ (no warnings), `npm test` ✔ (9/9).
- `node scripts/qa-crawl.mjs http://localhost:3123` against `next start`: **All SEO checks passed.** 15 URLs crawled, 14 in the sitemap.
- The crawl checks: status codes, sitemap/noindex consistency, self-canonicals, unique titles and descriptions and their lengths, OG tags and that the OG image returns an image, one H1, one `<main>`, alt text, no third-party images, JSON-LD parses, no disallowed schema types, one Organization, banned claim phrases, internal broken links, the legacy 308s, and that unknown URLs return 404.
- Screenshots were checked for home, contact, about, dosage forms and a blog article.

Run it again after any change:

```powershell
npm run build
```
```powershell
npx next start -p 3123
```
```powershell
node scripts/qa-crawl.mjs http://localhost:3123
```

## 4. Not done here, and why
- **Typography plugin**: installing `@tailwindcss/typography` was blocked by this session's permission check, so article styling is a small hand-written `.prose` block in `globals.css`. It covers headings, lists, links, tables and code.
- **Keyword data**: no search volumes are quoted anywhere. Ubersuggest's free tier showed 0 ranking keywords and DA 4 for the domain (11 Dec 2026). Validate any target keyword in a keyword tool before writing new pages.
- **"10,000 keywords"**: not done. Stuffing keywords into pages is a spam-policy violation and would hurt rankings. Growth comes from more genuinely useful pages (service and dosage-form detail pages, more guides) and real links.

## 5. Owner actions (cannot be done from here)
1. Review the diff and approve push/deploy. Nothing has been pushed or deployed.
2. In Vercel, make the apex `noralixlabs.com` → `www` redirect **308** (currently 307).
3. Give Search Console access for `noralixlabs.com` to the Google account connected to OpenSEO, or export the Performance and Pages reports as CSV.
4. After deploy: submit `https://www.noralixlabs.com/sitemap.xml` in Search Console and Bing Webmaster Tools. Use URL Inspection on /, /services and /blog/analytical-method-validation-ich-q2.
5. Sign off the claims above, with scientist review of the Q2(R2) article and the stability conditions.
6. Approve the privacy policy text, then remove its noindex.
7. If the LinkedIn/X profiles exist, send the URLs and they will be added to `sameAs`.
