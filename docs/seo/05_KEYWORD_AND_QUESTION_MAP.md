# 05 — Keyword, intent and question map

Date: 11 December 2026 · Market: India (English) · Status: **draft for Approval Gate 3**. Nothing on the site changes until you approve.

## 0. Data sources and honesty note

| Source | What it gave | Date | Cost |
|---|---|---|---|
| **Ubersuggest** `keyword_suggestions`, location India (2356), en | Volume and SEO difficulty (SD, 0–100) for 40 keywords; about 250 related phrases without metrics | 11 Dec 2026 | Free plan, used today's 2 remaining searches |
| **OpenSEO** (DataForSEO) `get_keyword_metrics`, India, en | Volume, keyword difficulty (KD), intent for 1 keyword | 11 Dec 2026 | **14 credits** (19 → 5) |
| WebSearch (free, **US-indexed**) | Who ranks for 6 priority queries: a qualitative check, not an India SERP | 11 Dec 2026 | Free |

- Every volume below is Ubersuggest, India, 11 Dec 2026, unless marked OpenSEO. "n/a" means no tool gave a number: **validate in a keyword tool or in Search Console**.
- Ubersuggest SD and OpenSEO KD are different scales and are not comparable. For "analytical method validation", Ubersuggest gives SD 39 and OpenSEO gives KD 15; both agree on 1,000 searches a month.
- **A cost mistake to know about:** OpenSEO charges a flat fee per call, not per keyword. I sent one keyword and used 14 credits; one batched call of up to 700 keywords would have cost about the same. The 5 credits left are not enough for another call.
- UAE and Saudi Arabia were not pulled, because no quota was left today. Search Console has no data for this site yet, so query clustering is **insufficient data** (Phase 5, step 4 skipped).

## 1. The most important finding

**Buyer searches are very small. Learning searches are bigger, and many of them come from students.**

| Type | Example | India volume/month |
|---|---|---|
| Buyer (commercial) | formulation development services | 50 |
| Buyer | pharmaceutical formulation development services | 20 |
| Buyer | pharmaceutical formulation development | 40 |
| Buyer-ish | dossier preparation | 170 |
| Learning (informational) | analytical method validation | 1,000 (OpenSEO agrees: 1,000, KD 15, informational) |
| Learning | technology transfer in pharmaceutical industry | 590 |
| Learning | stability studies / accelerated stability studies | 480 / 480 |
| Student | analytical method validation slides / ppt | 320 / 260 |

What this means:
1. SEO alone will not fill the pipeline quickly. The whole commercial pool across these terms is a few hundred searches a month in India. Each enquiry is valuable, but there are few of them.
2. The guides drive traffic and authority, and turn a small share of readers (QA, regulatory and R&D staff at generic companies) into enquiries. That is why each guide links to one service and to /rfq.
3. **Ignore student terms** (ppt, slides, pdf notes, jobs, interview questions, course, Hindi or Telugu variants, herbal/ISM). They bring visits that never buy.
4. Buyer pages compete with **IndiaMART listings, SGS, Eurofins, Piramal, Molkem and Freyr** (WebSearch, 11 Dec 2026). The big brands can't be outranked on head terms soon. The marketplace-led results can be, by a dedicated, specific page.

## 2. Keyword → page map (current URLs, plus proposed ones)

One primary query per URL. Service pages own "services" terms; guides own "what / how / vs" terms.

### 2a. Guides (existing pages)

| URL | Primary keyword | Secondary keywords (India vol, SD) | Intent | Proposed on-page change (Phase 6) |
|---|---|---|---|---|
| `/blog/analytical-method-validation-ich-q2` | **analytical method validation** (1,000, SD 39; OpenSEO KD 15) | ich analytical method validation (320, SD 6) · guidelines for analytical method validation (210, SD 7) · analytical method validation parameters (320, SD 32) · analytical method validation parameter (260, SD 8) · protocol for analytical method validation (90, SD 6) · robustness in analytical method validation (70, SD 6) · analytical method validation q2r2 (n/a) | Informational | Retitle "Analytical Method Validation (ICH Q2(R2)): Parameters & Checklist"; rename the checklist H2 to "Analytical method validation parameters"; add a short "validation protocol" section |
| `/blog/ich-q1a-stability-studies-guide` | **stability studies ICH guidelines** (390, SD 45) | ich guidelines stability studies (320, SD 6) · types of stability studies (260, SD 21) · stability studies as per ich guidelines (90, SD 6) · long term stability studies (70, SD 6) · ich stability studies storage conditions (n/a) · ich climatic zones for stability studies (n/a) | Informational | Add an H2 "Types of stability studies" (long-term, intermediate, accelerated, stress, photostability, in-use) and a storage-conditions table by climatic zone |
| `/blog/pharmaceutical-technology-transfer-guide` | **technology transfer in pharmaceutical industry** (590, SD 14) | importance of technology transfer in pharmaceutical industry (110, SD 5) · stages of technology transfer (30, SD 5) · process of technology transfer (10) · WHO guidelines on technology transfer (n/a) | Informational | Retitle to the exact phrase "Technology Transfer in the Pharmaceutical Industry: Process, Stages & Documents"; add H2s "Why it matters" and "Stages"; cite the WHO technology transfer guideline |
| `/blog/ctd-vs-ectd-dossier-guide` | **CTD vs eCTD** (n/a) | dossier preparation in ctd format (20, SD 5) · ctd guidelines for dossier preparation (20, SD 6) · ich guidelines for dossier preparation (10) | Informational | Add a "How a CTD dossier is prepared, module by module" section. "dossier preparation" (170) itself belongs to the service page below |
| `/blog/tablet-formulation-development-process` | tablet formulation development (n/a) | — | Informational | No change until data exists |
| `/blog/how-to-choose-pharmaceutical-cro` | how to choose a pharmaceutical CRO (n/a) | — | Commercial investigation | No change |

