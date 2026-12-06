// Request body reading and validation for POST /api/chat.

export const MAX_BODY_BYTES = 32 * 1024;
const MAX_MESSAGES = 12;
const MAX_CONTENT_CHARS = 1000;
const MAX_TOTAL_CHARS = 8000;
// BCP-47-shaped tag, e.g. "en", "ko-KR", "zh-Hant-TW". Only used as a soft hint.
const LANG_TAG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{1,8}){0,4}$/;

/**
 * Reads the request body as UTF-8 text without buffering more than `limit` bytes.
 * @returns {Promise<{tooLarge: true} | {text: string} | {invalid: true}>}
 */
export async function readBodyLimited(request, limit = MAX_BODY_BYTES) {
  const declared = request.headers.get('content-length');
  if (declared !== null && Number(declared) > limit) return { tooLarge: true };
  if (!request.body) return { text: '' };

  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      try {
        await reader.cancel();
      } catch {
        // ignore
      }
      return { tooLarge: true };
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.byteLength;
  }
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
  } catch {
    return { invalid: true };
  }
}

/**
 * Validates the parsed JSON body against the API contract.
 * @returns {{ok: true, messages: {role: 'user'|'assistant', content: string}[], lang: string|null}
 *         | {ok: false, message: string}}
 */
export function validateChatBody(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return fail('Body must be a JSON object.');
  }
  const { messages } = body;
  if (!Array.isArray(messages)) return fail('"messages" must be an array.');
  if (messages.length < 1 || messages.length > MAX_MESSAGES) {
    return fail(`"messages" must contain 1 to ${MAX_MESSAGES} items.`);
  }

  const clean = [];
  let total = 0;
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (m === null || typeof m !== 'object' || Array.isArray(m)) {
      return fail(`messages[${i}] must be an object.`);
    }
    if (m.role !== 'user' && m.role !== 'assistant') {
      return fail(`messages[${i}].role must be "user" or "assistant".`);
    }
    const expected = i % 2 === 0 ? 'user' : 'assistant';
    if (m.role !== expected) {
      return fail('Messages must start with "user" and alternate user/assistant.');
    }
    if (typeof m.content !== 'string') return fail(`messages[${i}].content must be a string.`);
    // Lone surrogates are valid in JSON but not in the text sent upstream; replace them.
    let content = wellFormed(m.content).trim();
    // Lengths count Unicode code points, so an emoji or a rare CJK character is one
    // character, not two UTF-16 units.
    let chars = codePoints(content);
    // Assistant turns are GodGom's own earlier replies, which the app keeps whole in its
    // history. Clip an over-long one instead of failing the whole conversation.
    if (m.role === 'assistant' && chars > MAX_CONTENT_CHARS) {
      content = clip(content, MAX_CONTENT_CHARS);
      chars = codePoints(content);
    }
    if (chars < 1 || chars > MAX_CONTENT_CHARS) {
      return fail(`messages[${i}].content must be 1 to ${MAX_CONTENT_CHARS} characters.`);
    }
    total += chars;
    clean.push({ role: m.role, content });
  }
  if (clean[clean.length - 1].role !== 'user') return fail('The last message must be from "user".');
  if (total > MAX_TOTAL_CHARS) return fail(`Total content must be at most ${MAX_TOTAL_CHARS} characters.`);

  const lang =
    typeof body.lang === 'string' && body.lang.length <= 35 && LANG_TAG.test(body.lang)
      ? body.lang
      : null;

  return { ok: true, messages: clean, lang };
}

function fail(message) {
  return { ok: false, message };
}

/** Number of Unicode code points (a surrogate pair counts once). */
function codePoints(s) {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      const d = s.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) i++;
    }
    n++;
  }
  return n;
}

/** Replaces unpaired surrogates with U+FFFD. */
function wellFormed(s) {
  if (typeof s.toWellFormed === 'function') return s.toWellFormed();
  return s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '�');
}

/** Cuts to at most `max` code points (never splitting a surrogate pair), then trims. */
function clip(s, max) {
  let end = 0;
  for (let n = 0; n < max && end < s.length; n++) {
    end += s.codePointAt(end) > 0xffff ? 2 : 1;
  }
  return s.slice(0, end).trimEnd();
}
