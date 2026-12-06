// GET /api/youtube — latest public shorts of the K-GodGom YouTube channel, read from the
// public channel RSS feed and cached at the edge so the homepage updates by itself.
//
// 200 { channel, channelId, total, videos: [{ id, title, published, short, ep }] }
//   videos  newest first, shorts only (long-form uploads are left out), at most 15
//   total   number of public shorts ever seen, or videos.length when the registry is off
//   ep      1-based episode number in oldest-first order, or null when unknown
//
// The feed only lists the latest 15 uploads, so `total` and `ep` come from a registry in
// KV (binding YT_REGISTRY): on every refresh (at most once per TTL per edge location) the
// shorts in the feed are merged in and the list is kept oldest-first by published date.
// It fills itself; nothing is seeded by hand. Without the binding the endpoint still works.
//
// If the feed fails, the last good answer (kept for 7 days) is served with X-Feed-Stale: 1.
import { json, log } from '../_lib/http.js';

const CHANNEL_ID = 'UC9X6EcLGQ9bB5MnH3yLayxQ';
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const CACHE_KEY = 'https://cache.invalid/youtube-feed-v2';
const STALE_KEY = CACHE_KEY + '-stale';
const TTL = 900; // seconds, normal refresh interval
const RETRY_TTL = 60; // seconds, after a failure or a degraded answer
const STALE_TTL = 604800; // seconds, how long the last good answer is kept
const FETCH_TIMEOUT_MS = 10_000;
const MAX_VIDEOS = 15;
const REGISTRY_KEY = 'shorts-v1';
const SHORTS_URL = 'https://www.youtube.com/@kgodgom/shorts';
const ID_RE = /^[\w-]{11}$/;

const RESPONSE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
};

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" };
function decode(s) {
  return s.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, k) => ENTITIES[k]);
}

/** All entries of the feed (newest first, as YouTube lists them), long-form included. */
function parseFeed(xml) {
  const out = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1];
    const pick = (re) => (e.match(re) || [])[1] || '';
    const id = pick(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    if (!ID_RE.test(id)) continue;
    out.push({
      id,
      title: decode(pick(/<title>([^<]*)<\/title>/)).replace(/\s*#shorts\b/gi, '').trim(),
      published: pick(/<published>([^<]+)<\/published>/),
      short: /\/shorts\//.test(pick(/<link rel="alternate" href="([^"]+)"/)),
    });
  }
  return out;
}

const time = (e) => {
  const t = Date.parse(e.published);
  return Number.isFinite(t) ? t : Number.MAX_SAFE_INTEGER;
};

/** Registry entries as stored in KV: [{ id, published }], oldest first. */
function cleanRegistry(raw) {
  const list = raw && Array.isArray(raw.shorts) ? raw.shorts : [];
  const seen = new Set();
  const out = [];
  for (const e of list) {
    if (!e || typeof e.id !== 'string' || !ID_RE.test(e.id) || seen.has(e.id)) continue;
    seen.add(e.id);
    out.push({ id: e.id, published: typeof e.published === 'string' ? e.published : '' });
  }
  return out;
}

/** Adds shorts not seen before and keeps the list oldest-first by published date. */
function mergeRegistry(list, shorts) {
  const seen = new Set(list.map((e) => e.id));
  const added = [];
  // The feed is newest-first; add oldest-first so equal timestamps keep upload order.
  for (const v of [...shorts].reverse()) {
    if (seen.has(v.id)) continue;
    seen.add(v.id);
    added.push({ id: v.id, published: v.published });
  }
  if (!added.length) return { list, changed: false };
  const merged = list.concat(added);
  merged.sort((a, b) => time(a) - time(b)); // stable: ties keep their existing order
  return { list: merged, changed: true };
}

/**
 * Merges the feed's shorts into the KV registry.
 * @returns {Promise<{state: 'off'} | {state: 'error'} | {state: 'ok', list: object[]}>}
 */
async function syncRegistry(kv, shorts) {
  if (!kv || typeof kv.get !== 'function') return { state: 'off' };
  let list;
  try {
    list = cleanRegistry(await kv.get(REGISTRY_KEY, 'json'));
  } catch (err) {
    log('youtube_registry_error', { op: 'read', name: typeof err?.name === 'string' ? err.name : null });
    return { state: 'error' };
  }
  const merged = mergeRegistry(list, shorts);
  if (merged.changed) {
    try {
      await kv.put(REGISTRY_KEY, JSON.stringify({ v: 1, shorts: merged.list }));
      log('youtube_registry_grew', { total: merged.list.length });
    } catch (err) {
      // Still answer from the merged list; the next refresh merges again.
      log('youtube_registry_error', { op: 'write', name: typeof err?.name === 'string' ? err.name : null });
    }
  }
  return { state: 'ok', list: merged.list };
}

