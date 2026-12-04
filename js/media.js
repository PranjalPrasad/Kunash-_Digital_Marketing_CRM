/* Shared preview artwork for Creatives and Media library. Pure code (SVG + CSS), no image or video files needed.
   Replace with real file URLs from your storage later. */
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

/* Media library page only. Sample data: replace `M` with API data later. */
(function () {
  const A = window.AdDesk, $ = (s) => document.querySelector(s);
  const PV = A.pv || { esc: (t) => String(t == null ? '' : t), art: () => '', logo: () => '', scene: () => '', product: () => '', emblem: () => '', playBtn: '', prog: '', pal: () => [] };
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const PAGE = 12, QUOTA = 10e9, MB = 1e6;
  const fmtSize = (b) => (b >= 1e9 ? (b / 1e9).toFixed(2) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB');
  const TYPE = { Image: 'image', Video: 'circle-play', Document: 'file-text' };
  const typeOf = (name, mime = '') => { const e = name.split('.').pop().toLowerCase(); return mime.startsWith('image') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(e) ? 'Image' : mime.startsWith('video') || ['mp4', 'mov', 'webm'].includes(e) ? 'Video' : 'Document'; };
  const metaOf = (t) => (t === 'Image' ? 'Image file' : t === 'Video' ? 'Video file' : 'Document');

  let F = ['Sharma Garments', 'Urban Brew Café', 'Kapoor Jewellers', 'FitZone Gym', 'Glow Salon', 'Green Basket', 'Bright Smiles Dental', 'Nest Interiors', 'EduSpark Classes', 'Zenith Motors', 'Agency templates'];
  A.folders = F;

  /* id, name, folder, type, size (MB), meta, tags, date, used in creatives, real asset paths (src / poster / mp4 / webm) */
  const mk = (id, name, folder, type, size, meta, tags, when, used = [], a = {}) => ({ id, name, folder, type, size: size * MB, meta, tags, when, used, by: id % 2 ? 'Priya Menon' : 'Arjun Das', ...a });
  let M = [
    mk(1, 'logo-sharma.png', 'Sharma Garments', 'Image', 1.2, '2400 x 2400 px', ['logo', 'brand'], '12 Mar 2025', ['Diwali carousel'], { logo: true }),
    mk(2, 'diwali-model-shoot-01.jpg', 'Sharma Garments', 'Image', 3.8, '4000 x 2667 px', ['diwali', 'model'], '9 Nov', ['Diwali carousel'], { scene: 0 }),
    mk(3, 'diwali-festive-reel.mp4', 'Sharma Garments', 'Video', 86, '0:04, 800 x 500', ['diwali', 'reel'], '10 Nov', ['Festive reel'], { vid: { client: 'Sharma Garments', title: 'Festive reel', offer: 'Free delivery above ₹1,999', campaign: 'Diwali Sale 2026', caption: 'See the festive collection in motion.', link: 'https://sharmagarments.in/offers' } }),
    mk(4, 'brand-guidelines.pdf', 'Sharma Garments', 'Document', 4.2, '18 pages', ['brand', 'guidelines'], '12 Mar 2025', [], {}),
    mk(5, 'diwali-carousel-slide-1.jpg', 'Sharma Garments', 'Image', 0.2, '1200 x 750 px', ['diwali', 'carousel'], '11 Nov', ['Diwali carousel'], { ban: { client: 'Sharma Garments', title: 'Diwali carousel', offer: '30% off on selected styles', campaign: 'Diwali Sale 2026', caption: 'Light up your festive wardrobe with handpicked styles.', link: 'https://sharmagarments.in/offers' }, slide: 0 }),
    mk(6, 'logo-urban-brew.png', 'Urban Brew Café', 'Image', 0.9, '1800 x 1800 px', ['logo', 'brand'], '2 Oct', [], { logo: true }),
    mk(7, 'cold-coffee-hero.jpg', 'Urban Brew Café', 'Image', 2.6, '3000 x 2000 px', ['coffee', 'hero'], '2 Nov', ['Offer banner'], { scene: 1 }),
    mk(8, 'cold-coffee-offer-banner.jpg', 'Urban Brew Café', 'Image', 0.2, '1200 x 750 px', ['coffee', 'banner'], '2 Nov', ['Offer banner'], { ban: { client: 'Urban Brew Café', title: 'Offer banner', offer: 'Cold coffee ₹180', campaign: 'Cold Coffee Offer', caption: 'Beat the heat with our signature cold coffee.', link: 'https://urbanbrewcaf.in/offers' } }),
    mk(9, 'menu-2026.pdf', 'Urban Brew Café', 'Document', 1.9, '4 pages', ['menu', 'price'], '1 Nov', [], {}),
    mk(10, 'logo-kapoor.png', 'Kapoor Jewellers', 'Image', 1.1, '2000 x 2000 px', ['logo', 'brand'], '20 Sep', [], { logo: true }),
    mk(11, 'gold-coin-closeup.jpg', 'Kapoor Jewellers', 'Image', 5.1, '4500 x 3000 px', ['gold', 'coin'], '24 Oct', [], { scene: 2 }),
    mk(12, 'dhanteras-reel.mp4', 'Kapoor Jewellers', 'Video', 112, '0:04, 800 x 500', ['dhanteras', 'reel'], '25 Oct', [], { vid: { client: 'Kapoor Jewellers', title: 'Dhanteras reel', offer: 'Making charges 0%', campaign: 'Dhanteras Gold Fest', caption: 'Bring home gold this Dhanteras.', link: 'https://kapoorjewellers.in/offers' } }),
    mk(13, 'wedding-teaser-banner.jpg', 'Kapoor Jewellers', 'Image', 0.2, '1200 x 750 px', ['wedding', 'banner'], 'Today', [], { ban: { client: 'Kapoor Jewellers', title: 'Wedding teaser', offer: 'Wedding collection', campaign: '', caption: 'A sneak peek at our new bridal jewellery.', link: 'https://kapoorjewellers.in/offers' } }),
    mk(14, 'logo-fitzone.png', 'FitZone Gym', 'Image', 0.8, '1600 x 1600 px', ['logo', 'brand'], '14 Aug', [], { logo: true }),
    mk(15, 'gym-floor-wide.jpg', 'FitZone Gym', 'Image', 4.4, '5000 x 3333 px', ['gym', 'branch'], '4 Nov', ['Membership reel'], { scene: 3 }),
    mk(16, 'trainer-intro.mp4', 'FitZone Gym', 'Video', 64, '0:04, 800 x 500', ['trainer'], '5 Nov', ['Membership reel'], { vid: { client: 'FitZone Gym', title: 'Membership reel', offer: 'Join at ₹999/month', campaign: 'Membership Drive', caption: 'Train with the best coaches in town.', link: 'https://fitzonegym.in/offers' } }),
    mk(17, 'logo-glow-salon.png', 'Glow Salon', 'Image', 1.0, '1800 x 1800 px', ['logo', 'brand'], '3 Jul', [], { logo: true }),
    mk(18, 'bridal-makeup-look-3.jpg', 'Glow Salon', 'Image', 3.3, '3600 x 2400 px', ['bridal', 'makeup'], '1 Nov', ['Bridal reel'], { scene: 4 }),
    mk(19, 'bridal-reel-final.mp4', 'Glow Salon', 'Video', 74, '0:04, 800 x 500', ['bridal', 'reel'], '2 Nov', ['Bridal reel'], { vid: { client: 'Glow Salon', title: 'Bridal reel', offer: 'Bridal package ₹24,999', campaign: 'Bridal Package', caption: 'Your big day, your best look.', link: 'https://glowsalon.in/offers' } }),
    mk(20, 'logo-green-basket.png', 'Green Basket', 'Image', 0.9, '1600 x 1600 px', ['logo', 'brand'], '9 Jun', [], { logo: true }),
    mk(21, 'fresh-vegetables-flatlay.jpg', 'Green Basket', 'Image', 4.0, '4200 x 2800 px', ['produce', 'flatlay'], '7 Nov', ['Fresh produce carousel'], { scene: 5 }),
    mk(22, 'healthy-tiffin-banner.jpg', 'Green Basket', 'Image', 0.2, '1200 x 750 px', ['tiffin', 'banner'], '8 Nov', ['Healthy tiffin banner'], { ban: { client: 'Green Basket', title: 'Healthy tiffin banner', offer: 'Tiffin from ₹120', campaign: 'Healthy Tiffin Launch', caption: 'Fresh, healthy tiffin delivered daily.', link: 'https://greenbasket.in/offers' } }),
    mk(23, 'logo-bright-smiles.png', 'Bright Smiles Dental', 'Image', 1.0, '1800 x 1800 px', ['logo', 'brand'], '5 May', [], { logo: true }),
    mk(24, 'clinic-reception.jpg', 'Bright Smiles Dental', 'Image', 3.5, '3800 x 2533 px', ['clinic', 'interior'], '3 Nov', [], { scene: 6 }),
    mk(25, 'clinic-tour.mp4', 'Bright Smiles Dental', 'Video', 58, '0:04, 800 x 500', ['clinic', 'tour'], '4 Nov', [], { vid: { client: 'Bright Smiles Dental', title: 'Clinic tour video', offer: 'Painless treatments', campaign: 'Smile Makeover', caption: 'Take a quick tour of our clinic.', link: 'https://brightsmilesdental.in/offers' } }),
    mk(26, 'logo-nest-interiors.png', 'Nest Interiors', 'Image', 1.1, '2000 x 2000 px', ['logo', 'brand'], '11 Apr', [], { logo: true }),
    mk(27, 'sofa-hero.jpg', 'Nest Interiors', 'Image', 3.9, '4200 x 2800 px', ['sofa', 'hero'], '16 Nov', ['Sofa offer banner'], { scene: 7 }),
    mk(28, 'living-room-lookbook.pdf', 'Nest Interiors', 'Document', 8.6, '24 pages', ['lookbook'], '15 Nov', ['Winter lookbook'], {}),
    mk(29, 'logo-eduspark.png', 'EduSpark Classes', 'Image', 0.9, '1600 x 1600 px', ['logo', 'brand'], '18 Jun', [], { logo: true }),
    mk(30, 'classroom-wide.jpg', 'EduSpark Classes', 'Image', 3.2, '3600 x 2400 px', ['class', 'students'], '6 Nov', [], { scene: 9 }),
    mk(31, 'admission-open-reel.mp4', 'EduSpark Classes', 'Video', 52, '0:04, 800 x 500', ['admission', 'reel'], '9 Nov', ['Admission open reel'], { vid: { client: 'EduSpark Classes', title: 'Admission open reel', offer: 'Admissions open', campaign: 'Exam Prep Batch', caption: 'Join the new batch starting soon.', link: 'https://edusparkclasses.in/offers' } }),
    mk(32, 'logo-zenith-motors.png', 'Zenith Motors', 'Image', 1.2, '2200 x 2200 px', ['logo', 'brand'], '1 Mar', [], { logo: true }),
    mk(33, 'car-lineup.jpg', 'Zenith Motors', 'Image', 6.2, '5200 x 3467 px', ['cars', 'lineup'], '17 Nov', [], { scene: 8 }),
    mk(34, 'showroom-walkthrough.mp4', 'Zenith Motors', 'Video', 148, '0:04, 800 x 500', ['showroom'], '17 Nov', ['Showroom video'], { vid: { client: 'Zenith Motors', title: 'Showroom video', offer: 'Exchange bonus ₹30,000', campaign: 'Year-end Car Fest', caption: 'Walk through our new showroom.', link: 'https://zenithmotors.in/offers' } }),
    mk(35, 'test-drive-reel.mp4', 'Zenith Motors', 'Video', 96, '0:04, 800 x 500', ['test drive', 'reel'], '18 Nov', ['Test drive reel'], { vid: { client: 'Zenith Motors', title: 'Test drive reel', offer: 'Book a test drive', campaign: 'Year-end Car Fest', caption: 'Feel the drive before you decide.', link: 'https://zenithmotors.in/offers' } }),
    mk(36, 'festival-post-template.psd', 'Agency templates', 'Document', 38, 'PSD, 3 layers', ['template', 'festival'], '3 Jan 2026', [], {}),
    mk(37, 'agency-logo-pack.zip', 'Agency templates', 'Document', 12.4, 'ZIP, 8 files', ['logo', 'agency'], '3 Jan 2026', [], {}),
  ];
  const find = (id) => M.find((m) => m.id === +id);
  const TABS = ['All', 'Image', 'Video', 'Document'], TL = { All: 'All', Image: 'Images', Video: 'Videos', Document: 'Documents' };
  const sel = new Set();
  const st = { folder: '', tab: 'All', q: '', so: 'new', page: 1, view: 'grid', narrow: false };
  const hue = (f) => (f.length * 37 + f.charCodeAt(0) * 11) % 360;
  const ext = (n) => n.split('.').pop().toUpperCase();

  const base = () => { const q = st.q.trim().toLowerCase(); return M.filter((m) => (!st.folder || m.folder === st.folder) && (!q || [m.name, m.folder, ...m.tags].some((x) => x.toLowerCase().includes(q)))); };
  function filtered() {
    const by = { new: (a, b) => b.id - a.id, name: (a, b) => a.name.localeCompare(b.name), size: (a, b) => b.size - a.size };
    return base().filter((m) => st.tab === 'All' || m.type === st.tab).sort(by[st.so]);
  }
  const { esc } = PV;
  /* Previews: logos, photos, banners and videos are drawn in code; uploaded files show the real file; documents get an icon tile */
  function thumb(m, o = {}) {
    const h = hue(m.folder), big = o.big;
    let inner = '', vid = '';
    if (m.src) { if (m.type === 'Video') { vid = 'pv-vid'; inner = `<video class="pv-media" src="${m.src}#t=0.1" ${big ? 'controls' : 'muted'} playsinline preload="metadata"></video>${big ? '' : PV.playBtn}`; } else inner = `<img class="pv-media" src="${m.src}" alt="${esc(m.name)}">`; }
    else if (m.logo) inner = PV.logo(m.folder);
    else if (m.scene != null) inner = PV.scene(m.scene);
    else if (m.ban) inner = PV.art(m.ban, m.slide || 0);
    else if (m.vid) { vid = 'pv-vid'; inner = `${PV.art(m.vid, 0)}${PV.playBtn}${PV.prog}`; }
    const tag = o.mini ? '' : `<span class="pv-lb">${ext(m.name)}${m.type === 'Video' ? ' · ' + m.meta.split(',')[0] : ''}</span>`;
    return `<div class="pv pv-doc ${o.cls || 'aspect-[4/3]'} ${vid}" style="--h:${h};background:linear-gradient(135deg,hsl(${h} 85% 55% / .28),hsl(${h} 85% 55% / .08))">${inner ? '' : `<span>${ic(TYPE[m.type], o.mini ? 'h-4 w-4' : 'h-8 w-8')}</span>`}${inner}${tag}</div>`;
  }
  const tagChips = (m, n = 2) => m.tags.slice(0, n).map((t) => `<span class="max-w-[90px] truncate rounded bg-bg px-1.5 text-[11px] text-mute">${t}</span>`).join('');
  const ib = (act, id, icon, label) => `<button class="ibtn" data-act="${act}" data-id="${id}" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const cb = (m) => `<input type="checkbox" data-sel="${m.id}" ${sel.has(m.id) ? 'checked' : ''} aria-label="Select ${m.name}" class="h-3.5 w-3.5 accent-[var(--or)]">`;

  function summary() {
    const used = M.reduce((t, m) => t + m.size, 0), n = (t) => M.filter((m) => m.type === t).length;
    const K = [['folder-open', 'Total files', M.length], ['hard-drive', 'Storage used', fmtSize(used) + ' / 10 GB'], ['image', 'Images', n('Image')], ['circle-play', 'Videos', n('Video')], ['file-text', 'Documents', n('Document')]];
    $('#kpis').style.gridTemplateColumns = `repeat(${K.length},minmax(0,1fr))`;
    $('#kpis').innerHTML = K.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
    const fc = (f) => M.filter((m) => m.folder === f).length;
    $('#ffo').innerHTML = [['', 'All folders', M.length], ...F.map((f) => [f, f, fc(f)])].map(([v, l, n]) => `<option value="${v}" ${st.folder === v ? 'selected' : ''}>${l} (${n})</option>`).join('');
    const b = base();
    $('#fty').innerHTML = TABS.map((t) => `<option value="${t}" ${st.tab === t ? 'selected' : ''}>${t === 'All' ? 'All types' : TL[t]} (${t === 'All' ? b.length : b.filter((m) => m.type === t).length})</option>`).join('');
    $('#fclr').classList.toggle('hidden', !(st.q || st.folder || st.tab !== 'All'));
    $('#selbar').innerHTML = sel.size ? `<div class="flex flex-wrap items-center gap-2 border-b border-line bg-soft px-3 py-2"><b class="text-xs text-brand">${sel.size} selected</b><div class="ml-auto flex flex-wrap gap-2"><button class="btn-o bg-card" data-act="bmove">${ic('folder-input', 'h-3.5 w-3.5')}Move</button><button class="btn-d bg-card" data-act="bdelete">${ic('trash-2', 'h-3.5 w-3.5')}Delete</button><button class="btn-o bg-card" data-act="bclear">Clear</button></div></div>` : '';
  }

  function render() {
    summary();
    const rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / PAGE));
    st.page = Math.min(st.page, pages);
    const sl = rows.slice((st.page - 1) * PAGE, st.page * PAGE), grid = st.narrow || st.view === 'grid';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (grid ? 'grid' : 'list'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });
    if (!sl.length) {
      $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('search-x')}</div><b>No files found</b><span class="text-xs text-mute">Change the filters or upload new media.</span><div class="flex gap-2"><button class="btn-o" data-act="clear">Clear filters</button><button class="btn-p" data-act="upload">Upload media</button></div></div>`;
    } else if (grid) {
      $('#list').innerHTML = `<div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,190px),1fr))] gap-3 p-3">${sl.map((m) => `
        <div class="relative min-w-0 overflow-hidden rounded-xl border ${sel.has(m.id) ? 'border-brand' : 'border-line'}">
          <label class="absolute right-2 top-2 z-10 grid h-6 w-6 place-items-center rounded-md bg-card">${cb(m)}</label>
          <button data-act="view" data-id="${m.id}" class="block w-full text-left">${thumb(m)}
            <div class="p-2.5"><b class="block truncate text-[13px]">${m.name}</b><span class="block truncate text-xs text-mute">${m.folder} · ${fmtSize(m.size)}</span><div class="mt-1.5 flex min-h-[18px] gap-1 overflow-hidden">${tagChips(m)}</div></div></button>
        </div>`).join('')}</div>`;
    } else {
      const all = sl.every((m) => sel.has(m.id));
      $('#list').innerHTML = `<div class="overflow-x-auto"><table class="w-full min-w-[720px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="w-9 py-2 pl-3"><input type="checkbox" data-selall ${all ? 'checked' : ''} aria-label="Select all on this page" class="h-3.5 w-3.5 accent-[var(--or)]"></th><th class="px-2 font-medium">File</th><th class="px-2 font-medium">Folder</th><th class="px-2 font-medium">Type</th><th class="px-2 font-medium">Size</th><th class="px-2 font-medium">Uploaded</th><th class="py-2 pl-2 pr-3 text-right font-medium">Actions</th></tr></thead><tbody>${sl.map((m) => `
        <tr class="border-t border-line hover:bg-hov/50"><td class="py-2 pl-3">${cb(m)}</td>
          <td class="max-w-[260px] px-2"><div class="flex min-w-0 items-center gap-2.5"><div class="shrink-0">${thumb(m, { cls: 'pv-mini aspect-[4/3]', mini: true })}</div><div class="min-w-0"><b class="block truncate">${m.name}</b><div class="flex gap-1 overflow-hidden">${tagChips(m)}</div></div></div></td>
          <td class="max-w-[150px] truncate px-2">${m.folder}</td><td class="px-2">${m.type}</td><td class="whitespace-nowrap px-2">${fmtSize(m.size)}</td><td class="whitespace-nowrap px-2 text-xs text-mute">${m.when}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${ib('view', m.id, 'eye', 'View')}${ib('download', m.id, 'download', 'Download')}</div></td></tr>`).join('')}</tbody></table></div>`;
    }
    const from = rows.length ? (st.page - 1) * PAGE + 1 : 0;
    $('#pager').innerHTML = `<span>Showing ${from}–${Math.min(st.page * PAGE, rows.length)} of ${rows.length} files</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${pages}</span><button class="ibtn disabled:opacity-40" data-act="next" aria-label="Next page" ${st.page >= pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    A.icons();
  }

  /* File details: centered overlay */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  function detail(id) {
    const m = find(id); if (!m) return;
    closeDetail();
    const row = (l, v) => `<div class="grid grid-cols-[88px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${l}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const B = (act, label, icon, cls) => `<button class="${cls}" data-act="${act}" data-id="${m.id}">${ic(icon, 'h-3.5 w-3.5')}${label}</button>`;
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="File details" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${m.name}</h2><span class="block truncate text-xs text-mute">${m.folder}</span></div><button data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        <div class="overflow-hidden rounded-xl border border-line">${thumb(m, { cls: 'aspect-[16/10]', big: true })}</div>
        <div class="divide-y divide-line">${row('Type', m.type)}${row('Size', fmtSize(m.size))}${row('Details', m.meta)}${row('Uploaded', `${m.by}, ${m.when}`)}${row('Used in', m.used.length ? m.used.join(', ') : 'Not used in any creative yet')}</div>
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Tags</h3><div class="flex flex-wrap gap-1.5">${m.tags.length ? m.tags.map((t) => `<span class="rounded-md bg-bg px-2 py-0.5 text-xs">${t}</span>`).join('') : '<span class="text-[13px] text-mute">No tags</span>'}</div></div>
      </div>
      <div class="ov-ft start">${B('edit', 'Edit', 'pencil', 'btn-p')}${B('move', 'Move', 'folder-input', 'btn-o')}${B('copy', 'Copy link', 'link', 'btn-o')}${B('download', 'Download', 'download', 'btn-o')}${B('delete', 'Delete', 'trash-2', 'btn-d ml-auto')}</div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }
  const refresh = (id) => { render(); if ($('#detail')) (find(id) ? detail(id) : closeDetail()); };

  /* Delete rule: a file used in a creative cannot be deleted */
  function askDelete(ids) {
    const items = ids.map(find).filter(Boolean), ok = items.filter((m) => !m.used.length), skip = items.length - ok.length;
    if (!ok.length) { A.toast(items.length === 1 ? items[0].name + ' is used in a creative and cannot be deleted' : 'These files are used in creatives and cannot be deleted'); return; }
    A.openForm('delete', { ids: ok.map((m) => m.id), label: ok.length === 1 ? ok[0].name : ok.length + ' files' + (skip ? ` (${skip} in use will be kept)` : '') });
  }

  /* Clicks */
  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-folder]'); if (f) { st.folder = f.dataset.folder; st.page = 1; render(); return; }
    const t = e.target.closest('[data-tab]'); if (t) { st.tab = t.dataset.tab; st.page = 1; render(); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, m = find(b.dataset.id), ids = [...sel];
    if (a === 'upload') A.openForm('media', { folder: st.folder || F[0] });
    else if (a === 'view') detail(m.id);
    else if (a === 'edit') A.openForm('mediaEdit', { id: m.id, name: m.name, folder: m.folder, tags: m.tags.join(', ') });
    else if (a === 'move') A.openForm('move', { ids: [m.id], label: m.name, folder: m.folder });
    else if (a === 'delete') askDelete([m.id]);
    else if (a === 'download') A.toast('Downloading ' + m.name + ' (demo)');
    else if (a === 'copy') { const u = 'https://cdn.addesk.app/files/' + m.id + '/' + m.name; try { navigator.clipboard.writeText(u); } catch (x) {} A.toast('Link copied'); }
    else if (a === 'bmove') A.openForm('move', { ids, label: ids.length + ' files', folder: st.folder || F[0] });
    else if (a === 'bdelete') askDelete(ids);
    else if (a === 'bclear') { sel.clear(); render(); }
    else if (a === 'prev') { st.page--; render(); } else if (a === 'next') { st.page++; render(); }
    else if (a === 'clear') { Object.assign(st, { folder: '', tab: 'All', q: '', page: 1 }); $('#q').value = ''; render(); }
  });
  document.addEventListener('change', (e) => {
    const c = e.target.closest('[data-sel]'), all = e.target.closest('[data-selall]');
    if (c) { c.checked ? sel.add(+c.dataset.sel) : sel.delete(+c.dataset.sel); render(); }
    else if (all) { filtered().slice((st.page - 1) * PAGE, st.page * PAGE).forEach((m) => (all.checked ? sel.add(m.id) : sel.delete(m.id))); render(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) closeDetail(); });
  $('#q').addEventListener('input', (e) => { st.q = e.target.value; st.page = 1; render(); });
  $('#ffo').addEventListener('change', (e) => { st.folder = e.target.value; st.page = 1; render(); });
  $('#fty').addEventListener('change', (e) => { st.tab = e.target.value; st.page = 1; render(); });
  $('#so').addEventListener('change', (e) => { st.so = e.target.value; st.page = 1; render(); });
  $('#vt').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; render(); } };

  /* Overlay forms */
  document.addEventListener('form:saved', ({ detail: { key, data, vals } }) => {
    const ids = (vals && (vals.ids || (vals.id ? [vals.id] : []))) || [];
    if (key === 'media') {
      let id = Math.max(0, ...M.map((m) => m.id));
      const tags = (data.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
      (data.files || []).forEach((f) => { const t = typeOf(f.name, f.type); M.unshift(mk(++id, f.name, data.folder, t, f.size / MB, metaOf(t), tags, 'Today', [], t !== 'Document' && f.file ? { src: URL.createObjectURL(f.file) } : {})); });
      st.so = 'new'; $('#so').value = 'new'; st.page = 1;
    } else if (key === 'mediaEdit') {
      const m = find(vals.id); if (m) Object.assign(m, { name: data.name, folder: data.folder, tags: data.tags.split(',').map((t) => t.trim()).filter(Boolean) });
    } else if (key === 'move') { ids.forEach((i) => { const m = find(i); if (m) m.folder = data.folder; }); sel.clear(); }
    else if (key === 'folder') { const n = data.name.trim(); if (n && !F.includes(n)) { F.push(n); st.folder = n; } }
    else if (key === 'delete') { M = M.filter((m) => !ids.includes(m.id)); ids.forEach((i) => sel.delete(i)); }
    else return;
    refresh(ids[0]);
  });

  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  render();
})();