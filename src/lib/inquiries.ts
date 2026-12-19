import { getCountry } from "../content/countries.ts";
import {
  CONTACT_PROJECT_STAGES,
  CONTACT_SERVICE_INTERESTS,
  EMAIL_PATTERN,
  MESSAGE_MINIMUM,
  NAME_PATTERN,
  OTHER_MARKETS_MAXIMUM,
  RFQ_DOSAGE_FORMS,
  RFQ_MARKETS,
  RFQ_PROJECT_STAGES,
  RFQ_SERVICES,
} from "./inquiry-options.ts";

export { CONTACT_PROJECT_STAGES, CONTACT_SERVICE_INTERESTS, RFQ_DOSAGE_FORMS, RFQ_MARKETS, RFQ_PROJECT_STAGES, RFQ_SERVICES };

/*
 * Server-side checks for the contact form and the quote form.
 * Email is required and phone is optional on both: we reply by email, and buyers outside India
 * should not have to give an Indian number.
 */

type ValidationErrors = Record<string, string>;
type ValidationResult<T> = { ok: true; data: T } | { ok: false; errors: ValidationErrors };
type Input = Record<string, unknown>;

export type ContactSubmission = {
  name: string;
  company: string;
  phone: string;
  email: string;
  projectStage: (typeof CONTACT_PROJECT_STAGES)[number];
  interest: "" | (typeof CONTACT_SERVICE_INTERESTS)[number];
  message: string;
};

export type RfqMarket = (typeof RFQ_MARKETS)[number]["value"];
export type RfqService = (typeof RFQ_SERVICES)[number]["value"];

export type RfqSubmission = {
  // Step 1: product
  dosageForm: (typeof RFQ_DOSAGE_FORMS)[number];
  projectStage: (typeof RFQ_PROJECT_STAGES)[number];
  markets: RfqMarket[];
  otherMarkets: string;
  // Step 2: need
  services: RfqService[];
  requirements: string;
  timeline: string;
  // Step 3: contact
  name: string;
  email: string;
  company: string;
  /** ISO 3166-1 code, for example "IN". */
  country: string;
  /** In international form, for example "+971501234567", or empty. */
  phone: string;
};

const INVALID_SINGLE_LINE = /[\u0000-\u001F\u007F]/;
const INVALID_MESSAGE_CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

function value(input: Input, key: string) {
  return typeof input[key] === "string" ? input[key].trim() : "";
}

/** A field that can be sent several times (checkboxes). One value arrives as a string, several as a list. */
function values(input: Input, key: string) {
  const raw = input[key];
  const list = Array.isArray(raw) ? raw : raw === undefined ? [] : [raw];
  return list.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean);
}

function validSingleLine(text: string, maximum: number) {
  return text.length <= maximum && !INVALID_SINGLE_LINE.test(text);
}

function validOptionalText(input: Input, key: string, maximum: number, errors: ValidationErrors) {
  const text = value(input, key);
  if (text && !validSingleLine(text, maximum)) errors[key] = "This field contains invalid characters or is too long.";
  return text;
}

function validRequiredText(input: Input, key: string, maximum: number, label: string, errors: ValidationErrors) {
  const text = value(input, key);
  if (!text) errors[key] = `${label} is required.`;
  else if (!validSingleLine(text, maximum)) errors[key] = "This field contains invalid characters or is too long.";
  return text;
}

function validName(input: Input, errors: ValidationErrors) {
  const name = value(input, "name");
  if (!NAME_PATTERN.test(name)) errors.name = name ? "Enter a valid name." : "Name is required.";
  return name;
}

