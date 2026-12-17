"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/site/buttons";
import { ErrorSummary, FormNote, SelectField, TextareaField, TextField } from "@/components/site/fields";
import { track } from "@/lib/analytics";
import { CONTACT_PROJECT_STAGES, CONTACT_SERVICE_INTERESTS } from "@/lib/inquiry-options";

/*
 * The contact form. It sends JSON to /api/contact, which answers { ok, error, errors }.
 * Email is required, because we reply by email. Phone is optional.
 * The quote form is in QuoteSteps.tsx.
 */

type Status = "idle" | "sending" | "sent" | "failed";
type Reply = { ok?: boolean; error?: string; errors?: Record<string, string> } | null;

const TIMEOUT_MS = 20_000;

function useSend(send: (form: HTMLFormElement, signal: AbortSignal) => Promise<Response>, onSent?: () => void) {
  const [status, setStatus] = useState<Status>("idle");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const busy = useRef(false);
  const problems = useRef<HTMLDivElement | null>(null);
  const done = useRef<HTMLDivElement | null>(null);

  // Move focus to the result, so keyboard and screen-reader users hear it.
  useEffect(() => {
    if (status === "failed") (problems.current?.querySelector("[tabindex]") as HTMLElement | null)?.focus();
    if (status === "sent") done.current?.focus();
  }, [status]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setStatus("sending");
    setFieldErrors({});
    setMessage(null);
    try {
      const response = await send(event.currentTarget, AbortSignal.timeout(TIMEOUT_MS));
      const reply = (await response.json().catch(() => null)) as Reply;
      if (!response.ok || !reply?.ok) {
        setFieldErrors(reply?.errors ?? {});
        setMessage(reply?.error ?? "The form was not sent. Please try again.");
        setStatus("failed");
        return;
      }
      onSent?.();
      setStatus("sent");
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "TimeoutError";
      setMessage(timedOut ? "The request took too long. Please check your connection and try again." : "The form was not sent. Please try again.");
      setStatus("failed");
    } finally {
      busy.current = false;
    }
  }

  return { status, fieldErrors, message, onSubmit, problems, done };
}

/** Problems after a failed send: the fields to fix, or one message when the fault is not in a field. */
function Problems({
  prefix,
  labels,
  fieldErrors,
  message,
  holder,
}: {
  prefix: string;
  labels: Record<string, string>;
  fieldErrors: Record<string, string>;
  message: string | null;
  holder: React.RefObject<HTMLDivElement | null>;
}) {
  const errors = Object.entries(fieldErrors).map(([name, text]) => ({ fieldId: `${prefix}-${name}`, message: `${labels[name] ?? "Form"}: ${text}` }));
  return (
    <div ref={holder}>
      {errors.length > 0 ? (
        <ErrorSummary errors={errors} />
      ) : message ? (
        <div className="d-error-summary" role="alert" tabIndex={-1}>
          <h2>The form was not sent</h2>
          <p>{message}</p>
        </div>
      ) : null}
    </div>
  );
}

function Sent({ holder, children }: { holder: React.RefObject<HTMLDivElement | null>; children: React.ReactNode }) {
  return (
    <div ref={holder} className="d-form-sent" role="status" tabIndex={-1}>
      {children}
    </div>
  );
}

/** A field that people must leave empty. It is hidden from everyone; filled-in forms are dropped as spam. */
function Trap({ name }: { name: string }) {
  return <input type="text" name={name} tabIndex={-1} autoComplete="off" className="d-trap" aria-hidden="true" />;
}

const CONTACT_LABELS: Record<string, string> = {
  name: "Full name",
  company: "Company",
  phone: "Phone number",
  email: "Work email",
  projectStage: "Project stage",
  interest: "Service",
  message: "Message",
};

export function ContactForm() {
  const { status, fieldErrors, message, onSubmit, problems, done } = useSend(
    (form, signal) => {
      const data = new FormData(form);
      const text = (key: string) => String(data.get(key) ?? "");
      return fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: text("name"),
          company: text("company"),
          phone: text("phone"),
          email: text("email"),
          interest: text("interest"),
          projectStage: text("projectStage"),
          message: text("message"),
          gotcha: text("gotcha"),
        }),
        signal,
      });
    },
    () => {
      // Same analytics event as before the redesign.
      track("generate_lead", { event_category: "Contact Form", event_label: "Pharmaceutical Development Inquiry", value: 1 });
    },
  );

  if (status === "sent") {
    return (
      <Sent holder={done}>
        <h2 className="d-h3">Thank you. We have received your message.</h2>
        <p>We will reply to the email address you gave.</p>
      </Sent>
    );
  }

  return (
    <form action="/api/contact" method="post" onSubmit={onSubmit} className="d-form" aria-busy={status === "sending"}>
      <Problems prefix="contact" labels={CONTACT_LABELS} fieldErrors={fieldErrors} message={message} holder={problems} />
      <div className="d-form-pair">
        <TextField id="contact-name" label="Full name" name="name" autoComplete="name" maxLength={80} error={fieldErrors.name} />
        <TextField id="contact-company" label="Company" name="company" optional autoComplete="organization" maxLength={120} error={fieldErrors.company} />
      </div>
      <div className="d-form-pair">
        <TextField
          id="contact-email"
          label="Work email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          hint="We reply to this address."
          error={fieldErrors.email}
        />
        <TextField
          id="contact-phone"
          label="Phone number"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={20}
          optional
          hint="Outside India, start with the country code, for example +971."
          error={fieldErrors.phone}
        />
      </div>
      <div className="d-form-pair">
        <SelectField
          id="contact-projectStage"
          label="Project stage"
          name="projectStage"
          options={CONTACT_PROJECT_STAGES.map((stage) => ({ value: stage, label: stage }))}
          error={fieldErrors.projectStage}
        />
        <SelectField
          id="contact-interest"
          label="Service"
          name="interest"
          optional
          options={CONTACT_SERVICE_INTERESTS.map((service) => ({ value: service, label: service }))}
          error={fieldErrors.interest}
        />
      </div>
      <TextareaField
        id="contact-message"
        label="Message"
        name="message"
        minLength={10}
        maxLength={4000}
        hint="The dosage form, the stage and your target markets are enough to start."
        error={fieldErrors.message}
      />
      <Trap name="gotcha" />
      <FormNote>Please do not include confidential formulation details.</FormNote>
      <div className="d-actions">
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
