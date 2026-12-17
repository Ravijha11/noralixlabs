import Link from "next/link";

import { Button, ButtonLink, TextLink } from "@/components/site/buttons";
import { ChoiceGroup, ErrorSummary, FormNote, SelectField, TextareaField, TextField } from "@/components/site/fields";
import { PageIntro, Panel, Prose, SiteFrame, SpecTable, Split } from "@/components/site/frame";
import { processSteps, servicePages } from "@/content/services";

/*
 * Shared parts of the redesign on one page, for review at Gate 2: header, footer, buttons, fields and page layouts.
 * Not public (the /preview layout sets noindex). The words come from the real service content where possible.
 * The form is a display of field states only. It sends nothing.
 */
export default function SystemPage() {
  const service = servicePages[0];

  return (
    <SiteFrame>
      <PageIntro
        title="Shared parts"
        lead="Every page of the new site is built from the parts on this page: the header above, the panels, the buttons, the form fields and the footer below."
        crumbs={[{ href: "/preview?hero=d", label: "Preview" }]}
        actions={
          <ButtonLink href="/preview?hero=d" arrow>
            See the homepage
          </ButtonLink>
        }
      />

      <Panel tone="ice" aria-labelledby="sys-buttons">
        <Split heading="Buttons and links" headingId="sys-buttons">
          <div className="sys-group">
            <p className="sys-label">Main action, second action, text link</p>
            <div className="sys-row">
              <ButtonLink href="/rfq" arrow>
                Request a quote
              </ButtonLink>
              <ButtonLink href="/services" tone="white">
                See all services
              </ButtonLink>
              <TextLink href="/contact">Contact us</TextLink>
            </div>
          </div>
          <div className="sys-group">
            <p className="sys-label">Small size, as used in the header</p>
            <div className="sys-row">
              <ButtonLink href="/rfq" small>
                Request a quote
              </ButtonLink>
              <Button tone="white" small>
                Menu
              </Button>
            </div>
          </div>
          <div className="sys-group">
            <p className="sys-label">A button that cannot be used yet</p>
            <div className="sys-row">
              <Button disabled>Send enquiry</Button>
            </div>
          </div>
        </Split>
      </Panel>

      <Panel tone="navy" aria-labelledby="sys-navy">
        <Split heading="On a navy panel" headingId="sys-navy">
          <p>The one key action on a navy panel is lime. A second action is a text link.</p>
          <div className="sys-row">
            <ButtonLink href="/rfq" tone="lime" arrow>
              Request a quote
            </ButtonLink>
            <TextLink href="/contact">Contact us</TextLink>
          </div>
        </Split>
      </Panel>

      <Panel aria-labelledby="sys-fields">
        <Split heading="Form fields" headingId="sys-fields">
          <p>
            The fields of the enquiry form, in their normal state and with an error. A field is required unless its
            label says optional.
          </p>
          <form className="d-form" noValidate>
            <ErrorSummary errors={[{ fieldId: "sys-email", message: "Enter your work email address" }]} />
            <ChoiceGroup
              legend="Dosage form"
              name="dosage_form"
              type="radio"
              defaultValue={["tablets"]}
              options={[
                { value: "tablets", label: "Tablets" },
                { value: "capsules", label: "Capsules" },
                { value: "injectables", label: "Injectables" },
                { value: "semi-solids", label: "Semi-solids" },
                { value: "liquid-orals", label: "Liquid orals" },
                { value: "dry-powders", label: "Dry powders and sachets" },
              ]}
            />
            <ChoiceGroup
              legend="Services you need"
              name="services"
              type="checkbox"
              hint="Choose all that apply."
              defaultValue={[servicePages[0].slug, servicePages[2].slug]}
              options={servicePages.map((item) => ({ value: item.slug, label: item.name }))}
            />
            <TextField label="Name" name="name" autoComplete="name" />
            <TextField
              id="sys-email"
              label="Work email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue="name@"
              error="Enter your work email address, for example name@company.com"
            />
            <SelectField
              label="Country"
              name="country"
              autoComplete="country-name"
              options={[
                { value: "IN", label: "India" },
                { value: "AE", label: "United Arab Emirates" },
                { value: "SA", label: "Saudi Arabia" },
              ]}
            />
            <TextField label="Phone" name="phone" type="tel" autoComplete="tel" optional hint="Include the country code." />
            <TextareaField label="Short description of the project" name="message" />
            <FormNote>Please do not include confidential formulation details.</FormNote>
            <div className="sys-row">
              <Button arrow>Next: your need</Button>
            </div>
          </form>
        </Split>
      </Panel>

      <Panel tone="lime" aria-labelledby="sys-table">
        <Split heading={`A table: ${service.name.toLowerCase()}`} headingId="sys-table">
          <SpecTable
            caption={`What ${service.name.toLowerCase()} covers`}
            head={["Work", "What it covers"]}
            rows={service.covers.map((item) => [item.title, item.text])}
          />
        </Split>
      </Panel>

      <Panel aria-labelledby="sys-prose">
        <Split heading="Reading text" headingId="sys-prose">
          <Prose>
            <p>
              Guides and long pages use one reading column, at most 70 characters wide. The steps below are the real
              project steps from the services page.
            </p>
            <h3>How a project runs</h3>
            <ol>
              {processSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>
              A link inside reading text looks like this: <Link href="/services">all services</Link>.
            </p>
          </Prose>
        </Split>
      </Panel>
    </SiteFrame>
  );
}
