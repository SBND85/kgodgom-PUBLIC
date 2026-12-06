// Ask GodGom - AI tools tab: photo menu/sign translator, medicine label reader, phrase card.
// Each tool POSTs to a Cloudflare Worker route (/api/lens, /api/medicine, /api/phrasecard)
// that calls Claude. Photos are shrunk in the browser and sent once; nothing is stored.
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const root = $("#tools");
  if (!root) return;
  const LANGS = [["en", "English"], ["es", "Español"], ["id", "Bahasa Indonesia"], ["th", "ไทย"], ["ja", "日本語"], ["zh-Hans", "简体中文"], ["zh-Hant", "繁體中文"], ["vi", "Tiếng Việt"], ["fr", "Français"], ["de", "Deutsch"], ["ru", "Русский"], ["ar", "العربية"]];
  const TOOLS = {
    lens: {
      file: "Photo (menu, sign or notice)", note: "Or type the Korean text (optional)", needFile: true, ph: "e.g. 김치찌개 8,000원",
      why: "Claude reads the Korean in your photo and explains it. Allergen notes appear only when the text makes them clear.",
      disc: "AI translation can be wrong. For allergies or safety, ask the staff to confirm.",
    },
    medicine: {
      file: "Photo of the medicine box or label", note: "Or type the label text (optional)", needFile: true, ph: "e.g. 타이레놀 500mg, 1회 1~2정",
      why: "Translates what is printed. It does not say what you should take.",
      disc: "Translation aid, not medical advice. Show the package to a pharmacist (약사) before taking anything. Emergency: 119.",
    },
    phrasecard: {
      note: "Describe the situation", needFile: false, ph: "e.g. I want to go to Haeundae by subway and I'm lost",
      why: "Claude writes 5 short Korean sentences with pronunciation and meaning to show to people.",
      disc: "AI-written phrases are polite and simple, but double-check anything important.",
    },
  };
  let tool = "lens", busy = false, image = null, cool = 0;
  const lang = $("#tool-lang"), file = $("#tool-file"), note = $("#tool-note"), prev = $("#tool-preview"), out = $("#tool-out");
  const go = $("#tool-go"), acts = $("#tool-acts"), cnt = $("#tool-cnt");
  const base = (navigator.language || "en").split("-")[0];
  LANGS.forEach(([c, n]) => { const o = document.createElement("option"); o.value = c; o.textContent = n; lang.appendChild(o); });
  const saved = LANGS.find(([c]) => c === (navigator.language || "")) || LANGS.find(([c]) => c === base);
  lang.value = saved ? saved[0] : "en";

  function setTool(t) {
    tool = t; const d = TOOLS[t];
    root.querySelectorAll("[data-tool]").forEach((b) => { const on = b.dataset.tool === t; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on)); });
    $("#tool-photo-row").hidden = !d.needFile;
    if (d.needFile) $("#tool-file-lbl").textContent = d.file;
    $("#tool-note-lbl").textContent = d.note;
    note.placeholder = d.ph; $("#tool-why").textContent = d.why; $("#tool-disc").textContent = d.disc;
    out.hidden = true; acts.hidden = true; image = null; file.value = ""; prev.hidden = true;
  }
  root.querySelectorAll("[data-tool]").forEach((b) => b.addEventListener("click", () => setTool(b.dataset.tool)));
  setTool("lens");

  // shrink to <= 1280 px on the long side, JPEG ~0.8: keeps small print readable, stays well under the 1.2 MB cap
  function shrink(f) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(f), img = new Image();
      img.onload = () => {
        let max = 1280, q = 0.8, data;
        for (let i = 0; i < 4; i++) {
          const k = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          data = c.toDataURL("image/jpeg", q);
          if (data.length * 0.75 < 1_000_000) break;
          max = Math.round(max * 0.75); q = 0.7;
        }
        URL.revokeObjectURL(url);
        resolve(data);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("unreadable")); };
      img.src = url;
    });
  }
  file.addEventListener("change", async () => {
    image = null; prev.hidden = true;
    const f = file.files && file.files[0];
    if (!f) return;
    if (f.size > 30_000_000) { show("That file is too big. Choose a normal photo (under 30 MB).", true); file.value = ""; return; }
    try {
      const d = await shrink(f);
      image = { type: "image/jpeg", data: d.split(",")[1] };
      prev.src = d; prev.hidden = false;
    } catch { show("I couldn't open that image. Try a JPEG or PNG photo.", true); }
  });

  note.addEventListener("input", () => { cnt.textContent = [...note.value].length + " / 300"; });
  $("#tool-copy").addEventListener("click", async (e) => { try { await navigator.clipboard.writeText(out.textContent); e.target.textContent = "Copied"; } catch { e.target.textContent = "Select the text to copy"; } setTimeout(() => { e.target.textContent = "Copy"; }, 2000); });
  $("#tool-big").addEventListener("click", (e) => { const on = out.classList.toggle("is-big"); e.target.setAttribute("aria-pressed", String(on)); });
  function show(text, err, final) { out.hidden = false; out.dir = "auto"; out.classList.toggle("is-err", !!err); out.textContent = text; acts.hidden = !(final && !err); out.scrollIntoView({ block: "nearest" }); }
  const MSG = {
    rate_limited: "Too many requests. Please wait a minute and try again.",
    too_large: "That photo is too big. Try a smaller photo.",
    not_configured: "AI is offline right now. Try again later.",
    upstream_error: "GodGom lost the thread. Please try again.",
    timeout: "That took too long. Please try again.",
  };
  $("#tool-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    if (Date.now() < cool) { show("Please wait a few seconds before trying again.", true); return; }
    const d = TOOLS[tool], n = note.value.trim();
    if (tool === "phrasecard" ? n.length < 3 : (!image && n.length < 2)) { show(tool === "phrasecard" ? "Describe the situation first." : "Add a photo or type the Korean text.", true); return; }
    busy = true; go.disabled = true; show("GodGom is reading…", false);
    try {
      const body = { lang: lang.value, note: n };
      if (d.needFile && image) body.image = image;
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 75000);
      const res = await fetch("/api/" + tool, { signal: ac.signal, method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      clearTimeout(tm);
      let b = null; try { b = await res.json(); } catch { /* not JSON */ }
      if (!res.ok) {
        const code = (b && b.error) || (res.status === 404 ? "not_configured" : "upstream_error");
        if (res.status === 429) { const ra = Math.min(60, Math.max(5, (b && b.retry_after) || 15)); cool = Date.now() + ra * 1000; show("Too many requests. Please wait about " + ra + " seconds and try again.", true); busy = false; go.disabled = false; return; }
        show(res.status === 400 && b && b.message ? b.message : MSG[code] || MSG.upstream_error, true);
      } else if (b && b.stop_reason === "refusal") {
        show("I can't help with that one. For danger or illness call 112 (police) or 119 (ambulance), or ask a pharmacist.", true);
      } else if (b && b.text) {
        show(b.text + (b.stop_reason === "max_tokens" ? "\n…(cut short)" : ""), false, true);
        cool = Date.now() + 3000;
      } else show(MSG.upstream_error, true);
    } catch (err) { show(err && err.name === "AbortError" ? MSG.timeout : navigator.onLine ? MSG.upstream_error : "You're offline. These tools need a connection.", true); }
    busy = false; go.disabled = false;
  });
})();