### 2b. Buyer pages: proposed new service pages (Phase 6/7, needs approval)

Today one `/services` page carries all eight services, so no single service can rank for its own commercial term. The proposal is one page per main service, with `/services` kept as the hub. The URLs follow the November map so nothing is wasted.

| Proposed URL | Primary keyword | Secondary keywords | Who ranks today (WebSearch, US-indexed) | Chance for a new site |
|---|---|---|---|---|
| `/services/formulation-development` | formulation development services (50, SD 15) | pharmaceutical formulation development (40, SD 17) · pharmaceutical formulation development services (20, SD 5) · …in india (n/a) · formulation development companies india (n/a) | SGS India, IndiaMART, Piramal, Molkem, CPHI | Medium. Head terms are big-brand territory; win on dosage-form and "for small generic companies" specifics |
| `/services/analytical-method-development-validation` | analytical method development and validation services (n/a) | HPLC method development services (n/a) · stability-indicating method development (n/a) | Mostly IndiaMART/TradeIndia listings, plus SGS and Eurofins | **Good.** The results are thin marketplace listings |
| `/services/stability-studies` | stability studies services (n/a) | pharma stability studies (320, SD 15) · drug stability studies (390, SD 43) · zone IVb stability (n/a) | SGS, Eurofins, Sai Life, SlideShare | Medium. **Claims risk:** describe protocol design and coordination only; no in-house chamber claim unless verified |
| `/services/dossier-preparation` | dossier preparation (170, SD 19) | ctd dossier preparation services (n/a) · pharmaceutical dossier preparation services (n/a) · pharma dossier preparation india (n/a) · Module 3 preparation (n/a) | Freyr dominates; IndiaMART | Low on the head term; Medium on "Module 3" and "GCC/ACTD" long tail. Keep the claim to "CTD Module 3 quality documentation" |
| `/services/technology-transfer` | pharmaceutical technology transfer services (n/a) | tech transfer documentation (n/a) | Not checked | Low–Medium |

Smaller services (packaging compatibility, vendor qualification, cost reduction, granules/pellets) stay as sections on `/services` until data shows demand.

## 3. New guides (in priority order)

Priority = tool volume, plus how weak the current results look, plus fit with a buyer.

| # | Working title | Primary keyword (vol, SD) | Why now | Service link |
|---|---|---|---|---|
| 1 | Accelerated vs long-term stability studies: conditions, duration and what they predict | accelerated stability studies (480, SD 27) | Highest-volume stability term not covered by any page; "real time vs accelerated" and "storage conditions" variants exist | Stability |
| 2 | Zone IVb stability: which markets need 30 °C/75 % RH data | ich guidelines for stability studies zone ivb (n/a) | Top opportunity in the November SERP check; matches GCC/ASEAN export buyers | Stability |
| 3 | Analytical method validation vs verification vs transfer | analytical method validation vs verification (n/a) | Several autocomplete variants; a buyer-adjacent question | Analytical |
| 4 | Forced degradation studies that prove a method stability-indicating | analytical method validation forced degradation (n/a) | Supports both the analytical and stability guides | Analytical |
| 5 | Revised Schedule M for MSMEs: what labs must now show | revised Schedule M MSME (n/a) | Results are still news-only (WebSearch, 11 Dec 2026). **The deadline status must be re-verified from CDSCO/MoHFW before writing:** reports conflict on whether 31 Dec 2025 was extended | Formulation/Quality |
| 6 | GCC dossier for generics: structure and common gaps | GCC dossier preparation (n/a) | Long-tail route around Freyr's head-term dominance | Dossier |
| 7 | **Written 11 Dec 2026:** CDMO services explained: CDMO vs CRO vs CMO vs development partner (`/blog/cdmo-services-explained`) | cdmo services (Semrush India: 260, KD 23) | Aizant ranks #3 with a blog post (see `04_COMPETITORS.md`); category explainer that positions Noralix honestly | Technology transfer / formulation |

