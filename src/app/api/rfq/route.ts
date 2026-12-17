import { NextResponse } from "next/server";

import { problemPage, tooManyMessage } from "@/lib/form-pages";
import { validateRfqSubmission } from "@/lib/inquiries";
import { takeSubmissionSlot } from "@/lib/rate-limit";
import { parseFormBody, readLimitedBody } from "@/lib/request-body";
import { sendRfqNotification } from "@/lib/resend";

const MAX_BODY_BYTES = 20_000;

/*
 * The quote form. With JavaScript the page sends the form with "Accept: application/json" and reads
 * { ok, error, errors }. Without JavaScript the browser posts the form itself and expects a page:
 * success goes to /rfq/sent, a problem gets a short page that sends the visitor back to the form
 * (the browser keeps what they typed).
 */

export async function POST(req: Request) {
  const wantsJson = (req.headers.get("accept") ?? "").includes("application/json");
  const fail = (message: string, status: number, errors?: Record<string, string>, headers?: Record<string, string>) =>
    wantsJson
      ? NextResponse.json({ ok: false, error: message, ...(errors ? { errors } : {}) }, { status, headers })
      : problemPage({ what: "request", back: "/rfq", message, problems: Object.values(errors ?? {}), status, headers });
  const succeed = () => (wantsJson ? NextResponse.json({ ok: true }) : NextResponse.redirect(new URL("/rfq/sent", req.url), 303));

  try {
    // Keep the header as received: lower-casing it breaks the multipart boundary.
    const contentType = req.headers.get("content-type") ?? "";
    const mediaType = contentType.toLowerCase();
    if (!mediaType.includes("multipart/form-data") && !mediaType.includes("application/x-www-form-urlencoded")) {
      return fail("Invalid request format.", 400);
    }
    const bytes = await readLimitedBody(req, MAX_BODY_BYTES);
    if (!bytes) return fail("Request is too large.", 413);

    const input = await parseFormBody(bytes, contentType);
    if (!input) return fail("Invalid request format.", 400);
    // The hidden field that people leave empty. A filled one is spam: answer as if it worked, send nothing.
    if (typeof input._gotcha === "string" && input._gotcha.trim()) return succeed();

    const limit = takeSubmissionSlot(req, "rfq");
    if (!limit.allowed) {
      return fail(tooManyMessage(limit.retryAfterSeconds), 429, undefined, { "Retry-After": String(limit.retryAfterSeconds) });
    }

    const validated = validateRfqSubmission(input);
    if (!validated.ok) return fail("Please correct the highlighted fields.", 400, validated.errors);

    await sendRfqNotification(validated.data, new Date());
    return succeed();
  } catch (error) {
    console.error("[rfq] notification submission failed", error instanceof Error ? error.message : "unknown error");
    return fail("Something went wrong while sending your request. Please try again.", 500);
  }
}
