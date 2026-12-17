import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink, TextLink } from "@/components/site/buttons";
import { LimitsList, NextStep, PageIntro, Panel, RowList, SiteFrame, SpecTable, Split } from "@/components/site/frame";
import { servicePagePath, servicePages } from "@/content/services";
import { site } from "@/content/site";
import { EquipmentBlock, LaboratoryBlock, TeamBlock } from "@/components/site/proof";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Noralix Labs: Pharma Development, India",
  absoluteTitle: true,
  description:
    "Noralix Labs is a pharmaceutical product development company in India supporting small and mid-size generic pharma, from formulation to Module 3 documentation.",
  path: "/about",
});

/*
 * No people, laboratory photos, equipment, certificates or client names are shown here:
 * none are approved yet (claims register E1 to E13). The company facts table only lists a value that exists.
 */
export default function AboutPage() {
  const facts: [string, React.ReactNode][] = [
    ["Legal name", site.legalName],
    ["Based in", "India"],
  ];
  if (site.cin) facts.push(["CIN", site.cin]);
  if (site.address) facts.push(["Registered address", site.address.join(", ")]);

  return (
    <SiteFrame>
      <PageIntro
        title="About Noralix Labs: a pharmaceutical development partner for generic pharma"
        crumbName="About"
        path="/about"
        lead="Noralix Labs is a pharmaceutical product development company in India. We support small and mid-size generic pharma companies with formulation development, analytical method development and validation, stability studies, packaging compatibility and CTD Module 3 documentation, from a single workstream to a complete development programme."
        actions={
          <>
            <ButtonLink href="/rfq" arrow>
              Request a quote
            </ButtonLink>
            <TextLink href="/contact">Contact us</TextLink>
          </>
        }
      />

      <Panel tone="ice" aria-labelledby="who-title">
        <Split heading="Who we work with" headingId="who-title">
          <p>We are built for small and mid-size pharmaceutical companies. Single-product projects are welcome.</p>
          <p>You can bring one piece of work, such as a method validation or a stability study, or a whole product from formulation to the Module 3 quality section.</p>
        </Split>
      </Panel>

      <section className="d-panel d-services" aria-labelledby="do-title">
        <h2 id="do-title" className="d-h2">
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

      <Panel aria-labelledby="limits-title">
        <Split heading="What we do not do" headingId="limits-title">
          <LimitsList />
        </Split>
      </Panel>

      <Panel tone="ice" aria-labelledby="judge-title">
        <Split heading="How to judge us" headingId="judge-title">
          <RowList
            rows={[
              { href: "/how-we-work", title: "How we work", text: "The five steps of a project, confidentiality, records and what to prepare." },
              { href: "/quality", title: "Quality and data integrity", text: "The guidelines we follow and how we keep records." },
              { href: "/sample-documents", title: "Sample documents", text: "How the reports you receive are organised." },
              { href: "/dosage-forms", title: "Dosage forms we develop", text: "The development risks we plan for, form by form." },
              { href: "/blog/how-to-choose-pharmaceutical-cro", title: "How to choose a development partner", text: "Seven questions to ask before you sign." },
            ]}
          />
        </Split>
      </Panel>

      <Panel aria-labelledby="company-title">
        <Split heading="Company" headingId="company-title">
          <SpecTable caption="Company facts" head={["Fact", "Value"]} rows={facts} />
        </Split>
      </Panel>

      {/* Hidden until src/content/proof.ts holds real content. */}
      <TeamBlock />
      <LaboratoryBlock />
      <EquipmentBlock />

      <NextStep />
    </SiteFrame>
  );
}
