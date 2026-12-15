/* Invoices & payments page. All data comes from the backend (Spring Boot, port 8099). No sample data.

   Endpoints used
     GET  /api/invoices?clientId&docType&status&q&from&to&page&size   list (server paging and filters)
     GET  /api/invoices/stats?clientId                                  KPI cards
     POST /api/invoices                                                 create invoice or proforma
     GET  /api/invoices/{id}            PUT /api/invoices/{id}          view / edit
     POST /api/invoices/{id}/send       POST /api/invoices/{id}/cancel
     POST /api/invoices/{id}/payments   POST /api/invoices/{id}/payment-link
     GET  /api/invoices/{id}/pdf
     POST /api/proformas/{id}/convert
     GET  /api/clients?size=500                                         client dropdown (ASSUMED path, see CFG.clientsPath)

   If a field name on your DTOs differs, change it in ONE place: norm() (responses) or the `body` objects (requests). */
(function () {
  'use strict';
  const A = window.AdDesk || {};

  /* ---------- Config ---------- */
  const CFG = {
    base: window.API_BASE || 'http://localhost:8099',
    clientsPath: '/api/clients',
    page: 8,
    loginPath: '/api/auth/login',            /* change if your login endpoint is different */
    ownKey: 'crm_invoices_token',            /* token saved by the login box below */
    token: () => localStorage.getItem(CFG.ownKey) || scanJwt(),
  };
  /* Finds a JWT in localStorage / sessionStorage, even when it is stored inside a JSON object */
  const JWT_RE = /^eyJ[\w-]+\.[\w-]+\.[\w-]+$/;
  function findJwt(v, depth = 0) {
    if (typeof v === 'string') {
      if (JWT_RE.test(v)) return v;
      if (depth < 2 && /^\s*[[{]/.test(v)) { try { return findJwt(JSON.parse(v), depth + 1); } catch (e) { /* not json */ } }
      return '';
    }
    if (v && typeof v === 'object' && depth < 4) { for (const k in v) { const r = findJwt(v[k], depth + 1); if (r) return r; } }
    return '';
  }
  function scanJwt() {
    for (const s of [localStorage, sessionStorage]) {
      for (let i = 0; i < s.length; i++) { if (s.key(i) === CFG.ownKey) continue; const t = findJwt(s.getItem(s.key(i))); if (t) return t; }
    }
    return '';
  }
  const DOC = { inv: 'INVOICE', pro: 'PROFORMA' };                         /* InvoiceDocType */
  const TAB_STATUS = { Draft: 'DRAFT', Sent: 'SENT', 'Partially paid': 'PARTIALLY_PAID', Overdue: 'OVERDUE', Paid: 'PAID', Cancelled: 'CANCELLED' }; /* InvoiceStatus */
  const STATUS = { DRAFT: 'Draft', SENT: 'Sent', PARTIALLY_PAID: 'Partially paid', PARTIAL: 'Partially paid', PAID: 'Paid', OVERDUE: 'Overdue', CANCELLED: 'Cancelled', CANCELED: 'Cancelled', CONVERTED: 'Converted' };
  const MODES = [['UPI', 'UPI'], ['BANK_TRANSFER', 'Bank transfer'], ['CASH', 'Cash'], ['CHEQUE', 'Cheque'], ['CARD', 'Card'], ['OTHER', 'Other']];
  const REASONS = ['Wrong amount', 'Duplicate invoice', 'Client request', 'Service not delivered', 'Other'];

  /* ---------- Helpers ---------- */
  const $ = (s) => document.querySelector(s), $n = (s) => $(s) || document.createElement('div');
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const icons = () => { if (A.icons) A.icons(); else if (window.lucide) window.lucide.createIcons(); };
  const toast = (m) => (A.toast ? A.toast(m) : console.log(m));
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(4, '0');
  const num = (v, d = 0) => (v == null || v === '' || isNaN(+v) ? d : +v);
  const pick = (o, ...k) => { if (!o) return undefined; for (const key of k) if (o[key] != null) return o[key]; };
  const inr = (n) => '₹' + Math.round(num(n)).toLocaleString('en-IN');
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const TODAY = iso(new Date());
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const dt = (v) => new Date(String(v).length === 10 ? v + 'T00:00:00' : v);
  const fmt = (v, o) => { if (!v) return '-'; const d = dt(v); return isNaN(d) ? '-' : d.toLocaleDateString('en-IN', o); };
  const fd = (v) => fmt(v, { day: 'numeric', month: 'short', year: 'numeric' });
  const fs = (v) => fmt(v, { day: 'numeric', month: 'short' });
  const days = (a, b) => Math.round((new Date(String(a).slice(0, 10) + 'T00:00:00') - new Date(String(b).slice(0, 10) + 'T00:00:00')) / 864e5);
  const gstOf = (g) => (g === 'No GST' ? 0 : parseInt(g, 10));
  const gstOpts = ['18%', '12%', '5%', 'No GST'];

  /* ---------- API ---------- */
  async function http(path, { method = 'GET', body, params, raw } = {}) {
    const url = new URL(CFG.base + path);
    Object.entries(params || {}).forEach(([k, v]) => { if (v !== '' && v != null) url.searchParams.set(k, v); });
    const send = () => {
      const headers = { Accept: 'application/json' };
      const t = CFG.token(); if (t) headers.Authorization = 'Bearer ' + t;
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      return fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
    };
    let res;
    try {
      res = await send();
      if (res.status === 401) { localStorage.removeItem(CFG.ownKey); await ensureLogin(); res = await send(); }
    } catch (e) {
      if (!(e instanceof TypeError)) throw e;
      throw new Error('Cannot reach the server at ' + CFG.base + '. Is the backend running and CORS enabled?');
    }
    if (raw) { if (!res.ok) throw new Error(await errText(res)); return res; }
    const j = await res.json().catch(() => null);
    if (!res.ok || (j && j.success === false)) {
      console.error('API error', method, path, res.status, { sent: body, response: j });
      const det = [j && j.errors, j && j.fieldErrors, j && j.details, j && j.data].map((d) => {
        if (!d) return '';
        if (typeof d === 'string') return d;
        if (Array.isArray(d)) return d.map((e) => (typeof e === 'string' ? e : [e.field, e.defaultMessage || e.message].filter(Boolean).join(': '))).join('; ');
        if (typeof d === 'object') return Object.entries(d).map(([k, v]) => k + ': ' + (typeof v === 'string' ? v : JSON.stringify(v))).join('; ');
        return '';
      }).find(Boolean);
      const msg = j && (j.message || j.error);
      const base = msg || (res.status === 401 ? 'Please log in again' : res.status === 403 ? 'You do not have permission to do this' : 'Request failed (' + res.status + ')');
      throw new Error(det && det !== base ? base + ' (' + det + ')' : base);
    }
    return j && typeof j === 'object' && 'data' in j ? j.data : j;
  }
  /* Login box. Several requests can fail at once, so they all wait for the same login. */
  let loginP = null;
  function ensureLogin() {
    if (loginP) return loginP;
    loginP = new Promise((resolve, reject) => {
      const inp = 'h-9 w-full rounded-lg border border-line bg-card px-2.5 text-[13px] text-ink outline-none mt-1';
      const el = document.createElement('div');
      el.id = 'loginbox'; el.className = 'ov'; el.style.zIndex = 80;
      el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Log in" class="ov-box" style="max-width:380px">
        <div class="ov-h"><h2>Log in to continue</h2></div>
        <div class="ov-b space-y-3"><p class="text-xs text-mute">Your session is missing or expired.</p>
          <label class="block text-xs font-medium text-mute">Email<input name="u" type="text" autocomplete="username" class="${inp}"></label>
          <label class="block text-xs font-medium text-mute">Password<input name="p" type="password" autocomplete="current-password" class="${inp}"></label>
          <p id="lgerr" class="hidden text-xs font-medium text-[var(--red)]"></p></div>
        <div class="ov-ft"><button class="ov-no" data-lg="cancel">Cancel</button><button class="ov-ok" data-lg="ok">Log in</button></div></div>`;
      const done = (fn, arg) => { el.remove(); loginP = null; if (!$('#detail') && !$('#mf')) document.body.classList.remove('overflow-hidden'); fn(arg); };
      const submit = async () => {
        const u = el.querySelector('[name=u]').value.trim(), p = el.querySelector('[name=p]').value, m = el.querySelector('#lgerr'), b = el.querySelector('[data-lg=ok]');
        m.classList.add('hidden');
        if (!u || !p) { m.textContent = 'Enter email and password'; m.classList.remove('hidden'); return; }
        b.disabled = true; b.textContent = 'Please wait…';
        try {
          const r = await fetch(CFG.base + CFG.loginPath, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email: u, username: u, password: p }) });
          const j = await r.json().catch(() => null), t = findJwt(j);
          if (!r.ok || !t) throw new Error((j && (j.message || j.error)) || (r.ok ? 'Login worked but no token was found in the response' : 'Login failed (' + r.status + ')'));
          localStorage.setItem(CFG.ownKey, t); done(resolve);
        } catch (e) {
          b.disabled = false; b.textContent = 'Log in';
          m.textContent = e instanceof TypeError ? 'Cannot reach ' + CFG.base + CFG.loginPath : e.message; m.classList.remove('hidden');
        }
      };
      el.addEventListener('click', (e) => { const b = e.target.closest('[data-lg]'); if (!b) return; if (b.dataset.lg === 'ok') submit(); else done(reject, new Error('Login cancelled')); });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      document.body.append(el); document.body.classList.add('overflow-hidden'); el.querySelector('[name=u]').focus();
    });
    return loginP;
  }
  async function errText(res) { const j = await res.json().catch(() => null); return (j && (j.message || j.error)) || 'Request failed (' + res.status + ')'; }
  const unpage = (p) => {
    const rows = Array.isArray(p) ? p : pick(p, 'content', 'items', 'data') || [];
    const total = num(pick(p, 'totalElements', 'total'), rows.length);
    return { rows, total, pages: Math.max(1, num(pick(p, 'totalPages'), Math.ceil(total / CFG.page))) };
  };

  /* ---------- Response -> view model (change field names here if your DTOs differ) ---------- */
  function norm(r) {
    const pro = /^PRO/i.test(String(pick(r, 'docType', 'type', 'documentType') || ''));
    let s = STATUS[String(pick(r, 'status') || '').toUpperCase().replace(/[\s-]/g, '_')] || 'Sent';
    const convertedTo = pick(r, 'convertedInvoiceNumber', 'convertedToNumber', 'convertedInvoiceId', 'convertedTo');
    if (pro && s !== 'Cancelled') s = convertedTo || s === 'Converted' ? 'Converted' : 'Proforma';
    const items = (pick(r, 'items', 'lineItems') || []).map((i) => ({ desc: pick(i, 'description', 'desc', 'name') || '', qty: num(pick(i, 'quantity', 'qty')), rate: num(pick(i, 'unitPrice', 'rate', 'price')), gst: num(pick(i, 'gstPercent', 'gstRate')) }));
    const pays = (pick(r, 'payments') || []).map((p) => ({ date: pick(p, 'paymentDate', 'date', 'paidOn'), amount: num(pick(p, 'amount')), mode: String(pick(p, 'mode', 'paymentMode', 'method') || '').replace(/_/g, ' '), ref: pick(p, 'reference', 'referenceNo', 'ref') || '' }));
    const sub = num(pick(r, 'subtotal', 'subTotal'), items.reduce((t, i) => t + i.qty * i.rate, 0));
    const gst = num(pick(r, 'gstPercent', 'gstRate', 'taxPercent', 'gst'), items[0] ? items[0].gst : 0);
    const tax = num(pick(r, 'gstAmount', 'taxAmount', 'tax'), (sub * gst) / 100);
    const total = num(pick(r, 'total', 'totalAmount', 'grandTotal'), sub + tax);
    const tds = num(pick(r, 'tdsAmount'));
    const paid = num(pick(r, 'paidAmount', 'amountPaid', 'totalPaid'), pays.reduce((t, p) => t + p.amount, 0));
    const bal = num(pick(r, 'balance', 'balanceDue', 'balanceAmount', 'outstanding'), pro || s === 'Cancelled' ? 0 : Math.max(total - tds - paid, 0));
    const c = r.client;
    return {
      id: r.id, pro, status: s,
      no: String(pick(r, 'number', 'invoiceNumber', 'invoiceNo', 'documentNumber') || (pro ? 'PI-' : 'INV-') + pad(r.id)),
      clientId: pick(r, 'clientId') != null ? pick(r, 'clientId') : c && c.id,
      client: pick(r, 'clientName') || (c && (c.name || c.businessName)) || (typeof c === 'string' ? c : ''),
      issued: pick(r, 'issueDate', 'issuedDate', 'issuedOn', 'createdDate'), due: pick(r, 'dueDate', 'validTill', 'due'),
      items, sub, gst, tax, total, tds, paid, bal, pays, note: pick(r, 'notes', 'note') || '',
      links: (pick(r, 'paymentLinks') || []).map((l) => ({ url: pick(l, 'url', 'shortUrl', 'paymentLink', 'link'), amount: num(pick(l, 'amount')), status: String(pick(l, 'status') || 'Created') })),
      log: (pick(r, 'activity', 'activities', 'history', 'log') || []).map((a) => ({ who: pick(a, 'by', 'user', 'actor', 'createdBy') || '', text: pick(a, 'message', 'text', 'action', 'description') || '', when: pick(a, 'at', 'createdAt', 'when', 'date') })),
      fromPro: pick(r, 'convertedFromNumber', 'proformaNumber', 'sourceProformaNumber') || '', convertedTo: convertedTo ? String(convertedTo) : '',
    };
  }
  const owing = (x) => !x.pro && ['Sent', 'Partially paid', 'Overdue'].includes(x.status);

  /* ---------- State ---------- */
  const st = { tab: 'All', q: '', c: '', from: '', to: '', page: 1, rows: [], total: 0, pages: 1, stats: null, clients: [], loading: true, view: 'table', narrow: false };
  let cur = null, seq = 0;
  const linkCache = {};
  const params = () => ({ clientId: st.c, docType: st.tab === 'Proforma' ? DOC.pro : DOC.inv, status: TAB_STATUS[st.tab] || '', q: st.q.trim(), from: st.from, to: st.to });

  async function load() {
    const my = ++seq; st.loading = true; render();
    const p = params();
    const [list, stats] = await Promise.all([
      http('/api/invoices', { params: { ...p, page: st.page - 1, size: CFG.page } }).catch((e) => { toast(e.message); return null; }),
      http('/api/invoices/stats', { params: { clientId: st.c } }).catch(() => null),
    ]);
    if (my !== seq) return;
    if (list) { const u = unpage(list); st.rows = u.rows.map(norm); st.total = u.total; st.pages = u.pages; if (st.page > st.pages) { st.page = st.pages; return load(); } }
    else { st.rows = []; st.total = 0; st.pages = 1; }
    st.stats = stats; st.loading = false; render();
  }
  async function loadClients() {
    try {
      const rows = unpage(await http(CFG.clientsPath, { params: { page: 0, size: 500 } })).rows
        .map((c) => ({ id: c.id, name: pick(c, 'name', 'businessName', 'companyName', 'clientName') || '' }));
      st.clients = rows; A.clients = rows.map((c) => c.name);
      $n('#fc').innerHTML = '<option value="">All clients</option>' + rows.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
    } catch (e) { toast('Could not load clients: ' + e.message); }
  }

  /* ---------- List UI ---------- */
  const SS = { Paid: '', Converted: '', Proforma: 'background:var(--soft);color:var(--or)', Sent: 'background:var(--soft);color:var(--or)', 'Partially paid': 'am', Overdue: 'dn', Draft: 'g', Cancelled: 'g' };
  const chip = (s) => { const v = SS[s]; return v === 'am' || v === 'dn' ? `<span class="chip whitespace-nowrap ${v}">${s}</span>` : `<span class="chip whitespace-nowrap" ${v === 'g' ? 'style="background:var(--hover);color:var(--mute)"' : v ? `style="${v}"` : ''}>${s}</span>`; };
  const ib = (act, id, icon, lbl) => `<button class="ibtn" data-act="${act}" data-id="${esc(id)}" aria-label="${lbl}" title="${lbl}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const actions = (x) => ib('view', x.id, 'eye', 'View') + (x.status === 'Proforma' ? ib('convert', x.id, 'file-check', 'Convert to invoice') : '') + (owing(x) ? ib('pay', x.id, 'wallet', 'Record payment') : '') + (x.status === 'Draft' ? ib('send', x.id, 'send', 'Send invoice') : '');
  const amountCell = (x) => {
    const p = Math.min(x.paid + x.tds, x.total), pc = x.total ? Math.round((p / x.total) * 100) : 0, od = x.status === 'Overdue';
    const sub = x.pro ? 'Quotation, not billed' : ['Cancelled', 'Draft'].includes(x.status) ? '-' : x.bal > 0 ? 'Balance ' + inr(x.bal) : 'Paid in full';
    return `<div class="min-w-[110px]"><b class="whitespace-nowrap">${inr(x.total)}</b><div class="mt-1 h-1.5 overflow-hidden rounded-full bg-hov"><div class="h-full rounded-full ${od ? 'bg-[var(--red)]' : 'bg-brand'}" style="width:${pc}%"></div></div><div class="truncate text-[11px] ${od ? 'text-[var(--red)]' : 'text-mute'}">${sub}${x.tds ? ' · TDS ' + inr(x.tds) : ''}</div></div>`;
  };
  const dueTxt = (x) => x.status === 'Overdue' ? `<span class="font-medium text-[var(--red)]">${fs(x.due)}</span><div class="text-[11px] text-[var(--red)]">${days(TODAY, x.due)} days late</div>` : `<span>${fs(x.due)}</span>`;

  function summary() {
    const s = st.stats, g = (...k) => (s ? num(pick(s, ...k)) : null), f = (v) => (v == null ? '-' : inr(v));
    const odN = g('overdueCount', 'overdueInvoices', 'overdueInvoiceCount') || 0, odA = g('overdueAmount', 'totalOverdue', 'overdue') || 0, avg = g('avgDaysToPay', 'averageDaysToPay');
    const K = [['file-text', 'Billed', f(g('billed', 'totalBilled', 'billedAmount'))], ['circle-check', 'Collected', f(g('collected', 'totalCollected', 'collectedAmount'))], ['hourglass', 'Outstanding', f(g('outstanding', 'totalOutstanding', 'outstandingAmount'))], ['alert-triangle', `Overdue (${odN})`, f(s ? odA : null)], ['timer', 'Avg days to pay', avg == null ? '-' : Math.round(avg) + ' days']];
    $('#kpis').innerHTML = K.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
    $('#alert').innerHTML = odN ? `<div class="flex flex-wrap items-center gap-2 rounded-xl bg-[var(--redbg)] px-3 py-2.5 text-[13px] text-[var(--red)]"><span class="shrink-0">${ic('alert-triangle')}</span><span class="min-w-0 flex-1"><b>${odN} invoice${odN > 1 ? 's are' : ' is'} overdue</b>, ${inr(odA)} to collect. Record the payment if it was received.</span><button class="btn-o shrink-0 bg-card" data-tab="Overdue">Show overdue</button></div>` : '';
    $n('#fst').value = st.tab;
    $n('#fclr').classList.toggle('hidden', !(st.q || st.tab !== 'All' || st.c || st.from || st.to));
  }

  function render() {
    summary();
    const rows = st.rows, cards = st.narrow || st.view === 'cards';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (cards ? 'cards' : 'table'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });
    if (st.loading) {
      $('#list').innerHTML = '<div class="grid place-items-center px-4 py-12 text-xs text-mute">Loading…</div>';
    } else if (!rows.length) {
      $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('search-x')}</div><b>No invoices found</b><span class="text-xs text-mute">Change the filters or create a new invoice.</span><button class="btn-o" data-act="clear">Clear filters</button></div>`;
    } else if (cards) {
      $('#list').innerHTML = `<div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-3 p-3">${rows.map((x) => `
        <div class="min-w-0 rounded-xl border border-line p-3"><div class="flex min-w-0 items-start gap-2"><div class="min-w-0 flex-1"><b class="block truncate text-[13px]">${esc(x.no)}</b><span class="block truncate text-xs text-mute">${esc(x.client)}</span></div>${chip(x.status)}</div>
          <div class="mt-3">${amountCell(x)}</div>
          <div class="mt-3 flex items-center justify-between gap-2"><span class="min-w-0 truncate text-xs text-mute">Due ${fs(x.due)}</span><div class="flex shrink-0 gap-1.5">${actions(x)}</div></div></div>`).join('')}</div>`;
    } else {
      $('#list').innerHTML = `<div class="overflow-x-auto"><table class="w-full min-w-[820px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">Invoice</th><th class="px-2 font-medium">Issued</th><th class="px-2 font-medium">Due</th><th class="px-2 font-medium">Amount</th><th class="px-2 font-medium">Status</th><th class="py-2 pl-2 pr-3 text-right font-medium">Actions</th></tr></thead><tbody>${rows.map((x) => `
        <tr class="border-t border-line hover:bg-hov/50"><td class="max-w-[230px] py-2 pl-3 pr-2"><b class="block truncate">${esc(x.no)}</b><span class="block truncate text-xs text-mute">${esc(x.client)}</span></td>
          <td class="whitespace-nowrap px-2 text-xs">${fs(x.issued)}</td><td class="whitespace-nowrap px-2 text-xs">${dueTxt(x)}</td><td class="px-2">${amountCell(x)}</td><td class="px-2">${chip(x.status)}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${actions(x)}</div></td></tr>`).join('')}</tbody></table></div>`;
    }
    const from = rows.length ? (st.page - 1) * CFG.page + 1 : 0;
    $('#pager').innerHTML = `<span>Showing ${from}–${from ? from + rows.length - 1 : 0} of ${st.total} ${st.tab === 'Proforma' ? 'proformas' : 'invoices'}</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${st.pages}</span><button class="ibtn disabled:opacity-40" data-act="next" aria-label="Next page" ${st.page >= st.pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    icons();
  }

  /* ---------- Small overlay form ---------- */
  function closeMf() { const m = $('#mf'); if (m) m.remove(); if (!$('#detail')) document.body.classList.remove('overflow-hidden'); }
  function miniForm(title, fields, okLabel, onSave) {
    closeMf();
    const inp = 'h-9 w-full rounded-lg border border-line bg-card px-2.5 text-[13px] font-normal text-ink outline-none';
    const fieldHtml = (d) => `<label class="block text-xs font-medium text-mute">${esc(d.label)}${d.type === 'select' ? `<select name="${d.k}" class="${inp} mt-1">${d.opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(d.value) === String(v) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>` : d.type === 'textarea' ? `<textarea name="${d.k}" rows="${d.rows || 2}" class="${inp} mt-1 h-auto py-2">${esc(d.value || '')}</textarea>` : `<input name="${d.k}" type="${d.type || 'text'}" ${d.step ? `step="${d.step}"` : ''} value="${esc(d.value == null ? '' : d.value)}" class="${inp} mt-1">`}${d.hint ? `<span class="mt-1 block font-normal">${esc(d.hint)}</span>` : ''}</label>`;
    const el = document.createElement('div');
    el.id = 'mf'; el.className = 'ov'; el.style.zIndex = 60;
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(title)}" class="ov-box" style="max-width:520px">
      <div class="ov-h"><h2>${esc(title)}</h2><button data-mf="close" aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-3">${fields.map(fieldHtml).join('')}<p id="mferr" class="hidden text-xs font-medium text-[var(--red)]"></p></div>
      <div class="ov-ft"><button class="ov-no" data-mf="close">Cancel</button><button class="ov-ok" data-mf="save">${esc(okLabel)}</button></div></div>`;
    el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-mf]');
      if (e.target === el || (b && b.dataset.mf === 'close')) { closeMf(); return; }
      if (!b || b.disabled) return;
      const v = {}; el.querySelectorAll('[name]').forEach((i) => { v[i.name] = i.value; });
      const m = el.querySelector('#mferr'); m.classList.add('hidden');
      b.disabled = true; const old = b.textContent; b.textContent = 'Please wait…';
      let err;
      try { err = await onSave(v); } catch (ex) { err = ex.message || 'Something went wrong'; }
      if (err) { b.disabled = false; b.textContent = old; m.textContent = err; m.classList.remove('hidden'); return; }
      closeMf();
    });
    fields.forEach((d) => { if (d.on) el.querySelector(`[name="${d.k}"]`).addEventListener('change', (e) => d.on(e.target.value, el)); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); icons();
  }

  /* ---------- Actions ---------- */
  const afterChange = async (id, msg) => { if (msg) toast(msg); await load(); if ($('#detail') && id != null) await openDetail(id); };
  const clientOpts = () => st.clients.map((c) => [c.id, c.name]);
  const itemsText = (items) => items.map((i) => `${i.desc} | ${i.qty} | ${i.rate}`).join('\n');
  function parseItems(text, gst) {
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return { err: 'Add at least one item' };
    const items = [];
    for (const l of lines) {
      const [desc, qty, rate] = l.split('|').map((s) => s.trim());
      if (!desc || !(parseFloat(qty) > 0) || !(parseFloat(rate) >= 0) || rate === '' || rate == null) return { err: `Fix this line: "${l}". Use: description | quantity | rate` };
      items.push({ description: desc, quantity: parseFloat(qty), unitPrice: parseFloat(rate), gstPercent: gst });
    }
    return { items };
  }

  /* create / edit an invoice or proforma */
  function invForm(x, pro, pre = {}) {
    const edit = !!x, title = edit ? 'Edit ' + x.no : pro ? 'New proforma invoice' : 'New invoice';
    if (!st.clients.length) return toast('No clients loaded. Check the clients endpoint.');
    const match = pre.client && st.clients.find((c) => c.name.toLowerCase() === pre.client.toLowerCase());
    const f = [
      { k: 'client', label: 'Client', type: 'select', value: edit ? x.clientId : match ? match.id : st.clients[0].id, opts: clientOpts() },
      { k: 'issued', label: 'Issue date', type: 'date', value: edit ? String(x.issued).slice(0, 10) : TODAY },
      { k: 'due', label: pro ? 'Valid till' : 'Due date', type: 'date', value: edit ? String(x.due).slice(0, 10) : addDays(15) },
      { k: 'desc', label: 'Item description', value: edit && x.items[0] ? x.items[0].desc : pre.desc || 'Monthly retainer (sample)' },
      { k: 'qty', label: 'Quantity', type: 'number', step: '0.01', value: edit && x.items[0] ? x.items[0].qty : 1 },
      { k: 'rate', label: 'Rate (₹)', type: 'number', step: '0.01', value: edit && x.items[0] ? x.items[0].rate : pre.rate || 10000 },
      ...(edit && x.items.length > 1 ? [{ k: 'more', label: 'Other items (one per line: description | quantity | rate)', type: 'textarea', rows: 3, value: itemsText(x.items.slice(1)) }] : []),
      { k: 'gst', label: 'GST', type: 'select', value: edit ? (x.gst ? x.gst + '%' : 'No GST') : '18%', opts: gstOpts },
      { k: 'note', label: 'Notes (optional)', type: 'textarea', value: edit ? x.note : '' },
    ];
    if (!edit && !pro) f.push({ k: 'action', label: 'After saving', type: 'select', value: 'draft', opts: [['draft', 'Keep as draft'], ['send', 'Send to the client now']] });
    miniForm(title, f, edit ? 'Save' : pro ? 'Create proforma' : 'Create invoice', async (v) => {
      if (!v.desc.trim()) return 'Enter the item description';
      if (!(parseFloat(v.qty) > 0)) return 'Quantity must be more than 0';
      if (!(parseFloat(v.rate) > 0)) return 'Enter a rate greater than 0';
      const p = parseItems(`${v.desc.trim().replace(/\|/g, '/')} | ${v.qty} | ${v.rate}\n${v.more || ''}`, gstOf(v.gst)); if (p.err) return p.err;
      if (!v.client) return 'Choose a client';
      if (!v.issued || !v.due) return 'Choose the dates';
      if (v.due < v.issued) return 'Due date cannot be before the issue date';
      const body = { clientId: +v.client, docType: pro ? DOC.pro : DOC.inv, issueDate: v.issued, dueDate: v.due, items: p.items, gstPercent: gstOf(v.gst), notes: v.note.trim() };
      if (edit) { await http('/api/invoices/' + x.id, { method: 'PUT', body }); await afterChange(x.id, 'Saved'); return; }
      const r = await http('/api/invoices', { method: 'POST', body });
      let msg = (pro ? 'Proforma' : 'Invoice') + ' created';
      if (!pro && v.action === 'send') { try { await http('/api/invoices/' + r.id + '/send', { method: 'POST' }); msg += ' and sent'; } catch (e) { msg += ', but sending failed: ' + e.message; } }
      st.tab = pro ? 'Proforma' : 'All'; st.page = 1; toast(msg); await load();
    });
  }

  function payForm(x) {
    miniForm('Record payment', [
      { k: 'amount', label: 'Amount (₹)', type: 'number', step: '0.01', value: Math.round(x.bal), hint: x.no + ', ' + x.client + '. Balance due: ' + inr(x.bal) },
      { k: 'date', label: 'Date', type: 'date', value: TODAY },
      { k: 'mode', label: 'Mode', type: 'select', value: 'UPI', opts: MODES },
      { k: 'ref', label: 'Reference (optional)', value: '' },
    ], 'Record payment', async (v) => {
      const amt = parseFloat(v.amount);
      if (!(amt > 0) || amt > x.bal + 0.001) return 'Enter an amount up to ' + inr(x.bal);
      if (!v.date) return 'Choose a date';
      await http('/api/invoices/' + x.id + '/payments', { method: 'POST', body: { amount: amt, paymentDate: v.date, mode: v.mode, reference: v.ref.trim() } });
      await afterChange(x.id, 'Payment recorded');
    });
  }
  function cancelForm(x) {
    miniForm('Cancel ' + x.no, [
      { k: 'reason', label: 'Reason', type: 'select', value: REASONS[0], opts: REASONS },
      { k: 'note', label: 'Note (optional)', type: 'textarea', value: '' },
    ], 'Cancel ' + (x.pro ? 'proforma' : 'invoice'), async (v) => {
      await http('/api/invoices/' + x.id + '/cancel', { method: 'POST', body: { reason: v.reason, note: v.note.trim() } });
      await afterChange(x.id, 'Cancelled');
    });
  }
  async function sendInv(x) { await http('/api/invoices/' + x.id + '/send', { method: 'POST' }); await afterChange(x.id, x.no + ' sent to ' + x.client); }
  async function convertPro(x) {
    const r = await http('/api/proformas/' + x.id + '/convert', { method: 'POST' });
    toast(x.no + ' converted to a tax invoice'); st.tab = 'All'; st.page = 1; await load(); if (r && r.id != null) await openDetail(r.id);
  }
  async function createLink(x) {
    const l = await http('/api/invoices/' + x.id + '/payment-link', { method: 'POST' });
    const link = { url: pick(l, 'url', 'shortUrl', 'paymentLink', 'link'), amount: num(pick(l, 'amount'), x.bal), status: String(pick(l, 'status') || 'Created') };
    if (!link.url) throw new Error('The server did not return a payment link');
    (linkCache[x.id] = linkCache[x.id] || []).push(link);
    try { await navigator.clipboard.writeText(link.url); toast('Payment link created and copied'); } catch (e) { toast('Payment link created'); }
    await openDetail(x.id);
  }
  async function downloadPdf(x) {
    const res = await http('/api/invoices/' + x.id + '/pdf', { raw: true }), blob = await res.blob();
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = x.no + '.pdf';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
  }
  async function exportCsv() {
    const u = unpage(await http('/api/invoices', { params: { ...params(), page: 0, size: 1000 } })), rows = u.rows.map(norm);
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const csv = [['Invoice', 'Client', 'Issued', 'Due', 'Total', 'TDS', 'Paid', 'Balance', 'Status'], ...rows.map((x) => [x.no, x.client, x.issued, x.due, x.total, x.tds, x.paid, x.bal, x.status])].map((r) => r.map(q).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'invoices.csv'; document.body.append(a); a.click(); a.remove();
    toast(`Exported ${rows.length} rows`);
  }
  const shareMsg = (x) => { const lk = x.links.find((l) => l.status === 'Created'); return `Hello ${x.client}, ${x.no} for ${inr(x.total)}${owing(x) ? ' (balance ' + inr(x.bal) + ') is due on ' + fs(x.due) : ' is paid. Thank you'}.${lk ? ' Pay online: ' + lk.url : ''}`; };

  /* ---------- Invoice view ---------- */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); cur = null; if (!$('#mf')) document.body.classList.remove('overflow-hidden'); }
  async function openDetail(id) {
    const x = norm(await http('/api/invoices/' + id));
    const seen = new Set(x.links.map((l) => l.url));
    x.links = x.links.concat((linkCache[x.id] || []).filter((l) => !seen.has(l.url)));
    detail(x);
  }
  function detail(x) {
    closeDetail(); cur = x;
    const s = x.status;
    const row = (k, v) => `<div class="grid grid-cols-[88px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${k}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const tot = (k, v, b) => `<div class="flex justify-between gap-3 py-1 text-[13px] ${b ? 'border-t border-line pt-2 text-sm font-bold' : ''}"><span class="${b ? '' : 'text-mute'}">${k}</span><span class="whitespace-nowrap">${v}</span></div>`;
    const note = s === 'Overdue' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--redbg)] p-3 text-[13px] font-semibold text-[var(--red)]">${ic('alert-triangle')}Overdue by ${days(TODAY, x.due)} days. Balance ${inr(x.bal)}.</div>` : s === 'Paid' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--grnbg)] p-3 text-[13px] font-semibold text-[var(--grn)]">${ic('circle-check')}Paid in full</div>` : s === 'Cancelled' ? `<div class="rounded-lg bg-[var(--hover)] p-3 text-[13px] font-semibold text-mute">This ${x.pro ? 'proforma' : 'invoice'} was cancelled.</div>` : s === 'Proforma' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--soft)] p-3 text-[13px] font-semibold text-[var(--or)]">${ic('file-check')}Quotation. Not counted in billed or outstanding until converted.</div>` : '';
    const B = (act, lbl, icon, cls) => `<button class="${cls}" data-act="${act}" data-id="${esc(x.id)}">${ic(icon, 'h-3.5 w-3.5')}${lbl}</button>`;
    const btns = [];
    if (owing(x)) btns.push(B('pay', 'Record payment', 'wallet', 'btn-p'));
    if (s === 'Draft') btns.push(B('send', 'Send invoice', 'send', 'btn-p'));
    if (s === 'Draft' || s === 'Proforma') btns.push(B('edit', 'Edit', 'pencil', 'btn-o'));
    if (s === 'Proforma') btns.push(B('convert', 'Convert to invoice', 'file-check', 'btn-p'));
    if (!['Cancelled', 'Draft'].includes(s)) btns.push(B('wa', 'WhatsApp', 'message-circle', 'btn-o'), B('mail', 'Email', 'mail', 'btn-o'));
    btns.push(B('pdf', 'PDF', 'download', 'btn-o'));
    if (!['Cancelled', 'Paid', 'Converted'].includes(s)) btns.push(B('cancel', x.pro ? 'Cancel proforma' : 'Cancel invoice', 'ban', 'btn-d ml-auto'));
    const lb = (a, i, t, u) => `<button class="ibtn" data-act="${a}" data-url="${esc(u)}" title="${t}" aria-label="${t}">${ic(i, 'h-3.5 w-3.5')}</button>`;
    const online = !x.pro && owing(x) || x.links.length ? `<div><div class="mb-2 flex items-center justify-between gap-2"><h3 class="text-xs font-semibold text-mute">Collect online</h3>${owing(x) ? `<button class="btn-o" data-act="link" data-id="${esc(x.id)}">${ic('link', 'h-3.5 w-3.5')}Create link / QR</button>` : ''}</div>${x.links.length ? `<div class="space-y-2">${x.links.map((l) => `<div class="flex min-w-0 items-center gap-2 rounded-lg border border-line p-2 text-[13px]"><span class="min-w-0 flex-1"><b>${inr(l.amount)}</b><span class="block truncate text-[11px] text-mute">${esc(l.url)}</span></span><span class="chip ${/paid/i.test(l.status) ? '' : /cancel/i.test(l.status) ? 'g' : 'am'}">${esc(l.status)}</span>${lb('copylink', 'copy', 'Copy link', l.url)}${lb('qr', 'qr-code', 'Show QR', l.url)}</div>`).join('')}</div>` : '<p class="text-[13px] text-mute">No payment link yet.</p>'}</div>` : '';
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Invoice" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${esc(x.no)}</h2><span class="block truncate text-xs text-mute">${esc(x.client)}</span></div>${chip(s)}<button data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        ${note}
        <div class="divide-y divide-line">${row(x.pro ? 'Quotation for' : 'Billed to', esc(x.client))}${row('Issued', fd(x.issued))}${row(x.pro ? 'Valid till' : 'Due', fd(x.due))}${x.fromPro ? row('Created from', esc(x.fromPro)) : ''}${x.convertedTo ? row('Converted to', esc(x.convertedTo)) : ''}</div>
        <div class="overflow-x-auto"><table class="w-full min-w-[360px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-1.5 pr-2 font-medium">Description</th><th class="px-2 font-medium">Qty</th><th class="px-2 font-medium">Rate</th><th class="py-1.5 pl-2 text-right font-medium">Amount</th></tr></thead><tbody>${x.items.map((i) => `<tr class="border-t border-line"><td class="py-2 pr-2">${esc(i.desc)}</td><td class="px-2">${i.qty}</td><td class="whitespace-nowrap px-2">${inr(i.rate)}</td><td class="whitespace-nowrap py-2 pl-2 text-right">${inr(i.qty * i.rate)}</td></tr>`).join('')}</tbody></table></div>
        <div class="rounded-lg bg-bg p-3">${tot('Subtotal', inr(x.sub))}${tot(x.gst ? 'GST ' + x.gst + '%' : 'GST', inr(x.tax))}${tot('Total', inr(x.total), 1)}${x.pro ? '' : (x.tds ? tot('TDS cut by client', '- ' + inr(x.tds)) + tot('Net receivable', inr(x.total - x.tds), 1) : '') + tot('Paid', inr(x.paid)) + tot('Balance due', inr(x.bal), 1)}</div>
        ${x.note ? `<p class="break-words text-[13px] text-mute">${esc(x.note)}</p>` : ''}
        ${x.pro ? '' : `<div><h3 class="mb-2 text-xs font-semibold text-mute">Payments</h3>${x.pays.length ? `<div class="space-y-2">${x.pays.map((p) => `<div class="flex min-w-0 items-center gap-2 text-[13px]"><span class="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--grnbg)] text-[var(--grn)]">${ic('indian-rupee', 'h-3.5 w-3.5')}</span><div class="min-w-0 flex-1"><b class="block">${inr(p.amount)}</b><span class="block truncate text-xs text-mute">${esc(p.mode)}${p.ref ? ', ' + esc(p.ref) : ''}</span></div><span class="shrink-0 text-xs text-mute">${fs(p.date)}</span></div>`).join('')}</div>` : '<p class="text-[13px] text-mute">No payments recorded yet.</p>'}</div>`}
        ${online}
        ${x.log.length ? `<div><h3 class="mb-2 text-xs font-semibold text-mute">Activity</h3><div class="space-y-2.5">${x.log.map((a) => `<div class="flex gap-2.5 text-[13px]"><span class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"></span><div class="min-w-0"><div class="break-words">${esc(a.text)}</div><div class="text-xs text-mute">${esc(a.who)}${a.who && a.when ? ', ' : ''}${a.when ? fd(a.when) : ''}</div></div></div>`).join('')}</div></div>` : ''}
      </div>
      <div class="ov-ft start">${btns.join('')}</div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); icons();
  }

  /* ---------- Events ---------- */
  const byId = (id) => (cur && String(cur.id) === String(id) ? cur : st.rows.find((r) => String(r.id) === String(id)));
  async function act(a, d) {
    const x = byId(d.id);
    switch (a) {
      case 'csv': return exportCsv();
      case 'newinv': return invForm(null, false);
      case 'newpro': return invForm(null, true);
      case 'view': return openDetail(d.id);
      case 'pay': return x && payForm(x);
      case 'send': return x && sendInv(x);
      case 'convert': return x && convertPro(x);
      case 'edit': return x && invForm(x, x.pro);
      case 'cancel': return x && cancelForm(x);
      case 'link': return x && createLink(x);
      case 'pdf': return x && downloadPdf(x);
      case 'copylink': await navigator.clipboard.writeText(d.url); return toast('Link copied');
      case 'qr': return void window.open('https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=' + encodeURIComponent(d.url), '_blank');
      case 'wa': return void (x && window.open('https://wa.me/?text=' + encodeURIComponent(shareMsg(x)), '_blank'));
      case 'mail': return void (x && (location.href = 'mailto:?subject=' + encodeURIComponent(x.no) + '&body=' + encodeURIComponent(shareMsg(x))));
      case 'prev': st.page--; return load();
      case 'next': st.page++; return load();
      case 'clear': Object.assign(st, { tab: 'All', q: '', c: '', from: '', to: '', page: 1 }); $n('#q').value = ''; $n('#fc').value = ''; $n('#ffr').value = ''; $n('#fto').value = ''; return load();
    }
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (t) { st.tab = t.dataset.tab; st.page = 1; load(); return; }
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    act(b.dataset.act, b.dataset).catch((err) => toast(err.message));
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) { if ($('#mf')) closeMf(); else closeDetail(); } });
  const bind = (id, key, ev = 'change', wait = 0) => { let h; $n(id).addEventListener(ev, (e) => { const v = e.target.value; clearTimeout(h); h = setTimeout(() => { st[key] = v; st.page = 1; load(); }, wait); }); };
  bind('#q', 'q', 'input', 300); bind('#fst', 'tab'); bind('#fc', 'c'); bind('#ffr', 'from'); bind('#fto', 'to');
  $('#vt').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; render(); } };

  /* ---------- Start ---------- */
  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  (async function init() {
    await loadClients();
    load();
    /* Opened from a lead (leads.html "Create invoice / proforma"): open the form with the lead's details */
    const qp = new URLSearchParams(location.search);
    if (qp.get('from') === 'lead') {
      const pre = { client: qp.get('client') || '', desc: qp.get('desc') || '', rate: qp.get('rate') || '' };
      history.replaceState(null, '', location.pathname);
      invForm(null, qp.get('type') === 'proforma', pre);
    }
  })();
})();