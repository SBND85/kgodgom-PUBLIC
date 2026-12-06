// GET /api/health -> {"ok":true,"ai":<key configured>,"model":<model id or null>}
import { json } from '../_lib/http.js';
import { hasApiKey, modelFrom } from '../_lib/config.js';

export function onRequest({ request, env }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return json(405, { error: 'method_not_allowed' }, { Allow: 'GET, HEAD' });
  }
  const ai = hasApiKey(env);
  return json(200, { ok: true, ai, model: ai ? modelFrom(env) : null });
}
