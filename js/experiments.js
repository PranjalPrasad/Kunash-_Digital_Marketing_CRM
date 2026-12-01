/* Marketing Experiment Manager (Campaigns + Reports).
   One campaign can have many experiments (video vs image vs carousel...). The system compares CTR, CPC, cost per lead,
   conversion rate and total spend, suggests the best one, and the agency marks the winner. The winner's learning is saved
   in a learnings library that future campaigns of the same client can reuse.

   Used by: campaigns.html (manager popup + summary card)  and  reports.html (results + learnings library).
   Load after component/modals.js. Data is kept in localStorage so both pages see the same experiments.
   Replace load()/save() with API calls later, e.g. GET/POST /api/campaigns/{id}/experiments. */
(function () {
  const A = window.AdDesk, TODAY = '2026-11-18', KEY = 'adesk.experiments.v1';
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const inr2 = (n) => '₹' + n.toFixed(2);
  const pct = (n) => n.toFixed(2) + '%';
  const num = (n) => Math.round(n).toLocaleString('en-IN');
  const fdy = (i) => new Date(i + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const GREY = 'style="background:var(--hover);color:var(--mute)"';
  const chipS = (t, k = '') => `<span class="chip whitespace-nowrap ${/^(am|dn)$/.test(k) ? k : ''}" ${k === 'g' ? GREY : ''}>${t}</span>`;

  /* ---------- Data (sample, saved in the browser) ---------- */
  const X = (id, cid, campaign, client, platform, name, variant, test, status, impressions, clicks, spend, leads, won, winner = false) => ({ id, cid, campaign, client, platform, name, variant, test, status, impressions, clicks, spend, leads, won, winner });
  const seed = () => ({
    exps: [
      X(1, 1, 'Diwali Sale 2026', 'Sharma Garments', 'Meta + Google', 'Experiment A', 'Video creative (Festive reel)', 'Creative format', 'Completed', 420000, 8400, 66000, 175, 21),
      X(2, 1, 'Diwali Sale 2026', 'Sharma Garments', 'Meta + Google', 'Experiment B', 'Static image (Offer banner)', 'Creative format', 'Completed', 390000, 5460, 52000, 118, 12),
      X(3, 1, 'Diwali Sale 2026', 'Sharma Garments', 'Meta + Google', 'Experiment C', 'Carousel creative (Diwali carousel)', 'Creative format', 'Completed', 400000, 7600, 58000, 214, 31, true),
      X(4, 2, 'Dhanteras Gold Offer', 'Kapoor Jewellers', 'Meta', 'Experiment A', 'Video creative (Offer reel)', 'Creative format', 'Completed', 310000, 3720, 82000, 118, 9),
      X(5, 2, 'Dhanteras Gold Offer', 'Kapoor Jewellers', 'Meta', 'Experiment B', 'Static image (Gold coin banner)', 'Creative format', 'Completed', 280000, 4200, 66000, 178, 17, true),
      X(6, 5, 'Bridal Package', 'Glow Salon', 'Meta', 'Experiment A', 'Video creative (Bridal reel)', 'Creative format', 'Running', 150000, 3300, 36000, 160, 22),
      X(7, 5, 'Bridal Package', 'Glow Salon', 'Meta', 'Experiment B', 'Carousel creative (Package carousel)', 'Creative format', 'Running', 140000, 2380, 31000, 118, 14),
      X(8, 5, 'Bridal Package', 'Glow Salon', 'Meta', 'Experiment C', 'Static image (Offer poster)', 'Creative format', 'Running', 120000, 1560, 22000, 84, 7),
    ],
    learn: [
      { id: 1, cid: 1, campaign: 'Diwali Sale 2026', client: 'Sharma Garments', platform: 'Meta + Google', win: 'Experiment C', variant: 'Carousel creative (Diwali carousel)', test: 'Creative format', date: '2026-11-12', by: 'Riya Shah', text: 'Carousel showing 3 saree styles gave a 34% lower cost per lead than the other creatives (₹271 vs ₹409) and the best conversion (14.49%). Use carousels for catalogue-style festive offers.' },
      { id: 2, cid: 2, campaign: 'Dhanteras Gold Offer', client: 'Kapoor Jewellers', platform: 'Meta', win: 'Experiment B', variant: 'Static image (Gold coin banner)', test: 'Creative format', date: '2026-11-10', by: 'Kabir Jain', text: 'A clean static banner with the gold coin price gave a 47% lower cost per lead than the reel (₹371 vs ₹695). For gold products, lead with a clear price and the making-charge offer.' },
    ],
  });
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.exps && s.learn) return s; } catch (e) { /* storage blocked: use memory */ } return seed(); };
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } document.dispatchEvent(new CustomEvent('exp:changed')); };
  const nid = (a) => Math.max(0, ...a.map((x) => x.id)) + 1;
  const forC = (cid) => S.exps.filter((e) => e.cid === +cid);

  /* ---------- Metrics ---------- */
  const M = (e) => ({ ctr: e.impressions ? (e.clicks / e.impressions) * 100 : null, cpc: e.clicks ? e.spend / e.clicks : null, cpl: e.leads ? e.spend / e.leads : null, conv: e.leads ? (e.won / e.leads) * 100 : null, spend: e.spend });
  /* key, label, better (hi = higher is better, lo = lower is better, null = no winner), formatter */
  const MET = [['ctr', 'CTR', 'hi', pct], ['cpc', 'CPC', 'lo', inr2], ['cpl', 'Cost per lead', 'lo', inr], ['conv', 'Conversion rate', 'hi', pct], ['spend', 'Total spend', null, inr]];
  const bestId = (list, k, dir) => {
    const v = list.map((e) => [e.id, M(e)[k]]).filter((x) => x[1] != null);
    if (!dir || v.length < 2) return null;
    const t = dir === 'hi' ? Math.max(...v.map((x) => x[1])) : Math.min(...v.map((x) => x[1]));
    return v.filter((x) => x[1] === t).length === 1 ? v.find((x) => x[1] === t)[0] : null;
  };
  /* Suggested winner = the experiment that is best on most of the four performance metrics (tie: lower cost per lead) */
  const suggest = (list) => {
    if (list.filter((e) => M(e).cpl != null || M(e).ctr != null).length < 2) return null;
    const wins = {}; MET.filter((m) => m[2]).forEach(([k, , d]) => { const b = bestId(list, k, d); if (b) wins[b] = (wins[b] || 0) + 1; });
    const ranked = [...list].sort((a, b) => (wins[b.id] || 0) - (wins[a.id] || 0) || (M(a).cpl ?? 1e12) - (M(b).cpl ?? 1e12));
    return ranked[0] && wins[ranked[0].id] ? { e: ranked[0], wins: wins[ranked[0].id] } : null;
  };
  const autoLearning = (e, list) => {
    const m = M(e), others = list.filter((x) => x.id !== e.id && M(x).cpl != null);
    let t = `${e.name} (${e.variant}) performed best in ${e.campaign}.`;
    if (m.cpl != null && others.length) { const avg = others.reduce((s, x) => s + M(x).cpl, 0) / others.length, d = Math.round((1 - m.cpl / avg) * 100); t += ` Cost per lead was ${inr(m.cpl)} (${Math.abs(d)}% ${d >= 0 ? 'lower' : 'higher'} than the others, ${inr(avg)}).`; }
    const bits = []; if (m.ctr != null) bits.push('CTR ' + pct(m.ctr)); if (m.conv != null) bits.push('conversion rate ' + pct(m.conv));
    return t + (bits.length ? ' ' + bits.join(', ') + '.' : '') + ' Use this approach in similar campaigns.';
  };

  /* ---------- Shared pieces ---------- */
  const emptyBox = (m) => `<div class="rounded-xl border border-dashed border-line p-6 text-center text-xs text-mute">${m}</div>`;
  const banner = (cid, list) => {
    const w = list.find((e) => e.winner);
    if (w) { const l = S.learn.find((x) => x.cid === +cid); return `<div class="mb-3 flex items-start gap-2 rounded-xl bg-[var(--grnbg)] px-3 py-2 text-[13px] text-[var(--grn)]">${ic('trophy', 'mt-0.5 h-4 w-4 shrink-0')}<div class="min-w-0"><b>Winner: ${esc(w.name)} (${esc(w.variant)})</b>${l ? `<div class="mt-0.5 break-words font-normal">${esc(l.text)}</div>` : ''}</div></div>`; }
    const s = suggest(list);
    return s ? `<div class="mb-3 flex items-start gap-2 rounded-xl bg-soft px-3 py-2 text-[13px]"><span class="mt-0.5 text-[var(--or)]">${ic('lightbulb', 'h-4 w-4')}</span><span class="min-w-0 break-words"><b>Suggested winner: ${esc(s.e.name)} (${esc(s.e.variant)})</b>. It is best on ${s.wins} of 4 key metrics. Mark the winner once the test is complete.</span></div>` : '';
  };
  const compare = (list, ro) => {
    if (!list.length) return emptyBox('No experiments yet.');
    const best = {}; MET.forEach(([k, , d]) => (best[k] = bestId(list, k, d)));
    const head = list.map((e) => `<th class="min-w-[150px] px-2 py-2 text-left align-top font-medium"><div class="flex items-center gap-1.5"><b class="truncate text-[13px] text-ink">${esc(e.name)}</b>${e.winner ? chipS(ic('trophy', 'h-3 w-3') + 'Winner') : ''}</div><div class="mt-0.5 break-words text-xs font-normal text-mute">${esc(e.variant)}</div><div class="mt-1 flex flex-wrap items-center gap-1">${chipS(e.status, e.status === 'Running' ? 'am' : '')}${ro ? '' : `<button class="ibtn" data-ex="edit" data-id="${e.id}" aria-label="Edit ${esc(e.name)}" title="Edit numbers">${ic('pencil', 'h-3.5 w-3.5')}</button>${e.winner ? `<button class="ibtn" data-ex="unwin" data-id="${e.id}" aria-label="Remove winner" title="Remove winner">${ic('rotate-ccw', 'h-3.5 w-3.5')}</button>` : `<button class="btn-o" data-ex="win" data-id="${e.id}">${ic('trophy', 'h-3.5 w-3.5')}Mark winner</button>`}`}</div></th>`).join('');
    const rows = MET.map(([k, l, d, f]) => {
      const vals = list.map((e) => M(e)[k]), mx = Math.max(...vals.filter((v) => v != null), 0) || 1;
      return `<tr class="border-t border-line"><td class="whitespace-nowrap py-2.5 pl-3 pr-2 text-xs font-semibold text-mute">${l}${d ? `<span class="block text-[11px] font-normal">${d === 'hi' ? 'higher is better' : 'lower is better'}</span>` : ''}</td>${list.map((e, i) => { const v = vals[i], b = best[k] === e.id;
        return `<td class="px-2 py-2.5 ${b ? 'bg-[var(--grnbg)]' : ''}">${v == null ? '<span class="text-mute">-</span>' : `<div class="flex items-center gap-1.5"><b class="${b ? 'text-[var(--grn)]' : ''}">${f(v)}</b>${b ? chipS('Best') : ''}</div><div class="mt-1 h-1 w-full max-w-[110px] rounded-full bg-hov"><div class="h-1 rounded-full" style="width:${Math.max(4, (v / mx) * 100)}%;background:${b ? 'var(--grn)' : 'var(--c3)'}"></div></div>`}</td>`; }).join('')}</tr>`;
    }).join('');
    const raw = [['Impressions', 'impressions', num], ['Clicks', 'clicks', num], ['Leads', 'leads', num], ['Won (customers)', 'won', num]].map(([l, k, f]) => `<tr class="border-t border-line text-xs text-mute"><td class="py-1.5 pl-3 pr-2">${l}</td>${list.map((e) => `<td class="px-2 py-1.5">${f(e[k])}</td>`).join('')}</tr>`).join('');
    return `<div class="overflow-x-auto rounded-xl border border-line"><table class="w-full min-w-[${200 + list.length * 160}px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="w-36 py-2 pl-3 pr-2 font-medium">Metric</th>${head}</tr></thead><tbody>${rows}${raw}</tbody></table></div>
      <p class="mt-2 text-[11px] text-mute">Conversion rate = won customers ÷ leads, the same as the Reports page. Cost per lead = spend ÷ leads. CPC = spend ÷ clicks.</p>`;
  };
  const learnList = (items, showCampaign = true) => items.length ? items.map((l) => `<div class="min-w-0 border-b border-line py-2.5 last:border-0 last:pb-0"><div class="flex flex-wrap items-center gap-1.5">${chipS(ic('trophy', 'h-3 w-3') + esc(l.win))}${chipS(esc(l.test), 'g')}<span class="ml-auto whitespace-nowrap text-xs text-mute">${fdy(l.date)}</span></div><b class="mt-1 block break-words text-[13px]">${esc(l.variant)}</b><p class="mt-0.5 break-words text-[13px] text-mute">${esc(l.text)}</p><div class="mt-1 text-xs text-mute">${showCampaign ? esc(l.campaign) + ' · ' : ''}${esc(l.client)} · saved by ${esc(l.by)}</div></div>`).join('') : emptyBox('No learnings saved yet. Mark a winner and its learning is saved here.');

  /* ---------- Small dialog helper (used for the experiment form and the winner form) ---------- */
  const inp = 'w-full min-w-0 rounded-lg border border-line bg-card px-3 text-sm text-ink outline-none focus:border-brand';
  const lab = (l, body, full) => `<label class="block min-w-0 ${full ? 'sm:col-span-2' : ''}"><span class="mb-1 block text-xs font-medium text-mute">${l}</span>${body}</label>`;
  const dlg = (title, body, ok, onSubmit, extra = '') => {
    const el = document.createElement('div');
    el.className = 'xdlg fixed inset-0 z-[56] flex items-center justify-center bg-black/40 p-3 sm:p-6';
    el.innerHTML = `<form role="dialog" aria-modal="true" aria-label="${esc(title)}" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[90dvh]">
      <div class="flex items-center justify-between border-b border-line px-4 py-3"><h2 class="truncate text-base font-semibold">${esc(title)}</h2><button type="button" data-dclose aria-label="Close" class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-mute hover:bg-hov">${ic('x')}</button></div>
      <div class="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-4 sm:grid-cols-2">${body}</div>
      <div class="flex items-center justify-end gap-2 border-t border-line px-4 py-3">${extra}<button type="button" data-dclose class="h-9 rounded-lg border border-line px-4 font-medium hover:bg-hov">Cancel</button><button class="h-9 rounded-lg bg-brand px-4 font-semibold text-white">${ok}</button></div></form>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-dclose]')) el.remove(); });
    el.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); if (onSubmit(Object.fromEntries(new FormData(e.target)), el) !== false) el.remove(); });
    document.body.append(el); A.icons(); const f = el.querySelector('input,textarea,select'); if (f) f.focus();
    return el;
  };

  /* ---------- Manager popup (Campaigns page) ---------- */
  let host = null, cur = null;
  const close = () => { if (host) host.remove(); host = null; cur = null; if (!document.getElementById('detail')) document.body.classList.remove('overflow-hidden'); };
  const draw = () => {
    if (!host) return;
    const list = forC(cur.id), keep = host.querySelector('#xb').scrollTop, mine = S.learn.filter((l) => l.client === cur.client);
    host.querySelector('#xh').innerHTML = `<div class="flex shrink-0 flex-wrap items-center gap-2.5 border-b border-line p-4"><div class="ico">${ic('flask-conical')}</div><div class="min-w-0 flex-1"><h2 class="truncate text-base font-semibold">Experiments · ${esc(cur.name)}</h2><span class="block truncate text-xs text-mute">${esc(cur.client)} · ${esc(cur.platform)} · ${list.length} experiment${list.length === 1 ? '' : 's'}</span></div><button class="btn-p" data-ex="new">${ic('plus', 'h-3.5 w-3.5')}New experiment</button><button data-xclose aria-label="Close" class="ibtn">${ic('x', 'h-4 w-4')}</button></div>`;
    host.querySelector('#xb').innerHTML = `${list.length ? banner(cur.id, list) + compare(list, false) : emptyBox('No experiments for this campaign yet.<br>Test different versions, for example <b>A: Video</b>, <b>B: Static image</b>, <b>C: Carousel</b>, then compare the results here.')}
      <h3 class="mb-1 mt-5 flex items-center gap-1.5 text-xs font-semibold text-mute">${ic('lightbulb', 'h-3.5 w-3.5')}Saved learnings for ${esc(cur.client)}</h3>${learnList(mine)}`;
    host.querySelector('#xb').scrollTop = keep; A.icons();
  };
  const expForm = (e) => {
    const list = forC(cur.id), letter = String.fromCharCode(65 + list.length), v = e || { name: 'Experiment ' + letter, variant: '', test: 'Creative format', status: 'Running', impressions: 0, clicks: 0, spend: 0, leads: 0, won: 0 };
    const n = (k, l, step = 1) => lab(l, `<input name="${k}" type="number" min="0" step="${step}" required value="${v[k]}" class="${inp} h-9">`);
    const sel = (k, l, o) => lab(l, `<select name="${k}" class="${inp} h-9">${o.map((y) => `<option ${y === v[k] ? 'selected' : ''}>${y}</option>`).join('')}</select>`);
    let confirmDel = false;
    const el = dlg(e ? 'Edit experiment' : 'New experiment', `${lab('Name', `<input name="name" required value="${esc(v.name)}" class="${inp} h-9">`)}${sel('status', 'Status', ['Running', 'Completed'])}
      ${lab('What is being tested', `<input name="variant" required value="${esc(v.variant)}" placeholder="e.g. Video creative, Static image, Carousel" class="${inp} h-9">`, 1)}${sel('test', 'Test type', ['Creative format', 'Audience', 'Copy / headline', 'Offer', 'Landing page', 'Other'])}<div></div>
      ${n('impressions', 'Impressions')}${n('clicks', 'Clicks')}${n('spend', 'Spend (₹)', 'any')}${n('leads', 'Leads')}${n('won', 'Won customers (from leads)')}`,
    e ? 'Save changes' : 'Add experiment', (d) => {
      const o = { name: d.name.trim(), variant: d.variant.trim(), test: d.test, status: d.status, impressions: +d.impressions, clicks: +d.clicks, spend: +d.spend, leads: +d.leads, won: +d.won };
      if (o.clicks > o.impressions) { A.toast('Clicks cannot be more than impressions'); return false; }
      if (o.won > o.leads) { A.toast('Won customers cannot be more than leads'); return false; }
      if (e) Object.assign(e, o); else S.exps.push({ id: nid(S.exps), cid: cur.id, campaign: cur.name, client: cur.client, platform: cur.platform, winner: false, ...o });
      save(); draw(); A.toast(e ? 'Experiment updated' : 'Experiment added');
    }, e ? `<button type="button" data-del class="mr-auto h-9 rounded-lg px-3 text-xs font-medium text-[var(--red)] hover:bg-[var(--redbg)]">Delete experiment</button>` : '');
    const del = el.querySelector('[data-del]');
    if (del) del.onclick = () => {
      if (!confirmDel) { confirmDel = true; del.textContent = 'Click again to confirm delete'; return; }
      if (e.winner) S.learn = S.learn.filter((l) => l.cid !== e.cid);
      S.exps = S.exps.filter((x) => x.id !== e.id); save(); draw(); el.remove(); A.toast('Experiment deleted');
    };
  };
  const winForm = (id) => {
    const e = S.exps.find((x) => x.id === id), list = forC(e.cid);
    if (list.length < 2) { A.toast('Add at least two experiments to compare before choosing a winner'); return; }
    if (!(M(e).cpl != null || M(e).ctr != null)) { A.toast('Add results (impressions, clicks, leads) for ' + e.name + ' first'); return; }
    dlg('Mark ' + e.name + ' as winner', `<div class="rounded-lg bg-bg px-3 py-2 text-[13px] sm:col-span-2"><b>${esc(e.variant)}</b><div class="text-xs text-mute">All experiments of this campaign will be marked completed.</div></div>
      ${lab('What did we learn? (saved for future campaigns)', `<textarea name="text" rows="5" required class="${inp} resize-none py-2">${esc(autoLearning(e, list))}</textarea>`, 1)}`, 'Save winner and learning', (d) => {
      list.forEach((x) => { x.winner = x.id === e.id; x.status = 'Completed'; });
      S.learn = S.learn.filter((l) => l.cid !== e.cid);
      S.learn.unshift({ id: nid(S.learn), cid: e.cid, campaign: e.campaign, client: e.client, platform: e.platform, win: e.name, variant: e.variant, test: e.test, date: TODAY, by: 'John Doe', text: d.text.trim() });
      save(); draw(); A.toast('Winner saved. Learning added to the library');
    });
  };
  const unwin = (id) => { const e = S.exps.find((x) => x.id === id); forC(e.cid).forEach((x) => (x.winner = false)); S.learn = S.learn.filter((l) => l.cid !== e.cid); save(); draw(); A.toast('Winner removed. The saved learning was removed too'); };

  const open = (c) => {
    close(); cur = { id: +c.id, name: c.name, client: c.client, platform: c.platform };
    host = document.createElement('div'); host.id = 'expmgr'; host.className = 'fixed inset-0 z-[52] flex items-center justify-center bg-black/40 p-3 sm:p-6';
    host.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Experiments" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[90dvh]"><div id="xh"></div><div id="xb" class="min-h-0 flex-1 overflow-y-auto p-4"></div></div>`;
    host.addEventListener('click', (e) => {
      if (e.target === host || e.target.closest('[data-xclose]')) return close();
      const b = e.target.closest('[data-ex]'); if (!b) return; const k = b.dataset.ex, id = +b.dataset.id;
      if (k === 'new') expForm(); else if (k === 'edit') expForm(S.exps.find((x) => x.id === id)); else if (k === 'win') winForm(id); else if (k === 'unwin') unwin(id);
    });
    document.body.append(host); document.body.classList.add('overflow-hidden'); draw(); host.querySelector('[data-xclose]').focus();
  };

  /* Small summary card for the campaign details popup */
  const card = (c) => {
    const list = forC(c.id), w = list.find((e) => e.winner), s = w ? null : suggest(list), mine = S.learn.filter((l) => l.client === c.client).length;
    return `<div class="rounded-xl border border-line p-3"><div class="flex items-center gap-2"><div class="ico">${ic('flask-conical')}</div><div class="min-w-0 flex-1"><b class="block text-[13px]">Experiments</b><span class="block truncate text-xs text-mute">${list.length ? list.length + ' running or finished' : 'Test video, image and carousel versions'}${mine ? ' · ' + mine + ' saved learning' + (mine > 1 ? 's' : '') + ' for this client' : ''}</span></div><button class="btn-o" data-act="exp" data-id="${c.id}">${list.length ? 'Manage' : 'Start'}</button></div>
      ${list.length ? `<div class="mt-2 space-y-1">${list.map((e) => { const m = M(e); return `<div class="flex min-w-0 items-center gap-2 text-[13px]"><span class="min-w-0 flex-1 truncate">${e.winner ? '<span class="text-[var(--grn)]">' + ic('trophy', 'inline h-3.5 w-3.5') + '</span> ' : ''}<b>${esc(e.name)}</b> <span class="text-xs text-mute">${esc(e.variant)}</span></span><span class="whitespace-nowrap text-xs text-mute">${m.cpl != null ? inr(m.cpl) + ' / lead' : 'No data'}</span></div>`; }).join('')}</div>` : ''}
      ${w ? `<p class="mt-2 text-xs text-[var(--grn)]">Winner: ${esc(w.name)}. Learning saved.</p>` : s ? `<p class="mt-2 text-xs text-mute">Leading: ${esc(s.e.name)}. Not decided yet.</p>` : ''}</div>`;
  };
  const counts = () => { const cids = [...new Set(S.exps.map((e) => e.cid))]; return { running: S.exps.filter((e) => e.status === 'Running').length, campaigns: cids.length, winners: S.exps.filter((e) => e.winner).length }; };

  /* ---------- Reports page section ---------- */
  const rs = { cid: 0 };
  const csv = (list) => {
    const esc2 = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const rows = [['Campaign', 'Client', 'Experiment', 'What is tested', 'Status', 'Impressions', 'Clicks', 'Spend (INR)', 'Leads', 'Won', 'CTR (%)', 'CPC (INR)', 'Cost per lead (INR)', 'Conversion rate (%)', 'Winner'],
      ...list.map((e) => { const m = M(e); return [e.campaign, e.client, e.name, e.variant, e.status, e.impressions, e.clicks, e.spend, e.leads, e.won, m.ctr?.toFixed(2) ?? '', m.cpc?.toFixed(2) ?? '', m.cpl != null ? Math.round(m.cpl) : '', m.conv?.toFixed(2) ?? '', e.winner ? 'Yes' : '']; })];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(esc2).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'experiment-results.csv'; document.body.append(a); a.click(); a.remove();
  };
  const reports = (hostEl, client = '') => {
    if (!hostEl) return;
    const all = S.exps.filter((e) => !client || e.client === client), camps = [...new Map(all.map((e) => [e.cid, e])).values()];
    if (!camps.some((e) => e.cid === rs.cid)) rs.cid = camps[0] ? camps[0].cid : 0;
    const list = all.filter((e) => e.cid === rs.cid), learn = S.learn.filter((l) => !client || l.client === client), t = counts();
    hostEl.innerHTML = `<div class="card"><div class="ch"><div class="ico">${ic('flask-conical')}</div><div class="min-w-0"><div class="ttl">Marketing experiments</div><div class="val">${t.campaigns} campaign${t.campaigns === 1 ? '' : 's'} tested, ${t.winners} winner${t.winners === 1 ? '' : 's'} found</div></div></div>
        <div class="cb">${camps.length ? `<div class="no-print mb-3 flex flex-wrap items-center gap-2"><select id="xsel" class="sel min-w-0 flex-1" aria-label="Campaign">${camps.map((e) => `<option value="${e.cid}" ${e.cid === rs.cid ? 'selected' : ''}>${esc(e.campaign)} · ${esc(e.client)}</option>`).join('')}</select><button class="btn-o" data-xcsv>${ic('download', 'h-3.5 w-3.5')}Export CSV</button><a class="btn-o" href="/campaigns.html">${ic('external-link', 'h-3.5 w-3.5')}Manage in Campaigns</a></div>${banner(rs.cid, list)}${compare(list, true)}` : emptyBox('No experiments for this client yet. Create them from Campaigns.')}</div></div>
      <div class="card"><div class="ch"><div class="ico">${ic('lightbulb')}</div><div class="min-w-0"><div class="ttl">Learnings library</div><div class="val">Saved from winning experiments</div></div></div><div class="cb">${learnList(learn)}</div></div>`;
    hostEl.onchange = (e) => { if (e.target.id === 'xsel') { rs.cid = +e.target.value; reports(hostEl, client); } };
    hostEl.onclick = (e) => { if (e.target.closest('[data-xcsv]')) csv(list); };
    A.icons();
  };

  /* Esc closes the top-most experiment dialog first, and never the campaign popup underneath it */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const d = [...document.querySelectorAll('.xdlg')].pop();
    if (d) d.remove(); else if (host) close(); else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  A.exp = { open, card, counts, reports };
})();