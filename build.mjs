// Static site generator for karmashawky.com — zero dependencies.
// Usage: node build.mjs   → writes ./dist (upload dist/ to Hostinger public_html)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
const rd = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const readDir = (d) =>
  fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.json') && !f.startsWith('_')).map((f) => rd(`${d}/${f}`)) : [];

const jsonIn = (d) => fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.json') && !f.startsWith('_')).map((f) => [f.slice(0, -5), rd(`${d}/${f}`)]);
const site = { ...Object.assign({}, ...jsonIn('content/site').map(([, v]) => v)), ...rd('content/settings.json') };
const clients = rd('content/clients.json');
const cases = readDir('content/case-studies').sort((a, b) => a.order - b.order);
const insights = readDir('content/insights').sort((a, b) => a.order - b.order);
const snapshots = rd('content/snapshots.json');
const websites = rd('content/websites.json');
const funnels = Object.fromEntries(jsonIn('content/funnels'));
const resources = readDir('content/resources').sort((a, b) => (a.order || 0) - (b.order || 0));
const ads = readDir('content/ads').sort((a, b) => a.order - b.order);
const refs = readDir('content/references').sort((a, b) => a.order - b.order);
const extra = readDir('content/pages').sort((a, b) => (a.order || 0) - (b.order || 0));
const colFolder = (t) => (site.collections[t] ? site.collections[t].folder : null);
const extraUrl = (l, p) => (p.type === 'page' ? url(l, p.slug) : url(l, colFolder(p.type), p.slug));
const extraKey = (p) => (p.type === 'page' ? p.slug : `${colFolder(p.type)}/${p.slug}`);
const LANGS = ['ar', 'en'];
const BASE = site.siteUrl.replace(/\/$/, '');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const T = (o, l) => (o && typeof o === 'object' && !Array.isArray(o) && (l in o) ? o[l] : o);
const url = (l, ...p) => `/${l}/${p.length ? p.join('/') + '/' : ''}`;
const other = (l) => (l === 'ar' ? 'en' : 'ar');
const client = (id) => clients.find((c) => c.id === id);
const publicRole = (c, l) => {
  const r = T(c.role, 'en');
  return /to confirm/i.test(r) ? (l === 'ar' ? 'التسويق' : 'Marketing') : T(c.role, l);
};

