/* Temporary diagnostic: if any script error happens on this page, show it in the list area so it can be reported. Safe to delete. */
(function () {
  window.addEventListener('error', function (e) {
    var l = document.getElementById('list');
    if (l && !l.dataset.err) { l.dataset.err = '1'; l.insertAdjacentHTML('afterbegin', '<div style="margin:12px;padding:10px 12px;border-radius:12px;background:#FEE2E2;color:#B91C1C;font-size:12px">Script error: ' + String(e.message).replace(/</g, '&lt;') + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')</div>'); }
  });
})();
/* Invoices & payments page only. Sample data: replace `I` with API data later.
   Added in this version (from the Trakor CRM):
   1. TDS deducted by client: section, rate, net receivable, certificate no, and a TDS tracking register (deducted / received / receivable).
   2. Commissions for team members and outside agents on any invoice (fixed or % of subtotal), with a Commissions register and Mark paid.
   3. Proforma invoices (quotations, PI-0001): not counted in billed / outstanding, one click "Convert to invoice". */
(function () {
  const A = window.AdDesk, $ = (s) => document.querySelector(s), $n = (s) => $(s) || document.createElement('div');
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const TODAY = '2026-11-18', PAGE = 8, ME = 'John Doe';
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const fd = (i) => new Date(i + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const fs = (i) => new Date(i + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const days = (a, b) => Math.round((new Date(a + 'T00:00:00') - new Date(b + 'T00:00:00')) / 864e5);
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(4, '0');
  const isPro = (x) => x.type === 'proforma';
  const addDays = (n) => { const d = new Date(TODAY + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  A.clients = ['Sharma Garments', 'Kapoor Jewellers', 'Urban Brew Café', 'FitZone Gym', 'Glow Salon', 'Green Basket', 'Bright Smiles Dental', 'Nest Interiors', 'EduSpark Classes', 'Zenith Motors', 'Royal Tiffin'];

  /* no, client, issued, due, items [desc, qty, rate], gst %, payments [date, amount, mode, ref], flag */
  const mk = (no, client, issued, due, items, gst, pays = [], flag = '') => ({
    id: no, no, type: 'invoice', client, issued, due, items: items.map(([desc, qty, rate]) => ({ desc, qty, rate })), gst, note: '', flag, tds: null, comms: [], links: [],
    pays: pays.map(([date, amount, mode, ref]) => ({ date, amount, mode, ref, by: ME })),
    log: [[ME, flag === 'draft' ? 'Created the invoice as a draft' : 'Created and sent the invoice', fs(issued)]],
  });
  let I = [
    mk(148, 'Sharma Garments', '2026-11-10', '2026-11-25', [['Premium retainer, Nov 2026', 1, 60000]], 18),
    mk(147, 'Zenith Motors', '2026-11-05', '2026-11-20', [['Premium retainer, Nov 2026', 1, 60000]], 18, [['2026-11-12', 26000, 'Bank transfer', 'UTR4021']]),
    mk(146, 'Nest Interiors', '2026-11-03', '2026-11-22', [['Growth retainer, Nov 2026', 1, 30000]], 18, [['2026-11-10', 17400, 'UPI', 'UPI8832']]),
    mk(142, 'Urban Brew Café', '2026-10-25', '2026-11-09', [['Growth retainer, Oct 2026', 1, 30000]], 18, [['2026-10-30', 3000, 'UPI', '']]),
    mk(143, 'FitZone Gym', '2026-10-28', '2026-11-12', [['Growth retainer, Oct 2026', 1, 30000]], 18, [['2026-11-02', 9400, 'Cash', '']]),
    mk(149, 'Glow Salon', '2026-11-12', '2026-11-27', [['Starter retainer, Nov 2026', 1, 15000]], 18, [['2026-11-15', 17700, 'UPI', 'UPI9921']]),
    mk(150, 'Kapoor Jewellers', '2026-11-01', '2026-11-16', [['Premium retainer, Nov 2026', 1, 60000]], 18, [['2026-11-08', 70800, 'Bank transfer', 'UTR3310']]),
    mk(144, 'Green Basket', '2026-10-30', '2026-11-14', [['Growth retainer, Oct 2026', 1, 30000]], 18, [['2026-11-05', 35400, 'Cheque', 'CHQ0912']]),
    mk(145, 'EduSpark Classes', '2026-11-01', '2026-11-16', [['Growth retainer, Nov 2026', 1, 30000]], 18, [['2026-11-14', 35400, 'UPI', 'UPI7710']]),
    mk(141, 'Bright Smiles Dental', '2026-10-20', '2026-11-04', [['Starter retainer, Oct 2026', 1, 15000]], 18, [['2026-11-01', 17700, 'UPI', 'UPI6620']]),
    mk(140, 'Sharma Garments', '2026-10-10', '2026-10-25', [['Premium retainer, Oct 2026', 1, 60000]], 18, [['2026-10-22', 70800, 'Bank transfer', 'UTR2290']]),
    mk(139, 'Kapoor Jewellers', '2026-10-01', '2026-10-16', [['Premium retainer, Oct 2026', 1, 60000]], 18, [['2026-10-12', 70800, 'Bank transfer', 'UTR2105']]),
    mk(151, 'Glow Salon', '2026-11-18', '2026-12-03', [['Starter retainer, Dec 2026', 1, 15000]], 18, [], 'draft'),
    mk(138, 'Royal Tiffin', '2026-09-15', '2026-09-30', [['Starter retainer, Sep 2026', 1, 15000]], 18, [], 'cancelled'),
    mk(152, 'Urban Brew Café', '2026-11-12', '2026-11-27', [['Growth retainer, Nov 2026', 1, 30000]], 18),
    mk(153, 'FitZone Gym', '2026-11-06', '2026-11-21', [['Growth retainer, Nov 2026', 1, 30000]], 18, [['2026-11-15', 15000, 'UPI', 'UPI5521']]),
    mk(154, 'Green Basket', '2026-11-05', '2026-11-20', [['Growth retainer, Nov 2026', 1, 30000]], 18),
    mk(155, 'Bright Smiles Dental', '2026-11-05', '2026-11-14', [['Starter retainer, Nov 2026', 1, 15000]], 18),
    mk(156, 'Zenith Motors', '2026-11-15', '2026-11-30', [['Car fest campaign management, Dec 2026', 1, 45000]], 18),
    mk(157, 'Nest Interiors', '2026-10-20', '2026-11-04', [['Growth retainer, Oct 2026', 1, 30000]], 18, [['2026-10-28', 20000, 'Bank transfer', 'UTR4410']]),
    mk(158, 'Kapoor Jewellers', '2026-11-16', '2026-12-01', [['Dhanteras campaign setup', 1, 25000]], 18),
    mk(159, 'EduSpark Classes', '2026-10-15', '2026-10-30', [['Growth retainer, Oct 2026', 1, 30000]], 18, [['2026-10-27', 35400, 'UPI', 'UPI3345']]),
    mk(160, 'Royal Tiffin', '2026-11-02', '2026-11-17', [['Starter retainer, Nov 2026', 1, 15000]], 18),
    mk(161, 'Urban Brew Café', '2026-10-05', '2026-10-20', [['Cold coffee creatives, Oct 2026', 1, 12000]], 18, [['2026-10-18', 14160, 'UPI', 'UPI2201']]),
    mk(162, 'Glow Salon', '2026-11-17', '2026-12-02', [['Bridal package campaign', 1, 20000]], 18, [], 'draft'),
    mk(163, 'Sharma Garments', '2026-11-17', '2026-12-02', [['Diwali campaign extension', 1, 18000]], 18),
    mk(164, 'FitZone Gym', '2026-09-28', '2026-10-13', [['Growth retainer, Sep 2026', 1, 30000]], 18, [['2026-10-10', 35400, 'Cash', '']]),
    mk(165, 'Green Basket', '2026-09-30', '2026-10-15', [['Growth retainer, Sep 2026', 1, 30000]], 18, [['2026-10-12', 35400, 'Cheque', 'CHQ0871']]),
    mk(166, 'Royal Tiffin', '2026-10-01', '2026-10-16', [['Starter retainer, Oct 2026', 1, 15000]], 18, [], 'cancelled'),
    mk(167, 'Zenith Motors', '2026-10-05', '2026-10-20', [['Premium retainer, Oct 2026', 1, 60000]], 18, [['2026-10-18', 70800, 'Bank transfer', 'UTR2377']]),
  ];
  /* Demo TDS, commissions and proformas. tds = {sec, pct, cert, note, recv: [{date, amount, ref}]}, commission = {id, person, type, basis, value, amount, status, paidOn} */
  const inv = (no) => I.find((x) => x.no === no && !isPro(x));
  inv(147).tds = { sec: '194C', pct: 2, cert: '', note: '', recv: [] };
  inv(146).tds = { sec: '194J', pct: 10, cert: 'F16A-2209', note: 'Q2 certificate received', recv: [{ date: '2026-11-12', amount: 1000, ref: '26AS Q2' }] };
  inv(148).comms.push({ id: 1, person: 'Anil Kulkarni', type: 'Outside agent', basis: 'Fixed', value: 3000, amount: 3000, status: 'Pending', paidOn: '' });
  inv(153).tds = { sec: '194C', pct: 2, cert: '', note: '', recv: [] };
  inv(156).comms.push({ id: 3, person: 'Riya Shah', type: 'Team member', basis: 'Percent', value: 5, amount: 2250, status: 'Pending', paidOn: '' });
  inv(163).comms.push({ id: 4, person: 'Anil Kulkarni', type: 'Outside agent', basis: 'Fixed', value: 2000, amount: 2000, status: 'Pending', paidOn: '' });
  inv(159).comms.push({ id: 5, person: 'Neha Rao', type: 'Team member', basis: 'Percent', value: 5, amount: 1500, status: 'Paid', paidOn: '2026-10-30' });
  inv(150).comms.push({ id: 2, person: 'Riya Shah', type: 'Team member', basis: 'Percent', value: 5, amount: 3000, status: 'Paid', paidOn: '2026-11-10' });
  [[3, 'Sharma Garments', '2026-11-15', '2026-11-30', 'Premium retainer, Dec 2026', 60000], [2, 'Zenith Motors', '2026-11-12', '2026-11-27', 'Car fest campaign, Dec 2026', 45000], [4, 'Kapoor Jewellers', '2026-11-16', '2026-12-01', 'Wedding season campaign', 40000], [5, 'Nest Interiors', '2026-11-14', '2026-11-29', 'Furniture catalogue shoot', 22000]].forEach(([no, c, i, d, desc, r]) => {
    const n = mk(no, c, i, d, [[desc, 1, r]], 18); n.type = 'proforma'; n.id = 9000 + no; n.log = [[ME, 'Created the proforma', fs(i)]]; I.push(n);
  });
  const find = (id) => I.find((x) => x.id === +id);

  /* Money and status are always worked out from items, payments and dates */
  const sub = (x) => x.items.reduce((t, i) => t + i.qty * i.rate, 0), tax = (x) => (sub(x) * x.gst) / 100, total = (x) => sub(x) + tax(x);
  const paid = (x) => x.pays.reduce((t, p) => t + p.amount, 0);
  /* TDS is cut on the amount before GST. The client pays the invoice total minus TDS. */
  const tdsAmt = (x) => (x.tds ? Math.round((sub(x) * x.tds.pct) / 100) : 0), tdsRecv = (x) => (x.tds ? x.tds.recv.reduce((t, p) => t + p.amount, 0) : 0), tdsBal = (x) => tdsAmt(x) - tdsRecv(x);
  const bal = (x) => (x.flag || isPro(x) ? 0 : Math.max(total(x) - tdsAmt(x) - paid(x), 0));
  const status = (x) => (x.flag === 'cancelled' ? 'Cancelled' : isPro(x) ? (x.convertedTo ? 'Converted' : 'Proforma') : x.flag === 'draft' ? 'Draft' : bal(x) <= 0 ? 'Paid' : x.due < TODAY ? 'Overdue' : paid(x) > 0 ? 'Partially paid' : 'Sent');
  const owing = (x) => ['Sent', 'Partially paid', 'Overdue'].includes(status(x));
  const label = (x) => (isPro(x) ? 'PI-' : 'INV-') + pad(x.no);
  const log = (x, text) => x.log.unshift([ME, text, 'Just now']);
  $n('#fc').innerHTML = '<option value="">All clients</option>' + A.clients.map((n) => `<option>${n}</option>`).join('');

  const SS = { Paid: '', Converted: '', Proforma: 'background:var(--soft);color:var(--or)', Sent: 'background:var(--soft);color:var(--or)', 'Partially paid': 'am', Overdue: 'dn', Draft: 'g', Cancelled: 'g' };
  const chip = (s) => { const v = SS[s]; return v === 'am' || v === 'dn' ? `<span class="chip whitespace-nowrap ${v}">${s}</span>` : `<span class="chip whitespace-nowrap" ${v === 'g' ? 'style="background:var(--hover);color:var(--mute)"' : v ? `style="${v}"` : ''}>${s}</span>`; };
  const ib = (act, id, icon, lbl) => `<button class="ibtn" data-act="${act}" data-id="${id}" aria-label="${lbl}" title="${lbl}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const actions = (x) => { const s = status(x); if (isPro(x)) return ib('view', x.id, 'eye', 'View') + (s === 'Proforma' ? ib('convert', x.id, 'file-check', 'Convert to invoice') : ''); return ib('view', x.id, 'eye', 'View') + (owing(x) ? ib('pay', x.id, 'wallet', 'Record payment') + ib('remind', x.id, 'bell-ring', 'Send reminder') : s === 'Draft' ? ib('send', x.id, 'send', 'Send invoice') : ''); };
  const amountCell = (x) => { const t = total(x), p = Math.min(paid(x) + tdsAmt(x), t), pc = t ? Math.round((p / t) * 100) : 0; return `<div class="min-w-[110px]"><b class="whitespace-nowrap">${inr(t)}</b><div class="mt-1 h-1.5 overflow-hidden rounded-full bg-hov"><div class="h-full rounded-full ${status(x) === 'Overdue' ? 'bg-[var(--red)]' : 'bg-brand'}" style="width:${pc}%"></div></div><div class="truncate text-[11px] ${status(x) === 'Overdue' ? 'text-[var(--red)]' : 'text-mute'}">${isPro(x) ? 'Quotation, not billed' : x.flag ? '-' : bal(x) > 0 ? 'Balance ' + inr(bal(x)) : 'Paid in full'}${x.tds && !x.flag ? ' · TDS ' + inr(tdsAmt(x)) : ''}</div></div>`; };
  const dueTxt = (x) => { const s = status(x); return owing(x) && s === 'Overdue' ? `<span class="font-medium text-[var(--red)]">${fs(x.due)}</span><div class="text-[11px] text-[var(--red)]">${days(TODAY, x.due)} days late</div>` : `<span>${fs(x.due)}</span>`; };

  const st = { mod: 'inv', cp: '', tab: 'All', q: '', c: '', d: '', so: 'new', page: 1, view: 'table', narrow: false };
  const dueIs = (x, k) => !k || (k === 'over' ? status(x) === 'Overdue' : owing(x) && (k === 'week' ? x.due >= TODAY && x.due <= addDays(7) : x.due > addDays(7)));
  const TABS = ['All', 'Draft', 'Sent', 'Partially paid', 'Overdue', 'Paid', 'Proforma'];
  const inTab = (x, t) => (t === 'All' ? !isPro(x) : t === 'Proforma' ? isPro(x) : !isPro(x) && status(x) === t);
  const base = () => { const q = st.q.trim().toLowerCase(); return I.filter((x) => (!q || label(x).toLowerCase().includes(q) || x.client.toLowerCase().includes(q)) && (!st.c || x.client === st.c) && dueIs(x, st.d)); };
  function filtered() {
    const by = { new: (a, b) => b.issued.localeCompare(a.issued) || b.no - a.no, due: (a, b) => a.due.localeCompare(b.due), amt: (a, b) => total(b) - total(a), bal: (a, b) => bal(b) - bal(a) };
    return base().filter((x) => inTab(x, st.tab)).sort(by[st.so]);
  }

  function summary() {
    const live = I.filter((x) => !x.flag && !isPro(x)), since = '2026-10-19';
    const billed = live.filter((x) => x.issued >= since).reduce((t, x) => t + total(x), 0), coll = I.flatMap((x) => x.pays).filter((p) => p.date >= since).reduce((t, p) => t + p.amount, 0);
    const out = I.filter(owing), od = I.filter((x) => status(x) === 'Overdue');
    const paidInv = I.filter((x) => status(x) === 'Paid' && x.pays.length), avg = paidInv.length ? Math.round(paidInv.reduce((t, x) => t + days(x.pays[x.pays.length - 1].date, x.issued), 0) / paidInv.length) : 0;
    const K = [['file-text', 'Billed (30 days)', inr(billed)], ['circle-check', 'Collected (30 days)', inr(coll)], ['hourglass', 'Outstanding', inr(out.reduce((t, x) => t + bal(x), 0))], ['alert-triangle', `Overdue (${od.length})`, inr(od.reduce((t, x) => t + bal(x), 0))], ['timer', 'Avg days to pay', avg + ' days']];
    $('#kpis').innerHTML = K.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
    $('#alert').innerHTML = od.length ? `<div class="flex flex-wrap items-center gap-2 rounded-xl bg-[var(--redbg)] px-3 py-2.5 text-[13px] text-[var(--red)]"><span class="shrink-0">${ic('alert-triangle')}</span><span class="min-w-0 flex-1"><b>${od.length} invoice${od.length > 1 ? 's are' : ' is'} overdue</b>, ${inr(od.reduce((t, x) => t + bal(x), 0))} to collect. Send a reminder or record the payment if it was received.</span><button class="btn-o shrink-0 bg-card" data-tab="Overdue">Show overdue</button></div>` : '';
    const b = base();
    $n('#fst').innerHTML = TABS.map((t) => `<option value="${t}" ${st.tab === t ? 'selected' : ''}>${t === 'All' ? 'All status' : t} (${b.filter((x) => inTab(x, t)).length})</option>`).join('');
    $n('#fclr').classList.toggle('hidden', !(st.q || st.tab !== 'All' || st.c || st.d));
  }

  function render() {
    renderMod();
    if (st.mod === 'comm') { renderComm(); A.icons(); return; }
    if (st.mod === 'tds') { renderTds(); A.icons(); return; }
    summary();
    const rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / PAGE));
    st.page = Math.min(st.page, pages);
    const sl = rows.slice((st.page - 1) * PAGE, st.page * PAGE), cards = st.narrow || st.view === 'cards';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (cards ? 'cards' : 'table'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });
    if (!sl.length) {
      $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('search-x')}</div><b>No invoices found</b><span class="text-xs text-mute">Change the filters or create a new invoice.</span><button class="btn-o" data-act="clear">Clear filters</button></div>`;
    } else if (cards) {
      $('#list').innerHTML = `<div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-3 p-3">${sl.map((x) => `
        <div class="min-w-0 rounded-xl border border-line p-3"><div class="flex min-w-0 items-start gap-2"><div class="min-w-0 flex-1"><b class="block truncate text-[13px]">${label(x)}</b><span class="block truncate text-xs text-mute">${x.client}</span></div>${chip(status(x))}</div>
          <div class="mt-3">${amountCell(x)}</div>
          <div class="mt-3 flex items-center justify-between gap-2"><span class="min-w-0 truncate text-xs text-mute">Due ${fs(x.due)}</span><div class="flex shrink-0 gap-1.5">${actions(x)}</div></div></div>`).join('')}</div>`;
    } else {
      $('#list').innerHTML = `<div class="overflow-x-auto"><table class="w-full min-w-[820px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">Invoice</th><th class="px-2 font-medium">Issued</th><th class="px-2 font-medium">Due</th><th class="px-2 font-medium">Amount</th><th class="px-2 font-medium">Status</th><th class="py-2 pl-2 pr-3 text-right font-medium">Actions</th></tr></thead><tbody>${sl.map((x) => `
        <tr class="border-t border-line hover:bg-hov/50"><td class="max-w-[230px] py-2 pl-3 pr-2"><b class="block truncate">${label(x)}</b><span class="block truncate text-xs text-mute">${x.client}</span></td>
          <td class="whitespace-nowrap px-2 text-xs">${fs(x.issued)}</td><td class="whitespace-nowrap px-2 text-xs">${dueTxt(x)}</td><td class="px-2">${amountCell(x)}</td><td class="px-2">${chip(status(x))}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${actions(x)}</div></td></tr>`).join('')}</tbody></table></div>`;
    }
    const from = rows.length ? (st.page - 1) * PAGE + 1 : 0;
    $('#pager').innerHTML = `<span>Showing ${from}–${Math.min(st.page * PAGE, rows.length)} of ${rows.length} invoices</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${pages}</span><button class="ibtn disabled:opacity-40" data-act="next" aria-label="Next page" ${st.page >= pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    A.icons();
  }

  /* Collect online (Razorpay link / QR). DEMO: the link is a placeholder and "Check" simulates the payment webhook.
     Backend later: create = POST /api/razorpay/payment-link {invoiceId, amount}; Check = GET .../status; the webhook should post the payment. */
  const RZP = { create: (x, amount) => ({ id: 'plink_' + Math.random().toString(36).slice(2, 10), amount, url: 'https://rzp.io/i/' + Math.random().toString(36).slice(2, 9), opens: 0, status: 'Created' }) };
  const onlineBlock = (x) => {
    if (x.flag === 'cancelled' || x.flag === 'draft') return '';
    const ls = x.links || [], bt = (a, l, i, t) => `<button class="ibtn" data-act="${a}" data-id="${x.id}" data-lid="${l.id}" title="${t}" aria-label="${t}">${ic(i, 'h-3.5 w-3.5')}</button>`;
    return `<div class="no-print"><div class="mb-2 flex items-center justify-between gap-2"><h3 class="text-xs font-semibold text-mute">Collect online (Razorpay)</h3>${owing(x) ? `<button class="btn-o" data-act="rzp" data-id="${x.id}">${ic('link', 'h-3.5 w-3.5')}Create link / QR</button>` : ''}</div>
      ${ls.length ? `<div class="space-y-2">${ls.map((l) => `<div class="flex min-w-0 items-center gap-2 rounded-lg border border-line p-2 text-[13px]"><span class="min-w-0 flex-1"><b>${inr(l.amount)}</b><span class="block truncate text-[11px] text-mute">${esc(l.url)} · ${l.opens} opens</span></span><span class="chip ${l.status === 'Paid' ? '' : l.status === 'Cancelled' ? 'g' : 'am'}">${l.status}</span>${l.status === 'Created' ? bt('rzpcopy', l, 'copy', 'Copy link') + bt('rzpqr', l, 'qr-code', 'Show QR') + bt('rzpcheck', l, 'refresh-cw', 'Check payment') + bt('rzpcancel', l, 'x', 'Cancel link') : ''}</div>`).join('')}</div>` : '<p class="text-[13px] text-mute">No payment link yet.</p>'}</div>`;
  };
  const shareMsg = (x) => { const lk = (x.links || []).find((l) => l.status === 'Created'); return `Hello ${x.client}, ${label(x)} for ${inr(total(x))}${owing(x) ? ' (balance ' + inr(bal(x)) + ')' : ''} ${owing(x) ? 'is due on ' + fs(x.due) : 'is paid. Thank you'}.${lk ? ' Pay online: ' + lk.url : ''}`; };
  /* Reference images / documents: links (Drive, Dropbox, image URL) with a caption. Shown in the printed PDF too. */
  const refBlock = (x) => {
    if (x.flag === 'cancelled') return ''; const rs = x.refs || [];
    return `<div><div class="mb-2 flex items-center justify-between gap-2"><h3 class="text-xs font-semibold text-mute">Reference images and documents</h3><button class="btn-o no-print" data-act="ref" data-id="${x.id}">${ic('paperclip', 'h-3.5 w-3.5')}Add link</button></div>${rs.length ? `<div class="space-y-1.5">${rs.map((r, i) => `<div class="flex min-w-0 items-center gap-2 text-[13px]"><a class="min-w-0 flex-1 truncate text-brand hover:underline" target="_blank" rel="noopener" href="${esc(r.link)}">${esc(r.caption || r.link)}</a><button class="ibtn no-print" data-act="refdel" data-id="${x.id}" data-ri="${i}" title="Remove" aria-label="Remove">${ic('trash-2', 'h-3.5 w-3.5')}</button></div>`).join('')}</div>` : '<p class="text-[13px] text-mute no-print">No references added.</p>'}</div>`;
  };
  function refForm(x) {
    miniForm('Add reference link', [{ k: 'link', label: 'Link (Drive, Dropbox or image URL)', value: '' }, { k: 'caption', label: 'Caption', value: '' }], 'Add', (v) => {
      if (!/^https?:\/\/\S+$/i.test(v.link.trim())) return 'Link must start with http:// or https://';
      (x.refs = x.refs || []).push({ link: v.link.trim(), caption: v.caption.trim() }); log(x, 'Added a reference: ' + esc(v.caption.trim() || v.link.trim())); A.toast('Reference added');
    }, x.id);
  }

  /* Payment receipt: opens a clean printable page for one payment */
  function receipt(x, p) {
    if (!p) return; const w = window.open('', '_blank'); if (!w) return A.toast('Allow pop-ups to print the receipt');
    const row = (k, v) => `<tr><td style="padding:6px 0;color:#666">${k}</td><td style="padding:6px 0;text-align:right"><b>${v}</b></td></tr>`;
    w.document.write(`<title>Receipt ${label(x)}</title><body style="font-family:system-ui,sans-serif;max-width:420px;margin:32px auto"><h2 style="margin:0">Payment receipt</h2><p style="color:#666;margin:4px 0 16px">Kunash Media</p><table style="width:100%;border-top:1px solid #ddd;border-bottom:1px solid #ddd">${row('Received from', esc(x.client))}${row('Against', label(x))}${row('Date', fd(p.date))}${row('Mode', esc(p.mode))}${p.ref ? row('Reference', esc(p.ref)) : ''}${row('Amount received', inr(p.amount))}${row('Invoice total', inr(total(x)))}${row('Balance now', inr(bal(x)))}</table><p style="color:#888;font-size:12px;margin-top:16px">This is a computer generated receipt.</p>`);
    w.document.close(); w.focus(); w.print();
  }
  function rzpForm(x) {
    miniForm('Create Razorpay payment link', [{ k: 'amount', label: 'Amount (₹)', type: 'number', value: Math.round(bal(x)), hint: 'Balance due: ' + inr(bal(x)) }], 'Create link', (v) => {
      const amt = parseFloat(v.amount); if (!(amt > 0) || amt > Math.round(bal(x))) return 'Enter an amount up to ' + inr(bal(x));
      const l = RZP.create(x, amt); x.links.push(l); log(x, `Created Razorpay link for ${inr(amt)}`); A.toast('Payment link created. Share it with the client');
    }, x.id);
  }

  /* TDS and commission boxes inside the invoice view */
  const tdsBlock = (x) => {
    if (x.flag === 'cancelled') return '';
    const t = x.tds, Bn = (act, lbl, icon, cls = 'btn-o') => `<button class="${cls} no-print" data-act="${act}" data-id="${x.id}">${ic(icon, 'h-3.5 w-3.5')}${lbl}</button>`;
    const head = (b) => `<div class="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 class="text-xs font-semibold text-mute">TDS deducted by client</h3><div class="flex flex-wrap gap-1.5">${b}</div></div>`;
    if (!t) return `<div>${head(Bn('tds', 'Add TDS', 'plus'))}<p class="text-[13px] text-mute">No TDS on this invoice.</p></div>`;
    const r = (k, v) => `<div class="flex justify-between gap-3 py-1.5 text-[13px]"><span class="text-mute">${k}</span><span class="min-w-0 break-words text-right font-medium">${v}</span></div>`;
    return `<div>${head(Bn('tds', 'Edit', 'pencil') + (!t.recv.length ? Bn('tdsdel', 'Remove', 'trash-2', 'btn-d') : '') + (tdsBal(x) > 0 ? Bn('tdsrecv', 'Record received', 'wallet', 'btn-p') : ''))}
      <div class="divide-y divide-line rounded-lg border border-line px-3">${r('Section', esc(t.sec) + ' at ' + t.pct + '%')}${r('TDS amount', inr(tdsAmt(x)))}${r('Net receivable', inr(total(x) - tdsAmt(x)))}${r('TDS received', inr(tdsRecv(x)))}${r('TDS receivable', inr(tdsBal(x)))}${t.cert ? r('Certificate', esc(t.cert)) : ''}${t.note ? r('Notes', esc(t.note)) : ''}</div>
      ${t.recv.length ? `<div class="mt-2 space-y-1">${t.recv.map((p) => `<div class="flex items-center justify-between gap-2 text-xs text-mute"><span class="min-w-0 truncate">${fs(p.date)}${p.ref ? ', ' + esc(p.ref) : ''}</span><b class="text-ink">${inr(p.amount)}</b></div>`).join('')}</div>` : ''}</div>`;
  };
  const commBlock = (x) => {
    if (x.flag === 'cancelled') return '';
    const cs = x.comms || [];
    return `<div class="no-print"><div class="mb-2 flex items-center justify-between gap-2"><h3 class="text-xs font-semibold text-mute">Commissions</h3><button class="btn-o" data-act="comm" data-id="${x.id}">${ic('plus', 'h-3.5 w-3.5')}Add commission</button></div>${cs.length ? `<div class="space-y-2">${cs.map((c) => `<div class="flex min-w-0 items-center gap-2 text-[13px]"><div class="min-w-0 flex-1"><b class="block truncate">${esc(c.person)}</b><span class="block truncate text-xs text-mute">${c.type}, ${c.basis === 'Percent' ? c.value + '% of subtotal' : 'fixed'}</span></div><b class="shrink-0">${inr(c.amount)}</b><span class="chip ${c.status === 'Paid' ? '' : 'am'}">${c.status}</span>${c.status !== 'Paid' ? `<button class="ibtn" data-act="commpaid" data-id="${x.id}" data-cid="${c.id}" title="Mark paid" aria-label="Mark paid">${ic('check', 'h-3.5 w-3.5')}</button><button class="ibtn" data-act="commdel" data-id="${x.id}" data-cid="${c.id}" title="Delete" aria-label="Delete commission">${ic('trash-2', 'h-3.5 w-3.5')}</button>` : ''}</div>`).join('')}</div>` : '<p class="text-[13px] text-mute">No commission on this invoice.</p>'}</div>`;
  };

  /* Module switch: Invoices & proformas / Commissions / TDS tracking */
  function renderMod() {
    const M = [['inv', 'Invoices & proformas', 'file-text'], ['comm', 'Commissions', 'users'], ['tds', 'TDS tracking', 'percent']];
    $('#mod').innerHTML = M.map(([k, l, i]) => `<button data-mod="${k}" class="flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium ${st.mod === k ? 'bg-card text-ink shadow-sm' : 'text-mute hover:text-ink'}">${ic(i, 'h-3.5 w-3.5')}${l}</button>`).join('');
    const on = st.mod === 'inv';
    ['#invCard', '#kpis', '#alert'].forEach((q) => $(q).classList.toggle('hidden', !on));
    $('#regCard').classList.toggle('hidden', on);
  }
  const box = (k, v) => `<div class="min-w-0 rounded-lg bg-bg p-3"><div class="ttl">${k}</div><div class="truncate text-lg font-bold leading-tight">${v}</div></div>`;
  const th = (t, r) => `<th class="px-2 py-2 font-medium ${r ? 'text-right' : ''}">${t}</th>`;

  function renderComm() {
    const all = I.filter((x) => !isPro(x) && x.flag !== 'cancelled').flatMap((x) => (x.comms || []).map((c) => ({ c, x })));
    const people = [...new Set(all.map(({ c }) => c.person))];
    if (st.cp && !people.includes(st.cp)) st.cp = '';
    const rows = all.filter(({ c }) => !st.cp || c.person === st.cp), sum = (f) => rows.filter(({ c }) => f(c)).reduce((t, { c }) => t + c.amount, 0);
    const per = people.map((p) => { const r = all.filter(({ c }) => c.person === p); return { p, type: r[0].c.type, tot: r.reduce((t, { c }) => t + c.amount, 0), pend: r.filter(({ c }) => c.status !== 'Paid').reduce((t, { c }) => t + c.amount, 0) }; });
    $('#regCard').innerHTML = `<div class="flex flex-wrap items-center gap-2 border-b border-line p-3"><b class="mr-auto text-[13px]">Commissions</b><select id="cpf" class="sel" aria-label="Person"><option value="">All people</option>${people.map((p) => `<option ${st.cp === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select><button class="btn-p" data-act="comm">${ic('plus', 'h-3.5 w-3.5')}Add commission</button></div>
      <div class="grid grid-cols-1 gap-2 p-3 sm:grid-cols-3">${box('Total commission', inr(sum(() => true)))}${box('Paid', inr(sum((c) => c.status === 'Paid')))}${box('Pending', inr(sum((c) => c.status !== 'Paid')))}</div>
      ${per.length ? `<div class="flex flex-wrap gap-2 px-3 pb-3">${per.map((q) => `<span class="chip" style="background:var(--hover);color:var(--ink)">${esc(q.p)} · ${inr(q.tot)}${q.pend ? ' (pending ' + inr(q.pend) + ')' : ''}</span>`).join('')}</div>` : ''}
      ${rows.length ? `<div class="overflow-x-auto"><table class="w-full min-w-[760px] text-[13px]"><thead><tr class="border-t border-line text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">Person</th>${th('Invoice')}${th('Client')}${th('Basis')}${th('Amount', 1)}${th('Status')}<th class="py-2 pl-2 pr-3 text-right font-medium">Action</th></tr></thead><tbody>${rows.map(({ c, x }) => `
        <tr class="border-t border-line hover:bg-hov/50"><td class="max-w-[200px] py-2 pl-3 pr-2"><b class="block truncate">${esc(c.person)}</b><span class="block truncate text-xs text-mute">${c.type}</span></td>
          <td class="whitespace-nowrap px-2"><button class="font-medium text-brand hover:underline" data-act="view" data-id="${x.id}">${label(x)}</button></td><td class="max-w-[170px] truncate px-2">${x.client}</td>
          <td class="whitespace-nowrap px-2 text-xs">${c.basis === 'Percent' ? c.value + '% of subtotal' : 'Fixed'}</td><td class="whitespace-nowrap px-2 text-right font-semibold">${inr(c.amount)}</td>
          <td class="px-2"><span class="chip ${c.status === 'Paid' ? '' : 'am'}">${c.status}${c.paidOn ? ' · ' + fs(c.paidOn) : ''}</span></td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${c.status !== 'Paid' ? `<button class="btn-o" data-act="commpaid" data-id="${x.id}" data-cid="${c.id}">${ic('check', 'h-3.5 w-3.5')}Mark paid</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>` : `<div class="grid place-items-center gap-2 border-t border-line px-4 py-12 text-center"><div class="ico">${ic('users')}</div><b>No commissions yet</b><span class="text-xs text-mute">Add a commission for a team member or an outside agent.</span></div>`}`;
  }

  function renderTds() {
    const rows = I.filter((x) => !isPro(x) && x.flag !== 'cancelled' && x.tds);
    const ded = rows.reduce((t, x) => t + tdsAmt(x), 0), rec = rows.reduce((t, x) => t + tdsRecv(x), 0);
    const hist = rows.flatMap((x) => x.tds.recv.map((p) => ({ p, x }))).sort((a, b) => b.p.date.localeCompare(a.p.date));
    $('#regCard').innerHTML = `<div class="border-b border-line p-3"><b class="text-[13px]">TDS tracking</b><p class="text-xs text-mute">TDS your clients cut from invoices, and how much of it has come back to you. Add TDS from the invoice.</p></div>
      <div class="grid grid-cols-1 gap-2 p-3 sm:grid-cols-3">${box('TDS deducted', inr(ded))}${box('TDS received', inr(rec))}${box('TDS receivable', inr(ded - rec))}</div>
      ${rows.length ? `<div class="overflow-x-auto"><table class="w-full min-w-[760px] text-[13px]"><thead><tr class="border-t border-line text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">Invoice</th>${th('Client')}${th('Section')}${th('TDS', 1)}${th('Received', 1)}${th('Balance', 1)}<th class="py-2 pl-2 pr-3 text-right font-medium">Action</th></tr></thead><tbody>${rows.map((x) => `
        <tr class="border-t border-line hover:bg-hov/50"><td class="whitespace-nowrap py-2 pl-3 pr-2"><button class="font-medium text-brand hover:underline" data-act="view" data-id="${x.id}">${label(x)}</button></td><td class="max-w-[170px] truncate px-2">${x.client}</td>
          <td class="whitespace-nowrap px-2 text-xs">${esc(x.tds.sec)} at ${x.tds.pct}%</td><td class="whitespace-nowrap px-2 text-right">${inr(tdsAmt(x))}</td><td class="whitespace-nowrap px-2 text-right">${inr(tdsRecv(x))}</td><td class="whitespace-nowrap px-2 text-right font-semibold">${inr(tdsBal(x))}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end">${tdsBal(x) > 0 ? `<button class="btn-o" data-act="tdsrecv" data-id="${x.id}">${ic('wallet', 'h-3.5 w-3.5')}Record</button>` : '<span class="text-xs text-mute">Settled</span>'}</div></td></tr>`).join('')}</tbody></table></div>` : `<div class="grid place-items-center gap-2 border-t border-line px-4 py-12 text-center"><div class="ico">${ic('percent')}</div><b>No TDS recorded</b><span class="text-xs text-mute">Open an invoice and choose Add TDS.</span></div>`}
      ${hist.length ? `<div class="border-t border-line p-3"><h3 class="mb-2 text-xs font-semibold text-mute">Payment history</h3><div class="space-y-1.5">${hist.map(({ p, x }) => `<div class="flex items-center justify-between gap-2 text-[13px]"><span class="min-w-0 truncate">${fs(p.date)} · ${label(x)}, ${x.client}${p.ref ? ' · ' + esc(p.ref) : ''}</span><b>${inr(p.amount)}</b></div>`).join('')}</div></div>` : ''}`;
  }

  /* Small overlay form used by the new features (sits on top of the invoice view) */
  function closeMf() { const m = $('#mf'); if (m) m.remove(); if (!$('#detail')) document.body.classList.remove('overflow-hidden'); }
  function miniForm(title, fields, okLabel, onSave, refreshId) {
    closeMf();
    const inp = 'h-9 w-full rounded-lg border border-line bg-card px-2.5 text-[13px] font-normal text-ink outline-none';
    const fieldHtml = (d) => `<label class="block text-xs font-medium text-mute">${esc(d.label)}${d.type === 'select' ? `<select name="${d.k}" class="${inp} mt-1">${d.opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(d.value) === String(v) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>` : d.type === 'textarea' ? `<textarea name="${d.k}" rows="2" class="${inp} mt-1 h-auto py-2">${esc(d.value || '')}</textarea>` : `<input name="${d.k}" type="${d.type || 'text'}" ${d.step ? `step="${d.step}"` : ''} value="${esc(d.value == null ? '' : d.value)}" class="${inp} mt-1">`}${d.hint ? `<span class="mt-1 block font-normal">${esc(d.hint)}</span>` : ''}</label>`;
    const el = document.createElement('div');
    el.id = 'mf'; el.className = 'ov'; el.style.zIndex = 60;
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(title)}" class="ov-box" style="max-width:460px">
      <div class="ov-h"><h2>${esc(title)}</h2><button data-mf="close" aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-3">${fields.map(fieldHtml).join('')}<p id="mferr" class="hidden text-xs font-medium text-[var(--red)]"></p></div>
      <div class="ov-ft"><button class="ov-no" data-mf="close">Cancel</button><button class="ov-ok" data-mf="save">${esc(okLabel)}</button></div></div>`;
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mf]');
      if (e.target === el || (b && b.dataset.mf === 'close')) { closeMf(); return; }
      if (!b) return;
      const v = {}; el.querySelectorAll('[name]').forEach((i) => { v[i.name] = i.value; });
      const err = onSave(v);
      if (err) { const m = el.querySelector('#mferr'); m.textContent = err; m.classList.remove('hidden'); return; }
      closeMf(); refresh(refreshId);
    });
    fields.forEach((d) => { if (d.on) el.querySelector(`[name="${d.k}"]`).addEventListener('change', (e) => d.on(e.target.value, el)); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }
  const nextNo = (pro) => Math.max(0, ...I.filter((i) => isPro(i) === pro).map((i) => i.no)) + 1;
  const gstOpts = ['18%', '12%', '5%', 'No GST'];

  /* TDS */
  const SEC = { '194C': 2, '194J': 10, '194H': 5, Other: 0 };
  function tdsForm(x) {
    const t = x.tds;
    miniForm(t ? 'Edit TDS' : 'Add TDS', [
      { k: 'sec', label: 'Section', type: 'select', value: t ? t.sec : '194C', opts: [['194C', '194C: Contractors and ad agencies'], ['194J', '194J: Professional or technical fees'], ['194H', '194H: Commission or brokerage'], ['Other', 'Other']], on: (v, root) => { root.querySelector('[name="pct"]').value = SEC[v]; } },
      { k: 'pct', label: 'TDS rate (%)', type: 'number', step: '0.01', value: t ? t.pct : 2, hint: 'Worked out on the amount before GST (' + inr(sub(x)) + ').' },
      { k: 'cert', label: 'Certificate or Form 16A number (optional)', value: t ? t.cert : '' },
      { k: 'note', label: 'Notes (optional)', type: 'textarea', value: t ? t.note : '' },
    ], t ? 'Save TDS' : 'Add TDS', (v) => {
      const pct = parseFloat(v.pct);
      if (!(pct >= 0 && pct <= 100)) return 'Enter a TDS rate between 0 and 100';
      const amt = Math.round((sub(x) * pct) / 100);
      if (amt + paid(x) > total(x)) return 'TDS plus payments cannot be more than the invoice total';
      if (t && amt < tdsRecv(x)) return 'TDS cannot be lower than the ' + inr(tdsRecv(x)) + ' already received';
      x.tds = { sec: v.sec, pct, cert: v.cert.trim(), note: v.note.trim(), recv: t ? t.recv : [] };
      log(x, `${t ? 'Updated' : 'Added'} TDS: ${v.sec} at ${pct}% = ${inr(amt)}. Net receivable ${inr(total(x) - amt)}`);
      A.toast('TDS saved. Net receivable ' + inr(total(x) - amt));
    }, x.id);
  }
  function tdsRecvForm(x) {
    miniForm('Record TDS received', [
      { k: 'amount', label: 'Amount (₹)', type: 'number', value: Math.round(tdsBal(x)), hint: 'TDS receivable: ' + inr(tdsBal(x)) },
      { k: 'date', label: 'Date', type: 'date', value: TODAY },
      { k: 'ref', label: 'Reference (optional)', value: '' },
    ], 'Record', (v) => {
      const amt = parseFloat(v.amount);
      if (!(amt > 0) || amt > Math.round(tdsBal(x))) return 'Enter an amount up to ' + inr(tdsBal(x));
      if (!v.date) return 'Choose a date';
      x.tds.recv.push({ date: v.date, amount: amt, ref: v.ref.trim() });
      log(x, `Recorded TDS received ${inr(amt)}${v.ref.trim() ? ' (' + esc(v.ref.trim()) + ')' : ''}. TDS receivable ${inr(tdsBal(x))}`);
      A.toast('TDS received recorded');
    }, x.id);
  }

  /* Commission */
  function commForm(x) {
    const live = I.filter((i) => !isPro(i) && i.flag !== 'cancelled'), f = [];
    if (!x) f.push({ k: 'inv', label: 'Invoice', type: 'select', value: live[0] && live[0].id, opts: live.map((i) => [i.id, label(i) + ', ' + i.client]) });
    f.push(
      { k: 'member', label: 'Team member', type: 'select', value: '', opts: [['', 'None (outside agent)'], ...A.team] },
      { k: 'agent', label: 'Outside agent name', hint: 'Fill this if the commission is for someone outside your team.' },
      { k: 'basis', label: 'Commission type', type: 'select', value: 'Fixed', opts: [['Fixed', 'Fixed amount'], ['Percent', 'Percent of subtotal']] },
      { k: 'value', label: 'Amount (₹) or percent', type: 'number', step: '0.01', value: '' },
    );
    miniForm('Add commission', f, 'Add commission', (v) => {
      const inv = x || find(v.inv); if (!inv) return 'Choose an invoice';
      const agent = (v.agent || '').trim(), person = agent || v.member;
      if (!person) return 'Choose a team member or type an agent name';
      const val = parseFloat(v.value);
      if (!(val > 0)) return 'Enter an amount or percent greater than 0';
      if (v.basis === 'Percent' && val > 100) return 'Percent cannot be more than 100';
      const amount = Math.round(v.basis === 'Percent' ? (sub(inv) * val) / 100 : val);
      if (amount > sub(inv)) return 'Commission cannot be more than the invoice subtotal (' + inr(sub(inv)) + ')';
      inv.comms = inv.comms || [];
      const id = Math.max(0, ...I.flatMap((i) => (i.comms || []).map((c) => c.id))) + 1;
      inv.comms.push({ id, person, type: agent ? 'Outside agent' : 'Team member', basis: v.basis, value: val, amount, status: 'Pending', paidOn: '' });
      log(inv, `Added commission of ${inr(amount)} for ${esc(person)}`); A.toast('Commission added for ' + person);
    }, x && x.id);
  }

  /* Proforma */
  function proForm(pre = {}) {
    miniForm('New proforma invoice', [
      { k: 'client', label: 'Client', type: 'select', value: pre.client || A.clients[0], opts: A.clients },
      { k: 'due', label: 'Valid till', type: 'date', value: addDays(15) },
      { k: 'desc', label: 'Description', value: pre.desc || '' },
      { k: 'qty', label: 'Quantity', type: 'number', value: 1 },
      { k: 'rate', label: 'Rate (₹)', type: 'number', value: pre.rate || '' },
      { k: 'gst', label: 'GST', type: 'select', value: '18%', opts: gstOpts },
      { k: 'note', label: 'Notes (optional)', type: 'textarea', value: '' },
    ], 'Create proforma', (v) => {
      const qty = parseFloat(v.qty), rate = parseFloat(v.rate);
      if (!v.desc.trim()) return 'Add a description';
      if (!(qty > 0)) return 'Quantity must be more than 0';
      if (!(rate > 0)) return 'Enter a rate greater than 0';
      if (!v.due || v.due < TODAY) return 'Valid till date cannot be in the past';
      const no = nextNo(true), n = mk(no, v.client, TODAY, v.due, [[v.desc.trim(), qty, rate]], gstOf(v.gst), []);
      n.type = 'proforma'; n.id = 9000 + no; n.note = v.note.trim(); n.log = [[ME, 'Created the proforma', 'Just now']];
      I.unshift(n); Object.assign(st, { mod: 'inv', tab: 'Proforma', page: 1 }); A.toast(label(n) + ' created for ' + v.client);
    });
  }
  function convertPro(x) {
    if (!x || !isPro(x) || x.convertedTo || x.flag === 'cancelled') return;
    const n = mk(nextNo(false), x.client, TODAY, addDays(15), x.items.map((i) => [i.desc, i.qty, i.rate]), x.gst, []);
    n.note = x.note; n.fromPro = label(x); n.log = [[ME, 'Created from ' + label(x) + ' and sent to the client', 'Just now']];
    x.convertedTo = n.no; log(x, 'Converted to ' + label(n));
    I.unshift(n); Object.assign(st, { mod: 'inv', tab: 'All', page: 1 }); render(); detail(n.id); A.toast(label(x) + ' converted to ' + label(n));
  }

  /* Invoice view: centered overlay, can be printed or saved as PDF */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  function detail(id) {
    const x = find(id); if (!x) return;
    closeDetail();
    const s = status(x);
    const row = (k, v) => `<div class="grid grid-cols-[88px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${k}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const tot = (k, v, b) => `<div class="flex justify-between gap-3 py-1 text-[13px] ${b ? 'border-t border-line pt-2 text-sm font-bold' : ''}"><span class="${b ? '' : 'text-mute'}">${k}</span><span class="whitespace-nowrap">${v}</span></div>`;
    const note = s === 'Overdue' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--redbg)] p-3 text-[13px] font-semibold text-[var(--red)]">${ic('alert-triangle')}Overdue by ${days(TODAY, x.due)} days. Balance ${inr(bal(x))}.</div>` : s === 'Paid' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--grnbg)] p-3 text-[13px] font-semibold text-[var(--grn)]">${ic('circle-check')}Paid in full</div>` : s === 'Cancelled' ? `<div class="rounded-lg bg-[var(--hover)] p-3 text-[13px] font-semibold text-mute">This invoice was cancelled.</div>` : '';
    const B = (act, lbl, icon, cls) => `<button class="${cls}" data-act="${act}" data-id="${x.id}">${ic(icon, 'h-3.5 w-3.5')}${lbl}</button>`;
    const btns = [];
    if (owing(x)) btns.push(B('pay', 'Record payment', 'wallet', 'btn-p'), B('remind', 'Send reminder', 'bell-ring', 'btn-o'));
    if (s === 'Draft') btns.push(B('send', 'Send invoice', 'send', 'btn-p'), B('edit', 'Edit', 'pencil', 'btn-o'));
    if (isPro(x) && s === 'Proforma') btns.push(B('convert', 'Convert to invoice', 'file-check', 'btn-p'));
    if (s !== 'Cancelled' && s !== 'Draft') btns.push(B('wa', 'WhatsApp', 'message-circle', 'btn-o'), B('mail', 'Email', 'mail', 'btn-o'));
    btns.push(B('print', 'Print / PDF', 'printer', 'btn-o'));
    if (s !== 'Cancelled' && s !== 'Paid' && s !== 'Converted') btns.push(B('cancel', isPro(x) ? 'Cancel proforma' : 'Cancel invoice', 'ban', 'btn-d ml-auto'));
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Invoice" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${label(x)}</h2><span class="block truncate text-xs text-mute">${x.client}</span></div>${chip(s)}<button data-close aria-label="Close" class="ov-x no-print">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        ${isPro(x) && s === 'Proforma' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--soft)] p-3 text-[13px] font-semibold text-[var(--or)]">${ic('file-check')}Quotation. Not counted in billed or outstanding until converted.</div>` : ''}
        ${note}
        <div class="divide-y divide-line">${row(isPro(x) ? 'Quotation for' : 'Billed to', x.client)}${row('Issued', fd(x.issued))}${row(isPro(x) ? 'Valid till' : 'Due', fd(x.due))}${x.fromPro ? row('Created from', x.fromPro) : ''}${x.convertedTo ? row('Converted to', 'INV-' + pad(x.convertedTo)) : ''}</div>
        <div class="overflow-x-auto"><table class="w-full min-w-[360px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-1.5 pr-2 font-medium">Description</th><th class="px-2 font-medium">Qty</th><th class="px-2 font-medium">Rate</th><th class="py-1.5 pl-2 text-right font-medium">Amount</th></tr></thead><tbody>${x.items.map((i) => `<tr class="border-t border-line"><td class="py-2 pr-2">${i.desc}</td><td class="px-2">${i.qty}</td><td class="whitespace-nowrap px-2">${inr(i.rate)}</td><td class="whitespace-nowrap py-2 pl-2 text-right">${inr(i.qty * i.rate)}</td></tr>`).join('')}</tbody></table></div>
        <div class="rounded-lg bg-bg p-3">${tot('Subtotal', inr(sub(x)))}${tot(x.gst ? 'GST ' + x.gst + '%' : 'GST', inr(tax(x)))}${tot('Total', inr(total(x)), 1)}${isPro(x) ? '' : (x.tds ? tot('TDS cut by client (' + esc(x.tds.sec) + ', ' + x.tds.pct + '%)', '- ' + inr(tdsAmt(x))) + tot('Net receivable', inr(total(x) - tdsAmt(x)), 1) : '') + tot('Paid', inr(paid(x))) + tot('Balance due', inr(bal(x)), 1)}</div>
        ${x.note ? `<p class="break-words text-[13px] text-mute">${x.note}</p>` : ''}
        ${isPro(x) ? '' : `<div><h3 class="mb-2 text-xs font-semibold text-mute">Payments</h3>${x.pays.length ? `<div class="space-y-2">${x.pays.map((p, pi) => `<div class="flex min-w-0 items-center gap-2 text-[13px]"><span class="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--grnbg)] text-[var(--grn)]">${ic('indian-rupee', 'h-3.5 w-3.5')}</span><div class="min-w-0 flex-1"><b class="block">${inr(p.amount)}</b><span class="block truncate text-xs text-mute">${p.mode}${p.ref ? ', ' + p.ref : ''}</span></div><span class="shrink-0 text-xs text-mute">${fs(p.date)}</span><button class="ibtn no-print" data-act="receipt" data-id="${x.id}" data-pi="${pi}" title="Print receipt" aria-label="Print receipt">${ic('printer', 'h-3.5 w-3.5')}</button></div>`).join('')}</div>` : '<p class="text-[13px] text-mute">No payments recorded yet.</p>'}</div>`}
        ${refBlock(x)}${isPro(x) ? '' : onlineBlock(x) + tdsBlock(x) + commBlock(x)}
        <div class="no-print"><h3 class="mb-2 text-xs font-semibold text-mute">Activity</h3><div class="space-y-2.5">${x.log.map(([who, text, when]) => `<div class="flex gap-2.5 text-[13px]"><span class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"></span><div class="min-w-0"><div class="break-words">${text}</div><div class="text-xs text-mute">${who}, ${when}</div></div></div>`).join('')}</div></div>
      </div>
      <div class="no-print ov-ft start">${btns.join('')}</div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }
  const refresh = (id) => { render(); if ($('#detail')) (find(id) ? detail(id) : closeDetail()); };

  function exportCsv() {
    const rows = filtered(), esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const csv = [['Invoice', 'Client', 'Issued', 'Due', 'Subtotal', 'GST', 'Total', 'TDS', 'Paid', 'Balance', 'Status'], ...rows.map((x) => [label(x), x.client, x.issued, x.due, sub(x), tax(x), total(x), tdsAmt(x), paid(x), bal(x), status(x)])].map((r) => r.map(esc).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'invoices.csv'; document.body.append(a); a.click(); a.remove();
    A.toast(`Exported ${rows.length} invoices`);
  }

  /* Clicks */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (t) { st.tab = t.dataset.tab; st.page = 1; render(); return; }
    const md = e.target.closest('[data-mod]'); if (md) { st.mod = md.dataset.mod; render(); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, x = find(b.dataset.id);
    if (a === 'csv') exportCsv();
    else if (a === 'newpro') proForm();
    else if (a === 'convert') convertPro(x);
    else if (a === 'tds' && x) tdsForm(x);
    else if (a === 'tdsrecv' && x) tdsRecvForm(x);
    else if (a === 'tdsdel' && x && x.tds && !x.tds.recv.length) { x.tds = null; log(x, 'Removed TDS'); A.toast('TDS removed'); refresh(x.id); }
    else if (a === 'comm') commForm(x || null);
    else if (a === 'commpaid' && x) { const c = (x.comms || []).find((q) => q.id === +b.dataset.cid); if (c) { c.status = 'Paid'; c.paidOn = TODAY; log(x, `Marked commission of ${inr(c.amount)} paid to ${esc(c.person)}`); A.toast('Commission marked paid'); refresh(x.id); } }
    else if (a === 'commdel' && x) { x.comms = (x.comms || []).filter((q) => q.id !== +b.dataset.cid); log(x, 'Deleted a pending commission'); refresh(x.id); }
    else if (a === 'ref' && x) refForm(x);
    else if (a === 'refdel' && x) { x.refs.splice(+b.dataset.ri, 1); log(x, 'Removed a reference'); refresh(x.id); }
    else if (a === 'receipt' && x) receipt(x, x.pays[+b.dataset.pi]);
    else if (a === 'rzp' && x) rzpForm(x);
    else if (a === 'rzpcopy' && x) { const l = x.links.find((q) => q.id === b.dataset.lid); navigator.clipboard && navigator.clipboard.writeText(l.url); A.toast('Link copied'); }
    else if (a === 'rzpqr' && x) { const l = x.links.find((q) => q.id === b.dataset.lid); window.open('https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=' + encodeURIComponent(l.url), '_blank'); }
    else if (a === 'rzpcheck' && x) { const l = x.links.find((q) => q.id === b.dataset.lid), amt = Math.min(l.amount, Math.round(bal(x))); if (amt > 0) { x.pays.push({ date: TODAY, amount: amt, mode: 'Razorpay', ref: l.id, by: 'Razorpay' }); log(x, `Razorpay payment of ${inr(amt)} received automatically`); } l.status = 'Paid'; A.toast('Payment found and posted to ' + label(x)); refresh(x.id); }
    else if (a === 'rzpcancel' && x) { x.links.find((q) => q.id === b.dataset.lid).status = 'Cancelled'; log(x, 'Cancelled a Razorpay link'); refresh(x.id); }
    else if (a === 'wa' && x) { window.open('https://wa.me/?text=' + encodeURIComponent(shareMsg(x)), '_blank'); log(x, 'Opened WhatsApp to send ' + label(x)); refresh(x.id); }
    else if (a === 'mail' && x) { log(x, 'Opened email to send ' + label(x)); location.href = 'mailto:?subject=' + encodeURIComponent(label(x) + ' from Kunash Media') + '&body=' + encodeURIComponent(shareMsg(x)); }
    else if (a === 'view' && x) detail(x.id);
    else if (a === 'print') window.print();
    else if (a === 'pay') A.openForm('payment', { id: x.id, invoice: label(x) + ', ' + x.client, balance: inr(bal(x)), amount: Math.round(bal(x)), date: TODAY, mode: 'UPI' });
    else if (a === 'remind') A.openForm('remind', { id: x.id, client: x.client, msg: `Hello, invoice ${label(x)} for ${inr(bal(x))} ${status(x) === 'Overdue' ? 'was due on ' + fs(x.due) : 'is due on ' + fs(x.due)}. Please arrange the payment. Thank you.` });
    else if (a === 'send') { x.flag = ''; log(x, 'Sent the invoice to the client'); A.toast(label(x) + ' sent to ' + x.client); refresh(x.id); }
    else if (a === 'edit') { const i = x.items[0]; A.openForm('invoiceEdit', { id: x.id, client: x.client, due: x.due, desc: i.desc, qty: i.qty, rate: i.rate, gst: x.gst ? x.gst + '%' : 'No GST', note: x.note }); }
    else if (a === 'cancel') A.openForm('invoiceCancel', { id: x.id, invoice: label(x) + ', ' + x.client });
    else if (a === 'prev') { st.page--; render(); } else if (a === 'next') { st.page++; render(); }
    else if (a === 'clear') { Object.assign(st, { tab: 'All', q: '', c: '', d: '', page: 1 }); $('#q').value = ''; $n('#fc').value = ''; $n('#fdu').value = ''; render(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) { if ($('#mf')) closeMf(); else closeDetail(); }
  });
  document.addEventListener('change', (e) => { if (e.target.id === 'cpf') { st.cp = e.target.value; render(); } });
  const bind = (id, key, ev = 'change') => $n(id).addEventListener(ev, (e) => { st[key] = e.target.value; st.page = 1; render(); });
  bind('#q', 'q', 'input'); bind('#fst', 'tab'); bind('#fc', 'c'); bind('#fdu', 'd'); bind('#so', 'so');
  $('#vt').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; render(); } };

  /* Overlay forms */
  const gstOf = (g) => (g === 'No GST' ? 0 : parseInt(g, 10));
  document.addEventListener('form:saved', ({ detail: { key, data, vals } }) => {
    const x = vals && vals.id ? find(vals.id) : null;
    if (key === 'invoice') {
      const no = nextNo(false), send = data.action === 'Create and send';
      const n = mk(no, data.client, TODAY, data.due, [[data.desc, +data.qty || 1, +data.rate || 0]], gstOf(data.gst), [], send ? '' : 'draft');
      n.note = data.note || ''; n.log = [[ME, send ? 'Created and sent the invoice' : 'Created the invoice as a draft', 'Just now']];
      I.unshift(n); Object.assign(st, { tab: 'All', so: 'new', page: 1 }); $n('#so').value = 'new';
      if (send) A.toast(label(n) + ' sent to ' + data.client);
    } else if (key === 'invoiceEdit' && x) {
      Object.assign(x, { client: data.client, due: data.due, gst: gstOf(data.gst), note: data.note || '', items: [{ desc: data.desc, qty: +data.qty || 1, rate: +data.rate || 0 }] }); log(x, 'Edited the draft');
    } else if (key === 'payment' && x) {
      const amt = +data.amount;
      if (!(amt > 0) || amt > Math.round(bal(x))) { A.toast('Payment not saved: enter an amount up to ' + inr(bal(x))); return; }
      x.pays.push({ date: data.date, amount: amt, mode: data.mode, ref: data.ref || '', by: ME });
      log(x, `Recorded ${inr(amt)} via ${data.mode}${data.ref ? ' (' + data.ref + ')' : ''}${bal(x) <= 0 ? '. Invoice is now paid.' : ''}`);
      A.toast(bal(x) <= 0 ? label(x) + ' paid in full' : 'Payment recorded. Balance ' + inr(bal(x)));
    } else if (key === 'invoiceCancel' && x) { x.flag = 'cancelled'; log(x, 'Cancelled: ' + data.reason + (data.note ? ' (' + data.note + ')' : '')); }
    else if (key === 'remind' && x) log(x, 'Payment reminder sent to client');
    else return;
    refresh(x ? x.id : undefined);
  });

  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  render();
  /* Opened from a lead (leads.html "Create invoice / proforma"): open the form with the lead's details filled in */
  const qp = new URLSearchParams(location.search);
  if (qp.get('from') === 'lead') {
    const pre = { client: qp.get('client') || '', desc: qp.get('desc') || '', rate: qp.get('rate') || '' };
    history.replaceState(null, '', location.pathname);
    if (qp.get('type') === 'proforma') proForm(pre); else A.openForm('invoice', { ...pre, due: addDays(15), qty: 1, gst: '18%' });
  }
})();