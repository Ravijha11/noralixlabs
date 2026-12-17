import { NextResponse } from "next/server";

/*
 * Answers for a form that the browser posted itself, without JavaScript: it expects a page, not JSON.
 * Success is a redirect to a "sent" page. A problem gets a short page that sends the visitor back to the form;
 * the browser keeps what they typed.
 */

function escapeHtml(text: string) {
  return text.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] ?? character);
}

export function problemPage(options: { what: "request" | "message"; back: "/rfq" | "/contact"; message: string; problems: string[]; status: number; headers?: Record<string, string> }) {
  const { what, back, message, problems, status, headers } = options;
  const list = problems.length ? `<ul>${problems.map((problem) => `<li>${escapeHtml(problem)}</li>`).join("")}</ul>` : "";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>The ${what} was not sent | Noralix Labs</title>
<style>body{margin:0;padding:32px 20px;font:17px/1.5 system-ui,sans-serif;color:#00205b;background:#eef5fb}main{max-width:560px;margin:0 auto;padding:28px;border-radius:20px;background:#fff}h1{margin:0 0 12px;font-size:28px;line-height:1.15}a{color:#00205b;font-weight:600}</style></head>
<body><main><h1>The ${what} was not sent</h1><p>${escapeHtml(message)}</p>${list}
<p><a href="${back}" onclick="history.back();return false">Go back to the form</a>. Your answers are still there.</p></main></body></html>`;
  return new NextResponse(html, { status, headers: { "content-type": "text/html; charset=utf-8", ...headers } });
}

/** "Too many" message with the real waiting time, rounded up to whole minutes. */
export function tooManyMessage(retryAfterSeconds: number) {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return `Too many submissions from this connection. Please try again in about ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}
