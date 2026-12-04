/* Shared preview artwork for Creatives and Media library. Pure code (SVG + CSS), no image or video files needed.
   Replace with real file URLs from your storage later. */
(function () {
  const A = (window.AdDesk = window.AdDesk || {});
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
  A.pv = { esc, ini, art, logo, scene, product, emblem, playBtn, prog, pal };
})();