import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink, TextLink } from "@/components/site/buttons";
import { NextStep, PageIntro, Panel, RowList, SiteFrame, SpecTable, Split } from "@/components/site/frame";
import { servicePagePath, servicePages } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pharmaceutical Development Services",
  description:
    "Formulation development, analytical method validation, stability studies, packaging compatibility, vendor qualification and CTD Module 3 support in India.",
  path: "/services",
});

/* Work that is part of a project but has no page of its own. The text is the approved copy from the current site. */
const WITHIN_A_PROJECT: [string, string][] = [
  [
    "Packaging development and compatibility",
    "Primary and secondary packaging selection and compatibility evaluation, including photostability per ICH Q1 section 8 (formerly ICH Q1B). Extractables and leachables and container-closure integrity testing are coordinated with specialist laboratories where required.",
  ],
  [
    "API and excipient vendor qualification",
    "Documentation-based supplier qualification support: CoA and specification review, risk assessment and vendor qualification reports for APIs and functional excipients.",
  ],
  [
    "Cost-reduction review of an existing formulation",
    "Gap analysis of a current formulation to identify excipient substitution, process simplification and batch-size efficiencies, with the regulatory variation impact assessed before any change.",
  ],
  [
    "Ready-to-compress granules and pellets",
    "Wet granulation, dry granulation and pelletisation development, with blend uniformity, flow and compressibility optimised. Scale-up and transfer documentation is included.",
  ],
];

export default function ServicesPage() {
  return (
    <SiteFrame>
      <PageIntro
        title="Pharmaceutical development services, from formulation to regulatory filing"
        crumbName="Services"
        path="/services"
        lead="From early formulation decisions to stability, packaging compatibility and CTD Module 3 documentation, for tablets, capsules, injectables, semi-solids, liquid orals and powders."
        actions={
          <>
            <ButtonLink href="/rfq" arrow>
              Request a quote
            </ButtonLink>
            <TextLink href="/how-we-work">How we work</TextLink>
          </>
        }
      />

      <section className="d-panel d-services" aria-labelledby="services-title">
        <h2 id="services-title" className="d-h2">
          Five services
        </h2>
        <table className="d-table">
          <caption className="sr-only">Services and what each one is for</caption>
          <thead>
            <tr>
              <th scope="col">Service</th>
              <th scope="col">What it is for</th>
            </tr>
          </thead>
          <tbody>
            {servicePages.map((service) => (
              <tr key={service.slug}>
                <th scope="row">
                  <Link href={servicePagePath(service.slug)}>{service.name}</Link>
                </th>
                <td>{service.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Panel aria-labelledby="within-title">
        <Split heading="Also part of a project" headingId="within-title">
          <SpecTable caption="Work that is part of a project" head={["Work", "What it involves"]} rows={WITHIN_A_PROJECT} />
        </Split>
      </Panel>

      <Panel tone="ice" aria-labelledby="more-title">
        <Split heading="By dosage form, and in more depth" headingId="more-title">
          <RowList
            rows={[
              { href: "/dosage-forms", title: "Dosage forms we develop", text: "Tablets, capsules, injectables, semi-solids, liquid orals, and dry powders and sachets." },
              { href: "/sample-documents", title: "Sample documents", text: "How a development report, a validation report and a Module 3 quality section are organised." },
              { href: "/blog", title: "Development guides", text: "Stability studies, method validation, dossiers and technology transfer, explained." },
              { href: "/blog/how-to-choose-pharmaceutical-cro", title: "How to choose a development partner", text: "Seven questions to ask before you sign." },
            ]}
          />
        </Split>
      </Panel>

      <NextStep title="Scope a project with us" text="Tell us the dosage form, the development stage and the target market. We send a written proposal: scope, deliverables, and what we need from you." />
    </SiteFrame>
  );
}
