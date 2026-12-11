# SEO Changelog

| Date | Phase | Change | Why |
|---|---|---|---|
| 2026-12-11 | 0 | Added `docs/seo/00_STATE.md` (business, personas, tool inventory, data gaps, git state) | Phase 0 orientation |
| 2026-12-11 | 1 | Added `docs/seo/01_GROUND_TRUTH.md` (live vs local, verdict, deployment risks) | Phase 1 ground truth |
| 2026-12-11 | 1 | Created OpenSEO project "Noralix Labs" (India/en, no credits used) | Needed to check Search Console access; found the wrong Google account connected |
| 2026-12-11 | — | No site code changed. Nothing committed, pushed or deployed. | Approval Gate 1 pending |
| 2026-12-11 | reset | Deleted the uncommitted redesign permanently (owner decision); new branch `seo/old-site-seo` from `main` | Owner rejected the redesign |
| 2026-12-11 | 2–4 | Technical + on-page SEO of the existing site: self-canonicals, unique titles/descriptions, one H1 per page, robots/sitemap/llms.txt, 308s for duplicate pages, single Organization/WebSite + Article/Breadcrumb schema, per-page OG images, internal links | Full report: `02_OLD_SITE_SEO.md` |
| 2026-12-11 | claims | Q2(R1) → Q2(R2)/Q14; removed 24-hour promise, "ICH compliant", Modules 1–5/FDA/EMA/WHO dossier claim, ICH-compliant chambers, E&L/CCI and supplier-audit claims, FAQPage schema | Claims register; owner chose "fix them" |
| 2026-12-11 | CWV | Video → 55 KB WebP poster; logo 2.17 MB → 23 KB; illustrations to WebP; removed fake-people and hot-linked images, loading overlay, Lenis, GSAP hero; `public/` 32.4 MB → 464 KB | Core Web Vitals; no AI "scientist" photos |
| 2026-12-11 | QA | Added `scripts/qa-crawl.mjs`; build, lint, tests and crawl all pass | Verification before commit |
| 2026-12-11 | — | Committed on `seo/old-site-seo` only. Not pushed, not merged, not deployed, nothing submitted to GSC/Bing. | Awaiting owner approval |
| 2026-12-11 | deploy | Merged `seo/old-site-seo` into `main` (fast-forward, `bddcb62`), pushed; Vercel production deploy succeeded; crawl check passed on the live site | Owner said "push to production and merge with main" |
| 2026-12-11 | 5 | Added `05_KEYWORD_AND_QUESTION_MAP.md`: India volumes from Ubersuggest (free) and OpenSEO, keyword→page map, proposed service pages, guide priorities | Keyword research phase; awaiting Approval Gate 3 |
| 2026-12-11 | 5 | OpenSEO spend: 14 credits for one keyword (flat per-call fee; should have been batched). 5 credits left | Cost transparency |
