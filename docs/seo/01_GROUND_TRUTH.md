# 01 — Ground Truth: Live vs Local (Phase 1)

> **Update 11 Dec 2026:** the "local" column below described the redesign, which has since been deleted. The live-site findings still apply and were fixed on branch `seo/old-site-seo`; see `02_OLD_SITE_SEO.md`.

**Date:** 11 December 2026. **Method:** curl against `https://www.noralixlabs.com` and a local production build (`npm run build` + `next start -p 3100` + `npm run qa:crawl`). Raw fetches are in the session scratchpad. No code changed and nothing deployed.

## 1. Verdict

**The conclusion to test is confirmed.** The live site is still the old version, and it still has the sitewide canonical bug: `/services` and `/expertise` declare the homepage as their canonical, so Google is told those pages are duplicates of `/`. The homepage also still serves FAQPage schema and superseded claims. Ubersuggest (free tier, 11 Dec 2026) records **0 ranking keywords, 0 organic traffic, Domain Authority 4, 17 backlinks from 9 referring domains** for the last 12 months. A US web search for "Noralix Labs" / "noralixlabs" returns no Noralix result, only similarly named companies (NovAliX, Novelix, Neurolixis). The local redesign fixes every technical defect found here: 31 pages, crawl passes, and all 17 old URLs 308 to the right new pages. With 0 ranked keywords and about 4 clicks, keyword clustering or "10,000 keywords" work has no data to act on. The order of work stands: **(1) commit and deploy the redesign safely, (2) get it indexed, (3) build entity, authority and content, (4) then optimise from real GSC data.**

## 2. Live site snapshot (11 Dec 2026)

| URL | Status | Title (chars) | Meta description chars | Canonical | H1 | JSON-LD |
|---|---|---|---|---|---|---|
| `/` | 200 | "Noralixlabs \| Pharmaceutical Product Development Company India" (62) | 257 (truncated in SERP) | `https://www.noralixlabs.com` ✅ | "One CRO Partnerfor Your Drug Program" (missing space) | Organization ×2, WebSite ×2, WebPage, **FAQPage** |
| `/services` | 200 | "Services \| Noralixlabs" (22) | 144 | **`https://www.noralixlabs.com` ❌ (points to home)** | **none** ❌ | Organization, WebSite |
| `/expertise` | 200 | "Expertise \| Noralixlabs" (23) | 172 | **home ❌** | 1 | Organization, WebSite |
| `/blog` | 200 | "Blog \| Noralixlabs" (18) | 163 | self ✅ | 1 | Organization, WebSite |
| `/blog/ich-q1a-stability-studies-guide` | 200 | 88 chars (truncated) | 190 | self ✅ | **2 identical H1s** ❌ | Organization, WebSite (no Article) |

**Other live findings**

| Item | Live | Impact |
|---|---|---|
| `noralixlabs.com` → `www` | **307 (temporary)** | Signals are consolidated more slowly than with a permanent redirect. Fix in Vercel → Domains (set the redirect to 308). Owner action. |
| `http://www` → `https://www` | 308 ✅ | — |
| HSTS | `max-age=63072000` ✅ | — |
| robots.txt | Disallows `/_next/` and `/static/`; non-standard `Host:` line | Blocking `/_next/` can stop Google rendering CSS/JS. Fixed locally. |
| sitemap.xml | 17 URLs; 11 share one build timestamp `2026-09-11T08:12:24Z` as `lastmod`; includes the placeholder `/privacy` | Weak freshness signal. Fixed locally. |
| New URLs (`/knowledge`, `/services/stability-studies`) | 404 | Expected: not deployed |
| Unknown URL | 404 ✅ | — |
| Bot access to `/` (Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended UA strings) | All **200**, same 146,746-byte body | No Vercel Bot Protection challenge seen from this IP. Caveat: spoofed user agents from a non-bot IP. Verified-bot treatment can differ; confirm in GSC URL Inspection after deploy. |

## 3. Local build snapshot (11 Dec 2026)

- `npm run build`: success (Next.js 16.4.6, 38 static routes).
- `npm run qa:crawl`: **"Crawled 31 pages (30 in sitemap). All checks passed."** (status 200, unique titles/descriptions, self-canonical, one H1, JSON-LD parses, alt text, 308 redirects, 404s, robots, sitemap coverage).
- robots.txt: `Allow: /`, `Disallow: /api/`, sitemap line only.
- sitemap.xml: 30 URLs. Real dates: 25 at 2026-11-17, plus 5 article dates. `/privacy` excluded and served `noindex, follow` until legal approval.
- Home title: "Noralix Labs — Pharmaceutical Product Development Company, India". JSON-LD: Organization + WebSite, with no FAQPage.

## 4. Live vs local URL table

| URL | Live status | Local status | Redirect needed? | Canonical OK (local)? |
|---|---|---|---|---|
| `/` | 200 | 200 | No | ✅ self |
| `/services` | 200 (canonical → home ❌) | 200 | No | ✅ self |
| `/expertise` | 200 (canonical → home ❌) | 308 → `/dosage-forms` | Yes, done | ✅ target self |
| `/capabilities` | 200 | 308 → `/services` | Yes, done | ✅ |
| `/dosage-forms` | 200 | 200 | No | ✅ |
| `/quality` | 200 | 200 | No | ✅ |
| `/about` | 200 | 200 | No | ✅ |
| `/contact` | 200 | 200 | No | ✅ |
| `/rfq` | 200 | 200 | No | ✅ |
| `/privacy` | 200 (indexable placeholder) | 200, `noindex` | No | ✅ (noindex by decision) |
| `/blog` | 200 | 308 → `/knowledge` | Yes, done | ✅ |
| `/blog/ich-q1a-stability-studies-guide` | 200 | 308 → `/knowledge/…` | Yes, done | ✅ |
| `/blog/ctd-vs-ectd-dossier-guide` | 200 | 308 → `/knowledge/…` | Yes, done | ✅ |
| `/blog/tablet-formulation-development-process` | 200 | 308 → `/knowledge/…` | Yes, done | ✅ |
| `/blog/how-to-choose-pharmaceutical-cro` | 200 | 308 → `/knowledge/…` | Yes, done | ✅ |
| `/blog/analytical-method-validation-ich-q2` | 200 | 308 → `/knowledge/…` | Yes, done | ✅ |
| `/blog/pharmaceutical-technology-transfer-guide` | 200 | 308 → `/knowledge/…` | Yes, done | ✅ |

