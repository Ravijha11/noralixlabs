import { NextResponse } from "next/server";

import { problemPage, tooManyMessage } from "@/lib/form-pages";
import { validateContactSubmission } from "@/lib/inquiries";
import { takeSubmissionSlot } from "@/lib/rate-limit";
import { parseFormBody, readLimitedBody } from "@/lib/request-body";
import { sendContactNotification } from "@/lib/resend";

const MAX_BODY_BYTES = 20_000;

/*
 * The contact form. With JavaScript the page sends JSON and reads { ok, error, errors }.
 * Without JavaScript the browser posts the form itself and expects a page: success goes to /contact/sent,
 * a problem gets a short page that sends the visitor back to the form (the browser keeps what they typed).
 */
export async function POST(req: Request) {
  // Keep the header as received: lower-casing it breaks a multipart boundary.
  const contentType = req.headers.get("content-type") ?? "";
  const mediaType = contentType.toLowerCase();
  const isJson = mediaType.includes("application/json");
  const isForm = mediaType.includes("multipart/form-data") || mediaType.includes("application/x-www-form-urlencoded");
  const fail = (message: string, status: number, errors?: Record<string, string>, headers?: Record<string, string>) =>
    isForm
      ? problemPage({ what: "message", back: "/contact", message, problems: Object.values(errors ?? {}), status, headers })
      : NextResponse.json({ ok: false, error: message, ...(errors ? { errors } : {}) }, { status, headers });
  const succeed = () => (isForm ? NextResponse.redirect(new URL("/contact/sent", req.url), 303) : NextResponse.json({ ok: true }));

  try {
    if (!isJson && !isForm) return fail("Invalid request format.", 400);
    const bytes = await readLimitedBody(req, MAX_BODY_BYTES);
    if (!bytes) return fail("Request is too large.", 413);

    const body = isForm
      ? await parseFormBody(bytes, contentType)
      : (() => {
          try {
            return JSON.parse(new TextDecoder().decode(bytes));
          } catch {
            return null;
          }
        })();
    if (!body || typeof body !== "object" || Array.isArray(body)) return fail("Invalid request format.", 400);
    const input = body as Record<string, unknown>;
    // The hidden field that people leave empty. A filled one is spam: answer as if it worked, send nothing.
    if (typeof input.gotcha === "string" && input.gotcha.trim()) return succeed();

    const limit = takeSubmissionSlot(req, "contact");
    if (!limit.allowed) return fail(tooManyMessage(limit.retryAfterSeconds), 429, undefined, { "Retry-After": String(limit.retryAfterSeconds) });

    const validated = validateContactSubmission(input);
    if (!validated.ok) return fail("Please correct the highlighted fields.", 400, validated.errors);

    await sendContactNotification(validated.data, new Date());
    return succeed();
  } catch (error) {
    console.error("[contact] notification submission failed", error instanceof Error ? error.message : "unknown error");
    return fail("Something went wrong while sending your message. Please try again.", 500);
  }
}
