// Generates static, crawlable multilingual guide pages from app/content.js (same fact pack as the app's offline answers).
// Run: node deploy/gen-guides.mjs
import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync("homepage/app/content.js", "utf8");
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(src, ctx);
const C = ctx.window.KG_CONTENT;
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const L = { en:"English", es:"Español", id:"Bahasa Indonesia", th:"ไทย", ja:"日本語" };
const TITLES = { emergency:"Emergency numbers (112, 119, 1330)", taxi:"Taxis in Seoul", arrival:"Arrival day in Korea", medicine:"Medicine and pharmacies", atm:"ATMs and foreign cards", wifi:"Wi-Fi, SIM and eSIM", tmoney:"T-money transit card", subway_exit:"Finding the right subway exit", store:"Convenience stores", thanks:"Saying thank you in Korean" };
const head = (t,d,u,ld)=>`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(t)} | K-GodGom</title>
  <meta name="description" content="${esc(d)}">
  <link rel="canonical" href="${u}">
  <meta name="theme-color" content="#F6EFE3">
  <meta property="og:type" content="article"><meta property="og:site_name" content="K-GodGom">
  <meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(d)}">
  <meta property="og:url" content="${u}"><meta property="og:image" content="/assets/img/og-image.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="GodGom, the gat-wearing Korean bear">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(t)}"><meta name="twitter:image" content="/assets/img/og-image.jpg">
  <link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Nunito:wght@400;600;700;800&display=swap">
  <link rel="stylesheet" href="/assets/css/style.css?v=20261011a">
  <link rel="stylesheet" href="/assets/css/pages.css?v=20261011a">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body class="doc-body">
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header doc-header"><div class="site-header__row wrap">
    <a class="brand" href="/" aria-label="K-GodGom home"><img class="brand__face sprite" src="/assets/img/px/sprite-godgom-face.png" width="32" height="32" alt=""><span class="brand__name">K-GodGom</span><span class="brand__ko" lang="ko">갓곰</span></a>
    <nav class="doc-nav" aria-label="Main"><a href="/app/">Ask GodGom</a><a href="/guides">Guides</a><a href="/about">About</a><a href="/contact">Contact</a></nav>
  </div><div class="saekdong" aria-hidden="true"></div></header>
  <main id="main" class="doc wrap">
`;
const foot = `  </main>
  <footer class="site-footer"><div class="saekdong" aria-hidden="true"></div><div class="wrap site-footer__row">
    <nav class="footer-links" aria-label="Footer"><a href="/app/">Ask GodGom</a><a href="/guides">Guides</a><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="https://www.youtube.com/@kgodgom">YouTube @kgodgom</a></nav>
    <div class="company"><p lang="en"><strong>K-GodGom</strong> · a gat-wearing Korean bear · YouTube <a href="https://www.youtube.com/@kgodgom">@kgodgom</a></p></div>
    <p class="site-footer__legal">© 2026 K-GodGom. Fares, hours and rules change: check official sources (Korea Travel Hotline 1330, operator websites) before you rely on a detail.</p>
  </div></footer>
</body>
</html>
`;
fs.mkdirSync("homepage/guides", { recursive: true });
const topics = C.offline.topics, urls = [];
for (const t of topics) {
  const title = TITLES[t.id] || t.id, u = `/guides/${t.id.replace(/_/g,"-")}`;
  const secs = Object.keys(L).map(k => t.answers[k] ? `    <h2 lang="${k}">${L[k]}</h2>\n    <p lang="${k}">${esc(t.answers[k])}</p>\n` : "").join("");
  const d = (t.answers.en||"").slice(0,155).replace(/\s+\S*$/,"") + "…";
  const html = head(title, d, u, {"@context":"https://schema.org","@type":"Article","headline":title+" (Korea travel guide, 5 languages)","inLanguage":["en","es","id","th","ja"],"dateModified":"2026-10-11","mainEntityOfPage":""+u})
   + `    <p class="kicker">Guide</p>\n    <h1>${esc(title)}</h1>\n    <p class="doc-lead">Short answers in five languages, from the same fact pack that Ask GodGom uses (as of ${esc(C.version)}).</p>\n${secs}    <p class="doc-cta"><a class="px-btn px-btn--primary" href="/app/">▶ Ask GodGom a follow-up question</a> <a class="px-btn" href="/guides">All guides</a></p>\n` + foot;
  fs.writeFileSync(`homepage/guides/${t.id.replace(/_/g,"-")}.html`, html); urls.push(u);
}
const list = topics.map(t=>`      <li><a href="/guides/${t.id.replace(/_/g,"-")}">${esc(TITLES[t.id]||t.id)}</a></li>`).join("\n");
fs.writeFileSync("homepage/guides.html", head("Korea travel guides in 5 languages","Short Korea travel guides for foreign visitors in English, Spanish, Indonesian, Thai and Japanese: T-money, taxis, emergencies, pharmacies, ATMs, Wi-Fi.","/guides",{"@context":"https://schema.org","@type":"CollectionPage","name":"K-GodGom Korea travel guides","url":"/guides"})
 + `    <p class="kicker">Guides</p>\n    <h1>Korea travel guides in 5 languages</h1>\n    <p class="doc-lead">English, Español, Bahasa Indonesia, ไทย, 日本語. Each page is a short answer with a Korean phrase to say or show.</p>\n    <ul>\n${list}\n    </ul>\n    <p class="doc-cta"><a class="px-btn px-btn--primary" href="/app/">▶ Ask GodGom</a></p>\n` + foot);
let sm = fs.readFileSync("homepage/sitemap.xml","utf8");
for (const u of ["/guides",...urls]) if (!sm.includes(`<loc>${u}</loc>`)) sm = sm.replace("</urlset>",`  <url><loc>${u}</loc><lastmod>2026-10-11</lastmod></url>\n</urlset>`);
fs.writeFileSync("homepage/sitemap.xml", sm);
console.log("pages", urls.length+1);
