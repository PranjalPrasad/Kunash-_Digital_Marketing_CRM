/* Shared preview artwork for Creatives and Media library. Pure code (SVG + CSS), no image or video files needed.
   When a creative has a real file URL from the backend, the real image/video is shown instead. */
(function () {
  const PV_CSS = `/* ================= CREATIVE PREVIEWS (image / carousel / video) ================= */
.pv{position:relative;container-type:inline-size;overflow:hidden;isolation:isolate;background:var(--bg)}
.pv-art{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;gap:3cqw;padding:7cqw 6cqw 6cqw;color:#fff;overflow:hidden;background:linear-gradient(135deg,var(--c1,#EF7F1B),var(--c2,#B8520A))}
.pv-art::before,.pv-art::after{content:"";position:absolute;z-index:-1;border-radius:50%;background:rgba(255,255,255,.13)}
.pv-art::before{width:62cqw;height:62cqw;right:-18cqw;top:-24cqw}
.pv-art::after{width:42cqw;height:42cqw;left:-14cqw;bottom:-20cqw}
.pv-brand{display:flex;align-items:center;gap:2cqw;max-width:56%;font-size:4.2cqw;font-weight:600;line-height:1.2}
.pv-brand i{display:grid;place-items:center;flex:none;width:8cqw;height:8cqw;border-radius:50%;background:#fff;color:var(--c2);font-size:3.4cqw;font-style:normal;font-weight:700}
.pv-brand span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pv-h{display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:2;font-size:7.8cqw;font-weight:800;line-height:1.12;letter-spacing:-.01em;text-shadow:0 1px 8px rgba(0,0,0,.2)}
.pv-s{overflow:hidden;margin-top:1.5cqw;font-size:4.2cqw;line-height:1.3;opacity:.92;white-space:nowrap;text-overflow:ellipsis}
.pv-cta{align-self:flex-start;padding:2cqw 5cqw;border-radius:999px;background:#fff;color:var(--c2);font-size:4cqw;font-weight:700;line-height:1.2;white-space:nowrap}
.pv-vid .pv-cta,.pv-vid .pv-s{display:none}
.pv-vid .pv-h{font-size:6.4cqw;-webkit-line-clamp:1}
.pv-mini .pv-art{padding:4cqw}
.pv-mini .pv-play span{width:34%;height:auto;aspect-ratio:1}
.pv-mini .pv-brand{max-width:100%}
.pv-mini .pv-arr,.pv-mini .pv-count{display:none}
.pv-vid .pv-art{padding-bottom:14cqw}
.pv-vid::after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(to top,rgba(0,0,0,.28),transparent 45%)}
.pv-vid .pv-count{right:8px}
.pv-media{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}
.pv-play{position:absolute;inset:0;z-index:2;display:grid;place-items:center;pointer-events:none}
.pv-play span{display:grid;place-items:center;width:15cqw;height:15cqw;border-radius:50%;background:rgba(255,255,255,.93);color:#1a1a1a;box-shadow:0 4px 16px rgba(0,0,0,.28)}
.pv-play svg{width:6.5cqw;height:6.5cqw;margin-left:.8cqw;fill:currentColor}
.pv-bar{position:absolute;left:5cqw;right:5cqw;bottom:3.5cqw;z-index:2;display:flex;align-items:center;gap:2.5cqw;color:#fff;font-size:3.4cqw;font-weight:600}
.pv-trk{flex:1;height:1cqw;border-radius:9px;background:rgba(255,255,255,.35)}
.pv-strip{position:absolute;inset:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}
.pv-strip::-webkit-scrollbar{display:none}
.pv-slide{position:relative;flex:0 0 100%;scroll-snap-align:start}
.pv-arr{position:absolute;bottom:8px;z-index:3;display:grid;place-items:center;width:24px;height:24px;border:0;border-radius:50%;background:rgba(255,255,255,.92);color:#1a1a1a;box-shadow:0 2px 8px rgba(0,0,0,.2);cursor:pointer}
.pv-arr.l{right:38px}.pv-arr.r{right:8px}
.pv-arr svg{width:14px;height:14px}
.pv-count{position:absolute;right:70px;bottom:8px;z-index:3;padding:2px 8px;border-radius:999px;background:rgba(0,0,0,.5);color:#fff;font-size:11px;font-weight:600}
.pv-bs{position:absolute;top:8px;right:8px;z-index:3;display:flex;gap:6px}
.pv-b{padding:2px 7px;border-radius:7px;background:var(--card);color:var(--ink);font-size:11px;font-weight:600;line-height:1.5;box-shadow:0 1px 4px rgba(0,0,0,.15)}
.pv-b.m{color:var(--mute);font-weight:500}
.pv-mini{width:72px;flex:none;border-radius:8px;border:1px solid var(--line)}
.pv-ct{object-fit:contain;padding:12%;background:transparent}
.pv-lb{position:absolute;left:8px;bottom:8px;z-index:3;padding:2px 7px;border-radius:7px;background:var(--card);color:var(--mute);font-size:11px;font-weight:500;line-height:1.5;box-shadow:0 1px 4px rgba(0,0,0,.15)}
.pv-doc{display:grid;place-items:center;color:var(--mute)}
.pv-art>div:nth-child(3){max-width:60%}
.pv-em{position:absolute;z-index:0;right:8cqw;top:50%;width:32cqw;height:32cqw;margin-top:-14cqw}
.pv-em::before{content:"";position:absolute;inset:-22%;border-radius:50%;background:rgba(255,255,255,.16)}
.pv-em svg{position:relative;display:block;width:100%;height:100%}
.pv-logo{position:absolute;inset:0;display:grid;place-items:center}
.pv-logoc{display:grid;place-items:center;height:68%;aspect-ratio:1;border-radius:22%;box-shadow:0 6px 18px rgba(0,0,0,.18)}
.pv-logoi{display:grid;place-items:center;width:68%;aspect-ratio:1;padding:13%;border-radius:50%;background:#fff}
.pv-logoi svg{width:100%;height:100%}
.pv-logoi [fill="#fff"]{fill:var(--c2)}.pv-logoi [fill="var(--c2)"]{fill:var(--c1)}.pv-logoi [stroke="#fff"]{stroke:var(--c2)}
.pv-scene{position:absolute;inset:0;width:100%;height:100%}
.pv-prog{position:absolute;left:0;right:0;bottom:0;z-index:3;height:4px;background:rgba(255,255,255,.3)}
.pv-prog i{display:block;width:0;height:100%;background:#fff}
.pv-vid{cursor:pointer}
.pv-vid .pv-art{padding-bottom:6cqw}
.pv-vid.playing .pv-play{opacity:0}
.pv-vid.playing .pv-prog i{animation:pvProg 4s linear infinite}
.pv-vid.playing .pv-em{animation:pvBob 1.8s ease-in-out infinite}
.pv-vid.playing .pv-h{animation:pvIn .7s ease-out both}
@keyframes pvProg{to{width:100%}}
@keyframes pvBob{50%{transform:translateY(-8%)}}
@keyframes pvIn{from{opacity:0;transform:translateX(-8%)}}
@media (prefers-reduced-motion:reduce){.pv-vid.playing .pv-em,.pv-vid.playing .pv-h,.pv-vid.playing .pv-prog i{animation:none}}
.pv-doc.pv-vid .pv-art>div:nth-child(3){display:none}
.pv-prod{position:absolute;inset:0;overflow:hidden}
.pv-prod::before,.pv-prod::after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.13)}
.pv-prod::before{width:70cqw;height:70cqw;right:-20cqw;top:-26cqw}
.pv-prod::after{width:46cqw;height:46cqw;left:-14cqw;bottom:-20cqw}
.pv-pe{position:absolute;left:50%;top:50%;width:34cqw;height:34cqw;margin:-17cqw 0 0 -17cqw}
.pv-pe::before{content:"";position:absolute;inset:-26%;border-radius:50%;background:rgba(255,255,255,.18)}
.pv-pe svg{position:relative;display:block;width:100%;height:100%;filter:drop-shadow(0 2cqw 3cqw rgba(0,0,0,.2))}
.pv-dc{position:absolute;left:8px;top:8px;z-index:3;padding:2px 8px;border-radius:999px;background:#fff;color:var(--red);font-size:11px;font-weight:700;line-height:1.5;box-shadow:0 1px 4px rgba(0,0,0,.15)}`;
  const A = (window.AdDesk = window.AdDesk || {});
  if (A.pv) return;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const ini = (n) => String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const hueOf = (s) => (String(s).length * 37 + String(s).charCodeAt(0) * 11) % 360;
  const PAL = {
    'Sharma Garments': ['#FF7A59', '#B3261E', 'shirt'], 'Urban Brew Café': ['#A9744F', '#3B2218', 'cup'], 'Kapoor Jewellers': ['#F7C948', '#8A5200', 'diamond'],
    'FitZone Gym': ['#FF4D2E', '#17171C', 'dumbbell'], 'Glow Salon': ['#FF86C0', '#8E24AA', 'sparkle'], 'Green Basket': ['#4CAF50', '#1B5E20', 'leaf'],
    'Bright Smiles Dental': ['#2BD0D8', '#00695C', 'tooth'], 'Nest Interiors': ['#8C9BEA', '#283A7A', 'sofa'], 'EduSpark Classes': ['#6C7BD8', '#241C6B', 'book'], 'Zenith Motors': ['#2F95F0', '#0B2447', 'car'],
  };
  const pal = (client) => PAL[client] || [`hsl(${hueOf(client || 'x')} 78% 52%)`, `hsl(${(hueOf(client || 'x') + 35) % 360} 72% 34%)`, 'sparkle'];
  const E = {
    diamond: '<polygon points="12,38 28,16 72,16 88,38 50,86" fill="#fff"/><polygon points="12,38 88,38 50,86" fill="var(--c2)" opacity=".85"/><path d="M36 16 30 38 50 86 70 38 64 16" fill="none" stroke="#fff" stroke-width="2.5" opacity=".9"/>',
    cup: '<rect x="18" y="34" width="52" height="46" rx="12" fill="#fff"/><path d="M68 44h6a12 12 0 0 1 0 24h-8" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><rect x="12" y="82" width="68" height="6" rx="3" fill="var(--c2)"/><path d="M34 26c-6-6 6-8 0-14M50 26c-6-6 6-8 0-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
    dumbbell: '<rect x="26" y="45" width="48" height="10" rx="4" fill="#fff"/><rect x="14" y="28" width="12" height="44" rx="5" fill="#fff"/><rect x="74" y="28" width="12" height="44" rx="5" fill="#fff"/><rect x="5" y="36" width="9" height="28" rx="4" fill="var(--c2)"/><rect x="86" y="36" width="9" height="28" rx="4" fill="var(--c2)"/>',
    sparkle: '<path d="M50 8 59 41 92 50 59 59 50 92 41 59 8 50 41 41Z" fill="#fff"/><path d="M80 12l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="var(--c2)"/><path d="M20 70l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="var(--c2)"/>',
    leaf: '<circle cx="50" cy="50" r="40" fill="#fff"/><path d="M26 74C26 40 44 24 76 24 76 56 60 76 26 74Z" fill="var(--c2)"/><path d="M26 74 56 44" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    tooth: '<path d="M24 20c8-8 18-4 26-4s18-4 26 4c8 9 4 24-2 34-4 8-4 26-12 26-6 0-6-14-12-14s-6 14-12 14c-8 0-8-18-12-26-6-10-10-25-2-34Z" fill="#fff"/><path d="M36 38q14 10 28 0" fill="none" stroke="var(--c2)" stroke-width="4" stroke-linecap="round"/>',
    sofa: '<rect x="22" y="26" width="56" height="30" rx="10" fill="#fff"/><rect x="8" y="42" width="18" height="34" rx="8" fill="var(--c2)"/><rect x="74" y="42" width="18" height="34" rx="8" fill="var(--c2)"/><rect x="18" y="52" width="64" height="26" rx="8" fill="#fff"/><rect x="22" y="78" width="5" height="10" fill="var(--c2)"/><rect x="73" y="78" width="5" height="10" fill="var(--c2)"/>',
    book: '<path d="M50 24 8 18v62l42 6Z" fill="#fff"/><path d="M50 24 92 18v62l-42 6Z" fill="var(--c2)" opacity=".92"/><path d="M18 34l24 3M18 46l24 3M18 58l24 3" stroke="var(--c2)" stroke-width="3" stroke-linecap="round"/><path d="M58 37l24-3M58 49l24-3" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>',
    car: '<path d="M8 62v-8c0-4 3-7 7-7h6l10-16c2-3 5-5 9-5h22c4 0 7 2 9 5l11 16h6c4 0 7 3 7 7v8c0 3-3 5-5 5H13c-3 0-5-2-5-5Z" fill="#fff"/><path d="M33 47l7-12h20l10 12Z" fill="var(--c2)" opacity=".85"/><circle cx="30" cy="68" r="11" fill="var(--c2)" stroke="#fff" stroke-width="4"/><circle cx="72" cy="68" r="11" fill="var(--c2)" stroke="#fff" stroke-width="4"/>',
    shirt: '<path d="M36 12 8 30l12 18 10-6v44h40V42l10 6 12-18L64 12c-2 8-8 12-14 12s-12-4-14-12Z" fill="#fff"/><path d="M36 12c2 8 8 12 14 12s12-4 14-12" fill="var(--c2)" opacity=".85"/>',
  };
  const emblem = (kind) => `<svg viewBox="0 0 100 100" aria-hidden="true">${E[kind] || E.sparkle}</svg>`;
  const dom = (c) => String(c.link || '').replace(/^https?:\/\//, '').split('/')[0];

  /* Ad-style banner (slide 0 = offer, 1 = caption, 2 = call to action) */
  function art(c, i = 0) {
    const [c1, c2, kind] = pal(c.client);
    const T = [[c.offer || c.title, c.campaign || c.client, 'Shop now'], [c.caption || c.title, c.title, 'Learn more'], ['Visit us today', dom(c) || c.client, 'Shop now']][i % 3];
    const a = 135 + i * 35;
    return `<div class="pv-art" style="--c1:${c1};--c2:${c2};background:linear-gradient(${a}deg,${c1},${c2})"><div class="pv-em">${emblem(kind)}</div><div class="pv-brand"><i>${esc(ini(c.client))}</i><span>${esc(c.client)}</span></div><div><div class="pv-h">${esc(T[0])}</div><div class="pv-s">${esc(T[1])}</div></div><span class="pv-cta">${T[2]}</span></div>`;
  }
  /* Square brand logo */
  function logo(client) {
    const [c1, c2, kind] = pal(client);
    return `<div class="pv-logo" style="--c1:${c1};--c2:${c2}"><div class="pv-logoc" style="background:linear-gradient(135deg,${c1},${c2})"><div class="pv-logoi">${emblem(kind)}</div></div></div>`;
  }
  /* Soft landscape "photo" */
  const SC = [['#FFD2A8', '#C0392B', '#FFB347'], ['#FFE3C2', '#6D4C41', '#D7A86E'], ['#FFE9A8', '#B8860B', '#F7C948'], ['#FFC8B0', '#7A1F12', '#FF4D2E'], ['#FFC1DA', '#7B1FA2', '#FF86C0'], ['#C9F0D0', '#1B5E20', '#7BCB7E'], ['#C8F3F5', '#00695C', '#2BD0D8'], ['#D6DBFF', '#283A7A', '#8C9BEA'], ['#C9D8FF', '#0B2447', '#2F95F0'], ['#FFD6C0', '#4A148C', '#FF8A65']];
  function scene(n) {
    const [top, base, acc] = SC[n % SC.length], id = 'sc' + n;
    const hill = (k, amp, fr, ph, y0, op) => { let d = `M0 ${y0}`; for (let x = 0; x <= 120; x += 4) d += ` L${x} ${(y0 - amp * Math.sin(x * fr + ph) - amp * 0.5 * Math.sin(x * fr * 2.3 + ph * 2)).toFixed(1)}`; return `<path d="${d} L120 80 L0 80Z" fill="${base}" opacity="${op}"/><path d="${d} L120 80 L0 80Z" fill="${acc}" opacity="${(0.18 - k * 0.04).toFixed(2)}"/>`; };
    return `<svg class="pv-scene" viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${base}"/></linearGradient></defs><rect width="120" height="80" fill="url(#${id})"/><circle cx="${30 + (n * 17) % 60}" cy="${18 + (n * 7) % 12}" r="9" fill="#fff" opacity=".92"/>${hill(0, 5, 0.06, n, 48, 0.55)}${hill(1, 6, 0.05, n + 2, 56, 0.72)}${hill(2, 5, 0.07, n + 4, 64, 0.86)}${hill(3, 4, 0.08, n + 6, 72, 1)}</svg>`;
  }
  /* Product shot: pictogram on a brand-coloured tile */
  function product(p) {
    const [c1, c2, k0] = pal(p.client);
    return `<div class="pv-prod" style="--c1:${c1};--c2:${c2};background:linear-gradient(135deg,${c1},${c2})"><div class="pv-pe">${emblem(p.img || k0)}</div></div>`;
  }
  const playBtn = '<div class="pv-play"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></div>';
  const prog = '<div class="pv-prog"><i></i></div>';

  /* Click a video preview to play or pause the demo (real uploaded videos play for real) */
  document.addEventListener('click', (e) => {
    const v = e.target.closest('.pv-vid'); if (!v || e.target.closest('[data-act],[data-pv],button,a,.pv-count')) return;
    const el = v.querySelector('video');
    if (el && el.controls) return;
    const on = !v.classList.contains('playing');
    v.classList.toggle('playing', on);
    if (el) { on ? el.play() : el.pause(); }
  });
  if (!document.getElementById('pv-css')) { const s = document.createElement('style'); s.id = 'pv-css'; s.textContent = PV_CSS; document.head.appendChild(s); }
  A.pv = { esc, ini, art, logo, scene, product, emblem, playBtn, prog, pal };
})();

/* Creatives & approvals page: connected to the Spring Boot backend (port 8099). No dummy data.

   Backend (CreativeController, base /api/creatives) + Media library (MediaFileController):
     POST /clients/{id}/media (multipart: files)  -> uploads the files, returns their ids      (Media library)
     GET  /creatives                              list (paged)       GET  /creatives/{id}         { creative, versions }
     POST /creatives                              { clientId, title, format, offer, caption, link, mediaFileIds, submit }
     PUT  /creatives/{id}                         { title, productId, campaignId, offer, caption, link }
     POST /creatives/{id}/versions                { note, offer, caption, link, mediaFileIds }
     POST /creatives/{id}/submit | /remind        no body
     POST /creatives/{id}/approve | /request-changes   { comment, decidedByName }
     POST /creatives/{id}/comments                { text }
     GET  /creatives/{id}/history                 activity log
     GET  /media/{id}/download?inline=true | /media/{id}/thumbnail   need the token, so they are fetched as blobs

   A creative's files are uploaded to the Media library first, then the creative is created with their ids. */
(function () {
  const A = window.AdDesk, K = window.KunashApi, $ = (s) => document.querySelector(s);
  if (!A) throw new Error('window.AdDesk is missing: load /component/modals.js before creatives.js');
  if (!K) throw new Error('/js/api.js must be loaded before creatives.js');
  if (typeof A.toast !== 'function') A.toast = (m) => { console.warn('[toast]', m); alert(m); };
  if (typeof A.icons !== 'function') A.icons = () => { if (window.lucide) window.lucide.createIcons(); };
  const PV = A.pv || { esc: (t) => String(t == null ? '' : t), art: () => '', logo: () => '', scene: () => '', product: () => '', emblem: () => '', playBtn: '', prog: '', pal: () => [] };
  const { esc } = PV;
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const PAGE = 8;
  const W = 'Waiting for approval', CH = 'Changes requested';
  const ORIGIN = (() => { const b = K.baseUrl || K.base || K.BASE_URL || ''; try { return /^https?:/.test(b) ? new URL(b).origin : location.protocol + '//' + location.hostname + ':8099'; } catch (e) { return location.protocol + '//' + location.hostname + ':8099'; } })();
  const fullUrl = (p) => (/^https?:/i.test(p) ? p : p.startsWith('/api/') ? ORIGIN + p : ORIGIN + '/api' + (p.startsWith('/') ? p : '/' + p));

  /* ------------------------------------------------------------------ helpers */
  const listOf = (d) => (Array.isArray(d) ? d : (d && (d.content || d.items || d.data)) || []);
  const nm = (v) => (v && typeof v === 'object' ? v.name || v.fullName || v.email || '' : v || '');
  const errMsg = (e) => (e && (e.status === 401 || e.status === 403) ? 'Access denied or session expired. Please sign in again.' : (e && e.message) || 'Something went wrong');
  const title = (v) => String(v || '').toLowerCase().replace(/_/g, ' ').replace(/^\w/, (m) => m.toUpperCase());
  const fdate = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const ago = (iso) => {
    if (!iso) return '';
    const t = new Date(iso).getTime(); if (isNaN(t)) return '';
    const m = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (m < 1) return 'Just now'; if (m < 60) return m + ' min ago';
    if (m < 1440) return Math.round(m / 60) + ' hr ago';
    if (m < 43200) { const d = Math.round(m / 1440); return d === 1 ? 'Yesterday' : d + ' days ago'; }
    return fdate(iso);
  };
  const statusUI = (v) => {
    const s = String(v || '').toUpperCase();
    if (/OUTDATED|STALE/.test(s)) return 'Outdated';
    if (/CHANGE|REVISION|REJECT/.test(s)) return CH;
    if (/DRAFT/.test(s)) return 'Draft';
    if (/WAIT|PEND|REVIEW|SENT|SUBMIT/.test(s)) return W;
    if (/APPROV/.test(s)) return 'Approved';
    return title(v) || 'Draft';
  };
  const fmtUI = (v) => ({ IMAGE: 'Image', CAROUSEL: 'Carousel', VIDEO: 'Video' }[String(v || '').toUpperCase()] || title(v) || 'Image');
  const fmtEnum = (v) => String(v || 'Image').toUpperCase().replace(/\s+/g, '_');
  const roleUI = (r) => (/client/i.test(r || '') ? 'Client' : /system|auto/i.test(r || '') ? 'System' : 'Team');
  const TABS = ['All', W, CH, 'Outdated', 'Approved', 'Draft'];

  /* ------------------------------------------------------------------ authenticated fetch (files and uploads need the token) */
  const JWT = /^eyJ[\w-]+\.[\w-]+\.[\w-]*$/;
  function findToken() {
    for (const n of ['getToken', 'getAccessToken', 'token', 'accessToken']) { try { const v = typeof K[n] === 'function' ? K[n]() : K[n]; if (typeof v === 'string' && v) return v; } catch (e) { /* next */ } }
    if (typeof A.getToken === 'function') { try { const t = A.getToken(); if (t) return t; } catch (e) { /* next */ } }
    for (const name of ['localStorage', 'sessionStorage']) {
      let s; try { s = window[name]; } catch (e) { continue; }
      for (let i = 0; i < s.length; i++) {
        let k, v; try { k = s.key(i); v = s.getItem(k); } catch (e) { continue; }
        if (!v) continue;
        if (v[0] === '"') { try { v = JSON.parse(v); } catch (e) { /* keep */ } }
        if (typeof v === 'string' && JWT.test(v) && !/refresh/i.test(k)) return v;
        if (typeof v === 'string' && v[0] === '{') { try { const o = JSON.parse(v); const t = o.accessToken || o.access_token || o.token; if (typeof t === 'string' && t) return t; } catch (e) { /* not json */ } }
      }
    }
    return '';
  }
  async function authFetch(path, opts = {}, retry = true) {
    const headers = Object.assign({ Accept: 'application/json' }, opts.headers || {});
    const token = findToken(); if (token) headers.Authorization = 'Bearer ' + token;
    let res;
    try { res = await fetch(fullUrl(path), Object.assign({}, opts, { headers })); }
    catch (e) { throw new Error('Cannot reach the server. Check that the backend is running on ' + ORIGIN); }
    if (res.status === 401 && retry) { try { await K.get('/clients', { page: 0, size: 1 }); } catch (e) { /* api.js refreshes the token or redirects to login */ } return authFetch(path, opts, false); }
    return res;
  }
  const blobs = new Map();
  function blobUrl(path) {
    if (blobs.has(path)) return blobs.get(path);
    const p = (async () => {
      const res = await authFetch(path, { headers: { Accept: '*/*' } });
      if (!res.ok) { const e = new Error('File could not be loaded (' + res.status + ')'); e.status = res.status; throw e; }
      return URL.createObjectURL(await res.blob());
    })();
    blobs.set(path, p); p.catch(() => blobs.delete(path));
    return p;
  }
  const queue = []; let active = 0;
  function pump() { while (active < 4 && queue.length) { const job = queue.shift(); active++; job().catch(() => {}).finally(() => { active--; pump(); }); } }
  /* Real pictures: <img data-src="/api/media/.."> is replaced by the fetched blob. If it fails the placeholder tile stays. */
  function hydrate(root) {
    if (!root) return;
    root.querySelectorAll('img[data-src]').forEach((img) => {
      const path = img.dataset.src; img.removeAttribute('data-src');
      queue.push(async () => {
        try { const u = await blobUrl(path); if (img.isConnected) { img.src = u; img.classList.remove('opacity-0'); } }
        catch (e) {
          const alt = img.dataset.alt; if (alt && img.isConnected && !img.dataset.retry) { img.dataset.retry = '1'; try { const u = await blobUrl(alt); img.src = u; img.classList.remove('opacity-0'); return; } catch (e2) { /* fall through */ } }
          console.warn('[creatives] could not load file:', path, e && e.status, e && e.message);
          if (img.isConnected) { img.insertAdjacentHTML('afterend', '<span class="pv-lb">Could not load file' + (e && e.status ? ' (' + e.status + ')' : '') + '</span>'); img.remove(); }
        }
      });
    });
    pump();
  }
  let busyEl = null;
  function busy(msg) {
    if (!msg) { if (busyEl) { busyEl.remove(); busyEl = null; } return; }
    if (!busyEl) { busyEl = document.createElement('div'); busyEl.className = 'fixed inset-0 z-[70] grid place-items-center bg-black/40'; document.body.append(busyEl); }
    busyEl.innerHTML = `<div class="flex items-center gap-2 rounded-xl bg-card px-4 py-3 text-[13px] font-medium shadow-2xl">${ic('loader', 'h-4 w-4 animate-spin')}${esc(msg)}</div>`; A.icons();
  }

  /* ------------------------------------------------------------------ MAPPING: backend response -> UI row */
  const normMedia = (f) => {
    const ct = String(f.contentType ?? f.mimeType ?? '').toLowerCase(), t = String(f.mediaType ?? f.type ?? '').toUpperCase();
    const id = f.mediaFileId ?? f.fileId ?? f.mediaId ?? f.id ?? (f.mediaFile && f.mediaFile.id);
    return { id, name: f.name ?? f.fileName ?? '', video: t === 'VIDEO' || ct.startsWith('video/'), url: f.downloadUrl ?? f.url ?? (id != null ? `/api/media/${id}/download` : ''), thumb: f.thumbnailUrl ?? '' };
  };
  const inline = (u) => u + (u.includes('?') ? '&' : '?') + 'inline=true';
  const imgPath = (m, big) => (big || !m.thumb ? inline(m.url) : m.thumb);
  const norm = (r) => {
    const status = statusUI(r.status), files = (r.media || []).map(normMedia).filter((m) => m.url), by = r.decidedByName || '';
    if ((r.media || []).length && !files.length) console.warn('[creatives] this media item has no id or url I can read (send me this line):', r.media[0]);
    return {
      mediaCount: (r.media || []).length,
      id: r.id, title: r.title || '', format: fmtUI(r.format ?? r.formatLabel), version: +r.currentVersion || 1, status, days: status === W ? (+r.waitingDays || 0) : 0,
      client: r.clientName || '', clientId: r.clientId, campaign: r.campaignName || '', campaignId: r.campaignId, product: r.productName || '', productId: r.productId,
      offer: r.offer || '', caption: r.caption || '', link: r.link || '', reason: r.outdatedReason || '',
      approvedBy: by ? by + (r.decidedAt ? ', ' + fdate(r.decidedAt) : '') : '',
      files, kind: files[0] && files[0].video ? 'video' : 'image', versions: [], log: [],
    };
  };
  /* GET /creatives/{id} returns { creative, versions } */
  const normDetail = (d) => {
    const c = norm(d.creative || d);
    const vs = (d.versions || []).map((v) => [+(v.version ?? v.versionNumber ?? v.number) || 0, v.note ?? v.changeNote ?? v.description ?? '']).sort((a, b) => b[0] - a[0]);
    c.versions = vs.length ? vs.map(([n, t], i) => [n, t || (i ? 'Earlier version' : 'Latest version')]) : [[c.version, 'Latest version']];
    return c;
  };
  const normLog = (x) => ({
    who: nm(x.actorName ?? x.userName ?? x.actor ?? x.createdByName ?? x.createdBy ?? x.author) || 'System',
    role: roleUI(x.actorRole ?? x.role ?? x.actorType ?? x.authorRole),
    text: x.message ?? x.description ?? x.comment ?? x.text ?? x.action ?? '',
    at: x.createdAt ?? x.at ?? x.timestamp ?? x.date ?? '',
  });

  /* ------------------------------------------------------------------ state + loading */
  let C = [];
  const clientIds = {};                                    // client name -> id
  const find = (id) => C.find((c) => String(c.id) === String(id));
  const st = { tab: 'All', q: '', c: '', f: '', cp: '', so: 'new', page: 1, view: 'cards', narrow: false, loading: true, error: '' };
  { const fd = $('#fd'); if (fd) fd.remove(); }              // the API has no designer field, so this filter is removed

  async function loadAll() {
    const rows = [];
    for (let page = 0; page < 50; page++) {
      const part = listOf(await K.get('/creatives', { page, size: 100, sort: 'new' }));
      rows.push(...part);
      if (part.length < 100) break;
    }
    if (rows.length) console.info('[creatives] first row from API (check the field names):', rows[0]);
    return rows.map(norm);
  }
  async function loadClients() {
    const names = [];
    try {
      for (let page = 0; page < 50; page++) {
        const part = listOf(await K.get('/clients', { page, size: 100 }));
        part.forEach((c) => { const n = c.name || c.businessName || c.companyName; if (n) { clientIds[n] = c.id; names.push(n); } });
        if (part.length < 100) break;
      }
    } catch (e) { /* a role without access to /clients: use the client names that came with the creatives */ }
    C.forEach((c) => { if (c.client && !(c.client in clientIds)) { clientIds[c.client] = c.clientId; names.push(c.client); } });
    A.clients = [...new Set(names)].sort();           // also used by the Upload form
  }
  const opts = (sel, first, items, keep) => { const el = $(sel); el.innerHTML = first + items.map((n) => `<option>${esc(n)}</option>`).join(''); el.value = items.includes(keep) || keep === '-' ? keep : ''; };
  function fillFilters() {
    opts('#fc', '<option value="">All clients</option>', A.clients || [], st.c);
    opts('#fcp', '<option value="">All campaigns</option><option value="-">Not linked to a campaign</option>', [...new Set(C.map((c) => c.campaign).filter(Boolean))].sort(), st.cp);
  }
  async function load() {
    if (!C.length) { st.loading = true; render(); }
    try { C = await loadAll(); st.error = ''; await loadClients(); fillFilters(); }
    catch (e) { console.error('[creatives] load failed:', e); st.error = errMsg(e); }
    st.loading = false; render();
  }

  /* ------------------------------------------------------------------ UI helpers */
  const SS = { Approved: '', [W]: 'background:var(--soft);color:var(--or)', [CH]: 'am', Outdated: 'dn', Draft: 'g' };
  const chip = (s) => { const v = SS[s]; return v === 'am' || v === 'dn' ? `<span class="chip whitespace-nowrap ${v}">${esc(s)}</span>` : `<span class="chip whitespace-nowrap" ${v === 'g' ? 'style="background:var(--hover);color:var(--mute)"' : v ? `style="${v}"` : ''}>${esc(s)}</span>`; };
  const waitTxt = (c) => (c.status === W ? (c.days ? `Waiting ${c.days} day${c.days > 1 ? 's' : ''}` : 'Submitted today') : '');
  const waitCls = (c) => (c.days >= 3 ? 'text-[var(--amb)] font-medium' : 'text-mute');
  const BG = 'background:linear-gradient(135deg,var(--soft),var(--hover))';
  const imgTag = (m, c, big) => `<img data-src="${esc(imgPath(m, big))}" ${big && m.thumb ? `data-alt="${esc(m.thumb)}"` : !big ? `data-alt="${esc(inline(m.url))}"` : ''} alt="${esc(c.title)}" class="pv-media opacity-0 transition-opacity duration-200" ${big ? 'style="object-fit:contain"' : ''}>`;
  /* The creative's real uploaded files. Only a creative with no file at all falls back to a generated placeholder. */
  const media = (c, big) => {
    if (c.files.length) {
      if (c.kind === 'video') return `<div class="absolute inset-0 grid place-items-center text-white" style="background:linear-gradient(135deg,#1f2937,#0b1220)"><div class="grid max-w-full place-items-center gap-2 px-4 text-center">${big ? `<button type="button" data-act="playvideo" data-id="${esc(c.id)}" aria-label="Play video" class="grid h-14 w-14 place-items-center rounded-full bg-card text-ink shadow-lg">${ic('play', 'h-6 w-6')}</button>` : `<span class="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink">${ic('play', 'h-5 w-5')}</span>`}<span class="max-w-full truncate text-xs opacity-80">${esc(c.files[0].name || 'Video')}</span></div></div>`;
      if (c.format === 'Carousel' && c.files.length > 1) return `<div class="pv-strip">${c.files.map((m) => `<div class="pv-slide"><div class="absolute inset-0 grid place-items-center text-mute" style="${BG}">${ic('image', 'h-8 w-8')}</div>${imgTag(m, c, big)}</div>`).join('')}</div><button type="button" class="pv-arr l" data-pv="-1" aria-label="Previous slide">${ic('chevron-left', '')}</button><button type="button" class="pv-arr r" data-pv="1" aria-label="Next slide">${ic('chevron-right', '')}</button><span class="pv-count">1/${c.files.length}</span>`;
      return `<div class="absolute inset-0 grid place-items-center text-mute" style="${BG}">${ic('image', 'h-8 w-8')}</div>${imgTag(c.files[0], c, big)}`;
    }
    return `${PV.art(c, 0)}<span class="pv-lb">${c.mediaCount ? 'File info not readable' : 'No file attached'}</span>`;
  };
  const thumb = (c, o = {}) => `<div class="pv ${o.cls || 'aspect-[16/10]'}">${media(c, o.big)}${o.mini ? '' : `<div class="pv-bs"><span class="pv-b">v${c.version}</span><span class="pv-b m">${esc(c.format)}</span></div>`}</div>`;
  const ib = (act, id, icon, label) => `<button type="button" class="ibtn" data-act="${act}" data-id="${esc(id)}" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const second = (c) => c.status === W ? ib('remind', c.id, 'bell-ring', 'Remind client') : c.status === CH || c.status === 'Outdated' ? ib('version', c.id, 'upload', 'Upload new version') : c.status === 'Draft' ? (c.files.length ? ib('submit', c.id, 'send', 'Submit for approval') : ib('version', c.id, 'upload', 'Add file and submit')) : '';
  const actions = (c) => ib('view', c.id, 'eye', 'View') + second(c);
  const msgBox = (icon, head, sub, btn) => `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic(icon)}</div><b>${head}</b><span class="text-xs text-mute">${sub}</span>${btn || ''}</div>`;

  const base = () => {
    const q = st.q.trim().toLowerCase();
    return C.filter((c) => (!q || [c.title, c.client, c.campaign].some((x) => String(x).toLowerCase().includes(q))) && (!st.c || c.client === st.c) && (!st.f || c.format === st.f) && (!st.cp || (st.cp === '-' ? !c.campaign : c.campaign === st.cp)));
  };
  function filtered() {
    const by = { new: (a, b) => (+b.id || 0) - (+a.id || 0), wait: (a, b) => (b.status === W) - (a.status === W) || b.days - a.days, name: (a, b) => a.title.localeCompare(b.title), client: (a, b) => a.client.localeCompare(b.client) };
    return base().filter((c) => st.tab === 'All' || c.status === st.tab).sort(by[st.so]);
  }
  const count = (s) => C.filter((c) => c.status === s).length;

  function summary() {
    const K2 = [['image', 'Total creatives', C.length], ['clock', 'Waiting for approval', count(W)], ['message-square-warning', 'Changes requested', count(CH)], ['file-warning', 'Outdated', count('Outdated')], ['circle-check', 'Approved', count('Approved')]];
    $('#kpis').style.gridTemplateColumns = `repeat(${K2.length},minmax(0,1fr))`;
    $('#kpis').innerHTML = K2.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
    const o = count('Outdated');
    $('#alert').innerHTML = o ? `<div class="flex flex-wrap items-center gap-2 rounded-xl bg-[var(--redbg)] px-3 py-2.5 text-[13px] text-[var(--red)]"><span class="shrink-0">${ic('alert-triangle')}</span><span class="min-w-0 flex-1"><b>${o} creative${o > 1 ? 's' : ''} may be outdated</b> because a price or offer changed. Upload a revised version and get it approved again.</span><button type="button" class="btn-o shrink-0 bg-card" data-tab="Outdated">Show outdated</button></div>` : '';
    const b = base();
    $('#fst').innerHTML = TABS.map((t) => `<option value="${t}" ${st.tab === t ? 'selected' : ''}>${t === 'All' ? 'All status' : t} (${t === 'All' ? b.length : b.filter((c) => c.status === t).length})</option>`).join('');
    $('#fclr').classList.toggle('hidden', !(st.q || st.tab !== 'All' || st.c || st.f || st.cp));
  }

  function render() {
    summary();
    const rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / PAGE));
    st.page = Math.min(st.page, pages);
    const sl = rows.slice((st.page - 1) * PAGE, st.page * PAGE), cards = st.narrow || st.view === 'cards';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (cards ? 'cards' : 'table'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });

    if (st.loading) {
      $('#list').innerHTML = msgBox('loader', 'Loading creatives…', 'Please wait');
    } else if (st.error) {
      $('#list').innerHTML = msgBox('wifi-off', 'Could not load creatives', esc(st.error), '<button type="button" class="btn-o" data-act="retry">Retry</button>');
    } else if (!sl.length) {
      $('#list').innerHTML = C.length
        ? msgBox('search-x', 'No creatives found', 'Change the filters or upload a new creative.', '<button type="button" class="btn-o" data-act="clear">Clear filters</button>')
        : msgBox('image', 'No creatives yet', 'Upload your first creative to get started.');
    } else if (cards) {
      $('#list').innerHTML = `<div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-3 p-3">${sl.map((c) => `
        <div class="min-w-0 overflow-hidden rounded-xl border border-line">
          ${thumb(c)}
          <div class="p-3"><div class="flex min-w-0 items-start justify-between gap-2"><div class="min-w-0"><b class="block truncate text-[13px]">${esc(c.title)}</b><span class="block truncate text-xs text-mute">${esc(c.client)}</span></div></div>
            <div class="mt-2 flex flex-wrap items-center gap-1.5">${chip(c.status)}${waitTxt(c) ? `<span class="text-[11px] ${waitCls(c)}">${waitTxt(c)}</span>` : ''}</div>
            <p class="mt-2 line-clamp-2 min-h-[2rem] break-words text-xs text-mute">${esc(c.reason || c.offer || c.caption)}</p>
            <div class="mt-3 flex items-center justify-between gap-2"><span class="min-w-0 truncate text-[11px] text-mute">${esc(c.campaign || 'Not linked to a campaign')}</span><div class="flex shrink-0 gap-1.5">${actions(c)}</div></div></div>
        </div>`).join('')}</div>`;
    } else {
      $('#list').innerHTML = `<div class="overflow-x-auto"><table class="w-full min-w-[820px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">Creative</th><th class="px-2 font-medium">Format</th><th class="px-2 font-medium">Version</th><th class="px-2 font-medium">Campaign</th><th class="px-2 font-medium">Waiting</th><th class="px-2 font-medium">Status</th><th class="py-2 pl-2 pr-3 text-right font-medium">Actions</th></tr></thead><tbody>${sl.map((c) => `
        <tr class="border-t border-line hover:bg-hov/50">
          <td class="max-w-[290px] py-2 pl-3 pr-2"><div class="flex min-w-0 items-center gap-2.5">${thumb(c, { cls: 'pv-mini aspect-[16/10]', mini: true })}<div class="min-w-0"><b class="block truncate">${esc(c.title)}</b><span class="block truncate text-xs text-mute">${esc(c.client)}</span></div></div></td>
          <td class="px-2">${esc(c.format)}</td><td class="px-2">v${c.version}</td><td class="max-w-[170px] truncate px-2">${esc(c.campaign || '-')}</td>
          <td class="whitespace-nowrap px-2 text-xs ${waitCls(c)}">${waitTxt(c) || '-'}</td><td class="px-2">${chip(c.status)}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${actions(c)}</div></td></tr>`).join('')}</tbody></table></div>`;
    }
    const from = rows.length ? (st.page - 1) * PAGE + 1 : 0;
    $('#pager').innerHTML = `<span>Showing ${from}–${Math.min(st.page * PAGE, rows.length)} of ${rows.length} creatives</span><div class="flex items-center gap-2"><button type="button" class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${pages}</span><button type="button" class="ibtn disabled:opacity-40" data-act="next" aria-label="Next page" ${st.page >= pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    A.icons();
    hydrate($('#list'));
  }

  /* ------------------------------------------------------------------ details popup */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  function detail(id, loading) {
    const c = find(id); if (!c) return;
    closeDetail();
    const row = (l, v) => `<div class="grid grid-cols-[92px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${l}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const note = c.status === 'Outdated' ? `<div class="rounded-lg bg-[var(--redbg)] p-3 text-[13px] text-[var(--red)]"><b class="flex items-center gap-1.5">${ic('file-warning')}Outdated</b><p class="mt-1">${esc(c.reason || 'A price or offer changed after approval.')}</p></div>`
      : c.status === 'Approved' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--grnbg)] p-3 text-[13px] font-semibold text-[var(--grn)]">${ic('circle-check')}Approved by ${esc(c.approvedBy || 'client')}</div>`
      : c.status === CH ? `<div class="rounded-lg bg-[var(--ambbg)] p-3 text-[13px] text-[var(--amb)]"><b class="flex items-center gap-1.5">${ic('message-square-warning')}Client asked for changes</b><p class="mt-1">Upload a new version to send it back for approval.</p></div>` : '';
    const B = (act, label, icon, p) => `<button type="button" class="${p ? 'btn-p' : 'btn-o'}" data-act="${act}" data-id="${esc(c.id)}">${ic(icon, 'h-3.5 w-3.5')}${label}</button>`;
    const btns = c.status === 'Draft' ? [c.files.length ? B('submit', 'Submit for approval', 'send', 1) : B('version', 'Add file and submit', 'upload', 1)] : c.status === W ? [B('decision', 'Record client decision', 'circle-check', 1), B('remind', 'Remind client', 'bell-ring')] : c.status === 'Approved' ? [B('version', 'Upload new version', 'upload', 1)] : [B('version', c.status === 'Outdated' ? 'Upload revised version' : 'Upload new version', 'upload', 1)];
    btns.push(B('edit', 'Edit details', 'pencil'), B('comment', 'Add comment', 'message-square-plus'));
    const versions = c.versions.length ? c.versions : [[c.version, 'Latest version']];
    const el = document.createElement('div');
    el.id = 'detail'; el.dataset.cid = c.id; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Creative details" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${esc(c.title)}</h2><span class="block truncate text-xs text-mute">${esc(c.client)}${waitTxt(c) ? ', ' + waitTxt(c).toLowerCase() : ''}</span></div>${chip(c.status)}<button type="button" data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        <div id="dpv" class="overflow-hidden rounded-xl border border-line">${thumb(c, { cls: 'aspect-[16/10]', big: true })}</div>
        ${note}
        <div class="divide-y divide-line">${row('Campaign', esc(c.campaign || 'Not linked'))}${c.product ? row('Product', esc(c.product)) : ''}${row('Format', esc(c.format) + ', v' + c.version)}${row('Offer', esc(c.offer || 'No offer'))}${row('Caption', esc(c.caption || '-'))}${row('Link', `<span class="break-all">${esc(c.link || '-')}</span>`)}</div>
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Versions</h3><div class="space-y-1.5">${versions.map(([v, n], i) => `<div class="flex min-w-0 items-center gap-2 text-[13px]"><b class="w-8 shrink-0">v${v}</b><span class="min-w-0 flex-1 truncate text-mute">${esc(n)}</span>${i ? '<span class="chip" style="background:var(--hover);color:var(--mute)">Replaced</span>' : chip(c.status)}</div>`).join('')}</div></div>
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Comments and activity</h3><div class="space-y-2.5">${loading ? '<p class="text-[13px] text-mute">Loading activity…</p>' : c.log.length ? c.log.map((l) => `<div class="flex gap-2.5 text-[13px]"><span class="mt-1.5 h-2 w-2 shrink-0 rounded-full ${l.role === 'Client' ? 'bg-brand' : l.role === 'System' ? 'bg-[var(--red)]' : 'bg-[var(--gry)]'}"></span><div class="min-w-0"><div class="break-words">${esc(l.text)}</div><div class="text-xs text-mute">${esc(l.who)}${l.role === 'Client' ? ' (client)' : ''}${ago(l.at) ? ', ' + ago(l.at) : ''}</div></div></div>`).join('') : '<p class="text-[13px] text-mute">No activity recorded yet.</p>'}</div></div>
      </div>
      <div class="ov-ft start">${btns.join('')}</div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons(); hydrate(el);
  }
  /* Opens the popup instantly with list data, then loads versions and history from the server */
  async function openDetail(id) {
    const c = find(id); if (!c) return;
    detail(id, true);
    try {
      const [d, h] = await Promise.all([K.get('/creatives/' + id), K.get(`/creatives/${id}/history`).catch((e) => { console.warn('[creatives] history load failed:', e.status, e.message); return []; })]);
      const n = normDetail(d);
      const log = listOf(h).map(normLog).filter((l) => l.text);
      log.sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0));
      Object.assign(c, n, { files: n.files.length ? n.files : c.files, kind: n.files.length ? n.kind : c.kind, id: n.id ?? c.id, client: n.client || c.client, clientId: n.clientId ?? c.clientId, log });
      const o = $('#detail'); if (o && String(o.dataset.cid) === String(id)) detail(id);
      render();
    } catch (e) { console.warn('[creatives] detail load failed:', e.status, e.message); A.toast(errMsg(e)); const o = $('#detail'); if (o) detail(id); }
  }
  async function refresh(id) { await load(); if ($('#detail') && id != null) await openDetail(id); }
  async function playVideo(c) {
    busy('Loading video…');
    try {
      const u = await blobUrl(inline(c.files[0].url)), box = $('#dpv');
      if (box) box.innerHTML = `<video controls autoplay playsinline src="${u}" class="aspect-[16/10] w-full bg-black"></video>`;
    } finally { busy(''); }
  }

  /* ------------------------------------------------------------------ actions */
  async function run(c, path, okMsg, body) {
    try { await K.post(`/creatives/${c.id}/${path}`, body); A.toast(okMsg); await refresh(c.id); }
    catch (e) { console.warn('[creatives] ' + path + ' failed:', e.status, e.code, e.message); A.toast(errMsg(e)); }
  }
  /* Capture phase so another script's stopPropagation() cannot swallow these clicks */
  function onClick(e) {
    const pa = e.target.closest('[data-pv]'); if (pa) { const sp = pa.closest('.pv').querySelector('.pv-strip'); sp.scrollBy({ left: sp.clientWidth * +pa.dataset.pv, behavior: 'smooth' }); return; }
    const t = e.target.closest('[data-tab]'); if (t) { st.tab = t.dataset.tab; st.page = 1; render(); return; }
    const b = e.target.closest('button[data-act]'); if (!b || b.disabled) return;
    if (!b.closest('#list, #pager, #fclr, #detail')) return;          // ignore data-act buttons of other popups
    const a = b.dataset.act, c = find(b.dataset.id);
    if (!c && !['retry', 'prev', 'next', 'clear'].includes(a)) { A.toast('Creative not found. Please refresh the page.'); return; }
    try {
      if (a === 'view') openDetail(c.id);
      else if (a === 'edit') A.openForm('creativeEdit', c);
      else if (a === 'remind') A.openForm('remind', { id: c.id, client: c.client });
      else if (a === 'version') A.openForm('version', { id: c.id, creative: c.title });
      else if (a === 'comment') A.openForm('comment', { id: c.id, creative: c.title });
      else if (a === 'decision') A.openForm('decision', { id: c.id, creative: c.title });
      else if (a === 'submit') run(c, 'submit', c.title + ' sent for approval');
      else if (a === 'playvideo') playVideo(c).catch((err) => A.toast(errMsg(err)));
      else if (a === 'retry') load();
      else if (a === 'prev') { st.page = Math.max(1, st.page - 1); render(); }
      else if (a === 'next') { st.page++; render(); }
      else if (a === 'clear') { Object.assign(st, { tab: 'All', q: '', c: '', f: '', cp: '', page: 1 }); $('#q').value = ''; ['#fc', '#ff', '#fcp'].forEach((id) => { $(id).value = ''; }); render(); }
    } catch (err) { console.error('[creatives] action "' + a + '" crashed:', err); A.toast('Action failed: ' + (err.message || err)); }
  }
  document.addEventListener('click', onClick, true);
  document.addEventListener('scroll', (e) => { const sp = e.target; if (sp.classList && sp.classList.contains('pv-strip')) sp.parentElement.querySelector('.pv-count').textContent = (Math.round(sp.scrollLeft / sp.clientWidth) + 1) + '/' + sp.children.length; }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) closeDetail(); });
  const bind = (id, key, ev = 'change') => $(id).addEventListener(ev, (e) => { st[key] = e.target.value; st.page = 1; render(); });
  bind('#q', 'q', 'input'); bind('#fst', 'tab'); bind('#fc', 'c'); bind('#ff', 'f'); bind('#fcp', 'cp'); bind('#so', 'so');
  $('#vt').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; render(); } };

  /* ------------------------------------------------------------------ files: upload to the Media library, then use the ids */
  const isImg = (f) => /^image\//.test(f.type), isVid = (f) => /^video\//.test(f.type);
  /* Image / Video need exactly 1 file of that type. Carousel needs 2 to 10 images. */
  function checkFiles(format, files) {
    if (format === 'CAROUSEL') { if (files.length < 2 || files.length > 10) return 'A carousel needs 2 to 10 images'; if (!files.every(isImg)) return 'A carousel can only have images'; }
    else if (format === 'VIDEO') { if (files.length !== 1 || !isVid(files[0])) return 'Choose exactly 1 video file'; }
    else if (files.length !== 1 || !isImg(files[0])) return 'Choose exactly 1 image file';
    return '';
  }
  async function uploadMedia(clientId, files) {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f, f.name));
    const res = await authFetch(`/clients/${clientId}/media`, { method: 'POST', body: fd });
    let body = null; try { body = await res.json(); } catch (e) { /* empty */ }
    if (!res.ok || (body && body.status === 'ERROR')) { const e = new Error((body && body.message) || 'File upload failed (' + res.status + ')'); e.status = res.status; throw e; }
    const ids = ((body && body.data) || []).map((m) => m.id).filter((x) => x != null);
    if (ids.length !== files.length) throw new Error('The server did not return an id for every uploaded file');
    return ids;
  }
  const filesOf = (d) => (d.files || []).map((f) => f.file).filter(Boolean);

  /* ------------------------------------------------------------------ overlay forms -> API */
  const txt = (v) => String(v == null ? '' : v).trim();
  async function handleForm(key, data, vals) {
    const id = vals && vals.id, c = id != null ? find(id) : null;
    if (key === 'creative') {
      const clientId = Number(clientIds[data.client]);
      if (!clientId) throw new Error('Please select a valid client');
      const format = fmtEnum(data.format), files = filesOf(data), bad = checkFiles(format, files);
      if (bad) throw new Error(bad);
      let mediaFileIds;
      try {
        busy('Uploading ' + (files.length === 1 ? 'file…' : files.length + ' files…'));
        mediaFileIds = await uploadMedia(clientId, files);
        busy('Creating creative…');
        const body = { clientId, title: txt(data.title), format, mediaFileIds, submit: true };
        ['offer', 'caption', 'link'].forEach((k) => { if (txt(data[k])) body[k] = txt(data[k]); });
        await K.post('/creatives', body);
      } finally { busy(''); }
      Object.assign(st, { tab: 'All', so: 'new', page: 1 }); $('#so').value = 'new';
      A.toast('Creative created and sent for approval');
      await load(); return;
    }
    if (id == null) return;
    if (key === 'creativeEdit') {
      await K.put('/creatives/' + id, { title: txt(data.title), productId: c ? c.productId ?? null : null, campaignId: c ? c.campaignId ?? null : null, offer: txt(data.offer), caption: txt(data.caption), link: txt(data.link) });
      A.toast('Creative updated');
    } else if (key === 'version') {
      if (!c) throw new Error('Creative not found. Please refresh the page.');
      const files = filesOf(data), bad = checkFiles(fmtEnum(c.format), files);
      if (bad) throw new Error(bad);
      try {
        busy('Uploading ' + (files.length === 1 ? 'file…' : files.length + ' files…'));
        const mediaFileIds = await uploadMedia(c.clientId, files);
        busy('Saving new version…');
        await K.post(`/creatives/${id}/versions`, { note: txt(data.note), mediaFileIds });
      } finally { busy(''); }
      A.toast('New version sent for approval');
    } else if (key === 'decision') {
      const body = { comment: txt(data.comment) || null, decidedByName: txt(data.by) || null };
      if (data.decision === 'Approved') { await K.post(`/creatives/${id}/approve`, body); A.toast('Creative approved'); }
      else { if (!body.comment) throw new Error('Please write what the client wants changed'); await K.post(`/creatives/${id}/request-changes`, body); A.toast('Changes requested'); }
    } else if (key === 'comment') { await K.post(`/creatives/${id}/comments`, { text: txt(data.comment) }); A.toast('Comment added'); }
    else if (key === 'remind') { await K.post(`/creatives/${id}/remind`); A.toast('Reminder sent'); }
    else return;
    await refresh(id);
  }
  document.addEventListener('form:saved', ({ detail: { key, data, vals } }) => {
    if (!['creative', 'creativeEdit', 'version', 'decision', 'comment', 'remind'].includes(key)) return;
    handleForm(key, data, vals).catch((e) => {
      console.error('[creatives] form failed:', key, e.status, e.message, e);
      A.toast(errMsg(e));
      if (key !== 'remind') A.openForm(key, Object.assign({}, vals, data));   // give the form back with what was typed (files must be chosen again)
    });
  });

  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  render();
  load();
})();