#!/usr/bin/env node
/*
 * Static site builder for النمط المتقدم للتدريب
 * No dependencies. Reads content/*.json (edited from /admin), writes dist/.
 * Usage: node build.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'dist');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f + '.json'), 'utf8'));

const S = read('settings');
const C = {
  home: read('home'), about: read('about'), specs: read('specializations'),
  dest: read('destinations'), process: read('process'), contact: read('contact'), legal: read('legal'),
};

/* ---------- helpers ---------- */
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const paras = (s) => String(s || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('\n');
// media paths from the CMS are absolute (/assets/uploads/x.jpg) -> make them relative so the site works in any folder
const media = (p) => (p ? esc(String(p).replace(/^\//, '')) : '');
const year = new Date().getFullYear();
const waLink = (msg) => `https://wa.me/${encodeURIComponent(S.whatsapp)}${msg ? '?text=' + encodeURIComponent(msg) : ''}`;
const mailLink = () => `mailto:${S.email}?subject=${encodeURIComponent('طلب عرض فني ومالي لبرنامج تدريبي')}&body=${encodeURIComponent(S.whatsapp_message || '')}`;
const telLink = () => 'tel:+' + String(S.phone || S.whatsapp).replace(/\D/g, '');
const totalCountries = C.dest.regions.reduce((n, r) => n + r.countries.length, 0);

/* ---------- original icons (drawn for this site, no third-party assets) ---------- */
const I = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>',
  tailor: '<path d="M4 20l7-7M14 4l6 6-9 9-6-6z"/><path d="M12 7l1.5 1.5M9.5 9.5L11 11M7 12l1.5 1.5"/>',
  gov: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  cert: '<rect x="4" y="3" width="16" height="13" rx="2"/><path d="M8 7h8M8 10.5h5"/><circle cx="15.5" cy="16" r="3"/><path d="M14 18.6L13 22l2.5-1.2L18 22l-1-3.4"/>',
  ai: '<rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9.5 10h5v4h-5zM9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
  lead: '<circle cx="12" cy="6.5" r="3"/><path d="M6 21v-3.5a6 6 0 0112 0V21"/><path d="M12 13.5l1.2 2.4-1.2 2-1.2-2z"/>',
  finance: '<path d="M4 20V10M10 20V5M16 20v-7M21 20H3"/><path d="M4 8l6-4 6 6 5-4"/>',
  hr: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.5"/><path d="M2.5 20v-1.5a5.5 5.5 0 0111 0V20M14 20v-1a4 4 0 017.5-2"/>',
  office: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5a2 2 0 012-2h3a2 2 0 012 2v2M3 13h18M11 13v2h2v-2"/>',
  tech: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M9 9l-2 1.5L9 12M15 9l2 1.5-2 1.5"/>',
  city: '<path d="M3 21h18M5 21V9l5-3v15M10 21V4l9 4v13"/><path d="M13 11h3M13 14.5h3M13 18h3M7 12h1M7 15.5h1"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  arrow: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-4-1.1z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a4.5 4.5 0 01-2.3-2.3l.8-1-1-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  plane: '<path d="M21 15.5l-8-4.5V5.5a1.5 1.5 0 00-3 0V11l-8 4.5v2l8-2.5v4l-2.5 1.5V22l4-1 4 1v-1.5L13 19v-4l8 2.5z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
const icon = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[n] || I.globe}</svg>`;

/* Hero visual: original illustration drawn for this site (src/assets/img/hero-training.svg) */
const heroCard = () => `
<div class="hero-stack">
  <img class="hero-ill" src="assets/img/hero-training.svg" width="560" height="480" alt="رسم توضيحي لمدرب يقدّم برنامجاً تدريبياً لموظفين من الجهات الحكومية، وخلفه كرة أرضية عليها مواقع التدريب">
  <div class="chip-float" aria-hidden="true">${icon('globe')}+20 دولة</div>
</div>`;

/* ---------- layout ---------- */
const NAV = [
  ['index.html', 'الرئيسية'], ['about.html', 'من نحن'], ['specializations.html', 'التخصصات'],
  ['index.html#destinations', 'وجهات التدريب'], ['design-your-program.html', 'صمّم واطلب برنامجك'],
];

function page({ file, title, description, body, jsonld = '' }) {
  const url = S.site_url.replace(/\/$/, '') + '/' + (file === 'index.html' ? '' : file);
  const nav = NAV.map(([href, label]) =>
    `<li><a href="${href}"${href === file ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="claude:search" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#16285e">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_AR">
<meta property="og:site_name" content="${esc(S.site_name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(S.site_url.replace(/\/$/, ''))}/assets/img/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="assets/img/favicon.png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css">
${jsonld}
</head>
<body>
<a class="skip" href="#main">تخطَّ إلى المحتوى</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="index.html" aria-label="${esc(S.site_name)} — الصفحة الرئيسية">
      <img src="${media(S.logo)}" alt="" width="44" height="44">
      <span><strong>${esc(S.site_name)}</strong><small lang="en" dir="ltr">${esc(S.site_name_en)}</small></span>
    </a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">${icon('menu')}<span class="sr">القائمة</span></button>
    <nav id="nav" aria-label="القائمة الرئيسية">
      <ul>${nav}</ul>
      <a class="btn btn-sm" href="contact.html"${file === 'contact.html' ? ' aria-current="page"' : ''}>تواصل معنا</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap foot-grid">
    <div>
      <a class="brand brand-foot" href="index.html"><img src="${media(S.logo)}" alt="" width="40" height="40"><span><strong>${esc(S.site_name)}</strong><small lang="en" dir="ltr">${esc(S.site_name_en)}</small></span></a>
      <p>${esc(S.description)}</p>
    </div>
    <div>
      <h2 class="foot-h">روابط</h2>
      <ul class="foot-links">${NAV.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="contact.html">تواصل معنا</a></li></ul>
    </div>
    <div>
      <h2 class="foot-h">تواصل معنا</h2>
      <ul class="foot-links contact-list">
        <li>${icon('wa')}<a href="${waLink()}" rel="noopener" target="_blank" dir="ltr">${esc(S.whatsapp_display)}</a></li>
        ${S.phone ? `<li>${icon('phone')}<a href="${telLink()}" dir="ltr">${esc(S.phone_display)}</a></li>` : ''}
        <li>${icon('mail')}<a href="mailto:${esc(S.email)}" dir="ltr">${esc(S.email)}</a></li>
        <li>${icon('pin')}<span>${esc(S.country)}</span></li>
      </ul>
      ${socials()}
    </div>
  </div>
  <div class="wrap foot-bottom">
    <p>© ${year} ${esc(S.legal_name)}. جميع الحقوق محفوظة.</p>
    <p><a href="privacy.html">سياسة الخصوصية</a> · <a href="terms.html">شروط الاستخدام</a></p>
  </div>
</footer>
<script src="assets/js/site.js" defer></script>
</body>
</html>
`;
}

function socials() {
  const s = (S.social || []).filter((x) => x && x.url);
  if (!s.length) return '';
  return `<ul class="social">${s.map((x) => `<li><a href="${esc(x.url)}" rel="noopener" target="_blank">${esc(x.name)}</a></li>`).join('')}</ul>`;
}

const pageHead = (kicker, title, intro) => `
<section class="page-head">
  <div class="wrap">
    ${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ''}
    <h1>${esc(title)}</h1>
    ${intro ? `<p class="lead">${esc(intro)}</p>` : ''}
  </div>
</section>`;

const ctaBand = (title, text) => `
<section class="cta-band">
  <div class="wrap cta-inner">
    <div><h2>${esc(title)}</h2><p>${esc(text)}</p></div>
    <div class="cta-actions">
      <a class="btn btn-gold" href="${waLink(S.whatsapp_message)}" target="_blank" rel="noopener">${icon('wa')} راسلنا على واتساب</a>
      <a class="btn btn-ghost" href="${mailLink()}">${icon('mail')} أرسل بريداً</a>
    </div>
  </div>
</section>`;

const courseItem = (t) => {
  const isNew = /\(\s*جديد\s*\)\s*$/.test(t);
  const title = String(t).replace(/\(\s*جديد\s*\)\s*$/, '').trim();
  return `<li>${esc(title)}${isNew ? ' <span class="badge-new">جديد</span>' : ''}</li>`;
};
const progs = (n) => (n === 1 ? 'برنامج واحد' : n === 2 ? 'برنامجان' : `${n} ${n <= 10 ? 'برامج' : 'برنامجاً'}`);
const specCount = (s) => (s.groups || []).reduce((n, g) => n + (g.courses || []).length, 0);
const specCard = (s, i) => `
<article class="spec${s.featured ? ' spec-featured' : ''}" id="spec-${i + 1}">
  <header class="spec-head">
    <span class="spec-ic">${icon(s.icon)}</span>
    <div class="spec-title">
      <h2>${esc(s.title)}</h2>
      <p>${esc(s.text)}</p>
    </div>
    <span class="spec-total"><strong>${specCount(s)}</strong> ${specCount(s) <= 10 ? 'برامج' : 'برنامجاً'}</span>
  </header>
  <div class="groups">${(s.groups || []).map((g) => `
    <details class="group">
      <summary><span>${esc(g.name)}</span><span class="g-count">${progs((g.courses || []).length)}</span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>
      <ol class="courses">${(g.courses || []).map(courseItem).join('')}</ol>
    </details>`).join('')}
  </div>
</article>`;

const venue = (c) => `
<li class="venue">${icon('pin')}<span><strong>${esc(c.name)}</strong><span class="v-cities">${esc(c.cities)}</span></span></li>`;

const stepsList = (steps) => `<ol class="steps">${steps.map((s, i) => `
  <li><span class="step-n">${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>`;

/* ---------- pages ---------- */
function home() {
  const h = C.home;
  const orgLd = `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Organization', name: S.legal_name, alternateName: S.site_name_en,
    url: S.site_url, logo: S.site_url.replace(/\/$/, '') + '/' + String(S.logo).replace(/^\//, ''),
    foundingDate: S.founded, email: S.email, telephone: '+' + (S.phone || S.whatsapp),
    address: { '@type': 'PostalAddress', addressCountry: 'JO' }, description: S.description,
  })}</script>`;
  const regions = `<div class="venues">${C.dest.regions.map((r) => `
    <div class="v-region">
      <h3 class="v-head">${icon('globe')}<span>${esc(r.name)}</span><span class="count">${r.countries.length} دول</span></h3>
      <ul class="v-list">${r.countries.map(venue).join('')}</ul>
    </div>`).join('')}</div>`;
  const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="kicker light">${esc(h.hero_kicker)}</p>
      <h1>${esc(h.hero_title)}</h1>
      <p class="hero-text">${esc(h.hero_text)}</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="contact.html">${esc(h.hero_cta)}</a>
        <a class="btn btn-ghost" href="#destinations">${esc(h.hero_cta2)}</a>
      </div>
    </div>
    <div class="hero-visual">${h.hero_image ? `<img class="hero-photo" src="${media(h.hero_image)}" alt="" width="520" height="460">` : heroCard()}</div>
  </div>
  <div class="wrap">
    <dl class="stats">${h.stats.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('')}</dl>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="sec-head"><h2>${esc(h.features_title)}</h2></div>
    <div class="features">${h.features.map((f) => `
      <article class="feature"><span class="f-ic">${icon(f.icon)}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></article>`).join('')}
    </div>
  </div>
</section>

<section class="section ai-band">
  <div class="wrap ai-grid">
    <div>
      <p class="kicker">قسم جديد</p>
      <h2>${esc(h.ai_title)}</h2>
      <p>${esc(h.ai_text)}</p>
      <a class="link-arrow" href="specializations.html">كل التخصصات ${icon('arrow')}</a>
    </div>
    <ul class="ai-points">${h.ai_points.map((p, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${esc(p)}</li>`).join('')}</ul>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="sec-head"><h2>${esc(h.specs_title)}</h2><p>${esc(h.specs_text)}</p></div>
    <ul class="spec-chips">${C.specs.items.map((s, i) => `<li><a href="specializations.html#spec-${i + 1}">${icon(s.icon)}<span>${esc(s.title)}</span><small>${progs(specCount(s))}</small></a></li>`).join('')}</ul>
    <p class="center"><a class="btn btn-outline" href="specializations.html">تعرّف على التخصصات</a></p>
  </div>
</section>

<section class="section tint" id="destinations">
  <div class="wrap">
    <div class="sec-head"><h2>${esc(h.dest_title)}</h2><p>${esc(h.dest_text)}</p></div>
    ${regions}
    <div class="note-box"><h3>${esc(C.dest.more_title)}</h3><p>${esc(C.dest.more_text)}</p></div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="sec-head"><h2>${esc(h.steps_title)}</h2></div>
    ${stepsList(C.process.steps)}
    <p class="center"><a class="btn btn-outline" href="design-your-program.html">صمّم واطلب برنامجك</a></p>
  </div>
</section>
${ctaBand(h.cta_title, h.cta_text)}`;
  return page({ file: 'index.html', title: h.seo_title, description: h.seo_description, body, jsonld: orgLd });
}

function about() {
  const a = C.about;
  const body = `${pageHead('', a.title, a.intro)}
<section class="section">
  <div class="wrap about-grid">
    <div class="prose">${paras(a.body)}</div>
    <aside class="about-side">
      ${a.image ? `<img class="about-img" src="${media(a.image)}" alt="" loading="lazy">` : ''}
      <dl class="facts">
        <div><dt>سنة التأسيس</dt><dd>${esc(S.founded)}</dd></div>
        <div><dt>المقر</dt><dd>${esc(S.country)}</dd></div>
        <div><dt>نطاق العمل</dt><dd>+20 دولة</dd></div>
        <div><dt>الفئة المستهدفة</dt><dd>الجهات الحكومية والشركات</dd></div>
      </dl>
    </aside>
  </div>
</section>
<section class="section tint">
  <div class="wrap two-col">
    <article class="vm"><h2>${esc(a.vision_title)}</h2><p>${esc(a.vision)}</p></article>
    <article class="vm"><h2>${esc(a.mission_title)}</h2><p>${esc(a.mission)}</p></article>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="sec-head"><h2>${esc(a.values_title)}</h2></div>
    <div class="values">${a.values.map((v) => `<article class="value">${icon('check')}<h3>${esc(v.title)}</h3><p>${esc(v.text)}</p></article>`).join('')}</div>
    <div class="note-box"><h2>${esc(a.audience_title)}</h2><p>${esc(a.audience_text)}</p></div>
  </div>
</section>
${ctaBand(C.home.cta_title, C.home.cta_text)}`;
  return page({ file: 'about.html', title: a.seo_title, description: a.seo_description, body });
}

function specializations() {
  const s = C.specs;
  const body = `${pageHead('', s.title, s.intro)}
<section class="section">
  <div class="wrap">
    <nav class="spec-index" aria-label="التخصصات">${s.items.map((x, i) => `<a href="#spec-${i + 1}">${icon(x.icon)}<span>${esc(x.title)}</span></a>`).join('')}</nav>
    <div class="specs">${s.items.map(specCard).join('')}</div>
    ${s.note ? `<div class="note-box"><p>${esc(s.note)}</p></div>` : ''}
  </div>
</section>
${ctaBand('تبحث عن برنامج غير مدرج؟', 'نصمّم برامج خاصة حسب احتياج جهتك. أرسل لنا الموضوع ونعدّ لك العرض.')}`;
  return page({ file: 'specializations.html', title: s.seo_title, description: s.seo_description, body });
}

function howWeWork() {
  const p = C.process;
  const body = `${pageHead('برامج مخصصة حسب الطلب', p.title, p.intro)}
<section class="section">
  <div class="wrap">
    ${stepsList(p.steps)}
  </div>
</section>
<section class="section tint">
  <div class="wrap two-col">
    <div>
      <h2>${esc(p.after_title)}</h2>
      <ul class="checks">${p.after_points.map((x) => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
    </div>
    <div>
      <h2>${esc(p.custom_title)}</h2>
      <div class="table-wrap"><table class="compare">
        <thead><tr><th scope="col"></th><th scope="col">برامجنا</th><th scope="col">الدورات المجدولة</th></tr></thead>
        <tbody>${p.custom_compare.map((r) => `<tr><th scope="row">${esc(r.label)}</th><td>${esc(r.ours)}</td><td>${esc(r.typical)}</td></tr>`).join('')}</tbody>
      </table></div>
    </div>
  </div>
</section>
${ctaBand(C.home.cta_title, C.home.cta_text)}`;
  return page({ file: 'design-your-program.html', title: p.seo_title, description: p.seo_description, body });
}

function contact() {
  const c = C.contact;
  const body = `${pageHead('', c.title, c.intro)}
<section class="section">
  <div class="wrap contact-grid">
    <div class="contact-cards">
      <a class="c-card c-wa" href="${waLink(S.whatsapp_message)}" target="_blank" rel="noopener">${icon('wa')}<span><strong>واتساب</strong><span dir="ltr">${esc(S.whatsapp_display)}</span></span></a>
      <a class="c-card" href="${mailLink()}">${icon('mail')}<span><strong>البريد الإلكتروني</strong><span dir="ltr">${esc(S.email)}</span></span></a>
      <a class="c-card" href="${telLink()}">${icon('phone')}<span><strong>اتصال هاتفي</strong><span dir="ltr">${esc(S.phone_display)}</span></span></a>
      <div class="c-card static">${icon('pin')}<span><strong>المقر</strong><span>${esc(S.country)}</span></span></div>
    </div>
    <div class="checklist">
      <h2>${esc(c.checklist_title)}</h2>
      <ul class="checks">${c.checklist.map((x) => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
      <a class="btn btn-gold" href="${waLink(S.whatsapp_message)}" target="_blank" rel="noopener">${icon('wa')} أرسل الطلب الآن</a>
      <p class="muted small">يفتح الزر واتساب برسالة جاهزة فيها هذه البنود، فتكملها وترسلها.</p>
    </div>
  </div>
</section>`;
  return page({ file: 'contact.html', title: c.seo_title, description: c.seo_description, body });
}

function legal(kind) {
  const L = C.legal;
  const t = L[kind + '_title'];
  const body = `${pageHead('', t, '')}
<section class="section"><div class="wrap prose narrow">
  <p class="muted small">آخر تحديث: <time datetime="${esc(L[kind + '_updated'])}">${esc(L[kind + '_updated'])}</time></p>
  ${paras(L[kind])}
  <p>للاستفسار: <a href="mailto:${esc(S.email)}" dir="ltr">${esc(S.email)}</a></p>
</div></section>`;
  return page({ file: kind + '.html', title: `${t} | ${S.site_name}`, description: `${t} — ${S.legal_name}`, body });
}

function notFound() {
  const body = `${pageHead('خطأ 404', 'الصفحة غير موجودة', 'ربما تغيّر الرابط أو حُذفت الصفحة.')}
<section class="section"><div class="wrap center"><a class="btn" href="index.html">العودة إلى الرئيسية</a></div></section>`;
  return page({ file: '404.html', title: `الصفحة غير موجودة | ${S.site_name}`, description: S.description, body });
}

/* ---------- write ---------- */
function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
copyDir(path.join(ROOT, 'src', 'assets'), path.join(OUT, 'assets'));
if (process.argv.includes('--no-admin') === false) copyDir(path.join(ROOT, 'admin'), path.join(OUT, 'admin'));

const pages = {
  'index.html': home(), 'about.html': about(), 'specializations.html': specializations(),
  'design-your-program.html': howWeWork(), 'contact.html': contact(),
  'privacy.html': legal('privacy'), 'terms.html': legal('terms'), '404.html': notFound(),
};
for (const [f, html] of Object.entries(pages)) fs.writeFileSync(path.join(OUT, f), html);

const base = S.site_url.replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(pages).filter((f) => f !== '404.html').map((f) => `  <url><loc>${base}/${f === 'index.html' ? '' : f}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${base}/sitemap.xml\n`);
console.log(`Built ${Object.keys(pages).length} pages, ${totalCountries} destinations -> dist/`);
