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

/* Creatives & approvals page only. Sample data: replace `C` with API data later. */
(function () {
  const A = window.AdDesk, $ = (s) => document.querySelector(s);
  const PV = A.pv || { esc: (t) => String(t == null ? '' : t), art: () => '', logo: () => '', scene: () => '', product: () => '', emblem: () => '', playBtn: '', prog: '', pal: () => [] };
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const PAGE = 8;
  A.clients = ['Sharma Garments', 'Kapoor Jewellers', 'Urban Brew Café', 'FitZone Gym', 'Glow Salon', 'Green Basket', 'Bright Smiles Dental', 'Nest Interiors', 'EduSpark Classes', 'Zenith Motors'];
  const CONTACT = { 'Sharma Garments': 'Rakesh Sharma', 'Kapoor Jewellers': 'Anita Kapoor', 'Urban Brew Café': 'Vikram Nair', 'FitZone Gym': 'Sandeep Patil', 'Glow Salon': 'Pooja Desai', 'Green Basket': 'Imran Shaikh', 'Bright Smiles Dental': 'Meera Joshi', 'Nest Interiors': 'Karan Malhotra', 'EduSpark Classes': 'Priya Kulkarni', 'Zenith Motors': 'Rohit Bhosale' };
  const FI = { Image: 'image', Carousel: 'layers', Video: 'circle-play' };
  const W = 'Waiting for approval', CH = 'Changes requested';

  /* status, days waiting, extra: { offer, caption, reason, approvedBy, comments:[[who, role, text, when]] } */
  const mk = (id, title, client, format, v, campaign, status, days, x = {}) => ({
    id, title, client, format, version: v, campaign, status, days,
    offer: x.offer || '', caption: x.caption || 'Shop now and save big this season.', link: x.link || 'https://' + client.toLowerCase().replace(/[^a-z]/g, '') + '.in/offers',
    designer: id % 2 ? 'Priya Menon' : 'Arjun Das', reason: x.reason || '', approvedBy: x.approvedBy || '',
    versions: Array.from({ length: v }, (_, i) => [v - i, i ? 'Revised after feedback' : 'Latest version']),
    log: x.log || [['Priya Menon', 'Team', 'Uploaded v' + v + ' and submitted for approval', days ? days + ' days ago' : 'Today']],
  });
  let C = [
    mk(1, 'Diwali carousel', 'Sharma Garments', 'Carousel', 3, 'Diwali Sale 2026', 'Approved', 0, { offer: '30% off on selected styles', caption: 'Light up your festive wardrobe with handpicked styles.', approvedBy: 'Rakesh Sharma, 12 Nov', log: [['Rakesh Sharma', 'Client', 'Approved v3', '12 Nov'], ['Priya Menon', 'Team', 'Uploaded v3 and submitted for approval', '11 Nov']] }),
    mk(2, 'Festive reel', 'Sharma Garments', 'Video', 2, 'Diwali Sale 2026', 'Approved', 0, { offer: 'Free delivery above ₹1,999', caption: 'See the festive collection in motion.', approvedBy: 'Rakesh Sharma, 13 Nov' }),
    mk(3, 'Offer banner', 'Urban Brew Café', 'Image', 2, 'Cold Coffee Offer', 'Outdated', 0, { offer: 'Cold coffee ₹180', caption: 'Beat the heat with our signature cold coffee.', reason: 'Price changed: Cold coffee ₹180 to ₹160 (1 hr ago). The live ad may show the wrong price.', approvedBy: 'Vikram Nair, 2 Nov', log: [['System', 'System', 'Flagged outdated after price change. Task created for designer.', '1 hr ago'], ['Vikram Nair', 'Client', 'Approved v2', '2 Nov']] }),
    mk(4, 'Menu story', 'Urban Brew Café', 'Image', 1, 'Cold Coffee Offer', 'Approved', 0, { offer: 'Fresh brews all day', caption: 'Our full menu, brewed fresh every morning.', approvedBy: 'Vikram Nair, 3 Nov' }),
    mk(5, 'Winter lookbook', 'Nest Interiors', 'Carousel', 1, 'Winter Collection', W, 3, { offer: 'Flat 15% off sofas', caption: 'Cosy corners for the coldest months.' }),
    mk(6, 'Sofa offer banner', 'Nest Interiors', 'Image', 2, 'Winter Collection', CH, 1, { offer: 'Flat 20% off', caption: 'Premium sofas, now at winter prices.', log: [['Karan Malhotra', 'Client', 'Please show the 20% off price larger and use the new logo.', 'Yesterday'], ['Arjun Das', 'Team', 'Uploaded v2 and submitted for approval', '3 days ago']] }),
    mk(7, 'Showroom video', 'Zenith Motors', 'Video', 1, 'Year-end Car Fest', W, 1, { offer: 'Exchange bonus ₹30,000', caption: 'Walk through our new showroom.' }),
    mk(8, 'Exchange offer banner', 'Zenith Motors', 'Image', 1, 'Year-end Car Fest', 'Outdated', 0, { offer: 'Exchange bonus ₹30,000', caption: 'Trade in your old car for a better deal.', reason: 'Offer changed: Exchange bonus ₹30,000 to ₹40,000 (3 hrs ago).', log: [['System', 'System', 'Flagged outdated after offer change. Task created for designer.', '3 hrs ago']] }),
    mk(9, 'Batch fee banner', 'EduSpark Classes', 'Image', 1, 'Exam Prep Batch', 'Outdated', 0, { offer: 'Fee ₹12,000', caption: 'Limited seats in the new exam prep batch.', reason: 'Price changed: Batch fee ₹12,000 to ₹10,500 (yesterday).', log: [['System', 'System', 'Flagged outdated after price change. Task created for designer.', 'Yesterday']] }),
    mk(10, 'Membership reel', 'FitZone Gym', 'Video', 1, 'Membership Drive', 'Approved', 0, { offer: 'Join at ₹999/month', caption: 'Train with the best coaches in town.', approvedBy: 'Sandeep Patil, 6 Nov' }),
    mk(11, 'Bridal reel', 'Glow Salon', 'Video', 2, 'Bridal Package', 'Approved', 0, { offer: 'Bridal package ₹24,999', caption: 'Your big day, your best look.', approvedBy: 'Pooja Desai, 2 Nov' }),
    mk(12, 'Wedding teaser', 'Kapoor Jewellers', 'Image', 1, '', 'Draft', 0, { offer: 'Wedding collection', caption: 'A sneak peek at our new bridal jewellery.', log: [['Arjun Das', 'Team', 'Created draft', 'Today']] }),
    mk(13, 'Dhanteras reel', 'Kapoor Jewellers', 'Video', 1, 'Dhanteras Gold Fest', 'Approved', 0, { offer: 'Making charges 0%', caption: 'Bring home gold this Dhanteras.', approvedBy: 'Anita Kapoor, 20 Oct' }),
    mk(14, 'Gold collection carousel', 'Kapoor Jewellers', 'Carousel', 1, 'Dhanteras Gold Fest', W, 2, { offer: 'Gold coins from ₹5,999', caption: 'Certified gold coins and festive jewellery.' }),
    mk(15, 'Test drive reel', 'Zenith Motors', 'Video', 1, 'Year-end Car Fest', 'Approved', 0, { offer: 'Book a test drive', caption: 'Feel the drive before you decide.', approvedBy: 'Rohit Bhosale, 15 Nov' }),
    mk(16, 'Healthy tiffin banner', 'Green Basket', 'Image', 2, 'Healthy Tiffin Launch', 'Approved', 0, { offer: 'Tiffin from ₹120', caption: 'Fresh, healthy tiffin delivered daily.', approvedBy: 'Imran Shaikh, 8 Nov' }),
    mk(17, 'Fresh produce carousel', 'Green Basket', 'Carousel', 2, 'Healthy Tiffin Launch', CH, 2, { offer: 'Farm fresh, 15% off', caption: 'Fruits and vegetables picked this morning.', log: [['Imran Shaikh', 'Client', 'Please use a brighter photo on slide 2.', '2 days ago'], ['Priya Menon', 'Team', 'Uploaded v2 and submitted for approval', '4 days ago']] }),
    mk(18, 'Smile makeover offer', 'Bright Smiles Dental', 'Image', 1, 'Smile Makeover', 'Approved', 0, { offer: 'Free dental check-up', caption: 'Book a free check-up this month.', approvedBy: 'Meera Joshi, 4 Nov' }),
    mk(19, 'Clinic tour video', 'Bright Smiles Dental', 'Video', 1, 'Smile Makeover', W, 4, { offer: 'Painless treatments', caption: 'Take a quick tour of our clinic.' }),
    mk(20, 'Exam toppers carousel', 'EduSpark Classes', 'Carousel', 1, 'Exam Prep Batch', 'Approved', 0, { offer: 'Meet our toppers', caption: 'Results that speak for themselves.', approvedBy: 'Priya Kulkarni, 10 Nov' }),
    mk(21, 'Admission open reel', 'EduSpark Classes', 'Video', 1, 'Exam Prep Batch', CH, 1, { offer: 'Admissions open', caption: 'Join the new batch starting soon.', log: [['Priya Kulkarni', 'Client', 'Add the batch start date at the end of the video.', 'Yesterday'], ['Arjun Das', 'Team', 'Uploaded v1 and submitted for approval', '2 days ago']] }),
    mk(22, 'Winter sale banner', 'Sharma Garments', 'Image', 1, '', 'Draft', 0, { offer: 'Winter sale: up to 40% off', caption: 'Warm styles at the lowest prices.', log: [['Priya Menon', 'Team', 'Created draft', 'Today']] }),
    mk(23, 'New year gym offer', 'FitZone Gym', 'Image', 1, 'Membership Drive', W, 0, { offer: 'New year, new you: 25% off', caption: 'Start the year stronger.' }),
    mk(24, 'Hair spa carousel', 'Glow Salon', 'Carousel', 1, 'Bridal Package', 'Outdated', 0, { offer: 'Hair spa ₹1,499', caption: 'Pamper your hair before the big day.', reason: 'Price changed: Hair spa ₹1,499 to ₹1,299 (2 hrs ago).', log: [['System', 'System', 'Flagged outdated after price change. Task created for designer.', '2 hrs ago']] }),
  ];
  const fileInfo = (f) => (f && f.size ? { src: URL.createObjectURL(f), kind: /^video\//.test(f.type) ? 'video' : 'image' } : {});
  const find = (id) => C.find((c) => c.id === +id);
  const TABS = ['All', W, CH, 'Outdated', 'Approved', 'Draft'];
  $('#fc').innerHTML = '<option value="">All clients</option>' + A.clients.map((n) => `<option>${n}</option>`).join('');
  $('#fd').innerHTML = '<option value="">All designers</option>' + [...new Set(C.map((c) => c.designer))].map((n) => `<option>${n}</option>`).join('');
  $('#fcp').innerHTML = '<option value="">All campaigns</option><option value="-">Not linked to a campaign</option>' + [...new Set(C.map((c) => c.campaign).filter(Boolean))].map((n) => `<option>${n}</option>`).join('');

  /* UI helpers */
  const SS = { Approved: '', [W]: 'background:var(--soft);color:var(--or)', [CH]: 'am', Outdated: 'dn', Draft: 'g' };
  const chip = (s) => { const v = SS[s]; return v === 'am' || v === 'dn' ? `<span class="chip whitespace-nowrap ${v}">${s}</span>` : `<span class="chip whitespace-nowrap" ${v === 'g' ? 'style="background:var(--hover);color:var(--mute)"' : v ? `style="${v}"` : ''}>${s}</span>`; };
  const waitTxt = (c) => (c.status === W ? (c.days ? `Waiting ${c.days} day${c.days > 1 ? 's' : ''}` : 'Submitted today') : '');
  const waitCls = (c) => (c.days >= 3 ? 'text-[var(--amb)] font-medium' : 'text-mute');
  /* Creative previews: uploaded files show for real; sample creatives get ad-style artwork (image / carousel / video) */
  const { esc } = PV;
  const art = (c, i = 0) => PV.art(c, i);
  const media = (c, big) => {
    if (c.src) return c.kind === 'video' ? `<video class="pv-media" src="${c.src}#t=0.1" muted playsinline preload="metadata" ${big ? 'controls' : ''}></video>${big ? '' : PV.playBtn}` : `<img class="pv-media" src="${c.src}" alt="${esc(c.title)}">`;
    if (c.format === 'Carousel') return `<div class="pv-strip">${[0, 1, 2].map((i) => `<div class="pv-slide">${art(c, i)}</div>`).join('')}</div><button type="button" class="pv-arr l" data-pv="-1" aria-label="Previous slide">${ic('chevron-left', '')}</button><button type="button" class="pv-arr r" data-pv="1" aria-label="Next slide">${ic('chevron-right', '')}</button><span class="pv-count">1/3</span>`;
    if (c.format === 'Video') return `${art(c, 0)}${PV.playBtn}${PV.prog}<span class="pv-count">0:04</span>`;
    return art(c, 0);
  };
  const thumb = (c, o = {}) => `<div class="pv ${o.cls || 'aspect-[16/10]'} ${c.format === 'Video' || c.kind === 'video' ? 'pv-vid' : ''}">${media(c, o.big)}${o.mini ? '' : `<div class="pv-bs"><span class="pv-b">v${c.version}</span><span class="pv-b m">${c.kind === 'video' ? 'Video' : c.format}</span></div>`}</div>`;
  const ib = (act, id, icon, label) => `<button class="ibtn" data-act="${act}" data-id="${id}" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const second = (c) => c.status === W ? ib('remind', c.id, 'bell-ring', 'Remind client') : c.status === CH || c.status === 'Outdated' ? ib('version', c.id, 'upload', 'Upload new version') : c.status === 'Draft' ? ib('submit', c.id, 'send', 'Submit for approval') : '';
  const actions = (c) => ib('view', c.id, 'eye', 'View') + second(c);
  const log = (c, text, who = 'John Doe', role = 'Team') => c.log.unshift([who, role, text, 'Just now']);

  const st = { tab: 'All', q: '', c: '', f: '', d: '', cp: '', so: 'new', page: 1, view: 'cards', narrow: false };
  const base = () => { const q = st.q.trim().toLowerCase(); return C.filter((c) => (!q || [c.title, c.client, c.campaign].some((x) => x.toLowerCase().includes(q))) && (!st.c || c.client === st.c) && (!st.f || c.format === st.f) && (!st.d || c.designer === st.d) && (!st.cp || (st.cp === '-' ? !c.campaign : c.campaign === st.cp))); };
  function filtered() {
    const by = { new: (a, b) => b.id - a.id, wait: (a, b) => (b.status === W) - (a.status === W) || b.days - a.days, name: (a, b) => a.title.localeCompare(b.title), client: (a, b) => a.client.localeCompare(b.client) };
    return base().filter((c) => st.tab === 'All' || c.status === st.tab).sort(by[st.so]);
  }
  const count = (s) => C.filter((c) => c.status === s).length;

  function summary() {
    const K = [['image', 'Total creatives', C.length], ['clock', 'Waiting for approval', count(W)], ['message-square-warning', 'Changes requested', count(CH)], ['file-warning', 'Outdated', count('Outdated')], ['circle-check', 'Approved', count('Approved')]];
    $('#kpis').style.gridTemplateColumns = `repeat(${K.length},minmax(0,1fr))`;
    $('#kpis').innerHTML = K.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
    const o = count('Outdated');
    $('#alert').innerHTML = o ? `<div class="flex flex-wrap items-center gap-2 rounded-xl bg-[var(--redbg)] px-3 py-2.5 text-[13px] text-[var(--red)]"><span class="shrink-0">${ic('alert-triangle')}</span><span class="min-w-0 flex-1"><b>${o} creative${o > 1 ? 's' : ''} may be outdated</b> because a price or offer changed. Upload a revised version and get it approved again.</span><button class="btn-o shrink-0 bg-card" data-tab="Outdated">Show outdated</button></div>` : '';
    const b = base();
    $('#fst').innerHTML = TABS.map((t) => `<option value="${t}" ${st.tab === t ? 'selected' : ''}>${t === 'All' ? 'All status' : t} (${t === 'All' ? b.length : b.filter((c) => c.status === t).length})</option>`).join('');
    $('#fclr').classList.toggle('hidden', !(st.q || st.tab !== 'All' || st.c || st.f || st.d || st.cp));
  }

  function render() {
    summary();
    const rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / PAGE));
    st.page = Math.min(st.page, pages);
    const sl = rows.slice((st.page - 1) * PAGE, st.page * PAGE), cards = st.narrow || st.view === 'cards';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (cards ? 'cards' : 'table'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });

    if (!sl.length) {
      $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('search-x')}</div><b>No creatives found</b><span class="text-xs text-mute">Change the filters or upload a new creative.</span><button class="btn-o" data-act="clear">Clear filters</button></div>`;
    } else if (cards) {
      $('#list').innerHTML = `<div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-3 p-3">${sl.map((c) => `
        <div class="min-w-0 overflow-hidden rounded-xl border border-line">
          ${thumb(c)}
          <div class="p-3"><div class="flex min-w-0 items-start justify-between gap-2"><div class="min-w-0"><b class="block truncate text-[13px]">${c.title}</b><span class="block truncate text-xs text-mute">${c.client}</span></div></div>
            <div class="mt-2 flex flex-wrap items-center gap-1.5">${chip(c.status)}${waitTxt(c) ? `<span class="text-[11px] ${waitCls(c)}">${waitTxt(c)}</span>` : ''}</div>
            <p class="mt-2 line-clamp-2 min-h-[2rem] break-words text-xs text-mute">${c.reason || c.offer || c.caption}</p>
            <div class="mt-3 flex items-center justify-between gap-2"><span class="min-w-0 truncate text-[11px] text-mute">${c.campaign || 'Not linked to a campaign'}</span><div class="flex shrink-0 gap-1.5">${actions(c)}</div></div></div>
        </div>`).join('')}</div>`;
    } else {
      $('#list').innerHTML = `<div class="overflow-x-auto"><table class="w-full min-w-[820px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">Creative</th><th class="px-2 font-medium">Format</th><th class="px-2 font-medium">Version</th><th class="px-2 font-medium">Campaign</th><th class="px-2 font-medium">Waiting</th><th class="px-2 font-medium">Status</th><th class="py-2 pl-2 pr-3 text-right font-medium">Actions</th></tr></thead><tbody>${sl.map((c) => `
        <tr class="border-t border-line hover:bg-hov/50">
          <td class="max-w-[290px] py-2 pl-3 pr-2"><div class="flex min-w-0 items-center gap-2.5">${thumb(c, { cls: 'pv-mini aspect-[16/10]', mini: true })}<div class="min-w-0"><b class="block truncate">${c.title}</b><span class="block truncate text-xs text-mute">${c.client}</span></div></div></td>
          <td class="px-2">${c.format}</td><td class="px-2">v${c.version}</td><td class="max-w-[170px] truncate px-2">${c.campaign || '-'}</td>
          <td class="whitespace-nowrap px-2 text-xs ${waitCls(c)}">${waitTxt(c) || '-'}</td><td class="px-2">${chip(c.status)}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${actions(c)}</div></td></tr>`).join('')}</tbody></table></div>`;
    }
    const from = rows.length ? (st.page - 1) * PAGE + 1 : 0;
    $('#pager').innerHTML = `<span>Showing ${from}–${Math.min(st.page * PAGE, rows.length)} of ${rows.length} creatives</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${pages}</span><button class="ibtn disabled:opacity-40" data-act="next" aria-label="Next page" ${st.page >= pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    A.icons();
  }

  /* Creative details: centered overlay */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  function detail(id) {
    const c = find(id); if (!c) return;
    closeDetail();
    const row = (l, v) => `<div class="grid grid-cols-[92px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${l}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const note = c.status === 'Outdated' ? `<div class="rounded-lg bg-[var(--redbg)] p-3 text-[13px] text-[var(--red)]"><b class="flex items-center gap-1.5">${ic('file-warning')}Outdated</b><p class="mt-1">${c.reason}</p></div>`
      : c.status === 'Approved' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--grnbg)] p-3 text-[13px] font-semibold text-[var(--grn)]">${ic('circle-check')}Approved by ${c.approvedBy || 'client'}</div>`
      : c.status === CH ? `<div class="rounded-lg bg-[var(--ambbg)] p-3 text-[13px] text-[var(--amb)]"><b class="flex items-center gap-1.5">${ic('message-square-warning')}Client asked for changes</b><p class="mt-1">Upload a new version to send it back for approval.</p></div>` : '';
    const B = (act, label, icon, p) => `<button class="${p ? 'btn-p' : 'btn-o'}" data-act="${act}" data-id="${c.id}">${ic(icon, 'h-3.5 w-3.5')}${label}</button>`;
    const btns = c.status === 'Draft' ? [B('submit', 'Submit for approval', 'send', 1)] : c.status === W ? [B('decision', 'Record client decision', 'circle-check', 1), B('remind', 'Remind client', 'bell-ring')] : c.status === 'Approved' ? [B('version', 'Upload new version', 'upload', 1)] : [B('version', c.status === 'Outdated' ? 'Upload revised version' : 'Upload new version', 'upload', 1)];
    btns.push(B('edit', 'Edit details', 'pencil'), B('comment', 'Add comment', 'message-square-plus'));
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Creative details" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${c.title}</h2><span class="block truncate text-xs text-mute">${c.client}${waitTxt(c) ? ', ' + waitTxt(c).toLowerCase() : ''}</span></div>${chip(c.status)}<button data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        <div class="overflow-hidden rounded-xl border border-line">${thumb(c, { cls: 'aspect-[16/10]', big: true })}</div>
        ${note}
        <div class="divide-y divide-line">${row('Campaign', c.campaign || 'Not linked')}${row('Format', c.format + ', v' + c.version)}${row('Offer', c.offer || 'No offer')}${row('Caption', c.caption)}${row('Link', `<span class="break-all">${c.link}</span>`)}${row('Designer', c.designer)}</div>
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Versions</h3><div class="space-y-1.5">${c.versions.map(([v, n], i) => `<div class="flex min-w-0 items-center gap-2 text-[13px]"><b class="w-8 shrink-0">v${v}</b><span class="min-w-0 flex-1 truncate text-mute">${n}</span>${i ? '<span class="chip" style="background:var(--hover);color:var(--mute)">Replaced</span>' : chip(c.status)}</div>`).join('')}</div></div>
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Comments and activity</h3><div class="space-y-2.5">${c.log.map(([who, role, text, when]) => `<div class="flex gap-2.5 text-[13px]"><span class="mt-1.5 h-2 w-2 shrink-0 rounded-full ${role === 'Client' ? 'bg-brand' : role === 'System' ? 'bg-[var(--red)]' : 'bg-[var(--gry)]'}"></span><div class="min-w-0"><div class="break-words">${text}</div><div class="text-xs text-mute">${who}${role === 'Client' ? ' (client)' : ''}, ${when}</div></div></div>`).join('')}</div></div>
      </div>
      <div class="ov-ft start">${btns.join('')}</div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }
  const refresh = (id) => { render(); if ($('#detail')) detail(id); };

  /* Actions */
  document.addEventListener('click', (e) => {
    const pa = e.target.closest('[data-pv]'); if (pa) { const sp = pa.closest('.pv').querySelector('.pv-strip'); sp.scrollBy({ left: sp.clientWidth * +pa.dataset.pv, behavior: 'smooth' }); return; }
    const t = e.target.closest('[data-tab]'); if (t) { st.tab = t.dataset.tab; st.page = 1; render(); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, c = find(b.dataset.id);
    if (a === 'view') detail(c.id);
    else if (a === 'edit') A.openForm('creativeEdit', c);
    else if (a === 'remind') A.openForm('remind', { id: c.id, client: c.client });
    else if (a === 'version') A.openForm('version', { id: c.id, creative: c.title });
    else if (a === 'comment') A.openForm('comment', { id: c.id, creative: c.title });
    else if (a === 'decision') A.openForm('decision', { id: c.id, creative: c.title, by: CONTACT[c.client] || '' });
    else if (a === 'submit') { c.status = W; c.days = 0; log(c, 'Submitted v' + c.version + ' for client approval'); A.toast(c.title + ' sent for approval'); refresh(c.id); }
    else if (a === 'prev') { st.page--; render(); } else if (a === 'next') { st.page++; render(); }
    else if (a === 'clear') { Object.assign(st, { tab: 'All', q: '', c: '', f: '', d: '', cp: '', page: 1 }); $('#q').value = ''; ['#fc', '#ff', '#fd', '#fcp'].forEach((id) => { $(id).value = ''; }); render(); }
  });
  document.addEventListener('scroll', (e) => { const sp = e.target; if (sp.classList && sp.classList.contains('pv-strip')) sp.parentElement.querySelector('.pv-count').textContent = (Math.round(sp.scrollLeft / sp.clientWidth) + 1) + '/3'; }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) closeDetail(); });
  const bind = (id, key, ev = 'change') => $(id).addEventListener(ev, (e) => { st[key] = e.target.value; st.page = 1; render(); });
  bind('#q', 'q', 'input'); bind('#fst', 'tab'); bind('#fc', 'c'); bind('#ff', 'f'); bind('#fd', 'd'); bind('#fcp', 'cp'); bind('#so', 'so');
  $('#vt').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; render(); } };

  /* Overlay forms */
  document.addEventListener('form:saved', ({ detail: { key, data, vals } }) => {
    const c = vals && vals.id ? find(vals.id) : null;
    if (key === 'creative') {
      const id = Math.max(0, ...C.map((x) => x.id)) + 1;
      const up = fileInfo(data.file); C.unshift(Object.assign(mk(id, data.title, data.client, up.kind === 'video' ? 'Video' : data.format, 1, '', W, 0, { offer: data.offer, caption: data.caption || undefined, link: data.link || undefined, log: [['John Doe', 'Team', 'Uploaded v1 (' + (data.file && data.file.name ? data.file.name : 'file') + ') and submitted for approval', 'Just now']] }), up));
      Object.assign(st, { tab: 'All', so: 'new', page: 1 }); $('#so').value = 'new';
    } else if (key === 'creativeEdit' && c) {
      const re = c.status === 'Approved' && (data.offer !== c.offer || data.caption !== c.caption || data.link !== c.link);
      Object.assign(c, { title: data.title, format: data.format, offer: data.offer, caption: data.caption, link: data.link });
      if (re) { c.status = W; c.days = 0; log(c, 'Offer, caption or link changed after approval. Sent for re-approval.'); } else log(c, 'Details updated');
    } else if (key === 'version' && c) {
      c.version++; c.status = W; c.days = 0; c.reason = ''; c.approvedBy = '';
      Object.assign(c, fileInfo(data.file));
      c.versions[0][1] = 'Earlier version';
      c.versions.unshift([c.version, data.note || 'Latest version']);
      log(c, `Uploaded v${c.version}: ${data.note}`);
    } else if (key === 'decision' && c) {
      if (data.decision === 'Approved') { c.status = 'Approved'; c.days = 0; c.approvedBy = data.by + ', today'; log(c, 'Approved v' + c.version + (data.comment ? ': ' + data.comment : ''), data.by, 'Client'); }
      else { c.status = CH; log(c, data.comment || 'Changes requested', data.by, 'Client'); }
    } else if (key === 'comment' && c) { log(c, data.comment); }
    else if (key === 'remind' && c) { log(c, 'Reminder sent to client'); }
    else return;
    refresh(vals && vals.id);
  });

  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  render();
})();