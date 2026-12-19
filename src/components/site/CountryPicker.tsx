"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

import { countries, DEFAULT_COUNTRY, FEATURED, getCountry, type Country } from "@/content/countries";

/*
 * A country field with search, for the quote form.
 *
 * - The value lives in a real <select name=...>. Without JavaScript that select is all the visitor sees,
 *   so the form still posts and the server checks it as before (src/lib/inquiries.ts).
 * - With JavaScript the select is hidden and a text box with a list takes its place (ARIA combobox):
 *   type part of a name, a code ("AE") or a dialling code ("+55"), move with the arrow keys, Enter to choose.
 * - India is chosen when the form opens. The countries in FEATURED come first, then all others A to Z.
 * - Code that sets the select's value directly (saved answers, the country moving the dialling code)
 *   must send PICKER_SYNC to the select, so the text box shows the new value.
 */

export const PICKER_SYNC = "picker-sync";

const featured = FEATURED.map((code) => getCountry(code)).filter((country): country is Country => Boolean(country));
const others = countries.filter((country) => !(FEATURED as readonly string[]).includes(country.code));
const ordered = [...featured, ...others];

/** Other names people type for a country. */
const ALIASES: Record<string, string> = {
  AE: "uae emirates dubai abu dhabi",
  GB: "uk britain england great britain",
  US: "usa america united states",
  KR: "korea south korea",
  KP: "north korea",
  VN: "viet nam",
  CZ: "czech republic",
  NL: "holland",
  RU: "russian federation",
  SA: "ksa",
  TR: "turkey turkiye",
  CI: "ivory coast",
  MM: "burma",
};

const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

function search(query: string): Country[] {
  const q = fold(query);
  if (!q) return ordered;
  const digits = q.replace(/^\+/, "").replace(/\s/g, "");
  if (/^\d+$/.test(digits)) return ordered.filter((country) => country.dial.startsWith(digits));
  const starts: Country[] = [];
  const contains: Country[] = [];
  for (const country of ordered) {
    const words = fold(`${country.name} ${ALIASES[country.code] ?? ""}`);
    if (words.startsWith(q) || words.includes(` ${q}`) || country.code.toLowerCase() === q) starts.push(country);
    else if (words.includes(q)) contains.push(country);
  }
  return [...starts, ...contains];
}

type Props = {
  id: string;
  name: string;
  label: string;
  /** "country" shows the name; "dial" shows the dialling code and the name. */
  show: "country" | "dial";
  optional?: boolean;
  hint?: string;
  error?: string;
};

export function CountryPicker({ id, name, label, show, optional, hint, error }: Props) {
  const listId = useId();
  const select = useRef<HTMLSelectElement | null>(null);
  const box = useRef<HTMLInputElement | null>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [value, setValue] = useState<string>(DEFAULT_COUNTRY);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const text = (country: Country | undefined) => (!country ? "" : show === "dial" ? `+${country.dial} ${country.name}` : country.name);
  const results = useMemo(() => search(query), [query]);
  const optionId = (code: string) => `${id}-option-${code}`;
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;

  // In the browser: take over from the select, and follow changes made to it from outside.
  useEffect(() => {
    const element = select.current;
    if (!element) return;
    setEnhanced(true);
    const read = () => setValue(element.value);
    read();
    const form = element.form;
    const afterReset = () => window.setTimeout(read, 0);
    element.addEventListener(PICKER_SYNC, read);
    form?.addEventListener("reset", afterReset);
    return () => {
      element.removeEventListener(PICKER_SYNC, read);
      form?.removeEventListener("reset", afterReset);
    };
  }, []);

  // Keep the highlighted country in view while moving with the keys.
  useEffect(() => {
    if (!open) return;
    const country = results[active];
    if (country) document.getElementById(optionId(country.code))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- optionId only depends on id
  }, [active, open, results]);

  function openList() {
    if (open) return;
    setQuery("");
    setActive(Math.max(0, ordered.findIndex((country) => country.code === value)));
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setQuery("");
  }

  function pick(country: Country | undefined) {
    const element = select.current;
    close();
    if (!country || !element) return;
    setValue(country.code);
    if (element.value === country.code) return;
    element.value = country.code;
    // The form listens for changes (saving answers, moving the dialling code with the country).
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }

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
        if (open && query && results[active]) pick(results[active]);
        else close();
        break;
    }
  }

  const options = (
    <>
      <optgroup label="Common">
        {featured.map((country) => (
          <option key={country.code} value={country.code}>
            {text(country)}
          </option>
        ))}
      </optgroup>
      <optgroup label="All countries">
        {others.map((country) => (
          <option key={country.code} value={country.code}>
            {text(country)}
          </option>
        ))}
      </optgroup>
    </>
  );

  return (
    <div className="d-field d-picker" data-invalid={error ? "true" : undefined}>
      <label htmlFor={id}>
        {label}
        {optional ? <span className="d-field-optional"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="d-field-hint">
          {hint}
        </p>
      ) : null}
      <select
        ref={select}
        id={enhanced ? `${id}-select` : id}
        name={name}
        defaultValue={DEFAULT_COUNTRY}
        required={!optional}
        data-picker-native={enhanced ? "" : undefined}
        tabIndex={enhanced ? -1 : undefined}
        aria-hidden={enhanced ? true : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      >
        {options}
      </select>
      {enhanced ? (
        <>
          <input
            ref={box}
            id={id}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && results[active] ? optionId(results[active].code) : undefined}
            aria-invalid={error ? true : undefined}
            aria-required={optional ? undefined : true}
            aria-describedby={describedBy}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={open ? query : text(getCountry(value))}
            placeholder={open ? "Type to search" : undefined}
            onFocus={(event) => event.currentTarget.select()}
            onClick={openList}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
              setOpen(true);
            }}
            onKeyDown={onKeyDown}
            onBlur={close}
          />
          <ul id={listId} role="listbox" aria-label={label} className="d-picker-list" hidden={!open}>
            {open
              ? results.map((country, index) => (
                  <li
                    key={country.code}
                    id={optionId(country.code)}
                    role="option"
                    aria-selected={country.code === value}
                    data-active={index === active ? "true" : undefined}
                    data-break={!query && country.code === others[0]?.code ? "true" : undefined}
                    // Keep the focus in the text box, so the click does not close the list first.
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => pick(country)}
                    onMouseMove={() => index !== active && setActive(index)}
                  >
                    {show === "dial" ? <span className="d-picker-dial">+{country.dial}</span> : null}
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
        </>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="d-field-error">
          <span>Error:</span> {error}
        </p>
      ) : null}
    </div>
  );
}
