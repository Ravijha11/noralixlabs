"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/site/buttons";
import { PICKER_SYNC } from "@/components/site/country-combo";
import { CountryPicker } from "@/components/site/CountryPicker";
import { ChoiceGroup, FormNote, TextareaField, TextField } from "@/components/site/fields";
import { knownMarkets, MarketPicker } from "@/components/site/MarketPicker";
import { dosageFormOptions, stageOptions } from "@/content/stages";
import { track } from "@/lib/analytics";
import { EMAIL_PATTERN, MESSAGE_MINIMUM, NAME_PATTERN, RFQ_DOSAGE_FORMS, RFQ_MARKETS, RFQ_PROJECT_STAGES, RFQ_SERVICES } from "@/lib/inquiry-options";

/*
 * The quote form in three short steps: product, need, contact.
 *
 * - Steps are switched off with data-off, not the hidden attribute: Tailwind's base styles force [hidden] to
 *   stay hidden, and the page must show all three steps when JavaScript is off.
 * - All fields stay in the page; a step is only hidden. Nothing typed is lost when the visitor moves
 *   between steps or when a send fails.
 * - Each step is checked before the next one opens. Problems are listed at the top and shown beside the field.
 *   The server checks everything again (src/lib/inquiries.ts).
 * - Answers are saved in the browser (localStorage) while the visitor types, and deleted when the request is sent.
 * - A link can carry answers already given on the site: ?dosage_form=, ?project_stage=, ?markets=, ?other_markets= and ?service=.
 * - Without JavaScript the three steps show as one long form that posts to /api/rfq, which answers with a page.
 */

const DRAFT_KEY = "noralix:quote-draft:v1";
const DRAFT_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1_000;
const TIMEOUT_MS = 20_000;
const SAVE_DELAY_MS = 300;
const SENT_PATH = "/rfq/sent";

type Errors = Record<string, string>;
type Draft = { savedAt: number; fields: Record<string, string | string[]> };

const STEPS = [
  { name: "Product", title: "Your product", fields: ["dosage_form", "project_stage", "markets", "other_markets"] },
  { name: "Need", title: "What you need", fields: ["services", "requirements", "timeline"] },
  { name: "Contact", title: "Your contact details", fields: ["name", "email", "company", "country", "phone_country", "phone"] },
] as const;

const stepOf = (field: string) => Math.max(0, STEPS.findIndex((step) => (step.fields as readonly string[]).includes(field)));

/** The same rules as the server, so most problems are caught before anything is sent. */
function check(form: HTMLFormElement, step: number): Errors {
  const data = new FormData(form);
  const one = (name: string) => String(data.get(name) ?? "").trim();
  const many = (name: string) => data.getAll(name).map(String).filter(Boolean);
  const errors: Errors = {};

  if (step === 0) {
    if (!one("dosage_form")) errors.dosage_form = "Choose a dosage form.";
    if (!one("project_stage")) errors.project_stage = "Choose the stage of your project.";
    if (many("markets").length === 0 && !one("other_markets")) errors.markets = "Choose at least one target market.";
  }
  if (step === 1) {
    if (many("services").length === 0) errors.services = "Choose at least one service. If you do not know yet, choose “Not sure yet”.";
    if (one("requirements").length < MESSAGE_MINIMUM) errors.requirements = "Describe what you need in a sentence or two.";
  }
  if (step === 2) {
    const name = one("name");
    const email = one("email");
    const phone = one("phone");
    if (!name) errors.name = "Enter your full name.";
    else if (!NAME_PATTERN.test(name)) errors.name = "Enter your name using letters only.";
    if (!email) errors.email = "Enter your work email address.";
    else if (!EMAIL_PATTERN.test(email)) errors.email = "Enter an email address like name@company.com.";
    if (!one("company")) errors.company = "Enter your company name.";
    if (!one("country")) errors.country = "Choose your country.";
    if (phone) {
      if (!/^[+\d\s()\-]+$/.test(phone) || phone.replace(/\D/g, "").length < 6) errors.phone = "Enter the phone number in digits, or leave it empty.";
      else if (!phone.startsWith("+") && !one("phone_country")) errors.phone = "Choose the country code for the phone number.";
    }
  }
  return errors;
}