All 17 live sitemap URLs are covered. Every redirect is one hop; none goes to the homepage. 14 new pages (8 services, 6 dosage forms) plus `/how-we-work`, `/who-we-work-with` and `/knowledge` are local-only. GSC URLs with impressions could not be checked (see §6).

## 5. Third-party data (labelled)

| Metric | Value | Source, date |
|---|---|---|
| Organic keywords ranked | 0 (every month Dec 2025 – Nov 2026) | Ubersuggest `domain_overview`, free tier, 11 Dec 2026 |
| Est. organic traffic | 0 | same |
| Domain Authority | 4 | same |
| Backlinks / referring domains | 17 / 9 (11 follow, 6 nofollow) | same |
| GSC: clicks, indexed pages, CWV | 4 clicks (~3 months), 4 indexed, 4 not indexed, CWV "no data", 1 valid breadcrumb | **Owner-reported in the master prompt; not independently verified** |
| Brand query visibility | No Noralix result for "noralixlabs" OR "noralix labs" | WebSearch (US index), 11 Dec 2026 |

## 6. Search Console and Bing: not obtained

The Google account connected to OpenSEO (OpenSEO project `Noralix Labs`, created 11 Dec 2026) can see only `fibtechtpmi.com`, not noralixlabs.com. Do one of the following:

**Option A (preferred, enables Phases 3, 5 and 10):** in OpenSEO → project "Noralix Labs" → Search performance (`https://app.openseo.so/p/96b0689d-fc43-41ec-ba6d-b65570484def/search-performance`), connect the Google account that owns the noralixlabs.com GSC property. Or add that OpenSEO-connected account as a user on the noralixlabs.com property in GSC (Settings → Users and permissions).

**Option B (manual exports):** download these from GSC and save them into `docs/seo/data/`:
1. Performance → Search results → date range **Last 16 months**, Search type **Web** → Export → CSV. This gives Queries, Pages, Countries, Devices and Dates.
2. The same export with Search type **Image**, only if it has any rows.
3. Indexing → Pages → open each "Why pages aren't indexed" reason → Export (CSV).
4. URL Inspection screenshots or text for `https://www.noralixlabs.com/`, `/services` and `/blog/ich-q1a-stability-studies-guide`: Coverage, "User-declared canonical" and "Google-selected canonical".
5. Sitemaps report: a screenshot showing status and discovered URLs.

**Bing:** report whether a Bing Webmaster Tools account exists for the site. If not, it is set up after deploy (import from GSC).

## 7. Deployment risk list (for Gate 1)

| # | Risk | Severity | Owner |
|---|---|---|---|
| D1 | The entire redesign (124 paths) is **uncommitted on `main`**: no branch, no remote copy. One bad `git checkout`/`reset` or disk failure loses it. | **Critical** | Claude Code, with your yes: commit to `seo/phase-2-deploy-ready` and push the branch (not `main`) |
| D2 | Founder claims sign-off not done (G3 stability in-house?, G8 injectables scope, G11/G13 NDA and IP, G12, G17 site visits, G18 AI policy) | High (legal/trust) | Founder |
| D3 | Scientific review of the six articles, especially the rewritten Q2(R2)/Q14 article, not done | High (YMYL accuracy) | Named scientist |
| D4 | Privacy notice not approved. Safe: the page ships `noindex` with an "awaiting legal review" note | Medium | Counsel |
| D5 | Resend domain verification and Vercel environment variables (`RESEND_*`, `RESEND_WEBHOOK_SECRET`) unconfirmed. Without them the RFQ form fails silently, and leads are lost | **High (revenue)** | Founder (Vercel/Resend dashboards) |
| D6 | Vercel Node version must be ≥ 20.9 for Next 16 | Medium | Founder (Vercel settings) |
| D7 | Apex → www redirect is a 307 (temporary) | Medium | Founder (Vercel → Domains) |
| D8 | 17 old URLs change. Redirects are verified locally (§4), but production must be smoke-tested after deploy | Low (mitigated) | Claude Code after deploy |
| D9 | No GSC data access, so GSC baseline and post-deploy monitoring are blocked | Medium | Founder (§6) |
| D10 | Brand entity unrecognised; name collision with NovAliX/Novelix | Medium (long-term) | Phase 8: consistent profiles |
| D11 | Preview deployment and email go-live test must pass before production, as the checklist requires | High | Founder + Claude Code |

## 8. On the request to "add 10,000 keywords"

Not done, deliberately. It would break the master prompt's rules 2 and 5 (no invented data, no keyword stuffing or doorway pages), and Google's spam policies penalise exactly that pattern. A domain with 0 ranked keywords and DA 4 can rank only once real pages are indexed and trusted. The scalable, safe version of "more keywords" is the following:
- 31 deployed pages, each owning one primary query plus its long tail.
- About 30 planned articles in the keyword map. Each well-written article typically picks up many long-tail variants on its own.
- Query fan-out mapping in Phase 5.

That is how the site's footprint grows to thousands of ranking queries, measured in GSC rather than typed into a page.
