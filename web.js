'use strict';

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function jsonForScript(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function formatNumber(n) {
  try { return new Intl.NumberFormat('ar-EG').format(Number(n) || 0); } catch (_) { return String(n); }
}

const STAR_LINES = [
  'M32 3 L38 18 L53 12 L47 27 L62 32 L47 38 L53 52 L38 47 L32 61 L26 47 L12 52 L18 38 L3 32 L18 27 L12 12 L26 18 Z',
];

function starSvg(size = 28, cls = '') {
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="${STAR_LINES[0]}" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="32" cy="32" r="5.5" fill="currentColor"/></svg>`;
}

function brand(extraClass = '') {
  return `<a class="brand ${extraClass}" href="/" aria-label="نور الهدى - الرئيسية">
    <span class="brand-mark">${starSvg(34)}</span>
    <span class="brand-text"><strong>نُورُ الهُدَى</strong><small>اجعل ذكرك نوراً يصل إلى القلوب</small></span>
  </a>`;
}

const BASE_CSS = `
:root{
  --ink:#090909; --ink-2:#0e0d0b; --surface:#131210; --surface-2:#1a1814;
  --gold:#D4AF37; --champagne:#E8CC85; --gold-deep:#A67C27; --ivory:#F5EBD5;
  --muted:#A9A293; --line:rgba(212,175,55,.20); --ok:#7FCB96;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{
  margin:0; background:
    radial-gradient(1100px 600px at 85% -10%, rgba(166,124,39,.20), transparent 60%),
    radial-gradient(900px 520px at -10% 30%, rgba(212,175,55,.08), transparent 60%),
    var(--ink);
  color:var(--ivory); font-family:"Tajawal","Noto Kufi Arabic","Segoe UI",Tahoma,sans-serif;
  min-height:100vh; line-height:1.75; -webkit-font-smoothing:antialiased; overflow-x:hidden;
}
body::before{
  content:""; position:fixed; inset:0; pointer-events:none; opacity:.075; z-index:0;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='84' height='84' viewBox='0 0 84 84'%3E%3Cg fill='none' stroke='%23D4AF37' stroke-width='1'%3E%3Crect x='22' y='22' width='40' height='40'/%3E%3Crect x='22' y='22' width='40' height='40' transform='rotate(45 42 42)'/%3E%3Ccircle cx='42' cy='42' r='4'/%3E%3C/g%3E%3C/svg%3E");
  background-size:84px 84px;
}
a{color:var(--champagne); text-decoration:none}
img,svg{display:block}
.wrap{width:min(720px,100%); margin:0 auto; padding:0 18px; position:relative; z-index:1}
.topbar{display:flex; align-items:center; justify-content:space-between; gap:14px; padding:20px 0 8px}
.brand{display:flex; align-items:center; gap:11px; color:var(--champagne)}
.brand-mark{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:var(--gold);
  background:radial-gradient(circle at 35% 25%, rgba(232,204,133,.28), rgba(20,18,14,.9));
  border:1px solid var(--line); box-shadow:0 0 26px rgba(212,175,55,.18)}
.brand-text{display:flex;flex-direction:column;line-height:1.35}
.brand-text strong{font-family:"Amiri",serif;font-size:22px;letter-spacing:.3px;color:var(--ivory)}
.brand-text small{color:var(--muted);font-size:11px;letter-spacing:.2px}
.top-link{font-size:12px;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:7px 13px;white-space:nowrap}
.top-link:hover{color:var(--champagne);border-color:rgba(212,175,55,.5)}
.hero{
  position:relative; overflow:hidden; margin-top:10px; border:1px solid var(--line); border-radius:30px;
  padding:28px 24px 26px; background:
    radial-gradient(500px 260px at 90% 0%, rgba(232,204,133,.16), transparent 65%),
    linear-gradient(155deg, #1d1911 0%, #13110d 48%, #0c0b09 100%);
  box-shadow:0 26px 70px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.04);
}
.hero::before{
  content:""; position:absolute; inset:0; opacity:.16; pointer-events:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='300' viewBox='0 0 220 300'%3E%3Cg fill='none' stroke='%23E8CC85' stroke-width='1.2'%3E%3Cpath d='M20 300V150c0-50 40-92 90-92s90 42 90 92v150'/%3E%3Cpath d='M52 300V158c0-34 26-62 58-62s58 28 58 62v142'/%3E%3C/g%3E%3C/svg%3E");
  background-repeat:no-repeat; background-position:left -30px bottom -40px; background-size:60% auto;
}
.eyebrow{display:inline-flex; align-items:center; gap:7px; color:var(--champagne); font-size:11px; font-weight:700;
  letter-spacing:1.2px; text-transform:uppercase; padding:6px 12px; border-radius:999px;
  background:rgba(212,175,55,.10); border:1px solid var(--line)}
.hero h1{font-family:"Amiri",serif; font-size:clamp(28px,7.6vw,40px); line-height:1.4; margin:14px 0 6px; color:var(--ivory); font-weight:700}
.dedication{color:var(--muted); font-size:14px; margin:0}
.dedication b{color:var(--champagne); font-weight:700}
.quote{margin:16px 0 0; padding:12px 16px; border-inline-start:3px solid var(--gold); border-radius:0 14px 14px 0;
  background:rgba(212,175,55,.06); color:#e8dfca; font-size:14.5px; white-space:pre-line}
.ornament-row{display:flex; align-items:center; gap:10px; margin:18px 0 0; color:var(--gold)}
.ornament-row::before,.ornament-row::after{content:""; height:1px; flex:1; background:linear-gradient(90deg,transparent,var(--line),transparent)}
.dhikr-card{margin-top:16px; border:1px solid var(--line); border-radius:26px; padding:24px 20px; text-align:center;
  background:linear-gradient(160deg, rgba(28,24,16,.96), rgba(15,14,11,.98)); box-shadow:0 18px 50px rgba(0,0,0,.4)}
.dhikr-card .label{font-size:11px;letter-spacing:2px;color:var(--gold);font-weight:700}
.dhikr-text{font-family:"Amiri",serif; color:var(--ivory); font-size:clamp(24px,6.9vw,34px); line-height:2; margin:14px 0 8px; font-weight:700}
.dhikr-source{color:var(--muted); font-size:12px}
.dhikr-meaning{color:#c7bea9; font-size:13px; margin:8px auto 0; max-width:56ch}
.stats-card{margin-top:14px; border:1px solid var(--line); border-radius:26px; padding:20px; background:rgba(19,18,16,.92); box-shadow:0 18px 50px rgba(0,0,0,.35)}
.stats-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
.stats-head h2{font-family:"Amiri",serif;font-size:20px;margin:0;color:var(--ivory)}
.live{display:inline-flex;align-items:center;gap:6px;font-size:11px;color:var(--muted)}
.live i{width:7px;height:7px;border-radius:50%;background:var(--ok);box-shadow:0 0 0 0 rgba(127,203,150,.6);animation:pulse 2.2s infinite}
.live.off i{background:#c98b5b;animation:none}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(127,203,150,.5)}70%{box-shadow:0 0 0 8px rgba(127,203,150,0)}100%{box-shadow:0 0 0 0 rgba(127,203,150,0)}}
.stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.stat{background:linear-gradient(160deg,#1c1914,#12110e);border:1px solid rgba(212,175,55,.12);border-radius:16px;padding:12px 8px;text-align:center}
.stat b{display:block;font-size:19px;color:var(--champagne);font-weight:800;line-height:1.3}
.stat span{font-size:10.5px;color:var(--muted)}
.bar{height:9px;border-radius:999px;background:#262219;overflow:hidden;margin-top:16px;border:1px solid rgba(212,175,55,.12)}
.bar > i{display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,var(--gold-deep),var(--gold),var(--champagne));transition:width .7s cubic-bezier(.2,.8,.2,1);box-shadow:0 0 18px rgba(212,175,55,.45);position:relative}
.bar > i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:shimmer 2.6s infinite}
@keyframes shimmer{0%{transform:translateX(100%)}100%{transform:translateX(-100%)}}
.bar-meta{display:flex;justify-content:space-between;align-items:center;margin-top:9px;font-size:12px;color:var(--muted)}
.bar-meta b{color:var(--gold)}
.status-chip{font-size:11px;padding:4px 11px;border-radius:999px;border:1px solid var(--line);color:var(--champagne);background:rgba(212,175,55,.08)}
.status-chip.done{color:#0b0b09;background:linear-gradient(90deg,var(--gold),var(--champagne));border-color:transparent;font-weight:700}
.completed-banner{display:none;margin-top:14px;border-radius:18px;padding:14px 16px;text-align:center;color:var(--ivory);font-family:"Amiri",serif;font-size:19px;
  background:linear-gradient(135deg, rgba(212,175,55,.25), rgba(166,124,39,.12)); border:1px solid rgba(232,204,133,.4); box-shadow:inset 0 0 30px rgba(212,175,55,.12)}
.completed-banner.show{display:block;animation:rise .6s ease both}
@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.participate{margin-top:16px;border:1px solid var(--line);border-radius:26px;padding:20px;background:linear-gradient(160deg, rgba(26,23,17,.96), rgba(14,13,11,.98));box-shadow:0 18px 50px rgba(0,0,0,.35)}
.participate h2{font-family:"Amiri",serif;font-size:22px;margin:0 0 4px;color:var(--ivory)}
.participate p.note{color:var(--muted);font-size:12.5px;margin:0 0 14px}
.field{width:100%;background:#0f0e0c;border:1px solid var(--line);border-radius:14px;padding:13px 15px;color:var(--ivory);font-family:inherit;font-size:14px;outline:none;transition:border-color .2s}
.field:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(212,175,55,.12)}
.field::placeholder{color:#7d776a}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:0;cursor:pointer;font-family:inherit;font-size:15px;font-weight:800;color:#0c0b09;
  background:linear-gradient(135deg,var(--champagne),var(--gold) 55%,#c39a45);border-radius:16px;padding:15px 18px;margin-top:12px;
  box-shadow:0 12px 28px rgba(212,175,55,.22); transition:transform .15s ease, filter .2s ease, opacity .2s}
.btn:hover{filter:brightness(1.06)} .btn:active{transform:scale(.985)} .btn:disabled{opacity:.6;cursor:wait}
.btn.ghost{background:transparent;color:var(--ivory);border:1px solid var(--line);box-shadow:none;font-weight:600;font-size:13px}
.hidden{display:none!important}
.join-error{color:#ff9d87;font-size:12px;margin-top:9px;min-height:18px}
.counter-panel{margin-top:6px;text-align:center}
.my-count{display:inline-flex;align-items:baseline;gap:6px;font-size:13px;color:var(--muted);background:rgba(212,175,55,.07);border:1px solid var(--line);border-radius:999px;padding:6px 14px}
.my-count b{font-size:20px;color:var(--champagne);font-weight:800}
.tap-zone{display:flex;flex-direction:column;align-items:center;gap:14px;margin-top:16px}
.tap-btn{position:relative;width:min(240px,72vw);aspect-ratio:1;border-radius:50%;border:0;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;
  background:radial-gradient(circle at 35% 28%, #3a3020 0%, #1b1710 55%, #0d0c0a 100%);
  box-shadow:0 0 0 1px rgba(212,175,55,.35), 0 0 0 12px rgba(212,175,55,.07), 0 0 0 13px rgba(212,175,55,.16), 0 26px 60px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.08);
  color:var(--ivory); font-family:inherit; transition:transform .07s ease, box-shadow .2s ease}
.tap-btn:active,.tap-btn.tap{transform:scale(.965); box-shadow:0 0 0 1px rgba(232,204,133,.7), 0 0 0 12px rgba(212,175,55,.12), 0 0 0 13px rgba(232,204,133,.32), 0 0 55px rgba(212,175,55,.35), inset 0 0 40px rgba(212,175,55,.12)}
.tap-btn .inner{position:absolute;inset:12px;border-radius:50%;border:1px solid rgba(212,175,55,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.tap-btn .tap-count{font-size:44px;font-weight:800;line-height:1;color:var(--champagne);font-variant-numeric:tabular-nums}
.tap-btn .tap-label{font-family:"Amiri",serif;font-size:17px;color:var(--ivory)}
.tap-btn .tap-sub{font-size:10.5px;color:var(--muted);letter-spacing:.4px}
.tap-hint{color:var(--muted);font-size:12px;margin:0}
.sync-state{font-size:11px;color:var(--gold-deep);min-height:16px}
.sync-state.ok{color:var(--ok)} .sync-state.err{color:#e2a071}
.footer{margin:34px 0 30px;text-align:center;color:var(--muted);font-size:12px;position:relative;z-index:1}
.footer .tagline{font-family:"Amiri",serif;color:var(--champagne);font-size:16px;margin-bottom:8px}
.footer-links{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin-top:8px}
.footer-links a{color:var(--muted);font-size:11.5px;border-bottom:1px dotted rgba(212,175,55,.35)}
.footer-links a:hover{color:var(--champagne)}
.overlay{position:fixed;inset:0;z-index:50;display:none;align-items:center;justify-content:center;padding:22px;background:rgba(5,5,4,.86);backdrop-filter:blur(8px)}
.overlay.show{display:flex}
.celebrate{position:relative;text-align:center;max-width:420px;width:100%;border-radius:30px;padding:34px 24px 26px;border:1px solid rgba(232,204,133,.45);
  background:radial-gradient(400px 240px at 50% 0%, rgba(232,204,133,.25), transparent 70%), linear-gradient(160deg,#211c12,#0d0c0a);
  box-shadow:0 0 90px rgba(212,175,55,.28), 0 30px 80px rgba(0,0,0,.6); animation:pop .5s cubic-bezier(.2,1.3,.4,1) both}
@keyframes pop{from{opacity:0;transform:scale(.9) translateY(14px)}to{opacity:1;transform:none}}
.celebrate .seal{width:92px;height:92px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;color:var(--gold);
  background:radial-gradient(circle at 35% 28%, #514123, #17140e);border:1px solid rgba(232,204,133,.5);box-shadow:0 0 40px rgba(212,175,55,.35)}
.celebrate h2{font-family:"Amiri",serif;font-size:27px;line-height:1.5;margin:0 0 8px;color:var(--ivory)}
.celebrate p{color:var(--muted);font-size:13px;margin:0 0 18px}
.particle{position:absolute;left:50%;top:42%;width:7px;height:7px;border-radius:50%;background:var(--champagne);pointer-events:none;animation:burst 1.5s ease-out forwards}
@keyframes burst{from{opacity:1;transform:translate(-50%,-50%) scale(1)}to{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.2)}}
.landing-hero{margin-top:12px;border:1px solid var(--line);border-radius:32px;padding:38px 24px 32px;text-align:center;position:relative;overflow:hidden;
  background:radial-gradient(600px 300px at 50% -20%, rgba(232,204,133,.22), transparent 65%), linear-gradient(170deg,#1e1a12,#100f0c 60%,#0a0a09)}
.landing-hero h1{font-family:"Amiri",serif;font-size:clamp(38px,11vw,58px);line-height:1.25;margin:10px 0 8px;color:var(--ivory);font-weight:700}
.landing-hero .gold{background:linear-gradient(90deg,var(--champagne),var(--gold));-webkit-background-clip:text;background-clip:text;color:transparent}
.landing-hero p.tag{color:#d8cfba;font-size:15px;max-width:44ch;margin:0 auto}
.hero-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:22px}
.hero-actions .btn{width:auto;min-width:170px;margin-top:0}
.section-title{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:28px 4px 12px}
.section-title h2{font-family:"Amiri",serif;font-size:23px;margin:0;color:var(--ivory)}
.section-title span{font-size:11.5px;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.feature{border:1px solid var(--line);border-radius:20px;padding:16px;background:linear-gradient(160deg,rgba(28,25,18,.95),rgba(15,14,12,.96))}
.feature .ico{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:var(--gold);background:rgba(212,175,55,.09);border:1px solid var(--line);margin-bottom:10px}
.feature h3{margin:0 0 4px;font-size:14.5px;color:var(--ivory)}
.feature p{margin:0;color:var(--muted);font-size:12px;line-height:1.7}
.mini-campaign{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:18px;padding:14px 15px;margin-bottom:9px;background:rgba(19,18,16,.9);transition:border-color .2s, transform .2s}
.mini-campaign:hover{border-color:rgba(232,204,133,.5);transform:translateY(-1px)}
.mini-campaign .mc-main{flex:1;min-width:0}
.mini-campaign h3{margin:0;font-size:14px;color:var(--ivory);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mini-campaign p{margin:2px 0 0;font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mini-campaign .mc-stat{text-align:center;font-size:11px;color:var(--muted);flex-shrink:0}
.mini-campaign .mc-stat b{display:block;color:var(--champagne);font-size:16px}
.steps{counter-reset:step;display:grid;gap:10px}
.step{display:flex;gap:12px;align-items:flex-start;border:1px solid rgba(212,175,55,.14);border-radius:18px;padding:14px 15px;background:rgba(18,17,14,.85)}
.step::before{counter-increment:step;content:counter(step);flex:0 0 28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:12px;color:#0b0b09;background:linear-gradient(135deg,var(--champagne),var(--gold));margin-top:2px}
.step h3{margin:0 0 2px;font-size:14px}
.step p{margin:0;font-size:12px;color:var(--muted)}
.legal{border:1px solid var(--line);border-radius:24px;padding:22px;background:rgba(19,18,16,.92);margin-top:12px}
.legal h2{font-family:"Amiri",serif;font-size:21px;margin:20px 0 6px;color:var(--champagne)}
.legal h2:first-child{margin-top:0}
.legal p,.legal li{color:#cfc6b2;font-size:13px;line-height:1.9}
.legal ul{padding-inline-start:20px;margin:6px 0}
.muted{color:var(--muted)}
.center{text-align:center}
@media (max-width:420px){
  .stat-grid{grid-template-columns:repeat(2,1fr)}
  .hero{padding:22px 17px}.dhikr-card{padding:20px 14px}.participate{padding:17px 14px}.stats-card{padding:16px 14px}
  .brand-text small{display:none}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const HEAD = (title, description, baseUrl, path, image) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#090909">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="نور الهدى">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(baseUrl + path)}">
  <meta property="og:image" content="${escapeHtml(baseUrl + (image || '/og-cover.png'))}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet">
  <style>${BASE_CSS}</style>
</head>`;

const FOOTER = `<footer class="footer">
  <div class="tagline">اجعل ذكرك نوراً يصل إلى القلوب</div>
  <div>نُورُ الهُدَى · منصة الذكر الجماعي</div>
  <div class="footer-links">
    <a href="/privacy">سياسة الخصوصية</a>
    <a href="/download/noor-alhuda.apk">تحميل التطبيق</a>
    <a href="/">الرئيسية</a>
  </div>
</footer>`;

const CELEBRATION_OVERLAY = `<div class="overlay" id="celebrateOverlay" role="dialog" aria-modal="true" aria-labelledby="celebrateTitle">
  <div class="celebrate" id="celebrateBox">
    <div class="seal">${starSvg(40)}</div>
    <h2 id="celebrateTitle">بفضل الله، اكتملت حملة الذكر.</h2>
    <p id="celebrateDetail">تقبّل الله من كل من ساهم فيها.</p>
    <button class="btn" id="celebrateClose" type="button">الحمد لله</button>
  </div>
</div>`;

function renderLanding({ baseUrl, stats, featured, hasApk }) {
  const campaignsHtml = featured.length
    ? featured.map((c) => `<a class="mini-campaign" href="/c/${escapeHtml(c.slug)}">
        <span class="brand-mark" style="width:42px;height:42px;flex:0 0 42px">${starSvg(22)}</span>
        <span class="mc-main"><h3>${escapeHtml(c.title)}</h3><p>أهداها ${escapeHtml(c.creatorName)} إلى ${escapeHtml(c.dedicationName)} · ${escapeHtml(c.dhikr.title)}</p></span>
        <span class="mc-stat"><b>${formatNumber(c.percent)}٪</b>${formatNumber(c.totalCount)} ذكر</span>
      </a>`).join('')
    : `<div class="feature center" style="grid-column:1/-1"><p>لا توجد حملات منشورة بعد. أنشئ أول حملة من التطبيق وشاركها مع أحبابك.</p></div>`;

  return `${HEAD('نور الهدى · الذكر الجماعي', 'أنشئ حملة ذكر جماعي وأهدِ ثوابها لمن تحب، وشارك عبر رابط واحد بلا تسجيل.', baseUrl, '/')}
<body>
<div class="wrap">
  <header class="topbar">${brand()}<a class="top-link" href="/c/---" style="display:none"></a><a class="top-link" href="/privacy">الخصوصية</a></header>
  <section class="landing-hero">
    <div class="eyebrow">${starSvg(13)} منصة الذكر الجماعي</div>
    <h1>نُورُ <span class="gold">الهُدَى</span></h1>
    <p class="tag">أنشئ حملة ذكر، أهدِ ثوابها لمن تحب، واجمع القلوب على التسبيح برابط واحد. يشارك الجميع بلا تسجيل.</p>
    <div class="hero-actions">
      ${hasApk ? `<a class="btn" href="/download/noor-alhuda.apk">حمّل تطبيق الأندرويد</a>` : `<a class="btn" href="#how">كيف تعمل المنصة؟</a>`}
      <a class="btn ghost" href="#campaigns">الحملات النشطة</a>
    </div>
    <div class="signature">${starSvg(26)}</div>
  </section>

  <div class="section-title"><h2>أرقام موثّقة</h2><span>من قاعدة البيانات مباشرة</span></div>
  <div class="stats-card">
    <div class="stat-grid">
      <div class="stat"><b>${formatNumber(stats.campaigns)}</b><span>حملة ذكر</span></div>
      <div class="stat"><b>${formatNumber(stats.totalDhikr)}</b><span>تسبيحة</span></div>
      <div class="stat"><b>${formatNumber(stats.totalParticipations)}</b><span>مشاركة</span></div>
      <div class="stat"><b>${formatNumber(stats.completedCampaigns)}</b><span>حملة مكتملة</span></div>
    </div>
  </div>

  <div class="section-title"><h2>حملات نشطة</h2><span>انضم إلى الأجر</span></div>
  <div id="campaigns">${campaignsHtml}</div>

  <div class="section-title"><h2>كيف تعمل؟</h2><span>ثلاث خطوات</span></div>
  <div class="steps" id="how">
    <div class="step"><div><h3>أنشئ حملتك من التطبيق</h3><p>اختر الذكر والهدف، واكتب اسم من تُهدي إليه ورسالتك الخاصة.</p></div></div>
    <div class="step"><div><h3>شارك الرابط مع أحبابك</h3><p>رابط فريد لكل حملة يعمل على واتساب وتيليجرام وكل التطبيقات.</p></div></div>
    <div class="step"><div><h3>تذكّروا معاً وتابعوا الأثر</h3><p>كل مشارك يسبّح بعداده الخاص، والإجمالي يتحدّث لحظياً، وتصلك التنبيهات في التطبيق.</p></div></div>
  </div>

  ${FOOTER}
</div>
</body>
</html>`;
}

function renderCampaign({ campaign, baseUrl, hasApk }) {
  const c = campaign;
  const title = `${c.title} · حملة ذكر`;
  const description = `أهداها ${c.creatorName} إلى ${c.dedicationName}. شارك في الذكر الآن — ${c.dhikr.title} — ${formatNumber(c.totalCount)} من ${formatNumber(c.target)}.`;
  const completed = c.status === 'completed';
  const initialJson = jsonForScript(c);

  return `${HEAD(title, description, baseUrl, `/c/${c.slug}`)}
<body>
<div class="wrap">
  <header class="topbar">${brand()}<a class="top-link" href="/">المنصة</a></header>

  <section class="hero">
    <div class="eyebrow">${starSvg(13)} حملة ذكر جماعي</div>
    <h1>${escapeHtml(c.title)}</h1>
    <p class="dedication">أهداها <b>${escapeHtml(c.creatorName)}</b> إلى <b>${escapeHtml(c.dedicationName)}</b></p>
    ${c.dedicationMessage ? `<blockquote class="quote">${escapeHtml(c.dedicationMessage)}</blockquote>` : ''}
    <div class="ornament-row">${starSvg(16)}</div>
  </section>

  <section class="dhikr-card">
    <div class="label">الذِّكْرُ الْمُخْتَارُ</div>
    <div class="dhikr-text">${escapeHtml(c.dhikr.text)}</div>
    <div class="dhikr-source">${escapeHtml(c.dhikr.source || '')}</div>
    ${c.dhikr.meaning ? `<p class="dhikr-meaning">${escapeHtml(c.dhikr.meaning)}</p>` : ''}
  </section>

  <section class="stats-card" aria-live="polite">
    <div class="stats-head"><h2>تقدّم الحملة</h2><span class="live" id="liveBadge"><i></i> تحديث مباشر</span></div>
    <div class="stat-grid">
      <div class="stat"><b id="totalCount">${formatNumber(c.totalCount)}</b><span>المنجز</span></div>
      <div class="stat"><b id="targetCount">${formatNumber(c.target)}</b><span>الهدف</span></div>
      <div class="stat"><b id="remainingCount">${formatNumber(c.remaining)}</b><span>المتبقي</span></div>
      <div class="stat"><b id="participantCount">${formatNumber(c.participantCount)}</b><span>المشاركون</span></div>
    </div>
    <div class="bar" role="progressbar" id="bar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${c.percent}"><i id="barFill" style="width:${c.percent}%"></i></div>
    <div class="bar-meta"><b id="percentText">${formatNumber(c.percent)}٪ مكتمل</b><span class="status-chip ${completed ? 'done' : ''}" id="statusChip">${completed ? 'اكتملت بفضل الله' : 'نشطة'}</span></div>
    <div class="completed-banner ${completed ? 'show' : ''}" id="completedBanner">بفضل الله، اكتملت حملة الذكر.</div>
  </section>

  <section class="participate" id="participate">
    <h2>شارك في الذكر</h2>
    <p class="note">لا حاجة لتسجيل — اضغط «سبّح» وكل تسبيحة تُضاف إلى الحملة فوراً.</p>
    <div id="joinBox">
      <input class="field" id="nameInput" type="text" maxlength="40" placeholder="اسمك (اختياري) — ليظهر في إحصاءات الحملة" autocomplete="name" aria-label="اسمك اختياري">
      <button class="btn" id="joinBtn" type="button">شارك في الذكر الآن</button>
      <div class="join-error" id="joinError" role="alert"></div>
    </div>
    <div id="counterBox" class="counter-panel hidden">
      <div class="my-count">مساهمتك <b id="myCount">0</b> تسبيحة</div>
      <div class="tap-zone">
        <button class="tap-btn" id="tapBtn" type="button" aria-label="اضغط للتسبيح، عداد سبحان الله">
          <span class="inner">
            <span class="tap-count" id="tapCount">0</span>
            <span class="tap-label">سَبِّح</span>
            <span class="tap-sub">اضغط في أي مكان من الدائرة</span>
          </span>
        </button>
        <p class="tap-hint">كل ضغطة تسبيحة واحدة، وتُحفظ تلقائياً.</p>
        <div class="sync-state" id="syncState" aria-live="polite"></div>
      </div>
    </div>
  </section>

  ${FOOTER}
</div>
${CELEBRATION_OVERLAY}
<script id="initial-data" type="application/json">${initialJson}</script>
<script>
(function () {
  'use strict';
  var initial = JSON.parse(document.getElementById('initial-data').textContent);
  var slug = initial.slug;
  var api = '/api/campaigns/' + encodeURIComponent(slug);
  var storageKey = 'noor_participant_' + slug;
  var pendingKey = 'noor_pending_' + slug;
  var state = initial;
  var completedShown = state.status === 'completed';
  var participant = null;
  var pending = [];
  var flushing = false;
  var flushTimer = null;
  var retryDelay = 1400;

  function safeGet(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
  function safeSet(key, value) { try { window.localStorage.setItem(key, value); } catch (e) {} }
  function safeRemove(key) { try { window.localStorage.removeItem(key); } catch (e) {} }
  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    var bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (var i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
    var hex = '';
    for (var j = 0; j < 16; j++) hex += ('0' + bytes[j].toString(16)).slice(-2);
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }
  function num(value) { return Number(value || 0).toLocaleString('ar-EG'); }
  function $(id) { return document.getElementById(id); }

  try {
    var saved = safeGet(storageKey);
    if (saved) {
      var parsed = JSON.parse(saved);
      if (parsed && parsed.token && parsed.id) participant = parsed;
    }
    var savedPending = safeGet(pendingKey);
    if (savedPending) {
      var p = JSON.parse(savedPending);
      if (Array.isArray(p)) pending = p.filter(function (e) { return e && e.eventId && e.delta > 0; });
    }
  } catch (e) { participant = null; pending = []; }
  if (!participant) pending = [];

  function saveParticipant() {
    if (participant) safeSet(storageKey, JSON.stringify(participant)); else safeRemove(storageKey);
  }
  function savePending() {
    if (pending.length) safeSet(pendingKey, JSON.stringify(pending)); else safeRemove(pendingKey);
  }

  function myCount() { return (participant ? Number(participant.serverCount || 0) : 0) + pending.length; }

  function applyCampaign(next) {
    if (!next || !next.slug) return;
    var wasCompleted = state.status === 'completed';
    var becameCompleted = !wasCompleted && next.status === 'completed';
    state = next;
    renderCampaign();
    if (becameCompleted) celebrate(false);
  }

  function renderCampaign() {
    $('totalCount').textContent = num(state.totalCount);
    $('targetCount').textContent = num(state.target);
    $('remainingCount').textContent = num(Math.max(0, state.target - state.totalCount));
    $('participantCount').textContent = num(state.participantCount);
    $('barFill').style.width = state.percent + '%';
    $('bar').setAttribute('aria-valuenow', String(state.percent));
    $('percentText').textContent = num(state.percent) + '٪ مكتمل';
    var done = state.status === 'completed';
    var chip = $('statusChip');
    chip.textContent = done ? 'اكتملت بفضل الله' : 'نشطة';
    chip.className = 'status-chip' + (done ? ' done' : '');
    var banner = $('completedBanner');
    banner.className = 'completed-banner' + (done ? ' show' : '');
  }

  function renderMine() {
    var has = !!participant;
    $('joinBox').classList.toggle('hidden', has);
    $('counterBox').classList.toggle('hidden', !has);
    if (!has) return;
    var count = myCount();
    $('myCount').textContent = num(count);
    $('tapCount').textContent = num(count);
    var sync = $('syncState');
    if (pending.length === 0) { sync.textContent = 'تمت مزامنة مساهمتك'; sync.className = 'sync-state ok'; }
    else { sync.textContent = 'جارٍ مزامنة ' + num(pending.length) + ' تسبيحة...'; sync.className = 'sync-state'; }
  }

  function setOffline() { $('liveBadge').classList.add('off'); }
  function setOnline() { $('liveBadge').classList.remove('off'); }

  function scheduleFlush(delay) {
    if (flushTimer !== null) return;
    flushTimer = window.setTimeout(function () { flushTimer = null; flush(); }, delay);
  }

  function flush() {
    if (flushing || !participant || pending.length === 0) return;
    flushing = true;
    var batch = pending.slice(0, 50);
    var ids = {};
    batch.forEach(function (e) { ids[e.eventId] = true; });
    fetch(api + '/contributions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Participant-Token': participant.token, 'X-Participant-Id': participant.id },
      body: JSON.stringify({ events: batch })
    }).then(function (res) {
      if (res.status === 401 || res.status === 403) {
        participant = null; pending = [];
        saveParticipant(); savePending();
        $('joinError').textContent = 'انتهت صلاحية المشاركة السابقة، اضغط للمشاركة من جديد.';
        renderMine();
        return null;
      }
      if (!res.ok) throw new Error('http ' + res.status);
      return res.json();
    }).then(function (data) {
      if (!data) return;
      pending = pending.filter(function (e) { return !ids[e.eventId]; });
      participant.serverCount = data.participant.count;
      saveParticipant(); savePending();
      retryDelay = 1400;
      applyCampaign(data.campaign);
      if (data.completedNow) celebrate(true);
    }).catch(function () {
      retryDelay = Math.min(9000, retryDelay + 1500);
    }).then(function () {
      flushing = false;
      renderMine();
      if (pending.length > 0) scheduleFlush(pending.length > 20 ? 350 : 1200);
    });
  }

  function addTap() {
    if (!participant) return;
    var ev = { eventId: uuid(), delta: 1 };
    pending.push(ev);
    savePending();
    renderMine();
    var btn = $('tapBtn');
    btn.classList.add('tap');
    window.setTimeout(function () { btn.classList.remove('tap'); }, 90);
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
    scheduleFlush(650);
  }

  function celebrate(fromTap) {
    var overlay = $('celebrateOverlay');
    if (completedShown && !fromTap) return;
    completedShown = true;
    $('celebrateDetail').textContent = 'تقبّل الله من كل من ساهم في حملة «' + state.title + '».';
    overlay.classList.add('show');
    var box = $('celebrateBox');
    for (var i = 0; i < 26; i++) {
      var s = document.createElement('span');
      s.className = 'particle';
      var angle = (Math.PI * 2 * i) / 26;
      var dist = 130 + Math.random() * 150;
      s.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
      s.style.background = i % 3 === 0 ? '#F5EBD5' : (i % 3 === 1 ? '#E8CC85' : '#D4AF37');
      s.style.animationDelay = (Math.random() * 0.18) + 's';
      box.appendChild(s);
      window.setTimeout(function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; }(s), 1900);
    }
  }

  $('celebrateClose').addEventListener('click', function () { $('celebrateOverlay').classList.remove('show'); });
  $('celebrateOverlay').addEventListener('click', function (ev) { if (ev.target === $('celebrateOverlay')) $('celebrateOverlay').classList.remove('show'); });

  $('joinBtn').addEventListener('click', function () {
    var btn = $('joinBtn');
    btn.disabled = true;
    $('joinError').textContent = '';
    fetch(api + '/participants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName: $('nameInput').value })
    }).then(function (res) {
      if (!res.ok) throw new Error('http ' + res.status);
      return res.json();
    }).then(function (data) {
      participant = { id: data.participant.id, token: data.participant.token, displayName: data.participant.displayName || '', serverCount: data.participant.count };
      pending = [];
      saveParticipant(); savePending();
      applyCampaign(data.campaign);
      renderMine();
    }).catch(function () {
      $('joinError').textContent = 'تعذّر الاتصال، تحقّق من الشبكة وحاول مرة أخرى.';
    }).then(function () { btn.disabled = false; });
  });

  $('tapBtn').addEventListener('click', addTap);

  if ('EventSource' in window) {
    var es = new EventSource(api + '/stream');
    es.addEventListener('state', function (ev) { try { applyCampaign(JSON.parse(ev.data)); setOnline(); } catch (e) {} });
    es.addEventListener('update', function (ev) { try { applyCampaign(JSON.parse(ev.data)); setOnline(); } catch (e) {} });
    es.onopen = setOnline;
    es.onerror = setOffline;
  }

  renderCampaign();
  renderMine();
  if (participant && pending.length > 0) scheduleFlush(300);
})();
</script>
</body>
</html>`;
}

function renderPrivacy({ baseUrl }) {
  return `${HEAD('سياسة الخصوصية · نور الهدى', 'سياسة الخصوصية في تطبيق ومنصة نور الهدى.', baseUrl, '/privacy')}
<body>
<div class="wrap">
  <header class="topbar">${brand()}<a class="top-link" href="/">الرئيسية</a></header>
  <section class="hero">
    <div class="eyebrow">${starSvg(13)} الخصوصية</div>
    <h1>سياسة الخصوصية</h1>
    <p class="dedication">نحترم خصوصيتك، ونجمع أقل قدر ممكن من البيانات لتشغيل الحملات الجماعية.</p>
  </section>
  <div class="legal">
    <h2>ما نجمعه</h2>
    <ul>
      <li>بيانات الحملة التي تنشئها: الاسم، اسم المُهدى إليه، رسالة الإهداء، الذكر، والهدف.</li>
      <li>عدد التسبيحات لكل مشارك ومعرّف عشوائي للمشارك، واسم اختياري إن أدخله المشارك.</li>
      <li>لا نطلب بريداً إلكترونياً ولا رقم هاتف ولا حساباً، ولا نستخدم معرّفات إعلانية.</li>
    </ul>
    <h2>كيف نستخدمها</h2>
    <ul>
      <li>لعرض تقدّم الحملة وإحصاءاتها الحقيقية لصاحب الحملة والمشاركين.</li>
      <li>لإرسال تنبيهات الإنجاز (٢٥٪، ٥٠٪، ٧٥٪، ١٠٠٪) لصاحب الحملة.</li>
      <li>لا نبيع البيانات ولا نشاركها مع جهات إعلانية.</li>
    </ul>
    <h2>التخزين والحماية</h2>
    <ul>
      <li>تُخزَّن مساهماتك على الخادم مرتبطة برمز مشارك سري يُحفظ على جهازك.</li>
      <li>لوحة صاحب الحملة محمية برمز مالك لا يُحفظ على الخادم إلا بصيغة مشفّرة (Hash).</li>
      <li>يمكن للمشارك مسح بياناته المحلية بمسح بيانات التطبيق أو متصفح الويب.</li>
    </ul>
    <h2>أعمالك بينك وبين الله</h2>
    <p>إحصاءاتك الشخصية في التطبيق محفوظة على جهازك فقط، ولا تُرفع إلا المساهمات المتعلقة بالحملات التي تشارك فيها. لا نُظهر أسماء المشاركين إلا إذا اختاروا إدخالها طوعاً.</p>
    <h2>التواصل</h2>
    <p>لأي استفسار أو طلب حذف حملة، تواصل مع صاحب الخادم الذي تستخدمه. هذا التطبيق يمكن استضافته ذاتياً على خادمك الخاص.</p>
  </div>
  ${FOOTER}
</div>
</body>
</html>`;
}

function renderNotFound({ baseUrl }) {
  return `${HEAD('الحملة غير موجودة · نور الهدى', 'لم يتم العثور على هذه الحملة.', baseUrl, '/')}
<body>
<div class="wrap">
  <header class="topbar">${brand()}<a class="top-link" href="/">الرئيسية</a></header>
  <section class="hero center">
    <div class="brand-mark" style="margin:0 auto 14px;width:70px;height:70px">${starSvg(38)}</div>
    <h1>هذه الحملة غير موجودة</h1>
    <p class="dedication">ربما انتهى الرابط أو حدث خطأ في كتابته. يمكنك إنشاء حملة جديدة من التطبيق.</p>
    <div class="hero-actions"><a class="btn ghost" href="/">العودة للرئيسية</a></div>
  </section>
  ${FOOTER}
</div>
</body>
</html>`;
}

function renderError({ status, message, baseUrl }) {
  return `${HEAD('خطأ · نور الهدى', message, baseUrl, '/')}
<body>
<div class="wrap">
  <header class="topbar">${brand()}<a class="top-link" href="/">الرئيسية</a></header>
  <section class="hero center">
    <div class="eyebrow">${starSvg(13)} خطأ ${escapeHtml(status)}</div>
    <h1>عذراً، حدث خطأ</h1>
    <p class="dedication">${escapeHtml(message || 'تعذّر إتمام الطلب.')}</p>
    <div class="hero-actions"><a class="btn ghost" href="/">العودة للرئيسية</a></div>
  </section>
  ${FOOTER}
</div>
</body>
</html>`;
}

module.exports = { renderLanding, renderCampaign, renderPrivacy, renderNotFound, renderError, escapeHtml };
