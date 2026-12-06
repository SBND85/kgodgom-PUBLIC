// POST /api/chat - "Ask GodGom". Proxies a short chat to the Claude API and streams
// the answer back as SSE: {"type":"delta"} ... then exactly one {"type":"done"} or
// {"type":"error"}. See README.md for the full contract.
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT } from '../_lib/persona.js';
import { json, log, sseFrame, SSE_HEADERS } from '../_lib/http.js';
import {
  apiBaseURL,
  apiKeyFrom,
  effortFrom,
  fallbackEnabled,
  hasApiKey,
  maxTokensFor,
  modelFrom,
} from '../_lib/config.js';
import { isAllowedOrigin } from '../_lib/origin.js';
import { clientKey, takeToken } from '../_lib/ratelimit.js';
import { readBodyLimited, validateChatBody } from '../_lib/validate.js';

// Built once per isolate. Byte-identical on every request (no dates, ids, or
// per-request values), so persona + knowledge pack are read from the prompt cache.
const SYSTEM_BLOCKS = [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }];

// Server-side refusal fallback, "default" scalar form. This exact beta header goes with
// `fallbacks: "default"` (the array form uses -2026-06-01; mixing them is a 400). It works
// with streaming and prompt caching; it is only rejected on the Batches API, which we do
// not use. Set CLAUDE_FALLBACK=off to drop it if a configured model ever rejects it.
const FALLBACK_BETA = 'server-side-fallback-2026-07-01';

const CONNECT_TIMEOUT_MS = 45_000; // SDK timeout: covers the fetch until response headers
const STREAM_DEADLINE_MS = 90_000; // whole answer, enforced here (SDK timeout stops at headers)
const MAX_RETRIES = 1; // SDK retries 429/5xx/connection errors with backoff
const COLO_LIMIT_RETRY_S = 60; // CHAT_LIMITER period (wrangler.toml [[ratelimits]])

class TruncatedStreamError extends Error {
  constructor() {
    super('upstream stream ended without a stop_reason');
    this.name = 'TruncatedStreamError';
  }
}

const SAFE_MESSAGES = {
  upstream_error: 'GodGom lost the thread. Please try again.',
  overloaded: 'GodGom is very busy right now. Please try again in a moment.',
  timeout: 'GodGom took too long to answer. Please try again.',
};

export async function onRequest({ request, env }) {
  try {
    return await handleChat(request, env);
  } catch (err) {
    // Anything unexpected: a fixed JSON body, and only the error class name in the log
    // (no message, stack, or request content).
    log('chat_internal_error', { name: typeof err?.name === 'string' ? err.name : null });
    return json(500, { error: 'internal_error' });
  }
}

async function handleChat(request, env) {
  if (request.method !== 'POST') {
    return json(405, { error: 'method_not_allowed' }, { Allow: 'POST' });
  }

  if (!isAllowedOrigin(request.headers.get('Origin'), request.url)) {
    return json(403, { error: 'forbidden' });
  }

  const read = await readBodyLimited(request);
  if (read.tooLarge) return json(413, { error: 'too_large' });
  if (read.invalid) return badRequest('Body must be UTF-8 encoded JSON.');

  let body;
  try {
    body = JSON.parse(read.text);
  } catch {
    return badRequest('Body must be valid JSON.');
  }
  const input = validateChatBody(body);
  if (!input.ok) return badRequest(input.message);

  if (!hasApiKey(env)) return json(503, { error: 'not_configured' });

  // Two layers, both after validation so malformed requests use no quota: the cheap
  // in-memory limiter (per isolate), then the native Rate Limiting binding (per colo).
  const key = clientKey(request.headers.get('CF-Connecting-IP'));
  const limit = takeToken(key);
  if (!limit.ok) return rateLimited(limit.retryAfter);
  if (!(await coloLimitOk(env, key))) return rateLimited(COLO_LIMIT_RETRY_S);

  return streamAnswer(env, input.messages, input.lang);
}

