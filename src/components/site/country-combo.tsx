"use client";

import { useEffect, useId, useMemo, useState } from "react";

import type { Country } from "@/content/countries";

/*
 * The searchable country list (ARIA combobox) shared by CountryPicker (one country) and MarketPicker (several).
 * Type part of a name, a code ("AE") or a dialling code ("+55"), move with the arrow keys, Enter to choose.
 */

/** Sent to a form control after its value was set by code, so the picker in front of it shows the new value. */
export const PICKER_SYNC = "picker-sync";

/** Other names people type for a country. */
const ALIASES: Record<string, string> = {
  AE: "uae emirates dubai abu dhabi",
  CD: "drc congo",
  CI: "ivory coast",
  CZ: "czech republic",
  EU: "eu europe",
  GB: "uk britain england great britain",
  KP: "north korea",
  KR: "korea south korea",
  MM: "burma",
  NL: "holland",
  RU: "russian federation",
  SA: "ksa",
  TR: "turkey turkiye",
  US: "usa america united states",
  VN: "viet nam",
};

const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

function search(list: readonly Country[], query: string): readonly Country[] {
  const q = fold(query);
  if (!q) return list;
  const digits = q.replace(/^\+/, "").replace(/\s/g, "");
  if (/^\d+$/.test(digits)) return list.filter((country) => country.dial.startsWith(digits));
  const exact: Country[] = [];
  const starts: Country[] = [];
  const contains: Country[] = [];
  for (const country of list) {
    const words = fold(`${country.name} ${ALIASES[country.code] ?? ""}`);
    if (country.code.toLowerCase() === q || fold(country.name) === q) exact.push(country);
    else if (words.startsWith(q) || words.includes(` ${q}`)) starts.push(country);
    else if (words.includes(q)) contains.push(country);
  }
  return [...exact, ...starts, ...contains];
}

type ComboOptions = {
  id: string;
  /** The whole field, label included: a click outside it closes the list. */
  field: React.RefObject<HTMLDivElement | null>;
  list: readonly Country[];
  /** The code to start from when the list opens. */
  current?: string;
  onPick: (country: Country) => void;
};

export function useCountryCombo({ id, field, list, current, onPick }: ComboOptions) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = useMemo(() => search(list, query), [list, query]);
  const activeId = open && results[active] ? `${id}-option-${results[active].code}` : undefined;

  function openList() {
    if (open) return;
    setQuery("");
    setActive(Math.max(0, list.findIndex((country) => country.code === current)));
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setQuery("");
  }

  function pick(country: Country | undefined) {
    close();
    if (country) onPick(country);
  }

  // Keep the highlighted country in view while moving with the keys.
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  // Close on a finished click elsewhere, not when the focus leaves: the list is part of the page, so closing it while
  // the mouse button is still down would move the button under the pointer and the click would be lost.
  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      if (!(event.target instanceof Node) || !field.current?.contains(event.target)) close();
    };
    document.addEventListener("click", outside);
    return () => document.removeEventListener("click", outside);
  }, [open, field]);

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) openList();
        else setActive((index) => Math.min(index + 1, results.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        if (open) setActive((index) => Math.max(index - 1, 0));
        break;
      case "Enter":
        // Closed: Enter does what it does in any field of the form (continue or send).
        if (open) {
          event.preventDefault();
          pick(results[active]);
        }
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
        break;
      case "Tab":
        if (open && query) pick(results[active]);
        else close();
        break;
    }
  }

  return {
    open,
    query,
    inputProps: {
      id,
      type: "text",
      role: "combobox",
      "aria-expanded": open,
      "aria-controls": listId,
      "aria-autocomplete": "list",
      "aria-activedescendant": activeId,
      autoComplete: "off",
      autoCapitalize: "off",
      spellCheck: false,
      onClick: openList,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(event.target.value);
        setActive(0);
        setOpen(true);
      },
      onKeyDown,
    } as const,
    listProps: { id, listId, open, query, results, active, setActive, pick },
  };
}

type ListProps = ReturnType<typeof useCountryCombo>["listProps"] & {
  label: string;
  chosen: (country: Country) => boolean;
  several?: boolean;
  showDial?: boolean;
  /** The country that gets a line above it while the whole list is shown. */
  breakBefore?: string;
};

export function CountryList({ id, listId, open, query, results, active, setActive, pick, label, chosen, several, showDial, breakBefore }: ListProps) {
  return (
    <ul id={listId} role="listbox" aria-label={label} aria-multiselectable={several || undefined} className="d-picker-list" hidden={!open}>
      {open
        ? results.map((country, index) => (
            <li
              key={country.code}
              id={`${id}-option-${country.code}`}
              role="option"
              aria-selected={chosen(country)}
              data-active={index === active ? "true" : undefined}
              data-break={!query && country.code === breakBefore ? "true" : undefined}
              // Keep the focus in the text box.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(country)}
              onMouseMove={() => index !== active && setActive(index)}
            >
              {showDial ? <span className="d-picker-dial">+{country.dial}</span> : null}
              {country.name}
            </li>
          ))
        : null}
      {open && results.length === 0 ? (
        <li role="presentation" className="d-picker-empty">
          No country matches “{query}”.
        </li>
      ) : null}
    </ul>
  );
}