function validEmail(input: Input, errors: ValidationErrors) {
  const email = value(input, "email").toLowerCase();
  if (!email) errors.email = "Email is required.";
  else if (!validSingleLine(email, 254) || !EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address.";
  return email;
}

const PHONE_CHARACTERS = /^[+\d\s()\-]+$/;

function wellFormedPhone(submitted: string) {
  return PHONE_CHARACTERS.test(submitted) && (submitted.match(/\+/g)?.length ?? 0) <= 1 && (!submitted.includes("+") || submitted.startsWith("+"));
}

function repeatedDigit(digits: string) {
  return /^(\d)\1+$/.test(digits);
}

/** One phone field that may hold a country code. Numbers without a code are read as Indian mobile numbers. */
function validOptionalPhone(input: Input, errors: ValidationErrors) {
  const submitted = value(input, "phone");
  if (!submitted) return "";
  const fail = () => {
    errors.phone = "Enter a valid phone number, or leave it empty.";
    return "";
  };
  if (!wellFormedPhone(submitted)) return fail();

  const compact = submitted.replace(/[\s()\-]/g, "");
  const digits = compact.replace(/^\+/, "");
  if (repeatedDigit(digits)) return fail();
  if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  if (/^\+[1-9]\d{7,14}$/.test(compact)) return compact;
  return fail();
}

/**
 * The quote form sends the dialling country and the number separately.
 * A number typed with its own "+" code is taken as written.
 */
function validOptionalPhoneWithCountry(input: Input, errors: ValidationErrors) {
  const submitted = value(input, "phone");
  if (!submitted) return "";
  const fail = (message = "Enter a valid phone number, or leave it empty.") => {
    errors.phone = message;
    return "";
  };
  if (!wellFormedPhone(submitted)) return fail();

  const compact = submitted.replace(/[\s()\-]/g, "");
  let international = compact;
  if (!compact.startsWith("+")) {
    const country = getCountry(value(input, "phone_country"));
    if (!country) return fail("Choose the country code for the phone number.");
    // People often type the leading 0 used for calls inside the country.
    international = `+${country.dial}${compact.replace(/^0+/, "")}`;
  }
  const digits = international.slice(1);
  if (repeatedDigit(digits) || !/^\+[1-9]\d{7,14}$/.test(international)) return fail();
  // Indian mobile numbers have ten digits and start with 6 to 9.
  if (international.startsWith("+91") && !/^\+91[6-9]\d{9}$/.test(international)) return fail();
  return international;
}

function validMessage(input: Input, key: string, errors: ValidationErrors) {
  const message = value(input, key).replace(/\r\n?/g, "\n");
  if (message.length < MESSAGE_MINIMUM) errors[key] = key === "message" ? "Message must be at least 10 characters." : "The description must be at least 10 characters.";
  else if (message.length > 4_000 || INVALID_MESSAGE_CONTROL.test(message)) errors[key] = "This field contains invalid characters or is too long.";
  return message;
}

function allowed<T extends readonly string[]>(input: Input, key: string, allowedValues: T, label: string, errors: ValidationErrors, optional = false): "" | T[number] {
  const selected = value(input, key);
  if (optional && !selected) return "";
  // Letter case is ignored: a page left open from before the redesign sends "Early Development".
  const match = allowedValues.find((item) => item.toLowerCase() === selected.toLowerCase());
  if (match === undefined) errors[key] = `Select a valid ${label}.`;
  return (match ?? selected) as T[number];
}

/** Several answers from a fixed list. Unknown answers are refused, repeated answers are dropped. */
function allowedList<T extends string>(input: Input, key: string, allowedValues: readonly T[], label: string, errors: ValidationErrors, required: boolean): T[] {
  const selected = [...new Set(values(input, key))];
  if (selected.some((item) => !allowedValues.includes(item as T))) {
    errors[key] = `Select a valid ${label}.`;
    return [];
  }
  if (required && selected.length === 0) errors[key] = `Choose at least one ${label}.`;
  return selected as T[];
}

export function validateContactSubmission(input: Input): ValidationResult<ContactSubmission> {
  const errors: ValidationErrors = {};
  const data: ContactSubmission = {
    name: validName(input, errors),
    company: validOptionalText(input, "company", 120, errors),
    phone: validOptionalPhone(input, errors),
    email: validEmail(input, errors),
    projectStage: allowed(input, "projectStage", CONTACT_PROJECT_STAGES, "project stage", errors) as ContactSubmission["projectStage"],
    interest: allowed(input, "interest", CONTACT_SERVICE_INTERESTS, "service interest", errors, true) as ContactSubmission["interest"],
    message: validMessage(input, "message", errors),
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

export function validateRfqSubmission(input: Input): ValidationResult<RfqSubmission> {
  const errors: ValidationErrors = {};

  const markets = allowedList(input, "markets", RFQ_MARKETS.map((market) => market.value), "target market", errors, false);
  const otherMarkets = validOptionalText(input, "other_markets", OTHER_MARKETS_MAXIMUM, errors);
  if (!errors.markets && markets.length === 0 && !otherMarkets) errors.markets = "Choose at least one target market.";

  const country = value(input, "country");
  if (!country) errors.country = "Country is required.";
  else if (!getCountry(country)) errors.country = "Select a valid country.";

  const data: RfqSubmission = {
    dosageForm: allowed(input, "dosage_form", RFQ_DOSAGE_FORMS, "dosage form", errors) as RfqSubmission["dosageForm"],
    projectStage: allowed(input, "project_stage", RFQ_PROJECT_STAGES, "project stage", errors) as RfqSubmission["projectStage"],
    markets,
    otherMarkets,
    services: allowedList(input, "services", RFQ_SERVICES.map((service) => service.value), "service", errors, true),
    requirements: validMessage(input, "requirements", errors),
    timeline: validOptionalText(input, "timeline", 100, errors),
    name: validName(input, errors),
    email: validEmail(input, errors),
    company: validRequiredText(input, "company", 120, "Company", errors),
    country,
    phone: validOptionalPhoneWithCountry(input, errors),
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}
