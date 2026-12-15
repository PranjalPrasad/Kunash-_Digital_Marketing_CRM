/* Clients page (Client 360), fully backed by the Spring Boot API through /js/api.js (KunashApi).
 * No sample data: js/data.js is no longer used.
 *
 * Endpoints used (all under /api, port 8099 is handled by api.js)
 *   GET   /clients?page&size                      every client + summary stats + channel status
 *   GET   /clients/{id}                           one client (details)
 *   POST  /clients            PUT /clients/{id}   create / edit
 *   PATCH /clients/{id}/status                    { status }
 *   PUT   /clients/{id}/team                      { managerId, adsManagerId, designerId }
 *   POST  /clients/{id}/invite                    { email }
 *   POST  /clients/{id}/payment-link
 *   GET   /clients/{id}/campaigns | leads | creatives | products | communications
 *   POST  /clients/{id}/campaigns | leads | creatives | products | communications
 *   PATCH /communications/{id}/done               { done: true }
 *   PATCH /products/{id}/price                    { price, offerPrice, reason, syncMode }
 *   PUT   /clients/{id}/channels/{meta|google|merchant-center|whatsapp|linkedin|instagram}
 *   GET   /users                                  staff names for team dropdowns / "logged by"
 *
 * Every field-name guess is in the ADAPTERS section. Change names there only.
 */
