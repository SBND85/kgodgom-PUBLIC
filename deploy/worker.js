// Cloudflare Worker: character site plus the Ask GodGom API.
// Every request hits this module first (run_worker_first), then non-API paths
// are served from Workers static assets. No production hostname is configured.
import * as chat from "./functions/api/chat.js";
import * as health from "./functions/api/health.js";
import * as youtube from "./functions/api/youtube.js";
import * as lens from "./functions/api/lens.js";
import * as medicine from "./functions/api/medicine.js";
import * as phrasecard from "./functions/api/phrasecard.js";
import { json } from "./functions/_lib/http.js";

const ROUTES = {
  "/api/chat": chat,
  "/api/health": health,
  "/api/youtube": youtube,
  "/api/lens": lens,
  "/api/medicine": medicine,
  "/api/phrasecard": phrasecard,
};

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const HSTS = "max-age=86400";
// PNG, JPEG, WebP, and ICO files are stored as base64 text so the public
// git tree can be uploaded as text. Decode them before they reach the browser.
const BINARY_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

function extension(pathname) {
  const i = pathname.lastIndexOf(".");
  return i >= 0 ? pathname.slice(i).toLowerCase() : "";
}

function looksLikeImage(bytes) {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true;
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) return true;
  if (bytes.length >= 4 && bytes[0] === 0 && bytes[1] === 0 && bytes[2] === 1 && bytes[3] === 0) return true;
  return false;
}

function decodeBase64(bytes) {
  const text = new TextDecoder().decode(bytes).replace(/\s+/g, "");
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function serveAsset(request, env) {
  const url = new URL(request.url);
  const type = BINARY_TYPES[extension(url.pathname)];
  const res = await env.ASSETS.fetch(request);
  if (!type || !res.ok) return res;
  const stored = new Uint8Array(await res.arrayBuffer());
  const bytes = looksLikeImage(stored) ? stored : decodeBase64(stored);
  const headers = new Headers(res.headers);
  headers.set("content-type", type);
  headers.set("content-length", String(bytes.byteLength));
  return new Response(bytes, { status: res.status, headers });
}

function toHttps(request, url) {
  url.protocol = "https:";
  url.port = "";
  const safe = request.method === "GET" || request.method === "HEAD";
  return Response.redirect(url.toString(), safe ? 301 : 308);
}

function route(request, env, ctx, url) {
  const mod = ROUTES[url.pathname.replace(/\/+$/, "")];
  if (mod) {
    const m = request.method.toUpperCase();
    const handler = mod["onRequest" + m.charAt(0) + m.slice(1).toLowerCase()] || mod.onRequest;
    if (!handler) return json(405, { error: "method_not_allowed" });
    return handler({
      request,
      env,
      params: {},
      data: {},
      waitUntil: ctx.waitUntil.bind(ctx),
      passThroughOnException: () => {},
      next: () => env.ASSETS.fetch(request),
    });
  }
  if (url.pathname.startsWith("/api/")) return json(404, { error: "not_found" });
  return serveAsset(request, env);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const host = url.hostname;
    if (!LOCAL_HOSTS.has(host) && url.protocol === "http:") {
      return toHttps(request, url);
    }
    const res = await route(request, env, ctx, url);
    if (url.protocol === "https:" && !LOCAL_HOSTS.has(host)) {
      const r = new Response(res.body, res);
      r.headers.set("Strict-Transport-Security", HSTS);
      return r;
    }
    return res;
  },
};
