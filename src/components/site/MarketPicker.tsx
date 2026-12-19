"use client";

import { useEffect, useRef, useState } from "react";

import { countries, type Country } from "@/content/countries";
import { OTHER_MARKETS_MAXIMUM, RFQ_MARKETS } from "@/lib/inquiry-options";

import { CountryList, PICKER_SYNC, useCountryCombo } from "./country-combo";

/*
 * Any number of other target markets, with search. Stands below the target-market checkboxes.
 *
 * - The value lives in a real text field, name="other_markets", as country names with commas between them.
 *   Without JavaScript that field is what the visitor sees and types in. The server reads the same text either way.
 * - Choosing a country that already has a checkbox ticks the checkbox, so a market is never listed twice.
 * - Code that sets the field's value directly (saved answers) must send PICKER_SYNC to it.
 */

const EU: Country = { code: "EU", name: "European Union", dial: "" };
const list = [...countries, EU].sort((a, b) => a.name.localeCompare(b.name, "en"));
const known = new Map(list.map((country) => [country.name.toLowerCase(), country.name]));

const split = (text: string) => [...new Set(text.split(",").map((name) => name.trim()).filter(Boolean))];

/** For answers carried by a link: only names that are on the list are kept. */
export const knownMarkets = (text: string) => split(text).map((name) => known.get(name.toLowerCase())).filter((name): name is string => Boolean(name));

export function MarketPicker({ id, error }: { id: string; error?: string }) {
  const field = useRef<HTMLDivElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [chosen, setChosen] = useState<string[]>([]);
  const describedBy = [`${id}-hint`, error ? `${id}-error` : ""].filter(Boolean).join(" ");
  const label = "Other countries";

  function write(names: string[]) {
    const element = input.current;
    const text = names.join(", ");
    if (!element || text.length > OTHER_MARKETS_MAXIMUM) return;
    setChosen(names);
    // React ignores a change it believes it made itself, so the value is set the way the browser sets it.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(element, text);
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }

  const combo = useCountryCombo({
    id,
    field,
    list,
    onPick(country) {
      const market = RFQ_MARKETS.find((item) => item.code === country.code);
      const box = market ? input.current?.form?.querySelector<HTMLInputElement>(`input[name="markets"][value="${market.value}"]`) : null;
      if (box) {
        if (!box.checked) box.click();
      } else if (chosen.includes(country.name)) {
        write(chosen.filter((name) => name !== country.name));
      } else {
        write([...chosen, country.name]);
      }
    },
  });

  useEffect(() => {
    const element = input.current;
    if (!element) return;
    setEnhanced(true);
    const read = () => setChosen(split(element.value));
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

  return (
    <div ref={field} className="d-field d-picker" data-invalid={error ? "true" : undefined}>
      <label htmlFor={id}>
        {label}
        <span className="d-field-optional"> (optional)</span>
      </label>
      <p id={`${id}-hint`} className="d-field-hint">
        Type the name of any country that is not listed above.
      </p>
      <input
        ref={input}
        id={enhanced ? `${id}-text` : id}
        type="text"
        name="other_markets"
        defaultValue=""
        maxLength={OTHER_MARKETS_MAXIMUM}
        autoComplete="off"
        data-picker-native={enhanced ? "" : undefined}
        aria-describedby={describedBy}
      />
      {enhanced ? (
        <>
          <input {...combo.inputProps} value={combo.query} placeholder="Search countries" aria-invalid={error ? true : undefined} aria-describedby={describedBy} />
          <CountryList {...combo.listProps} label={label} chosen={(country) => chosen.includes(country.name)} several />
          {chosen.length > 0 ? (
            <ul className="d-picker-chosen" aria-label="Other countries you chose">
              {chosen.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    aria-label={`Remove ${name}`}
                    onClick={() => {
                      write(chosen.filter((item) => item !== name));
                      document.getElementById(id)?.focus();
                    }}
                  >
                    {name}
                    <span aria-hidden="true">×</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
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
