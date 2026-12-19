import Link from "next/link";

import {
  FormChoices,
  MedicineRoot,
  MedicineViewport,
  ModelNote,
  OpenButton,
  PartDetail,
  PartTable,
} from "@/components/medicine/MedicineStage";
import { ButtonLink, TextLink } from "@/components/site/buttons";
import { ChoiceGroup, FormNote, SelectField } from "@/components/site/fields";
import { MarketPicker } from "@/components/site/MarketPicker";
import { Photo } from "@/components/site/Photo";
import { StageChooser } from "@/components/site/StageChooser";
import { WhatYouReceive } from "@/components/site/WhatYouReceive";
import { blogPostIndex } from "@/content/blog";
import { dosageFormPages, dosageFormPath } from "@/content/dosage-forms";
import { homeFaqs } from "@/content/home-faqs";
import { limits } from "@/content/limits";
import { processSteps, servicePagePath, servicePages } from "@/content/services";
import { contactActions } from "@/content/site";
import { dosageFormOptions, stageOptions } from "@/content/stages";
import { RFQ_MARKETS } from "@/lib/inquiry-options";

const H1 = "Pharmaceutical product development for your drug program";
/* One sentence for every screen size, set by the owner on 17 December 2026. */
const LEAD =
  "We develop the formulation and its test methods for small and mid-size generic manufacturers, then hand over the reports and Module 3 section your team needs to file.";

const HOME_GUIDES = ["ich-q1a-stability-studies-guide", "analytical-method-validation-ich-q2", "ctd-vs-ectd-dossier-guide"];

/**
 * The homepage, in the order set by the brief:
 * hero, where is your product today, what you receive, what we do and do not do, questions buyers ask, start a conversation.
 * "Plan a stability study" (second release) and "Who does the work" (needs approved people and photos) are left out.
 * Place inside <SiteFrame joined>, which adds the header and footer.
 * The preview can also offer the medicines whose pictures have not arrived (`showMissing`).
 */
