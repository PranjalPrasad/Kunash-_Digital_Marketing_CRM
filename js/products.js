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

/* Products & prices page only. Sample data: replace `P` with API data later. */
(function () {
  const A = window.AdDesk, $ = (s) => document.querySelector(s);
  const PV = A.pv || { esc: (t) => String(t == null ? '' : t), art: () => '', logo: () => '', scene: () => '', product: () => '', emblem: () => '', playBtn: '', prog: '', pal: () => [] };
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const PAGE = 8;
  const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
  A.clients = ['Sharma Garments', 'Kapoor Jewellers', 'Urban Brew Café', 'FitZone Gym', 'Glow Salon', 'Green Basket', 'Bright Smiles Dental', 'Nest Interiors', 'EduSpark Classes', 'Zenith Motors'];

  const cr = (t, s) => ({ t, s }); /* creative status: ok | wait | out | chg */
  /* id, name, client, type, unit, price, offer(0 = none), status, updated, recent, desc, creatives, history [[when, text, by]] */
  const mk = (id, name, client, type, unit, price, offer, status, updated, recent, desc, creatives = [], history) => ({
    id, name, client, type, unit, price, offer, status, updated, recent, desc, creatives,
    history: history || [[updated, 'Added at ' + inr(offer || price), 'Riya Shah']], seq: id,
  });
  let P = [
    mk(1, 'Cold Coffee', 'Urban Brew Café', 'Product', 'per glass', 160, 0, 'Active', '1 hr ago', true, 'Signature cold coffee, 300 ml.', [cr('Offer banner', 'out'), cr('Menu story', 'ok')], [['1 hr ago', 'Price changed from ₹180 to ₹160 (Client request)', 'Neha Rao'], ['2 Sep', 'Added at ₹180', 'Neha Rao']]),
    mk(2, 'Iced Latte', 'Urban Brew Café', 'Product', 'per glass', 210, 0, 'Active', '2 Sep', false, 'Iced latte with single-origin beans.', [cr('Menu story', 'ok')]),
    mk(3, 'Brownie', 'Urban Brew Café', 'Product', 'per piece', 120, 99, 'Active', '10 Nov', false, 'Warm walnut brownie. Combo offer price.', []),
    mk(4, 'Silk Saree Collection', 'Sharma Garments', 'Product', 'per piece', 4999, 3499, 'Active', '9 Nov', false, 'Festive silk sarees, 30% off.', [cr('Diwali carousel', 'ok'), cr('Festive reel', 'ok')], [['9 Nov', 'Offer price set to ₹3,499 (Festival offer)', 'Riya Shah'], ['12 Mar 2025', 'Added at ₹4,999', 'Riya Shah']]),
    mk(5, 'Cotton Kurta Set', 'Sharma Garments', 'Product', 'per set', 1499, 0, 'Active', '12 Mar 2025', false, 'Everyday cotton kurta and pyjama set.'),
    mk(6, 'Gold Coin 5 g', 'Kapoor Jewellers', 'Product', 'per coin', 38500, 0, 'Active', '15 Nov', true, 'BIS hallmarked 24K gold coin.', [], [['15 Nov', 'Price changed from ₹37,900 to ₹38,500 (Cost change)', 'Kabir Jain'], ['25 Oct', 'Added at ₹37,900', 'Kabir Jain']]),
    mk(7, 'Annual Membership', 'FitZone Gym', 'Package', 'per year', 14999, 11999, 'Active', '5 Nov', false, 'All-branch annual pass, 20% off.', [cr('Membership reel', 'ok')]),
    mk(8, 'Monthly Membership', 'FitZone Gym', 'Package', 'per month', 1499, 0, 'Inactive', '1 Aug', false, 'Paused while the annual plan runs.'),
    mk(9, 'Bridal Makeup Package', 'Glow Salon', 'Package', 'per booking', 24999, 0, 'Active', '1 Nov', false, 'Bridal makeup, hair and draping.', [cr('Bridal reel', 'ok')]),
    mk(10, 'Board Exam Crash Course', 'EduSpark Classes', 'Service', 'per batch', 10500, 0, 'Active', 'Yesterday', true, '60 day crash course for board exams.', [cr('Batch fee banner', 'out')], [['Yesterday', 'Price changed from ₹12,000 to ₹10,500 (Competitor pricing)', 'Riya Shah'], ['3 Mar', 'Added at ₹12,000', 'Riya Shah']]),
    mk(11, 'Exchange Bonus', 'Zenith Motors', 'Offer', 'per car', 40000, 0, 'Active', '3 hrs ago', true, 'Exchange bonus on old cars.', [cr('Exchange offer banner', 'out'), cr('Showroom video', 'wait')], [['3 hrs ago', 'Offer changed from ₹30,000 to ₹40,000 (Festival offer)', 'Neha Rao'], ['10 Nov', 'Added at ₹30,000', 'Neha Rao']]),
    mk(12, '3-Seater Sofa', 'Nest Interiors', 'Product', 'per piece', 32000, 25600, 'Active', '14 Nov', false, 'Fabric 3-seater sofa, 20% off.', [cr('Sofa offer banner', 'chg')]),
    mk(13, 'Fresh Tiffin Box', 'Green Basket', 'Product', 'per tiffin', 150, 120, 'Active', '8 Nov', false, 'Fresh, healthy tiffin delivered daily.', [cr('Healthy tiffin banner', 'ok')]),
    mk(14, 'Organic Veg Basket', 'Green Basket', 'Product', 'per basket', 499, 425, 'Active', '7 Nov', false, 'Seasonal farm vegetables, 15% off.', [cr('Fresh produce carousel', 'chg')]),
    mk(15, 'Dental Check-up', 'Bright Smiles Dental', 'Service', 'per visit', 800, 0, 'Active', '4 Nov', false, 'Full check-up with X-ray.', [cr('Smile makeover offer', 'ok')]),
    mk(16, 'Teeth Whitening', 'Bright Smiles Dental', 'Service', 'per session', 6500, 4999, 'Active', '3 Nov', false, 'One-hour professional whitening.', [cr('Clinic tour video', 'wait')]),
    mk(17, 'Clear Aligners', 'Bright Smiles Dental', 'Package', 'per course', 85000, 0, 'Inactive', '12 Sep', false, 'Invisible aligners with 12 months of follow-ups.'),
    mk(18, 'Hair Spa', 'Glow Salon', 'Service', 'per session', 1299, 0, 'Active', '2 hrs ago', true, 'Deep-conditioning hair spa.', [cr('Hair spa carousel', 'out')], [['2 hrs ago', 'Price changed from ₹1,499 to ₹1,299 (Competitor match)', 'Riya Shah'], ['20 Oct', 'Added at ₹1,499', 'Riya Shah']]),
    mk(19, 'Glow Facial', 'Glow Salon', 'Service', 'per session', 1200, 0, 'Active', '30 Oct', false, 'Cleanup, scrub and mask facial.'),
    mk(20, 'Extended Warranty', 'Zenith Motors', 'Package', 'per car', 18000, 0, 'Active', '20 Oct', false, '3 extra years of warranty cover.'),
    mk(21, 'JEE Weekend Batch', 'EduSpark Classes', 'Package', 'per batch', 25000, 22500, 'Active', '10 Nov', false, 'Weekend classes, 10% early-bird discount.', [cr('Exam toppers carousel', 'ok'), cr('Admission open reel', 'chg')]),
    mk(22, 'Bridal Lehenga', 'Sharma Garments', 'Product', 'per piece', 12999, 9999, 'Active', '1 Nov', false, 'Embroidered bridal lehenga, festive offer.'),
    mk(23, 'Diamond Earrings', 'Kapoor Jewellers', 'Product', 'per pair', 45000, 0, 'Active', '18 Oct', false, 'Certified diamond studs.', [cr('Wedding teaser', 'ok')]),
    mk(24, 'Dining Table Set', 'Nest Interiors', 'Product', 'per set', 54000, 45900, 'Active', '12 Nov', false, '6-seater dining set, 15% off.', [cr('Winter lookbook', 'wait')]),
    mk(25, 'Protein Shake', 'FitZone Gym', 'Product', 'per glass', 180, 0, 'Active', '6 Nov', false, 'Whey protein shake, post workout.'),
    mk(26, 'Personal Training', 'FitZone Gym', 'Service', 'per month', 6000, 4800, 'Active', '3 Nov', false, 'One-to-one coaching, 20% off.'),
  ];
  const IMG = { 1: 'cup', 2: 'cup', 3: 'cup', 4: 'shirt', 5: 'shirt', 6: 'diamond', 7: 'dumbbell', 8: 'dumbbell', 9: 'sparkle', 10: 'book', 11: 'car', 12: 'sofa', 13: 'leaf', 14: 'leaf', 15: 'tooth', 16: 'tooth', 17: 'tooth', 18: 'sparkle', 19: 'sparkle', 20: 'car', 21: 'book', 22: 'shirt', 23: 'diamond', 24: 'sofa', 25: 'cup', 26: 'dumbbell' };
  P.forEach((p) => { p.img = IMG[p.id]; });
  const { esc } = PV;
  /* Product image: code-drawn pictogram on a brand tile; replace with real photos later */
  const thumb = (p, o = {}) => `<div class="pv ${o.cls || 'aspect-[4/3]'}">${PV.product(p)}${o.mini ? '' : `${p.offer ? `<span class="pv-dc">-${pct(p)}%</span>` : ''}<span class="pv-lb">${esc(p.type)}</span>`}</div>`;
  const find = (id) => P.find((p) => p.id === +id);
  const TABS = ['All', 'Active', 'Inactive', 'Price changed'];
  $('#fc').innerHTML = '<option value="">All clients</option>' + A.clients.map((n) => `<option>${n}</option>`).join('');

  const eff = (p) => p.offer || p.price;
  const pct = (p) => (p.offer ? Math.round((1 - p.offer / p.price) * 100) : 0);
  const outCount = (p) => p.creatives.filter((c) => c.s === 'out').length;
  const priceHtml = (p) => `<div class="whitespace-nowrap"><b>${inr(eff(p))}</b>${p.offer ? ` <s class="text-xs text-mute">${inr(p.price)}</s> <span class="chip">-${pct(p)}%</span>` : ''}</div><div class="truncate text-[11px] text-mute">${p.unit || ''}</div>`;
  const chip = (s) => `<span class="chip whitespace-nowrap" ${s === 'Active' ? '' : 'style="background:var(--hover);color:var(--mute)"'}>${s}</span>`;
  const CRS = { ok: ['Approved', ''], wait: ['Waiting for client', 'am'], out: ['Outdated', 'dn'], chg: ['Changes requested', 'am'] };
  const ib = (act, id, icon, label) => `<button class="ibtn" data-act="${act}" data-id="${id}" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const actions = (p) => ib('view', p.id, 'eye', 'View') + ib('price', p.id, 'badge-indian-rupee', 'Change price') + ib('edit', p.id, 'pencil', 'Edit');
  const usedChip = (p) => `<span class="whitespace-nowrap">${p.creatives.length} creative${p.creatives.length === 1 ? '' : 's'}</span>${outCount(p) ? ` <span class="chip dn">${outCount(p)} outdated</span>` : ''}`;

  const st = { tab: 'All', q: '', c: '', t: '', o: '', cr: '', so: 'upd', page: 1, view: 'table', narrow: false };
  const base = () => { const q = st.q.trim().toLowerCase(); return P.filter((p) => (!q || p.name.toLowerCase().includes(q) || p.client.toLowerCase().includes(q)) && (!st.c || p.client === st.c) && (!st.t || p.type === st.t) && (!st.o || (st.o === 'on' ? p.offer > 0 : !p.offer)) && (!st.cr || (st.cr === 'out' ? outCount(p) > 0 : st.cr === 'linked' ? p.creatives.length > 0 : !p.creatives.length))); };
  function filtered() {
    const by = { upd: (a, b) => b.recent - a.recent || b.seq - a.seq, name: (a, b) => a.name.localeCompare(b.name), high: (a, b) => eff(b) - eff(a), low: (a, b) => eff(a) - eff(b) };
    return base().filter((p) => st.tab === 'All' || (st.tab === 'Price changed' ? p.recent : p.status === st.tab)).sort(by[st.so]);
  }

  function summary() {
    const out = P.reduce((t, p) => t + outCount(p), 0);
    const K = [['package', 'Total products', P.length], ['circle-check', 'Active', P.filter((p) => p.status === 'Active').length], ['badge-indian-rupee', 'Price changes (7 days)', P.filter((p) => p.recent).length], ['file-warning', 'Creatives to update', out], ['users', 'Clients with products', new Set(P.map((p) => p.client)).size]];
    $('#kpis').innerHTML = K.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
    $('#alert').innerHTML = out ? `<div class="flex flex-wrap items-center gap-2 rounded-xl bg-[var(--redbg)] px-3 py-2.5 text-[13px] text-[var(--red)]"><span class="shrink-0">${ic('alert-triangle')}</span><span class="min-w-0 flex-1"><b>${out} creative${out > 1 ? 's' : ''} use an old price</b>. Designers have been given revision tasks. Upload revised versions and get them approved again.</span><a href="creatives.html" class="btn-o shrink-0 bg-card">Open creatives</a></div>` : '';
    const b = base();
    $('#fst').innerHTML = TABS.map((t) => `<option value="${t}" ${st.tab === t ? 'selected' : ''}>${t === 'All' ? 'All status' : t} (${t === 'All' ? b.length : b.filter((p) => (t === 'Price changed' ? p.recent : p.status === t)).length})</option>`).join('');
    $('#fclr').classList.toggle('hidden', !(st.q || st.tab !== 'All' || st.c || st.t || st.o || st.cr));
  }

  function render() {
    summary();
    const rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / PAGE));
    st.page = Math.min(st.page, pages);
    const sl = rows.slice((st.page - 1) * PAGE, st.page * PAGE), cards = st.narrow || st.view === 'cards';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (cards ? 'cards' : 'table'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });
    if (!sl.length) {
      $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('search-x')}</div><b>No products found</b><span class="text-xs text-mute">Change the filters or add a new product.</span><button class="btn-o" data-act="clear">Clear filters</button></div>`;
    } else if (cards) {
      $('#list').innerHTML = `<div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-3 p-3">${sl.map((p) => `
        <div class="min-w-0 overflow-hidden rounded-xl border border-line">
          ${thumb(p)}
          <div class="p-3">
            <div class="flex min-w-0 items-start gap-2"><div class="min-w-0 flex-1"><b class="block truncate text-[13px]">${p.name}</b><span class="block truncate text-xs text-mute">${p.client}</span></div>${chip(p.status)}</div>
            <div class="mt-2">${priceHtml(p)}</div>
            <div class="mt-2 flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-mute">${usedChip(p)}</div>
            <div class="mt-3 flex items-center justify-between gap-2"><span class="min-w-0 truncate text-[11px] ${p.recent ? 'font-medium text-[var(--amb)]' : 'text-mute'}">Updated ${p.updated}</span><div class="flex shrink-0 gap-1.5">${actions(p)}</div></div>
          </div>
        </div>`).join('')}</div>`;
    } else {
      $('#list').innerHTML = `<div class="overflow-x-auto"><table class="w-full min-w-[840px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">Product</th><th class="px-2 font-medium">Type</th><th class="px-2 font-medium">Price</th><th class="px-2 font-medium">Used in</th><th class="px-2 font-medium">Updated</th><th class="px-2 font-medium">Status</th><th class="py-2 pl-2 pr-3 text-right font-medium">Actions</th></tr></thead><tbody>${sl.map((p) => `
        <tr class="border-t border-line hover:bg-hov/50">
          <td class="max-w-[280px] py-2 pl-3 pr-2"><div class="flex min-w-0 items-center gap-2.5">${thumb(p, { cls: 'pv-mini aspect-[4/3]', mini: true })}<div class="min-w-0"><b class="block truncate">${p.name}</b><span class="block truncate text-xs text-mute">${p.client}</span></div></div></td>
          <td class="px-2">${p.type}</td><td class="px-2">${priceHtml(p)}</td><td class="px-2 text-xs">${usedChip(p)}</td>
          <td class="whitespace-nowrap px-2 text-xs ${p.recent ? 'font-medium text-[var(--amb)]' : 'text-mute'}">${p.updated}</td><td class="px-2">${chip(p.status)}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${actions(p)}</div></td></tr>`).join('')}</tbody></table></div>`;
    }
    const from = rows.length ? (st.page - 1) * PAGE + 1 : 0;
    $('#pager').innerHTML = `<span>Showing ${from}–${Math.min(st.page * PAGE, rows.length)} of ${rows.length} products</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${pages}</span><button class="ibtn disabled:opacity-40" data-act="next" aria-label="Next page" ${st.page >= pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    A.icons();
  }

  /* Product details: centered overlay */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  function detail(id) {
    const p = find(id); if (!p) return;
    closeDetail();
    const stat = (l, v) => `<div class="ov-stat"><small>${l}</small><b>${v}</b></div>`;
    const o = outCount(p);
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Product details" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${p.name}</h2><span class="block truncate text-xs text-mute">${p.client} · ${p.type}${p.unit ? ' · ' + p.unit : ''}</span></div>${chip(p.status)}<button data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        <div class="overflow-hidden rounded-xl border border-line">${thumb(p, { cls: 'aspect-[16/8]' })}</div>
        <div class="ov-st4">${stat('Price', inr(p.price))}${stat('Offer price', p.offer ? inr(p.offer) : 'None')}${stat('Discount', p.offer ? pct(p) + '%' : '-')}${stat('Creatives', p.creatives.length)}</div>
        ${p.desc ? `<p class="break-words text-[13px] text-mute">${p.desc}</p>` : ''}
        ${o ? `<div class="rounded-xl bg-[var(--redbg)] p-3 text-[13px] text-[var(--red)]"><b class="flex items-center gap-1.5">${ic('file-warning')}${o} creative${o > 1 ? 's' : ''} outdated</b><p class="mt-1">The price changed after these were approved. Revised versions are needed.</p><a href="creatives.html" class="btn-o mt-2 bg-card">Open creatives</a></div>` : ''}
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Linked creatives</h3>${p.creatives.length ? `<div class="space-y-1.5">${p.creatives.map((c) => `<div class="flex min-w-0 items-center gap-2 text-[13px]"><span class="min-w-0 flex-1 truncate">${c.t}</span><span class="chip ${CRS[c.s][1]} shrink-0">${CRS[c.s][0]}</span></div>`).join('')}</div>` : '<p class="text-[13px] text-mute">No creatives use this product yet.</p>'}</div>
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Price history</h3><div class="space-y-2.5">${p.history.map(([when, text, by]) => `<div class="flex gap-2.5 text-[13px]"><span class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"></span><div class="min-w-0"><div class="break-words">${text}</div><div class="text-xs text-mute">${by}, ${when}</div></div></div>`).join('')}</div></div>
      </div>
      <div class="ov-ft start"><button class="btn-p" data-act="price" data-id="${p.id}">${ic('badge-indian-rupee', 'h-3.5 w-3.5')}Change price</button><button class="btn-o" data-act="edit" data-id="${p.id}">${ic('pencil', 'h-3.5 w-3.5')}Edit</button><button class="btn-o ml-auto" data-act="toggle" data-id="${p.id}">${p.status === 'Active' ? 'Deactivate' : 'Activate'}</button></div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }
  const refresh = (id) => { render(); if ($('#detail')) detail(id); };

  /* Clicks */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (t) { st.tab = t.dataset.tab; st.page = 1; render(); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, p = find(b.dataset.id);
    if (a === 'view') detail(p.id);
    else if (a === 'edit') A.openForm('productEdit', p);
    else if (a === 'price') {
      const n = p.creatives.filter((c) => c.s === 'ok').length;
      A.openForm('price', { id: p.id, product: p.name + ' (' + p.client + ')', current: inr(p.price) + (p.offer ? ', offer ' + inr(p.offer) : ''), price: p.price, offer: p.offer || '', impact: n ? `${n} approved creative${n > 1 ? 's' : ''} will be marked outdated and a revision task will be created for the designer.` : 'No approved creatives use this product, so nothing else needs to change.' });
    }
    else if (a === 'toggle') { p.status = p.status === 'Active' ? 'Inactive' : 'Active'; p.history.unshift(['Just now', p.status === 'Active' ? 'Activated' : 'Deactivated', 'John Doe']); A.toast(p.name + ' is now ' + p.status.toLowerCase()); refresh(p.id); }
    else if (a === 'prev') { st.page--; render(); } else if (a === 'next') { st.page++; render(); }
    else if (a === 'clear') { Object.assign(st, { tab: 'All', q: '', c: '', t: '', o: '', cr: '', page: 1 }); $('#q').value = ''; ['#fc', '#ft', '#fo', '#fcr'].forEach((id) => { $(id).value = ''; }); render(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) closeDetail(); });
  const bind = (id, key, ev = 'change') => $(id).addEventListener(ev, (e) => { st[key] = e.target.value; st.page = 1; render(); });
  bind('#q', 'q', 'input'); bind('#fst', 'tab'); bind('#fc', 'c'); bind('#ft', 't'); bind('#fo', 'o'); bind('#fcr', 'cr'); bind('#so', 'so');
  $('#vt').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; render(); } };

  /* Overlay forms */
  document.addEventListener('form:saved', ({ detail: { key, data, vals } }) => {
    const p = vals && vals.id ? find(vals.id) : null;
    if (key === 'product') {
      const id = Math.max(0, ...P.map((x) => x.id)) + 1;
      P.unshift(Object.assign(mk(id, data.name, data.client, data.type, data.unit, +data.price || 0, +data.offer || 0, 'Active', 'Just now', false, data.desc, [], [['Just now', 'Added at ' + inr(+data.offer || +data.price || 0), 'John Doe']]), { img: (PV.pal(data.client) || [])[2] }));
      Object.assign(st, { tab: 'All', so: 'upd', page: 1 }); $('#so').value = 'upd';
    } else if (key === 'productEdit' && p) {
      Object.assign(p, { name: data.name, client: data.client, type: data.type, unit: data.unit, desc: data.desc });
    } else if (key === 'price' && p) {
      const np = +data.price, no = +data.offer || 0;
      if (!(np > 0) || (no && no >= np)) { A.toast('Price not updated: enter a valid price and an offer price below it'); return; }
      if (np === p.price && no === p.offer) { A.toast('No change in price'); return; }
      const was = p.offer ? `${inr(p.price)} (offer ${inr(p.offer)})` : inr(p.price), now = no ? `${inr(np)} (offer ${inr(no)})` : inr(np);
      const flagged = p.creatives.filter((c) => c.s === 'ok');
      flagged.forEach((c) => (c.s = 'out'));
      Object.assign(p, { price: np, offer: no, updated: 'Just now', recent: true, seq: Math.max(...P.map((x) => x.seq)) + 1 });
      p.history.unshift(['Just now', `Price changed from ${was} to ${now} (${data.reason})${data.note ? '. ' + data.note : ''}`, 'John Doe']);
      A.toast(flagged.length ? `Price updated. ${flagged.length} creative${flagged.length > 1 ? 's' : ''} flagged outdated, task created.` : 'Price updated');
    } else return;
    refresh(p ? p.id : undefined);
  });

  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  render();
})();