import type { Metadata } from "next";

import { ButtonLink, TextLink } from "@/components/site/buttons";
import { NextStep, PageIntro, Panel, SiteFrame, Split } from "@/components/site/frame";
import { sampleDocuments } from "@/content/documents";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sample Documents: Report and Module 3 Structures",
  description:
    "Sample structures of a formulation development report, an analytical validation report and a CTD Module 3 quality section. Contents lists only, no client data.",
  path: "/sample-documents",
});

export default function SampleDocumentsPage() {
  return (
    <SiteFrame>
      <PageIntro
        title="Sample documents"
        path="/sample-documents"
        lead="How the three documents we hand over are organised. These are contents lists only. They hold no data, no results and no client names."
        actions={
          <>
            <ButtonLink href="/rfq" arrow>
              Request a quote
            </ButtonLink>
            <TextLink href="/how-we-work">How we work</TextLink>
          </>
        }
      >
        <ul className="d-jump" aria-label="On this page">
          {sampleDocuments.map((doc) => (
            <li key={doc.id}>
              <a href={`#${doc.id}`}>{doc.name}</a>
            </li>
          ))}
        </ul>
      </PageIntro>

      {sampleDocuments.map((doc, index) => (
        <Panel key={doc.id} id={doc.id} tone={index % 2 === 0 ? "ice" : "white"} aria-labelledby={`${doc.id}-title`}>
          <Split heading={doc.name} headingId={`${doc.id}-title`}>
            <p>{doc.purpose}</p>
            <p className="d-small">{doc.basis}</p>
            <p className="d-sample-mark">Sample structure</p>
            <table className="d-table d-doc" style={{ "--num": doc.numberWidth } as React.CSSProperties}>
              <caption className="sr-only">Contents of a {doc.name.toLowerCase()}</caption>
              <thead>
                <tr>
                  <th scope="col">Section</th>
                  <th scope="col">What it holds</th>
                </tr>
              </thead>
              <tbody>
                {doc.contents.map((row) => (
                  <tr key={row.number}>
                    <th scope="row">
                      <span className="d-doc-number">{row.number}</span>
                      <span>{row.title}</span>
                    </th>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              <TextLink href={doc.service.href}>{doc.service.label}</TextLink>
            </p>
          </Split>
        </Panel>
      ))}

      <Panel aria-labelledby="note-title">
        <Split heading="What changes from project to project" headingId="note-title">
          <p>Headings change with the product and the market you file in. The proposal lists the documents for your project before work starts.</p>
          <p>
            <TextLink href="/blog/ctd-vs-ectd-dossier-guide">CTD vs eCTD dossier formats</TextLink>
          </p>
        </Split>
      </Panel>

      <NextStep />
    </SiteFrame>
  );
}
