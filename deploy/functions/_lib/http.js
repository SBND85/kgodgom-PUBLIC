// Small response helpers shared by the API routes.
// This folder has no onRequest* exports, so Pages does not turn it into routes.

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export function json(status, body, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders },
  });
}

// no-transform: Cloudflare does not compress responses that carry it, so the edge never
// holds SSE frames back to fill a compression window.
export const SSE_HEADERS = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-store, no-transform',
  'X-Content-Type-Options': 'nosniff',
};

const encoder = new TextEncoder();

/** One SSE frame: a single `data:` line holding one JSON object. */
export function sseFrame(obj) {
  return encoder.encode(`data: ${JSON.stringify(obj)}\n\n`);
}

/** Structured, content-free log line (status codes, usage, request ids only). */
export function log(evt, fields = {}) {
  console.log(JSON.stringify({ evt, ...fields }));
}
