/* Leads page, fully backed by the Spring Boot API through /js/api.js (KunashApi). No sample data, no localStorage.
 *
 * Endpoints used (all under /api; port 8099 is handled by api.js)
 *   GET    /leads?page&size                     every lead (board, list, calendar, lost report, export are built from it)
 *   GET    /leads/{id}                          one lead + timeline + attachments + form answers
 *   POST   /leads        PUT /leads/{id}        add / edit      DELETE /leads/{id}
 *   PATCH  /leads/{id}/status                   { status, lostReason?, note? }
 *   PATCH  /leads/{id}/follow-up                { followUpDate, note }
 *   POST   /leads/{id}/notes                    { comment }
 *   POST   /leads/{id}/activities               { name, note }      (backend applies attempt limits, follow-up days, score)
 *   POST   /leads/{id}/attachments              { name, link }
 *   POST   /leads/import                        { leads: [...] }
 *   GET    /leads/config   PUT /leads/config    pipeline stages, activity rules, score points
 *   GET    /leads/auto-assign   PUT /leads/auto-assign   { enabled, memberIds }
 *   POST   /leads/auto-assign/assign-now        -> { assigned }
 *   POST   /whatsapp/send                       { leadId, phone, text }
 *   GET    /clients, GET /users                 client names, staff names (owners)
 *
 * Every field-name guess is in the ADAPTERS section. Change names there only.
 */