function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Draft;
    if (!draft || typeof draft.savedAt !== "number" || typeof draft.fields !== "object" || Date.now() - draft.savedAt > DRAFT_MAX_AGE_MS) {
      window.localStorage.removeItem(DRAFT_KEY);
      return null;
    }
    return draft;
  } catch {
    return null; // Storage is blocked or the saved text is damaged: start with an empty form.
  }
}

function writeDraft(form: HTMLFormElement) {
  const fields: Draft["fields"] = {};
  for (const [name, entry] of new FormData(form).entries()) {
    if (typeof entry !== "string" || name === "_gotcha") continue;
    const current = fields[name];
    if (current === undefined) fields[name] = entry;
    else fields[name] = Array.isArray(current) ? [...current, entry] : [current, entry];
  }
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ savedAt: Date.now(), fields } satisfies Draft));
  } catch {
    // Storage is blocked or full. The form still works; it just cannot be restored later.
  }
}

function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Nothing to delete.
  }
}

/** Put saved or linked answers into the fields. Unknown values are ignored. */
function fill(form: HTMLFormElement, fields: Record<string, string | string[]>) {
  for (const [name, saved] of Object.entries(fields)) {
    const wanted = Array.isArray(saved) ? saved : [saved];
    for (const element of Array.from(form.elements)) {
      if (!(element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement) || element.name !== name) continue;
      if (element instanceof HTMLInputElement && (element.type === "checkbox" || element.type === "radio")) {
        element.checked = wanted.includes(element.value);
      } else if (element instanceof HTMLSelectElement) {
        if (Array.from(element.options).some((option) => option.value === wanted[0])) element.value = wanted[0];
      } else {
        element.value = wanted[0] ?? "";
      }
      element.dispatchEvent(new Event(PICKER_SYNC)); // A country picker shows the restored value.
    }
  }
}

