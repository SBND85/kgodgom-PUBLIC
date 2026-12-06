/* K-GodGom homepage interactions. No dependencies. */
(() => {
  "use strict";

  /* ------------------------------------------------------------
     MVP 링크: 라이브 앱(Ask GodGom) 주소. 모든 화면 너비에서 라이브 앱을 삽입합니다.
     (비어 있을 때만 페이지 안의 오프라인 미리보기가 보임)
     ------------------------------------------------------------ */
  const MVP_URL = "/app/";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const IMG = "assets/img/";
  const PX = IMG + "px/";
  /* html.js is set by the inline script in <head> (avoids a flash of hero content). */

  /* ---------------- storage (optional) ---------------- */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };

  /* ---------------- 8-bit sound ---------------- */
  let audioCtx = null;
  let soundOn = store.get("kg-sfx") === "on";
  const SFX = {
    start: [[523, 0.06], [784, 0.1]],
    select: [[659, 0.07]],
    coin: [[988, 0.06], [1319, 0.14]],
    bump: [[196, 0.12]],
    pat: [[880, 0.05], [660, 0.06]],
    win: [[523, 0.08], [659, 0.08], [784, 0.08], [1047, 0.2]],
  };
  function sfx(name) {
    if (!soundOn || !SFX[name]) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      let t = audioCtx.currentTime;
      for (const [freq, dur] of SFX[name]) {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = "square";
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(audioCtx.destination);
        o.start(t);
        o.stop(t + dur);
        t += dur;
      }
    } catch { /* audio unavailable */ }
  }
  const soundBtn = $("#sound-toggle");
  function paintSound() {
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    $(".icon-btn__state", soundBtn).textContent = soundOn ? "ON" : "OFF";
  }
  paintSound();
  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    store.set("kg-sfx", soundOn ? "on" : "off");
    paintSound();
    sfx("coin");
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-sfx]");
    if (el) sfx(el.dataset.sfx);
  });

  /* ---------------- toast ---------------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 1800);
  }

  /* ---------------- fx: pixel bursts ---------------- */
  const fxLayer = $("#fx-layer");
  const BURST = ["icon-heart.svg", "icon-sparkle.svg", "icon-star.svg", "icon-heart.svg"];
  function burst(x, y, n = 10, icons = BURST) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const img = document.createElement("img");
      img.src = PX + icons[i % icons.length];
      img.alt = "";
      img.className = "fx";
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const dist = 70 + Math.random() * 60;
      img.style.setProperty("--sx", x - 16 + "px");
      img.style.setProperty("--sy", y - 16 + "px");
      img.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      img.style.setProperty("--dy", Math.sin(ang) * dist - 40 + "px");
      fxLayer.appendChild(img);
      img.addEventListener("animationend", () => img.remove());
    }
  }
  function rain(icon = "icon-gat.svg", n = 36) {
    if (reduceMotion) { toast("✦ GAT RAIN ✦"); return; }
    for (let i = 0; i < n; i++) {
      const img = document.createElement("img");
      img.src = PX + icon;
      img.alt = "";
      img.className = "fx fx--rain";
      img.style.setProperty("--sx", Math.random() * window.innerWidth + "px");
      img.style.setProperty("--dx", (Math.random() - 0.5) * 160 + "px");
      img.style.setProperty("--rot", (Math.random() - 0.5) * 720 + "deg");
      img.style.setProperty("--dur", 1.8 + Math.random() * 1.8 + "s");
      img.style.animationDelay = Math.random() * 1.2 + "s";
      fxLayer.appendChild(img);
      img.addEventListener("animationend", () => img.remove());
    }
  }

  /* ---------------- header: menu + exp bar ---------------- */
  const menuBtn = $("#menu-toggle");
  const nav = $("#site-nav");
  const isOpen = () => nav.classList.contains("is-open");
  const setMenu = (open, focusBtn) => {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    if (!open && focusBtn) menuBtn.focus();
  };
  menuBtn.addEventListener("click", (e) => {
    const open = !isOpen();
    setMenu(open);
    // #site-nav comes before the button in the DOM: when opened from the keyboard (detail 0), move focus into it
    if (open && e.detail === 0) { const first = $("a", nav); if (first) first.focus(); }
  });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) setMenu(false, nav.contains(document.activeElement) || document.activeElement === menuBtn);
  });
  document.addEventListener("click", (e) => {
    if (isOpen() && !e.target.closest("#site-nav, #menu-toggle")) setMenu(false);
  });
  // tabbing out closes it; a null relatedTarget (Safari/iPad taps) is ignored, the outside-click handler covers those
  nav.addEventListener("focusout", (e) => {
    const to = e.relatedTarget;
    if (isOpen() && to && !nav.contains(to) && to !== menuBtn) setMenu(false);
  });
  const exp = $(".exp");
  let expTick = false;
  function updateExp() {
    const max = document.documentElement.scrollHeight - innerHeight;
    exp.style.setProperty("--exp", max > 0 ? Math.min(1, scrollY / max).toFixed(3) : 0);
    expTick = false;
  }
  addEventListener("scroll", () => { if (!expTick) { expTick = true; requestAnimationFrame(updateExp); } }, { passive: true });
  updateExp();

  /* ---------------- reveal on scroll ---------------- */
  const groups = new Map();
  $$(".reveal").forEach((el) => {
    const p = el.parentElement;
    const i = groups.get(p) || 0;
    el.style.setProperty("--ri", i);
    groups.set(p, i + 1);
  });
  const onReveal = new Map(); // element -> [callbacks]
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const el = en.target;
      el.classList.add("is-in");
      /* once the staggered reveal has played, drop the delay so hover lifts respond at once */
      const ri = Number(el.style.getPropertyValue("--ri")) || 0;
      setTimeout(() => el.classList.add("is-settled"), reduceMotion ? 0 : 520 + ri * 60);
      const cbs = onReveal.get(el);
      if (cbs) { onReveal.delete(el); cbs.forEach((f) => f()); }
      io.unobserve(el);
    }
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
  // Above-the-fold content must never wait for the observer (background tabs throttle it).
  (() => {
    $$(".reveal").forEach((el) => {
      if (el.classList.contains("is-in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) {
        el.classList.add("is-in");
        const cbs = onReveal.get(el);
        if (cbs) { onReveal.delete(el); cbs.forEach((f) => f()); }
        io.unobserve(el);
      }
    });
  })();
  setTimeout(() => $$(".hero .reveal").forEach((el) => el.classList.add("is-in")), 1200);
  window.__kgReady = true;
  function whenVisible(el, cb) {
    if (!el) return;
    if (!el.classList.contains("reveal")) {
      const o = new IntersectionObserver((ens) => {
        if (ens.some((x) => x.isIntersecting)) { cb(); o.disconnect(); }
      }, { threshold: 0.25 });
      o.observe(el);
      return;
    }
    if (el.classList.contains("is-in")) { cb(); return; }
    const list = onReveal.get(el) || [];
    list.push(cb);
    onReveal.set(el, list);
  }

  /* ---------------- typewriter helper ---------------- */
  function typeInto(el, text, speed = 28) {
    return new Promise((resolve) => {
      const chars = Array.from(text);
      if (reduceMotion || speed === 0) { el.textContent = text; resolve(); return; }
      el.textContent = "";
      let i = 0;
      const step = () => {
        el.textContent += chars[i++];
        if (i < chars.length) el._typer = setTimeout(step, speed);
        else resolve();
      };
      clearTimeout(el._typer);
      step();
    });
  }

  /* ---------------- hero: dialog + bear ---------------- */
  const GREETINGS = ["Annyeong! 안녕!", "Hello, traveler!", "¡Hola, viajero!", "Halo, teman!", "สวัสดีครับ!", "こんにちは！", "Need a hand in Korea?"];
  const PAT_LINES = ["Hehe, that tickles!", "갓곰 is pleased.", "Careful, the gat!", "One more and I'll share my kimbap.", "Pat accepted. ✦", "You're a natural, friend."];
  const dialog = $("#hero-dialog");
  const typer = $("#hero-typer");
  const heroLine = $("#hero-line");
  let gi = 0, cycleTimer, holdCycle = false, heroOnScreen = true;
  /* auto-advance: one pass through GREETINGS only, never under reduced motion,
     paused while the bubble is hovered/focused or the hero is off-screen */
  function scheduleNext() {
    clearTimeout(cycleTimer);
    if (reduceMotion || holdCycle || !heroOnScreen || gi >= GREETINGS.length - 1) return;
    cycleTimer = setTimeout(nextGreeting, 2600);
  }
  async function say(text) {
    clearTimeout(cycleTimer);
    dialog.classList.add("is-typing");
    await typeInto(typer, text, 34);
    dialog.classList.remove("is-typing");
    heroLine.textContent = "GodGom says: " + text;
    scheduleNext();
  }
  function nextGreeting() { gi = (gi + 1) % GREETINGS.length; say(GREETINGS[gi]); }
  dialog.addEventListener("click", () => { sfx("select"); nextGreeting(); });
  const holdOn = () => { holdCycle = true; clearTimeout(cycleTimer); };
  const holdOff = () => { holdCycle = false; if (!dialog.classList.contains("is-typing")) scheduleNext(); };
  dialog.addEventListener("mouseenter", holdOn);
  dialog.addEventListener("focus", holdOn);
  dialog.addEventListener("mouseleave", holdOff);
  dialog.addEventListener("blur", holdOff);
  new IntersectionObserver((ens) => {
    heroOnScreen = ens[ens.length - 1].isIntersecting;
    if (!heroOnScreen) clearTimeout(cycleTimer);
    else if (!dialog.classList.contains("is-typing")) scheduleNext();
  }).observe($("#hero-stage"));
  setTimeout(() => say(GREETINGS[0]), 600);

  const bear = $("#bear");
  const hint = $(".hero__hint");
  let pats = 0;
  bear.addEventListener("click", (e) => {
    pats++;
    sfx("pat");
    bear.classList.remove("is-hop");
    void bear.offsetWidth;
    bear.classList.add("is-hop");
    const r = bear.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2;
    const y = e.clientY || r.top + r.height * 0.3;
    burst(x, y, 9);
    say(PAT_LINES[(pats - 1) % PAT_LINES.length]);
    hint.textContent = `PATS ×${pats}`;
    if (pats === 10) { toast("✦ ACHIEVEMENT: Best friend ✦"); sfx("win"); }
  });

  /* parallax */
  const stage = $("#hero-stage");
  if (finePointer && !reduceMotion) {
    let raf = 0;
    stage.closest(".hero").addEventListener("pointermove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = stage.getBoundingClientRect();
        stage.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        stage.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
        raf = 0;
      });
    });
  }

  /* ---------------- segmented bars ---------------- */
  function buildSegs(el, n) {
    el.style.setProperty("--n", n);
    el.innerHTML = "";
    for (let i = 0; i < n; i++) el.appendChild(document.createElement("i"));
    return [...el.children];
  }
  function fillSegs(segs, count) {
    segs.forEach((s, i) => s.classList.toggle("on", i < count));
  }

  /* ---------------- about: flip cards ---------------- */
  $$("[data-flip]").forEach((card) => {
    card.addEventListener("click", () => {
      sfx("select");
      card.classList.add("is-seen"); // stops the "TAP ▶" arrow nudge after the first flip
      /* aria-pressed holds the intended state; the class follows it */
      const next = card.getAttribute("aria-pressed") !== "true";
      card.setAttribute("aria-pressed", String(next));
      if (reduceMotion) {
        card.classList.toggle("is-flipped", next);
      } else {
        card.classList.remove("is-flipping");
        void card.offsetWidth;
        card.classList.add("is-flipping");
        clearTimeout(card._flipT);
        card._flipT = setTimeout(() => card.classList.toggle("is-flipped", card.getAttribute("aria-pressed") === "true"), 180);
      }
    });
  });

  /* ---------------- about: 100-day challenge ---------------- */
  const chal = $("#challenge");
  const dayEl = $("#day-count");
  const daySegs = buildSegs($("#day-bar"), 20);
  const walkerSmall = $(".challenge__walker");
  const laugh = $(".challenge__laugh", chal);
  const result = $("#challenge-result");
  const resetBtn = $("#challenge-reset");
  const daySr = $("#day-sr");
  let day = 0, shown = 0, dayAnim;
  const announceDay = (v) => { daySr.textContent = `Day ${v} of 100`; };
  function setDay(target) {
    clearInterval(dayAnim);
    day = Math.min(100, target);
    if (reduceMotion) { paintDay(day); announceDay(day); return; }
    let cur = shown; // animate from what is on screen, not from the last target
    dayAnim = setInterval(() => {
      cur += 1;
      paintDay(cur);
      if (cur >= day) { clearInterval(dayAnim); announceDay(day); }
    }, 28);
  }
  function paintDay(v) {
    shown = v;
    dayEl.textContent = String(v).padStart(3, "0");
    fillSegs(daySegs, Math.round(v / 5));
    if (v >= 100) finish();
  }
  function finish() {
    if (chal.classList.contains("is-done")) return;
    chal.classList.add("is-done");
    result.hidden = false;
    resetBtn.hidden = false;
    $$("[data-feed]").forEach((b) => b.setAttribute("aria-disabled", "true"));
    sfx("win");
    /* .is-done hides the walker (zero rect), so burst around the laughing GodGom instead */
    const r = (laugh || walkerSmall).getBoundingClientRect();
    if (r.width || r.height) burst(r.left + r.width / 2, r.top + r.height / 2, 14);
  }
  /* fetch a lazy, still-hidden reward image ahead of its reveal (loading=eager resumes the deferred load) */
  const warm = (img) => { if (img && img.loading === "lazy") img.loading = "eager"; };
  $$("[data-feed]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (day >= 100) return;
      warm(laugh);
      sfx("coin");
      walkerSmall.classList.remove("is-hop");
      void walkerSmall.offsetWidth;
      walkerSmall.classList.add("is-hop");
      const r = btn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, 4, [btn.dataset.feed === "garlic" ? "icon-garlic.svg" : "icon-mugwort.svg"]);
      setDay(day + 10);
    });
  });
  resetBtn.addEventListener("click", () => {
    clearInterval(dayAnim);
    day = 0; paintDay(0);
    chal.classList.remove("is-done");
    result.hidden = true; resetBtn.hidden = true;
    $$("[data-feed]").forEach((b) => b.removeAttribute("aria-disabled"));
  });


  /* ---------------- about: spice test easter egg ---------------- */
  const spiceStat = $("#spice-stat"); // a real <button>, so Enter/Space work natively
  const spicyPop = $("#spicy-pop");   // visual only (aria-hidden)
  const spicySr = $("#spicy-sr");     // always-rendered live region
  if (spiceStat && spicyPop) {
    const spicyImg = $("img", spicyPop);
    const warmSpicy = () => warm(spicyImg);
    ["pointerenter", "pointerdown", "focus"].forEach((t) => spiceStat.addEventListener(t, warmSpicy, { once: true }));
    const spicy = () => {
      sfx("bump");
      spicyPop.hidden = false;
      if (spicySr) {
        // clear, then set a moment later, so repeat taps are announced again
        spicySr.textContent = "";
        setTimeout(() => { spicySr.textContent = "Tteokbokki 1, GodGom 0."; }, 50);
      }
      clearTimeout(spicyPop._t);
      spicyPop._t = setTimeout(() => {
        spicyPop.hidden = true;
        if (spicySr) spicySr.textContent = "";
      }, 2600);
    };
    spiceStat.addEventListener("click", spicy);
  }

  /* ---------------- about: stat bars ---------------- */
  $$(".statbar").forEach((row) => {
    const v = Number(getComputedStyle(row).getPropertyValue("--v")) || 0;
    const segs = buildSegs($("b", row), 10);
    segs.forEach((s, i) => s.style.setProperty("--i", i));
    const card = row.closest(".reveal");
    const go = () => fillSegs(segs, v);
    if (reduceMotion || !card) go(); else whenVisible(card, () => setTimeout(go, 250));
  });

  /* =============================================================
     MVP PREVIEW (Ask · Cards · Places)
     ============================================================= */
  const QA = {
    "tmoney-en": { lang: "EN", q: "How do I top up my T-money card?", a: "Easy! Take it to a convenience store counter (CU, GS25, 7-Eleven) or a subway ticket machine and top up with cash. Want 10,000 won? Say “만 원 충전해 주세요” (man won chungjeon-hae juseyo)." },
    "help-en": { lang: "EN", q: "Who do I call in an emergency?", a: "Save these three, friend. 112 is police. 119 is fire and ambulance. 1330 is the Korea Travel Hotline, with interpreters in about 8 languages. From abroad, dial +82-2-1330." },
    "thanks-es": { lang: "ES", q: "¿Cómo se dice «gracias» en coreano?", a: "Se dice gamsahamnida (감사합니다). Acompáñalo con una pequeña reverencia y parecerás de la realeza de Joseon." },
    "tmoney-id": { lang: "ID", q: "Di mana bisa beli kartu T-money?", a: "Kartunya ada di minimarket seperti CU, GS25 atau 7-Eleven. Isi saldonya pakai uang tunai di kasir minimarket atau di mesin isi ulang di stasiun subway, ya!" },
    "exit-ja": { lang: "JA", q: "地下鉄の出口はどう探せばいい？", a: "出口には番号があります。改札を出る前に、目的地に近い出口番号を案内板で確認しましょう。迷ったら「몇 번 출구예요?（ミョッ ポン チュルグエヨ？）」と聞けばOK！" },
    "thanks-th": { lang: "TH", q: "“ขอบคุณ” ภาษาเกาหลีพูดว่าอะไร", a: "พูดว่า “คัมซาฮัมนีดา” (감사합니다) ครับ ก้มหัวนิดหน่อยด้วย จะดูสุภาพมาก!" },
    "medicine-en": { lang: "EN", q: "Where can I get medicine at night?", a: "Many pharmacies close in the evening. Some 24-hour convenience stores carry a short list of basic medicines, like fever reducers and digestive aids (one pack per purchase, not sold to under-12s). If it’s serious, call 119 right away." },
    "thanks-en": { lang: "EN", a: "Say “감사합니다” (gamsahamnida). Add a tiny bow and you’re basically Joseon royalty." },
    "exit-en": { lang: "EN", a: "Subway exits are numbered. Before you leave the gates, check which exit is closest to where you’re going. Lost? Ask “몇 번 출구예요?” (myeot beon chulgu-yeyo?), which means “Which exit number?”" },
  };
  const CHIP_ORDER = ["tmoney-en", "help-en", "thanks-es", "tmoney-id", "exit-ja", "thanks-th", "medicine-en"];
  const TOPICS = [
    { re: /(112|119|1330|emergenc|police|ambulance|\bhelp\b|hurt|lost my|darurat|tolong|ayuda|emergencia|助けて|救急|警察|ช่วย|ฉุกเฉิน|도와|응급)/i, en: "help-en" },
    { re: /(t-?money|티머니|top ?up|kartu|tarjeta|交通カード|チャージ|บัตร)/i, en: "tmoney-en", id: "tmoney-id" },
    { re: /(thank|gracias|terima kasih|ありがとう|ขอบคุณ|감사)/i, en: "thanks-en", es: "thanks-es", th: "thanks-th" },
    { re: /(exit|subway|metro|station|地下鉄|出口|駅|stasiun|kereta|salida|출구|지하철)/i, en: "exit-en", ja: "exit-ja" },
    { re: /(medicine|pharmac|drug|sick|headache|fever|apotek|obat|farmacia|medicina|薬|ยา|약)/i, en: "medicine-en" },
  ];
  const FALLBACK = {
    en: "This preview only knows a few tricks. Open the live demo for the full Ask GodGom, which answers in your language. For now, tap one of the suggested questions.",
    es: "Esta vista previa solo sabe unos pocos trucos. Abre la demo en vivo para usar Ask GodGom completo, que responde en tu idioma. Mientras tanto, toca una de las preguntas sugeridas.",
    id: "Pratinjau ini baru tahu sedikit trik. Buka demo langsung untuk Ask GodGom versi lengkap, yang menjawab dalam bahasamu. Sementara itu, ketuk salah satu pertanyaan yang disarankan, ya!",
    ja: "このプレビューが知っているのは、まだほんの少しだけ。ライブデモを開けば、完全版のAsk GodGomがあなたの言語で答えます。ひとまず、おすすめの質問をタップしてね！",
    th: "พรีวิวนี้ยังรู้แค่ไม่กี่เรื่องครับ เปิดเดโมจริงเพื่อใช้ Ask GodGom ฉบับเต็ม ซึ่งตอบเป็นภาษาของคุณได้ ระหว่างนี้ลองแตะคำถามแนะนำด้านล่างก่อนนะครับ",
  };
  function detectLang(t) {
    if (/[฀-๿]/.test(t)) return "th";
    if (/[぀-ヿ]/.test(t) || /[一-鿿]/.test(t)) return "ja";
    if (/(¿|¡|\b(cómo|como|dónde|donde|qué|gracias|tarjeta|ayuda|farmacia|salida)\b)/i.test(t)) return "es";
    if (/\b(di mana|dimana|beli|kartu|terima|tolong|apotek|obat|bagaimana|stasiun)\b/i.test(t)) return "id";
    return "en";
  }
  function answerFor(text) {
    const lang = detectLang(text);
    for (const tp of TOPICS) {
      if (tp.re.test(text)) return QA[tp[lang] || tp.en];
    }
    return { lang: lang.toUpperCase(), a: FALLBACK[lang] || FALLBACK.en };
  }

  const chat = $("#chat");
  const chipsEl = $("#chat-chips");
  const form = $("#chat-form");
  const input = $("#chat-input");
  let busy = false;

  function addMsg(kind, text, lang) {
    const m = document.createElement("div");
    m.className = "msg msg--" + kind;
    if (kind === "bot") {
      m.innerHTML = '<span class="msg__name">GODGOM</span><span class="msg__text"></span>';
    } else {
      m.innerHTML = (lang ? `<span class="msg__lang">${lang}</span>` : "") + '<span class="msg__text"></span>';
      $(".msg__text", m).textContent = text;
    }
    chat.appendChild(m);
    chat.scrollTop = chat.scrollHeight;
    return m;
  }
  function addTyping() {
    const m = document.createElement("div");
    m.className = "msg msg--bot msg--typing";
    m.innerHTML = '<span class="msg__name">GODGOM</span><span class="challenge__walker typing-walker" style="--s:1"></span><span class="typing-dots"><i></i><i></i><i></i></span>';
    m.setAttribute("aria-hidden", "true");
    chat.appendChild(m);
    chat.scrollTop = chat.scrollHeight;
    return m;
  }
  /* Screen readers: the typed bubble stays aria-hidden while it types, then the
     full answer is announced once through the visually hidden #chat-sr region. */
  const chatSr = $("#chat-sr");
  async function botSay(text, lang = "EN") {
    const t = addTyping();
    await new Promise((r) => setTimeout(r, reduceMotion ? 0 : 650 + Math.random() * 350));
    t.remove();
    const m = addMsg("bot", "");
    m.lang = lang.toLowerCase();
    m.setAttribute("aria-hidden", "true");
    const span = $(".msg__text", m);
    const follow = setInterval(() => { chat.scrollTop = chat.scrollHeight; }, 120);
    await typeInto(span, text, 14);
    clearInterval(follow);
    m.removeAttribute("aria-hidden");
    chatSr.lang = m.lang;
    chatSr.textContent = text;
    const caret = document.createElement("span");
    caret.className = "msg__caret";
    caret.textContent = "▼";
    caret.setAttribute("aria-hidden", "true");
    m.appendChild(caret);
    chat.scrollTop = chat.scrollHeight;
  }
  async function ask(text, qLang, answer, aLang) {
    if (busy) return;
    busy = true;
    try {
      $$(".msg__caret", chat).forEach((c) => c.remove());
      addMsg("user", text, qLang);
      sfx("select");
      await botSay(answer, aLang);
    } finally {
      busy = false;
    }
  }
  CHIP_ORDER.forEach((key) => {
    const item = QA[key];
    const b = document.createElement("button");
    b.type = "button";
    b.className = "qchip";
    b.innerHTML = `<b>${item.lang}</b><span></span>`;
    $("span", b).textContent = item.q;
    b.addEventListener("click", () => ask(item.q, item.lang, item.a, item.lang));
    chipsEl.appendChild(b);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    input.value = "";
    const ans = answerFor(text);
    ask(text, "", ans.a, ans.lang);
  });
  /* On wide screens the live app is embedded instead of this preview (see "live MVP switch"). */
  const embedLive = !!MVP_URL; /* the live app is embedded at every width */
  let greeted = false;
  whenVisible($("#console"), () => {
    if (greeted || embedLive) return;
    greeted = true;
    if (busy || chat.childElementCount) return; // the visitor already asked something: skip the welcome
    busy = true; // hold chip taps / submits until the greeting has finished
    botSay("Annyeong! I'm GodGom. Tap a question below or ask me about T-money, the subway, medicine or emergencies.")
      .finally(() => { busy = false; });
  });

  /* ---- survival cards ---- */
  const CARDS = [
    { key: "tmoney", title: "T-money card", ko: "티머니 · timeoni", img: "cards/tmoney.webp",
      steps: ["Buy one at convenience stores (CU, GS25, 7-Eleven). Some subway stations sell them too.", "Top up with cash at the store counter, a station info centre or a top-up machine.", "Tap in and out at subway gates. On buses, tap again when you get off. You then have 30 minutes to transfer (60 minutes between 9pm and 7am)."],
      phrase: { ko: "만 원 충전해 주세요.", rom: "Man won chungjeon-hae juseyo.", en: "Please top up 10,000 won." } },
    { key: "subway", title: "Subway transfers", ko: "환승 · hwanseung", img: "cards/subway.webp",
      steps: ["Every line has its own colour. Lines 1–9 also have numbers; others go by name (e.g. Shinbundang, AREX).", "To change lines, follow the Transfer signs (갈아타는 곳 garataneun got / 환승 hwanseung).", "Exits are numbered. Check your exit number before you head up."],
      phrase: { ko: "몇 번 출구예요?", rom: "Myeot beon chulgu-yeyo?", en: "Which exit number is it?" } },
    { key: "store", title: "Convenience store", ko: "편의점 · pyeonuijeom", img: "cards/store.webp",
      steps: ["Hot water and a microwave are usually free to use for cup ramyeon and snacks.", "1+1 and 2+1 stickers mean free extras. Grab them!", "Bags cost a little extra, so bring your own."],
      phrase: { ko: "봉투 주세요.", rom: "Bongtu juseyo.", en: "A bag, please." } },
    { key: "pharmacy", title: "Pharmacy", ko: "약국 · yakguk", img: "cards/pharmacy.webp",
      steps: ["Look for the big 약 (yak) sign.", "Tell the pharmacist your symptoms. Pointing works too.", "Late at night, some 24-hour convenience stores carry a small set of basic medicines, like fever reducers and digestive aids (one pack per purchase)."],
      phrase: { ko: "두통약 있어요?", rom: "Dutongyak isseoyo?", en: "Do you have headache medicine?" } },
    { key: "korean", title: "Say it like a local", ko: "한국어 · hangugeo", img: "cards/korean.webp",
      steps: ["안녕하세요 (annyeonghaseyo): hello", "감사합니다 (gamsahamnida): thank you", "이거 주세요 (igeo juseyo): this one, please", "얼마예요? (eolmayeyo?): how much is it?"],
      phrase: { ko: "아이고!", rom: "Aigo!", en: "Oh my! Korea’s all-purpose sigh." } },
    { key: "help", title: "Help & emergencies", ko: "도움 · doum", img: "cards/help.webp",
      steps: ["112: police", "119: fire and ambulance", "1330: Korea Travel Hotline, interpreters in about 8 languages (+82-2-1330 from abroad)"],
      phrase: { ko: "도와주세요!", rom: "Dowajuseyo!", en: "Please help me!" } },
  ];
  const PLACES = [
    { key: "palace", title: "Palace day", sub: "Seoul’s grand palaces", img: "places/palace.webp",
      story: "Seoul’s royal palaces are history you can walk through. GodGom always wears his hanbok here, and not only for the photos.",
      tip: "A proper hanbok (a wrap-collar jeogori with a skirt or trousers, not jeans) gets you in free, but the Secret Garden needs its own ticket. Gyeongbokgung closes Tuesdays, Changdeokgung and Deoksugung Mondays." },
    { key: "han-river", title: "Han River picnic", sub: "Ramyeon by the water", img: "places/han-river.webp",
      story: "Sunset, a picnic mat and a steaming cup of ramyeon. GodGom calls it the most Seoul dinner there is.",
      tip: "Riverside convenience stores have ramyeon machines that cook the noodles for you." },
    { key: "namsan", title: "Seoul after dark", sub: "N Seoul Tower on Namsan", img: "places/namsan.webp",
      story: "From the top of Namsan, the whole city glows. GodGom pretends he isn’t moved. He is.",
      tip: "Take the cable car or walk up. Go around sunset, then stay for the lights." },
    { key: "blossom", title: "Cherry blossom season", sub: "Spring in Seoul", img: "places/blossom.webp",
      story: "For a couple of weeks every spring, the city turns pink and GodGom’s gat collects petals.",
      tip: "Blossoms usually peak around early April in Seoul. Go early in the morning to beat the crowds." },
    { key: "market", title: "Market munchies", sub: "Traditional markets", img: "places/market.webp",
      story: "Traditional markets are the best snack tour in town: fresh fruit, hotteok and crispy mung bean pancakes (bindaetteok).",
      tip: "Carry some cash. Small stalls may prefer it." },
  ];

  const app = $("#app");
  const cardsEl = $("#cards");
  const placesEl = $("#places");

  let sheetReturn = null;
  function openSheet(title, html) {
    const opener = document.activeElement;
    closeSheet(false);
    sheetReturn = opener;
    const s = document.createElement("div");
    s.className = "sheet";
    s.setAttribute("role", "dialog");
    s.setAttribute("aria-label", title);
    s.innerHTML = `<div class="sheet__bar"><button class="sheet__back" type="button">◀ BACK</button><span class="sheet__title"></span></div><div class="sheet__body">${html}</div>`;
    $(".sheet__title", s).textContent = title;
    $(".sheet__back", s).addEventListener("click", () => { sfx("bump"); closeSheet(); });
    app.appendChild(s);
    /* keep keyboard focus inside the sheet: everything else in the app goes inert */
    [...app.children].forEach((el) => { if (el !== s) el.inert = true; });
    $(".sheet__back", s).focus({ preventScroll: true });
    return s;
  }
  function closeSheet(restore = true) {
    const s = $(".sheet", app);
    if (!s) return;
    s.remove();
    [...app.children].forEach((el) => { el.inert = false; });
    if (restore && sheetReturn && sheetReturn.isConnected) sheetReturn.focus({ preventScroll: true });
    sheetReturn = null;
  }

  const canSpeak = "speechSynthesis" in window;
  function speak(text) {
    if (!canSpeak) { toast("Your browser can’t speak Korean yet"); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ko-KR";
    u.rate = 0.85;
    const v = speechSynthesis.getVoices().find((x) => /^ko/i.test(x.lang));
    if (v) u.voice = v;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  CARDS.forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "card-tile";
    b.innerHTML = `<img src="${IMG + c.img}" alt="" loading="lazy" width="480" height="480"><strong>${esc(c.title)}</strong><span>${esc(c.ko)}</span>`;
    b.addEventListener("click", () => {
      sfx("select");
      const s = openSheet("SURVIVAL CARD", `
        <img class="sheet__img" src="${IMG + c.img}" alt="" width="480" height="480">
        <h4>${esc(c.title)}</h4><p class="sheet__ko">${esc(c.ko)}</p>
        <ol>${c.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
        <div class="phrase">
          <p class="phrase__label">Say it in Korean</p>
          <p class="phrase__ko" lang="ko">${esc(c.phrase.ko)}</p>
          <p class="phrase__rom">${esc(c.phrase.rom)}</p>
          <p class="phrase__en">${esc(c.phrase.en)}</p>
          <button class="px-btn px-btn--sm px-btn--primary" type="button" data-speak>▶ Play sound</button>
        </div>`);
      $("[data-speak]", s).addEventListener("click", () => { sfx("select"); speak(c.phrase.ko); });
    });
    cardsEl.appendChild(b);
  });

  PLACES.forEach((p) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "place-row";
    b.innerHTML = `<img src="${IMG + p.img}" alt="" loading="lazy" width="480" height="480"><span><strong>${esc(p.title)}</strong><span>${esc(p.sub)}</span></span>`;
    b.addEventListener("click", () => {
      sfx("select");
      openSheet("PLACE STORY", `
        <img class="sheet__img" src="${IMG + p.img}" alt="" width="480" height="480">
        <h4>${esc(p.title)}</h4><p class="sheet__ko">${esc(p.sub)}</p>
        <p>${esc(p.story)}</p>
        <div class="tip"><b>LOCAL TIP</b>${esc(p.tip)}</div>`);
    });
    placesEl.appendChild(b);
  });

  /* tabs */
  const tabs = $$('.app__tabs [role="tab"]');
  function selectTab(tab, focus) {
    closeSheet(false);
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
    sfx("select");
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      selectTab(n, true);
    });
  });

  /* live MVP switch */
  if (MVP_URL) {
    if (embedLive) {
      whenVisible($("#console"), () => {
        const f = document.createElement("iframe");
        f.src = MVP_URL.replace(/\/$/, "") + "/?embed=1";
        f.title = "Ask GodGom (live app)";
        f.loading = "lazy";
        f.allow = "clipboard-write";
        const screen = $("#console-screen");
        screen.innerHTML = "";
        screen.appendChild(f);
      });
    }
  }

  /* =============================================================
     MODAL
     ============================================================= */
  const modal = $("#modal");
  const modalTitle = $("#modal-title");
  const modalBody = $("#modal-body");
  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
  }
  /* every close path goes through here (old Safari has no dialog.close()) */
  function closeModal() {
    if (typeof modal.close === "function") modal.close();
    else { modal.removeAttribute("open"); modalBody.innerHTML = ""; }
  }
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) closeModal();
  });
  modal.addEventListener("close", () => { modalBody.innerHTML = ""; });
  if (typeof modal.showModal !== "function") {
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.hasAttribute("open")) closeModal(); });
  }

  /* =============================================================
     YOUTUBE (channel guide — latest shorts load automatically)
     ============================================================= */
  const YT = window.KG_SHORTS || {};
  const ytList = $("#yt-list");
  const ytScreen = $("#yt-screen");
  const ytNow = $("#yt-now-title");
  const ytValid = (v) => v && /^[\w-]{11}$/.test(v.id);
  /* "total" = public shorts ever seen (null/absent when unknown); falls back to the list length */
  const ytTotal = (t, list) => (Number.isFinite(t) && t >= list.length ? t : list.length);
  let ytVideos = (YT.videos || []).filter(ytValid);
  let ytCount = ytTotal(YT.total, ytVideos);
  let ytCurrent = null;

  function ytThumb(id) { return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`; }
  /* native 9:16 thumbnail for the big phone player (hqdefault is 4:3 with the short pillarboxed inside) */
  function oarThumb(id) { return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/oardefault.jpg`; }
  function ytEp(v) { return Number.isInteger(v.ep) && v.ep > 0 ? String(v.ep).padStart(2, "0") : ""; }
  function ytDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
  }
  function ytLite(v) {
    ytScreen.innerHTML = `<button class="lite" type="button" aria-label="Play: ${esc(v.title)}"><img class="lite__thumb" src="${oarThumb(v.id)}" data-fb="${ytThumb(v.id)}" alt="" width="1080" height="1920" loading="lazy" decoding="async"><img class="lite__play" src="${PX}icon-play.svg" alt="" width="64" height="64"><span class="lite__handle">@kgodgom</span></button>`;
    $(".lite", ytScreen).addEventListener("click", () => ytPlay(v));
    /* no oardefault (e.g. a long-form video): YouTube answers 404 or a 120x90 grey placeholder -> use hqdefault */
    const im = $(".lite__thumb", ytScreen);
    const fb = () => { if (im.dataset.fb) { im.src = im.dataset.fb; im.dataset.fb = ""; } };
    const check = () => { if (im.naturalWidth && im.naturalWidth <= 120) fb(); };
    im.addEventListener("error", fb);
    im.addEventListener("load", check);
    if (im.complete && im.naturalWidth) check(); // already decoded from cache before the listeners existed
  }
  function ytPlay(v) {
    sfx("start");
    ytScreen.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0&playsinline=1&modestbranding=1" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  }
  function ytSelect(v, play) {
    ytCurrent = v;
    ytNow.textContent = v.title;
    $$(".yt-card", ytList).forEach((c) => c.classList.toggle("is-playing", c.dataset.id === v.id));
    if (play) {
      ytPlay(v);
      const r = ytScreen.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) ytScreen.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    } else {
      ytLite(v);
    }
  }
  function ytRender() {
    /* No counters on the page: the channel total ("30+ public videos") is written in the HTML with its date. */
    ytList.innerHTML = "";
    ytVideos.forEach((v) => {
      const li = document.createElement("li");
      li.className = "yt-card";
      li.dataset.id = v.id;
      const epNo = ytEp(v); // from the data (oldest = 1); no badge when unknown
      li.innerHTML = `
        <button class="yt-card__btn" type="button" aria-label="${epNo ? `Play episode ${epNo}` : "Play"}: ${esc(v.title)}">
          <span class="yt-card__thumb"><img src="${ytThumb(v.id)}" alt="" loading="lazy" decoding="async" width="480" height="360"><img class="lite__play" src="${PX}icon-play.svg" alt="" width="48" height="48">${epNo ? `<span class="yt-card__ep">EP.${epNo}</span>` : ""}</span>
          <span class="yt-card__title"></span>
          <span class="yt-card__date">${esc(ytDate(v.published))}</span>
        </button>`;
      $(".yt-card__title", li).textContent = v.title;
      $(".yt-card__btn", li).addEventListener("click", () => ytSelect(v, true));
      ytList.appendChild(li);
    });
    // n is the total count, which can be non-zero while the list is empty: guard on the list itself
    if (ytVideos.length && (!ytCurrent || !ytVideos.some((v) => v.id === ytCurrent.id))) ytSelect(ytVideos[0], false);
  }
  ytRender();
  fetch("/api/youtube", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      /* contract: newest first, shorts only (short !== false), d.total = all public shorts, v.ep = 1-based or null */
      const vids = d && Array.isArray(d.videos) ? d.videos.filter((v) => ytValid(v) && v.short !== false) : [];
      if (vids.length) { ytVideos = vids; ytCount = ytTotal(d.total, vids); ytCurrent = null; ytRender(); }
    })
    .catch(() => { /* keep the fallback list */ });

  /* =============================================================
     STAGES
     ============================================================= */
  const STAGES = [
    { no: "1-1", name: "Arrivals hall", place: "Incheon Airport", img: "scenes/arrival.webp", style: "Official 2D", line: "First stop: the arrivals hall. Grab a T-money card at the convenience store before you leave the airport." },
    { no: "1-2", name: "Rush hour", place: "Seoul subway", img: "scenes/subway.webp", style: "Official 2D", line: "Hold the strap, keep your bag in front of you, and let people off before you get on." },
    { no: "1-3", name: "Snack run", place: "Convenience store", img: "scenes/convenience-store.webp", style: "Official 2D", line: "Triangle kimbap, banana milk, cup ramyeon. GodGom calls it a balanced meal." },
    { no: "1-4", name: "Riverside picnic", place: "Han River park", img: "scenes/han-river.webp", style: "Official 2D", line: "Riverside convenience stores have ramyeon machines that cook the noodles for you." },
    { no: "2-1", name: "Palace courtyard", place: "A royal palace in Seoul", img: "scenes/palace.webp", style: "3D round", line: "Wearing a full hanbok, jeogori top plus skirt or trousers? Palace admission is free." },
    { no: "2-2", name: "Blossom season", place: "Spring in Seoul", img: "scenes/cherry-blossom.webp", style: "Official 2D", line: "Cherry blossoms usually peak around early April in Seoul." },
    { no: "2-3", name: "Winter walk", place: "Snowy palace path", img: "scenes/winter-palace.webp", style: "Official 2D", line: "Korean winters get properly cold. GodGom wears a padded vest over his hanbok." },
    { no: "2-4", name: "After dark", place: "Seoul at night", img: "scenes/seoul-night.webp", style: "Poster graphic", line: "N Seoul Tower glows on Namsan. Go up around sunset and stay for the lights." },
    { no: "B-1", name: "Ink & hanji", place: "Bonus style", img: "godgom-inkwash.webp", style: "Ink-wash painting", line: "GodGom in sumukdamchae: ink and light colour on hanji paper." },
    { no: "B-2", name: "Peony clouds", place: "Bonus style", img: "godgom-minhwa.webp", style: "Minhwa folk painting", line: "GodGom in minhwa, Korean folk painting, with peonies and cloud scrolls." },
  ];
  const grid = $("#stage-grid");
  STAGES.forEach((s) => {
    const li = document.createElement("li");
    li.className = "stage reveal";
    li.innerHTML = `
      <button class="stage__btn" type="button">
        <span class="stage__img"><img src="${IMG + s.img}" alt="" loading="lazy" width="640" height="640"></span>
        <span class="stage__no">STAGE ${s.no}</span>
        <span class="stage__name">${esc(s.name)}</span>
        <span class="stage__style">${esc(s.place)} · ${esc(s.style)}</span>
      </button>`;
    $(".stage__btn", li).addEventListener("click", () => {
      sfx("start");
      openModal(`STAGE ${s.no} · ${s.name}`, `<img src="${IMG + s.img}" alt="GodGom: ${esc(s.name)}, ${esc(s.place)}" width="640" height="640"><p><strong>${esc(s.place)}</strong> · ${esc(s.style)}</p><p>${esc(s.line)}</p>`);
    });
    grid.appendChild(li);
  });
  $$(".stage", grid).forEach((el, i) => { el.style.setProperty("--ri", i % 5); io.observe(el); });

  /* =============================================================
     CONTACT / FOOTER / EGGS
     ============================================================= */
  $("#copy-email").addEventListener("click", async (e) => {
    const text = e.currentTarget.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const t = document.createElement("textarea");
      t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      t.remove();
    }
    sfx("coin");
    toast("COPIED!");
    const r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top, 6);
  });

  /* ---------------- mobile bottom nav: scrollspy ---------------- */
  const mnav = $(".m-nav");
  if (mnav) {
    const map = { home: "top", about: "about", quests: "about", try: "try", youtube: "youtube", stages: "youtube", contact: "contact" };
    const targets = ["home", "about", "quests", "try", "youtube", "stages", "contact"].map((id) => document.getElementById(id)).filter(Boolean);
    const setActive = (key) => $$("a", mnav).forEach((a) => a.classList.toggle("is-active", a.dataset.spy === key));
    const spyIO = new IntersectionObserver((ens) => {
      ens.forEach((en) => { if (en.isIntersecting) setActive(map[en.target.id] || "top"); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach((el) => spyIO.observe(el));
    setActive("top");
  }
  const yearEl = $("#year"); if (yearEl) yearEl.textContent = new Date().getFullYear();

  function fireEgg() {
    sfx("win");
    rain("icon-gat.svg", 40);
    toast("✦ SECRET: IT'S RAINING GATS ✦");
  }
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let kpos = 0;
  addEventListener("keydown", (e) => {
    if (e.repeat || !e.key) return;
    // typing in the chat (or any field) must neither trigger nor reset the code
    if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    // an extra ↑ (↑↑↑↓↓…) keeps the match at "↑↑" instead of starting over
    kpos = k === KONAMI[kpos] ? kpos + 1 : (k === "ArrowUp" ? (kpos === 2 ? 2 : 1) : 0);
    if (kpos === KONAMI.length) { kpos = 0; fireEgg(); }
  });
  /* touch screens have no arrow keys: 5 taps on the footer hint do the same */
  const egg = $(".site-footer__egg");
  if (egg) {
    let taps = 0, tapT;
    egg.addEventListener("click", () => {
      clearTimeout(tapT);
      tapT = setTimeout(() => { taps = 0; }, 2000);
      if (++taps >= 5) { taps = 0; fireEgg(); }
    });
  }
})();