(function () {
  const A = window.AdDesk, K = window.KunashApi, $ = (s) => document.querySelector(s), $n = (s) => $(s) || document.createElement('div');
  if (!K) throw new Error('/js/api.js must be loaded before leads.js');
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const TODAY = K.todayISO(), PAGE = 10;
  const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
  const val = (n) => (n >= 100000 ? '₹' + +(n / 100000).toFixed(2) + 'L' : inr(n));
  const fd = (i) => (i ? new Date(i + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-');
  const AV = (n) => String(n || '?').split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const d10 = (v) => (v ? String(v).slice(0, 10) : '');
  const pretty = (c) => String(c || '').toLowerCase().replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase());
  const enumOf = (l) => String(l || '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_');
  const listOf = (d) => (Array.isArray(d) ? d : (d && (d.content || d.items || d.data)) || []);
  const nameOf = (v) => (v && typeof v === 'object' ? v.fullName || v.name || '' : v || '');
  const fail = (e) => K.showError(e);
  const OVL = 'fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 sm:p-6';
  const SYS = ['New', 'Won', 'Lost']; /* system stages: cannot be renamed, moved or deleted */
  const SRC = { 'Meta Lead Ad': 'megaphone', 'Google Ads': 'search', Website: 'globe', Manual: 'user-plus' };
  const whenOf = (v) => {
    if (!v) return ''; const d = new Date(v); if (isNaN(d)) return String(v);
    const mins = Math.round((Date.now() - d) / 60000), days = Math.floor(mins / 1440);
    if (mins < 1) return 'Just now';
    if (d.toDateString() === new Date().toDateString()) return 'Today, ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
    return days <= 1 ? 'Yesterday' : fd(d10(v));
  };

  /* ---------------------------------------------------------------- state */
  let L = [], CFG = { stages: [], pts: {}, rating: {}, acts: [] }, STATUS = [], CLIENTS = [], STAFF = [];
  let RR = { on: false, ids: new Set(), next: '' };
  const st = { chip: 'All', q: '', t: '', c: '', s: '', a: '', r: '', view: 'board', page: 1, narrow: false, loading: true, error: '' };

  /* ------------------------------------------------------------- ADAPTERS */
  const ensureSys = (names) => ['New', ...names.filter((n) => !SYS.includes(n)), 'Won', 'Lost'];
  const stageName = (s) => STATUS.find((x) => enumOf(x) === enumOf(s)) || pretty(s);
  const srcLabel = (s) => (/meta|facebook/i.test(s) ? 'Meta Lead Ad' : /google/i.test(s) ? 'Google Ads' : /web/i.test(s) ? 'Website' : /manual/i.test(s) ? 'Manual' : pretty(s));
  function normCfg(c) {
    c = c || {};
    const sts = (c.stages || []).map((s) => (typeof s === 'string' ? { name: s, points: 0 } : { name: s.name, points: +(s.points ?? s.score ?? 0) }));
    const names = ensureSys(sts.map((s) => s.name));
    const rating = {}; Object.entries(c.ratingPoints || c.rating || {}).forEach(([k, v]) => { rating[pretty(k)] = +v || 0; });
    return {
      stages: names, pts: Object.fromEntries(names.map((n) => [n, (sts.find((s) => s.name === n) || {}).points || 0])), rating,
      acts: (c.activities || c.acts || []).map((a) => { const t = String(a.atLimit ?? a.to ?? 'STAY'); return { name: a.name, max: +(a.maxAttempts ?? a.max ?? 0), to: /^stay/i.test(t) ? 'Stay' : /^lost$/i.test(t) ? 'Lost' : (names.find((n) => enumOf(n) === enumOf(t)) || 'Stay'), fu: +(a.followUpDays ?? a.fu ?? 0), pts: +(a.points ?? a.pts ?? 0) }; }),
    };
  }
  function normLead(r) {
    const ans = r.formAnswers || r.answers || [];
    return {
      id: r.id, name: r.name || r.fullName || '', phone: r.phone || '', email: r.email || '', city: r.city || '',
      client: r.clientName || nameOf(r.client), clientId: r.clientId ?? (r.client && r.client.id) ?? null, campaign: r.campaignName || nameOf(r.campaign) || '', campaignId: r.campaignId ?? null,
      source: srcLabel(r.source || ''), status: r.stageName || stageName(r.status || r.stage || 'New'), attempts: r.attempts || 0, rating: pretty(r.rating || r.interest || 'WARM'),
      owner: r.ownerName || nameOf(r.owner), ownerId: r.ownerId ?? (r.owner && r.owner.id) ?? null, value: +(r.value ?? r.potentialValue ?? 0),
      created: d10(r.createdAt || r.receivedAt), followup: d10(r.nextFollowUpDate || r.followUpDate), notes: r.notes || r.note || '', lost: r.lostReason || '',
      score: +(r.score ?? r.leadScore ?? 0), acts: r.activityCounts || r.attempts || {},
      answers: Array.isArray(ans) ? ans.map((a) => (Array.isArray(a) ? a : [a.question || a.label || a.key, a.answer || a.value])) : Object.entries(ans),
      attach: (r.attachments || []).map((a) => ({ name: a.name, link: a.link || a.url })),
      log: (r.timeline || r.history || r.log || []).map((x) => [x.by || x.actor || x.createdByName || 'System', x.text || x.message || x.description || '', whenOf(x.at || x.createdAt)]),
    };
  }

  /* -------------------------------------------------------------- loaders */
  let STAGES = []; /* backend stages: { id, name, kind } */
  async function loadCfg() {
    let c = {};
    try { c = await K.get('/leads/pipeline-config'); } catch (e) { fail(e); }
    STAGES = (c.stages || []).slice().sort((a, b) => a.sortOrder - b.sortOrder);
    CFG = { stages: STAGES.filter((x) => x.active).map((x) => x.name), pts: {}, rating: {}, acts: c.rules || [] };
    STATUS = CFG.stages.slice();
  }
  async function loadClients() {
    try { CLIENTS = listOf(await K.get('/clients', { page: 0, size: 1000 })).map((c) => ({ id: c.id, name: c.name || c.businessName })); } catch (e) { CLIENTS = []; }
  }
  async function loadStaff() {
    try { STAFF = listOf(await K.get('/users', { page: 0, size: 1000 })).map((u) => ({ id: u.id, name: u.fullName || u.name, role: u.role && u.role.code ? u.role.code : u.role })).filter((u) => !/^CLIENT/.test(u.role || '')); } catch (e) { STAFF = []; }
  }
  async function loadLeads() {
    const all = []; /* the server sends at most 100 per page */
    for (let page = 0; page < 50; page++) {
      const part = listOf(await K.get('/leads', { page, size: 100 }));
      all.push(...part);
      if (part.length < 100) break;
    }
    L = all.map(normLead);
    L.forEach((l) => { if (!STATUS.includes(l.status)) STATUS.push(l.status); });
    const names = [...new Set([...CLIENTS.map((c) => c.name), ...L.map((l) => l.client)].filter(Boolean))].sort();
    A.clients = names;
    const owners = [...new Set([...STAFF.map((u) => u.name), ...L.map((l) => l.owner)].filter(Boolean))].sort();
    A.owners = ['Unassigned', ...owners];
    $n('#fc').innerHTML = '<option value="">All clients</option>' + names.map((n) => `<option>${esc(n)}</option>`).join(''); $n('#fc').value = st.c;
    $n('#fa').innerHTML = '<option value="">All owners</option>' + A.owners.map((n) => `<option>${esc(n)}</option>`).join(''); $n('#fa').value = st.a;
  }
  /* Run a change on the server, reload the leads, then redraw (and re-open the lead if it is open) */
  async function run(fn, msg, id) {
    try { const r = await fn(); await loadLeads(); if (msg) A.toast(typeof msg === 'function' ? msg(r) : msg); refresh(id); } catch (e) { fail(e); }
  }
  const clientId = (n) => (CLIENTS.find((c) => c.name === n) || {}).id ?? null;
  const userId = (n) => (n && n !== 'Unassigned' ? (STAFF.find((u) => u.name === n) || {}).id ?? null : null);

  /* --------------------------------------------------------------- helpers */
  const find = (id) => L.find((l) => l.id === +id);
  const open = (l) => l.status !== 'Won' && l.status !== 'Lost';
  const due = (l) => open(l) && l.followup && l.followup <= TODAY;
  const nextOf = (l) => { const n = STATUS[STATUS.indexOf(l.status) + 1]; return n && n !== 'Lost' ? n : undefined; };
  const scoreOf = (l) => l.score;
  const waDigits = (l) => String(l.phone).replace(/\D/g, '');
  const RT = { Hot: 'dn', Warm: 'am', Cold: 'g' };
  const ratingChip = (r) => `<span class="chip whitespace-nowrap ${RT[r] === 'g' ? '' : RT[r] || ''}" ${RT[r] === 'g' ? 'style="background:var(--hover);color:var(--mute)"' : ''}>${esc(r)}</span>`;
  const stChip = (s) => `<span class="chip whitespace-nowrap" ${s === 'New' ? 'style="background:var(--soft);color:var(--or)"' : s === 'Contacted' ? 'style="background:var(--ambbg);color:var(--amb)"' : s === 'Lost' ? 'style="background:var(--redbg);color:var(--red)"' : ''}>${esc(s)}</span>`;
  const scoreChip = (l) => { const n = scoreOf(l); return `<span class="chip whitespace-nowrap ${n >= 60 ? 'dn' : n >= 30 ? 'am' : ''}" ${n < 30 ? 'style="background:var(--hover);color:var(--mute)"' : ''} title="Lead score">${ic('flame', 'h-3 w-3')}${n}</span>`; };
  const fuChip = (l) => (l.followup && open(l) ? `<span class="chip whitespace-nowrap ${l.followup < TODAY ? 'dn' : l.followup === TODAY ? 'am' : ''}" ${l.followup > TODAY ? 'style="background:var(--hover);color:var(--mute)"' : ''}>${ic('calendar', 'h-3 w-3')}${l.followup === TODAY ? 'Today' : fd(l.followup)}</span>` : '');
  const ownerHtml = (l) => (l.owner ? `<span class="av" title="${esc(l.owner)}">${esc(AV(l.owner))}</span><span class="min-w-0 truncate text-xs text-mute">${esc(l.owner)}</span>` : '<span class="chip" style="background:var(--hover);color:var(--mute)">Unassigned</span>');
  const ib = (act, id, icon, label) => `<button class="ibtn" data-act="${act}" data-id="${id}" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const lk = (href, icon, label) => `<a href="${esc(href)}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} class="ibtn" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</a>`;

  const CHL = { All: 'All leads', 'Follow-up due': 'Follow-up due', Unassigned: 'Unassigned', Hot: 'Hot leads', 'Top scored': 'Top scored' };
  const CH = { All: () => true, 'Follow-up due': due, Unassigned: (l) => !l.owner && open(l), Hot: (l) => l.rating === 'Hot' && open(l), 'Top scored': (l) => open(l) && scoreOf(l) >= 60 };
  const base = (skip) => { const q = st.q.trim().toLowerCase(); return L.filter((l) => (!q || [l.name, l.phone, l.email, l.client, l.city || '', (l.answers || []).map((a) => a[1]).join(' ')].some((x) => String(x || '').toLowerCase().includes(q))) && (skip === 't' || !st.t || l.status === st.t) && (!st.r || l.rating === st.r) && (!st.c || l.client === st.c) && (!st.s || l.source === st.s) && (!st.a || (st.a === 'Unassigned' ? !l.owner : l.owner === st.a))); };
  const filtered = () => base().filter(CH[st.chip] || CH.All).sort((a, b) => (st.chip === 'Top scored' ? scoreOf(b) - scoreOf(a) : 0) || String(b.created).localeCompare(String(a.created)) || b.id - a.id);

  function summary() {
    const won = L.filter((l) => l.status === 'Won').length;
    const K6 = [['users', 'Total leads', L.length], ['sparkles', 'New', L.filter((l) => l.status === 'New').length], ['badge-check', 'Qualified', L.filter((l) => l.status === 'Qualified').length], ['trophy', 'Won', won], ['percent', 'Conversion', Math.round((won / (L.length || 1)) * 100) + '%']];
    $('#kpis').innerHTML = K6.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
    const b = base();
    $n('#fsh').innerHTML = Object.keys(CH).map((k) => `<option value="${esc(k)}" ${st.chip === k ? 'selected' : ''}>${CHL[k] || esc(k)} (${b.filter(CH[k]).length})</option>`).join('');
    const bs = base('t').filter(CH[st.chip] || CH.All);
    $n('#fst').innerHTML = [['', 'All stages', bs.length], ...STATUS.map((x) => [x, x, bs.filter((l) => l.status === x).length])].map(([v, lb, n]) => `<option value="${esc(v)}" ${st.t === v ? 'selected' : ''}>${esc(lb)} (${n})</option>`).join('');
    $n('#fclr').classList.toggle('hidden', !(st.q || st.chip !== 'All' || st.t || st.c || st.s || st.a || st.r));
  }

  /* Only the Owner may create clients, so only the Owner sees this button */
  const convBtn = (l, label, extra = '') => (K.can('OWNER') && l.status !== 'Lost' ? `<button class="btn-o ${extra}" data-act="convert" data-id="${l.id}" title="Convert to client">${ic('user-check', 'h-3.5 w-3.5')}${label}</button>` : '');
  const converting = new Set();
  async function convert(l) {
    if (converting.has(l.id) || !window.confirm(`Convert "${l.name}" into a client? It will move from Leads to Clients.`)) return;
    converting.add(l.id);
    try {
      await K.post(`/leads/${l.id}/convert`);
      closeDetail();
      await loadClients(); await loadLeads(); render();
      A.toast(`${l.name} is now a client`);
    } catch (e) { fail(e); } finally { converting.delete(l.id); }
  }

  const card = (l) => `<div draggable="true" data-id="${l.id}" class="min-w-0 cursor-grab rounded-lg border border-line bg-card p-2.5 shadow-sm active:cursor-grabbing">
    <div class="flex items-center justify-between gap-2">${ratingChip(l.rating)}<span class="flex min-w-0 items-center gap-1 text-[11px] text-mute" title="${esc(l.source)}">${ic(SRC[l.source] || 'user-plus', 'h-3 w-3 shrink-0')}<span class="truncate">${esc(l.source)}</span></span></div>
    <button data-act="view" data-id="${l.id}" class="mt-2 block w-full text-left"><b class="block truncate text-[13px]">${esc(l.name)}</b><span class="block truncate text-xs text-mute">${esc(l.client)}${l.city ? ' · ' + esc(l.city) : ''}</span></button>
    <div class="mt-2 flex min-w-0 items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-1.5">${ownerHtml(l)}</div>${fuChip(l)}</div>
    <div class="mt-2.5 flex items-center gap-1.5"><span class="min-w-0 flex-1 truncate text-xs font-semibold">${val(l.value)}<span class="ml-1 font-normal text-mute" title="Lead score">· ${scoreOf(l)} pts</span></span>${lk('tel:' + String(l.phone).replace(/\s/g, ''), 'phone', 'Call')}${lk('https://wa.me/' + waDigits(l), 'message-circle', 'WhatsApp')}${nextOf(l) ? ib('next', l.id, 'arrow-right', 'Move to ' + nextOf(l)) : ''}</div>${convBtn(l, 'Convert to Client', 'mt-2 w-full justify-center')}</div>`;

  function render() {
    summary();
    const rows = filtered(), board = st.narrow || st.view === 'board';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (board ? 'board' : 'list'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });
    $('#pager').classList.toggle('hidden', board);
    if (st.loading) { $('#list').innerHTML = '<div class="grid place-items-center px-4 py-12 text-center text-xs text-mute">Loading leads…</div>'; $('#pager').classList.add('hidden'); }
    else if (st.error) { $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('triangle-alert')}</div><b>Could not load leads</b><span class="text-xs text-mute">${esc(st.error)}</span><button class="btn-o" data-act="retry">Try again</button></div>`; $('#pager').classList.add('hidden'); }
    else if (!rows.length) {
      $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('search-x')}</div><b>No leads found</b><span class="text-xs text-mute">Change the filters or add a new lead.</span><button class="btn-o" data-act="clear">Clear filters</button></div>`;
      $('#pager').classList.add('hidden');
    } else if (board) {
      $('#list').innerHTML = `<div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,210px),1fr))] gap-3 p-3">${STATUS.filter((s) => !st.t || s === st.t).map((s) => { const col = rows.filter((l) => l.status === s), sum = col.reduce((t, l) => t + l.value, 0); return `
        <div data-col="${esc(s)}" class="min-w-0 rounded-xl bg-bg p-2"><div class="mb-2 flex items-center gap-2 px-1"><b class="truncate text-xs">${esc(s)}</b><span class="rounded-full bg-card px-1.5 text-[11px] text-mute">${col.length}</span><span class="ml-auto truncate text-[11px] text-mute">${val(sum)}</span></div>
          <div class="min-h-[60px] space-y-2">${col.map(card).join('') || '<div class="rounded-lg border border-dashed border-line p-3 text-center text-xs text-mute">No leads</div>'}</div></div>`; }).join('')}</div>`;
    } else {
      const pages = Math.max(1, Math.ceil(rows.length / PAGE)); st.page = Math.min(st.page, pages);
      const sl = rows.slice((st.page - 1) * PAGE, st.page * PAGE), from = (st.page - 1) * PAGE + 1;
      $('#list').innerHTML = `<div class="overflow-x-auto"><table class="w-full min-w-[960px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">Lead</th><th class="px-2 font-medium">Contact</th><th class="px-2 font-medium">Source</th><th class="px-2 font-medium">Interest</th><th class="px-2 font-medium">Score</th><th class="px-2 font-medium">Owner</th><th class="px-2 font-medium">Follow-up</th><th class="px-2 font-medium">Status</th><th class="py-2 pl-2 pr-3 text-right font-medium">Actions</th></tr></thead><tbody>${sl.map((l) => `
        <tr class="border-t border-line hover:bg-hov/50"><td class="max-w-[220px] py-2 pl-3 pr-2"><b class="block truncate">${esc(l.name)}</b><span class="block truncate text-xs text-mute">${esc(l.client)} · ${val(l.value)}</span></td>
          <td class="max-w-[180px] px-2"><span class="block truncate">${esc(l.phone)}</span><span class="block truncate text-xs text-mute">${esc([l.email, l.city].filter(Boolean).join(' · '))}</span></td>
          <td class="whitespace-nowrap px-2 text-xs">${esc(l.source)}</td><td class="px-2">${ratingChip(l.rating)}</td><td class="px-2">${scoreChip(l)}</td>
          <td class="max-w-[150px] px-2"><div class="flex min-w-0 items-center gap-1.5">${ownerHtml(l)}</div></td><td class="px-2">${fuChip(l) || '<span class="text-xs text-mute">-</span>'}</td><td class="px-2">${stChip(l.status)}${l.status === 'Lost' && l.lost ? `<div class="truncate text-[11px] text-mute">${esc(l.lost)}</div>` : ''}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${convBtn(l, 'Convert')}${ib('view', l.id, 'eye', 'View')}${lk('tel:' + String(l.phone).replace(/\s/g, ''), 'phone', 'Call')}${nextOf(l) ? ib('next', l.id, 'arrow-right', 'Move to ' + nextOf(l)) : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
      $('#pager').innerHTML = `<span>Showing ${from}–${Math.min(st.page * PAGE, rows.length)} of ${rows.length} leads</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${pages}</span><button class="ibtn disabled:opacity-40" data-act="next-page" aria-label="Next page" ${st.page >= pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    }
    A.icons();
  }

  /* Activity box inside the lead details: pick an outcome, add a note, log the attempt (rules run on the server) */
  const TYPES = { CALL: 'Call', WHATSAPP: 'WhatsApp', EMAIL: 'Email', MEETING: 'Meeting' };
  const OUTCOMES = { CONNECTED: 'Connected', NO_ANSWER: 'No answer', NOT_REACHABLE: 'Not reachable', INTERESTED: 'Interested', NOT_INTERESTED: 'Not interested', CALL_BACK_LATER: 'Call back later' };
  const opts = (o) => Object.entries(o).map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  const actBlock = (l) => {
    if (!open(l)) return '';
    const rules = CFG.acts.map((a) => `${esc(a.activityTypeLabel)}: ${a.maxAttempts} attempts`).join(' · ');
    return `<div class="rounded-xl border border-line p-3"><h3 class="mb-2 text-xs font-semibold text-mute">Log activity</h3>
      <div class="flex gap-2"><select id="actsel" class="sel flex-1" aria-label="Activity">${opts(TYPES)}</select><select id="actout" class="sel flex-1" aria-label="Result">${opts(OUTCOMES)}</select></div>
      <div class="mt-2 flex gap-2"><input id="actnote" placeholder="Note (optional)" class="h-8 min-w-0 flex-1 rounded-lg border border-line bg-card px-2.5 text-xs outline-none"><button class="btn-p" data-act="actlog" data-id="${l.id}">Log attempt</button></div>
      <p class="mt-2 text-[11px] text-mute">Unanswered in a row: ${l.attempts}${rules ? ' · ' + rules : ''}</p></div>`;
  };
  const attBlock = (l) => `<div><div class="mb-1 flex items-center justify-between"><h3 class="text-xs font-semibold text-mute">Attachments</h3><button class="btn-o" data-act="attach" data-id="${l.id}">${ic('paperclip', 'h-3.5 w-3.5')}Add link</button></div>${(l.attach || []).length ? l.attach.map((a) => `<a class="block truncate py-0.5 text-[13px] text-brand hover:underline" target="_blank" rel="noopener" href="${esc(a.link)}">${esc(a.name)}</a>`).join('') : '<p class="text-[13px] text-mute">No attachments.</p>'}</div>`;

  /* ---------------------------------------------------------- Auto-assign */
  const rrTeam = () => STAFF;
  const rrActive = () => STAFF.filter((u) => RR.ids.has(u.id)).map((u) => u.name);
  const rrPeek = () => RR.next || rrActive()[0] || '';
  const rrSave = async (patch) => { const n = { on: RR.on, ids: RR.ids, ...patch }; await K.put('/leads/auto-assign', { enabled: n.on, memberIds: [...n.ids] }); await loadRR(); };
  const rrBtn = () => {
    const b = document.querySelector('[data-act="rr"]'); if (!b) return;
    const t = b.querySelector('b'), s = b.querySelector('small');
    if (t) t.textContent = 'Auto-assign: ' + (RR.on ? 'On' : 'Off');
    if (s) s.textContent = RR.on ? 'Next lead goes to ' + (rrPeek() || 'nobody (select team)') + '. Click to manage' : 'Click to set up and turn on';
    b.classList.toggle('border-brand', RR.on); b.classList.toggle('bg-soft', RR.on);
  };
  function closeRR() { const d = $('#rrp'); if (d) d.remove(); if (!$('#detail')) document.body.classList.remove('overflow-hidden'); }
  function drawRR() {
    let el = $('#rrp');
    if (!el) {
      el = document.createElement('div'); el.id = 'rrp'; el.className = OVL;
      el.addEventListener('click', onRRClick); el.addEventListener('change', onRRChange);
      document.body.append(el); document.body.classList.add('overflow-hidden');
    }
    const team = rrTeam(), act = rrActive(), un = L.filter((l) => open(l) && !l.owner).length, next = rrPeek();
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Auto-assign" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[90dvh]">
      <div class="flex shrink-0 items-center gap-2.5 border-b border-line p-4"><div class="min-w-0 flex-1"><h2 class="text-base font-semibold">Auto-assign leads</h2><span class="block text-xs text-mute">Share new leads equally between your team</span></div><button data-close aria-label="Close" class="ibtn">${ic('x')}</button></div>
      <div class="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <div class="flex items-center gap-3 rounded-xl border ${RR.on ? 'border-brand bg-soft' : 'border-line'} p-3">
          <div class="min-w-0 flex-1"><b class="block text-[13px]">Auto-assign is ${RR.on ? 'ON' : 'OFF'}</b><span class="block text-xs text-mute">${RR.on ? 'New leads without an owner are given to the team in turn.' : 'New leads stay Unassigned until someone picks them.'}</span></div>
          <button type="button" role="switch" aria-checked="${RR.on}" data-rr="toggle" class="relative h-6 w-11 shrink-0 rounded-full ${RR.on ? 'bg-brand' : 'bg-hov'}" aria-label="Turn auto-assign ${RR.on ? 'off' : 'on'}"><span class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${RR.on ? 'left-[22px]' : 'left-0.5'}"></span></button>
        </div>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">1. Who gets leads? (tick the team members)</h3>
          <div class="divide-y divide-line rounded-lg border border-line">${team.length ? team.map((u) => `<label class="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-[13px]"><input type="checkbox" data-rrm="${u.id}" ${RR.ids.has(u.id) ? 'checked' : ''} class="h-4 w-4 accent-[var(--or)]"><span class="av">${esc(AV(u.name))}</span><span class="min-w-0 flex-1 truncate font-medium">${esc(u.name)}</span><span class="shrink-0 text-xs text-mute">${L.filter((l) => open(l) && l.owner === u.name).length} open leads</span></label>`).join('') : '<p class="p-3 text-[13px] text-mute">No team members found.</p>'}</div></section>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">2. What happens next</h3>
          <p class="rounded-lg bg-bg p-3 text-[13px]">${act.length ? `With ${act.length} member${act.length > 1 ? 's' : ''} selected, the <b>next new lead goes to ${esc(next)}</b>, then the rest in a circle.` : 'Select at least one team member.'}</p></section>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">3. Leads already without an owner</h3>
          <div class="flex flex-wrap items-center gap-2 rounded-lg border border-line p-3"><span class="min-w-0 flex-1 text-[13px]"><b>${un}</b> open lead${un === 1 ? '' : 's'} unassigned</span><button type="button" class="btn-p ${un && act.length ? '' : 'opacity-40'}" data-rr="now" ${un && act.length ? '' : 'disabled'}>${ic('shuffle', 'h-3.5 w-3.5')}Assign them now</button></div></section>
      </div>
      <div class="flex shrink-0 justify-end border-t border-line p-3"><button type="button" class="btn-o" data-close>Done</button></div></div>`;
    A.icons();
  }
  async function onRRClick(e) {
    if (e.target.id === 'rrp' || e.target.closest('[data-close]')) { closeRR(); return; }
    const b = e.target.closest('[data-rr]'); if (!b) return;
    try {
      if (b.dataset.rr === 'toggle') {
        if (!RR.on && !rrActive().length) { A.toast('Tick at least one team member first'); return; }
        await rrSave({ on: !RR.on }); rrBtn(); drawRR(); A.toast(RR.on ? 'Auto-assign is ON' : 'Auto-assign is OFF');
      } else if (b.dataset.rr === 'now') {
        const r = await K.post('/leads/auto-assign/assign-now', {});
        await loadLeads(); await loadRR(); rrBtn(); render(); drawRR();
        const n = r && (r.assigned ?? r.count); A.toast(n != null ? n + ' lead' + (n === 1 ? '' : 's') + ' assigned' : 'Leads assigned');
      }
    } catch (err) { fail(err); }
  }
  async function onRRChange(e) {
    const c = e.target.closest('[data-rrm]'); if (!c) return;
    const ids = new Set(RR.ids), id = isNaN(+c.dataset.rrm) ? c.dataset.rrm : +c.dataset.rrm;
    if (c.checked) ids.add(id); else ids.delete(id);
    try {
      const turnOff = RR.on && !ids.size;
      await rrSave({ ids, on: turnOff ? false : RR.on });
      if (turnOff) A.toast('No one selected: auto-assign turned OFF');
      rrBtn(); drawRR();
    } catch (err) { fail(err); drawRR(); }
  }

  /* ------------------------------------------------------------- Calendar */
  let calM = null, calSel = null;
  function closeCal() { const d = $('#lcal'); if (d) d.remove(); if (!$('#detail')) document.body.classList.remove('overflow-hidden'); }
  function calendar() { calM = TODAY.slice(0, 7); calSel = TODAY; drawCal(); }
  function drawCal() {
    let el = $('#lcal');
    if (!el) {
      el = document.createElement('div'); el.id = 'lcal'; el.className = OVL;
      el.addEventListener('click', onCalClick); document.body.append(el); document.body.classList.add('overflow-hidden');
    }
    const [Y, M] = calM.split('-').map(Number), pad = (n) => String(n).padStart(2, '0');
    const lead = L.filter((l) => open(l) && l.followup), by = {};
    lead.forEach((l) => { (by[l.followup] = by[l.followup] || []).push(l); });
    const overdue = lead.filter((l) => l.followup < TODAY);
    const lead0 = new Date(Y, M - 1, 1).getDay(), days = new Date(Y, M, 0).getDate();
    const label = new Date(Y, M - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    const cells = []; for (let i = 0; i < lead0; i++) cells.push(null); for (let d = 1; d <= days; d++) cells.push(`${calM}-${pad(d)}`);
    const cell = (iso) => {
      if (!iso) return '<div class="min-h-[56px] bg-bg/40 sm:min-h-[84px]"></div>';
      const ls = by[iso] || [], isT = iso === TODAY, isS = iso === calSel, past = iso < TODAY;
      return `<button type="button" data-cd="${iso}" class="flex min-h-[56px] min-w-0 flex-col items-stretch gap-0.5 p-1 text-left sm:min-h-[84px] sm:p-1.5 ${isS ? 'bg-soft ring-2 ring-inset ring-[var(--or)]' : 'bg-card hover:bg-hov'}">
        <span class="flex items-center justify-between"><span class="grid h-5 min-w-[20px] place-items-center rounded-full px-1 text-[11px] font-semibold ${isT ? 'bg-brand text-white' : ''}">${+iso.slice(8)}</span>${ls.length ? `<span class="rounded-full px-1.5 text-[10px] font-bold ${past ? 'bg-[var(--redbg)] text-[var(--red)]' : 'bg-soft text-brand'}">${ls.length}</span>` : ''}</span>
        ${ls.slice(0, 2).map((l) => `<span class="hidden truncate rounded px-1 text-[10px] sm:block ${past ? 'bg-[var(--redbg)] text-[var(--red)]' : 'bg-soft text-brand'}">${esc(l.name.split(' ')[0])}</span>`).join('')}
        ${ls.length > 2 ? `<span class="hidden text-[10px] text-mute sm:block">+${ls.length - 2} more</span>` : ''}</button>`;
    };
    const shown = calSel === 'overdue' ? overdue : (by[calSel] || []);
    const title = calSel === 'overdue' ? 'Overdue follow-ups' : calSel === TODAY ? 'Today' : new Date(calSel + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Follow-up calendar" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[92dvh]">
      <div class="flex shrink-0 flex-wrap items-center gap-2 border-b border-line p-3 sm:p-4"><h2 class="mr-auto text-base font-semibold">Follow-up calendar</h2>
        <button type="button" class="ibtn" data-cm="prev" aria-label="Previous month">${ic('chevron-left', 'h-3.5 w-3.5')}</button><b class="min-w-[130px] text-center text-[13px]">${label}</b><button type="button" class="ibtn" data-cm="next" aria-label="Next month">${ic('chevron-right', 'h-3.5 w-3.5')}</button>
        <button type="button" class="btn-o" data-cm="today">Today</button><button data-close aria-label="Close" class="ibtn">${ic('x')}</button></div>
      <div class="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
        ${overdue.length ? `<button type="button" data-cd="overdue" class="flex w-full items-center gap-2 rounded-lg bg-[var(--redbg)] px-3 py-2 text-left text-[13px] font-semibold text-[var(--red)]">${ic('alert-circle', 'h-4 w-4')}${overdue.length} overdue follow-up${overdue.length > 1 ? 's' : ''}<span class="ml-auto text-xs font-medium underline">View</span></button>` : ''}
        <div class="overflow-hidden rounded-xl border border-line"><div class="grid grid-cols-7 bg-bg text-center text-[11px] font-semibold text-mute">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<div class="py-1.5">${d}</div>`).join('')}</div>
          <div class="grid grid-cols-7 gap-px bg-[var(--line,#e5e7eb)]">${cells.map(cell).join('')}</div></div>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">${title} · ${shown.length} follow-up${shown.length === 1 ? '' : 's'}</h3>
          ${shown.length ? `<div class="divide-y divide-line rounded-lg border border-line">${shown.map((l) => `<button class="flex w-full min-w-0 items-center gap-2 px-3 py-2 text-left text-[13px] hover:bg-hov" data-cal="${l.id}"><span class="min-w-0 flex-1"><b class="block truncate">${esc(l.name)}</b><span class="block truncate text-xs text-mute">${esc(l.client)}${l.owner ? ' · ' + esc(l.owner) : ' · Unassigned'}${calSel === 'overdue' ? ' · due ' + fd(l.followup) : ''}</span></span>${stChip(l.status)}${ratingChip(l.rating)}</button>`).join('')}</div>` : '<p class="rounded-lg border border-dashed border-line p-4 text-center text-[13px] text-mute">No follow-ups on this day. Click another date.</p>'}</section>
      </div></div>`;
    A.icons();
  }
  function onCalClick(e) {
    if (e.target.id === 'lcal' || e.target.closest('[data-close]')) { closeCal(); return; }
    const m = e.target.closest('[data-cm]');
    if (m) {
      const [Y, M] = calM.split('-').map(Number), k = m.dataset.cm;
      if (k === 'today') { calM = TODAY.slice(0, 7); calSel = TODAY; }
      else { const d = new Date(Y, M - 1 + (k === 'next' ? 1 : -1), 1); calM = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
      drawCal(); return;
    }
    const d = e.target.closest('[data-cd]'); if (d) { calSel = d.dataset.cd; drawCal(); return; }
    const c = e.target.closest('[data-cal]'); if (c) { closeCal(); detail(+c.dataset.cal); }
  }

  /* ---------------------------------------------------------- Lost report */
  function closeLost() { const d = $('#lrep'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  function lostReport() {
    closeLost(); const lost = L.filter((l) => l.status === 'Lost'), val$ = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
    const group = (key) => { const m = {}; lost.forEach((l) => { const k = key(l) || 'No reason'; (m[k] = m[k] || { n: 0, v: 0 }); m[k].n++; m[k].v += l.value; }); return Object.entries(m).sort((a, b) => b[1].n - a[1].n); };
    const bars = (rows) => rows.map(([k, g]) => `<div class="py-1.5 text-[13px]"><div class="flex justify-between gap-2"><span class="min-w-0 truncate">${esc(k)}</span><span class="shrink-0 text-mute">${g.n} · ${val$(g.v)}</span></div><div class="mt-1 h-1.5 overflow-hidden rounded-full bg-hov"><div class="h-full rounded-full bg-brand" style="width:${Math.round((g.n / lost.length) * 100)}%"></div></div></div>`).join('');
    const el = document.createElement('div'); el.id = 'lrep'; el.className = OVL;
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Lost lead report" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[90dvh]"><div class="flex shrink-0 items-center gap-2.5 border-b border-line p-4"><div class="min-w-0 flex-1"><h2 class="text-base font-semibold">Lost lead report</h2><span class="block text-xs text-mute">${lost.length} lost leads · ${val$(lost.reduce((t, l) => t + l.value, 0))} value lost</span></div><button data-close aria-label="Close" class="ibtn">${ic('x')}</button></div>
      <div class="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">${lost.length ? `<section><h3 class="text-xs font-semibold text-mute">By reason</h3>${bars(group((l) => (l.lost || '').startsWith('Auto:') ? 'Auto: attempt limit reached' : l.lost))}</section><section><h3 class="text-xs font-semibold text-mute">By owner</h3>${bars(group((l) => l.owner || 'Unassigned'))}</section><section><h3 class="text-xs font-semibold text-mute">By client</h3>${bars(group((l) => l.client))}</section>` : '<p class="py-8 text-center text-[13px] text-mute">No lost leads yet.</p>'}</div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeLost(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }

  /* -------------------------------------------------------- Lead details */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  async function detail(id) {
    let l = find(id); if (!l) return;
    try { const d = await K.get('/leads/' + id);
      const f = normLead(d.lead);
      f.log = (d.activities || []).map((x) => [x.createdByName || 'System', [x.type === 'SYSTEM' ? '' : x.typeLabel, x.outcomeLabel, x.note].filter(Boolean).join(': '), whenOf(x.createdAt)]); L = L.map((x) => (x.id === f.id ? f : x)); l = f; } catch (e) { fail(e); }
    paintDetail(l);
  }
  function paintDetail(l) {
    closeDetail();
    const row = (k, v) => `<div class="grid grid-cols-[96px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${k}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const warn = due(l) ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--ambbg)] p-3 text-[13px] font-semibold text-[var(--amb)]">${ic('calendar-clock')}Follow-up ${l.followup < TODAY ? 'overdue since ' + fd(l.followup) : 'due today'}</div>` : l.status === 'Lost' ? `<div class="rounded-lg bg-[var(--redbg)] p-3 text-[13px] font-semibold text-[var(--red)]">Lost: ${esc(l.lost || 'No reason recorded')}</div>` : l.status === 'Won' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--grnbg)] p-3 text-[13px] font-semibold text-[var(--grn)]">${ic('trophy')}Won, ${inr(l.value)}</div>` : '';
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Lead details" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${esc(l.name)}</h2><span class="block truncate text-xs text-mute">${esc(l.client)}</span></div>${ratingChip(l.rating)}<button data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        <div class="flex flex-wrap gap-1 rounded-lg bg-bg p-1">${STATUS.map((s) => `<button data-act="status" data-id="${l.id}" data-s="${esc(s)}" class="min-w-[76px] flex-1 truncate rounded-md px-1.5 py-1.5 text-xs font-medium ${l.status === s ? 'bg-card text-ink shadow-sm' : 'text-mute hover:text-ink'}">${esc(s)}</button>`).join('')}</div>
        ${warn}
        <div class="flex flex-wrap gap-2"><a class="btn-o" href="tel:${esc(String(l.phone).replace(/\s/g, ''))}">${ic('phone', 'h-3.5 w-3.5')}Call</a><a class="btn-o" target="_blank" rel="noopener" href="https://wa.me/${waDigits(l)}">${ic('message-circle', 'h-3.5 w-3.5')}WhatsApp</a>${l.email ? `<a class="btn-o" href="mailto:${esc(l.email)}">${ic('mail', 'h-3.5 w-3.5')}Email</a>` : ''}</div>
        <div class="divide-y divide-line">${row('Phone', esc(l.phone))}${row('Email', `<span class="break-all">${esc(l.email || '-')}</span>`)}${l.city ? row('City', esc(l.city)) : ''}${row('Campaign', esc(l.campaign || 'None'))}${row('Source', esc(l.source))}${row('Owner', esc(l.owner || 'Unassigned'))}${row('Follow-up', l.followup && open(l) ? fd(l.followup) : 'Not scheduled')}${row('Lead score', scoreChip(l))}${row('Potential value', inr(l.value))}${row('Received', fd(l.created))}</div>
        ${(l.answers || []).length ? `<div><h3 class="mb-1 text-xs font-semibold text-mute">Form answers</h3><div class="divide-y divide-line rounded-lg border border-line px-3">${l.answers.map(([k, v]) => `<div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${esc(k)}</span><span class="break-words font-medium">${esc(v)}</span></div>`).join('')}</div></div>` : ''}
        ${l.notes ? `<div><h3 class="mb-1 text-xs font-semibold text-mute">Notes</h3><p class="break-words text-[13px]">${esc(l.notes)}</p></div>` : ''}
        ${actBlock(l)}
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Timeline</h3><div class="space-y-2.5">${l.log.length ? l.log.map(([who, text, when]) => `<div class="flex gap-2.5 text-[13px]"><span class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"></span><div class="min-w-0"><div class="break-words">${esc(text)}</div><div class="text-xs text-mute">${esc(who)}, ${esc(when)}</div></div></div>`).join('') : '<p class="text-[13px] text-mute">No activity yet.</p>'}</div></div>
      </div>
      <div class="ov-ft start">${convBtn(l, 'Convert to Client')}<button class="btn-p" data-act="edit" data-id="${l.id}">${ic('pencil', 'h-3.5 w-3.5')}Edit</button><button class="btn-o" data-act="leadpro" data-id="${l.id}">${ic('file-text', 'h-3.5 w-3.5')}Proforma</button><button class="btn-o" data-act="leadinv" data-id="${l.id}">${ic('receipt', 'h-3.5 w-3.5')}Invoice</button><button class="btn-o" data-act="followup" data-id="${l.id}">${ic('calendar-plus', 'h-3.5 w-3.5')}Follow-up</button><button class="btn-o" data-act="note" data-id="${l.id}">${ic('message-square-plus', 'h-3.5 w-3.5')}Add note</button></div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }
  const refresh = (id) => { render(); if ($('#detail')) { if (id && find(id)) detail(id); else closeDetail(); } };

  /* Moving a lead. Lost always asks for a reason (form), then the server saves it. */
  function setStage(l, name, lostReason) {
    const x = STAGES.find((v) => v.name === name);
    if (!x) return Promise.reject(new Error(`Stage "${name}" was not found`));
    return K.patch(`/leads/${l.id}/status`, { stageId: x.id, lostReason: lostReason || null });
  }
  function move(l, s) {
    if (!l || l.status === s) return;
    if (s === 'Lost') { A.openForm('leadLost', { id: l.id, label: l.name }); return; }
    run(() => setStage(l, s), `${l.name}: ${s}`, l.id);
  }

  /* ----------------------------------------------- Pipeline settings overlay */
  let draft = null;
  const fld = 'h-8 min-w-0 rounded-lg border border-line bg-card px-2 text-xs text-ink outline-none disabled:opacity-60';
  function closeCfg() { const d = $('#cfg'); if (d) d.remove(); if (!$('#detail')) document.body.classList.remove('overflow-hidden'); draft = null; }
  const toDraft = (cfg) => ({ stages: cfg.stages.map((n) => ({ name: n, orig: n, pts: cfg.pts[n] || 0 })), acts: cfg.acts.map((a) => ({ ...a, isNew: false })) });
  function openCfg() { closeDetail(); closeCfg(); draft = toDraft(CFG); drawCfg(); }
  function syncDraft() {
    const el = $('#cfg'); if (!el || !draft) return;
    const num = (i, min) => Math.max(min, parseInt(i.value, 10) || 0);
    el.querySelectorAll('[data-at]').forEach((i) => { draft.acts[+i.dataset.at].to = i.value; });
    el.querySelectorAll('[data-an]').forEach((i) => { const a = draft.acts[+i.dataset.an]; if (a.isNew) a.name = i.value; });
    el.querySelectorAll('[data-am]').forEach((i) => { draft.acts[+i.dataset.am].max = num(i, 0); });
    el.querySelectorAll('[data-af]').forEach((i) => { draft.acts[+i.dataset.af].fu = num(i, 0); });
    el.querySelectorAll('[data-ap]').forEach((i) => { draft.acts[+i.dataset.ap].pts = parseInt(i.value, 10) || 0; });
    el.querySelectorAll('[data-sp]').forEach((i) => { draft.stages[+i.dataset.sp].pts = parseInt(i.value, 10) || 0; });
    el.querySelectorAll('[data-sn]').forEach((i) => {
      const s = draft.stages[+i.dataset.sn]; if (SYS.includes(s.orig)) return;
      if (s.name !== i.value) draft.acts.forEach((a) => { if (a.to === s.name) a.to = i.value; });
      s.name = i.value;
    });
  }
  function drawCfg() {
    let el = $('#cfg');
    if (!el) {
      el = document.createElement('div'); el.id = 'cfg'; el.className = OVL;
      el.addEventListener('click', onCfgClick); document.body.append(el); document.body.classList.add('overflow-hidden');
    }
    const S = draft.stages, targets = S.map((s) => s.name).filter((n) => n && n !== 'Won' && n !== 'Lost');
    const stageRow = (s, i) => {
      const sys = SYS.includes(s.orig);
      return `<div class="flex items-center gap-2"><input data-sn="${i}" value="${esc(s.name)}" placeholder="Stage name" aria-label="Stage name" ${sys ? 'disabled' : ''} class="${fld} flex-1">
        <label class="flex shrink-0 items-center gap-1 text-[11px] text-mute">Points<input data-sp="${i}" type="number" value="${s.pts}" class="${fld} w-16"></label>
        ${sys ? '<span class="w-[88px] shrink-0 text-right text-[11px] text-mute">System stage</span>' : `<div class="flex w-[88px] shrink-0 justify-end gap-1">
          <button type="button" class="ibtn disabled:opacity-30" data-cfg="up" data-i="${i}" aria-label="Move up" ${i <= 1 ? 'disabled' : ''}>${ic('chevron-up', 'h-3.5 w-3.5')}</button>
          <button type="button" class="ibtn disabled:opacity-30" data-cfg="down" data-i="${i}" aria-label="Move down" ${i >= S.length - 3 ? 'disabled' : ''}>${ic('chevron-down', 'h-3.5 w-3.5')}</button>
          <button type="button" class="ibtn" data-cfg="delstage" data-i="${i}" aria-label="Delete stage">${ic('trash-2', 'h-3.5 w-3.5')}</button></div>`}</div>`;
    };
    const actRow = (a, i) => {
      const lab = 'block text-[11px] text-mute';
      return `<div class="space-y-2 rounded-lg border border-line p-2.5">
        <div class="flex items-center gap-2"><input data-an="${i}" value="${esc(a.name)}" placeholder="Activity name" aria-label="Activity name" ${a.isNew ? '' : 'disabled'} class="${fld} flex-1"><button type="button" class="ibtn" data-cfg="delact" data-i="${i}" aria-label="Delete activity">${ic('trash-2', 'h-3.5 w-3.5')}</button></div>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label class="${lab}">Max attempts (0 = no limit)<input data-am="${i}" type="number" min="0" value="${a.max}" class="${fld} mt-0.5 w-full"></label>
          <label class="${lab}">At the limit<select data-at="${i}" class="${fld} mt-0.5 w-full"><option value="Stay" ${a.to === 'Stay' ? 'selected' : ''}>Stay on stage</option><option value="Lost" ${a.to === 'Lost' ? 'selected' : ''}>Move to Lost</option>${targets.map((n) => `<option value="${esc(n)}" ${a.to === n ? 'selected' : ''}>Move to ${esc(n)}</option>`).join('')}</select></label>
          <label class="${lab}">Follow-up in (days)<input data-af="${i}" type="number" min="0" value="${a.fu}" class="${fld} mt-0.5 w-full"></label>
          <label class="${lab}">Score points<input data-ap="${i}" type="number" value="${a.pts}" class="${fld} mt-0.5 w-full"></label>
        </div></div>`;
    };
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Pipeline settings" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[90dvh]">
      <div class="flex shrink-0 items-center gap-2.5 border-b border-line p-4"><div class="min-w-0 flex-1"><h2 class="truncate text-base font-semibold">Pipeline settings</h2><span class="block text-xs text-mute">Stages, activity rules and lead score points</span></div><button data-close aria-label="Close" class="ibtn">${ic('x')}</button></div>
      <div class="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        <section><div class="mb-2 flex items-center justify-between"><h3 class="text-xs font-semibold text-mute">Lead stages</h3><button type="button" class="btn-o" data-cfg="addstage">${ic('plus', 'h-3.5 w-3.5')}Add stage</button></div>
          <div class="space-y-2">${S.map(stageRow).join('')}</div>
          <p class="mt-2 text-[11px] text-mute">New, Won and Lost are system stages. Points are added to the lead score while the lead is on that stage. Deleting a stage moves its leads to New.</p></section>
        <section><div class="mb-2 flex items-center justify-between"><h3 class="text-xs font-semibold text-mute">Activity rules</h3><button type="button" class="btn-o" data-cfg="addact">${ic('plus', 'h-3.5 w-3.5')}Add activity</button></div>
          <div class="space-y-2">${draft.acts.map(actRow).join('') || '<div class="rounded-lg border border-dashed border-line p-3 text-center text-xs text-mute">No activities yet</div>'}</div>
          <p class="mt-2 text-[11px] text-mute">Example: Not Picking Call, 5 attempts, then Move to Lost. Points are added to the lead score for each attempt (use a minus number to reduce it).</p></section>
      </div>
      <div class="flex shrink-0 flex-wrap gap-2 border-t border-line p-3"><button type="button" class="btn-p" data-cfg="save">${ic('check', 'h-3.5 w-3.5')}Save settings</button><button type="button" class="btn-o" data-close>Cancel</button><button type="button" class="btn-d ml-auto" data-cfg="reset">${ic('rotate-ccw', 'h-3.5 w-3.5')}Reload saved</button></div></div>`;
    A.icons();
  }
  function onCfgClick(e) {
    if (e.target.id === 'cfg' || e.target.closest('[data-close]')) { closeCfg(); return; }
    const b = e.target.closest('[data-cfg]'); if (!b) return;
    syncDraft();
    const k = b.dataset.cfg, i = +b.dataset.i, S = draft.stages;
    if (k === 'addstage') S.splice(S.length - 2, 0, { name: '', orig: null, pts: 0 });
    else if (k === 'up' && i > 1) [S[i - 1], S[i]] = [S[i], S[i - 1]];
    else if (k === 'down' && i < S.length - 3) [S[i + 1], S[i]] = [S[i], S[i + 1]];
    else if (k === 'delstage' && !SYS.includes(S[i].orig)) { const gone = S[i].name; S.splice(i, 1); draft.acts.forEach((a) => { if (a.to === gone) a.to = 'Stay'; }); }
    else if (k === 'addact') draft.acts.push({ name: '', max: 0, to: 'Stay', fu: 0, pts: 0, isNew: true });
    else if (k === 'delact') draft.acts.splice(i, 1);
    else if (k === 'reset') draft = toDraft(CFG);
    else if (k === 'save') { saveCfg(); return; }
    drawCfg();
  }
  async function saveCfg() {
    const S = draft.stages.map((s) => ({ ...s, name: s.name.trim() })), AC = draft.acts.map((a) => ({ ...a, name: a.name.trim() }));
    const dup = (arr) => new Set(arr.map((x) => x.toLowerCase())).size !== arr.length;
    if (S.some((s) => !s.name)) return A.toast('Every stage needs a name');
    if (dup(S.map((s) => s.name))) return A.toast('Stage names must be different');
    if (AC.some((a) => !a.name)) return A.toast('Every activity needs a name');
    if (dup(AC.map((a) => a.name))) return A.toast('Activity names must be different');
    const names = S.map((s) => s.name);
    const body = {
      stages: S.map((s, i) => ({ name: s.name, previousName: s.orig && s.orig !== s.name ? s.orig : null, points: s.pts, position: i, system: SYS.includes(s.orig) })),
      deletedStages: CFG.stages.filter((n) => !S.some((s) => s.orig === n)),
      ratingPoints: Object.fromEntries(Object.entries(CFG.rating).map(([k, v]) => [enumOf(k), v])),
      activities: AC.map((a) => ({ name: a.name, maxAttempts: a.max, atLimit: a.to === 'Stay' || a.to === 'Lost' || names.includes(a.to) ? a.to : 'Stay', followUpDays: a.fu, points: a.pts })),
    };
    try {
      await K.put('/leads/config', body);
      await loadCfg(); await loadLeads();
      if (!CH[st.chip]) st.chip = 'All';
      closeCfg(); render(); A.toast('Pipeline settings saved');
    } catch (e) { fail(e); }
  }

  /* ------------------------------------------------------------ CSV export */
  function exportCsv() {
    const rows = filtered(), q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const head = ['Name', 'Phone', 'Email', 'Client', 'Campaign', 'Source', 'Status', 'Interest', 'Owner', 'Value', 'Received', 'Follow-up', 'Score', 'City', 'Form answers'];
    const csv = [head, ...rows.map((l) => [l.name, l.phone, l.email, l.client, l.campaign, l.source, l.status, l.rating, l.owner || 'Unassigned', l.value, l.created, l.followup, scoreOf(l), l.city || '', (l.answers || []).map((a) => a[0] + ': ' + a[1]).join(' | ')])].map((r) => r.map(q).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'leads.csv'; document.body.append(a); a.click(); a.remove();
    A.toast(`Exported ${rows.length} leads`);
  }

  /* ---------------------------------------------------------- Bulk WhatsApp */
  const bulkTargets = () => filtered().filter((l) => open(l) && l.phone);
  function closeBc() { const d = $('#bulkc'); if (d) d.remove(); if (!$('#bulkq') && !$('#detail')) document.body.classList.remove('overflow-hidden'); }
  function bulkWa() {
    const T = bulkTargets(); if (!T.length) return A.toast('No open leads in this filter. Clear the filters first.');
    closeBc();
    const filt = [st.chip !== 'All' && CHL[st.chip], st.t, st.c, st.s, st.a, st.r, st.q && '"' + st.q + '"'].filter(Boolean);
    const el = document.createElement('div'); el.id = 'bulkc'; el.className = OVL;
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Bulk WhatsApp" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[92dvh]">
      <div class="flex shrink-0 items-center gap-2.5 border-b border-line p-4"><div class="min-w-0 flex-1"><h2 class="text-base font-semibold">Bulk WhatsApp</h2><span class="block truncate text-xs text-mute">${T.length} open lead${T.length > 1 ? 's' : ''} · ${filt.length ? 'Filter: ' + esc(filt.join(', ')) : 'All leads (no filter)'}</span></div><button data-close aria-label="Close" class="ibtn">${ic('x')}</button></div>
      <div class="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <section><div class="mb-1 flex items-center justify-between"><h3 class="text-xs font-semibold text-mute">1. Write your message</h3><button type="button" class="btn-o" data-bc="name">${ic('user', 'h-3.5 w-3.5')}Insert {name}</button></div>
          <textarea id="bc-msg" rows="4" class="w-full rounded-lg border border-line bg-card p-2.5 text-[13px] text-ink outline-none focus:border-brand">Hello {name}, thank you for your interest. Can we talk about your enquiry today?</textarea>
          <p class="mt-1 text-[11px] text-mute">{name} is replaced by each lead's first name.</p>
          <div class="mt-2 rounded-lg bg-bg p-2.5 text-[13px]"><span class="block text-[11px] font-semibold text-mute">Preview for ${esc(T[0].name)}</span><span id="bc-pre"></span></div></section>
        <section><div class="mb-1 flex items-center justify-between"><h3 class="text-xs font-semibold text-mute">2. Who will receive it?</h3><label class="flex cursor-pointer items-center gap-1.5 text-xs text-mute"><input id="bc-all" type="checkbox" checked class="h-4 w-4 accent-[var(--or)]">Select all</label></div>
          <div class="max-h-48 divide-y divide-line overflow-y-auto rounded-lg border border-line">${T.map((l, i) => `<label class="flex cursor-pointer items-center gap-2.5 px-3 py-1.5 text-[13px]"><input type="checkbox" class="bc-chk h-4 w-4 accent-[var(--or)]" data-i="${i}" checked><span class="min-w-0 flex-1"><b class="block truncate">${esc(l.name)}</b><span class="block truncate text-xs text-mute">${esc(l.phone)} · ${esc(l.client)}</span></span>${stChip(l.status)}</label>`).join('')}</div></section>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">3. Gap between automatic messages</h3>
          <select id="bc-gap" class="sel w-full"><option value="2">2 seconds</option><option value="5" selected>5 seconds (safer)</option><option value="10">10 seconds (safest)</option></select>
          <p class="mt-1 text-[11px] text-mute">Automatic sending goes through your server's WhatsApp API. Or tap Send on each lead to open WhatsApp with the message ready.</p></section>
      </div>
      <div class="flex shrink-0 flex-wrap items-center gap-2 border-t border-line p-3"><span id="bc-n" class="mr-auto text-xs text-mute"></span><button type="button" class="btn-o" data-close>Cancel</button><button type="button" class="btn-p" data-bc="go">${ic('send', 'h-3.5 w-3.5')}Create send list</button></div></div>`;
    const msg = () => el.querySelector('#bc-msg'), chk = () => [...el.querySelectorAll('.bc-chk')];
    const upd = () => {
      el.querySelector('#bc-pre').textContent = msg().value.replace(/\{name\}/g, T[0].name.split(' ')[0]) || '(empty message)';
      const n = chk().filter((c) => c.checked).length; el.querySelector('#bc-n').textContent = n + ' of ' + T.length + ' selected';
      el.querySelector('[data-bc="go"]').disabled = !n; el.querySelector('[data-bc="go"]').classList.toggle('opacity-40', !n);
    };
    el.addEventListener('input', (e) => { if (e.target.id === 'bc-msg') upd(); });
    el.addEventListener('change', (e) => { if (e.target.id === 'bc-all') chk().forEach((c) => { c.checked = e.target.checked; }); upd(); });
    el.addEventListener('click', (e) => {
      if (e.target === el || e.target.closest('[data-close]')) return closeBc();
      const b = e.target.closest('[data-bc]'); if (!b) return;
      if (b.dataset.bc === 'name') { const m = msg(), p = m.selectionStart || 0; m.value = m.value.slice(0, p) + '{name}' + m.value.slice(m.selectionEnd || p); m.focus(); upd(); }
      else if (b.dataset.bc === 'go') {
        const pick = chk().filter((c) => c.checked).map((c) => T[+c.dataset.i]), text = msg().value.trim();
        if (!text) return A.toast('Write a message first'); if (!pick.length) return A.toast('Select at least one lead');
        const gap = +el.querySelector('#bc-gap').value || 5; closeBc(); bulkRun(text, gap, pick);
      }
    });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons(); upd(); el.querySelector('#bc-msg').focus();
  }
  let bq = null;
  function closeBq() { const d = $('#bulkq'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); bq = null; loadLeads().then(render).catch(() => {}); }
  /* Manual send: WhatsApp opens with the message ready; the send is then recorded on the lead's timeline by the server */
  const bqMark = async (it) => { it.s = 'Sent'; try { await K.post(`/leads/${it.l.id}/notes`, { comment: 'Bulk WhatsApp sent: ' + it.text }); } catch (e) { /* the message itself was sent */ } };
  function bqPaint() {
    const el = $('#bulkq'); if (!el || !bq) return; const done = bq.items.filter((i) => i.s === 'Sent').length;
    el.querySelector('[data-body]').innerHTML = `<div class="mb-2 text-xs text-mute">${done} of ${bq.items.length} sent · ${bq.gap} s gap between automatic messages</div><div class="mb-3 h-1.5 overflow-hidden rounded-full bg-hov"><div class="h-full rounded-full bg-brand" style="width:${Math.round((done / bq.items.length) * 100)}%"></div></div>
      <div class="divide-y divide-line rounded-lg border border-line">${bq.items.map((it, i) => `<div class="flex min-w-0 items-center gap-2 px-3 py-2 text-[13px]"><span class="min-w-0 flex-1"><b class="block truncate">${esc(it.l.name)}</b><span class="block truncate text-xs text-mute">${esc(it.l.phone)}</span></span><span class="chip ${it.s === 'Sent' ? '' : it.s === 'Failed' ? 'dn' : 'am'}">${it.s}</span>${it.s !== 'Sent' ? `<button class="btn-o" data-bq="${i}">${ic('send', 'h-3.5 w-3.5')}Send</button>` : ''}</div>`).join('')}</div>
      <p class="mt-2 text-[11px] text-mute">Send all automatically uses the server's WhatsApp API. Tap Send on a row to open WhatsApp yourself.</p>`;
    A.icons();
  }
  async function bqAuto() {
    const q = bq; if (!q) return;
    for (const it of q.items) {
      if (bq !== q) return; if (it.s === 'Sent') continue;
      try { await K.post('/whatsapp/send', { leadId: it.l.id, phone: it.l.phone, text: it.text }); it.s = 'Sent'; } catch (e) { it.s = 'Failed'; }
      bqPaint(); await new Promise((r) => setTimeout(r, q.gap * 1000));
    }
  }
  function bulkRun(msg, gap, list) {
    closeBq(); const items = (list || bulkTargets()).map((l) => ({ l, text: String(msg || '').replace(/\{name\}/g, l.name.split(' ')[0]), s: 'Pending' }));
    if (!items.length) return A.toast('No open leads in this filter');
    bq = { items, gap: Math.max(1, gap) };
    const el = document.createElement('div'); el.id = 'bulkq'; el.className = OVL;
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Bulk WhatsApp" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[90dvh]"><div class="flex shrink-0 items-center gap-2.5 border-b border-line p-4"><h2 class="min-w-0 flex-1 text-base font-semibold">Bulk WhatsApp</h2><button data-close aria-label="Close" class="ibtn">${ic('x')}</button></div><div data-body class="min-h-0 flex-1 overflow-y-auto p-4"></div><div class="flex shrink-0 gap-2 border-t border-line p-3"><button class="btn-p" data-auto>${ic('zap', 'h-3.5 w-3.5')}Send all automatically</button><button class="btn-o" data-close>Close</button></div></div>`;
    el.addEventListener('click', async (e) => {
      if (e.target === el || e.target.closest('[data-close]')) return closeBq();
      if (e.target.closest('[data-auto]')) return bqAuto();
      const b = e.target.closest('[data-bq]'); if (!b) return; const it = bq.items[+b.dataset.bq];
      window.open('https://wa.me/' + waDigits(it.l) + '?text=' + encodeURIComponent(it.text), '_blank'); await bqMark(it); bqPaint();
    });
    document.body.append(el); document.body.classList.add('overflow-hidden'); bqPaint(); A.icons();
  }
  const toInvoice = (l, type) => { location.href = 'invoices.html?' + new URLSearchParams({ from: 'lead', type, client: l.client, desc: 'Ad management services' + (l.campaign ? ' – ' + l.campaign : ''), rate: l.value || '' }); };

  /* ---------------------------------------------------------------- Clicks */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, l = find(b.dataset.id);
    try {
      if (a === 'new') A.openForm('lead', { source: 'Manual', rating: 'Warm', owner: 'Unassigned', followup: TODAY });
      else if (a === 'retry') init();
      else if (a === 'export') exportCsv();
      else if (a === 'bulkwa') bulkWa();
      else if (a === 'lostrep') lostReport();
      else if (a === 'cal') calendar();
      else if (a === 'rr') drawRR();
      else if (a === 'attach' && l) A.openForm('leadAttach', { id: l.id, label: l.name });
      else if (a === 'leadinv' && l) toInvoice(l, 'invoice');
      else if (a === 'leadpro' && l) toInvoice(l, 'proforma');
      else if (a === 'cfg') openCfg();
      else if (a === 'actlog' && l) { const sel = $('#actsel'), nt = $('#actnote'); if (sel) run(() => K.post(`/leads/${l.id}/activities`, { type: sel.value, outcome: $('#actout').value, note: nt ? nt.value.trim() : null }), `${l.name}: activity saved`, l.id); }
      else if (a === 'convert' && l) convert(l);
      else if (a === 'view' && l) detail(l.id);
      else if (a === 'edit' && l) A.openForm('leadEdit', { ...l, note: l.notes, owner: l.owner || 'Unassigned' });
      else if (a === 'next' && l) move(l, nextOf(l));
      else if (a === 'status' && l) move(l, b.dataset.s);
      else if (a === 'followup' && l) A.openForm('followup', { id: l.id, label: l.name, followup: l.followup || TODAY });
      else if (a === 'note' && l) A.openForm('leadNote', { id: l.id, label: l.name });
      else if (a === 'delete' && l) A.openForm('leadDelete', { id: l.id, label: l.name });
      else if (a === 'prev') { st.page--; render(); } else if (a === 'next-page') { st.page++; render(); }
      else if (a === 'clear') { Object.assign(st, { chip: 'All', q: '', t: '', c: '', s: '', a: '', r: '', page: 1 }); $('#q').value = ''; ['fc', 'fs', 'fa', 'fr'].forEach((i) => ($n('#' + i).value = '')); render(); }
    } catch (err) { console.error('Leads action "' + a + '" failed:', err); fail(err); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) { closeDetail(); closeCfg(); closeCal(); closeLost(); closeRR(); closeBc(); } });
  const bind = (id, key, ev = 'change') => $n(id).addEventListener(ev, (e) => { st[key] = e.target.value; st.page = 1; render(); });
  bind('#q', 'q', 'input'); bind('#fsh', 'chip'); bind('#fst', 't'); bind('#fc', 'c'); bind('#fs', 's'); bind('#fa', 'a'); bind('#fr', 'r');
  $('#vt').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; render(); } };

  /* Drag and drop between pipeline columns */
  let dragId = null;
  document.addEventListener('dragstart', (e) => { const c = e.target.closest && e.target.closest('[data-id][draggable]'); if (c) { dragId = c.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); c.classList.add('opacity-50'); } });
  document.addEventListener('dragend', () => { dragId = null; document.querySelectorAll('[draggable].opacity-50').forEach((c) => c.classList.remove('opacity-50')); document.querySelectorAll('[data-col]').forEach((c) => c.classList.remove('ring-2', 'ring-[var(--or)]')); });
  document.addEventListener('dragover', (e) => { const col = e.target.closest && e.target.closest('[data-col]'); if (col && dragId) { e.preventDefault(); document.querySelectorAll('[data-col]').forEach((c) => c.classList.toggle('ring-2', c === col)); col.classList.add('ring-[var(--or)]'); } });
  document.addEventListener('drop', (e) => { const col = e.target.closest && e.target.closest('[data-col]'); if (col && dragId) { e.preventDefault(); move(find(dragId), col.dataset.col); dragId = null; } });

  /* ----------------------------------------------------------- Saved forms */
  const addNote = (id, note, date) => K.post(`/leads/${id}/activities`, { type: 'NOTE', note, nextFollowUpDate: date || null });
  const leadBody = (d) => ({ name: d.name, phone: d.phone || null, email: d.email || null, city: d.city || null, notes: d.note || null });
  document.addEventListener('form:saved', ({ detail: { key, data, vals } }) => {
    const l = vals && vals.id ? find(vals.id) : null, owner = (data.owner || '') === 'Unassigned' ? '' : data.owner || '';
    if (key === 'lead') { Object.assign(st, { chip: 'All', page: 1 }); run(() => K.post('/leads', { ...leadBody(data), clientId: clientId(data.client), ownerUserId: userId(owner) }), 'Lead added'); }
    else if (key === 'leadEdit' && l) run(async () => {
      await K.put(`/leads/${l.id}`, { ...leadBody(data), city: l.city || null, campaignId: l.campaignId });
      const uid = userId(owner);
      if (uid && uid !== l.ownerId) await K.patch(`/leads/${l.id}/owner`, { ownerUserId: uid });
    }, 'Lead updated', l.id);
    else if (key === 'followup' && l) run(() => addNote(l.id, data.note || 'Follow-up scheduled', data.followup), 'Follow-up scheduled', l.id);
    else if (key === 'leadNote' && l) run(() => addNote(l.id, data.comment), 'Note added', l.id);
    else if (key === 'leadLost' && l) run(() => setStage(l, 'Lost', [data.reason, data.note].filter(Boolean).join(': ')), `${l.name}: Lost`, l.id);
    else if (key === 'leadAttach' && l) {
      if (!/^https?:\/\//i.test(data.link || '')) { A.toast('Link must start with http:// or https://'); return; }
      run(() => K.post(`/leads/${l.id}/attachments`, { name: data.name, link: data.link }), 'Attachment added', l.id);
    }
    else if (key === 'leadDelete' && l) run(() => K.del(`/leads/${l.id}`), 'Lead deleted', l.id);
  });

  /* Hook used by js/lead-import.js */
  A.leadsApi = {
    TODAY,
    all: () => L,
    async addMany(list) {
      const body = list.map((d) => ({ name: d.name, phone: d.phone, email: d.email || null, city: d.city || null, client: d.client, clientId: clientId(d.client), campaign: d.campaign || null, source: enumOf(d.source), rating: enumOf(d.rating), value: d.value || 0, createdAt: d.created, followUpDate: d.followup || null, notes: d.notes || null, formAnswers: (d.answers || []).map(([q, a]) => ({ question: q, answer: a })), importFile: d.file || null }));
      const r = await K.post('/leads/import', { leads: body });
      Object.assign(st, { chip: 'All', page: 1, c: '', s: '', a: '', q: '' }); $('#q').value = ''; ['fs'].forEach((i) => ($n('#' + i).value = ''));
      await loadLeads(); render();
      return (r && (r.imported ?? r.count)) ?? body.length;
    },
  };

  /* ------------------------------------------------------------------ init */
  async function init() {
    st.loading = true; st.error = ''; render();
    await Promise.all([loadCfg(), loadClients(), loadStaff()]);
    try { await loadLeads(); } catch (e) { st.error = e.message; L = []; }
    st.loading = false; render();
    /* the server has no API yet for these, so their buttons are hidden */
    ['rr', 'cfg'].forEach((a) => { const b = $(`[data-act="${a}"]`); if (b) b.style.display = 'none'; });
  }
  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  init();
})();