/** CHAT_LIMITER binding check. Missing binding or a limiter outage fails open. */
async function coloLimitOk(env, key) {
  const limiter = env.CHAT_LIMITER;
  if (!limiter || typeof limiter.limit !== 'function') return true;
  try {
    const { success } = await limiter.limit({ key: `chat:${key}` });
    return success !== false;
  } catch (err) {
    log('chat_limiter_error', { name: typeof err?.name === 'string' ? err.name : null });
    return true;
  }
}

function rateLimited(retryAfter) {
  return json(
    429,
    { error: 'rate_limited', retry_after: retryAfter },
    { 'Retry-After': String(retryAfter) },
  );
}

function badRequest(message) {
  return json(400, { error: 'bad_request', message });
}

function buildParams(env, messages, lang) {
  const effort = effortFrom(env);
  const last = messages.length - 1;
  const apiMessages = messages.map((m, i) =>
    i === last && lang
      ? {
          role: 'user',
          content: [
            { type: 'text', text: m.content },
            { type: 'text', text: `(Interface language hint: ${lang})` },
          ],
        }
      : { role: m.role, content: m.content },
  );

  // Claude Opus 5.5: thinking is always on (adaptive), so `thinking` is omitted -
  // {type:"disabled"} and budget_tokens are 400s. Depth is set with output_config.effort.
  // No assistant prefill (validation guarantees the last turn is the user's), no tools,
  // no tool_choice, no sampling parameters.
  const params = {
    model: modelFrom(env),
    max_tokens: maxTokensFor(effort),
    system: SYSTEM_BLOCKS,
    output_config: { effort },
    messages: apiMessages,
  };
  if (fallbackEnabled(env)) {
    params.betas = [FALLBACK_BETA];
    params.fallbacks = 'default';
  }
  return params;
}

async function streamAnswer(env, messages, lang) {
  // Every option that the SDK would otherwise pick up from process.env (populated from
  // Worker vars under nodejs_compat) is pinned here: the key goes only to the real API
  // (or a loopback mock in local tests), no bearer token is added, and the SDK's own
  // logger stays silent so request bodies never reach the logs.
  const client = new Anthropic({
    apiKey: apiKeyFrom(env),
    authToken: null,
    baseURL: apiBaseURL(env),
    logLevel: 'off',
    maxRetries: MAX_RETRIES,
    timeout: CONNECT_TIMEOUT_MS,
  });
  const stream = client.beta.messages.stream(buildParams(env, messages, lang));
  const events = stream[Symbol.asyncIterator]();

  let timedOut = false;
  const deadline = setTimeout(() => {
    timedOut = true;
    stream.abort();
  }, STREAM_DEADLINE_MS);

  // Wait for the first event (message_start) before committing to a 200, so failures
  // that happen before any output still get a plain JSON error status.
  let pending;
  try {
    pending = await events.next();
  } catch (err) {
    clearTimeout(deadline);
    const kind = classify(err, timedOut);
    logUpstreamError('before_stream', kind, err, stream);
    if (kind === 'rate_limit') {
      const retryAfter = retryAfterSeconds(err.headers);
      return json(
        429,
        { error: 'rate_limited', retry_after: retryAfter },
        { 'Retry-After': String(retryAfter) },
      );
    }
    return json(502, { error: 'upstream_error' });
  }

  let finished = false;
  let clientGone = false;
  const finish = () => {
    finished = true;
    clearTimeout(deadline);
  };

  const body = new ReadableStream({
    async pull(controller) {
      if (finished) return;
      try {
        for (;;) {
          const step = pending ?? (await events.next());
          pending = null;

          if (step.done) {
            const final = await stream.finalMessage();
            if (!final.stop_reason) {
              // The upstream stream closed without message_delta/message_stop: the
              // answer is cut off. Report it as an error rather than a clean "done".
              throw new TruncatedStreamError();
            }
            finish();
            logDone(stream, final);
            // end_turn | max_tokens | refusal | ... - forwarded as-is. On "refusal" the
            // partial text already sent should be treated as withdrawn by the client.
            controller.enqueue(sseFrame({ type: 'done', stop_reason: final.stop_reason }));
            controller.close();
            return;
          }

          const ev = step.value;
          // Only visible answer text is forwarded. Thinking blocks (empty under the
          // default display) and `fallback` marker blocks are skipped; after a mid-stream
          // fallback the next model continues the same text, so deltas simply keep coming.
          if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta' && ev.delta.text) {
            controller.enqueue(sseFrame({ type: 'delta', text: ev.delta.text }));
            return;
          }
        }
      } catch (err) {
        finish();
        if (clientGone) return;
        const kind = classify(err, timedOut);
        logUpstreamError('mid_stream', kind, err, stream);
        const code =
          kind === 'timeout' ? 'timeout' : kind === 'overloaded' ? 'overloaded' : 'upstream_error';
        controller.enqueue(sseFrame({ type: 'error', code, message: SAFE_MESSAGES[code] }));
        controller.close();
      }
    },
    cancel() {
      // Browser went away: stop generating (and paying for) tokens.
      clientGone = true;
      if (!finished) {
        finish();
        stream.abort();
        log('chat_client_closed', { request_id: stream.request_id ?? null });
      }
    },
  });

  return new Response(body, { status: 200, headers: SSE_HEADERS });
}

