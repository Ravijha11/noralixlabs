"use client";

import Link from "next/link";
import { useState } from "react";

import { sampleDocuments } from "@/content/documents";

/** "What you receive": an open document showing how each deliverable is organised. */
export function WhatYouReceive() {
  const [current, setCurrent] = useState(sampleDocuments[0].id);
  const doc = sampleDocuments.find((entry) => entry.id === current) ?? sampleDocuments[0];

  return (
    <section className="receive" aria-labelledby="receive-title">
      <div className="wrap receive-grid">
        <div className="receive-intro">
          <h2 id="receive-title" className="h2">
            What you receive
          </h2>
          <p>A development project ends with documents, not only a formula. These are the three we hand over, and how each one is organised.</p>
          <div className="receive-tabs" role="group" aria-label="Choose a document" data-needs-js="">
            {sampleDocuments.map((entry) => (
              <button key={entry.id} type="button" aria-pressed={entry.id === current} onClick={() => setCurrent(entry.id)}>
                {entry.name}
              </button>
            ))}
          </div>
        </div>

        <div className="book" aria-live="polite">
          <div className="page page-left">
            <h3 className="h3">{doc.name}</h3>
            <p>{doc.purpose}</p>
            <p className="page-basis">{doc.basis}</p>
            <p className="sample">Sample structure</p>
          </div>
          <div className="page page-right">
            <h4 className="page-heading">Contents</h4>
            <ol className="toc" style={{ "--num": doc.numberWidth } as React.CSSProperties}>
              {doc.contents.map((row) => (
                <li key={row.number}>
                  <span className="toc-number">{row.number}</span>
                  <span>{row.title}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <p className="receive-foot">
          Headings change with the product and the market you file in. <Link href="/sample-documents">Read all three sample structures</Link>
        </p>
      </div>
    </section>
  );
}
