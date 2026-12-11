"use client";

import * as React from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/services", label: "Services" },
  { href: "/dosage-forms", label: "Dosage Forms" },
  { href: "/quality", label: "Quality" },
  { href: "/blog", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

/**
 * Always-visible header with plain links (crawlable, keyboard-friendly).
 * The previous version stayed at opacity 0 until the page was scrolled.
 */
export function Navbar() {
  const pathname = usePathname() ?? "/";
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label="Noralix Labs home">
          <Image
            src="/logo.png"
            alt="Noralix Labs"
            width={585}
            height={180}
            sizes="160px"
            className="h-11 w-auto object-contain"
          />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 text-sm text-slate-700 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={
                "transition-colors hover:text-slate-900 " +
                (isActive(item.href) ? "text-[#00a79b]" : "")
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/rfq"
            className="hidden h-10 items-center justify-center rounded-full border border-[#00a79b]/50 bg-white px-4 text-sm font-medium text-slate-900 transition hover:border-[#00a79b] sm:inline-flex"
          >
            Request a Quote
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-slate-700 lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-black/10 bg-white lg:hidden"
        >
          <div className="mx-auto grid w-full max-w-6xl gap-1 px-4 py-4 sm:px-6">
            {[...nav, { href: "/rfq", label: "Request a Quote" }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={
                  "rounded-2xl px-3 py-3 text-sm text-slate-700 hover:bg-black/5 hover:text-slate-900 " +
                  (isActive(item.href) ? "text-[#00a79b]" : "")
                }
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
