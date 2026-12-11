# 00 — SEO State and Orientation (Phase 0)

> **Update 11 Dec 2026:** the redesign described in §6 was deleted at the owner's request. Work now continues on the existing site; see `02_OLD_SITE_SEO.md`.

**Date:** 11 December 2026. **Author:** Claude Code (Phase 0, read-only). No code changed.

## 1. Business summary

Noralix Labs Pvt Ltd is an Indian pharmaceutical product development lab: formulation, analytical method development and validation, dissolution, stability studies, packaging compatibility, technology transfer, CTD Module 3 documentation and API/excipient vendor qualification. It does not manufacture commercial batches or run clinical or BA/BE studies (claims register G14). It is positioned for small and mid-size generic companies (G12, pending founder confirmation).

Source: `docs/website/NORALIX_CONTENT_AND_CLAIMS_REGISTER.md`, `research/README.md`.

## 2. Target markets (order)

India → UAE → Saudi Arabia. US/EU are deferred until accreditation and references exist (`research/NORALIX_INTERNATIONAL_EXPANSION.md`, Strategy B in `research/NORALIX_EXECUTIVE_DECISION_REPORT.md`).

## 3. Buyer segments and personas (research hypotheses, not validated with interviews)

Source: `research/NORALIX_GLOBAL_STRATEGIC_ASSESSMENT.md` §4.1–4.2.

| Segment | Fit now |
|---|---|
| S1 Indian MSME manufacturers under revised Schedule M | Best entry segment |
| S2 Indian exporters moving to CTD/ACTD/WHO-GMP markets | Core |
| S3 New Indian brands without R&D | Strong |
| S4 GCC/Africa/SEA localising manufacturers | High-value niche, years 1–3 |
| S5 US/EU small and virtual pharma | Year 2+ |

| Persona | Searches for (inferred) | Wins them |
|---|---|---|
| P1 Owner-promoter / MD | "formulation development company India", cost, timelines | Fixed price, milestones, visible lab |
| P2 Head of R&D | Guideline-specific how-to (Q2(R2), zone IVb, f2) | Named scientists, sample reports, QbD language |
| P3 Head of QA/RA | Data integrity, Schedule M, audit readiness | Audit access, ALCOA+, instrument qualification evidence |
| P4 Virtual-pharma lead | CMC outsourcing India | Single PM, US-format reports |
| P5 GCC localising BD | GCC dossier, tech transfer packages | Turnkey package, regional references |

## 4. Tool inventory (checked 11 Dec 2026)

| Tool | Status | Notes |
|---|---|---|
| Repo, `npm` scripts (`verify`, `qa:crawl`, `check:content`) | ✅ Available | Build and crawl ran 11 Dec 2026 |
| curl (live-site and user-agent fetches) | ✅ Available | Used for Phase 1 |
| WebSearch | ✅ Available | US-indexed only; no India/UAE/KSA localisation |
| WebFetch (via `web-fetch` agent) | ✅ Available | — |
| **OpenSEO MCP** | ⚠️ Connected, **19 credits** | Project "Noralix Labs" created 11 Dec 2026 (id `96b0689d-…`, market India/en). **Search Console account connected to OpenSEO is not the one that owns noralixlabs.com**: it lists only `fibtechtpmi.com`. A domain overview costs ~100–300 credits, so most paid lookups are not possible on the current balance. |
| **Ubersuggest MCP** | ✅ Connected, free tier | Daily report limit applies. Used once (domain overview). |
| claude-seo skills/agents (`seo-technical`, `seo-schema`, `seo-geo`, `seo-cluster`, `seo-sxo`, `seo-content`, `seo-backlinks`, `seo-google`, `seo-sitemap`, etc.) | ✅ Installed | `seo-google` needs Google API credentials (not configured) |
| searchfit-seo skills (`seo-audit`, `technical-seo`, `on-page-seo`, `internal-linking`, `keyword-clustering`, `content-brief`, `schema-markup`, `ai-visibility`, `broken-links`) | ✅ Installed | — |
| marketing `seo-audit`, cloudflare `web-perf`, superseo skills | ✅ Installed | — |
| Playwright MCP / built-in browser | ✅ Available | For rendering and CWV lab checks later |
| OpenSEO plugin (`plugin:openseo:openseo`), Ahrefs, Similarweb, Semrush-type plugins | ❌ Need `/mcp` auth | Ahrefs and Similarweb are installed but not authorised |
| DataForSEO MCP | ❌ Not connected | — |
| Google Search Console direct | ❌ Not available | No GSC credentials in this session |
| Bing Webmaster Tools | ❌ Not available | No API access; no verification token set |
| GA4 | ❌ Not connected | `NEXT_PUBLIC_GA_MEASUREMENT_ID` optional, not confirmed set |

## 5. Data we could not get

1. **Search Console** queries/pages (16 months), indexing reasons for the 4 not-indexed pages, and URL Inspection. Reason: the Google account connected to OpenSEO does not have the noralixlabs.com property. Owner action is in `01_GROUND_TRUTH.md` §6.
2. **Bing Webmaster** status. Reason: no access.
3. **Search volumes / difficulty** for target queries. None pulled yet. The OpenSEO balance (19 credits) is too low and Ubersuggest is free tier. Every volume stays "not available — validate in a keyword tool" until a tool provides it.
4. **Localised SERPs** for India, UAE and Saudi Arabia. WebSearch is US-only. Phase 4 needs OpenSEO `get_serp_results` (paid) or a manual check.

## 6. Git state (11 Dec 2026)

- Branch `main`. Last commit `257d752` (RFQ/contact security hardening).
- **124 changed paths uncommitted.** That is the whole redesign: about 25 modified files, about 40 deleted legacy files and images, the `blog` → `knowledge` renames, and new untracked folders `src/components/`, `src/content/*.ts`, `src/lib/seo.ts`, `src/app/services/[slug]`, `src/app/dosage-forms/[slug]`, `src/app/knowledge`, `docs/`, `research/`, `scripts/`, `tests/`.
- Risk: the redesign exists only in this working tree. It is on no branch and has no remote backup. See the deployment risk list.
