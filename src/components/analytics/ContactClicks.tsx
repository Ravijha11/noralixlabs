"use client";

import { useEffect } from "react";

import { track } from "@/lib/analytics";

/**
 * Counts clicks on Noralix's own phone, WhatsApp and email links, wherever they are on the page.
 * Only the kind of link and the part of the page are recorded, never the number or the address.
 */
export default function ContactClicks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      const href = link?.getAttribute("href") ?? "";
      const method = href.startsWith("tel:") ? "phone" : href.startsWith("https://wa.me/") ? "whatsapp" : href.startsWith("mailto:") ? "email" : null;
      if (!link || !method) return;
      const location = link.closest("header") ? "header" : link.closest("footer") ? "footer" : "page";
      track("contact_clicked", { method, location });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