// ---------- doodles ----------
const ico = {
  arrow: '<svg class="arr" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  crown: '<svg class="doodle d-crown" viewBox="0 0 64 56" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 46 4 16l16 14L32 8l12 22 16-14-2 30z"/><circle cx="4" cy="12" r="3"/><circle cx="32" cy="5" r="3"/><circle cx="60" cy="12" r="3"/></svg>',
  bars: '<svg class="doodle d-bars" viewBox="0 0 90 90" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 80h78"/><rect x="12" y="52" width="14" height="28" fill="#E9C34E"/><rect x="34" y="38" width="14" height="42" fill="#E9C34E"/><rect x="56" y="22" width="14" height="58" fill="#C8BBA5"/><path d="M10 40 36 24l14 8 28-22m0 0h-14m14 0v14"/></svg>',
  swirl: '<svg class="d-swirl" viewBox="0 0 170 70" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 50c30 14 50-34 24-34-22 0-10 40 38 36 34-3 64-14 92-28m0 0-18-2m18 2-10 14"/></svg>',
  plane: '<svg class="plane" viewBox="0 0 120 60" fill="none" stroke="#292820" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="m4 28 108-22-30 48-22-16-12 14-4-18z M42 36 112 6"/></svg>',
  cal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
  heroIcons: {
    calendar: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="9" width="36" height="33" rx="5"/><path d="M15 5v8M33 5v8M6 19h36"/><path d="M15 26h4M22 26h4M29 26h4M15 33h4M22 33h4M29 33h4"/></svg>',
    globe: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="24" r="18"/><ellipse cx="24" cy="24" rx="8" ry="18"/><path d="M6 24h36M9 14h30M9 34h30"/></svg>',
    chart: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 42h36"/><rect x="9" y="29" width="7" height="13"/><rect x="20" y="22" width="7" height="20"/><rect x="31" y="14" width="7" height="28"/><path d="M9 20l9-8 7 4 12-10M30 6h7v7"/></svg>',
  },
  bitIcons: {
    chart: '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect x="8" y="36" width="10" height="20" rx="2" fill="#C8BBA5" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="24" y="26" width="10" height="30" rx="2" fill="#E9C34E" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="40" y="14" width="10" height="42" rx="2" fill="#E9C34E" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 26l16-12 10 6 20-14m0 0h-9m9 0v9" fill="none" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bulb: '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 8a14 14 0 0 0-8 25c2 2 3 4 3 7h10c0-3 1-5 3-7a14 14 0 0 0-8-25z" fill="#E9C34E" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 46h10M28 51h8" fill="none" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 1v3M12 14l2 2M52 14l-2 2M5 30h3M56 30h3" fill="none" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    rocket: '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 6c8 6 12 16 10 28H22C20 22 24 12 32 6z" fill="#F4E9D6" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="24" r="4" fill="#E9C34E" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 34l-8 8 4 2 4-4M42 34l8 8-4 2-4-4" fill="#E9C34E" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 38h8l-4 14z" fill="#E9C34E" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    coffee: '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M12 26h34v12a12 12 0 0 1-12 12H24A12 12 0 0 1 12 38z" fill="#F4E9D6" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 30h4a6 6 0 0 1 0 12h-5" fill="none" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 22c0-6 4-6 4-12M32 22c0-6 4-6 4-12" fill="none" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 56h42" fill="none" stroke="#292820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 32h34" fill="none" stroke="#E9C34E" stroke-width="5"/></svg>',
  },
  statIcons: {
    smile: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="19" fill="currentColor"/><circle cx="17" cy="20" r="2.6" fill="#292820"/><circle cx="31" cy="20" r="2.6" fill="#292820"/><path d="M14 28c3 7 17 7 20 0" fill="none" stroke="#292820" stroke-width="3" stroke-linecap="round"/></svg>',
    rocket: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 4c7 5 10 13 8 24H16C14 17 17 9 24 4z" fill="currentColor"/><circle cx="24" cy="18" r="3.4" fill="#292820"/><path d="M16 28l-7 7 3 1.6 3.4-3.4M32 28l7 7-3 1.6-3.4-3.4M21 31h6l-3 12z" fill="currentColor"/></svg>',
    chart: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><rect x="6" y="28" width="8" height="14" rx="2" fill="currentColor"/><rect x="18" y="20" width="8" height="22" rx="2" fill="currentColor"/><rect x="30" y="10" width="8" height="32" rx="2" fill="currentColor"/><path d="M6 20l12-9 8 5 14-10m0 0h-8m8 0v8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    monitor: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><rect x="5" y="7" width="38" height="25" rx="4" fill="currentColor"/><path d="M17 42h14M24 32v10" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><path d="M13 22l5-5 5 4 8-8" fill="none" stroke="#292820" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  cup: '<svg class="cup" viewBox="0 0 120 160" aria-hidden="true" focusable="false"><ellipse cx="60" cy="22" rx="40" ry="9" fill="#292820"/><rect x="28" y="12" width="64" height="14" rx="6" fill="#3a382d"/><path d="M26 28h68l-9 118a8 8 0 0 1-8 7H43a8 8 0 0 1-8-7z" fill="#FBF6EA"/><path d="M30 60h60l-2 34H32z" fill="#E9C34E"/></svg>',
  social: {
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2.2 2.2 0 0 1 4.4 0V17M12 10v7"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 8H14a2 2 0 0 0-2 2v2.5h3.5l-.5 3h-3V21h-3v-5.5H6v-3h3V10a5 5 0 0 1 5-5h1.5z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r=".6"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  },
  spark: '<svg class="doodle d-spark" viewBox="0 0 40 40" aria-hidden="true" focusable="false" fill="none" stroke="#E9C34E" stroke-width="3.4" stroke-linecap="round"><path d="M6 10l10 4M4 24l11-2M22 4l4 10"/></svg>',
  heart: '<svg class="doodle d-heart" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.6A4.5 4.5 0 0 1 20 10c0 5.800-8 11-8 11z" fill="#292820"/></svg>',
  logoImg: '<img src="/images/logo.png" alt="" width="44" height="44">',
};

// ---------- visuals ----------
function funnelSVG(v, l) {
  const n = v.steps.length, W = 640, rowH = 54, gap = 8, H = n * (rowH + gap);
  const cols = ['#E9C34E', '#C8BBA5', '#E9C34E', '#C8BBA5', '#292820'];
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T(v.title, l))}">`;
  v.steps.forEach((st, i) => {
    const w = W - i * ((W - 200) / Math.max(1, n - 1));
    const x = (W - w) / 2, y = i * (rowH + gap);
    const fill = cols[i % cols.length];
    const txt = fill === '#292820' ? '#F4E9D6' : '#292820';
    s += `<rect x="${x}" y="${y}" width="${w}" height="${rowH}" rx="14" fill="${fill}"/><text x="${W / 2}" y="${y + rowH / 2 + 6}" text-anchor="middle" font-size="19" fill="${txt}">${esc(T(st, l))}</text>`;
  });
  return s + '</svg>';
}
function treeSVG(v, l) {
  const b = v.branches, W = 640, colW = W / b.length;
  const H = 250;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T(v.title, l))}">`;
  s += `<rect x="${W / 2 - 100}" y="6" width="200" height="44" rx="14" fill="#292820"/><text x="${W / 2}" y="34" text-anchor="middle" font-size="18" fill="#F4E9D6">${esc(T(v.root, l))}</text>`;
  b.forEach((br, i) => {
    const cx = colW * i + colW / 2;
    s += `<path d="M${W / 2} 50 V70 H${cx} V90" fill="none" stroke="#C8BBA5" stroke-width="3"/>`;
    s += `<rect x="${cx - 80}" y="90" width="160" height="42" rx="12" fill="#E9C34E"/><text x="${cx}" y="116" text-anchor="middle" font-size="16" fill="#292820">${esc(T(br.t, l))}</text>`;
    br.c.forEach((c, j) => {
      const y = 160 + j * 46;
      s += `<path d="M${cx} 132 V${y + 18}" fill="none" stroke="#C8BBA5" stroke-width="2" stroke-dasharray="4 4"/><rect x="${cx - 62}" y="${y}" width="124" height="36" rx="10" fill="#C8BBA5"/><text x="${cx}" y="${y + 23}" text-anchor="middle" font-size="14" fill="#292820">${esc(T(c, l))}</text>`;
    });
  });
  return s + '</svg>';
}
function journeyHTML(v, l) {
  return `<ol class="journey" aria-label="${esc(T(v.title, l))}">${v.stages
    .map((s) => `<li><b>${esc(T(s.t, l))}</b><span>${esc(T(s.d, l))}</span></li>`)
    .join('')}</ol>`;
}
function tableHTML(v, l) {
  const cell = (x) => esc(T(x, l));
  return `<div class="tbl"><table><thead><tr>${v.cols.map((c) => `<th scope="col">${cell(c)}</th>`).join('')}</tr></thead><tbody>${v.rows.map((r) => `<tr>${r.cells.map((x, i) => (i === 0 ? `<th scope="row">${cell(x)}</th>` : `<td>${cell(x)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function visual(v, l, src) {
  const inner = v.type === 'funnel' ? funnelSVG(v, l) : v.type === 'tree' ? treeSVG(v, l) : v.type === 'table' ? tableHTML(v, l) : journeyHTML(v, l);
  const cap = v.type === 'table' ? `${T(site.work.source, l)}: ${src ? T(src, l) : ''}` : T(site.work.illustrative, l);
  return `<figure class="viz"><h3>${esc(T(v.title, l))}</h3>${inner}<figcaption>${esc(cap)}</figcaption></figure>`;
}

// ---------- layout ----------
function layout(l, key, { title, desc, body, ld = [], altPath, ogType = 'website', noindex = false }) {
  const dir = l === 'ar' ? 'rtl' : 'ltr';
  const canon = `${BASE}${altPath[l]}`;
  const isCur = (...ks) => ks.some((k) => key === k || key.startsWith(k + '/'));
  const A = (href, label, cur) => `<a href="${href}"${cur ? ' aria-current="page"' : ''}>${esc(T(label, l))}</a>`;
  const dd = (label, items, active) => `<div class="dd"><button class="dd-btn" type="button" aria-expanded="false" aria-haspopup="true"${active ? ' data-active="1"' : ''}>${esc(T(label, l))}</button><div class="dd-menu">${items.join('')}</div></div>`;
  const workSub = ['work/websites', 'work/ads', 'work/clients', 'work/references'];
  const nav = [
    dd(site.nav.services, [A(url(l, 'services'), site.nav.servicesAll, key === 'services'), A(url(l, 'consulting'), site.nav.consulting, key === 'consulting'), A(url(l, 'marketing-management'), site.nav.management, key === 'marketing-management')], isCur('services', 'consulting', 'marketing-management')),
    dd(site.nav.work, [A(url(l, 'work'), site.work.sub.cases, key === 'work' || (key.startsWith('work/') && !workSub.includes(key))), A(url(l, 'work', 'websites'), site.nav.websites, key === 'work/websites'), A(url(l, 'work', 'ads'), site.work.sub.ads, key === 'work/ads'), A(url(l, 'work', 'clients'), site.work.sub.clients, key === 'work/clients')], key.startsWith('work')),
    A(url(l, 'about'), site.nav.about, key === 'about'),
    A(url(l, 'insights'), site.nav.insights, isCur('insights')),
    ...(resources.length ? [A(url(l, 'resources'), site.nav.resources, isCur('resources'))] : []),
    A(url(l, 'contact'), site.nav.contact, key === 'contact'),
  ].join('');
  const ga = (site.analytics && site.analytics.ga4) || '';
  const px = (site.analytics && site.analytics.metaPixel) || '';
  const clarity = (site.analytics && site.analytics.clarity) || '';
  const KS = JSON.stringify({
    lang: l, px, endpoint: site.forms.endpoint || '', sheets: site.forms.sheetsWebhook || '', ga4: ga, clarity, thanks: url(l, 'thank-you'),
    wa: (site.links.whatsapp || '').replace(/\D/g, ''), booking: site.booking.mode === 'calendar' ? site.booking.bookingUrl : '',
    waText: l === 'ar'
      ? { general: 'مرحباً كارما، أود التواصل معك بخصوص عملي.', consulting: 'مرحباً كارما، أود الاستفسار عن الاستشارات التسويقية.', management: 'مرحباً كارما، أود الاستفسار عن إدارة التسويق الشهرية.', consultation: 'مرحباً كارما، أود حجز استشارة مجانية.', audit: 'مرحباً كارما، أود طلب مراجعة تسويقية.', proposal: 'مرحباً كارما، أود طلب عرض تعاون مخصّص.' }
      : { general: 'Hello Karma, I would like to get in touch about my business.', consulting: 'Hello Karma, I would like to ask about marketing consulting.', management: 'Hello Karma, I would like to ask about monthly marketing management.', consultation: 'Hello Karma, I would like to book a free consultation.', audit: 'Hello Karma, I would like to request a marketing audit.', proposal: 'Hello Karma, I would like to request a custom proposal.' },
    refLabel: l === 'ar' ? 'المرجع' : 'Ref',
    typeLabels: Object.fromEntries(Object.entries(site.form.types).map(([k, v]) => [k, T(v, l)])),
    err: { required: T(site.form.errRequired, l), email: T(site.form.errEmail, l), whatsapp: T(site.form.errWhatsapp, l), consent: T(site.form.errConsent, l), network: T(site.form.errNetwork, l), unconfigured: T(site.form.errUnconfigured, l) },
  }).replace(/</g, '\\u003c');
  const pxHead = px ? `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('consent','revoke');fbq('init','${esc(px)}');fbq('track','PageView');</script>` : '';
  const gaHead = ga
    ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(ga)}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});gtag('js',new Date());gtag('config','${esc(ga)}');</script>`
    : `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}</script>`;
  const clarityHead = clarity ? `<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "` + esc(clarity) + `");</script>` : '';
const consentBar = (ga || px)
    ? `<div class="consent" id="consent" role="dialog" aria-label="Cookies" hidden><p>${esc(T(site.cookie.text, l))} <a href="${url(l, 'privacy')}">${esc(T(site.footer.privacy, l))}</a></p><div><button type="button" class="btn sm" data-consent="accept">${esc(T(site.cookie.accept, l))}</button> <button type="button" class="btn sm ghost" data-consent="decline">${esc(T(site.cookie.decline, l))}</button></div></div>`
    : '';
  const soc = [['hub', 'All links'], ['linkedin', 'LinkedIn'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube']]
    .filter(([k]) => site.links[k])
    .map(([k, n]) => `<a href="${esc(site.links[k])}" rel="noopener" target="_blank">${n}</a>`)
    .join('') +
    (site.links.whatsapp ? `<a href="https://wa.me/${esc(site.links.whatsapp.replace(/\D/g, ''))}" rel="noopener" target="_blank">WhatsApp</a>` : '') +
    (site.links.email ? `<a href="mailto:${esc(site.links.email)}">Email</a>` : '');
  const resLink = resources.length ? `<a href="${url(l, 'resources')}">${esc(T(site.nav.resources, l))}</a>` : '';
  const fl = (k, lab) => `<a href="${url(l, k)}">${esc(T(lab, l))}</a>`;
  const footNav = [fl('about', site.nav.about), fl('work', site.nav.work), fl('services', site.nav.services), fl('insights', site.nav.insights), fl('contact', site.nav.contact)].join('') + (resources.length ? fl('resources', site.nav.resources) : '') + `<a href="${url(l, 'privacy')}">${esc(T(site.footer.privacy, l))}</a>`;
  const sIc = (href, key, lab, ext = true) => href ? `<a class="soc" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''} aria-label="${lab}">${key === 'wa' ? WA_SVG.replace('width="40" height="40"', 'width="22" height="22"') : ico.social[key]}</a>` : '';
  const socIcons = sIc(site.links.linkedin, 'linkedin', 'LinkedIn') + sIc(site.links.facebook, 'facebook', 'Facebook') + sIc(site.links.instagram, 'instagram', 'Instagram') + sIc(site.links.youtube, 'youtube', 'YouTube') + sIc(site.links.hub, 'link', 'All links') + sIc(site.links.whatsapp ? `https://wa.me/${site.links.whatsapp.replace(/\D/g, '')}` : '', 'wa', 'WhatsApp') + sIc(site.links.email ? `mailto:${site.links.email}` : '', 'mail', 'Email', false);
  const privacyLink = `<a href="${url(l, 'privacy')}">${esc(T(site.footer.privacy, l))}</a>`;
  const colLinks = Object.entries(site.collections).filter(([t]) => extra.some((p) => p.type === t)).map(([t, c]) => `<a href="${url(l, c.folder)}">${esc(T(c.title, l))}</a>`).join('') + resLink + privacyLink;
  return `<!doctype html>
<html lang="${l}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${canon}">
<link rel="alternate" hreflang="ar" href="${BASE}${altPath.ar}">
<link rel="alternate" hreflang="en" href="${BASE}${altPath.en}">
<link rel="alternate" hreflang="x-default" href="${BASE}${altPath[site.defaultLang]}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:locale" content="${l === 'ar' ? 'ar_EG' : 'en_US'}">
<meta property="og:image" content="${BASE}/images/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F4E9D6">
<link rel="icon" href="/images/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/images/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Kalam:wght@700&family=Aref+Ruqaa:wght@700&display=swap">
<link rel="stylesheet" href="/assets/css/style.css?v=8">
<script>document.documentElement.className+=' js';try{var t=localStorage.getItem('ks-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
${gaHead}
${pxHead}
${clarityHead}
<script>window.KS=${KS}</script>
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">${esc(T(site.ui.skip, l))}</a>
<header class="hdr"><div class="wrap">
  <a class="brand" href="${url(l)}" aria-label="${esc(T(site.name, l))}">${ico.logoImg}<span>${esc(T(site.name, l))}</span></a>
  <nav class="nav" id="nav" aria-label="Main">${nav}</nav>
  <div class="tools">
    <a class="btn sm nav-cta" href="${url(l, 'book')}" data-cta="header_book">${ico.cal}<span>${esc(T(site.nav.cta, l))}</span></a>
    <a class="pill-btn" href="${altPath[other(l)]}" hreflang="${other(l)}" lang="${other(l)}" data-track="language_switch" data-lang="${other(l)}">${esc(T(site.ui.lang, l))}</a>
    <button class="icon-btn" id="theme" type="button" aria-label="${esc(T(site.ui.theme, l))}">◐</button>
    <button class="icon-btn burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="${esc(T(site.ui.menu, l))}">☰</button>
  </div>
</div></header>
<main id="main">
${body}
</main>
<footer class="ftr"><div class="wrap ftr-in">
  <a class="brand" href="${url(l)}">${ico.logoImg}<span>${esc(T(site.name, l))}</span></a>
  <nav class="ftr-nav" aria-label="Footer">${footNav}</nav>
  <div class="ftr-soc">${socIcons}</div>
</div><div class="wrap"><small class="ftr-copy">© ${new Date().getFullYear()} ${esc(T(site.name, l))}. ${esc(T(site.footer.copy, l))}</small></div></footer>
${consentBar}
<script src="/assets/js/main.js?v=3" defer></script>
</body>
</html>`;
}

const pageHead = (title, lead) => `<section class="page-head"><div class="wrap"><h1>${esc(title)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}</div></section>`;
const breadcrumb = (l, items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: BASE + p })),
});
const personLD = (l) => {
  const sameAs = Object.entries(site.links).filter(([k, v]) => ['linkedin', 'facebook', 'instagram', 'youtube'].includes(k) && v).map(([, v]) => v);
  return {
    '@context': 'https://schema.org', '@type': 'Person', name: 'Karma Shawky', alternateName: site.name.ar,
    jobTitle: T(site.role, l), description: l === 'ar' ? 'مستشارة نمو واستراتيجية تسويق ومديرة تسويق وشريكة نمو للأعمال' : 'Growth and marketing strategy consultant, marketing manager and business growth partner', ...(site.links.email ? { email: site.links.email } : {}), ...(site.links.whatsapp ? { telephone: '+' + site.links.whatsapp } : {}), url: `${BASE}${url(l)}`, image: `${BASE}/images/karma-hero.webp`,
    knowsAbout: ['Growth strategy', 'Performance marketing', 'Meta Ads', 'Google Ads', 'Lead generation', 'Conversion rate optimization', 'CRM'],
    ...(sameAs.length ? { sameAs } : {}),
  };
};

const nm = (c, l) => (l === 'ar' ? c.nameAr : c.name);
const MK = { Egypt: { en: 'Egypt', ar: 'مصر' }, UAE: { en: 'UAE', ar: 'الإمارات' }, KSA: { en: 'Saudi Arabia', ar: 'السعودية' }, Jordan: { en: 'Jordan', ar: 'الأردن' } };
const markets = (c, l) => c.markets.map((m) => T(MK[m], l)).join(' · ');
function logoItem(c, l) {
  const pic = c.logo
    ? `<img src="${c.logo}" width="120" height="120" loading="lazy" alt="${esc(nm(c, l))}">`
    : `<div class="wm" aria-hidden="true">${esc(nm(c, l))}</div>`;
  const cap = c.logo ? `<figcaption>${esc(nm(c, l))}<small>${esc(T(c.industry, l))}${c.markets.length ? ' · ' + esc(markets(c, l)) : ''}</small></figcaption>` : '';
  return `<figure class="logo${c.tier === 'featured' ? ' hot' : ''}">${pic}${cap}</figure>`;
}
const logoGrid = (l, list) => `<div class="logos">${list.map((c) => logoItem(c, l)).join('')}</div>`;
const logoMarquee = (l, list) => {
  const group = list.map((c) => c.logo ? `<img src="${c.logo}" width="72" height="72" loading="lazy" alt="${esc(nm(c, l))}">` : `<span class="mq-word">${esc(nm(c, l))}</span>`).join('');
  return `<div class="marquee" role="presentation"><div class="marquee-track"><div class="mq-group">${group}</div><div class="mq-group" aria-hidden="true">${group}</div></div></div>`;
};
const PAL = ['#E9C34E', '#C8BBA5', '#E4D2A1', '#F3DFA9'];
const siteIcon = (w, i) => `<span class="sico" style="background:${PAL[i % PAL.length]}" aria-hidden="true">${esc(T(w.name, 'en').trim().charAt(0))}</span>`;
const siteMark = (w, i) => (w.logo ? `<img src="${w.logo}" width="40" height="40" loading="lazy" alt="">` : siteIcon(w, i));
const sitesIcons = (l, list) => `<div class="sites">${list.map((w, i) => `<a class="site-chip" href="${esc(w.url)}" target="_blank" rel="noopener">${siteMark(w, i)}<span><b>${esc(T(w.name, l))}</b><small dir="ltr">${esc(w.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</small></span></a>`).join('')}</div>`;
const subnav = (l, active) => `<nav class="subnav" aria-label="${esc(T(site.nav.work, l))}">${[['', 'cases'], ['websites', 'websites'], ['ads', 'ads'], ['clients', 'clients']].concat(refs.length ? [['references', 'references']] : []).map(([p, k]) => `<a href="${p ? url(l, 'work', p) : url(l, 'work')}"${k === active ? ' aria-current="page"' : ''}>${esc(T(site.work.sub[k], l))}</a>`).join('')}</nav>`;
const brandN = Math.floor(clients.length / 10) * 10;
// Case number in display order (results first, then concepts) — Nahid-style "Case 01".
const caseOrder = [...cases.filter((c) => c.kind === 'results'), ...cases.filter((c) => c.kind === 'concept')];
const caseNum = (c) => String(caseOrder.indexOf(c) + 1).padStart(2, '0');
// Nahid-style case card: screenshot on top, field pill + Case NN, big result headline,
// metric subline, up to 3 metric pills, "Read case study" link. NO logos anywhere.
function caseCard(c, l) {
  const cl = client(c.clientId);
  const scr = (c.screens && c.screens[0]) ? c.screens[0] : null;
  const cap = scr && scr.caption ? T(scr.caption, l) : '';
  const num = l === 'ar' ? `دراسة ${caseNum(c)}` : `Case ${caseNum(c)}`;
  const top = scr
    ? `<img src="${scr.src}" loading="lazy" alt="${esc(cap)}">`
    : (c.kind === 'results' && c.results[0] ? `<span class="nc-noval">${esc(T(c.results[0].v, l))}</span>` : `<span class="nc-word">${esc(nm(cl, l))}</span>`);
  const pills = c.kind === 'results' ? c.results.slice(0, 3).map((r) => `<span class="nc-pill2"><b>${esc(T(r.v, l))}</b> ${esc(T(r.l, l))}</span>`).join('') : '';
  return `<a class="ncard" href="${url(l, 'work', c.slug)}">
  <span class="nc-img">${top}</span>
  <span class="nc-body">
  <span class="nc-row"><span class="nc-pill"><i></i>${esc(T(c.tag, l))}</span><span class="nc-num">${num}</span></span>
  <b class="nc-title">${esc(T(c.title, l))}</b>
  <small class="nc-sub">${esc(T(c.summary, l))}</small>
  ${cap ? `<span class="nc-cap">${esc(cap)}</span>` : ''}
  ${pills ? `<span class="nc-pills">${pills}</span>` : ''}
  <span class="nc-more">${esc(T(site.work.readCase, l))} ${ico.arrow}</span></span></a>`;
}
function caseCardRich(c, l) {
  const cl = client(c.clientId), br = c.brief, L = site.home.caseLabels;
  return `<article class="rcase"><header class="rc-head">${cl.logo ? `<img class="rc-logo" src="${cl.logo}" width="48" height="48" loading="lazy" alt="">` : ''}<div><b>${esc(nm(cl, l))}</b><small>${esc(T(cl.industry, l))}</small></div></header>
  <div class="rc-rows"><div><span>${esc(T(L.problem, l))}</span><p>${esc(T(br.ch, l))}</p></div><div><span>${esc(T(L.did, l))}</span><p>${esc(T(br.did, l))}</p></div></div>
  <div class="rc-res"><span class="rc-res-h">${esc(T(L.result, l))}</span><div class="rc-kpis">${br.res.map((r) => `<div><b>${esc(T(r.v, l))}</b><small>${esc(T(r.l, l))}</small></div>`).join('')}</div></div>
  <a class="btn outline sm" href="${url(l, 'work', c.slug)}" data-cta="home_case_${c.slug}">${esc(T(L.read, l))} ${ico.arrow}</a></article>`;
}
function caseCardPlay(c, l) { return caseCard(c, l); }
function caseCards(l, kind, opts = {}) {
  return `<div class="cards${opts.feature ? ' feature-first' : ''}">${cases.filter((c) => !kind || c.kind === kind).map((c) => caseCard(c, l)).join('')}</div>`;
}

// ---------- lead forms ----------
const WA_SVG = '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
// No forms: every request goes through WhatsApp. This keeps the old call signature.
function formHTML(l, { id, type }) {
  const W = site.whatsapp, href = waHref();
  if (!href) return `<div class="wa-card nowa" id="${id}"><p>${esc(T(W.missing, l))}</p>${site.links.email ? `<a class="btn" href="mailto:${esc(site.links.email)}" data-contact="email">${esc(site.links.email)}</a>` : ''}</div>`;
  return `<a class="wa-card" id="${id}" href="${href}" target="_blank" rel="noopener" data-whatsapp="1" data-lead="${type}" data-cta="${type}_whatsapp"><span class="wa-ico">${WA_SVG}</span><span class="wa-txt"><b>${esc(T(W.cta, l))}</b><small>${esc(T(W.hint[type] || W.hint.general, l))}</small></span><span class="wa-go">${ico.arrow}</span></a>`;
}
const ctaBand = (l) => `<section class="cta-band"><svg class="cb-wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 60V28C140 -4 290 -4 440 22s300 34 440 10 230-28 320-14v42z" fill="currentColor"/></svg><div class="wrap cb-in"><div class="cb-copy"><h2 class="hand">${esc(T(site.home.ctaBandTitle, l))}</h2><p>${esc(T(site.home.ctaBandSub, l))}</p><div class="cta-row"><a class="btn dark" href="${url(l, 'book')}" data-cta="band_book">${esc(T(site.home.ctaBook, l))} ${ico.arrow}</a><a class="btn ghost dark-ghost" href="${url(l, 'audit')}" data-cta="band_audit">${esc(T(site.home.ctaAudit, l))}</a><a class="btn ghost dark-ghost" href="${url(l, 'proposal')}" data-cta="band_proposal">${esc(T(site.home.ctaProposal, l))}</a></div></div><div class="cb-art" aria-hidden="true">${ico.plane}<div class="cb-cup">${ico.cup}<img src="/images/logo.png" width="44" height="44" alt=""></div></div></div></section>`;
const finalCta = (l) => `<section class="cta-band"><svg class="cb-wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 60V28C140 -4 290 -4 440 22s300 34 440 10 230-28 320-14v42z" fill="currentColor"/></svg><div class="wrap cb-in"><div class="cb-copy"><h2 class="hand">${esc(T(site.home.finalTitle, l))}</h2><p>${esc(T(site.home.finalSub, l))}</p><div class="cta-row"><a class="btn dark" href="${url(l, 'book')}" data-cta="home_final_book">${esc(T(site.home.heroCtaPrimary, l))} ${ico.arrow}</a></div></div><div class="cb-art" aria-hidden="true">${ico.plane}<div class="cb-cup">${ico.cup}<img src="/images/logo.png" width="44" height="44" alt=""></div></div></div></section>`;
const faqBlock = (F, l) => `<h2>${esc(T(F.faqTitle, l))}</h2>${F.faq.map((q) => `<details><summary>${esc(T(q.q, l))}</summary><p>${esc(T(q.a, l))}</p></details>`).join('')}`;
const ulPlain = (arr, l) => `<ul class="plain big">${T(arr, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
const waHref = (extra = '') => (site.links.whatsapp ? `https://wa.me/${site.links.whatsapp.replace(/\D/g, '')}${extra}` : '');
const goldPhrase = (txt, phrase) => (phrase && txt.includes(phrase) ? esc(txt).replace(esc(phrase), `<span class="gold">${esc(phrase)}</span>`) : esc(txt));
const hlPhrase = (txt, phrase) => (phrase && txt.includes(phrase) ? esc(txt).replace(esc(phrase), `<mark>${esc(phrase)}</mark>`) : esc(txt));

// ---------- pages ----------
const pages = []; // {l,key,path,html}
const add = (l, key, p, html) => pages.push({ l, key, path: p, html });
const alt = (...p) => ({ ar: url('ar', ...p), en: url('en', ...p) });

for (const l of LANGS) {
  const H = site.home;
  // HOME
  {
    const S = site.services;
    const marketsN = new Set(clients.flatMap((c) => c.markets)).size;
    const fillT = (s) => String(s).replace('{brands}', brandN).replace('{markets}', marketsN).replace('{sites}', websites.length);
    const countBig = (s) => { const m = /^(\+?)(\d+)([\s\S]*)$/.exec(String(s)); return m ? `${esc(m[1])}<span class="count" data-count="${m[2]}">${m[2]}</span>${esc(m[3])}` : esc(s); };
    const body = `
<section class="hero">
  <div class="hr-in">
    <div class="hr-copy">
      <p class="hr-eyebrow">${esc(T(H.hello, l))}</p>
      <h1>${hlPhrase(T(H.positioning, l), T(H.highlight, l))}${ico.spark}</h1>
      <span class="hr-rule" aria-hidden="true"></span>
      <p class="hr-aud">${esc(T(H.heroAud, l))}</p>
      <p class="hr-note">${esc(T(H.heroNote, l))}</p>
      <div class="cta-row"><a class="btn gold" href="${url(l, 'book')}" data-cta="hero_book">${ico.cal}<span>${esc(T(H.heroCtaPrimary, l))}</span></a><a class="btn outline" href="#results" data-cta="hero_results"><span>${esc(T(H.heroCtaSecondary, l))}</span>${ico.arrow}</a></div>
    </div>
    <div class="hr-art">
      <div class="hr-orb" aria-hidden="true"></div>
      <img class="hr-photo" src="/images/karma-hero.webp" width="820" height="1020" alt="${esc(T(site.name, l))}, ${esc(T(site.role, l))}" fetchpriority="high">
    </div>
  </div>
</section>
<section class="sec" style="padding:0 0 3rem"><div class="wrap"><ul class="stats">${H.stats.map((s) => `<li><span class="st-ico">${ico.statIcons[s.icon] || ''}</span><span><b>${countBig(fillT(T(s.big, l)))}</b><small>${esc(fillT(T(s.small, l)))}</small></span></li>`).join('')}</ul></div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><h2 class="sec-title" style="text-align:center">${esc(T(H.selectedClients, l))}</h2>${logoMarquee(l, clients)}<p style="margin-top:1rem;text-align:center"><a class="btn ghost" href="${url(l, 'work', 'clients')}">${esc(T(H.allClients, l))} ${ico.arrow}</a></p></div></section>
<section class="sec alt"><div class="wrap">
  <h2 class="sec-title">${esc(T(H.pillarsTitle, l))}</h2>
  <p class="lead" style="margin-top:.6rem">${esc(T(H.offerLead, l))}</p>
  <div class="svc6">${H.offer.map((o) => `<article class="svc6-item"><span class="o-ico" aria-hidden="true">${esc(o.icon)}</span><h3>${esc(T(o.t, l))}</h3><p>${esc(T(o.d, l))}</p></article>`).join('')}</div>
</div></section>
<section class="sec alt"><div class="wrap">
  <h2 class="sec-title">${esc(T(H.sitesTitle, l))}</h2>
  <p class="lead" style="margin-top:.6rem">${esc(fillT(T(H.sitesLead, l)))}</p>
  <div class="grid2" style="margin-top:1.2rem">${websites.map((w, i) => `<a class="site-row" href="${esc(w.url)}" target="_blank" rel="noopener">${w.logo ? `<img src="${w.logo}" width="56" height="56" loading="lazy" alt="">` : `<span class="sico big" style="background:${PAL[i % PAL.length]}" aria-hidden="true">${esc(T(w.name, 'en').trim().charAt(0))}</span>`}<div><h3>${esc(T(w.name, l))}</h3><p>${esc(T(w.desc, l))}</p><small dir="ltr">${esc(w.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</small></div></a>`).join('')}</div>
</div></section>
<section class="sec" id="results"><div class="wrap">
  <h2 class="sec-title">${esc(T(H.casesTitle, l))}</h2>
  <p class="lead" style="margin-top:.6rem">${esc(T(H.casesLead, l))}</p>
  <div class="spend-badge"><span class="spend-num">${esc(T(H.totalSpend, l))}</span><span class="spend-txt"><b>${esc(T(H.totalSpendLabel, l))}</b><small>${esc(T(H.totalSpendNote, l))}</small></span></div>
  <div class="fw-cards">${['daro', 'december-800k', 'dtc-jewelry'].map((s) => { const c = cases.find((x) => x.slug === s); return c ? caseCardPlay(c, l) : ''; }).join('')}</div>
  <div class="proof">${H.proof.map((p) => `<div class="proof-card"><b>${esc(T(p.big, l))}${T(p.unit, l) ? ` <small>${esc(T(p.unit, l))}</small>` : ''}</b><p class="proof-who">${esc(T(p.who, l))}</p><p>${esc(T(p.text, l))}</p></div>`).join('')}</div>
  <p style="margin-top:1.4rem"><a class="btn ghost" href="${url(l, 'work')}">${esc(T(H.viewAllCases, l))} ${ico.arrow}</a></p>
</div></section>
<section class="sec alt"><div class="wrap">
  <h2 class="sec-title">${esc(T(H.sectorsTitle, l))}</h2>
  <p class="lead" style="margin-top:.6rem">${esc(T(H.sectorsLead, l))}</p>
  <div class="sectors">${H.sectors.map((g) => `<div class="sector"><div class="sec-ico" aria-hidden="true">${esc(g.icon)}</div><h3>${esc(T(g.t, l))}</h3><p>${esc(T(g.d, l))}</p>${T(g.case, l) ? `<p class="sec-case">${esc(T(g.case, l))}</p>` : ''}<p class="sec-all"><b>${esc(T(H.sectorsAll, l))}</b></p>${logoGrid(l, clients.filter((c) => c.group === g.id))}</div>`).join('')}</div>
</div></section>
<section class="sec"><div class="wrap">
  <h2 class="sec-title">${esc(T(H.approachTitle, l))}</h2>
  <p class="lead" style="margin-top:.6rem">${esc(T(H.approachLead, l))}</p>
  <ol class="visual-steps">${H.approach.map((s, i) => `<li><span class="vs-n">${i + 1}</span><b>${esc(T(s.t, l))}</b><span>${esc(T(s.d, l))}</span></li>`).join('')}</ol>
</div></section>
<section class="sec alt"><div class="wrap">
  <div class="about-simple">
    <h2 class="sec-title">${esc(T(H.aboutTitle, l))}</h2>
    <p class="prose" style="margin-top:.8rem">${esc(T(H.aboutText, l))}</p>
  </div>
</div></section>
${finalCta(l)}`;
    add(l, 'home', url(l), layout(l, 'home', {
      title: T(H.title, l), desc: T(H.description, l), body, altPath: alt(),
      ld: [personLD(l), { '@context': 'https://schema.org', '@type': 'WebSite', name: T(site.name, l), url: BASE + url(l), inLanguage: l }],
    }));
  }

  // ABOUT
  {
    const A = site.about;
    const body = `${pageHead(T(A.title, l), T(A.lead, l))}
<section class="sec" style="padding-top:0"><div class="wrap two">
  <div class="story">${T(A.story, l).map((p) => `<p>${esc(p)}</p>`).join('')}</div>
  <img src="/images/karma-thinking.webp" width="760" height="900" alt="${esc(T(site.name, l))}" loading="lazy">
</div></section>
<section class="sec alt"><div class="wrap"><h2 class="sec-title">${esc(T(A.principlesTitle, l))}</h2>
  <div class="grid2" style="margin-top:1.2rem">${A.principles.map((p) => `<div class="tile"><div class="em" aria-hidden="true">${p.emoji}</div><h3>${esc(T(p.t, l))}</h3><p>${esc(T(p.d, l))}</p></div>`).join('')}</div></div></section>
<section class="sec"><div class="wrap"><h2 class="sec-title">${esc(T(A.credsTitle, l))}</h2>
  <div class="grid3" style="margin-top:1.2rem">${A.creds.map((c) => `<div class="tile"><div class="em" aria-hidden="true">${c.emoji}</div><h3>${esc(T(c.t, l))}</h3><ul class="plain">${T(c.d, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></div></section>
<section class="sec"><div class="wrap"><h2 class="sec-title">${esc(T(A.expTitle, l))}</h2>
  <div class="exp">${A.exp.map((e) => `<div><b>${esc(T(e.t, l))}${e.y ? ' · ' + e.y : ''}</b><span>${esc(T(e.d, l))}</span></div>`).join('')}</div></div></section>
${ctaBand(l)}`;
    add(l, 'about', url(l, 'about'), layout(l, 'about', {
      title: `${T(A.title, l)} | ${T(site.name, l)}`, desc: T(A.description, l), body, altPath: alt('about'),
      ld: [personLD(l), breadcrumb(l, [[T(site.nav.about, l), url(l, 'about')]])],
    }));
  }

  // SERVICES
  {
    const S = site.services;
    const body = `${pageHead(T(S.title, l), T(S.lead, l))}
<section class="sec" style="padding-top:0"><div class="wrap pillar-list">${S.pillars.map((p, i) => `<article class="pl"><div class="pl-h"><span class="n">0${i + 1}</span><div><h2>${esc(T(p.t, l))}</h2><p class="lead">${esc(T(p.d, l))}</p></div></div>${ulPlain(p.items, l)}<a class="btn ghost sm" href="${url(l, p.href)}" data-cta="services_pillar_${p.k}">${esc(T(p.cta, l))}</a></article>`).join('')}</div></section>
<section class="sec alt"><div class="wrap"><h2 class="sec-title">${esc(T(S.capsTitle, l))}</h2><p class="lead" style="margin-top:.6rem">${esc(T(S.capsLead, l))}</p><ul class="caps">${T(S.caps, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></section>
${ctaBand(l)}`;
    add(l, 'services', url(l, 'services'), layout(l, 'services', {
      title: `${T(S.title, l)} | ${T(site.name, l)}`, desc: T(S.description, l), body, altPath: alt('services'),
      ld: [{ '@context': 'https://schema.org', '@type': 'ProfessionalService', name: T(site.name, l), url: BASE + url(l, 'services'), areaServed: ['Egypt', 'Saudi Arabia', 'United Arab Emirates', 'Kuwait', 'Qatar', 'Bahrain', 'Oman'], serviceType: S.pillars.map((p) => T(p.t, 'en')) }, breadcrumb(l, [[T(S.title, l), url(l, 'services')]])],
    }));
  }

  // WORK INDEX
  {
    const W = site.work;
    const hl = clients.filter((c) => c.tier === 'highlight');
    const groups = site.clientGroups.map((g) => `<h3 class="grp">${esc(T(g.t, l))}</h3>${logoGrid(l, clients.filter((c) => c.group === g.id))}`).join('');
    const gal = ads.filter((a) => !a.group).map((a) => `<a href="${a.image}" target="_blank" rel="noopener"><img src="${a.image}" width="1366" height="768" loading="lazy" alt="${esc(T(a.alt, l))}"></a>`).join('');
    const body = `${pageHead(T(W.title, l), T(W.lead, l))}
<div class="wrap">${subnav(l, 'cases')}</div>
<section class="sec" style="padding-top:0"><div class="wrap">
  <h2 class="sec-title">${esc(T(W.featured, l))}</h2><div style="height:1rem"></div>${caseCards(l, 'results')}
</div></section>
<section class="sec alt"><div class="wrap"><h2 class="sec-title">${esc(T(W.snapshotsTitle, l))}</h2><p class="lead" style="margin-top:.6rem">${esc(T(W.snapshotsNote, l))}</p>
  <div class="grid2" style="margin-top:1.2rem">${snapshots.map((s) => { const c = client(s.client); return `<div class="tile snap"><div class="snap-head">${c.logo ? `<img src="${c.logo}" width="44" height="44" loading="lazy" alt="">` : ''}<div><h3>${esc(nm(c, l))}</h3><small>${esc(s.platform)} · ${esc(T(s.period, l))}</small></div></div><div class="kpis">${s.metrics.map((m) => `<div><b>${esc(m.v)}</b><span>${esc(T(m.l, l))}</span>${m.c ? `<em>${esc(m.c)}</em>` : ''}</div>`).join('')}</div><p>${esc(T(s.note, l))}</p>${(s.shots || []).length ? `<div class="snap-shots">${s.shots.map((x) => `<a href="${x.src}" target="_blank" rel="noopener" title="${esc(T(W.shotsOpen, l))}"><img src="${x.src}" loading="lazy" alt="${esc(T(x.alt, l))}"></a>`).join('')}</div>` : ''}</div>`; }).join('')}</div></div></section>
<section class="sec"><div class="wrap"><div class="row-head"><h2 class="sec-title">${esc(T(W.sitesTitle, l))}</h2><a class="btn ghost" href="${url(l, 'work', 'websites')}">${esc(T(W.viewAll, l))} ${ico.arrow}</a></div>${sitesIcons(l, websites)}</div></section>
<section class="sec alt"><div class="wrap"><h2 class="sec-title">${esc(T(W.conceptsTitle, l))}</h2><div class="notice" style="margin-top:1rem">${esc(T(W.conceptsNote, l))}</div>${caseCards(l, 'concept')}</div></section>
<section class="sec alt"><div class="wrap"><h2 class="sec-title">${esc(T(W.highlights, l))}</h2>
  <div class="grid3" style="margin-top:1.2rem">${hl.map((c) => `<div class="tile hl">${c.logo ? `<img class="hl-logo" src="${c.logo}" width="64" height="64" loading="lazy" alt="">` : ''}<span class="chip">${esc(T(c.industry, l))}</span><h3>${esc(nm(c, l))}</h3><p><b>${esc(T(W.role, l))}:</b> ${esc(publicRole(c, l))}${c.markets.length ? ' · ' + esc(markets(c, l)) : ''}</p>${c.services.length ? `<div class="tags" style="margin-top:.6rem">${c.services.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}</div>`).join('')}</div></div></section>
<section class="sec"><div class="wrap"><h2 class="sec-title">${esc(T(W.clients, l))}</h2>${groups}</div></section>
<section class="sec alt"><div class="wrap"><h2 class="sec-title">${esc(T(W.gallery.title, l))}</h2><p class="lead" style="margin-top:.6rem">${esc(T(W.gallery.note, l))}</p><div class="gallery">${gal}</div><p style="margin-top:1.2rem"><a class="btn ghost" href="${url(l, 'work', 'ads')}">${esc(T(W.viewAll, l))} ${ico.arrow}</a></p></div></section>`;
    add(l, 'work', url(l, 'work'), layout(l, 'work', {
      title: `${T(W.title, l)} | ${T(site.name, l)}`, desc: T(W.description, l), body, altPath: alt('work'),
      ld: [breadcrumb(l, [[T(W.title, l), url(l, 'work')]])],
    }));

    // CASE PAGES: consulting structure (context, challenge, thinking, role, execution, impact, lessons)
    for (const c of cases) {
      const cl = client(c.clientId);
      const S7 = W.sections7, secs = c.sections, isRes = c.kind === 'results', lay = c.layout || 'concept';
      const L2 = (k) => T(secs[k], l);
      const ul = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
      const para = (v) => `<p>${esc(v)}</p>`;
      const tags = (arr) => `<span class="tags">${arr.map((x) => `<span>${esc(x)}</span>`).join('')}</span>`;
      const tbl = c.visuals.find((v) => v.type === 'table');
      const dg = c.visuals.filter((v) => v.type !== 'table');
      const sec = (id, title, inner) => `<section class="cs-sec" id="${id}"><h2>${esc(title)}</h2><div>${inner}</div></section>`;
      const shots = (c.screens || []).length ? `<h3 class="sub">${esc(T(W.screens, l))}</h3><div class="shots">${c.screens.map((s) => `<figure class="shot"><a href="${s.src}" target="_blank" rel="noopener"><img src="${s.src}" loading="lazy" alt="${esc(T(s.alt, l))}"></a><figcaption>${esc(T(s.caption, l))}</figcaption></figure>`).join('')}</div>` : '';
      const kpis = isRes ? `<div class="kpis big">${c.results.map((r) => `<div><b>${esc(T(r.v, l))}</b><span>${esc(T(r.l, l))}</span></div>`).join('')}</div>` : '';
      const S = {
        context: sec('context', T(S7.context, l), para(L2('overview')) + `<p class="muted">${esc(L2('industry'))}</p>`),
        challenge: sec('challenge', T(S7.challenge, l), para(L2('challenge')) + para(L2('problem'))),
        thinking: sec('thinking', T(S7.thinking, l), para(L2('approach')) + ul(L2('strategy')) + (dg[0] ? visual(dg[0], l, c.source) : '')),
        role: sec('role', T(S7.role, l), para(T(c.role, l))),
        execution: sec('execution', T(S7.execution, l), ul(L2('execution')) + `<h3 class="sub">${esc(T(W.campaignH, l))}</h3>` + ul(L2('campaign')) + `<h3 class="sub">${esc(T(W.creativeH, l))}</h3>` + ul(L2('creative')) + (dg[1] ? visual(dg[1], l, c.source) : '')),
        impact: isRes ? sec('impact', T(S7.impact, l), kpis + para(L2('impact')) + (tbl ? visual(tbl, l, c.source) : '') + shots) : sec('impact', T(S7.impactConcept, l), para(L2('impact'))),
        lessons: sec('lessons', T(S7.lessons, l), ul(L2('learnings'))),
      };
      const orders = { data: ['context', 'impact', 'challenge', 'thinking', 'role', 'execution', 'lessons'], story: ['context', 'challenge', 'impact', 'thinking', 'role', 'execution', 'lessons'] };
      const parts = (orders[lay] || ['context', 'challenge', 'thinking', 'role', 'execution', 'impact', 'lessons']).map((k) => S[k]).join('');
      const F = W.facts;
      const factRows = [[F.client, esc(T(cl.industry, l))]]
        .concat(cl.markets.length ? [[F.market, esc(markets(cl, l))]] : [])
        .concat(isRes ? [[F.period, esc(T(c.period, l))], [F.channels, c.channels ? tags(T(c.channels, l)) : ''], [F.source, esc(T(c.source, l))]] : []);
      const factsHTML = `<dl class="cs-facts">${factRows.map(([k, v]) => `<div><dt>${esc(T(k, l))}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
      const others = cases.filter((x) => x.slug !== c.slug);
      const body = `<section class="page-head cs-head lay-${lay}"><div class="wrap">
  <a href="${url(l, 'work')}" class="back">${l === 'ar' ? '→' : '←'} ${esc(T(W.back, l))}</a>
  <p style="margin-top:1rem"><span class="chip">${esc(T(c.tag, l))}</span></p>
  <h1>${esc(T(c.title, l))}</h1><p class="lead">${esc(T(c.summary, l))}</p>
  ${lay === 'report' ? '' : factsHTML}
  ${c.brief ? `<div class="cs-brief"><div><span>${esc(T(site.home.caseLabels.problem, l))}</span><p>${esc(T(c.brief.ch, l))}</p></div><div><span>${esc(T(site.home.caseLabels.did, l))}</span><p>${esc(T(c.brief.did, l))}</p></div><div class="cb-res"><span>${esc(T(site.home.caseLabels.result, l))}</span><div class="rc-kpis">${c.brief.res.map((r) => `<div><b>${esc(T(r.v, l))}</b><small>${esc(T(r.l, l))}</small></div>`).join('')}</div></div><p class="cb-take">${esc(T(c.brief.take, l))}</p></div>` : ''}
  ${isRes ? '' : `<div class="notice concept">${esc(T(W.conceptBanner, l))}</div>`}</div></section>
<section class="sec" style="padding-top:0"><div class="wrap cs-body lay-${lay}">${lay === 'report' ? `<aside class="cs-aside">${factsHTML}</aside>` : ''}<div class="cs-main">${parts}</div></div></section>
<section class="sec alt"><div class="wrap"><h2 class="sec-title">${esc(T(W.next, l))}</h2><div class="cards" style="margin-top:1.2rem">${others.map((o) => caseCard(o, l)).join('')}</div></div></section>
${ctaBand(l)}`;
      add(l, `work/${c.slug}`, url(l, 'work', c.slug), layout(l, `work/${c.slug}`, {
        title: `${T(c.title, l)} | ${T(site.name, l)}`, desc: T(c.summary, l), body, altPath: alt('work', c.slug), ogType: 'article',
        ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: T(c.title, l), description: T(c.summary, l), inLanguage: l, author: { '@type': 'Person', name: 'Karma Shawky' }, image: `${BASE}/images/og-image.jpg`, mainEntityOfPage: BASE + url(l, 'work', c.slug) },
          breadcrumb(l, [[T(W.title, l), url(l, 'work')], [T(c.title, l), url(l, 'work', c.slug)]])],
      }));
    }
  }

  // INSIGHTS
  {
    const I = site.insights;
    const body = `${pageHead(T(I.title, l), T(I.lead, l))}
<section class="sec" style="padding-top:0"><div class="wrap"><div class="grid3">${insights.map((a) => `<a class="tile art-card" href="${url(l, 'insights', a.slug)}"><div class="em" aria-hidden="true">${a.emoji}</div><h3>${esc(T(a.title, l))}</h3><p>${esc(T(a.summary, l))}</p><p style="margin-top:.6rem;font-weight:800">${esc(T(I.read, l))} · ${a.min} ${esc(T(I.min, l))}</p></a>`).join('')}</div></div></section>`;
    add(l, 'insights', url(l, 'insights'), layout(l, 'insights', {
      title: `${T(I.title, l)} | ${T(site.name, l)}`, desc: T(I.description, l), body, altPath: alt('insights'),
      ld: [breadcrumb(l, [[T(I.title, l), url(l, 'insights')]])],
    }));
    for (const a of insights) {
      const body2 = `<section class="page-head"><div class="wrap"><a href="${url(l, 'insights')}" style="font-weight:800">${l === 'ar' ? '→' : '←'} ${esc(T(I.back, l))}</a><h1 style="margin-top:1rem">${esc(T(a.title, l))}</h1></div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><article class="prose">${T(a.body, l).map((p) => `<p>${esc(p)}</p>`).join('')}</article></div></section>`;
      add(l, `insights/${a.slug}`, url(l, 'insights', a.slug), layout(l, `insights/${a.slug}`, {
        title: `${T(a.title, l)} | ${T(site.name, l)}`, desc: T(a.summary, l), body: body2, altPath: alt('insights', a.slug), ogType: 'article',
        ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: T(a.title, l), description: T(a.summary, l), inLanguage: l, author: { '@type': 'Person', name: 'Karma Shawky' }, image: `${BASE}/images/og-image.jpg` },
          breadcrumb(l, [[T(I.title, l), url(l, 'insights')], [T(a.title, l), url(l, 'insights', a.slug)]])],
      }));
    }
  }

  // FREE RESOURCES (content/resources/*.json): pages appear only when at least one resource exists
  if (resources.length) {
    const Rs = site.resources;
    const blk = (bk) => bk.type === 'list' ? `<section class="blk"><h2>${esc(T(bk.h, l))}</h2><ul>${T(bk.items, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`
      : bk.type === 'faq' ? `<section class="blk"><h2>${l === 'ar' ? 'أسئلة شائعة' : 'FAQ'}</h2>${bk.items.map((f) => `<details><summary>${esc(T(f.q, l))}</summary><p>${esc(T(f.a, l))}</p></details>`).join('')}</section>`
      : `<section class="blk"><h2>${esc(T(bk.h, l))}</h2><p>${esc(T(bk.p, l))}</p></section>`;
    const idx = `${pageHead(T(Rs.title, l), T(Rs.lead, l))}<section class="sec" style="padding-top:0"><div class="wrap"><div class="grid3">${resources.map((r) => `<a class="tile art-card" href="${url(l, 'resources', r.slug)}"><span class="chip">${esc(T(Rs.kinds[r.kind] || Rs.kinds.guide, l))}</span><h3>${esc(T(r.title, l))}</h3><p>${esc(T(r.summary, l))}</p><p class="more" style="margin-top:.6rem">${esc(T(Rs.open, l))} ${ico.arrow}</p></a>`).join('')}</div></div></section>`;
    add(l, 'resources', url(l, 'resources'), layout(l, 'resources', { title: `${T(Rs.title, l)} | ${T(site.name, l)}`, desc: T(Rs.description, l), body: idx, altPath: alt('resources'), ld: [breadcrumb(l, [[T(Rs.title, l), url(l, 'resources')]])] }));
    for (const r of resources) {
      const ext = /^https?:/.test(r.file || '');
      const dl = r.file ? `<a class="btn" href="${esc(r.file)}"${ext ? ' target="_blank" rel="noopener"' : ' download'} data-resource="${esc(r.slug)}" data-cta="resource_download">${esc(T(Rs.download, l))} ${ico.arrow}</a>` : '';
      const body = `<section class="page-head"><div class="wrap"><a href="${url(l, 'resources')}" class="back">${l === 'ar' ? '→' : '←'} ${esc(T(Rs.back, l))}</a><p style="margin-top:1rem"><span class="chip">${esc(T(Rs.kinds[r.kind] || Rs.kinds.guide, l))}</span></p><h1>${esc(T(r.title, l))}</h1><p class="lead">${esc(T(r.summary, l))}</p><div class="cta-row">${dl}</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap prose-wrap">${(r.blocks || []).map(blk).join('')}${dl ? `<p style="margin-top:1.6rem">${dl}</p>` : ''}</div></section>`;
      add(l, `resources/${r.slug}`, url(l, 'resources', r.slug), layout(l, `resources/${r.slug}`, { title: `${T(r.title, l)} | ${T(site.name, l)}`, desc: T(r.summary, l), body, altPath: alt('resources', r.slug), ogType: 'article',
        ld: [{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: T(r.title, l), description: T(r.summary, l), inLanguage: l, isAccessibleForFree: true, author: { '@type': 'Person', name: 'Karma Shawky' } }, breadcrumb(l, [[T(Rs.title, l), url(l, 'resources')], [T(r.title, l), url(l, 'resources', r.slug)]])] }));
    }
  }

  // WORK SUB-PAGES: websites, ads, clients, references
  {
    const P = site.work.pages;
    const mk = (key, active, body, ldx) => add(l, `work/${key}`, url(l, 'work', key), layout(l, `work/${key}`, {
      title: `${T(P[key].title, l)} | ${T(site.name, l)}`, desc: T(P[key].description, l), body, altPath: alt('work', key),
      ld: [breadcrumb(l, [[T(site.work.title, l), url(l, 'work')], [T(P[key].title, l), url(l, 'work', key)]]), ...(ldx || [])],
    }));
    mk('websites', 'websites', `${pageHead(T(P.websites.title, l), T(site.work.sitesNote, l))}<div class="wrap">${subnav(l, 'websites')}</div>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="grid2">${websites.map((w, i) => `<a class="site-row" href="${esc(w.url)}" target="_blank" rel="noopener">${w.logo ? `<img src="${w.logo}" width="56" height="56" loading="lazy" alt="">` : `<span class="sico big" style="background:${PAL[i % PAL.length]}" aria-hidden="true">${esc(T(w.name, 'en').trim().charAt(0))}</span>`}<div><h3>${esc(T(w.name, l))}</h3><p>${esc(T(w.desc, l))}</p><small dir="ltr">${esc(w.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</small></div></a>`).join('')}</div></div></section>`);
    const shotFig = (a) => `<figure style="margin:0"><a href="${a.image}" target="_blank" rel="noopener"><img src="${a.image}" width="1200" height="700" loading="lazy" alt="${esc(T(a.alt, l))}"></a><figcaption class="cap">${esc(T(a.caption, l))}</figcaption></figure>`;
    mk('ads', 'ads', `${pageHead(T(P.ads.title, l), T(site.work.gallery.note, l))}<div class="wrap">${subnav(l, 'ads')}</div>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="gallery">${ads.filter((a) => !a.group).map(shotFig).join('')}</div></div></section>
<section class="sec alt"><div class="wrap"><h2 class="sec-title">${esc(T(site.work.reportsTitle, l))}</h2><p class="lead" style="margin-top:.6rem">${esc(T(site.work.reportsNote, l))}</p><div class="gallery">${ads.filter((a) => a.group === 'reports').map(shotFig).join('')}</div></div></section>`);
    mk('clients', 'clients', `${pageHead(T(P.clients.title, l), '')}<div class="wrap">${subnav(l, 'clients')}</div>
<section class="sec" style="padding-top:0"><div class="wrap">${site.clientGroups.map((g) => `<h3 class="grp">${esc(T(g.t, l))}</h3>${logoGrid(l, clients.filter((c) => c.group === g.id))}`).join('')}</div></section>`);
    if (refs.length) mk('references', 'references', `${pageHead(T(P.references.title, l), '')}<div class="wrap">${subnav(l, 'references')}</div>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="grid2">${refs.map((r) => { const c = r.clientId ? client(r.clientId) : null; return `<figure class="tile quote" style="margin:0"><blockquote>${esc(T(r.quote, l))}</blockquote><figcaption><b>${esc(r.name)}</b><br>${esc(T(r.role, l))}${c && c.logo ? `<img src="${c.logo}" width="40" height="40" loading="lazy" alt="${esc(nm(c, l))}" class="hl-logo">` : ''}<small>${esc(T(r.source, l))}</small></figcaption></figure>`; }).join('')}</div></div></section>`);
  }

  // GENERIC CONTENT: SEO pages, offers, courses (content/pages/*.json)
  {
    const blockHTML = (bk) => {
      if (bk.type === 'list') return `<section class="blk"><h2>${esc(T(bk.h, l))}</h2><ul>${T(bk.items, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
      if (bk.type === 'faq') return `<section class="blk"><h2>${l === 'ar' ? 'أسئلة شائعة' : 'FAQ'}</h2>${bk.items.map((f) => `<details><summary>${esc(T(f.q, l))}</summary><p>${esc(T(f.a, l))}</p></details>`).join('')}</section>`;
      return `<section class="blk"><h2>${esc(T(bk.h, l))}</h2><p>${esc(T(bk.p, l))}</p></section>`;
    };
    for (const p of extra) {
      const faq = p.blocks.filter((x) => x.type === 'faq').flatMap((x) => x.items);
      const body = `<section class="page-head"><div class="wrap"><h1>${esc(T(p.title, l))}</h1><p class="lead">${esc(T(p.description, l))}</p></div></section>
<section class="sec" style="padding-top:0"><div class="wrap prose-wrap">${p.blocks.map(blockHTML).join('')}${p.cta ? `<p style="margin-top:1.6rem"><a class="btn" href="${url(l, p.cta.href)}">${esc(T(p.cta.label, l))} ${ico.arrow}</a></p>` : ''}</div></section>`;
      const ld = [breadcrumb(l, [[T(p.title, l), extraUrl(l, p)]])];
      if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: T(f.q, l), acceptedAnswer: { '@type': 'Answer', text: T(f.a, l) } })) });
      if (p.type === 'course') ld.push({ '@context': 'https://schema.org', '@type': 'Course', name: T(p.title, l), description: T(p.description, l), provider: { '@type': 'Person', name: 'Karma Shawky' } });
      const altP = { ar: extraUrl('ar', p), en: extraUrl('en', p) };
      add(l, extraKey(p), extraUrl(l, p), layout(l, extraKey(p), { title: `${T(p.title, l)} | ${T(site.name, l)}`, desc: T(p.description, l), body, altPath: altP, ld }));
    }
    for (const [t, c] of Object.entries(site.collections)) {
      const list = extra.filter((p) => p.type === t);
      if (!list.length) continue;
      const body = `${pageHead(T(c.title, l), T(c.description, l))}<section class="sec" style="padding-top:0"><div class="wrap"><div class="grid3">${list.map((p) => `<a class="tile art-card" href="${extraUrl(l, p)}"><h3>${esc(T(p.title, l))}</h3><p>${esc(T(p.description, l))}</p></a>`).join('')}</div></div></section>`;
      add(l, c.folder, url(l, c.folder), layout(l, c.folder, { title: `${T(c.title, l)} | ${T(site.name, l)}`, desc: T(c.description, l), body, altPath: alt(c.folder), ld: [breadcrumb(l, [[T(c.title, l), url(l, c.folder)]])] }));
    }
  }

  // FUNNEL PAGES
  {
    const faqHTML = (F) => `<h2>${esc(T(F.faqTitle, l))}</h2>${F.faq.map((q) => `<details><summary>${esc(T(q.q, l))}</summary><p>${esc(T(q.a, l))}</p></details>`).join('')}`;
    const fitHTML = (F) => `<div class="fit"><h3>${esc(T(F.fitYesTitle, l))}</h3><ul class="yes">${T(F.fitYes, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ul><h3>${esc(T(F.fitNoTitle, l))}</h3><ul class="no">${T(F.fitNo, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    const bookBtn = site.booking.mode === 'calendar' && site.booking.bookingUrl ? `<a class="btn ghost" href="${esc(site.booking.bookingUrl)}" target="_blank" rel="noopener" data-booking="1" data-cta="consulting_book">${esc(T(funnels.consulting.bookLabel, l))}</a>` : '';
    const svcLD = (F, name, path) => ({ '@context': 'https://schema.org', '@type': 'Service', name: T(F.title, l), description: T(F.description, l), serviceType: name, provider: { '@type': 'Person', name: 'Karma Shawky', url: BASE + url(l) }, areaServed: ['Egypt', 'Saudi Arabia', 'United Arab Emirates', 'Kuwait', 'Qatar', 'Bahrain', 'Oman'], url: BASE + path, inLanguage: l });
    const faqLD = (F) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: F.faq.map((q) => ({ '@type': 'Question', name: T(q.q, l), acceptedAnswer: { '@type': 'Answer', text: T(q.a, l) } })) });

    // consulting
    {
      const F = funnels.consulting;
      const body = `<section class="page-head f-head"><div class="wrap"><p class="eyebrow">${esc(T(F.eyebrow, l))}</p><h1>${esc(T(F.h1, l))}</h1><p class="lead">${esc(T(F.lead, l))}</p>
<div class="cta-row"><a class="btn" href="#request" data-cta="consulting_request">${esc(T(F.formTitle, l))} ${ico.arrow}</a>${bookBtn}</div></div></section>
<section class="sec" style="padding-top:1rem"><div class="wrap"><h2 class="sec-title">${esc(T(F.offersTitle, l))}</h2>
  <div class="offers">${F.offers.map((o) => `<article class="offer"><h3>${esc(T(o.t, l))}</h3><p class="for"><b>${esc(T(F.forLabel, l))}</b> ${esc(T(o.for, l))}</p><p class="get-h"><b>${esc(T(F.getLabel, l))}</b></p><ul>${T(o.get, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ul><a class="btn ghost sm" href="${o.service === 'Marketing Audit' ? url(l, 'audit') : '#request'}" data-service="${esc(o.service)}" data-cta="consulting_offer">${esc(T(F.formTitle, l))}</a></article>`).join('')}</div>
  <p class="note">${esc(T(F.offersNote, l))}</p></div></section>
<section class="sec alt"><div class="wrap two-col"><div><h2 class="sec-title">${esc(T(F.processTitle, l))}</h2><ol class="steps">${T(F.process, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>${fitHTML(F)}</div></section>
<section class="sec"><div class="wrap prose-wrap">${faqHTML(F)}</div></section>
<section class="sec alt" id="request"><div class="wrap form-wrap"><div><h2 class="sec-title">${esc(T(F.formTitle, l))}</h2><p class="lead">${esc(T(F.formLead, l))}</p></div>${formHTML(l, { id: 'consulting-form', type: 'consulting' })}</div></section>`;
      const p = url(l, 'consulting');
      add(l, 'consulting', p, layout(l, 'consulting', { title: `${T(F.title, l)} | ${T(site.name, l)}`, desc: T(F.description, l), body, altPath: alt('consulting'), ld: [svcLD(F, 'Marketing consulting', p), faqLD(F), breadcrumb(l, [[T(site.nav.consulting, l), p]])] }));
    }
    // management
    {
      const F = funnels.management;
      const body = `<section class="page-head f-head"><div class="wrap"><p class="eyebrow">${esc(T(F.eyebrow, l))}</p><h1>${esc(T(F.h1, l))}</h1><p class="lead">${esc(T(F.lead, l))}</p>
<div class="cta-row"><a class="btn" href="#request" data-cta="management_request">${esc(T(F.formTitle, l))} ${ico.arrow}</a><a class="btn ghost" href="${url(l, 'proposal')}" data-cta="management_proposal">${esc(T(site.home.ctaProposal, l))}</a></div></div></section>
<section class="sec" style="padding-top:1rem"><div class="wrap"><h2 class="sec-title">${esc(T(F.scopeTitle, l))}</h2>
  <div class="grid3 scope">${F.scope.map((s) => `<div class="tile"><h3>${esc(T(s.t, l))}</h3><p>${esc(T(s.d, l))}</p></div>`).join('')}</div></div></section>
<section class="sec alt"><div class="wrap"><h2 class="sec-title">${esc(T(F.processTitle, l))}</h2><ol class="rhythm">${F.rhythm.map((s) => `<li><b>${esc(T(s.t, l))}</b><span>${esc(T(s.d, l))}</span></li>`).join('')}</ol>
  <div class="two-col" style="margin-top:2rem"><div><h3>${esc(T(F.termsTitle, l))}</h3><ul class="plain big">${T(F.terms, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>${fitHTML(F)}</div></div></section>
<section class="sec"><div class="wrap prose-wrap">${faqHTML(F)}</div></section>
<section class="sec alt" id="request"><div class="wrap form-wrap"><div><h2 class="sec-title">${esc(T(F.formTitle, l))}</h2><p class="lead">${esc(T(F.formLead, l))}</p></div>${formHTML(l, { id: 'management-form', type: 'management' })}</div></section>`;
      const p = url(l, 'marketing-management');
      add(l, 'marketing-management', p, layout(l, 'marketing-management', { title: `${T(F.title, l)} | ${T(site.name, l)}`, desc: T(F.description, l), body, altPath: alt('marketing-management'), ld: [svcLD(F, 'Monthly marketing management', p), faqLD(F), breadcrumb(l, [[T(site.nav.management, l), p]])] }));
    }
    // privacy
    {
      const Pv = site.privacy;
      const body = `${pageHead(T(Pv.title, l), T(Pv.updated, l))}<section class="sec" style="padding-top:0"><div class="wrap prose-wrap">${Pv.blocks.map((x) => `<section class="blk"><h2>${esc(T(x.h, l))}</h2><p>${esc(T(x.p, l))}</p></section>`).join('')}${site.links.email ? `<p><a href="mailto:${esc(site.links.email)}">${esc(site.links.email)}</a></p>` : ''}</div></section>`;
      add(l, 'privacy', url(l, 'privacy'), layout(l, 'privacy', { title: `${T(Pv.title, l)} | ${T(site.name, l)}`, desc: T(Pv.description, l), body, altPath: alt('privacy'), ld: [breadcrumb(l, [[T(Pv.title, l), url(l, 'privacy')]])] }));
    }
  }

  // CONTACT
  {
    const C = site.contact, L = site.links;
    const direct = [
      L.whatsapp && `<a href="tel:+${esc(L.whatsapp.replace(/\D/g, ''))}" dir="ltr" data-contact="phone">+20 128 203 0002</a>`,
      L.email && `<a href="mailto:${esc(L.email)}" data-contact="email">${esc(L.email)}</a>`,
      L.hub && `<a href="${esc(L.hub)}" rel="noopener" target="_blank">${l === 'ar' ? 'كل روابطي' : 'All my links'}</a>`,
    ].filter(Boolean).join(' · ');
    const body = `${pageHead(T(C.title, l), T(C.lead, l))}
<section class="sec" style="padding-top:0"><div class="wrap two">
  <div>
    <p class="lead" style="margin-bottom:1rem">${esc(T(C.sub, l))}</p>
    ${direct ? `<p class="direct"><b>${direct}</b></p>` : ''}
    ${formHTML(l, { id: 'contact-form', type: 'general', selectable: true })}
  </div>
  <img src="/images/karma-contact.webp" width="760" height="900" alt="${esc(T(C.photoAlt, l))}" loading="lazy">
</div></section>`;
    add(l, 'contact', url(l, 'contact'), layout(l, 'contact', {
      title: `${T(C.title, l)} | ${T(site.name, l)}`, desc: T(C.description, l), body, altPath: alt('contact'),
      ld: [breadcrumb(l, [[T(C.title, l), url(l, 'contact')]])],
    }));
  }

  // BOOK, AUDIT, PROPOSAL: three distinct conversion paths
  {
    const bk = site.booking;
    const svcLD = (F, name, p) => ({ '@context': 'https://schema.org', '@type': 'Service', name: T(F.title, l), description: T(F.description, l), serviceType: name, provider: { '@type': 'Person', name: 'Karma Shawky', url: BASE + url(l) }, areaServed: ['Egypt', 'Saudi Arabia', 'United Arab Emirates', 'Kuwait', 'Qatar', 'Bahrain', 'Oman'], url: BASE + p, inLanguage: l });
    const faqLD = (F) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: F.faq.map((q) => ({ '@type': 'Question', name: T(q.q, l), acceptedAnswer: { '@type': 'Answer', text: T(q.a, l) } })) });
    const head = (F, ctaLabel, ctaId, extra = '') => `<section class="page-head f-head"><div class="wrap"><p class="eyebrow">${esc(T(F.eyebrow, l))}</p><h1>${esc(T(F.h1, l))}</h1><p class="lead">${esc(T(F.lead, l))}</p><div class="cta-row"><a class="btn" href="#request" data-cta="${ctaId}">${esc(ctaLabel)} ${ico.arrow}</a>${extra}</div></div></section>`;
    const formSec = (F, id, type) => `<section class="sec alt" id="request"><div class="wrap form-wrap"><div><h2 class="sec-title">${esc(T(F.formTitle, l))}</h2><p class="lead">${esc(T(F.formLead, l))}</p></div>${formHTML(l, { id, type })}</div></section>`;

    // book a consultation
    {
      const F = funnels.book;
      const calBtn = bk.mode === 'calendar' && bk.bookingUrl ? `<a class="btn ghost" href="${esc(bk.bookingUrl)}" target="_blank" rel="noopener" data-booking="1" data-cta="book_calendar">${esc(T(F.calendar, l))}</a>` : '';
      const payBtn = bk.mode === 'paid' && bk.paymentUrl ? `<a class="btn ghost" href="${esc(bk.paymentUrl)}" target="_blank" rel="noopener" data-booking="1" data-cta="book_pay">${esc(T(site.book.btnPaid, l))}</a>` : '';
      const body = `${head(F, T(F.formTitle, l), 'book_request', calBtn + payBtn)}
<section class="sec" style="padding-top:1rem"><div class="wrap two-col"><div><h2 class="sec-title">${esc(T(F.bringTitle, l))}</h2>${ulPlain(F.bring, l)}</div><div><h2 class="sec-title">${esc(T(F.processTitle, l))}</h2><ol class="steps">${T(F.process, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div></div></section>
${formSec(F, 'consultation-form', 'consultation')}`;
      const p = url(l, 'book');
      add(l, 'book', p, layout(l, 'book', { title: `${T(F.title, l)} | ${T(site.name, l)}`, desc: T(F.description, l), body, altPath: alt('book'), ld: [svcLD(F, 'Marketing consultation', p), breadcrumb(l, [[T(site.nav.cta, l), p]])] }));
    }
    // marketing audit
    {
      const F = funnels.audit;
      const body = `${head(F, T(F.formTitle, l), 'audit_request')}
<section class="sec" style="padding-top:1rem"><div class="wrap two-col"><div><h2 class="sec-title">${esc(T(F.reviewTitle, l))}</h2><ul class="rv">${F.review.map((r) => `<li><b>${esc(T(r.t, l))}</b><span>${esc(T(r.d, l))}</span></li>`).join('')}</ul></div>
  <div><h3>${esc(T(F.getTitle, l))}</h3>${ulPlain(F.get, l)}<h3>${esc(T(F.needTitle, l))}</h3>${ulPlain(F.need, l)}<p class="note">${esc(T(F.note, l))}</p></div></div></section>
<section class="sec alt"><div class="wrap"><h2 class="sec-title">${esc(T(F.processTitle, l))}</h2><ol class="steps">${T(F.process, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div></section>
<section class="sec"><div class="wrap prose-wrap">${faqBlock(F, l)}</div></section>
${formSec(F, 'audit-form', 'audit')}`;
      const p = url(l, 'audit');
      add(l, 'audit', p, layout(l, 'audit', { title: `${T(F.title, l)} | ${T(site.name, l)}`, desc: T(F.description, l), body, altPath: alt('audit'), ld: [svcLD(F, 'Marketing audit', p), faqLD(F), breadcrumb(l, [[T(F.eyebrow, l), p]])] }));
    }
    // custom proposal
    {
      const F = funnels.proposal;
      const body = `${head(F, T(F.formTitle, l), 'proposal_request')}
<section class="sec" style="padding-top:1rem"><div class="wrap two-col"><div><h2 class="sec-title">${esc(T(F.whenTitle, l))}</h2>${ulPlain(F.when, l)}</div><div><h2 class="sec-title">${esc(T(F.processTitle, l))}</h2><ol class="steps">${T(F.process, l).map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div></div></section>
<section class="sec alt"><div class="wrap prose-wrap">${faqBlock(F, l)}</div></section>
${formSec(F, 'proposal-form', 'proposal')}`;
      const p = url(l, 'proposal');
      add(l, 'proposal', p, layout(l, 'proposal', { title: `${T(F.title, l)} | ${T(site.name, l)}`, desc: T(F.description, l), body, altPath: alt('proposal'), ld: [svcLD(F, 'Custom marketing proposal', p), faqLD(F), breadcrumb(l, [[T(F.eyebrow, l), p]])] }));
    }
  }
}

// ---------- write ----------
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const copy = (a, b) => fs.cpSync(path.join(ROOT, a), path.join(DIST, b), { recursive: true });
copy('src/assets', 'assets');
copy('public/images', 'images');
if (fs.existsSync(path.join(ROOT, 'public/files'))) copy('public/files', 'files');
if (fs.existsSync(path.join(ROOT, 'public/root'))) fs.cpSync(path.join(ROOT, 'public/root'), DIST, { recursive: true });

for (const p of pages) {
  const dir = path.join(DIST, p.path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), p.html);
}

// root: language redirect (default language from site.json; Arabic browsers go to /ar/)
const d = site.defaultLang;
fs.writeFileSync(path.join(DIST, 'index.html'), `<!doctype html><html lang="${d}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(T(site.home.title, d))}</title>
<link rel="canonical" href="${BASE}/${d}/"><link rel="alternate" hreflang="ar" href="${BASE}/ar/"><link rel="alternate" hreflang="en" href="${BASE}/en/"><link rel="alternate" hreflang="x-default" href="${BASE}/${d}/">
<meta http-equiv="refresh" content="0;url=/${d}/"><script>var l=(navigator.language||'').slice(0,2)==='en'?'en':'${d}';try{var s=localStorage.getItem('ks-lang');if(s)l=s}catch(e){}location.replace('/'+l+'/')</script></head>
<body><a href="/ar/">العربية</a> · <a href="/en/">English</a></body></html>`);

// 404
const nf = (l) => `<section class="nf"><div class="wrap"><h1>404</h1><p class="lead" style="margin-inline:auto">${esc(T(site.ui.notFoundText, l))}</p><p><a class="btn" href="${url(l)}">${esc(T(site.ui.home, l))}</a></p></div></section>`;
fs.writeFileSync(path.join(DIST, '404.html'), layout('ar', '404', { title: T(site.ui.notFoundTitle, 'ar'), desc: T(site.ui.notFoundText, 'ar'), body: nf('ar'), altPath: { ar: '/ar/', en: '/en/' }, noindex: true }));

// sitemap with hreflang
const keys = [...new Set(pages.map((p) => p.key))].filter((k) => k !== 'thank-you');
const loc = (l, k) => `${BASE}${k === 'home' ? url(l) : url(l, ...k.split('/'))}`;
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${keys.flatMap((k) => LANGS.map((l) => `<url><loc>${loc(l, k)}</loc><lastmod>${today}</lastmod>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${loc(x, k)}"/>`).join('')}</url>`)).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
fs.writeFileSync(path.join(DIST, 'manifest.webmanifest'), JSON.stringify({ name: 'Karma Shawky', short_name: 'Karma', start_url: '/', display: 'standalone', background_color: '#F4E9D6', theme_color: '#F4E9D6', icons: [{ src: '/images/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/images/icon-512.png', sizes: '512x512', type: 'image/png' }] }));
// Hostinger / Apache: clean URLs, 404 page, caching, compression
fs.writeFileSync(path.join(DIST, '.htaccess'), `ErrorDocument 404 /404.html
DirectoryIndex index.html
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml
</IfModule>
<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType image/webp "access plus 1 year"
ExpiresByType image/png "access plus 1 year"
ExpiresByType text/css "access plus 1 month"
ExpiresByType application/javascript "access plus 1 month"
</IfModule>
RewriteEngine On
RewriteCond %{HTTPS} !=on
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
`);
console.log(`built ${pages.length} pages + root/404/sitemap/robots → dist/`);
