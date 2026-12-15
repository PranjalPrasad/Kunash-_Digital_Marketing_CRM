/* Marketing Experiment Manager (Campaigns + Reports) - connected to the Spring Boot backend (port 8099 via /js/api.js).
   No dummy data and no localStorage: everything is loaded from and saved to the API.

   Model (matches your DTOs): one EXPERIMENT per test (name, hypothesis, variable) with 2 to 4 VARIANTS (A, B, C...).
   Numbers and the winner are saved per variant (variantId).

     GET  /campaigns/{campaignId}/experiments        -> [ExperimentResponse]
     POST /campaigns/{campaignId}/experiments        { name, hypothesis, variable, variants:[{label}] }
     PUT  /experiments/{id}/stats                    { variants:[{variantId, spend, impressions, clicks, leads, conversions}] }
     POST /experiments/{id}/winner                   { variantId, note }   (the learning is saved automatically by the server)
     GET  /clients/{clientId}/learnings?page&size    -> page of learnings

   Used by: campaigns.html (manager popup + summary card)  and  reports.html (results + learnings library).
   Load after /js/api.js and /component/modals.js. */
(function () {
  const A = window.AdDesk, K = window.KunashApi;
  if (!A) throw new Error('window.AdDesk is missing: load /component/modals.js before experiments.js');
  if (!K) throw new Error('/js/api.js must be loaded before experiments.js');
  if (typeof A.toast !== 'function') A.toast = (m) => { console.warn('[toast]', m); alert(m); };
  if (typeof A.icons !== 'function') A.icons = () => { if (window.lucide) window.lucide.createIcons(); };

  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const inr2 = (n) => '₹' + n.toFixed(2);
  const pct = (n) => n.toFixed(2) + '%';
  const num = (n) => Math.round(n).toLocaleString('en-IN');
  const fdy = (i) => (i ? new Date(String(i).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const GREY = 'style="background:var(--hover);color:var(--mute)"';
  const chipS = (t, k = '') => `<span class="chip whitespace-nowrap ${/^(am|dn)$/.test(k) ? k : ''}" ${k === 'g' ? GREY : ''}>${t}</span>`;
  const same = (a, b) => a != null && b != null && String(a) === String(b);
  const listOf = (d) => (Array.isArray(d) ? d : (d && (d.content || d.items || d.data)) || []);
  const d10 = (v) => (v ? String(v).slice(0, 10) : '');
  const nm = (v) => (v && typeof v === 'object' ? v.name || v.fullName || v.email || '' : v || '');
  const errMsg = (e) => (e && (e.status === 401 || e.status === 403) ? 'Access denied or session expired. Please sign in again.' : (e && e.message) || 'Something went wrong');

  const PLATFORM = { META: 'Meta', GOOGLE_ADS: 'Google Ads', META_GOOGLE: 'Meta + Google', WHATSAPP: 'WhatsApp', LINKEDIN: 'LinkedIn' };
  const platformLabel = (v) => PLATFORM[v] || String(v || '').toLowerCase().replace(/_/g, ' ').replace(/^\w/, (m) => m.toUpperCase());

  /* ---------- State (a cache of what the server returned; nothing is stored in the browser) ---------- */
  const S = { exps: [], learn: [], loadedC: {} };
  let ntimer = null;
  /* Debounced: many loads in a row cause one refresh of the Campaigns page */
  const notify = () => { clearTimeout(ntimer); ntimer = setTimeout(() => document.dispatchEvent(new CustomEvent('exp:changed')), 120); };
  const forC = (cid) => S.exps.filter((e) => same(e.cid, cid)).sort((a, b) => (+b.id || 0) - (+a.id || 0));
  const learnFor = (x) => S.learn.find((l) => same(l.experimentId, x.id)) || S.learn.find((l) => same(l.cid, x.cid) && !l.experimentId) || null;
  const winnerOf = (x) => x.variants.find((v) => same(v.id, x.winnerId)) || null;

  /* ---------- MAPPING: backend response -> UI ---------- */
  const normV = (v) => ({
    id: v.id, label: v.label || 'Variant', creative: v.creativeTitle || '',
    spend: +v.spend || 0, impressions: +v.impressions || 0, clicks: +v.clicks || 0, leads: +v.leads || 0, conversions: +v.conversions || 0, winner: !!v.winner,
  });
  const normE = (r, cid, meta = {}) => {
    const variants = (r.variants || []).map(normV);
    const winnerId = r.winnerVariantId ?? (variants.find((v) => v.winner) || {}).id ?? null;
    const text = r.statusLabel || String(r.status || '').toLowerCase().replace(/_/g, ' ');
    const running = text ? /run|active|progress|live|open/i.test(text) : winnerId == null;
    return {
      id: r.id, cid: r.campaignId ?? cid, clientId: r.clientId ?? meta.clientId,
      campaign: r.campaignName ?? meta.name ?? '', client: meta.client || '', platform: meta.platform || '',
      name: r.name || 'Experiment', hypothesis: r.hypothesis || '', variable: r.variable || '',
      status: running ? 'Running' : 'Completed', statusLabel: r.statusLabel || (running ? 'Running' : 'Completed'),
      winnerId, suggestedId: r.suggestedVariantId ?? null, startedOn: d10(r.startedOn), endedOn: d10(r.endedOn), variants,
    };
  };
  /* LearningResponse was not shared, so this reads several common field names. Adjust here if a field shows empty. */
  const normL = (r, clientId, clientName) => ({
    id: r.id ?? r.learningId,
    experimentId: r.experimentId ?? (r.experiment && r.experiment.id),
    cid: r.campaignId ?? (r.campaign && r.campaign.id),
    clientId: r.clientId ?? clientId,
    campaign: r.campaignName ?? (r.campaign && r.campaign.name) ?? '',
    client: r.clientName ?? (r.client && r.client.name) ?? clientName ?? '',
    win: r.winnerLabel ?? r.winnerVariantLabel ?? r.variantLabel ?? r.winnerName ?? r.experimentName ?? '',
    test: r.variable ?? r.testType ?? r.test ?? '',
    date: d10(r.createdAt ?? r.date ?? r.savedOn),
    by: nm(r.createdByName ?? r.createdBy ?? r.savedBy ?? r.author) || 'Team',
    text: r.text ?? r.learning ?? r.summary ?? r.note ?? r.content ?? r.body ?? '',
  });

  /* ---------- API calls ---------- */
  async function loadCampaign(cid, meta) {
    const rows = listOf(await K.get(`/campaigns/${cid}/experiments`)).map((r) => normE(r, cid, meta));
    S.exps = S.exps.filter((e) => !same(e.cid, cid)).concat(rows);
    S.loadedC[cid] = true; notify();
    return rows;
  }
  async function loadLearnings(clientId, clientName) {
    const out = [];
    for (let page = 0; page < 50; page++) {
      const part = listOf(await K.get(`/clients/${clientId}/learnings`, { page, size: 50 }));
      out.push(...part);
      if (part.length < 50) break;
    }
    S.learn = S.learn.filter((l) => !same(l.clientId, clientId)).concat(out.map((r) => normL(r, clientId, clientName)));
    notify();
  }
  async function fetchCampaigns() {
    const rows = [];
    for (let page = 0; page < 50; page++) {
      const part = listOf(await K.get('/campaigns', { page, size: 100, sort: 'new' }));
      rows.push(...part);
      if (part.length < 100) break;
    }
    return rows.map((r) => ({
      id: r.id ?? r.campaignId ?? r.campaign_id, name: r.name || r.campaignName || '',
      client: r.clientName ?? (r.client && r.client.name) ?? '', clientId: r.clientId ?? (r.client && r.client.id), platform: platformLabel(r.platform),
    })).filter((c) => c.id != null);
  }
  /* Runs fn for every item, a few at a time. A failing item is skipped; throws only if every item failed. */
  async function pool(items, n, fn) {
    const q = [...items]; let fails = 0, first = null;
    await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => {
      while (q.length) { const x = q.shift(); try { await fn(x); } catch (e) { fails++; first = first || e; console.warn('[experiments] load failed:', e && e.status, e && e.message); } }
    }));
    if (items.length && fails === items.length) throw first;
  }

  /* Public helpers for campaigns.js */
  const ensure = async (c) => { if (c && c.id != null && !S.loadedC[c.id]) { try { await loadCampaign(c.id, c); } catch (e) { console.warn('[experiments] ensure failed:', e && e.message); } } };
  const preload = (rows) => pool((rows || []).filter((c) => c.id != null && !S.loadedC[c.id]), 4, (c) => loadCampaign(c.id, c)).catch(() => {});

  /* ---------- Metrics (computed from the raw totals, same rules as the Reports page) ---------- */
  const M = (v) => ({ ctr: v.impressions ? (v.clicks / v.impressions) * 100 : null, cpc: v.clicks ? v.spend / v.clicks : null, cpl: v.leads ? v.spend / v.leads : null, conv: v.leads ? (v.conversions / v.leads) * 100 : null, spend: v.spend });
  /* key, label, better (hi = higher is better, lo = lower is better, null = no winner), formatter */
  const MET = [['ctr', 'CTR', 'hi', pct], ['cpc', 'CPC', 'lo', inr2], ['cpl', 'Cost per lead', 'lo', inr], ['conv', 'Conversion rate', 'hi', pct], ['spend', 'Total spend', null, inr]];
  const bestId = (list, k, dir) => {
    const v = list.map((e) => [e.id, M(e)[k]]).filter((x) => x[1] != null);
    if (!dir || v.length < 2) return null;
    const t = dir === 'hi' ? Math.max(...v.map((x) => x[1])) : Math.min(...v.map((x) => x[1]));
    return v.filter((x) => x[1] === t).length === 1 ? v.find((x) => x[1] === t)[0] : null;
  };
  /* Client-side suggestion (used only when the server sends no suggestedVariantId): best on most of the four performance metrics */
  const suggest = (list) => {
    if (list.filter((e) => M(e).cpl != null || M(e).ctr != null).length < 2) return null;
    const wins = {}; MET.filter((m) => m[2]).forEach(([k, , d]) => { const b = bestId(list, k, d); if (b != null) wins[b] = (wins[b] || 0) + 1; });
    const ranked = [...list].sort((a, b) => (wins[b.id] || 0) - (wins[a.id] || 0) || (M(a).cpl ?? 1e12) - (M(b).cpl ?? 1e12));
    return ranked[0] && wins[ranked[0].id] ? { v: ranked[0], wins: wins[ranked[0].id] } : null;
  };
  const suggestedOf = (x) => {
    const local = suggest(x.variants), id = x.suggestedId ?? (local && local.v.id);
    const v = x.variants.find((y) => same(y.id, id));
    return v ? { v, wins: local && same(local.v.id, v.id) ? local.wins : null } : null;
  };
  const hasData = (x) => x.variants.some((v) => v.impressions > 0 || v.leads > 0);

  /* ---------- Shared pieces ---------- */
  const emptyBox = (m) => `<div class="rounded-xl border border-dashed border-line p-6 text-center text-xs text-mute">${m}</div>`;
  const msgBox = (icon, head, sub, btn) => `<div class="grid place-items-center gap-2 px-4 py-10 text-center"><div class="ico">${ic(icon)}</div><b>${head}</b><span class="text-xs text-mute">${sub}</span>${btn || ''}</div>`;
  const banner = (x) => {
    const w = winnerOf(x);
    if (w) { const l = learnFor(x); return `<div class="mb-3 flex items-start gap-2 rounded-xl bg-[var(--grnbg)] px-3 py-2 text-[13px] text-[var(--grn)]">${ic('trophy', 'mt-0.5 h-4 w-4 shrink-0')}<div class="min-w-0"><b>Winner: ${esc(w.label)}</b>${l && l.text ? `<div class="mt-0.5 break-words font-normal">${esc(l.text)}</div>` : ''}</div></div>`; }
    const s = suggestedOf(x);
    return s ? `<div class="mb-3 flex items-start gap-2 rounded-xl bg-soft px-3 py-2 text-[13px]"><span class="mt-0.5 text-[var(--or)]">${ic('lightbulb', 'h-4 w-4')}</span><span class="min-w-0 break-words"><b>Suggested winner: ${esc(s.v.label)}</b>.${s.wins ? ` It is best on ${s.wins} of 4 key metrics.` : ''} Mark the winner once the test is complete.</span></div>` : '';
  };
  /* Comparison table: one column per variant */
  const compare = (x, ro) => {
    const list = x.variants;
    if (!list.length) return emptyBox('No variants.');
    const best = {}; MET.forEach(([k, , d]) => (best[k] = bestId(list, k, d)));
    const sug = suggestedOf(x), open = x.winnerId == null;
    const head = list.map((v) => `<th class="min-w-[150px] px-2 py-2 text-left align-top font-medium"><div class="flex items-center gap-1.5"><b class="truncate text-[13px] text-ink">${esc(v.label)}</b>${same(v.id, x.winnerId) ? chipS(ic('trophy', 'h-3 w-3') + 'Winner') : open && sug && same(sug.v.id, v.id) ? chipS('Suggested', 'g') : ''}</div>${v.creative ? `<div class="mt-0.5 break-words text-xs font-normal text-mute">${esc(v.creative)}</div>` : ''}${!ro && open ? `<div class="mt-1"><button class="btn-o" data-ex="win" data-id="${esc(x.id)}" data-vid="${esc(v.id)}">${ic('trophy', 'h-3.5 w-3.5')}Mark winner</button></div>` : ''}</th>`).join('');
    const rows = MET.map(([k, l, d, f]) => {
      const vals = list.map((v) => M(v)[k]), mx = Math.max(...vals.filter((v) => v != null), 0) || 1;
      return `<tr class="border-t border-line"><td class="whitespace-nowrap py-2.5 pl-3 pr-2 text-xs font-semibold text-mute">${l}${d ? `<span class="block text-[11px] font-normal">${d === 'hi' ? 'higher is better' : 'lower is better'}</span>` : ''}</td>${list.map((v, i) => { const val = vals[i], b = best[k] === v.id;
        return `<td class="px-2 py-2.5 ${b ? 'bg-[var(--grnbg)]' : ''}">${val == null ? '<span class="text-mute">-</span>' : `<div class="flex items-center gap-1.5"><b class="${b ? 'text-[var(--grn)]' : ''}">${f(val)}</b>${b ? chipS('Best') : ''}</div><div class="mt-1 h-1 w-full max-w-[110px] rounded-full bg-hov"><div class="h-1 rounded-full" style="width:${Math.max(4, (val / mx) * 100)}%;background:${b ? 'var(--grn)' : 'var(--c3)'}"></div></div>`}</td>`; }).join('')}</tr>`;
    }).join('');
    const raw = [['Impressions', 'impressions'], ['Clicks', 'clicks'], ['Leads', 'leads'], ['Conversions (customers)', 'conversions']].map(([l, k]) => `<tr class="border-t border-line text-xs text-mute"><td class="py-1.5 pl-3 pr-2">${l}</td>${list.map((v) => `<td class="px-2 py-1.5">${num(v[k])}</td>`).join('')}</tr>`).join('');
    return `<div class="overflow-x-auto rounded-xl border border-line"><table class="w-full min-w-[${200 + list.length * 160}px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="w-36 py-2 pl-3 pr-2 font-medium">Metric</th>${head}</tr></thead><tbody>${rows}${raw}</tbody></table></div>
      <p class="mt-2 text-[11px] text-mute">Conversion rate = conversions ÷ leads, the same as the Reports page. Cost per lead = spend ÷ leads. CPC = spend ÷ clicks.</p>`;
  };
  const expBlock = (x, ro) => `<section class="mb-4 min-w-0 rounded-xl border border-line p-3"><div class="mb-2 flex flex-wrap items-start gap-2"><div class="min-w-0 flex-1"><b class="block truncate text-[14px]">${esc(x.name)}</b><div class="mt-0.5 flex flex-wrap items-center gap-1.5">${chipS(esc(x.statusLabel), x.status === 'Running' ? 'am' : '')}${x.variable ? chipS(esc(x.variable), 'g') : ''}${x.startedOn ? `<span class="text-xs text-mute">Started ${fdy(x.startedOn)}${x.endedOn ? ' · Ended ' + fdy(x.endedOn) : ''}</span>` : ''}</div>${x.hypothesis ? `<p class="mt-1 break-words text-xs text-mute">${esc(x.hypothesis)}</p>` : ''}</div>${ro ? '' : `<button class="btn-o" data-ex="stats" data-id="${esc(x.id)}">${ic('pencil', 'h-3.5 w-3.5')}Edit numbers</button>`}</div>${banner(x)}${compare(x, ro)}</section>`;
  const learnList = (items, showCampaign = true) => items.length ? items.map((l) => `<div class="min-w-0 border-b border-line py-2.5 last:border-0 last:pb-0"><div class="flex flex-wrap items-center gap-1.5">${l.win ? chipS(ic('trophy', 'h-3 w-3') + esc(l.win)) : ''}${l.test ? chipS(esc(l.test), 'g') : ''}<span class="ml-auto whitespace-nowrap text-xs text-mute">${fdy(l.date)}</span></div><p class="mt-1 break-words text-[13px]">${esc(l.text)}</p><div class="mt-1 text-xs text-mute">${showCampaign && l.campaign ? esc(l.campaign) + ' · ' : ''}${esc(l.client)} · saved by ${esc(l.by)}</div></div>`).join('') : emptyBox('No learnings saved yet. Mark a winner and its learning is saved here.');

  /* ---------- Small dialog helper. onSubmit(data, el, formData) may be async; return false to keep the dialog open. ---------- */
  const inp = 'w-full min-w-0 rounded-lg border border-line bg-card px-3 text-sm text-ink outline-none focus:border-brand';
  const lab = (l, body, full) => `<label class="block min-w-0 ${full ? 'sm:col-span-2' : ''}"><span class="mb-1 block text-xs font-medium text-mute">${l}</span>${body}</label>`;
  const dlg = (title, body, ok, onSubmit) => {
    const el = document.createElement('div');
    el.className = 'xdlg fixed inset-0 z-[56] flex items-center justify-center bg-black/40 p-3 sm:p-6';
    el.innerHTML = `<form role="dialog" aria-modal="true" aria-label="${esc(title)}" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[90dvh]">
      <div class="flex items-center justify-between border-b border-line px-4 py-3"><h2 class="truncate text-base font-semibold">${esc(title)}</h2><button type="button" data-dclose aria-label="Close" class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-mute hover:bg-hov">${ic('x')}</button></div>
      <div class="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-4 sm:grid-cols-2">${body}</div>
      <div class="flex items-center justify-end gap-2 border-t border-line px-4 py-3"><button type="button" data-dclose class="h-9 rounded-lg border border-line px-4 font-medium hover:bg-hov">Cancel</button><button class="h-9 rounded-lg bg-brand px-4 font-semibold text-white disabled:opacity-60">${ok}</button></div></form>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-dclose]')) el.remove(); });
    const form = el.querySelector('form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button:not([type])'), label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Saving…';
      let res;
      try { const fd = new FormData(form); res = await onSubmit(Object.fromEntries(fd), el, fd); }
      catch (err) { console.warn('[experiments] save failed:', err && err.status, err && err.message); A.toast(errMsg(err)); res = false; }
      btn.disabled = false; btn.textContent = label;
      if (res !== false) el.remove();
    });
    document.body.append(el); A.icons(); const f = el.querySelector('input,textarea,select'); if (f) f.focus();
    return el;
  };

  /* ---------- Manager popup (Campaigns page) ---------- */
  let host = null, cur = null;
  const close = () => { if (host) host.remove(); host = null; cur = null; if (!document.getElementById('detail')) document.body.classList.remove('overflow-hidden'); };
  const draw = () => {
    if (!host || !cur) return;
    const list = forC(cur.id), body = host.querySelector('#xb'), keep = body.scrollTop;
    const mine = S.learn.filter((l) => (cur.clientId != null ? same(l.clientId, cur.clientId) : l.client === cur.client));
    host.querySelector('#xh').innerHTML = `<div class="flex shrink-0 flex-wrap items-center gap-2.5 border-b border-line p-4"><div class="ico">${ic('flask-conical')}</div><div class="min-w-0 flex-1"><h2 class="truncate text-base font-semibold">Experiments · ${esc(cur.name)}</h2><span class="block truncate text-xs text-mute">${esc(cur.client)} · ${esc(cur.platform)} · ${cur.loading ? 'loading…' : list.length + ' experiment' + (list.length === 1 ? '' : 's')}</span></div><button class="btn-p" data-ex="new" ${cur.loading || cur.error ? 'disabled' : ''}>${ic('plus', 'h-3.5 w-3.5')}New experiment</button><button data-xclose aria-label="Close" class="ibtn">${ic('x', 'h-4 w-4')}</button></div>`;
    if (cur.loading) body.innerHTML = msgBox('loader', 'Loading experiments…', 'Please wait');
    else if (cur.error) body.innerHTML = msgBox('wifi-off', 'Could not load experiments', esc(cur.error), '<button type="button" class="btn-o" data-ex="retry">Retry</button>');
    else body.innerHTML = `${list.length ? list.map((x) => expBlock(x, false)).join('') : emptyBox('No experiments for this campaign yet.<br>Test 2 to 4 versions, for example <b>A: Video</b>, <b>B: Static image</b>, <b>C: Carousel</b>, then compare the results here.')}
      <h3 class="mb-1 mt-5 flex items-center gap-1.5 text-xs font-semibold text-mute">${ic('lightbulb', 'h-3.5 w-3.5')}Saved learnings for ${esc(cur.client)}</h3>${learnList(mine)}`;
    body.scrollTop = keep; A.icons();
  };
  async function loadPopup(me) {
    me.loading = true; me.error = ''; draw();
    try { await loadCampaign(me.id, me); } catch (e) { console.warn('[experiments] load failed:', e && e.status, e && e.message); me.error = errMsg(e); }
    if (!me.error && me.clientId != null) { try { await loadLearnings(me.clientId, me.client); } catch (e) { console.warn('[experiments] learnings load failed:', e && e.status, e && e.message); } }
    me.loading = false;
    if (host && cur === me) draw();
  }

  /* New experiment: name, what is tested, hypothesis and 2 to 4 variants. Numbers are added afterwards with "Edit numbers". */
  const varRow = (val) => `<div class="flex items-center gap-2" data-vrow><input name="vl" required maxlength="60" value="${esc(val)}" placeholder="e.g. Video creative" class="${inp} h-9"><button type="button" data-delv aria-label="Remove variant" class="ibtn">${ic('trash-2', 'h-3.5 w-3.5')}</button></div>`;
  const expForm = () => {
    const el = dlg('New experiment', `${lab('Name', `<input name="name" required maxlength="150" value="${esc('Experiment ' + String.fromCharCode(65 + forC(cur.id).length))}" class="${inp} h-9">`)}
      ${lab('What is being tested', `<input name="variable" maxlength="100" list="xvars" placeholder="e.g. Creative format" class="${inp} h-9"><datalist id="xvars"><option>Creative format</option><option>Audience</option><option>Copy / headline</option><option>Offer</option><option>Landing page</option></datalist>`)}
      ${lab('Hypothesis (optional)', `<textarea name="hypothesis" rows="2" maxlength="500" placeholder="e.g. A video will bring cheaper leads than a static image" class="${inp} resize-none py-2"></textarea>`, 1)}
      <div class="sm:col-span-2"><span class="mb-1 block text-xs font-medium text-mute">Variants (2 to 4)</span><div id="xvrows" class="space-y-2">${varRow('Variant A')}${varRow('Variant B')}</div><button type="button" data-addv class="btn-o mt-2">${ic('plus', 'h-3.5 w-3.5')}Add variant</button></div>`,
    'Start experiment', async (d, _el, fd) => {
      const labels = fd.getAll('vl').map((s) => String(s).trim());
      if (labels.length < 2 || labels.length > 4) { A.toast('An experiment needs 2 to 4 variants'); return false; }
      if (labels.some((s) => !s)) { A.toast('Give every variant a name'); return false; }
      if (new Set(labels.map((s) => s.toLowerCase())).size !== labels.length) { A.toast('Variant names must be different'); return false; }
      await K.post(`/campaigns/${cur.id}/experiments`, { name: d.name.trim(), hypothesis: (d.hypothesis || '').trim() || null, variable: (d.variable || '').trim() || null, variants: labels.map((label) => ({ label })) });
      await loadCampaign(cur.id, cur); draw(); A.toast('Experiment started');
    });
    const rows = el.querySelector('#xvrows'), add = el.querySelector('[data-addv]');
    const sync = () => { const n = rows.children.length; add.classList.toggle('hidden', n >= 4); rows.querySelectorAll('[data-delv]').forEach((b) => { b.disabled = n <= 2; b.classList.toggle('opacity-40', n <= 2); }); };
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-addv]') && rows.children.length < 4) { rows.insertAdjacentHTML('beforeend', varRow('Variant ' + String.fromCharCode(65 + rows.children.length))); A.icons(); sync(); rows.lastElementChild.querySelector('input').select(); }
      const del = e.target.closest('[data-delv]'); if (del && rows.children.length > 2) { del.closest('[data-vrow]').remove(); sync(); }
    });
    sync();
  };
  /* Edit numbers: totals so far for every variant of one experiment */
  const statsForm = (id) => {
    const x = S.exps.find((y) => same(y.id, id)); if (!x) return;
    const f = (k, l, v, step = 1) => lab(l, `<input name="${k}" type="number" min="0" step="${step}" required value="${v}" class="${inp} h-9">`);
    dlg('Edit numbers · ' + x.name, `<p class="text-xs text-mute sm:col-span-2">Enter the totals so far for each variant (not daily numbers).</p>${x.variants.map((v) => `<fieldset class="min-w-0 rounded-xl border border-line p-3 sm:col-span-2"><legend class="px-1 text-[13px] font-semibold">${esc(v.label)}</legend><div class="grid grid-cols-2 gap-3 sm:grid-cols-3">${f('s_' + v.id, 'Spend (₹)', v.spend, 'any')}${f('i_' + v.id, 'Impressions', v.impressions)}${f('c_' + v.id, 'Clicks', v.clicks)}${f('l_' + v.id, 'Leads', v.leads)}${f('v_' + v.id, 'Conversions (customers)', v.conversions)}</div></fieldset>`).join('')}`,
    'Save numbers', async (d) => {
      const variants = x.variants.map((v) => ({ variantId: v.id, spend: +d['s_' + v.id], impressions: +d['i_' + v.id], clicks: +d['c_' + v.id], leads: +d['l_' + v.id], conversions: +d['v_' + v.id] }));
      for (const s of variants) {
        const lb = (x.variants.find((v) => same(v.id, s.variantId)) || {}).label;
        if (s.clicks > s.impressions) { A.toast(lb + ': clicks cannot be more than impressions'); return false; }
        if (s.conversions > s.leads) { A.toast(lb + ': conversions cannot be more than leads'); return false; }
      }
      await K.put(`/experiments/${x.id}/stats`, { variants });
      await loadCampaign(cur.id, cur); draw(); A.toast('Numbers saved');
    });
  };
  const winForm = (id, vid) => {
    const x = S.exps.find((y) => same(y.id, id)); if (!x) return;
    if (!hasData(x)) { A.toast('Add results (impressions, clicks, leads) before choosing a winner'); return; }
    const pre = vid ?? (suggestedOf(x) || {}).v?.id ?? x.variants[0].id;
    dlg('Mark winner · ' + x.name, `${lab('Winning variant', `<select name="variantId" class="${inp} h-9">${x.variants.map((v) => `<option value="${esc(v.id)}" ${same(v.id, pre) ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select>`, 1)}
      ${lab('Note (optional, added to the saved learning)', `<textarea name="note" rows="4" maxlength="500" placeholder="e.g. Use carousels for catalogue-style festive offers" class="${inp} resize-none py-2"></textarea>`, 1)}
      <p class="text-xs text-mute sm:col-span-2">The learning is created automatically from the results and saved in the client's learnings library.</p>`, 'Save winner', async (d) => {
      await K.post(`/experiments/${x.id}/winner`, { variantId: +d.variantId, note: (d.note || '').trim() || null });
      await loadCampaign(cur.id, cur);
      if (cur.clientId != null) { try { await loadLearnings(cur.clientId, cur.client); } catch (err) { console.warn('[experiments] learnings reload failed:', err); } }
      draw(); A.toast('Winner saved. Learning added to the library');
    });
  };

  const open = (c) => {
    close();
    const me = cur = { id: c.id, name: c.name, client: c.client, clientId: c.clientId, platform: c.platform, loading: true, error: '' };
    host = document.createElement('div'); host.id = 'expmgr'; host.className = 'fixed inset-0 z-[52] flex items-center justify-center bg-black/40 p-3 sm:p-6';
    host.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Experiments" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[90dvh]"><div id="xh"></div><div id="xb" class="min-h-0 flex-1 overflow-y-auto p-4"></div></div>`;
    host.addEventListener('click', (e) => {
      if (e.target === host || e.target.closest('[data-xclose]')) return close();
      const b = e.target.closest('[data-ex]'); if (!b || b.disabled) return; const k = b.dataset.ex, id = b.dataset.id;
      if (k === 'new') expForm(); else if (k === 'stats') statsForm(id); else if (k === 'win') winForm(id, b.dataset.vid); else if (k === 'retry') loadPopup(cur);
    });
    document.body.append(host); document.body.classList.add('overflow-hidden'); draw(); host.querySelector('[data-xclose]').focus();
    loadPopup(me);
  };

  /* Small summary card for the campaign details popup */
  const card = (c) => {
    const loaded = !!S.loadedC[c.id], list = forC(c.id);
    const mine = S.learn.filter((l) => (c.clientId != null ? same(l.clientId, c.clientId) : l.client === c.client)).length;
    const sub = !loaded ? 'Loading experiments…' : list.length ? list.length + ' experiment' + (list.length === 1 ? '' : 's') : 'Test 2 to 4 versions, like video, image and carousel';
    const line = (x) => { const w = winnerOf(x), s = w ? null : suggestedOf(x); return `<div class="flex min-w-0 items-center gap-2 text-[13px]"><span class="min-w-0 flex-1 truncate">${w ? '<span class="text-[var(--grn)]">' + ic('trophy', 'inline h-3.5 w-3.5') + '</span> ' : ''}<b>${esc(x.name)}</b> <span class="text-xs text-mute">${esc(x.variable)}</span></span><span class="whitespace-nowrap text-xs ${w ? 'text-[var(--grn)]' : 'text-mute'}">${w ? 'Winner: ' + esc(w.label) : s ? 'Leading: ' + esc(s.v.label) : 'Not decided yet'}</span></div>`; };
    return `<div class="rounded-xl border border-line p-3"><div class="flex items-center gap-2"><div class="ico">${ic('flask-conical')}</div><div class="min-w-0 flex-1"><b class="block text-[13px]">Experiments</b><span class="block truncate text-xs text-mute">${sub}${loaded && mine ? ' · ' + mine + ' saved learning' + (mine > 1 ? 's' : '') + ' for this client' : ''}</span></div><button class="btn-o" data-act="exp" data-id="${esc(c.id)}">${list.length ? 'Manage' : 'Start'}</button></div>
      ${list.length ? `<div class="mt-2 space-y-1">${list.map(line).join('')}</div>` : ''}</div>`;
  };
  /* Counts only cover campaigns already loaded from the server */
  const counts = () => ({ running: S.exps.filter((e) => e.status === 'Running').length, campaigns: new Set(S.exps.map((e) => String(e.cid))).size, winners: S.exps.filter((e) => e.winnerId != null).length });

  /* ---------- Reports page section ---------- */
  const rs = { id: '', camps: [] };
  const csv = (x) => {
    const esc2 = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const rows = [['Campaign', 'Client', 'Experiment', 'Variant', 'Spend (INR)', 'Impressions', 'Clicks', 'Leads', 'Conversions', 'CTR (%)', 'CPC (INR)', 'Cost per lead (INR)', 'Conversion rate (%)', 'Winner'],
      ...x.variants.map((v) => { const m = M(v); return [x.campaign, x.client, x.name, v.label, v.spend, v.impressions, v.clicks, v.leads, v.conversions, m.ctr?.toFixed(2) ?? '', m.cpc?.toFixed(2) ?? '', m.cpl != null ? Math.round(m.cpl) : '', m.conv?.toFixed(2) ?? '', same(v.id, x.winnerId) ? 'Yes' : '']; })];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(esc2).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'experiment-results.csv'; document.body.append(a); a.click(); a.remove();
  };
  const paint = (hostEl, client) => {
    const all = S.exps.filter((e) => !client || e.client === client).sort((a, b) => (+b.id || 0) - (+a.id || 0));
    if (!all.some((e) => String(e.id) === rs.id)) rs.id = all[0] ? String(all[0].id) : '';
    const x = all.find((e) => String(e.id) === rs.id), learn = S.learn.filter((l) => !client || l.client === client), t = counts();
    hostEl.innerHTML = `<div class="card"><div class="ch"><div class="ico">${ic('flask-conical')}</div><div class="min-w-0"><div class="ttl">Marketing experiments</div><div class="val">${all.length} experiment${all.length === 1 ? '' : 's'} in ${t.campaigns} campaign${t.campaigns === 1 ? '' : 's'}, ${t.winners} winner${t.winners === 1 ? '' : 's'} found</div></div></div>
        <div class="cb">${x ? `<div class="no-print mb-3 flex flex-wrap items-center gap-2"><select id="xsel" class="sel min-w-0 flex-1" aria-label="Experiment">${all.map((e) => `<option value="${esc(e.id)}" ${String(e.id) === rs.id ? 'selected' : ''}>${esc(e.campaign)} · ${esc(e.name)}${e.client ? ' · ' + esc(e.client) : ''}</option>`).join('')}</select><button class="btn-o" data-xrefresh>${ic('refresh-cw', 'h-3.5 w-3.5')}Refresh</button><button class="btn-o" data-xcsv>${ic('download', 'h-3.5 w-3.5')}Export CSV</button><a class="btn-o" href="/campaigns.html">${ic('external-link', 'h-3.5 w-3.5')}Manage in Campaigns</a></div>${expBlock(x, true)}` : emptyBox('No experiments for this client yet. Create them from Campaigns.')}</div></div>
      <div class="card"><div class="ch"><div class="ico">${ic('lightbulb')}</div><div class="min-w-0"><div class="ttl">Learnings library</div><div class="val">Saved from winning experiments</div></div></div><div class="cb">${learnList(learn)}</div></div>`;
    hostEl.onchange = (e) => { if (e.target.id === 'xsel') { rs.id = String(e.target.value); paint(hostEl, client); } };
    hostEl.onclick = (e) => {
      if (e.target.closest('[data-xcsv]') && x) csv(x);
      else if (e.target.closest('[data-xrefresh]')) reports(hostEl, client, true);
    };
    A.icons();
  };
  let rtoken = 0;
  /* Loads campaigns, their experiments and the client learnings from the API, then draws the section. */
  async function reports(hostEl, client = '', force = false) {
    if (!hostEl) return;
    const token = ++rtoken;
    hostEl.innerHTML = `<div class="card"><div class="cb">${msgBox('loader', 'Loading experiments…', 'Please wait')}</div></div>`; A.icons();
    try {
      if (force || !rs.camps.length) rs.camps = await fetchCampaigns();
      const camps = rs.camps.filter((c) => !client || c.client === client);
      await pool(camps, 4, (c) => loadCampaign(c.id, c));
      const clients = [...new Map(camps.filter((c) => c.clientId != null).map((c) => [String(c.clientId), c])).values()];
      try { await pool(clients, 4, (c) => loadLearnings(c.clientId, c.client)); } catch (e) { console.warn('[experiments] learnings load failed:', e && e.message); }
      if (token !== rtoken) return;
      paint(hostEl, client);
    } catch (e) {
      if (token !== rtoken) return;
      console.error('[experiments] reports load failed:', e);
      hostEl.innerHTML = `<div class="card"><div class="cb">${msgBox('wifi-off', 'Could not load experiments', esc(errMsg(e)), '<button type="button" class="btn-o" data-xretry>Retry</button>')}</div></div>`;
      hostEl.onclick = (ev) => { if (ev.target.closest('[data-xretry]')) reports(hostEl, client, true); };
      A.icons();
    }
  }

  /* Esc closes the top-most experiment dialog first, and never the campaign popup underneath it */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const d = [...document.querySelectorAll('.xdlg')].pop();
    if (d) d.remove(); else if (host) close(); else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  A.exp = { open, card, counts, reports, ensure, preload };
})();