function jsonResponse(body, maxAge, extra = {}) {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status: 200,
    headers: { ...RESPONSE_HEADERS, 'Cache-Control': `public, max-age=${maxAge}`, ...extra },
  });
}

/** Feed failed: serve the last good answer (short max-age) or a 502 if there is none. */
async function serveStale(cache, key, context, fields) {
  log('youtube_feed_error', fields);
  let stale = null;
  try {
    stale = cache ? await cache.match(new Request(STALE_KEY)) : null;
  } catch {
    stale = null;
  }
  if (!stale) return json(502, { error: 'upstream_error' });
  const res = jsonResponse(await stale.text(), RETRY_TTL, { 'X-Feed-Stale': '1' });
  // Also park it under the primary key briefly, so an outage is retried at most once a
  // minute per location instead of on every page view.
  context.waitUntil(cache.put(key, res.clone()).catch(() => {}));
  return res;
}


/** Fallback when the RSS feed is unavailable: read the public Shorts tab of the channel.
 *  Newest first; no publish dates are exposed there, so no registry sync and ep = null. */
async function scrapeShorts() {
  try {
    const r = await fetch(SHORTS_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; K-GodGom)', 'Accept-Language': 'en', Cookie: 'CONSENT=YES+1' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!r.ok) return [];
    const html = await r.text();
    const out = [];
    const seen = new Set();
    for (const m of html.matchAll(/"entityId":"shorts-shelf-item-([\w-]{11})","accessibilityText":"((?:[^"\\]|\\.)*)"/g)) {
      if (seen.has(m[1])) continue;
      seen.add(m[1]);
      let t = m[2];
      try { t = JSON.parse('"' + t + '"'); } catch { /* keep raw */ }
      t = t.replace(/,\s*[^,]*\bviews?\s*-\s*play Short\s*$/i, '').replace(/,\s*No views - play Short\s*$/i, '').replace(/\s*#shorts\b/gi, '').trim();
      out.push({ id: m[1], title: t, published: '', short: true, ep: null });
    }
    return out;
  } catch {
    return [];
  }
}


export async function onRequestGet(context) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(CACHE_KEY);
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return hit;
  }

  let xml = '';
  let feedFail = null;
  try {
    const r = await fetch(FEED_URL, {
      headers: { 'User-Agent': 'K-GodGom' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (r.ok) xml = await r.text();
    else feedFail = { status: r.status };
  } catch {
    feedFail = { status: 0 };
  }
  // A 200 that is not an Atom feed (consent or error page) counts as a failure.
  if (!feedFail && !/<feed\b/.test(xml)) feedFail = { status: 200, feed: false };
  if (feedFail) {
    log('youtube_feed_error', feedFail);
    const scraped = await scrapeShorts();
    if (!scraped.length) return serveStale(cache, key, context, { ...feedFail, scrape: false });
    const body = JSON.stringify({ channel: '@kgodgom', channelId: CHANNEL_ID, total: scraped.length, videos: scraped.slice(0, MAX_VIDEOS) });
    const res = jsonResponse(body, TTL, { 'X-Feed-Source': 'shorts-page' });
    if (cache) {
      context.waitUntil(cache.put(key, res.clone()).catch(() => {}));
      context.waitUntil(cache.put(new Request(STALE_KEY), jsonResponse(body, STALE_TTL)).catch(() => {}));
    }
    return res;
  }

  const shorts = parseFeed(xml).filter((v) => v.short).slice(0, MAX_VIDEOS);
  const reg = await syncRegistry(context.env?.YT_REGISTRY, shorts);
  const epById = reg.state === 'ok' ? new Map(reg.list.map((e, i) => [e.id, i + 1])) : null;
  const videos = shorts.map((v) => ({ ...v, ep: epById?.get(v.id) ?? null }));
  const body = JSON.stringify({
    channel: '@kgodgom',
    channelId: CHANNEL_ID,
    total: reg.state === 'ok' ? Math.max(reg.list.length, videos.length) : videos.length,
    videos,
  });

  // A registry outage gives ep = null; cache that only briefly so numbers come back soon.
  const degraded = reg.state === 'error';
  const res = jsonResponse(body, degraded ? RETRY_TTL : TTL);
  if (cache) {
    context.waitUntil(cache.put(key, res.clone()).catch(() => {}));
    if (videos.length && !degraded) {
      context.waitUntil(
        cache.put(new Request(STALE_KEY), jsonResponse(body, STALE_TTL)).catch(() => {}),
      );
    }
  }
  return res;
}
