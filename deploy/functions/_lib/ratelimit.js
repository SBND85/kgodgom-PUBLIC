// Best-effort per-IP limit kept in memory of the current isolate (20 per 10 minutes).
// Cloudflare runs many isolates, so this is only the first, cheap layer. chat.js then
// checks the native Rate Limiting binding CHAT_LIMITER (wrangler.toml [[ratelimits]],
// 5 per 60 s per IP, counted per Cloudflare location). Neither is a cost ceiling: keep a
// monthly spend limit in the Claude Console (see README).

const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 20;
const MAX_KEYS = 10_000;

/** @type {Map<string, number[]>} key -> request timestamps (ascending) */
const hits = new Map();

/** Group IPv6 clients by /64 so rotating addresses inside one subnet shares a bucket. */
export function clientKey(ip) {
  if (!ip) return 'unknown';
  if (!ip.includes(':')) return ip;
  // IPv4-mapped/-embedded IPv6 (e.g. ::ffff:203.0.113.7): key on the IPv4 part, or every
  // such client would land in one shared "0:0:0:0::/64" bucket.
  const v4 = /(\d{1,3}(?:\.\d{1,3}){3})$/.exec(ip);
  if (v4) return v4[1];
  const [head, tail] = ip.toLowerCase().split('::');
  const h = head ? head.split(':') : [];
  let groups = h;
  if (tail !== undefined) {
    const t = tail ? tail.split(':') : [];
    const fill = Math.max(0, 8 - h.length - t.length);
    groups = [...h, ...Array(fill).fill('0'), ...t];
  }
  return `${groups.slice(0, 4).join(':')}::/64`;
}

/**
 * Records one request for `key` if allowed.
 * @returns {{ok: true} | {ok: false, retryAfter: number}}
 */
export function takeToken(key, now = Date.now()) {
  const cutoff = now - WINDOW_MS;
  const stamps = hits.get(key) ?? [];
  while (stamps.length && stamps[0] <= cutoff) stamps.shift();

  if (stamps.length >= LIMIT) {
    hits.set(key, stamps);
    const retryAfter = Math.max(1, Math.ceil((stamps[0] + WINDOW_MS - now) / 1000));
    return { ok: false, retryAfter };
  }

  stamps.push(now);
  hits.set(key, stamps);
  if (hits.size > MAX_KEYS) prune(cutoff);
  return { ok: true };
}

function prune(cutoff) {
  for (const [k, stamps] of hits) {
    if (!stamps.length || stamps[stamps.length - 1] <= cutoff) hits.delete(k);
  }
  // Still too many live keys: drop the oldest-inserted ones.
  let excess = hits.size - MAX_KEYS;
  for (const k of hits.keys()) {
    if (excess-- <= 0) break;
    hits.delete(k);
  }
}