export function QuoteSteps() {
  const router = useRouter();
  const form = useRef<HTMLFormElement | null>(null);
  const summary = useRef<HTMLDivElement | null>(null);
  const headings = useRef<(HTMLHeadingElement | null)[]>([]);
  const busy = useRef(false);
  // The dialling code follows the country until the visitor chooses a code.
  const codeChosen = useRef(false);
  // What to focus after the next render: the list of problems, a step heading, or one field.
  const focusNext = useRef<"summary" | "heading" | { field: string } | null>(null);
  // Answers are saved a moment after the last change, not on every keystroke.
  const saveTimer = useRef<number | null>(null);
  const sent = useRef(false);
  // For analytics: the first change of a field, and whether a link filled in an answer.
  const started = useRef(false);
  const prefilled = useRef(false);

  function cancelSave() {
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    saveTimer.current = null;
  }
  function saveNow() {
    if (saveTimer.current === null) return;
    cancelSave();
    if (form.current && !sent.current) writeDraft(form.current);
  }
  function saveSoon() {
    cancelSave();
    saveTimer.current = window.setTimeout(saveNow, SAVE_DELAY_MS);
  }

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [focusTick, setFocusTick] = useState(0);

  // Once, in the browser: restore saved answers, then apply answers carried by the link.
  useEffect(() => {
    const element = form.current;
    if (!element) return;
    element.noValidate = true; // The form shows its own messages. Without JavaScript the browser's checks still run.

    const draft = readDraft();
    if (draft) {
      fill(element, draft.fields);
      // Both fields start on India, so a code counts as chosen only when it differs from the country.
      codeChosen.current = Boolean(draft.fields.phone_country) && draft.fields.phone_country !== draft.fields.country;
    }

    const query = new URLSearchParams(window.location.search);
    const linked: Record<string, string | string[]> = {};
    // Only answers that are on the lists. A link with an unknown value changes nothing.
    const dosageForm = query.get("dosage_form");
    if (dosageForm && (RFQ_DOSAGE_FORMS as readonly string[]).includes(dosageForm)) linked.dosage_form = dosageForm;
    const projectStage = query.get("project_stage");
    if (projectStage && (RFQ_PROJECT_STAGES as readonly string[]).includes(projectStage)) linked.project_stage = projectStage;
    const markets = query.getAll("markets").filter((value) => RFQ_MARKETS.some((market) => market.value === value));
    if (markets.length > 0) {
      const saved = draft?.fields.markets;
      const already = Array.isArray(saved) ? saved : saved ? [saved] : [];
      linked.markets = [...new Set([...already, ...markets])];
    }
    const otherMarkets = knownMarkets(query.get("other_markets") ?? "");
    if (otherMarkets.length > 0) {
      const saved = String(draft?.fields.other_markets ?? "").split(",").map((name) => name.trim()).filter(Boolean);
      linked.other_markets = [...new Set([...saved, ...otherMarkets])].join(", ");
    }
    const service = RFQ_SERVICES.find((option) => option.slug && option.slug === query.get("service"));
    if (service) {
      const saved = draft?.fields.services;
      const already = Array.isArray(saved) ? saved : saved ? [saved] : [];
      linked.services = [...new Set([...already.filter((value) => value !== "not_sure"), service.value])];
    }
    if (Object.keys(linked).length > 0) {
      fill(element, linked);
      writeDraft(element);
      prefilled.current = true;
    }

    // Leaving or reloading the page, or moving to another page of the site: save what is waiting.
    window.addEventListener("pagehide", saveNow);
    return () => {
      window.removeEventListener("pagehide", saveNow);
      saveNow();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once; the helpers only read refs
  }, []);

  // Move focus after a step change or a failed check, so keyboard and screen-reader users follow.
  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === "summary") summary.current?.focus();
    else if (target === "heading") headings.current[step]?.focus();
    else if (target) {
      const holder = document.getElementById(`rfq-${target.field}`);
      const control = holder?.matches("input, select, textarea") ? holder : holder?.querySelector<HTMLElement>("input, select, textarea");
      (control as HTMLElement | null | undefined)?.focus();
    }
  }, [focusTick, step]);

  function show(problems: Errors, message: string | null = null) {
    setErrors(problems);
    setFailure(message);
    const first = Object.keys(problems)[0];
    if (first) setStep(stepOf(first));
    focusNext.current = "summary";
    setFocusTick((tick) => tick + 1);
  }

  function go(to: number) {
    saveNow();
    setErrors({});
    setFailure(null);
    setStep(to);
    focusNext.current = "heading";
    setFocusTick((tick) => tick + 1);
  }

  function next() {
    if (!form.current) return;
    const problems = check(form.current, step);
    if (Object.keys(problems).length > 0) return show(problems);
    if (step === 0 || step === 1) track("quote_step_finished", step === 0 ? { step: 1, step_name: "product" } : { step: 2, step_name: "need" });
    go(step + 1);
  }

  function onChange(event: React.FormEvent<HTMLFormElement>) {
    const target = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    const element = event.currentTarget;
    if (!started.current) {
      started.current = true;
      track("quote_started", { prefilled: prefilled.current });
    }
    if (target.name === "phone_country") codeChosen.current = true;
    if (target.name === "country" && !codeChosen.current) {
      const code = element.elements.namedItem("phone_country");
      if (code instanceof HTMLSelectElement) {
        code.value = target.value;
        code.dispatchEvent(new Event(PICKER_SYNC));
      }
    }
    // A field that is being corrected stops showing its old message.
    const related = target.name === "other_markets" ? "markets" : target.name === "phone_country" ? "phone" : target.name;
    if (errors[related]) {
      setErrors((current) => {
        const rest = { ...current };
        delete rest[related];
        return rest;
      });
    }
    saveSoon();
  }

  function clear() {
    cancelSave();
    form.current?.reset();
    clearDraft();
    codeChosen.current = false;
    go(0);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    // Pressing Enter in a field of step 1 or 2 means "continue", not "send".
    if (step < STEPS.length - 1) return next();
    if (busy.current) return;

    const problems = { ...check(element, 0), ...check(element, 1), ...check(element, 2) };
    if (Object.keys(problems).length > 0) return show(problems);

    busy.current = true;
    setSending(true);
    setErrors({});
    setFailure(null);
    try {
      const response = await fetch("/api/rfq", {
        method: "POST",
        body: new FormData(element),
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const reply = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; errors?: Errors } | null;
      if (!response.ok || !reply?.ok) {
        show(reply?.errors ?? {}, reply?.error ?? "The request was not sent. Please try again.");
        return;
      }
      sent.current = true;
      // Fixed answers only. Nothing the visitor typed is sent to analytics.
      const answers = new FormData(element);
      const list = (name: string) => answers.getAll(name).filter((value) => typeof value === "string").join(",");
      track("quote_sent", { dosage_form: list("dosage_form"), project_stage: list("project_stage"), services: list("services"), markets: list("markets") });
      cancelSave();
      clearDraft();
      router.push(SENT_PATH);
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "TimeoutError";
      show({}, timedOut ? "The request took too long. Please check your connection and try again." : "The request was not sent. Please try again.");
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  function jump(event: React.MouseEvent<HTMLAnchorElement>, field: string) {
    event.preventDefault();
    setStep(stepOf(field));
    focusNext.current = { field };
    setFocusTick((tick) => tick + 1);
  }

  const problems = Object.entries(errors);
  const last = STEPS.length - 1;

  const heading = (index: number) => (
    <h3
      id={`rfq-step-${index + 1}`}
      ref={(node) => {
        headings.current[index] = node;
      }}
      tabIndex={-1}
      className="d-h3 d-quote-title"
    >
      <span className="sr-only">
        Step {index + 1} of {STEPS.length}:{" "}
      </span>
      {STEPS[index].title}
    </h3>
  );

  return (
    <form ref={form} id="rfq-form" action="/api/rfq" method="post" onSubmit={onSubmit} onChange={onChange} className="d-form d-quote" aria-busy={sending}>
      {/* Without JavaScript: show the three steps as one form and hide the buttons that move between steps. */}
      <noscript>
        <style>{`.redesign .d-quote-step[data-off]{display:grid!important}.redesign .d-quote-move,.redesign .d-quote-progress,.redesign .d-quote-saved{display:none!important}`}</style>
      </noscript>

      <ol className="d-quote-progress" aria-label="Steps of this form">
        {STEPS.map((item, index) => (
          <li key={item.name} aria-current={index === step ? "step" : undefined} data-done={index < step ? "true" : undefined}>
            <span aria-hidden="true">{index + 1}</span>
            {item.name}
            {index < step ? <span className="sr-only"> (done)</span> : null}
          </li>
        ))}
      </ol>

      {problems.length > 0 || failure ? (
        <div ref={summary} className="d-error-summary" role="alert" tabIndex={-1}>
          {problems.length > 0 ? (
            <>
              <h2>{problems.length === 1 ? "There is 1 problem to fix" : `There are ${problems.length} problems to fix`}</h2>
              <ul>
                {problems.map(([field, message]) => (
                  <li key={field}>
                    <a href={`#rfq-${field}`} onClick={(event) => jump(event, field)}>
                      {message}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <h2>The request was not sent</h2>
              <p>{failure} Your answers are still in the form.</p>
            </>
          )}
        </div>
      ) : null}

      {/* Step 1: product */}
      <div className="d-quote-step" role="group" aria-labelledby="rfq-step-1" data-off={step !== 0 ? "" : undefined}>
        {heading(0)}
        <ChoiceGroup id="rfq-dosage_form" legend="Dosage form" name="dosage_form" type="radio" options={dosageFormOptions} error={errors.dosage_form} />
        <ChoiceGroup
          id="rfq-project_stage"
          legend="Where the project is today"
          name="project_stage"
          type="radio"
          options={stageOptions}
          error={errors.project_stage}
        />
        <ChoiceGroup
          id="rfq-markets"
          legend="Target markets"
          name="markets"
          type="checkbox"
          hint="Choose every market you plan to file in. The markets decide the stability conditions."
          options={RFQ_MARKETS.map((market) => ({ value: market.value, label: market.label }))}
          error={errors.markets}
        />
        <MarketPicker id="rfq-other_markets" error={errors.other_markets} />
        <div className="d-actions">
          <Button className="d-quote-move" onClick={next} arrow>
            Continue to your need
          </Button>
        </div>
      </div>

      {/* Step 2: need */}
      <div className="d-quote-step" role="group" aria-labelledby="rfq-step-2" data-off={step !== 1 ? "" : undefined}>
        {heading(1)}
        <ChoiceGroup
          id="rfq-services"
          legend="Services you need"
          name="services"
          type="checkbox"
          hint="Choose one or more."
          options={RFQ_SERVICES.map((service) => ({ value: service.value, label: service.label }))}
          error={errors.services}
        />
        <TextareaField
          id="rfq-requirements"
          label="Short description"
          name="requirements"
          minLength={MESSAGE_MINIMUM}
          maxLength={4000}
          hint="A few lines are enough: the product type, what exists today and what you want to receive."
          error={errors.requirements}
        />
        <FormNote>Please do not include confidential formulation details.</FormNote>
        <TextField
          id="rfq-timeline"
          label="Timeline you have in mind"
          name="timeline"
          optional
          maxLength={100}
          hint="For example: filing planned for the third quarter of 2027."
          error={errors.timeline}
        />
        <div className="d-actions">
          <Button className="d-quote-move" onClick={next} arrow>
            Continue to contact details
          </Button>
          <Button className="d-quote-move" tone="ice" onClick={() => go(0)}>
            Back to product
          </Button>
        </div>
      </div>

      {/* Step 3: contact */}
      <div className="d-quote-step" role="group" aria-labelledby="rfq-step-3" data-off={step !== last ? "" : undefined}>
        {heading(2)}
        <div className="d-form-pair">
          <TextField id="rfq-name" label="Full name" name="name" autoComplete="name" maxLength={80} error={errors.name} />
          <TextField
            id="rfq-email"
            label="Work email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            error={errors.email}
          />
        </div>
        <div className="d-form-pair">
          <TextField id="rfq-company" label="Company" name="company" autoComplete="organization" maxLength={120} error={errors.company} />
          <CountryPicker id="rfq-country" label="Country" name="country" show="country" error={errors.country} />
        </div>
        <div className="d-form-pair d-quote-phone">
          <CountryPicker id="rfq-phone_country" label="Country code" name="phone_country" show="dial" optional />
          <TextField
            id="rfq-phone"
            label="Phone number"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            maxLength={20}
            optional
            error={errors.phone}
          />
        </div>
        <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="d-trap" aria-hidden="true" />
        <div className="d-actions">
          <Button type="submit" disabled={sending}>
            {sending ? "Sending" : "Send request"}
          </Button>
          <Button className="d-quote-move" tone="ice" onClick={() => go(1)}>
            Back to your need
          </Button>
        </div>
      </div>

      <p className="d-small d-quote-saved">
        Your answers are saved on this device until you send the request.{" "}
        <button type="button" className="d-quote-clear" onClick={clear}>
          Clear the form
        </button>
      </p>
    </form>
  );
}
