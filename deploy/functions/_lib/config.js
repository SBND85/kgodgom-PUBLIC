// Runtime configuration read from Pages / Worker environment variables and secrets.

export const DEFAULT_MODEL = 'claude-opus-5-5';

const EFFORTS = new Set(['low', 'medium', 'high', 'xhigh', 'max']);

export function hasApiKey(env) {
  return apiKeyFrom(env) !== null;
}

/** The secret, trimmed (a pasted key with a trailing newline would break the header). */
export function apiKeyFrom(env) {
  const k = typeof env.ANTHROPIC_API_KEY === 'string' ? env.ANTHROPIC_API_KEY.trim() : '';
  return k || null;
}

const ANTHROPIC_API = 'https://api.anthropic.com';
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Where the key is sent. Always the real API, except that ANTHROPIC_BASE_URL may point at
 * a loopback mock for local tests. The SDK would otherwise read ANTHROPIC_BASE_URL from
 * the environment on its own, so a stray variable could ship the key to another host.
 */
export function apiBaseURL(env) {
  const raw = typeof env.ANTHROPIC_BASE_URL === 'string' ? env.ANTHROPIC_BASE_URL.trim() : '';
  if (!raw) return ANTHROPIC_API;
  try {
    const u = new URL(raw);
    if ((u.protocol === 'http:' || u.protocol === 'https:') && LOOPBACK_HOSTS.has(u.hostname)) {
      return u.origin;
    }
  } catch {
    // fall through
  }
  return ANTHROPIC_API;
}

export function modelFrom(env) {
  const m = typeof env.CLAUDE_MODEL === 'string' ? env.CLAUDE_MODEL.trim() : '';
  return m || DEFAULT_MODEL;
}

export function effortFrom(env) {
  const e = typeof env.CLAUDE_EFFORT === 'string' ? env.CLAUDE_EFFORT.trim().toLowerCase() : '';
  return EFFORTS.has(e) ? e : 'low';
}

/** Server-side refusal fallback is on unless CLAUDE_FALLBACK is "off". */
export function fallbackEnabled(env) {
  const v = typeof env.CLAUDE_FALLBACK === 'string' ? env.CLAUDE_FALLBACK.trim().toLowerCase() : '';
  return v !== 'off' && v !== 'false' && v !== '0';
}

/**
 * Thinking is always on for Claude Opus 5.5 and counts toward max_tokens, so leave
 * room above the short reply the persona asks for. Higher effort thinks longer.
 */
export function maxTokensFor(effort) {
  return effort === 'low' ? 1500 : effort === 'medium' ? 3000 : 6000;
}