/** Maps SDK typed errors to a coarse kind. Most specific classes first. */
function classify(err, timedOut) {
  if (timedOut) return 'timeout';
  if (err instanceof TruncatedStreamError) return 'truncated';
  if (err instanceof Anthropic.RateLimitError) return 'rate_limit';
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    return 'auth';
  }
  if (
    err instanceof Anthropic.BadRequestError ||
    err instanceof Anthropic.NotFoundError ||
    err instanceof Anthropic.UnprocessableEntityError
  ) {
    return 'bad_request';
  }
  // APIConnectionTimeoutError subclasses APIConnectionError, so check it first.
  if (err instanceof Anthropic.APIConnectionTimeoutError) return 'timeout';
  if (err instanceof Anthropic.APIConnectionError) return 'connection';
  if (err instanceof Anthropic.APIUserAbortError) return 'aborted';
  // Overload arrives as a 529 before streaming, or as an SSE `error` event mid-stream
  // (status undefined, type "overloaded_error").
  if (err instanceof Anthropic.APIError && (err.type === 'overloaded_error' || err.status === 529)) {
    return 'overloaded';
  }
  if (err instanceof Anthropic.APIError) return 'api_error';
  return 'internal';
}

function retryAfterSeconds(headers) {
  const raw = headers && typeof headers.get === 'function' ? headers.get('retry-after') : null;
  const n = raw ? Number.parseInt(raw, 10) : Number.NaN;
  return Number.isFinite(n) && n > 0 ? Math.min(n, 600) : 30;
}

// Logs carry status codes, error kinds, token usage, and request ids only - never
// message content, error bodies, client IPs, or the key.
function logUpstreamError(phase, kind, err, stream) {
  log('chat_upstream_error', {
    phase,
    kind,
    status: typeof err?.status === 'number' ? err.status : null,
    type: typeof err?.type === 'string' ? err.type : null,
    request_id: err?.requestID ?? stream.request_id ?? null,
  });
}

function logDone(stream, final) {
  const u = final.usage ?? {};
  const iterations = Array.isArray(u.iterations) ? u.iterations : [];
  log('chat_done', {
    request_id: stream.request_id ?? null,
    stop_reason: final.stop_reason ?? null,
    fallback: iterations.some((it) => it?.type === 'fallback_message'),
    input_tokens: u.input_tokens ?? null,
    output_tokens: u.output_tokens ?? null,
    cache_read_input_tokens: u.cache_read_input_tokens ?? null,
    cache_creation_input_tokens: u.cache_creation_input_tokens ?? null,
  });
}
