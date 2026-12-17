"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { quoteLink, site } from "@/content/site";

/* On these pages the visitor is already filling in the form the bar leads to. */
const HIDDEN_ON = ["/rfq", "/contact"];

/**
 * Phones only (see redesign.css): a bar at the bottom of the screen with the two ways to start, Call and Request a quote.
 * It appears once the page's own first action has scrolled out of view, and leaves again when the footer arrives,
 * so it never repeats a button that is on screen and never covers the end of the page.
 * While a text field has focus (the keyboard is open) the stylesheet hides it.
 * Without JavaScript it is never shown; the same actions are in the page and in the footer.
 */
export function PhoneBar() {
  const pathname = usePathname();
  const [shown, setShown] = useState(false);
  const off = HIDDEN_ON.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  useEffect(() => {
    if (off) return;
    // The first panel of the page, wherever it sits: structured data or a wrapper can come before it.
    const panel = document.querySelector("#main-content .d-panel");
    const first = panel?.querySelector(".d-actions") ?? panel;
    const footer = document.getElementById("site-footer");
    if (!first || !footer) return;
    let pastFirst = false;
    let atFooter = false;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === footer) atFooter = entry.isIntersecting;
        else pastFirst = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      }
      setShown(pastFirst && !atFooter);
    });
    observer.observe(first);
    observer.observe(footer);
    return () => observer.disconnect();
  }, [off, pathname]);

  if (off) return null;
  const tel = site.phone ? `tel:${site.phone.replace(/[^+\d]/g, "")}` : null;

  return (
    <nav className="d-bar" aria-label="Start a project" data-shown={shown ? "true" : undefined}>
      {tel ? (
        <a href={tel} className="d-btn d-btn-white">
          Call
        </a>
      ) : null}
      <Link href={quoteLink.href} className="d-btn d-btn-lime">
        {quoteLink.label}
      </Link>
    </nav>
  );
}
