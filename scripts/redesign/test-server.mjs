// A copy of the production build that cannot send real email, for testing the forms (Phase 4).
//
//   node scripts/redesign/test-server.mjs        site on http://localhost:3300, mail sink on http://127.0.0.1:3399
//
// The mail sink stands in for the email service: it accepts what the site would have sent and keeps it in memory.
//   GET    http://127.0.0.1:3399/__mail   the messages received so far, and the address of the site it serves
//   DELETE http://127.0.0.1:3399/__mail   forget them
// The site is started with test settings only: a made-up key, example.com addresses, and the sink as the email service.
// Values set here win over .env.local, so the real key is never used and no message leaves this computer.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createRequire } from "node:module";

const SITE_PORT = 3300;
const SINK_PORT = 3399;
const messages = [];

const sink = createServer((req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (req.url === "/__mail" && req.method === "GET") return send(200, { site: `http://localhost:${SITE_PORT}`, messages });
  if (req.url === "/__mail" && req.method === "DELETE") {
    messages.length = 0;
    return send(200, { ok: true });
  }
  if (req.url === "/emails" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        messages.push({ receivedAt: new Date().toISOString(), ...JSON.parse(body) });
        send(200, { id: `test-${messages.length}` });
      } catch {
        send(400, { name: "validation_error", message: "The test sink could not read the message." });
      }
    });
    return;
  }
  send(404, { name: "not_found", message: "The test sink only accepts POST /emails." });
});
sink.listen(SINK_PORT, "127.0.0.1", () => console.log(`[test-server] mail sink on http://127.0.0.1:${SINK_PORT}`));

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const site = spawn(process.execPath, [next, "start", "-p", String(SITE_PORT)], {
  stdio: "inherit",
  env: {
    ...process.env,
    RESEND_BASE_URL: `http://127.0.0.1:${SINK_PORT}`,
    RESEND_API_KEY: "re_test_local_only",
    RESEND_FROM_EMAIL: "Noralix test <forms@example.com>",
    RESEND_TO_EMAIL: "inbox@example.com",
  },
});

const stop = () => {
  site.kill();
  sink.close();
};
site.on("exit", (code) => {
  sink.close();
  process.exit(code ?? 0);
});
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
