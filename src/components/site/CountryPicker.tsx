"use client";

import { useEffect, useRef, useState } from "react";

import { countries, DEFAULT_COUNTRY, FEATURED, getCountry, type Country } from "@/content/countries";

import { CountryList, PICKER_SYNC, useCountryCombo } from "./country-combo";

/*
 * One country, with search, for the quote form.
 *
 * - The value lives in a real <select name=...>. Without JavaScript that select is all the visitor sees,
 *   so the form still posts and the server checks it as before (src/lib/inquiries.ts).
 * - With JavaScript the select is hidden and a text box with a list takes its place (country-combo.tsx).
 * - India is chosen when the form opens. The countries in FEATURED come first, then all others A to Z.
 * - Code that sets the select's value directly (saved answers, the country moving the dialling code)
 *   must send PICKER_SYNC to the select, so the text box shows the new value.
 */

const featured = FEATURED.map((code) => getCountry(code)).filter((country): country is Country => Boolean(country));
const others = countries.filter((country) => !(FEATURED as readonly string[]).includes(country.code));
const ordered = [...featured, ...others];

type Props = {
  id: string;
  name: string;
  label: string;
  /** "country" shows the name; "dial" shows the dialling code and the name. */
  show: "country" | "dial";
  optional?: boolean;
  error?: string;
};

export function CountryPicker({ id, name, label, show, optional, error }: Props) {
  const field = useRef<HTMLDivElement | null>(null);
  const select = useRef<HTMLSelectElement | null>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [value, setValue] = useState<string>(DEFAULT_COUNTRY);

  const text = (country: Country | undefined) => (!country ? "" : show === "dial" ? `+${country.dial} ${country.name}` : country.name);
  const errorId = error ? `${id}-error` : undefined;

  const combo = useCountryCombo({
    id,
    field,
    list: ordered,
    current: value,
    onPick(country) {
      const element = select.current;
      if (!element || element.value === country.code) return;
      setValue(country.code);
      element.value = country.code;
      // The form listens for changes (saving answers, moving the dialling code with the country).
      element.dispatchEvent(new Event("change", { bubbles: true }));
    },
  });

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

  const option = (country: Country) => (
    <option key={country.code} value={country.code}>
      {text(country)}
    </option>
  );

  return (
    <div ref={field} className="d-field d-picker" data-invalid={error ? "true" : undefined}>
      <label htmlFor={id}>
        {label}
        {optional ? <span className="d-field-optional"> (optional)</span> : null}
      </label>
      <select
        ref={select}
        id={enhanced ? `${id}-select` : id}
        name={name}
        defaultValue={DEFAULT_COUNTRY}
        required={!optional}
        data-picker-native={enhanced ? "" : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
      >
        <optgroup label="Common">{featured.map(option)}</optgroup>
        <optgroup label="All countries">{others.map(option)}</optgroup>
      </select>
      {enhanced ? (
        <>
          <input
            {...combo.inputProps}
            value={combo.open ? combo.query : text(getCountry(value))}
            placeholder={combo.open ? "Type to search" : undefined}
            aria-invalid={error ? true : undefined}
            aria-required={optional ? undefined : true}
            aria-describedby={errorId}
            onFocus={(event) => event.currentTarget.select()}
          />
          <CountryList {...combo.listProps} label={label} chosen={(country) => country.code === value} showDial={show === "dial"} breakBefore={others[0]?.code} />
        </>
      ) : null}
      {error ? (
        <p id={errorId} className="d-field-error">
          <span>Error:</span> {error}
        </p>
      ) : null}
    </div>
  );
}
