/* Campaigns page: connected to Spring Boot backend (port 8099). No dummy data.
   Backend: /api/campaigns (list, get, create, update, submit-approval, publish, pause, resume, complete) */
(function () {
  const A = window.AdDesk, K = window.KunashApi, $ = (s) => document.querySelector(s);
  if (!A) throw new Error('window.AdDesk is missing: load /component/modals.js before campaigns.js');
  if (!K) throw new Error('/js/api.js must be loaded before campaigns.js');

  /* A broken or missing toast must never hide an error */
  if (typeof A.toast !== 'function') A.toast = (m) => { console.warn('[toast]', m); alert(m); };
  if (typeof A.icons !== 'function') A.icons = () => { if (window.lucide) window.lucide.createIcons(); };

  /* ------------------------------------------------------------------ config */
  /* Token, refresh, base URL (port 8099) and the sign-in redirect are all handled by /js/api.js (KunashApi). */
  const d10 = (v) => (v ? String(v).slice(0, 10) : '');
  const listOf = (d) => (Array.isArray(d) ? d : (d && (d.content || d.items || d.data)) || []);
  const PAGE = 8;
  const TODAY = K.todayISO();                                  // yyyy-mm-dd (local)

  /* Backend enum <-> UI label. Adjust these to match your backend enums. */
  const STATUS = [['DRAFT', 'Draft'], ['PENDING_APPROVAL', 'Pending approval'], ['SCHEDULED', 'Scheduled'], ['ACTIVE', 'Active'], ['PAUSED', 'Paused'], ['COMPLETED', 'Completed']];
  const PLATFORM = [['META', 'Meta'], ['GOOGLE_ADS', 'Google Ads'], ['META_GOOGLE', 'Meta + Google'], ['WHATSAPP', 'WhatsApp'], ['LINKEDIN', 'LinkedIn']];
  const OBJECTIVE = [['LEADS', 'Leads'], ['TRAFFIC', 'Traffic'], ['SALES', 'Sales'], ['AWARENESS', 'Awareness']];
  const CREATIVE = { APPROVED: 'ok', WAITING_FOR_CLIENT: 'wait', PENDING: 'wait', PENDING_APPROVAL: 'wait', IN_REVIEW: 'wait', SENT_FOR_APPROVAL: 'wait', WAITING: 'wait', DRAFT: 'wait',
    OUTDATED: 'out', CHANGES_REQUESTED: 'chg', REVISION_REQUESTED: 'chg', REJECTED: 'chg' };

  const title = (v) => String(v || '').toLowerCase().replace(/_/g, ' ').replace(/^\w/, (m) => m.toUpperCase());
  const label = (pairs, v) => { const p = pairs.find((x) => x[0] === v); return p ? p[1] : title(v); };
  const toEnum = (pairs, v) => { const p = pairs.find((x) => x[1] === v || x[0] === v); return p ? p[0] : String(v || '').toUpperCase().replace(/\s*\+\s*/g, '_').replace(/\s+/g, '_'); };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  /* Clear message for auth errors, normal message otherwise */
  const errMsg = (e) => (e && (e.status === 401 || e.status === 403) ? 'Session expired or access denied. Please sign in again.' : (e && e.message) || 'Something went wrong');

  /* Backend response -> UI row. All field names are mapped in this one place; if your DTO differs, change only this. */
  const ago = (iso) => {
    if (!iso) return '';
    const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (m < 1) return 'Just now'; if (m < 60) return m + ' min ago';
    if (m < 1440) return Math.round(m / 60) + ' hr ago';
    return Math.round(m / 1440) + ' days ago';
  };
  /* The id can come back under several names; add yours here if it is still missing */
  const pickId = (r) => r.id ?? r.campaignId ?? r.campaign_id ?? r.uuid ?? r._id ?? r.publicId;
  const norm = (r) => ({
    id: pickId(r), name: r.name || r.campaignName || '', brief: r.brief ?? r.description ?? '',
    client: r.clientName ?? (r.client && r.client.name) ?? '', clientId: r.clientId ?? (r.client && r.client.id),
    platform: label(PLATFORM, r.platform), objective: label(OBJECTIVE, r.objective), status: label(STATUS, r.status),
    budget: +(r.budget ?? r.totalBudget) || 0, spent: +(r.spent ?? r.amountSpent ?? r.totalSpent) || 0, leads: +(r.leads ?? r.leadCount ?? r.leadsCount) || 0,
    start: d10(r.startDate), end: d10(r.endDate),
    creatives: (r.creatives || []).map((x) => ({ t: x.title || x.name || x.fileName || 'Creative', s: CREATIVE[String(x.status || x.approvalStatus || '').toUpperCase()] || 'wait' })),
    log: (r.changeLog || r.log || r.activities || []).map((l) => [l.actor || l.userName || l.createdBy || 'System', l.action || l.message || l.description || '', ago(l.createdAt || l.at)]),
  });

  let C = [];
  const clientIds = {};                       // client name -> id
  const find = (id) => C.find((c) => String(c.id) === String(id));
  A.campaignsData = () => ({ rows: C, today: TODAY }); /* read by js/campaigns-ai.js */

  const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const L = (n) => (n >= 100000 ? '₹' + +(n / 100000).toFixed(2) + 'L' : inr(n));
  const fd = (i) => new Date(i + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const range = (c) => (c.start ? fd(c.start) + ' – ' + (c.end ? fd(c.end) : 'ongoing') : 'Not scheduled');
  const pctOf = (c) => (c.budget ? Math.round((c.spent / c.budget) * 100) : 0);
  const TABS = ['All', ...STATUS.map((s) => s[1])].sort((a, b) => ['All', 'Active', 'Pending approval', 'Scheduled', 'Paused', 'Draft', 'Completed'].indexOf(a) - ['All', 'Active', 'Pending approval', 'Scheduled', 'Paused', 'Draft', 'Completed'].indexOf(b));

  async function loadAll() {                  // the server sends at most 100 per page; filters then run in the UI
    const rows = [];
    for (let page = 0; page < 50; page++) {
      const part = listOf(await K.get('/campaigns', { page, size: 100, sort: 'new' }));
      rows.push(...part);
      if (part.length < 100) break;
    }
    if (rows.length) console.info('[campaigns] first row from API (check the field names):', rows[0]);
    const out = rows.map(norm);
    if (out.length && out.some((c) => c.id == null)) console.warn('[campaigns] some rows have no id. Add the right field name to pickId().', rows.find((r) => pickId(r) == null));
    return out;
  }
  async function loadClients() {
    const names = [];
    try {
      for (let page = 0; page < 50; page++) {
        const part = listOf(await K.get('/clients', { page, size: 100 }));
        part.forEach((c) => { const n = c.name || c.businessName || c.companyName; if (n) { clientIds[n] = c.id; names.push(n); } });
        if (part.length < 100) break;
      }
    } catch (e) { /* e.g. a role without access to clients: fall back to client names from campaigns below */ }
    C.forEach((c) => { if (c.client && !(c.client in clientIds)) { clientIds[c.client] = c.clientId; names.push(c.client); } });
    A.clients = [...new Set(names)].sort();
    $('#fc').innerHTML = '<option value="">All clients</option>' + A.clients.map((n) => `<option>${esc(n)}</option>`).join('');
  }

  /* ------------------------------------------------------------------ business rules (display only; the backend does the real validation) */
  const blockers = (c) => {
    const b = [], out = c.creatives.filter((x) => x.s === 'out').length, wait = c.creatives.filter((x) => x.s === 'wait' || x.s === 'chg').length;
    if (!c.creatives.length) b.push('No creatives added yet');
    if (out) b.push(`${out} outdated creative${out > 1 ? 's' : ''} need a revised version`);
    if (wait) b.push(`${wait} creative${wait > 1 ? 's' : ''} not approved by the client`);
    if (!c.start) b.push('Schedule is not set');
    return b;
  };
  const attention = (c) => c.status === 'Active' && (pctOf(c) >= 90 || c.creatives.some((x) => x.s === 'out'));

  /* ------------------------------------------------------------------ UI helpers */
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const SS = { Active: '', Scheduled: 'background:var(--soft);color:var(--or)', 'Pending approval': 'am', Paused: 'dn', Draft: 'g', Completed: 'g' };
  const chip = (s) => { const v = SS[s]; return v === 'am' || v === 'dn' ? `<span class="chip ${v}">${esc(s)}</span>` : `<span class="chip whitespace-nowrap" ${v === 'g' ? 'style="background:var(--hover);color:var(--mute)"' : v ? `style="${v}"` : ''}>${esc(s)}</span>`; };
  const CRS = { ok: ['Approved', ''], wait: ['Waiting for client', 'am'], out: ['Outdated, price changed', 'dn'], chg: ['Changes requested', 'dn'] };
  const bar = (c) => { const p = pctOf(c); return `<div class="min-w-[110px]"><div class="flex justify-between gap-2 text-xs"><span class="truncate">${L(c.spent)}</span><span class="text-mute">${p}%</span></div><div class="mt-1 h-1.5 overflow-hidden rounded-full bg-hov"><div class="h-full rounded-full ${p >= 90 ? 'bg-[var(--amb)]' : 'bg-brand'}" style="width:${Math.min(p, 100)}%"></div></div><div class="truncate text-[11px] text-mute">of ${L(c.budget)}</div></div>`; };
  const ib = (act, id, icon, lbl) => `<button type="button" class="ibtn" data-act="${act}" data-id="${esc(id)}" aria-label="${lbl}" title="${lbl}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const third = (c) => c.status === 'Active' ? ib('pause', c.id, 'pause', 'Pause') : c.status === 'Paused' ? ib('resume', c.id, 'play', 'Resume') : c.status === 'Draft' || c.status === 'Pending approval' ? ib('publish', c.id, 'rocket', 'Publish') : '';
  const actions = (c) => ib('view', c.id, 'eye', 'View') + ib('exp', c.id, 'flask-conical', 'Experiments') + ib('edit', c.id, 'pencil', 'Edit') + third(c);
  const warn = (c) => (attention(c) ? `<span class="shrink-0 text-[var(--amb)]" title="Needs attention">${ic('alert-triangle', 'h-3.5 w-3.5')}</span>` : '');

  const st = { tab: 'All', q: '', c: '', p: '', o: '', bud: '', sch: '', cr: '', lead: '', so: 'new', page: 1, view: 'table', narrow: false, loading: true, error: '' };
  const FILT = { c: ['fc', 'Client'], p: ['fp', 'Platform'], o: ['fo', 'Objective'], bud: ['fbud', 'Budget used'], sch: ['fsch', 'Schedule'], cr: ['fcr', 'Creatives'], lead: ['flead', 'Leads'] };
  const sched = (c) => (!c.start ? 'none' : c.start > TODAY ? 'up' : c.end && c.end < TODAY ? 'end' : 'run');
  const crs = (c) => (!c.creatives.length ? 'none' : c.creatives.some((x) => x.s === 'out' || x.s === 'chg') ? 'attn' : c.creatives.some((x) => x.s === 'wait') ? 'wait' : 'ok');
  const budBand = (c) => { const p = pctOf(c); return p >= 90 ? 'high' : p >= 50 ? 'mid' : 'low'; };
  function base() {
    const q = st.q.trim().toLowerCase();
    return C.filter((c) => (!q || c.name.toLowerCase().includes(q) || c.client.toLowerCase().includes(q)) && (!st.c || c.client === st.c) && (!st.p || c.platform === st.p) && (!st.o || c.objective === st.o)
      && (!st.bud || budBand(c) === st.bud) && (!st.sch || sched(c) === st.sch) && (!st.cr || crs(c) === st.cr) && (!st.lead || (st.lead === 'has' ? c.leads > 0 : c.leads === 0)));
  }
  function filtered() {
    const by = { new: (a, b) => (+b.id || 0) - (+a.id || 0), name: (a, b) => a.name.localeCompare(b.name), budget: (a, b) => b.budget - a.budget, spent: (a, b) => b.spent - a.spent, leads: (a, b) => b.leads - a.leads };
    return base().filter((c) => st.tab === 'All' || c.status === st.tab).sort(by[st.so]);
  }

  function summary() {
    const act = C.filter((c) => c.status === 'Active'), sum = (a, k) => a.reduce((t, c) => t + c[k], 0);
    /* renamed from K so it no longer shadows the API object */
    const cards = [['megaphone', 'Active campaigns', act.length], ['clock', 'Awaiting approval', C.filter((c) => c.status === 'Pending approval').length], ['wallet', 'Active budget', L(sum(act, 'budget'))], ['indian-rupee', 'Spent so far', L(sum(act, 'spent'))], ['users', 'Leads', sum(C, 'leads').toLocaleString('en-IN')], ...(A.exp ? [['flask-conical', 'Experiments', A.exp.counts().running + ' running']] : [])];
    $('#kpis').innerHTML = cards.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
    const b = base();
    $('#fst').innerHTML = TABS.map((t) => `<option value="${t}" ${st.tab === t ? 'selected' : ''}>${t === 'All' ? 'All status' : t} (${t === 'All' ? b.length : b.filter((c) => c.status === t).length})</option>`).join('');
    $('#fclr').classList.toggle('hidden', !(st.q || st.tab !== 'All' || Object.keys(FILT).some((k) => st[k])));
  }
  const fclear = () => { Object.keys(FILT).forEach((k) => { st[k] = ''; $('#' + FILT[k][0]).value = ''; }); st.page = 1; };
  const msgBox = (icon, head, sub, btn) => `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic(icon)}</div><b>${head}</b><span class="text-xs text-mute">${sub}</span>${btn || ''}</div>`;

  function render() {
    summary();
    const rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / PAGE));
    st.page = Math.min(st.page, pages);
    const sl = rows.slice((st.page - 1) * PAGE, st.page * PAGE), cards = st.narrow || st.view === 'cards';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (cards ? 'cards' : 'table'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });

    if (st.loading) {
      $('#list').innerHTML = msgBox('loader', 'Loading campaigns…', 'Please wait');
    } else if (st.error) {
      $('#list').innerHTML = msgBox('wifi-off', 'Could not load campaigns', esc(st.error), '<div class="flex gap-2"><button type="button" class="btn-o" data-act="retry">Retry</button></div>');
    } else if (!sl.length) {
      $('#list').innerHTML = C.length
        ? msgBox('search-x', 'No campaigns found', 'Change the filters or create a new campaign.', '<button type="button" class="btn-o" data-act="clear">Clear filters</button>')
        : msgBox('megaphone', 'No campaigns yet', 'Create your first campaign to get started.');
    } else if (cards) {
      $('#list').innerHTML = `<div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-3 p-3">${sl.map((c) => `
        <div class="min-w-0 rounded-xl border border-line p-3">
          <div class="flex min-w-0 items-start gap-2"><div class="min-w-0 flex-1"><b class="flex min-w-0 items-center gap-1.5 text-[13px]"><span class="truncate">${esc(c.name)}</span>${warn(c)}</b><span class="block truncate text-xs text-mute">${esc(c.client)}</span></div>${chip(c.status)}</div>
          <div class="mt-3">${bar(c)}</div>
          <div class="mt-3 grid grid-cols-2 gap-2 text-xs"><div class="min-w-0 rounded-lg bg-bg p-1.5"><div class="truncate font-bold">${c.leads}</div><div class="text-[11px] text-mute">Leads</div></div><div class="min-w-0 rounded-lg bg-bg p-1.5"><div class="truncate font-bold">${esc(c.platform)}</div><div class="truncate text-[11px] text-mute">${range(c)}</div></div></div>
          <div class="mt-3 flex justify-end gap-1.5">${actions(c)}</div>
        </div>`).join('')}</div>`;
    } else {
      $('#list').innerHTML = `<div class="overflow-x-auto"><table class="w-full min-w-[820px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">Campaign</th><th class="px-2 font-medium">Platform</th><th class="px-2 font-medium">Budget used</th><th class="px-2 font-medium">Leads</th><th class="px-2 font-medium">Schedule</th><th class="px-2 font-medium">Status</th><th class="py-2 pl-2 pr-3 text-right font-medium">Actions</th></tr></thead><tbody>${sl.map((c) => `
        <tr class="border-t border-line hover:bg-hov/50">
          <td class="max-w-[240px] py-2 pl-3 pr-2"><div class="flex min-w-0 items-center gap-1.5"><b class="truncate">${esc(c.name)}</b>${warn(c)}</div><span class="block truncate text-xs text-mute">${esc(c.client)} · ${esc(c.objective)}</span></td>
          <td class="whitespace-nowrap px-2">${esc(c.platform)}</td><td class="px-2">${bar(c)}</td><td class="px-2">${c.leads}</td><td class="whitespace-nowrap px-2 text-xs">${range(c)}</td><td class="px-2">${chip(c.status)}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${actions(c)}</div></td></tr>`).join('')}</tbody></table></div>`;
    }
    const from = rows.length ? (st.page - 1) * PAGE + 1 : 0;
    $('#pager').innerHTML = `<span>Showing ${from}–${Math.min(st.page * PAGE, rows.length)} of ${rows.length} campaigns</span><div class="flex items-center gap-2"><button type="button" class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${pages}</span><button type="button" class="ibtn disabled:opacity-40" data-act="next" aria-label="Next page" ${st.page >= pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    A.icons();
  }

  /* ------------------------------------------------------------------ details popup */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  function detail(id) {
    const c = find(id); if (!c) return;
    closeDetail();
    const row = (l, v) => `<div class="grid grid-cols-[88px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${l}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const stat = (l, v) => `<div class="ov-stat"><small>${l}</small><b>${v}</b></div>`;
    const b = blockers(c), live = c.status !== 'Completed';
    const ready = !live ? '' : b.length
      ? `<div class="rounded-xl bg-[var(--ambbg)] p-3 text-[13px] text-[var(--amb)]"><b class="flex items-center gap-1.5">${ic('alert-triangle', 'h-4 w-4')}Not ready to go live</b><ul class="mt-1 list-disc space-y-0.5 pl-5">${b.map((x) => `<li>${x}</li>`).join('')}</ul></div>`
      : `<div class="flex items-center gap-1.5 rounded-xl bg-[var(--grnbg)] p-3 text-[13px] font-semibold text-[var(--grn)]">${ic('circle-check', 'h-4 w-4')}All creatives approved. Ready to go live.</div>`;
    const el = document.createElement('div');
    el.id = 'detail'; el.dataset.cid = c.id; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Campaign details" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${esc(c.name)}</h2><span class="block truncate text-xs text-mute">${esc(c.client)}</span></div>${chip(c.status)}<button type="button" data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        <div class="ov-st4">${stat('Budget', L(c.budget))}${stat('Spent', L(c.spent) + ' (' + pctOf(c) + '%)')}${stat('Leads', c.leads)}${stat('Cost per lead', c.leads ? inr(Math.round(c.spent / c.leads)) : '-')}</div>
        ${ready}
        ${A.exp ? A.exp.card(c) : ''}
        <div class="divide-y divide-line">${row('Platform', esc(c.platform))}${row('Objective', esc(c.objective))}${row('Schedule', range(c))}${row('Brief', esc(c.brief) || 'No brief added')}</div>
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Creatives</h3>${c.creatives.length ? `<div class="space-y-1.5">${c.creatives.map((x) => `<div class="flex min-w-0 items-center gap-2 text-[13px]"><span class="min-w-0 flex-1 truncate">${esc(x.t)}</span><span class="chip ${CRS[x.s][1]} shrink-0">${CRS[x.s][0]}</span></div>`).join('')}</div>` : '<p class="text-[13px] text-mute">No creatives yet. Upload one from the Create menu.</p>'}</div>
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Change log</h3><div class="space-y-2.5">${c.log.length ? c.log.map(([who, what, when]) => `<div class="flex gap-2.5 text-[13px]"><span class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"></span><div class="min-w-0"><div class="break-words">${esc(what)}</div><div class="text-xs text-mute">${esc(who)}, ${esc(when)}</div></div></div>`).join('') : '<p class="text-[13px] text-mute">No changes recorded yet.</p>'}</div></div>
      </div>
      <div class="ov-ft start"><button type="button" class="btn-p" data-act="edit" data-id="${esc(c.id)}">${ic('pencil', 'h-3.5 w-3.5')}Edit</button>
        ${c.status === 'Active' ? `<button type="button" class="btn-o" data-act="pause" data-id="${esc(c.id)}">${ic('pause', 'h-3.5 w-3.5')}Pause</button>` : c.status === 'Paused' ? `<button type="button" class="btn-o" data-act="resume" data-id="${esc(c.id)}">${ic('play', 'h-3.5 w-3.5')}Resume</button>` : c.status === 'Draft' || c.status === 'Pending approval' ? `<button type="button" class="btn-o" data-act="publish" data-id="${esc(c.id)}">${ic('rocket', 'h-3.5 w-3.5')}Publish</button>` : ''}
        ${c.status === 'Active' || c.status === 'Paused' ? `<button type="button" class="btn-o ml-auto" data-act="complete" data-id="${esc(c.id)}">Mark completed</button>` : ''}</div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }

  /* Opens the popup instantly with list data, then loads full details (creatives + change log) from the server */
  async function openDetail(id) {
    const c = find(id); if (!c) return;
    detail(id);
    try {
      const n = norm(await K.get('/campaigns/' + id));
      Object.assign(c, n, { id: n.id ?? c.id, client: n.client || c.client, clientId: n.clientId ?? c.clientId });
      const o = $('#detail'); if (o && String(o.dataset.cid) === String(id)) detail(id);
    } catch (e) { console.warn('[campaigns] detail load failed:', e.status, e.message); A.toast(errMsg(e)); }
  }

  async function load() {
    if (!C.length) { st.loading = true; render(); }
    try { C = await loadAll(); st.error = ''; await loadClients(); }
    catch (e) { console.error('[campaigns] load failed:', e); st.error = errMsg(e); }
    st.loading = false; render();
  }
  async function refresh(id) { await load(); if ($('#detail') && id) await openDetail(id); }

  /* ------------------------------------------------------------------ actions */
  async function run(c, path, okMsg) {
    try { await K.post(`/campaigns/${c.id}/${path}`); A.toast(okMsg); await refresh(c.id); }
    catch (e) { console.warn('[campaigns] ' + path + ' failed:', e.status, e.code, e.message); A.toast('Cannot ' + path + ': ' + errMsg(e)); if (path === 'publish' || path === 'resume') openDetail(c.id); }
  }
  /* Publish needs approved creatives and a schedule, resume needs no outdated creative.
     The creatives come with the detail call, so load it first, then check, then call the backend. */
  async function goLive(c, a) {
    try {
      const n = norm(await K.get('/campaigns/' + c.id));
      Object.assign(c, n, { id: n.id ?? c.id, client: n.client || c.client, clientId: n.clientId ?? c.clientId });
    } catch (e) {
      console.warn('[campaigns] detail load failed:', e.status, e.message);
      A.toast('Could not load campaign details: ' + errMsg(e));
      return;                      // do not judge readiness from incomplete list data
    }
    const bl = a === 'publish' ? blockers(c) : c.creatives.some((x) => x.s === 'out') ? ['Outdated creative needs a revised version'] : [];
    if (bl.length) { A.toast('Cannot ' + a + ': ' + bl[0]); detail(c.id); return; }
    run(c, a, a === 'resume' ? c.name + ' resumed' : c.name + ' is now live');
  }

  /* Capture-phase listener: another script's stopPropagation() can no longer swallow these clicks.
     Missing helpers from other files are reported instead of failing silently. */
  function onActionClick(e) {
    const t = e.target.closest('[data-tab]');
    if (t) { st.tab = t.dataset.tab; st.page = 1; render(); return; }

    const b = e.target.closest('button[data-act]');
    if (!b || b.disabled) return;
    if (!b.closest('#list, #pager, #fclr, #detail')) return;     // ignore data-act buttons of the AI panel, experiments popup, etc.

    const a = b.dataset.act, c = find(b.dataset.id);
    const global = ['retry', 'prev', 'next', 'clear'];
    if (!c && !global.includes(a)) {
      console.warn('[campaigns] no campaign for id:', b.dataset.id, 'action:', a, 'rows:', C.length);
      A.toast('Campaign not found. Please refresh the page.');
      return;
    }

    try {
      if (a === 'view') openDetail(c.id);
      else if (a === 'exp') {
        if (A.exp && typeof A.exp.open === 'function') A.exp.open(c);
        else A.toast('Experiments module is not loaded (check /js/experiments.js)');
      }
      else if (a === 'edit') {
        if (typeof A.openForm === 'function') A.openForm('campaignEdit', c);
        else A.toast('Edit form is not available (check /component/modals.js)');
      }
      else if (a === 'pause') {
        if (typeof A.openForm === 'function') A.openForm('pause', { id: c.id, campaign: c.name });
        else run(c, 'pause', c.name + ' paused');          // fallback: pause directly
      }
      else if (a === 'publish' || a === 'resume') goLive(c, a);
      else if (a === 'complete') run(c, 'complete', c.name + ' completed');
      else if (a === 'retry') load();
      else if (a === 'prev') { st.page = Math.max(1, st.page - 1); render(); }
      else if (a === 'next') { st.page++; render(); }
      else if (a === 'clear') { st.tab = 'All'; st.q = ''; $('#q').value = ''; fclear(); render(); }
    } catch (err) {
      console.error('[campaigns] action "' + a + '" crashed:', err);
      A.toast('Action failed: ' + (err.message || err));
    }
  }
  document.addEventListener('click', onActionClick, true);   // capture phase
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) closeDetail(); });

  /* Experiments changed: refresh the KPIs, the list and the open popup */
  document.addEventListener('exp:changed', () => { render(); const d = $('#detail'); if (d) detail(d.dataset.cid); });

  const bind = (id, key, ev = 'change') => $(id).addEventListener(ev, (e) => { st[key] = e.target.value; st.page = 1; render(); });
  bind('#q', 'q', 'input'); Object.keys(FILT).forEach((k) => bind('#' + FILT[k][0], k)); bind('#so', 'so'); bind('#fst', 'tab');
  $('#vt').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; render(); } };

  /* Overlay forms: create, edit, pause */
  const payload = (d) => ({
    name: d.name, clientId: clientIds[d.client], platform: toEnum(PLATFORM, d.platform), objective: toEnum(OBJECTIVE, d.objective || 'Leads'),
    budget: +d.budget || 0, startDate: d.start || null, endDate: d.end || null, brief: d.brief || d.message || '',
  });
  document.addEventListener('form:saved', async ({ detail: { key, data, vals } }) => {
    try {
      if (key === 'campaign' || key === 'googleAd' || key === 'waCampaign') {
        if (key !== 'campaign') Object.assign(data, { platform: key === 'googleAd' ? 'Google Ads' : 'WhatsApp' });
        const p = payload(data);
        if (!p.clientId) { A.toast('Please select a valid client'); return; }
        await K.post('/campaigns', p);
        Object.assign(st, { tab: 'All', so: 'new', page: 1 }); $('#so').value = 'new';
        A.toast('Campaign created');
      } else if (key === 'campaignEdit') {
        if (!vals || vals.id == null) { A.toast('Campaign not found. Please refresh the page.'); return; }
        const p = payload(data);
        if (!p.clientId) p.clientId = (find(vals.id) || {}).clientId;
        await K.put('/campaigns/' + vals.id, p);
        A.toast('Campaign updated');
      } else if (key === 'pause') {
        if (!vals || vals.id == null) { A.toast('Campaign not found. Please refresh the page.'); return; }
        await K.post(`/campaigns/${vals.id}/pause`);
        A.toast('Campaign paused');
      } else return;
      await refresh(vals && vals.id);
    } catch (e) { console.error('[campaigns] form save failed:', e); A.toast(errMsg(e)); }
  });

  /* Narrow content area => cards view automatically */
  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  render();
  load();
})();