(function () {
  const A = window.AdDesk, K = window.KunashApi, $ = (s) => document.querySelector(s);
  if (!K) throw new Error('/js/api.js must be loaded before clients.js');

  /* ---------------------------------------------------------------- helpers */
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const AV = (n) => String(n || '?').split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const inr = (n) => '₹' + Math.round(+n || 0).toLocaleString('en-IN');
  const L = (n) => (n >= 100000 ? '₹' + +(n / 100000).toFixed(2) + 'L' : inr(n));
  const d10 = (v) => (v ? String(v).slice(0, 10) : '');
  const fd = (i) => (i ? new Date(i + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-');
  const fdy = (i) => new Date(i + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const monthYear = (v) => { const d = new Date(v); return isNaN(d) ? '-' : d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }); };
  const pretty = (c) => String(c || '').toLowerCase().replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase());
  const enumOf = (l) => String(l || '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_');
  const num = (v) => (Array.isArray(v) ? v.length : +v || 0);
  const listOf = (d) => (Array.isArray(d) ? d : (d && (d.content || d.items || d.data)) || []);
  const PAGE = 8, TODAY = K.todayISO(), FULL = 'Full ad management', POST = 'Social posting only';
  const fail = (e) => K.showError(e);

  /* ------------------------------------------------------------- ADAPTERS */
  const chStatus = (s) => { s = String(s || '').toUpperCase(); return !s || /NOT|NONE|DISCONN/.test(s) ? 'none' : /RECONNECT|EXPIRED|ERROR/.test(s) ? 'reconnect' : 'ok'; };
  const scopeLabel = (v) => { const s = String(v || ''); return /post/i.test(s) && /only/i.test(s) ? POST : !s || /full/i.test(s) ? FULL : pretty(s); };
  const nameOf = (v) => (v && typeof v === 'object' ? v.fullName || v.name || '' : v || '');

  function normChannels(r) {
    const ch = r.channels || r.accounts || r.connections || {};
    const g = (...k) => { for (const x of k) if (ch[x]) return ch[x]; return {}; };
    const S = (o) => chStatus(o.status ?? o.state ?? (o.connected === true ? 'CONNECTED' : o.connected === false ? 'NOT_CONNECTED' : ''));
    const meta = g('meta', 'facebook'), goo = g('google', 'googleAds'), mc = g('merchantCenter', 'merchant', 'mc', 'googleMerchantCenter'), wa = g('whatsapp', 'wa', 'whatsApp'), li = g('linkedin', 'linkedIn', 'li'), ig = g('instagram', 'ig');
    return {
      meta: { s: S(meta), mode: meta.mode || meta.accessMode || '', acct: meta.accountId || meta.adAccountId || '', exp: +(meta.expiresInDays || 0) },
      google: { s: S(goo), cid: goo.customerId || goo.accountId || '' },
      mc: { s: S(mc), id: mc.merchantId || mc.accountId || '' },
      wa: { s: S(wa), num: wa.number || wa.phone || '' },
      li: { s: S(li), scope: li.scope || li.mode || '' },
      ig: { s: S(ig), handle: ig.handle || ig.username || '' },
    };
  }
  function normClient(r) {
    const s = r.stats || r.summary || r;
    return {
      id: r.id, name: r.name || r.businessName || '', ind: r.industry || r.ind || '', contact: r.contactName || r.contact || '',
      plan: pretty(r.plan || r.packageName || r.servicePackage), manager: nameOf(r.manager || r.managerName), ads: nameOf(r.adsManager || r.adsManagerName), designer: nameOf(r.designer || r.designerName),
      status: pretty(r.status), scope: scopeLabel(r.serviceScope || r.scope), pending: +(r.pendingAmount ?? r.pending ?? 0),
      phone: r.phone || '-', email: r.email || '', website: r.website || '-', since: monthYear(r.createdAt || r.clientSince),
      fee: r.monthlyFee ?? null, pay: r.paymentMethod || '-', nextInvoice: r.nextInvoiceDate ? fdy(d10(r.nextInvoiceDate)) : '-',
      docs: (r.documents || r.docs || []).map((d) => [d.name || d.title, !!(d.done ?? d.completed ?? d.signed)]),
      ch: normChannels(r),
      stats: { camps: num(s.campaignCount ?? s.campaigns), spend: +(s.adSpend ?? s.totalSpend ?? 0), leadN: num(s.leadCount ?? s.leads), prods: num(s.productCount ?? s.products), lo: +(s.minPrice ?? 0), hi: +(s.maxPrice ?? 0), offers: num(s.offerCount ?? s.offers), maxd: +(s.maxDiscount ?? 0), chg: num(s.priceChanges7d ?? s.priceChanges), out: num(s.outdatedCreatives ?? s.outdatedCreativeCount) },
    };
  }
  const normCamp = (x) => ({ id: x.id, name: x.name, platform: x.platform || '', objective: pretty(x.objective), budget: +(x.budget || 0), spent: +(x.spent ?? x.amountSpent ?? 0), leads: num(x.leadCount ?? x.leads), start: d10(x.startDate || x.start), end: d10(x.endDate || x.end), status: pretty(x.status) });
  const normLead = (x) => ({ name: x.name || x.fullName, campaign: x.campaignName || nameOf(x.campaign), source: x.source || '', status: pretty(x.status), rating: pretty(x.rating || x.interest), owner: nameOf(x.ownerName || x.owner), value: +(x.value ?? x.expectedValue ?? 0), created: d10(x.createdAt || x.created) });
  const normCr = (x) => ({ title: x.title || x.name, format: pretty(x.format), v: x.version ?? x.v ?? 1, campaign: x.campaignName || nameOf(x.campaign), status: pretty(x.status || x.approvalStatus), days: +(x.waitingDays ?? x.days ?? 0) });
  const normProd = (x) => ({ id: x.id, name: x.name, type: pretty(x.type), unit: x.unit || '', price: +(x.price || 0), offer: +(x.offerPrice ?? x.offer ?? 0), status: pretty(x.status), updated: x.updatedAt ? fd(d10(x.updatedAt)) : '-', cN: num(x.creativeCount ?? x.creatives), cOut: num(x.outdatedCreativeCount ?? x.outdatedCreatives), feed: pretty(x.merchantFeedStatus || x.feedStatus || x.feed || ''), recent: !!x.recentlyChanged });
  const CT = { Meeting: ['users', '#7C5CBF'], WhatsApp: ['message-circle', '#2BB673'], Email: ['mail', '#3B82F6'], Feedback: ['message-square', '#F59E0B'], 'Requirement change': ['refresh-cw', '#E0650D'], Approval: ['circle-check', '#0D9488'], Commitment: ['handshake', '#DB2777'] };
  const commType = (t) => Object.keys(CT).find((k) => enumOf(k) === enumOf(t)) || pretty(t);
  const normComm = (x) => ({ id: x.id, type: commType(x.type), via: x.via || x.channel || '', date: d10(x.date || x.occurredAt || x.createdAt), title: x.title || x.summary || '', detail: x.detail || x.details || '', by: nameOf(x.loggedBy || x.loggedByName || x.createdByName), dir: /^in/i.test(x.direction || x.dir || '') ? 'in' : /^out/i.test(x.direction || x.dir || '') ? 'out' : '', change: x.change || x.whatChanged || '', due: d10(x.dueDate || x.due), done: !!(x.done ?? x.completed) });

  /* ------------------------------------------------------------------ state */
  let ALL = [], STAFF = [], DET = null;
  const PC = {}; // products per client id (for the expandable table rows)
  const st = { q: '', s: '', p: '', m: '', so: 'new', page: 1, view: 'table', narrow: false, open: new Set(), all: false, tab: 'Overview', cur: null, cf: '', cs: '', loading: true, error: '' };
  const find = (id) => (DET && DET.c.id === +id ? DET.c : null) || ALL.find((c) => c.id === +id);
  const byName = (n) => ALL.find((c) => c.name === n);
  const userId = (n) => (STAFF.find((u) => u.name === n) || {}).id ?? null;

  async function loadAll() {
    const all = []; /* the server sends at most 100 per page */
    for (let page = 0; page < 50; page++) {
      const part = listOf(await K.get('/clients', { page, size: 100 }));
      all.push(...part);
      if (part.length < 100) break;
    }
    ALL = all.map(normClient);
    A.clients = ALL.map((c) => c.name); // used by the forms in modals.js
    const opt = (a, l) => `<option value="">${l}</option>` + a.map((x) => `<option>${esc(x)}</option>`).join('');
    const uniq = (f) => [...new Set(ALL.map(f).filter(Boolean))].sort();
    $('#fp').innerHTML = opt(uniq((c) => c.plan), 'All packages'); $('#fp').value = st.p;
    $('#fm').innerHTML = opt(uniq((c) => c.manager), 'All managers'); $('#fm').value = st.m;
  }
  async function loadStaff() {
    try {
      STAFF = listOf(await K.get('/users', { page: 0, size: 1000 })).map((u) => ({ id: u.id, name: u.fullName || u.name, role: u.role && u.role.code ? u.role.code : u.role }));
    } catch (e) { STAFF = []; } // staff list is only for OWNER/MANAGER; forms fall back to names found on clients
    const by = (codes, fb) => { const a = STAFF.filter((u) => codes.includes(u.role)).map((u) => u.name); return a.length ? a : fb; };
    const fb = (f) => [...new Set(ALL.map(f).filter(Boolean))];
    A.people = Object.assign(A.people || {}, { manager: by(['OWNER', 'MANAGER'], fb((c) => c.manager)), ads: by(['ADS_MANAGER'], fb((c) => c.ads)), designer: by(['DESIGNER'], fb((c) => c.designer)) });
    A.team = STAFF.length ? STAFF.map((u) => u.name) : [K.me().name];
  }
  async function loadProducts(cid) { PC[cid] = listOf(await K.get(`/clients/${cid}/products`, { page: 0, size: 500 })).map(normProd); }
  async function refresh() {
    st.loading = true; st.error = ''; render();
    try { await loadAll(); } catch (e) { st.error = e.message; ALL = []; }
    st.loading = false; render();
  }

  /* ------------------------------------------------------------- UI helpers */
  const S = (c) => c.stats;
  const attention = (c) => c.status === 'Active' && (c.ch.meta.s === 'reconnect' || c.ch.google.s === 'reconnect' || c.pending > 0 || S(c).out > 0);
  const GREY = 'style="background:var(--hover);color:var(--mute)"', ORG = 'style="background:var(--soft);color:var(--or)"';
  const chip = (t, k = '') => `<span class="chip whitespace-nowrap ${/^(am|dn)$/.test(k) ? k : ''}" ${k === 'g' ? GREY : k === 'o' ? ORG : ''}>${esc(t)}</span>`;
  const SC = { Active: '', Paused: 'am', Draft: 'g', Completed: 'g', Scheduled: 'o', 'Pending approval': 'o', New: 'o', Contacted: 'am', Qualified: '', Won: '', Lost: 'dn', Approved: '', 'Waiting for approval': 'o', 'Changes requested': 'am', Outdated: 'dn', Inactive: 'g' };
  const sc = (s) => chip(s, SC[s]);
  const empty = (m) => `<div class="rounded-xl border border-dashed border-line p-6 text-center text-xs text-mute">${m}</div>`;
  const tbl = (head, rows, min, msg) => rows.length ? `<div class="overflow-x-auto rounded-xl border border-line"><table class="w-full min-w-[${min}px] text-[13px]"><thead><tr class="text-left text-xs text-mute">${head.map((h, i) => `<th class="py-2 ${i ? 'px-2' : 'pl-3 pr-2'} whitespace-nowrap font-medium">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr class="border-t border-line">${r.map((x, i) => `<td class="py-2 ${i ? 'px-2' : 'pl-3 pr-2'}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : empty(msg);
  const add = (form, label, c, icon = 'plus', primary) => `<button class="${primary ? 'btn-p' : 'btn-o'}" data-form="${form}" data-client="${esc(c.name)}">${ic(icon, 'h-3.5 w-3.5')}${label}</button>`;
  const head = (t, btns = '') => `<div class="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 class="text-xs font-semibold text-mute">${t}</h3><div class="flex flex-wrap gap-2">${btns}</div></div>`;
  const note = (m) => `<div class="mb-3 flex items-center gap-2 rounded-xl bg-bg px-3 py-2 text-[13px] text-mute">${ic('info')}<span>${m}</span></div>`;
  const nc = (n) => `<span class="whitespace-nowrap">${n}</span>`;
  const disc = (p) => (p.offer ? Math.round((1 - p.offer / p.price) * 100) : 0);

  /* Products & prices table (shared by the client row and the client view) */
  const feedOf = (p, c) => (c.scope === POST ? 'N/A' : c.ch.mc.s !== 'ok' ? 'Not linked' : p.feed || 'Synced');
  const FEEDK = { Synced: '', Pending: 'o', 'Not linked': 'g', 'N/A': 'g' };
  const prodTable = (c, ps) => tbl(['Product', 'Type', 'Unit', 'Price', 'Offer price', 'Discount', 'Status', 'Merchant feed', 'Creatives', 'Updated', ''], ps.map((p) => {
    const f = feedOf(p, c);
    return [`<b>${esc(p.name)}</b>`, esc(p.type), nc(esc(p.unit)), nc(inr(p.price)), p.offer ? nc(inr(p.offer)) : '-', p.offer ? chip('-' + disc(p) + '%') : '-', sc(p.status), chip(f, FEEDK[f]), `${nc(p.cN)}${p.cOut ? ' ' + chip(p.cOut + ' outdated', 'dn') : ''}`, nc(esc(p.updated)),
      `<button class="ibtn" data-act="price" data-pid="${p.id}" data-cid="${c.id}" title="Change price or offer" aria-label="Change price of ${esc(p.name)}">${ic('badge-indian-rupee', 'h-3.5 w-3.5')}</button>`];
  }), 960, 'No products yet. Add the first product or offer for this client.');

  /* ----------------------------------------------------------- client table */
  const filtered = () => {
    const q = st.q.trim().toLowerCase();
    const r = ALL.filter((c) => (!q || [c.name, c.contact, c.email].some((x) => (x || '').toLowerCase().includes(q))) && (!st.s || c.status === st.s) && (!st.p || c.plan === st.p) && (!st.m || c.manager === st.m));
    const by = { name: (a, b) => a.name.localeCompare(b.name), spend: (a, b) => S(b).spend - S(a).spend, leads: (a, b) => S(b).leadN - S(a).leadN, new: (a, b) => b.id - a.id };
    return r.sort(by[st.so]);
  };
  const kpis = () => {
    const act = ALL.filter((c) => c.status === 'Active').length;
    const K6 = [['building-2', 'Total clients', ALL.length], ['circle-check', 'Active', act], ['circle-pause', 'Inactive', ALL.length - act], ['tags', 'Products', ALL.reduce((t, c) => t + S(c).prods, 0)], ['file-warning', 'Creatives to update', ALL.reduce((t, c) => t + S(c).out, 0)], ['alert-triangle', 'Need attention', ALL.filter(attention).length]];
    $('#kpis').innerHTML = K6.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
  };
  const actions = (c) => `<button class="ibtn" data-act="view" data-id="${c.id}" aria-label="View ${esc(c.name)}" title="View everything">${ic('eye', 'h-3.5 w-3.5')}</button><button class="ibtn" data-act="edit" data-id="${c.id}" aria-label="Edit ${esc(c.name)}" title="Edit">${ic('pencil', 'h-3.5 w-3.5')}</button>`;
  const CHN = [['meta', 'Meta', 'M'], ['google', 'Google', 'G'], ['wa', 'WhatsApp', 'W'], ['li', 'LinkedIn', 'L'], ['ig', 'Instagram', 'I']];
  const chans = (c) => `<div class="flex gap-1">${CHN.map(([k, n, l]) => { const s = c.ch[k].s; return `<span class="chip ${s === 'reconnect' ? 'dn' : ''}" ${s === 'none' ? GREY : ''} title="${n}: ${s === 'ok' ? 'Connected' : s === 'none' ? 'Not connected' : 'Reconnect'}">${l}</span>`; }).join('')}</div>`;
  const TH = ['', 'Client', 'Contact', 'Package', 'Manager', 'Campaigns', 'Ad spend', 'Leads', 'Products', 'Price range', 'Offers', 'Price changes (7d)', 'Outdated creatives', 'Channels', 'Status', 'Actions'];

  const row = (c) => {
    const s = S(c), open = st.all || st.open.has(c.id), td = 'px-2';
    const prodRow = !open ? '' : `<tr class="bg-bg/40"><td colspan="${TH.length}" class="p-3">${head('Products & prices · ' + esc(c.name), add('product', 'Add product', c))}${PC[c.id] ? prodTable(c, PC[c.id]) : empty('Loading products…')}</td></tr>`;
    return `<tr class="border-t border-line hover:bg-hov/50">
      <td class="py-2 pl-3 pr-1"><button class="ibtn" data-act="expand" data-id="${c.id}" aria-expanded="${open}" aria-label="Show products of ${esc(c.name)}" title="Products & prices">${ic(open ? 'chevron-down' : 'chevron-right', 'h-3.5 w-3.5')}</button></td>
      <td class="max-w-[220px] px-2 py-2"><div class="flex min-w-0 items-center gap-2.5"><div class="av">${esc(AV(c.name))}</div><div class="min-w-0"><b class="block truncate">${esc(c.name)}</b><span class="block truncate text-xs text-mute">${esc(c.ind)}${c.scope !== FULL ? ' · ' + esc(c.scope) : ''}</span></div></div></td>
      <td class="max-w-[170px] ${td}"><span class="block truncate">${esc(c.contact)}</span><span class="block truncate text-xs text-mute">${esc(c.phone)}</span></td>
      <td class="${td}">${esc(c.plan)}</td><td class="max-w-[130px] truncate ${td}">${esc(c.manager)}</td><td class="${td}">${s.camps}</td><td class="whitespace-nowrap ${td}">${L(s.spend)}</td><td class="${td}">${s.leadN}</td>
      <td class="${td}">${s.prods}</td><td class="whitespace-nowrap ${td}">${s.prods && s.hi ? (s.lo === s.hi ? L(s.lo) : L(s.lo) + ' – ' + L(s.hi)) : '-'}</td>
      <td class="whitespace-nowrap ${td}">${s.offers ? s.offers + ' <span class="text-xs text-mute">(up to ' + s.maxd + '%)</span>' : '-'}</td>
      <td class="${td}">${s.chg ? chip(s.chg, 'o') : '-'}</td><td class="${td}">${s.out ? chip(s.out, 'dn') : '-'}</td><td class="${td}">${chans(c)}</td>
      <td class="${td}">${sc(c.status)}${attention(c) ? `<span class="ml-1 inline-block align-middle text-[var(--amb)]" title="Needs attention">${ic('alert-triangle', 'h-3.5 w-3.5')}</span>` : ''}</td>
      <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${actions(c)}</div></td></tr>${prodRow}`;
  };

  function render() {
    kpis();
    const rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / PAGE));
    st.page = Math.min(st.page, pages);
    const sl = rows.slice((st.page - 1) * PAGE, st.page * PAGE), cards = st.narrow || st.view === 'cards';
    $('#vt').classList.toggle('hidden', st.narrow);
    $('#xp').classList.toggle('hidden', cards); $('#xp').setAttribute('aria-pressed', st.all); $('#xp span').textContent = st.all ? 'Hide products' : 'Show products';
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (cards ? 'cards' : 'table'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });
    if (st.loading) $('#list').innerHTML = '<div class="grid place-items-center px-4 py-12 text-center text-xs text-mute">Loading clients…</div>';
    else if (st.error) $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('triangle-alert')}</div><b>Could not load clients</b><span class="text-xs text-mute">${esc(st.error)}</span><button class="btn-o" data-act="retry">Try again</button></div>`;
    else if (!sl.length) $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('search-x')}</div><b>${ALL.length ? 'No clients match these filters' : 'No clients yet'}</b><span class="text-xs text-mute">${ALL.length ? 'Try a different search or clear the filters.' : 'Add your first client with the New client button.'}</span>${ALL.length ? '<button class="btn-o" data-act="clear">Clear filters</button>' : ''}</div>`;
    else if (cards) {
      $('#list').innerHTML = `<div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-3 p-3">${sl.map((c) => { const s = S(c); const m = (v, l) => `<div class="min-w-0 rounded-lg bg-bg p-1.5"><div class="truncate text-sm font-bold">${v}</div><div class="truncate text-[11px] text-mute">${l}</div></div>`; return `
        <div class="min-w-0 rounded-xl border border-line p-3">
          <div class="flex min-w-0 items-center gap-2.5"><div class="av">${esc(AV(c.name))}</div><div class="min-w-0 flex-1"><b class="block truncate text-[13px]">${esc(c.name)}</b><span class="block truncate text-xs text-mute">${esc(c.ind)}</span></div>${sc(c.status)}</div>
          <div class="mt-3 grid grid-cols-3 gap-2 text-center">${m(s.camps, 'Campaigns')}${m(L(s.spend), 'Spend')}${m(s.leadN, 'Leads')}${m(s.prods, 'Products')}${m(s.offers, 'Offers')}${m(s.out, 'Outdated')}</div>
          <div class="mt-3 flex min-w-0 items-center gap-2">${chans(c)}<span class="min-w-0 flex-1 truncate text-right text-xs text-mute">${esc(c.plan)}</span>${actions(c)}</div></div>`; }).join('')}</div>`;
    } else {
      $('#list').innerHTML = `<div class="overflow-x-auto"><table class="w-full min-w-[1380px] text-[13px]"><thead><tr class="text-left text-xs text-mute">${TH.map((h, i) => `<th class="py-2 ${i === 0 ? 'pl-3 pr-1' : i === TH.length - 1 ? 'pl-2 pr-3 text-right' : 'px-2'} whitespace-nowrap font-medium">${h}</th>`).join('')}</tr></thead><tbody>${sl.map(row).join('')}</tbody></table></div>`;
    }
    const from = rows.length ? (st.page - 1) * PAGE + 1 : 0;
    $('#pager').innerHTML = st.loading || st.error ? '' : `<span>Showing ${from}–${Math.min(st.page * PAGE, rows.length)} of ${rows.length} clients</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${pages}</span><button class="ibtn disabled:opacity-40" data-act="next" aria-label="Next page" ${st.page >= pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    A.icons();
  }

  /* ----------------------------------------------------- whole-client view */
  const closeDetail = () => { const d = $('#detail'); if (d) d.remove(); st.cur = null; DET = null; document.body.classList.remove('overflow-hidden'); };
  const TABS = ['Overview', 'Communication', 'Campaigns', 'Leads', 'Creatives & approvals', 'Products & prices', 'Ad & social accounts'];
  const row2 = (l, v) => `<div class="grid grid-cols-[96px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${l}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
  const bar = (c) => { const p = c.budget ? Math.min(100, Math.round((c.spent / c.budget) * 100)) : 0; return `<div class="w-28"><div class="flex justify-between text-[11px] text-mute"><span>${L(c.spent)}</span><span>${p}%</span></div><div class="h-1.5 rounded-full bg-hov"><div class="h-1.5 rounded-full ${p >= 90 ? 'bg-[var(--red)]' : 'bg-brand'}" style="width:${p}%"></div></div></div>`; };
  const CHD = {
    meta: ['Meta (Facebook + Instagram ads)', 'megaphone', 'connectMeta', (c) => { const m = c.ch.meta; return `Ad account ${esc(m.acct || '-')} · ${esc(m.mode || '-')}${m.s === 'reconnect' ? ' · <b class="text-[var(--red)]">token expired</b>' : m.exp ? ` · token expires in ${m.exp} days` : m.s === 'ok' ? ' · no expiry' : ''}`; }],
    google: ['Google Ads', 'search', 'connectGoogle', (c) => `Customer ID ${esc(c.ch.google.cid || '-')}`],
    mc: ['Google Merchant Center', 'shopping-bag', 'connectMerchant', (c) => (c.ch.mc.s === 'ok' ? `Merchant ID ${esc(c.ch.mc.id)}` : 'Not linked. Only needed if the client sells products on a website.')],
    wa: ['WhatsApp Business', 'message-circle', 'connectWA', (c) => `Number ${esc(c.ch.wa.num || '-')}`],
    li: ['LinkedIn', 'linkedin', 'connectSocial', (c) => esc(c.ch.li.scope || 'Not connected')],
    ig: ['Instagram profile', 'instagram', 'connectSocial', (c) => esc(c.ch.ig.handle || 'Not connected')],
  };

  /* Communication timeline */
  const KEY = ['Requirement change', 'Commitment'];
  const days = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
  const ago = (i) => { const d = days(i, TODAY); return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago'; };
  const commState = (x) => (x.done ? ['Done', ''] : x.due && x.due < TODAY ? ['Overdue by ' + days(x.due, TODAY) + ' day' + (days(x.due, TODAY) > 1 ? 's' : ''), 'dn'] : x.due ? ['Due ' + fd(x.due), 'am'] : ['Open', 'am']);
  const comms = () => DET.comms.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const commMatch = (x) => { const q = st.cs.trim().toLowerCase(); return (!st.cf || x.type === st.cf) && (!q || [x.title, x.detail, x.change, x.by, x.via].some((v) => (v || '').toLowerCase().includes(q))); };
  const entry = (x) => {
    const [i, k] = CT[x.type] || ['message-square', '#888'], isC = x.type === 'Commitment', cs = isC ? commState(x) : null, dir = x.dir === 'in' ? 'From client' : x.dir === 'out' ? 'From us' : '';
    return `<li class="flex min-w-0 gap-3"><div class="flex flex-col items-center"><div class="ico" style="--k:${k}">${ic(i)}</div><div class="w-px flex-1 bg-[var(--line)]"></div></div>
      <div class="min-w-0 flex-1 pb-4"><div class="rounded-xl border border-line p-3 ${KEY.includes(x.type) ? 'border-l-4' : ''}" ${KEY.includes(x.type) ? `style="border-left-color:${k}"` : ''}>
        <div class="flex flex-wrap items-center gap-1.5"><span class="chip" style="background:color-mix(in srgb,${k} 14%,var(--card));color:${k}">${esc(x.type)}</span>${x.via ? chip('via ' + x.via, 'g') : ''}${cs ? chip(cs[0], cs[1]) : ''}<span class="ml-auto whitespace-nowrap text-xs text-mute">${x.date ? fdy(x.date) : ''}</span></div>
        <b class="mt-1.5 block break-words text-[13px]">${esc(x.title)}</b>
        <p class="mt-1 break-words text-[13px] text-mute">${esc(x.detail)}</p>
        ${x.change ? `<div class="mt-2 flex items-start gap-2 rounded-lg bg-soft px-2.5 py-1.5 text-[13px] font-medium"><span class="mt-0.5 text-[var(--or)]">${ic('arrow-right-left', 'h-3.5 w-3.5')}</span><span class="min-w-0 break-words">${esc(x.change)}</span></div>` : ''}
        <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-mute"><span>Logged by ${esc(x.by || '-')}</span>${dir ? `<span>${dir}</span>` : ''}${isC && !x.done ? `<button class="btn-o ml-auto" data-act="commdone" data-cid="${x.id}">${ic('check', 'h-3.5 w-3.5')}Mark as done</button>` : ''}</div>
      </div></div></li>`;
  };
  const tlList = () => {
    const all = comms(), rows = all.filter(commMatch);
    if (!all.length) return empty('No communication logged for this client yet. Log the first meeting, message or commitment.');
    if (!rows.length) return empty('Nothing matches this filter. Try another type or clear the search.');
    let out = '', m = '';
    rows.forEach((x) => { const mm = x.date ? new Date(x.date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : ''; if (mm !== m) { m = mm; out += `<li class="mb-2 mt-1 text-xs font-semibold text-mute">${mm}</li>`; } out += entry(x); });
    return `<ol class="list-none">${out}</ol>`;
  };
  const tlTab = (c) => {
    const all = comms(), open = all.filter((x) => x.type === 'Commitment' && !x.done), late = open.filter((x) => x.due && x.due < TODAY).length, last = all[0],
      stat = (l, v, sub = '') => `<div class="min-w-0 rounded-lg bg-bg p-2.5"><div class="truncate text-[11px] text-mute">${l}</div><div class="truncate text-base font-bold">${v}</div>${sub ? `<div class="truncate text-[11px] text-mute">${sub}</div>` : ''}</div>`,
      cnt = (t) => all.filter((x) => x.type === t).length,
      pill = (v, l, n) => `<button data-act="cf" data-t="${v}" aria-pressed="${st.cf === v}" class="shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${st.cf === v ? 'border-brand bg-brand text-white' : 'border-line text-mute hover:bg-hov hover:text-ink'}">${l}${n != null ? ` <span class="opacity-70">${n}</span>` : ''}</button>`;
    return `${head('Communication timeline', `<button class="btn-p" data-act="comm" data-id="${c.id}">${ic('plus', 'h-3.5 w-3.5')}Log communication</button>`)}
      <div class="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">${stat('Interactions', all.length)}${stat('Last contact', last && last.date ? ago(last.date) : '-', last ? esc(last.type) : '')}${stat('Open commitments', open.length, late ? late + ' overdue' : 'None overdue')}${stat('Requirement changes', cnt('Requirement change'))}</div>
      ${open.length ? `<div class="mb-3 rounded-xl border border-line p-3"><h4 class="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-mute">${ic('handshake', 'h-3.5 w-3.5')}Important commitments to follow up</h4><div class="space-y-1.5">${open.map((x) => { const s = commState(x); return `<div class="flex min-w-0 items-center gap-2 text-[13px]"><span class="min-w-0 flex-1 truncate"><b>${esc(x.title)}</b> <span class="text-xs text-mute">· ${x.dir === 'in' ? 'client to do' : 'we to do'}</span></span>${chip(s[0], s[1])}</div>`; }).join('')}</div></div>` : ''}
      <div class="mb-3 flex flex-wrap items-center gap-2"><label class="flex h-8 min-w-[160px] flex-1 items-center gap-2 rounded-lg border border-line px-2.5 text-mute">${ic('search', 'h-3.5 w-3.5 shrink-0')}<input id="tq" aria-label="Search communication" placeholder="Search messages, decisions, changes" value="${esc(st.cs)}" class="w-full min-w-0 bg-transparent text-xs text-ink outline-none"></label></div>
      <div class="mb-4 flex gap-1.5 overflow-x-auto pb-1">${pill('', 'All', all.length)}${Object.keys(CT).map((t) => pill(t, t, cnt(t))).join('')}</div>
      <div id="tl">${tlList()}</div>`;
  };

  const TAB = {
    Communication: tlTab,
    Overview: (c) => {
      const post = c.scope === POST, np = DET.prods.length,
        todo = [['Business profile added', true], ...(post ? [['LinkedIn page access granted', c.ch.li.s === 'ok']] : [['Meta connected', c.ch.meta.s === 'ok'], ['Google Ads connected', c.ch.google.s === 'ok'], ['Products added', np > 0]]), ['Service package set', !!c.plan]],
        list = (a) => a.map(([t, ok]) => `<div class="flex items-center gap-2 text-[13px] ${ok ? '' : 'text-mute'}"><span class="${ok ? 'text-[var(--grn)]' : 'text-mute'}">${ic(ok ? 'circle-check' : 'circle', 'h-4 w-4')}</span>${esc(t)}</div>`).join('');
      return `<div class="grid gap-4 sm:grid-cols-2"><div><h3 class="mb-1 text-xs font-semibold text-mute">Details</h3><div class="divide-y divide-line">${row2('Service scope', esc(c.scope))}${row2('Package', esc(c.plan) + (c.fee != null ? ` (${inr(c.fee)}/month)` : ''))}${row2('Client since', esc(c.since))}${row2('Contact', esc(c.contact || '-'))}${row2('Phone', esc(c.phone))}${row2('Email', esc(c.email || '-'))}${row2('Website', esc(c.website))}</div>
      <h3 class="mb-1 mt-4 text-xs font-semibold text-mute">Billing</h3><div class="divide-y divide-line">${row2('Monthly fee', c.fee != null ? inr(c.fee) + ' + 18% GST' : '-')}${row2('Collected by', esc(c.pay))}${row2('Next invoice', esc(c.nextInvoice))}${row2('Pending', c.pending ? inr(c.pending) : 'None')}</div><div class="mt-2">${add('payLink', 'Send payment link', c, 'send')}</div></div>
      <div class="space-y-4"><div><h3 class="mb-1 text-xs font-semibold text-mute">Team</h3><div class="divide-y divide-line">${row2('Manager', esc(c.manager || '-'))}${row2('Ads manager', esc(c.ads || '-'))}${row2('Designer', esc(c.designer || '-'))}</div></div>
      <div><h3 class="mb-2 text-xs font-semibold text-mute">Onboarding</h3><div class="space-y-1.5">${list(todo)}</div></div>
      ${c.docs.length ? `<div><h3 class="mb-2 text-xs font-semibold text-mute">Documents</h3><div class="space-y-1.5">${list(c.docs)}</div></div>` : ''}</div></div>`;
    },
    Campaigns: (c) => (c.scope === POST ? note('Posting-only client. Posts go through Creatives & approvals, so there are no ad campaigns here.') : head('Campaigns', add('campaign', 'New campaign', c) + add('googleAd', 'Run Google ad', c, 'search') + add('waCampaign', 'Run WhatsApp campaign', c, 'message-circle'))) +
      tbl(['Campaign', 'Platform', 'Objective', 'Budget used', 'Leads', 'Schedule', 'Status'], DET.camps.map((x) => [`<b>${esc(x.name)}</b>`, nc(esc(x.platform)), esc(x.objective), bar(x), x.leads, `<span class="whitespace-nowrap text-xs">${fd(x.start)} – ${fd(x.end)}</span>`, sc(x.status)]), 760, 'No campaigns yet.'),
    Leads: (c) => (c.scope === POST ? note('Posting-only client. Leads are not tracked here.') : head('Leads', add('lead', 'Add lead', c))) + tbl(['Name', 'Campaign', 'Source', 'Interest', 'Status', 'Owner', 'Value', 'Received'], DET.leads.map((x) => [`<b>${esc(x.name)}</b>`, esc(x.campaign), nc(esc(x.source)), chip(x.rating, x.rating === 'Hot' ? 'dn' : x.rating === 'Warm' ? 'am' : 'g'), sc(x.status), x.owner ? esc(x.owner) : '<span class="text-mute">Unassigned</span>', nc(L(x.value)), nc(fd(x.created))]), 780, 'No leads yet.'),
    'Creatives & approvals': (c) => { const n = DET.crs.filter((x) => x.status === 'Outdated').length;
      return (n ? `<div class="mb-3 flex items-center gap-2 rounded-xl bg-[var(--redbg)] px-3 py-2 text-[13px] text-[var(--red)]">${ic('alert-triangle')}<span><b>${n} creative${n > 1 ? 's' : ''} use an old price.</b> Designer tasks are created; upload revised versions for approval.</span></div>` : '') +
        head('Creatives & approvals', add('creative', 'Upload creative', c)) + tbl(['Creative', 'Format', 'Version', 'Campaign', 'Approval', 'Waiting'], DET.crs.map((x) => [`<b>${esc(x.title)}</b>`, esc(x.format), 'v' + x.v, esc(x.campaign || '-'), sc(x.status), x.status === 'Waiting for approval' ? (x.days ? x.days + ' day' + (x.days > 1 ? 's' : '') : 'Today') : '-']), 640, 'No creatives yet.'); },
    'Products & prices': (c) => head('Products & prices', add('product', 'Add product', c)) + prodTable(c, DET.prods),
    'Ad & social accounts': (c) => `<div class="grid gap-3 sm:grid-cols-2">${Object.entries(CHD).map(([k, [n, i, f, info]]) => { const s = c.ch[k].s;
      return `<div class="min-w-0 rounded-xl border border-line p-3"><div class="flex items-center gap-2"><div class="ico">${ic(i)}</div><b class="min-w-0 flex-1 truncate text-[13px]">${n}</b>${s === 'ok' ? chip('Connected') : s === 'reconnect' ? chip('Reconnect', 'dn') : chip('Not connected', 'g')}</div>
        <p class="mt-2 break-words text-xs text-mute">${info(c)}</p><button class="${s === 'ok' ? 'btn-o' : 'btn-p'} mt-3" data-act="connect" data-id="${c.id}" data-ch="${k}">${s === 'ok' ? 'Update' : s === 'reconnect' ? 'Reconnect' : 'Connect'}</button></div>`; }).join('')}</div>
      <p class="mt-3 text-xs text-mute">Clients never share passwords. They log in on Meta or Google's own screen, or add our Business Manager or manager account as a partner.</p>`,
  };

  /* Fetch everything for one client, then paint */
  async function openDetail(id, tab) {
    const listC = find(id); if (!listC) return;
    const g = (p) => K.get(`/clients/${id}/${p}`, { page: 0, size: 500 });
    const [cr, ca, le, cs, pr, co] = await Promise.allSettled([K.get(`/clients/${id}`), g('campaigns'), g('leads'), g('creatives'), g('products'), g('communications')]);
    const pick = (r, fn) => (r.status === 'fulfilled' ? listOf(r.value).map(fn) : []);
    let c = listC;
    if (cr.status === 'fulfilled' && cr.value) { c = normClient(cr.value); if (!(cr.value.channels || cr.value.accounts || cr.value.connections)) c.ch = listC.ch; if (!(cr.value.stats || cr.value.summary)) c.stats = listC.stats; }
    DET = { c, camps: pick(ca, normCamp), leads: pick(le, normLead), crs: pick(cs, normCr), prods: pick(pr, normProd), comms: pick(co, normComm) };
    const bad = [ca, le, cs, pr, co].filter((r) => r.status === 'rejected');
    if (bad.length) K.showError(bad[0].reason);
    st.cur = c.id; if (tab) st.tab = tab;
    paint();
  }
  const reloadDetail = () => (st.cur ? openDetail(st.cur) : Promise.resolve());

  function paint() {
    if (!DET) return;
    const c = DET.c, old = $('#detail .scr'), keep = old ? old.scrollTop : 0, keepId = st.cur;
    const d = $('#detail'); if (d) d.remove(); st.cur = keepId;
    const spend = DET.camps.reduce((t, x) => t + x.spent, 0), leadN = DET.camps.reduce((t, x) => t + x.leads, 0), out = DET.crs.filter((x) => x.status === 'Outdated').length;
    const stat = (l, v) => `<div class="ov-stat"><small>${l}</small><b>${v}</b></div>`;
    const N = { Communication: DET.comms.length, Campaigns: DET.camps.length, Leads: DET.leads.length, 'Creatives & approvals': DET.crs.length, 'Products & prices': DET.prods.length };
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<aside role="dialog" aria-modal="true" aria-label="Client details" class="ov-box wide">
      <div class="ov-h"><div class="av h-10 w-10 text-xs">${esc(AV(c.name))}</div><div class="min-w-0 flex-1"><h2>${esc(c.name)}</h2><span class="block truncate text-xs text-mute">${esc(c.ind)} · ${esc(c.scope)} · ${esc(c.plan)} · ${esc(c.manager)}</span></div>${sc(c.status)}<button data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-stats">${stat('Campaigns', DET.camps.length)}${stat('Ad spend', L(spend))}${stat('Leads', leadN)}${stat('Products', DET.prods.length)}${stat('Outdated creatives', out)}${stat('Pending payment', c.pending ? inr(c.pending) : 'None')}</div>
      <div role="tablist" class="ov-tabs">${TABS.map((t) => `<button role="tab" aria-selected="${st.tab === t}" data-act="tab" data-tab="${t}" class="ov-tab">${t}${N[t] ? `<small>${N[t]}</small>` : ''}</button>`).join('')}</div>
      <div class="scr ov-b">${TAB[st.tab](c)}</div>
      <div class="ov-ft start"><button class="btn-p" data-act="edit" data-id="${c.id}">${ic('pencil', 'h-3.5 w-3.5')}Edit</button><button class="btn-o" data-act="team" data-id="${c.id}">${ic('users', 'h-3.5 w-3.5')}Assign team</button><button class="btn-o" data-act="invite" data-id="${c.id}">${ic('mail', 'h-3.5 w-3.5')}Invite</button><button class="btn-o ml-auto" data-act="toggle" data-id="${c.id}">${c.status === 'Active' ? 'Deactivate' : 'Activate'}</button></div></aside>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
    $('#detail .scr').scrollTop = keep;
  }

  /* Log communication form (built here, so modals.js needs no change) */
  const commForm = (c) => {
    const old = $('#commform'); if (old) old.remove();
    const lab = (l, body, req, id = '', full = true) => `<label ${id ? `id="${id}"` : ''} class="ov-f ${full ? 'full' : ''}"><span class="ov-l">${l}${req ? ' <b>*</b>' : ''}</span>${body}</label>`;
    const me = K.me().name, team = (A.team && A.team.length ? A.team : [me]);
    const sel = (n, o, v) => `<select name="${n}" class="fld">${o.map((y) => `<option ${y === v ? 'selected' : ''}>${esc(y)}</option>`).join('')}</select>`;
    const el = document.createElement('div');
    el.id = 'commform'; el.className = 'ov'; el.style.zIndex = 55;
    el.innerHTML = `<form role="dialog" aria-modal="true" aria-label="Log communication" class="ov-box">
      <div class="ov-h"><h2>Log communication · ${esc(c.name)}</h2><button type="button" data-cclose aria-label="Close" class="ov-x">${ic('x')}</button></div>
      <div class="ov-b"><div class="ov-grid">
        ${lab('Type', sel('type', Object.keys(CT), 'Meeting'), 1, '', false)}${lab('Date', `<input name="date" type="date" required value="${TODAY}" class="fld">`, 1, '', false)}
        ${lab('Through', sel('via', ['', 'WhatsApp', 'Email', 'Call', 'Meeting'], ''), 0, 'f-via', false)}${lab('Logged by', sel('by', team, team.includes(me) ? me : team[0]), 0, '', false)}
        ${lab('Summary line', `<input name="title" required class="fld" placeholder="e.g. Client asked to increase budget">`, 1)}
        ${lab('Details: what was said or agreed', `<textarea name="detail" rows="3" required class="fld"></textarea>`, 1)}
        ${lab('What changed', `<input name="change" class="fld" placeholder="e.g. Budget ₹2.5L → ₹3L">`, 0, 'f-change')}
        ${lab('Due date', `<input name="due" type="date" class="fld">`, 0, 'f-due', false)}</div></div>
      <div class="ov-ft"><button type="button" data-cclose class="ov-no">Cancel</button><button class="ov-ok">Save to timeline</button></div></form>`;
    const fm = el.querySelector('form'), sync = () => { const t = fm.elements.type.value; $('#f-via').style.display = ['Meeting', 'WhatsApp', 'Email'].includes(t) ? 'none' : ''; $('#f-change').style.display = t === 'Requirement change' ? '' : 'none'; $('#f-due').style.display = t === 'Commitment' ? '' : 'none'; };
    document.body.append(el); sync();
    fm.elements.type.addEventListener('change', sync);
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-cclose]')) el.remove(); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); el.remove(); } });
    fm.addEventListener('submit', async (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(fm));
      try {
        await K.post(`/clients/${c.id}/communications`, { type: enumOf(d.type), via: d.via || null, date: d.date, title: d.title, detail: d.detail, loggedBy: d.by, loggedById: userId(d.by), change: d.type === 'Requirement change' ? d.change || null : null, dueDate: d.type === 'Commitment' ? d.due || null : null });
        el.remove(); st.cf = ''; st.cs = ''; st.tab = 'Communication'; A.toast('Saved to the communication timeline'); await reloadDetail();
      } catch (err) { fail(err); }
    });
    A.icons(); fm.elements.title.focus();
  };

  /* ----------------------------------------------------------------- clicks */
  const findProd = (pid, cid) => (DET && DET.prods.find((p) => p.id === +pid)) || (PC[cid] || []).find((p) => p.id === +pid);
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, c = find(b.dataset.id);
    try {
      if (a === 'view') { st.cf = ''; st.cs = ''; await openDetail(+b.dataset.id, 'Overview'); }
      else if (a === 'comm' && c) commForm(c);
      else if (a === 'cf') { st.cf = b.dataset.t; paint(); }
      else if (a === 'commdone') { await K.patch(`/communications/${b.dataset.cid}/done`, { done: true }); A.toast('Commitment marked as done'); await reloadDetail(); }
      else if (a === 'tab') { st.tab = b.dataset.tab; paint(); }
      else if (a === 'expand' && c) {
        if (st.open.has(c.id)) st.open.delete(c.id); else { st.open.add(c.id); if (!PC[c.id]) { render(); await loadProducts(c.id); } }
        render();
      }
      else if (a === 'price') {
        const p = findProd(b.dataset.pid, b.dataset.cid), cl = find(b.dataset.cid); if (!p) return;
        A.openForm('price', { id: p.id, cid: +b.dataset.cid, product: `${p.name} (${cl ? cl.name : ''})`, current: p.offer ? `${inr(p.price)} (offer ${inr(p.offer)})` : inr(p.price), price: p.price, offer: p.offer || '', impact: 'Creatives using this product will be marked outdated and a task will be created for the designer.' });
      }
      else if (a === 'connect' && c) { const k = b.dataset.ch; A.openForm(CHD[k][2], { client: c.name, platform: k === 'ig' ? 'Instagram' : 'LinkedIn' }); }
      else if (a === 'edit' && c) A.openForm('clientEdit', c);
      else if (a === 'team' && c) A.openForm('team', { id: c.id, client: c.name, manager: c.manager, ads: c.ads, designer: c.designer });
      else if (a === 'invite' && c) A.openForm('invite', { client: c.name, email: c.email });
      else if (a === 'toggle' && c) {
        const next = c.status === 'Active' ? 'INACTIVE' : 'ACTIVE';
        await K.patch(`/clients/${c.id}/status`, { status: next }); A.toast(`${c.name} is now ${next.toLowerCase()}`);
        await loadAll(); render(); await reloadDetail();
      }
      else if (a === 'prev') { st.page--; render(); } else if (a === 'next') { st.page++; render(); }
      else if (a === 'retry') refresh();
      else if (a === 'clear') { Object.assign(st, { q: '', s: '', p: '', m: '', page: 1 }); $('#q').value = ''; ['fs', 'fp', 'fm'].forEach((i) => ($('#' + i).value = '')); render(); }
    } catch (err) { fail(err); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) closeDetail(); });
  document.addEventListener('input', (e) => { if (e.target.id !== 'tq' || !DET) return; st.cs = e.target.value; $('#tl').innerHTML = tlList(); A.icons(); });

  /* toolbar */
  const bind = (id, key, ev = 'change') => $(id).addEventListener(ev, (e) => { st[key] = e.target.value; st.page = 1; render(); });
  bind('#q', 'q', 'input'); bind('#fs', 's'); bind('#fp', 'p'); bind('#fm', 'm'); bind('#so', 'so');
  $('#vt').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; render(); } };
  $('#xp').onclick = () => { st.all = !st.all; render(); if (st.all) filtered().slice((st.page - 1) * PAGE, st.page * PAGE).forEach(async (c) => { if (!PC[c.id]) { try { await loadProducts(c.id); render(); } catch (e) { fail(e); } } }); };

  /* ------------------------------------------------------------ saved forms */
  const CH_SEG = { connectMeta: 'meta', connectGoogle: 'google', connectMerchant: 'merchant-center', connectWA: 'whatsapp' };
  document.addEventListener('form:saved', async ({ detail: { key, data, vals } }) => {
    const cl = byName(data.client) || (st.cur ? find(st.cur) : null);
    try {
      if (key === 'client') {
        await K.post('/clients', { name: data.name, contactName: data.contact || null, plan: enumOf(data.plan), managerId: userId(data.manager), manager: data.manager, serviceScope: enumOf(data.scope || FULL), phone: data.phone || null, email: data.email, website: data.website || null });
        st.so = 'new'; $('#so').value = 'new'; A.toast('Client created');
      } else if (key === 'clientEdit') {
        const c = find(vals.id); if (!c) return;
        await K.put(`/clients/${c.id}`, { name: data.name ?? c.name, industry: data.ind ?? c.ind, contactName: data.contact ?? c.contact, plan: enumOf(data.plan ?? c.plan), phone: data.phone ?? c.phone, email: data.email ?? c.email, website: data.website ?? c.website, serviceScope: enumOf(data.scope ?? c.scope), managerId: userId(data.manager ?? c.manager) });
        A.toast('Client updated');
      } else if (key === 'team') {
        const c = byName(data.client); if (!c) return;
        await K.put(`/clients/${c.id}/team`, { managerId: userId(data.manager), adsManagerId: userId(data.ads), designerId: userId(data.designer) }); A.toast('Team updated');
      } else if (key === 'payLink') { if (!cl) return; await K.post(`/clients/${cl.id}/payment-link`, data); A.toast('Payment link sent'); }
      else if (key === 'invite') { if (!cl) return; await K.post(`/clients/${cl.id}/invite`, { email: data.email }); A.toast('Invite sent'); }
      else if (/^connect/.test(key)) {
        if (!cl) return;
        const seg = CH_SEG[key] || (data.platform === 'LinkedIn' ? 'linkedin' : 'instagram');
        await K.put(`/clients/${cl.id}/channels/${seg}`, data); A.toast('Connection saved');
      } else if (['campaign', 'googleAd', 'waCampaign'].includes(key)) {
        if (!cl) return;
        const pf = key === 'googleAd' ? 'Google Ads' : key === 'waCampaign' ? 'WhatsApp' : data.platform, need = key === 'googleAd' ? ['google', 'Google Ads'] : key === 'waCampaign' ? ['wa', 'WhatsApp Business'] : null;
        await K.post(`/clients/${cl.id}/campaigns`, { name: data.name, platform: pf, objective: enumOf(data.objective || 'Leads'), budget: +data.budget || 0, startDate: data.start || null, endDate: data.end || null, type: enumOf(key) });
        if (need && cl.ch[need[0]].s !== 'ok') A.toast(`Saved as draft. Connect ${need[1]} for this client before publishing.`); else A.toast('Campaign saved');
      } else if (key === 'lead') { if (!cl) return; await K.post(`/clients/${cl.id}/leads`, { name: data.name, campaign: data.campaign, source: data.source, rating: enumOf(data.rating), ownerId: data.owner === 'Unassigned' ? null : userId(data.owner), owner: data.owner === 'Unassigned' ? null : data.owner, value: +data.value || 0 }); A.toast('Lead added'); }
      else if (key === 'creative') { if (!cl) return; await K.post(`/clients/${cl.id}/creatives`, { title: data.title, format: enumOf(data.format) }); A.toast('Creative sent for approval'); }
      else if (key === 'product') { if (!cl) return; await K.post(`/clients/${cl.id}/products`, { name: data.name, type: enumOf(data.type), unit: data.unit, price: +data.price || 0, offerPrice: +data.offer || null }); delete PC[cl.id]; A.toast('Product added'); }
      else if (key === 'price') {
        const np = +data.price, no = +data.offer || 0;
        if (!(np > 0) || (no && no >= np)) { A.toast('Price not updated: enter a valid price and an offer below it'); return; }
        const r = await K.patch(`/products/${vals.id}/price`, { price: np, offerPrice: no || null, reason: data.reason, syncMode: data.sync });
        const n = r && (r.creativesFlagged ?? r.outdatedCreatives);
        A.toast(n != null ? `Price updated. ${n} creative${n === 1 ? '' : 's'} flagged outdated` : 'Price updated');
        if (vals.cid) delete PC[vals.cid];
      } else return;
      await loadAll();
      if (st.cur) { await reloadDetail(); }
      st.open.forEach((id) => { if (!PC[id]) loadProducts(id).then(render).catch(fail); });
      render();
      if (!st.cur && cl && ['campaign', 'googleAd', 'waCampaign', 'lead', 'creative', 'product'].includes(key)) {
        const tab = { campaign: 'Campaigns', googleAd: 'Campaigns', waCampaign: 'Campaigns', lead: 'Leads', creative: 'Creatives & approvals', product: 'Products & prices' }[key];
        await openDetail(cl.id, tab);
      }
    } catch (err) { fail(err); }
  });

  /* ------------------------------------------------------------------- init */
  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  render();
  (async () => { await refresh(); await loadStaff(); })();
})();