Every new guide follows the existing rules: a direct answer first, primary sources cited (ICH, WHO, CDSCO), one service link, and **a named, verified scientist author before publishing**.

## 4. Questions buyers ask (from tool autocomplete data, 11 Dec 2026)

Each of these goes into the page named next to it, so each page owns its question group:
- *How many batches are required for analytical method validation?* → analytical guide
- *What is the difference between analytical method validation and verification?* → new guide #3
- *What is robustness / specificity / accuracy in method validation?* → analytical guide (parameters section)
- *Real time vs accelerated stability studies? How long do accelerated studies run?* → new guide #1
- *What are ICH stability storage conditions? Which climatic zone needs which?* → stability guide + new guide #2
- *What is a temperature excursion in stability studies? What are hold-time studies?* → stability guide (FAQ section)
- *What are the stages of technology transfer? Why does it matter?* → tech transfer guide
- *How is a dossier prepared in CTD format?* → CTD guide

## 5. Deliberately not targeted

- Student terms: ppt, slides, pdf notes, jobs, interview questions, course, CV, Hindi or Telugu variants.
- Off-topic matches: herbal/ISM stability, medical-device dossiers, power-system stability, nanomaterials.
- Bare "CRO" or "contract research organization India": clinical-trial intent.
- "FDA approved", "NABL accredited", "GMP certified" phrasing: blocked by the claims register.
- No "10,000 keywords" list and no city-swapped pages: that would be spam.

## 6. Decisions for you (Approval Gate 3)

1. **Approve the five proposed service pages** in §2b (or a subset). This is the biggest lever for buyer searches.
2. **Approve the on-page retitles** of the three existing guides in §2a. These are quick wins, because the pages already exist.
3. **Approve the guide order** in §3, and name the scientist(s) who will review and be credited as authors.
4. **More data:** choose one of the following.
   - Wait for Search Console: free, and the best data, but it needs 4–8 weeks of indexing.
   - Use Ubersuggest's 3 free searches a day over the next week, at no cost.
   - Top up OpenSEO for **one** batched call of up to 700 keywords (about 14 credits), covering India + UAE + Saudi for the whole list.
5. **Off-site:** a genuine, accurate IndiaMART/TradeIndia company listing, since these marketplaces rank for nearly every buyer term. This is a legitimate listing, not link spam.

## Sources (WebSearch, 11 Dec 2026)
- [SGS India — pharmaceutical formulation development](https://www.sgs.com/en-in/services/pharmaceutical-formulation-development)
- [IndiaMART — formulation development services](https://m.indiamart.com/impcat/formulation-development-service.html)
- [Piramal Pharma Solutions — Ahmedabad PDS](https://www.piramalpharmasolutions.com/facilities/piramal-pharmaceutical-development-services-ahmedabad)
- [Molkem — pharmaceutical formulation company](https://www.molkem.com/pharmaceutical-formulation-company)
- [IndiaMART — analytical method development services](https://m.indiamart.com/impcat/analytical-method-development-services.html)
- [SGS India — method development and validation](https://www.sgs.com/en-in/service-groups/method-development-and-validation)
- [Eurofins India — analytical studies](https://www.eurofins.com/en-in/biopharma-services/biopharma-product-testing/analytical-studies/)
- [SGS India — ICH stability](https://www.sgs.com/en-in/services/ich-stability)
- [Eurofins India — stability studies](https://www.eurofins.com/en-in/biopharma-services/biopharma-product-testing/stability-studies/)
- [Sai Life Sciences — stability studies](https://sailife.com/services/development/stability-studies)
- [HSA — ASEAN stability guideline](https://www.hsa.gov.sg/docs/default-source/hprg/therapeutic-products/guidance-documents/asean-guideline-stability.pdf)
- [Freyr — dossier authoring](https://freyrsolutions.com/medicinal-products/dossier-authoring)
- [EMA — ICH Q2(R2) scientific guideline](https://www.ema.europa.eu/en/ich-q2r2-validation-analytical-procedures-scientific-guideline)
- [European Pharmaceutical Review — Validation of analytical procedures ICH Q2(R2)](https://www.europeanpharmaceuticalreview.com/article/190289/validation-of-analytical-procedures-ich-q2r2/)
- [Business Standard — Schedule M extension for MSMEs unlikely](https://www.business-standard.com/industry/news/schedule-m-extension-for-msme-pharma-firms-unlikely-125122901058_1.html)
- [KNN India — govt considers 1-year extension](https://knnindia.co.in/news/newsdetails/msme/govt-considers-1-year-extension-for-small-pharma-firms-ahead-of-schedule-m-2026-rollout)
