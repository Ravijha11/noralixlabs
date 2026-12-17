export async function readLimitedBody(req: Request, maximumBytes: number) {
  if (!req.body) return new Uint8Array();
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maximumBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

/**
 * Parses a form body (multipart or url-encoded). The content-type header must be
 * passed exactly as received: a multipart boundary is case-sensitive, and
 * browsers send mixed-case boundaries ("----WebKitFormBoundary…").
 *
 * A field sent once is a string. A field sent several times (checkboxes) is a list of strings.
 * Uploaded files are ignored: no form on the site accepts them.
 */
export async function parseFormBody(bytes: Uint8Array, contentType: string) {
  const formData = await new Response(bytes as BodyInit, { headers: { "content-type": contentType } })
    .formData()
    .catch(() => null);
  if (!formData) return null;

  const fields: Record<string, string | string[]> = {};
  for (const [key, entry] of formData.entries()) {
    if (typeof entry !== "string" || key === "__proto__") continue;
    const current = fields[key];
    if (current === undefined) fields[key] = entry;
    else if (Array.isArray(current)) current.push(entry);
    else fields[key] = [current, entry];
  }
  return fields;
}
