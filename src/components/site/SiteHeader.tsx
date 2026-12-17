"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { contactActions, dosageFormLinks, pageLinks, quoteLink, serviceLinks, type NavLink } from "@/content/site";
import { photoUrl } from "@/lib/photo-url";

type MenuId = "services" | "forms";

/* The logo at the size it is shown, from a file the browser keeps (scripts/redesign/make-site-logo.mjs). */
function Logo({ first = false }: { first?: boolean }) {
  return (
    <picture>
      <source type="image/avif" srcSet={`${photoUrl("logo-286.avif")} 2x, ${photoUrl("logo-429.avif")} 3x`} />
      <img src={photoUrl("logo-286.png")} width={143} height={44} alt="Noralix Labs Pvt Ltd" decoding={first ? "sync" : "async"} fetchPriority={first ? "high" : "auto"} />
    </picture>
  );
}

const MENUS: { id: MenuId; label: string; all: NavLink; links: NavLink[] }[] = [
  { id: "services", label: "Services", all: { href: "/services", label: "All services" }, links: serviceLinks },
  { id: "forms", label: "Dosage forms", all: { href: "/dosage-forms", label: "All dosage forms" }, links: dosageFormLinks },
];

function Chevron() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M3 6l5 5 5-5" />
    </svg>
  );
}

/** Closes a list in the phone menu with the same movement it opened with. Without movement the browser closes it itself. */
function closeSmoothly(event: React.MouseEvent<HTMLElement>) {
  const details = event.currentTarget.parentElement as HTMLDetailsElement;
  if (!details.open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  event.preventDefault();
  if (details.dataset.closing !== undefined) return;
  details.dataset.closing = "";
  details.querySelector(".d-menu-fold")?.addEventListener(
    "animationend",
    () => {
      details.open = false;
      delete details.dataset.closing;
    },
    { once: true },
  );
}

/**
 * Site header.
 * Wide screens: Services and Dosage forms open a list when the mouse rests on them, or on click, tap or Enter. Escape closes it and returns focus to its button.
 * Narrow screens: one Menu button opens a full-height menu that starts with Home, with the quote button and any contact details at the bottom.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [menu, setMenu] = useState<MenuId | null>(null);
  const [phoneMenu, setPhoneMenu] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const buttons = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({});
  const id = useId();
  // Mouse: a short wait before opening and closing, so a list does not flash when the mouse only passes by.
  const timer = useRef<number | undefined>(undefined);
  const byMouse = useRef(false);
  const actions = contactActions();

  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);

  // A click or tap anywhere outside the open list closes it.
  useEffect(() => {
    if (!menu) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setMenu(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menu]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onMouseEnter = (event: React.PointerEvent, item: MenuId) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    if (menu === item) return;
    timer.current = window.setTimeout(() => {
      byMouse.current = true;
      setMenu(item);
    }, 80);
  };
  // A list opened by the mouse closes when the mouse leaves. A list opened by a click stays until the next click.
  const onMouseLeave = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    if (byMouse.current) timer.current = window.setTimeout(() => setMenu(null), 220);
  };
  const onMenuClick = (item: MenuId) => {
    window.clearTimeout(timer.current);
    const keepOpen = menu === item && byMouse.current;
    byMouse.current = false;
    setMenu(menu === item && !keepOpen ? null : item);
  };

  const onNavKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Escape" || !menu) return;
    event.preventDefault();
    buttons.current[menu]?.focus();
    setMenu(null);
  };

  // Focus moving on from a button and its list (Tab past the last link, or Shift+Tab before the button) closes the list.
  const onItemBlur = (event: React.FocusEvent<HTMLLIElement>) => {
    if (menu && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setMenu(null);
  };

  const openPhoneMenu = () => {
    dialog.current?.showModal();
    setPhoneMenu(true);
  };
  const closePhoneMenu = () => dialog.current?.close();

  return (
    <header className="d-header">
      <Link href="/" className="d-header-logo" aria-label="Noralix Labs home">
        <Logo first />
      </Link>

      <nav ref={nav} className="d-nav" aria-label="Main" onKeyDown={onNavKeyDown}>
        <ul>
          {MENUS.map((item) => (
            <li key={item.id} onBlur={onItemBlur} onPointerEnter={(event) => onMouseEnter(event, item.id)} onPointerLeave={onMouseLeave}>
              <button
                type="button"
                ref={(node) => {
                  buttons.current[item.id] = node;
                }}
                className="d-nav-item"
                data-needs-js=""
                aria-expanded={menu === item.id}
                aria-controls={`${id}-${item.id}`}
                data-current={current(item.all.href)}
                onClick={() => onMenuClick(item.id)}
              >
                {item.label}
                <Chevron />
              </button>
              {/* Without JavaScript the list cannot open, so the item is a plain link to the overview page. */}
              <noscript>
                <a href={item.all.href} className="d-nav-item">
                  {item.label}
                </a>
              </noscript>
              <div id={`${id}-${item.id}`} className="d-nav-menu" hidden={menu !== item.id}>
                <ul>
                  {item.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} aria-current={current(link.href)} onClick={() => setMenu(null)}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  <li className="d-nav-all">
                    <Link href={item.all.href} aria-current={pathname === item.all.href ? "page" : undefined} onClick={() => setMenu(null)}>
                      {item.all.label}
                    </Link>
                  </li>
                </ul>
              </div>
            </li>
          ))}
          {pageLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="d-nav-item" aria-current={current(link.href)}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Link href={quoteLink.href} className="d-btn d-btn-navy d-btn-small d-header-quote">
        {quoteLink.label}
      </Link>

      <button type="button" className="d-btn d-btn-ice d-btn-small d-header-menu" aria-haspopup="dialog" aria-expanded={phoneMenu} onClick={openPhoneMenu}>
        Menu
      </button>
      {/* Without JavaScript the Menu button cannot open anything, so it becomes a link to the footer links. */}
      <noscript>
        <style>{".redesign .d-header-menu{display:none}"}</style>
        <a href="#site-footer" className="d-btn d-btn-ice d-btn-small d-header-menu-fallback">
          Menu
        </a>
      </noscript>

      <dialog ref={dialog} className="d-menu" aria-label="Menu" onClose={() => setPhoneMenu(false)}>
        <div className="d-menu-top">
          <Link href="/" aria-label="Noralix Labs home" onClick={closePhoneMenu}>
            <Logo />
          </Link>
          <button type="button" className="d-btn d-btn-ice d-btn-small" onClick={closePhoneMenu}>
            Close
          </button>
        </div>
        <nav className="d-menu-links" aria-label="Main">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={closePhoneMenu}>
            Home
          </Link>
          {MENUS.map((item) => (
            <details key={item.id}>
              <summary onClick={closeSmoothly}>
                {item.label}
                <Chevron />
              </summary>
              <div className="d-menu-fold">
                <div>
                  <ul>
                    {item.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} aria-current={current(link.href)} onClick={closePhoneMenu}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link href={item.all.href} onClick={closePhoneMenu}>
                        {item.all.label}
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </details>
          ))}
          {pageLinks.map((link) => (
            <Link key={link.href} href={link.href} aria-current={current(link.href)} onClick={closePhoneMenu}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="d-menu-foot">
          <Link href={quoteLink.href} className="d-btn d-btn-navy" onClick={closePhoneMenu}>
            {quoteLink.label}
          </Link>
          {actions.length > 0 ? (
            <ul className="d-contact-list">
              {actions.map((action) => (
                <li key={action.kind}>
                  <span>{action.label}</span> <a href={action.href}>{action.text}</a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </dialog>
    </header>
  );
}
