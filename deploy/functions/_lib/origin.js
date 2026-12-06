// Origin guard for POST APIs.
// A missing Origin header passes (non-browser clients).
// A present Origin must be local development, or the same host and scheme
// that received the request. No production hostname is hard-coded.

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

export function isAllowedOrigin(originHeader, requestUrl) {
  if (originHeader === null) return true;

  let u;
  try {
    u = new URL(originHeader);
  } catch {
    return false;
  }
  if (u.origin !== originHeader) return false;
  if (u.protocol === 'http:' && LOCAL_HOSTS.has(u.hostname)) return true;

  if (!requestUrl) return false;
  let req;
  try {
    req = new URL(requestUrl);
  } catch {
    return false;
  }
  return u.hostname === req.hostname && u.protocol === req.protocol;
}