export function HomePage({ showMissing = false }: { showMissing?: boolean }) {
  const contact = contactActions();
  const guides = HOME_GUIDES.map((slug) => blogPostIndex.find((post) => post.slug === slug)).filter((post) => post !== undefined);

  return (
    <>
      <section className="d-panel d-hero" aria-labelledby="hero-title">
        <h1 id="hero-title" className="d-display">
          {H1}
        </h1>

        <MedicineRoot showMissing={showMissing} className="d-hero-grid">
          <div className="d-hero-intro">
            <p className="d-lead">{LEAD}</p>
            <div className="d-actions">
              <ButtonLink href="/rfq" arrow>
                Request a quote
              </ButtonLink>
              <TextLink href="/services">See all services</TextLink>
            </div>
          </div>
          <div className="d-stage">
            <FormChoices />
            <MedicineViewport sizes="(min-width: 1024px) 52vw, 100vw" />
            <div className="stage-bar">
              <OpenButton className="d-btn d-btn-white" />
              <ModelNote />
            </div>
          </div>
          <div className="d-hero-parts">
            <PartTable />
            <PartDetail />
          </div>
        </MedicineRoot>
      </section>

      <section className="d-panel d-tone-ice d-where" aria-labelledby="where-title">
        <div className="d-where-head">
          <h2 id="where-title" className="d-h1">
            Where is your product today?
          </h2>
          <p className="d-lead">Choose the stage you are at. You will see what we need from you, what we do, and what you get back.</p>
        </div>
        <StageChooser />
      </section>

      <div className="d-trio">
        <section className="d-panel d-card d-card-white" aria-labelledby="d-scope">
          <div className="d-card-text">
            <h2 id="d-scope" className="d-h3">
              From API data to dossier sections
            </h2>
            <p>
              We develop the formulation, the test methods and the stability data, then write the Module 3 quality
              sections that describe them.
            </p>
          </div>
          <Photo
            sets={[{ name: "photo-t1", widths: [800, 1600] }]}
            sizes="(min-width: 1024px) 460px, (min-width: 768px) 50vw, 100vw"
            width={800}
            height={600}
            alt="Three blue tablets, two capsules and a small glass vial."
            className="d-photo-t1"
          />
        </section>

        <section className="d-panel d-card d-card-navy" aria-labelledby="d-steps">
          <h2 id="d-steps" className="d-h3">
            How a project runs
          </h2>
          <ol className="d-steps">
            {processSteps.map((step, i) => (
              <li key={step}>
                <span aria-hidden="true">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <Link href="/how-we-work" className="d-link">
            How we work
          </Link>
        </section>

        <section className="d-panel d-card d-card-image" aria-labelledby="d-words">
          <Photo
            sets={[{ name: "photo-t2", widths: [800, 1600] }]}
            sizes="(min-width: 1024px) 880px, (min-width: 768px) 100vw, 165vw"
            width={800}
            height={600}
            alt=""
            className="d-photo-t2"
          />
          <h2 id="d-words" className="d-stack">
            Developed. <br />
            Tested. <br />
            Documented.
          </h2>
        </section>
      </div>

      <div className="d-receive">
        <WhatYouReceive />
      </div>

      <section className="d-panel d-forms" aria-labelledby="d-forms-title">
        <Photo
          sets={[
            { name: "photo-w1", widths: [900, 1792], media: "(min-width: 768px)" },
            { name: "photo-w1-phone", widths: [800, 1200] },
          ]}
          sizes="(min-width: 1440px) 1408px, 100vw"
          width={800}
          height={600}
          alt="A tablet, a capsule, an injection vial, an ointment tube, a syrup bottle and a sachet."
          className="d-photo-w1"
        />
        <div className="d-forms-body">
          <h2 id="d-forms-title" className="d-h2">
            Dosage forms we develop
          </h2>
          <ul className="d-forms-list">
            {dosageFormPages.map((form) => (
              <li key={form.slug}>
                <Link href={dosageFormPath(form.slug)}>{form.name}</Link>
              </li>
            ))}
          </ul>
          <p className="d-small">
            Injectable projects cover formulation and analytical development only. We do not offer sterile
            manufacturing.
          </p>
        </div>
      </section>

      <div className="d-scope">
        <section className="d-panel d-services" aria-labelledby="d-services-title">
          <h2 id="d-services-title" className="d-h2">
            What we do
          </h2>
          <table className="d-table">
            <caption className="sr-only">Services and the first document you receive from each</caption>
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">You receive</th>
              </tr>
            </thead>
            <tbody>
              {servicePages.map((service) => (
                <tr key={service.slug}>
                  <th scope="row">
                    <Link href={servicePagePath(service.slug)}>{service.name}</Link>
                  </th>
                  <td>{service.deliverables[0].split(" covering ")[0]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="d-panel d-limits" aria-labelledby="d-limits-title">
          <h2 id="d-limits-title" className="d-h2">
            What we do not do
          </h2>
          <ul className="d-limits-list">
            {limits.map((limit) => (
              <li key={limit.title}>
                <strong>{limit.title}</strong>
                <span>{limit.text}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="d-panel d-tone-ice d-questions" aria-labelledby="d-questions-title">
        <h2 id="d-questions-title" className="d-h2">
          Questions buyers ask
        </h2>
        {/* Native details: each answer opens without JavaScript and is in the page for readers and crawlers. */}
        <div className="d-questions-list">
          {homeFaqs.map((item) => (
            <details key={item.q} className="d-question">
              <summary>
                <h3>{item.q}</h3>
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="d-start">
        <section className="d-panel d-tone-navy d-start-intro" aria-labelledby="d-start-title">
          <h2 id="d-start-title" className="d-h1">
            Start a conversation
          </h2>
          <div className="d-start-side">
            <p>
              You share the product, the development stage and your target markets. We send a written proposal: scope,
              deliverables, and what we need from you.
            </p>
            {contact.length > 0 ? (
              <ul className="d-contact-list">
                {contact.map((action) => (
                  <li key={action.kind}>
                    <span>{action.label}</span>
                    <a href={action.href}>{action.text}</a>
                  </li>
                ))}
              </ul>
            ) : null}
            <TextLink href="/contact">Ask a question first</TextLink>
          </div>
        </section>

        <section className="d-panel d-start-form" aria-labelledby="d-start-form-title">
          <h3 id="d-start-form-title" className="d-h3">
            Your product
          </h3>
          {/* A plain GET form: it opens the quote form with these answers filled in. */}
          <form action="/rfq" method="get" className="d-form">
            <ChoiceGroup legend="Dosage form" name="dosage_form" type="radio" options={dosageFormOptions} />
            <SelectField label="Development stage" name="project_stage" options={stageOptions} />
            <ChoiceGroup legend="Target markets" name="markets" type="checkbox" options={RFQ_MARKETS.map((market) => ({ value: market.value, label: market.label }))} />
            <MarketPicker id="start-other_markets" />
            <FormNote>Please do not include confidential formulation details.</FormNote>
            <div className="d-actions">
              <button type="submit" className="d-btn d-btn-navy">
                Continue to the quote form
              </button>
            </div>
          </form>
        </section>
      </div>

      <section className="d-panel d-tone-ice d-guides" aria-labelledby="d-guides-title">
        <h2 id="d-guides-title" className="d-h3">
          Guides
        </h2>
        <ul className="d-guides-list">
          {guides.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`}>{post.meta.title}</Link>
            </li>
          ))}
          <li>
            <Link href="/blog">All guides</Link>
          </li>
        </ul>
      </section>
    </>
  );
}
