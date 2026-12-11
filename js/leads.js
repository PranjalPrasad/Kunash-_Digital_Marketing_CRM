/* Leads page only. Sample data: replace `L` with API data later.
   Added in this version (from the Trakor CRM):
   1. Pipeline settings: add / rename / reorder stages (e.g. Proposal Sent, Negotiation).
   2. Activity log with attempt limits (e.g. 5 x Not Picking Call -> Lost) and auto follow-up dates.
   3. Lead score: points for interest, stage and activities. Top scored chip + Score column.
   4. Lead tools are shown as tiles above the table (no dropdown); popups sit above the topbar (z-[100]).
   5. Calendar is a month grid; Auto-assign has its own panel; Bulk WhatsApp is built in (no modals.js form needed). */
(function () {
  const A = window.AdDesk, $ = (s) => document.querySelector(s), $n = (s) => $(s) || document.createElement('div');
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const TODAY = '2026-11-18', PAGE = 10, ME = 'John Doe';
  const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const val = (n) => (n >= 100000 ? '₹' + +(n / 100000).toFixed(2) + 'L' : inr(n));
  const fd = (i) => new Date(i + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const AV = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const addDays = (n) => { const d = new Date(TODAY + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  /* Backdrop classes shared by every popup of this page (above the topbar and sidebar) */
  const OVL = 'fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 sm:p-6';
  /* ---- Pipeline settings: stages, activity rules, score points. Saved in the browser; replace with API later. ---- */
  const SYS = ['New', 'Won', 'Lost']; /* system stages: cannot be renamed, moved or deleted */
  const CFG_KEY = 'adesk_lead_cfg_v1';
  /* Activity rule: max = attempts allowed (0 = no limit), to = what happens at the limit ('Lost', a stage name, or 'Stay'),
     fu = auto follow-up in N days (0 = none), pts = lead score points per attempt */
  const DEFAULT_CFG = {
    stages: ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'],
    pts: { New: 0, Contacted: 10, Qualified: 25, 'Proposal Sent': 40, Negotiation: 50, Won: 100, Lost: 0 },
    rating: { Hot: 20, Warm: 10, Cold: 0 },
    acts: [
      { name: 'Not Picking Call', max: 5, to: 'Lost', fu: 1, pts: -3 },
      { name: 'Call Back Required', max: 0, to: 'Stay', fu: 1, pts: 5 },
      { name: 'Follow Up', max: 0, to: 'Stay', fu: 2, pts: 5 },
      { name: 'Send Demo WhatsApp', max: 0, to: 'Stay', fu: 2, pts: 10 },
      { name: 'Price Details', max: 0, to: 'Stay', fu: 3, pts: 10 },
      { name: "Don't Call Me", max: 1, to: 'Lost', fu: 0, pts: -10 },
    ],
  };
  const loadCfg = () => {
    const d = JSON.parse(JSON.stringify(DEFAULT_CFG));
    try {
      const c = JSON.parse(localStorage.getItem(CFG_KEY) || 'null');
      if (c && Array.isArray(c.stages) && SYS.every((x) => c.stages.includes(x)) && Array.isArray(c.acts)) {
        const mid = c.stages.filter((x) => !SYS.includes(x));
        return { stages: ['New', ...mid, 'Won', 'Lost'], pts: { ...d.pts, ...(c.pts || {}) }, rating: { ...d.rating, ...(c.rating || {}) }, acts: c.acts };
      }
    } catch (e) { /* ignore */ }
    return d;
  };
  let CFG = loadCfg();
  let STATUS = CFG.stages;
  const SRC = { 'Meta Lead Ad': 'megaphone', 'Google Ads': 'search', Website: 'globe', Manual: 'user-plus' };
  A.clients = ['Sharma Garments', 'Kapoor Jewellers', 'Urban Brew Café', 'FitZone Gym', 'Glow Salon', 'Green Basket', 'Bright Smiles Dental', 'Nest Interiors', 'EduSpark Classes', 'Zenith Motors'];

  /* name, client, campaign, source, status, interest, owner, value, created, follow-up, note, lost reason */
  const R = [
    ['Aditi Verma', 'Sharma Garments', 'Diwali Sale 2026', 'Meta Lead Ad', 'New', 'Hot', '', 12000, '2026-11-18', '2026-11-18', 'Asked about silk sarees under ₹5,000.'],
    ['Rahul Deshmukh', 'Sharma Garments', 'Diwali Sale 2026', 'Google Ads', 'Contacted', 'Warm', 'Riya Shah', 8500, '2026-11-16', '2026-11-19', 'Will visit the store this weekend.'],
    ['Sunita Rao', 'Glow Salon', 'Bridal Package', 'Meta Lead Ad', 'Qualified', 'Hot', 'Neha Rao', 25000, '2026-11-14', '2026-11-18', 'Wedding on 12 Dec. Wants a trial makeup first.'],
    ['Mohit Jain', 'FitZone Gym', 'Membership Drive', 'Meta Lead Ad', 'New', 'Warm', '', 11999, '2026-11-18', '', ''],
    ['Kavita Patil', 'FitZone Gym', 'Membership Drive', 'Meta Lead Ad', 'Contacted', 'Cold', 'Kabir Jain', 11999, '2026-11-12', '2026-11-17', 'Not picking up calls. Try WhatsApp.'],
    ['Amit Shah', 'Urban Brew Café', 'Cold Coffee Offer', 'Website', 'Won', 'Warm', 'Neha Rao', 4500, '2026-11-05', '', 'Booked a corporate coffee order.'],
    ['Neha Kulkarni', 'Nest Interiors', 'Winter Collection', 'Website', 'Qualified', 'Hot', 'Kabir Jain', 32000, '2026-11-15', '2026-11-20', 'Interested in the 3-seater sofa.'],
    ['Rohan Mehta', 'Zenith Motors', 'Year-end Car Fest', 'Google Ads', 'New', 'Hot', '', 600000, '2026-11-18', '2026-11-18', 'Wants a test drive and exchange quote.'],
    ['Pooja Nair', 'Bright Smiles Dental', 'Dental Checkup Camp', 'Meta Lead Ad', 'New', 'Warm', 'Riya Shah', 3000, '2026-11-17', '2026-11-19', ''],
    ['Sanjay Gupta', 'Kapoor Jewellers', 'Dhanteras Gold Offer', 'Manual', 'Won', 'Hot', 'Kabir Jain', 76000, '2026-10-28', '', 'Bought two 10 g coins.'],
    ['Farah Khan', 'EduSpark Classes', 'Exam Prep Batch', 'Website', 'Contacted', 'Warm', 'Neha Rao', 10500, '2026-11-13', '2026-11-18', 'Asked about the fee after the price drop.'],
    ['Vikas Pawar', 'Green Basket', 'Fresh Veg Weekend', 'Google Ads', 'Lost', 'Cold', 'Riya Shah', 1200, '2026-11-09', '', '', 'Outside service area'],
    ['Divya Iyer', 'Glow Salon', 'Bridal Package', 'Meta Lead Ad', 'Contacted', 'Hot', 'Neha Rao', 24999, '2026-11-17', '2026-11-19', 'Comparing two salons.'],
    ['Arjun Kapoor', 'Kapoor Jewellers', 'Dhanteras Gold Offer', 'Meta Lead Ad', 'Lost', 'Cold', 'Kabir Jain', 38500, '2026-11-01', '', '', 'Price too high'],
    ['Meena Joshi', 'Sharma Garments', 'Diwali Sale 2026', 'Meta Lead Ad', 'Won', 'Hot', 'Riya Shah', 15000, '2026-11-02', '', 'Ordered 3 sarees.'],
    ['Tushar Bhosale', 'Zenith Motors', 'Year-end Car Fest', 'Manual', 'Qualified', 'Warm', 'Neha Rao', 450000, '2026-11-16', '2026-11-21', 'Wants to finalise after the exchange valuation.'],
    ['Isha Malhotra', 'Nest Interiors', 'Winter Collection', 'Meta Lead Ad', 'New', 'Cold', '', 25600, '2026-11-18', '', ''],
    ['Karan Singh', 'Urban Brew Café', 'Cold Coffee Offer', 'Meta Lead Ad', 'Contacted', 'Cold', 'Riya Shah', 800, '2026-11-15', '2026-11-16', ''],
    ['Priyanka Chavan', 'Sharma Garments', 'Diwali Sale 2026', 'Meta Lead Ad', 'Proposal Sent', 'Hot', 'Riya Shah', 18000, '2026-11-11', '2026-11-19', 'Sent the wedding saree catalogue.'],
    ['Nikhil Joshi', 'Zenith Motors', 'Year-end Car Fest', 'Google Ads', 'Negotiation', 'Hot', 'Kabir Jain', 720000, '2026-11-08', '2026-11-18', 'Negotiating the exchange value of his old hatchback.'],
    ['Swati Kulkarni', 'Bright Smiles Dental', 'Dental Checkup Camp', 'Meta Lead Ad', 'Contacted', 'Warm', 'Riya Shah', 4500, '2026-11-16', '2026-11-18', 'Wants a weekend appointment.'],
    ['Harsh Vora', 'Kapoor Jewellers', 'Dhanteras Gold Offer', 'Meta Lead Ad', 'Proposal Sent', 'Warm', 'Neha Rao', 52000, '2026-11-06', '2026-11-17', 'Quote sent for gold coins and a chain.'],
    ['Anjali Menon', 'Glow Salon', 'Bridal Package', 'Website', 'New', 'Hot', '', 24999, '2026-11-18', '2026-11-18', 'Wants a bridal trial this week.'],
    ['Deepak Chauhan', 'FitZone Gym', 'Membership Drive', 'Google Ads', 'Qualified', 'Warm', 'Kabir Jain', 11999, '2026-11-14', '2026-11-19', 'Visiting the gym on Thursday.'],
    ['Ritu Agarwal', 'Nest Interiors', 'Winter Collection', 'Meta Lead Ad', 'Negotiation', 'Hot', 'Kabir Jain', 54000, '2026-11-05', '2026-11-18', 'Asked for a discount on the dining set.'],
    ['Sameer Qureshi', 'Urban Brew Café', 'Cold Coffee Offer', 'Meta Lead Ad', 'New', 'Cold', '', 1500, '2026-11-17', '', ''],
    ['Lata Bhide', 'EduSpark Classes', 'Exam Prep Batch', 'Meta Lead Ad', 'Qualified', 'Hot', 'Neha Rao', 22500, '2026-11-12', '2026-11-20', 'Parent wants a demo class for Class 12.'],
    ['Gaurav Saxena', 'Zenith Motors', 'Year-end Car Fest', 'Website', 'Contacted', 'Warm', 'Riya Shah', 550000, '2026-11-15', '2026-11-19', 'Comparing with another dealer.'],
    ['Mansi Deshpande', 'Green Basket', 'Healthy Tiffin Launch', 'Meta Lead Ad', 'Contacted', 'Warm', 'Neha Rao', 3600, '2026-11-14', '2026-11-18', 'Wants a trial week of tiffins.'],
    ['Yash Thakur', 'Sharma Garments', 'Diwali Sale 2026', 'Google Ads', 'Lost', 'Cold', 'Riya Shah', 6500, '2026-11-03', '', '', 'Bought from a competitor'],
    ['Bhavna Soni', 'Glow Salon', 'Bridal Package', 'Meta Lead Ad', 'Won', 'Hot', 'Neha Rao', 24999, '2026-11-04', '', 'Booked the bridal package for 5 Dec.'],
    ['Rajesh Naik', 'FitZone Gym', 'Membership Drive', 'Manual', 'Won', 'Warm', 'Kabir Jain', 11999, '2026-11-07', '', 'Joined the annual plan.'],
    ['Tanvi Kamat', 'Kapoor Jewellers', 'Dhanteras Gold Offer', 'Website', 'New', 'Warm', '', 31000, '2026-11-18', '2026-11-18', 'Wants to see diamond earrings.'],
    ['Omkar Pawar', 'Nest Interiors', 'Winter Collection', 'Google Ads', 'Lost', 'Cold', 'Kabir Jain', 18000, '2026-11-02', '', '', 'Not interested anymore'],
    ['Shruti Rane', 'Bright Smiles Dental', 'Dental Checkup Camp', 'Website', 'Qualified', 'Hot', 'Riya Shah', 6500, '2026-11-13', '2026-11-20', 'Interested in teeth whitening.'],
    ['Faisal Sheikh', 'Urban Brew Café', 'Cold Coffee Offer', 'Manual', 'Contacted', 'Warm', 'Neha Rao', 6000, '2026-11-10', '2026-11-15', 'Bulk order for an office pantry.'],
    ['Kiran Patankar', 'EduSpark Classes', 'Exam Prep Batch', 'Website', 'New', 'Warm', '', 25000, '2026-11-18', '', ''],
    ['Sneha Gokhale', 'Green Basket', 'Fresh Veg Weekend', 'Google Ads', 'Won', 'Warm', 'Riya Shah', 2400, '2026-11-06', '', 'Subscribed to the weekly basket.'],
    ['Vivek Kale', 'Zenith Motors', 'Year-end Car Fest', 'Meta Lead Ad', 'Proposal Sent', 'Warm', 'Neha Rao', 480000, '2026-11-09', '2026-11-16', 'Quotation sent for the extended warranty.'],
    ['Nandini Rao', 'Sharma Garments', 'Diwali Sale 2026', 'Website', 'Contacted', 'Cold', 'Riya Shah', 3200, '2026-11-13', '2026-11-17', 'Asked for a size chart.'],
  ];
  const mk = (id, [name, client, campaign, source, status, rating, owner, value, created, followup, notes, lost], log) => ({
    id, name, client, campaign, source, status, rating, owner, value, created, followup, notes, lost: lost || '', acts: {},
    phone: '+91 9' + String(8000000000 + id * 7919317).slice(-9).replace(/(\d{4})(\d{5})/, '$1 $2'), email: name.split(' ')[0].toLowerCase() + '@example.com',
    log: log || [['System', 'Lead received from ' + source, fd(created)]],
  });
  const KEY = 'adesk_leads_v2';
  let L = R.map((r, i) => mk(i + 1, r));
  try { const saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(saved) && saved.length) L = saved; } catch (e) { /* ignore */ }
  /* Leads delivered by Meta forms. In demo mode js/meta-api.js puts them in this queue; in live mode the backend saves them
     and this queue stays empty. A repeat phone number adds a note to the old lead instead of creating a duplicate. */
  try {
    const QK = 'adesk_incoming_leads_v1', inc = JSON.parse(localStorage.getItem(QK) || '[]');
    if (Array.isArray(inc) && inc.length) {
      const last10 = (p) => String(p || '').replace(/\D/g, '').slice(-10);
      let nid = Math.max(0, ...L.map((x) => x.id));
      inc.forEach((d) => {
        const old = L.find((x) => last10(x.phone) === last10(d.phone));
        if (old) { old.log.unshift(['System', 'Repeat enquiry from Meta form: ' + d.formName, 'Just now']); return; }
        const n = mk(++nid, [d.name, d.client, d.campaign || '', 'Meta Lead Ad', 'New', d.rating || 'Warm', d.owner || '', 0, TODAY, d.rating === 'Cold' ? '' : TODAY, ''],
          [['System', 'Lead received from Meta form: ' + d.formName, 'Just now']]);
        n.phone = d.phone; n.email = d.email || ''; n.city = d.city || ''; n.answers = d.answers || [];
        L.unshift(n);
      });
      localStorage.removeItem(QK);
    }
  } catch (e) { /* ignore */ }
  L.forEach((l) => { if (!STATUS.includes(l.status)) l.status = 'New'; if (!l.acts) l.acts = {}; });
  L.forEach((l) => { if (l.client && !A.clients.includes(l.client)) A.clients.push(l.client); });
  const find = (id) => L.find((l) => l.id === +id);
  const open = (l) => l.status !== 'Won' && l.status !== 'Lost';
  const due = (l) => open(l) && l.followup && l.followup <= TODAY;
  const nextOf = (l) => { const n = STATUS[STATUS.indexOf(l.status) + 1]; return n && n !== 'Lost' ? n : undefined; };
  /* Lead score = interest points + current stage points + points of every logged activity attempt */
  const scoreOf = (l) => Math.max(0, (CFG.rating[l.rating] || 0) + (CFG.pts[l.status] || 0) + Object.entries(l.acts || {}).reduce((t, [k, n]) => t + n * ((CFG.acts.find((a) => a.name === k) || {}).pts || 0), 0));
  const waDigits = (l) => l.phone.replace(/\D/g, '');
  $n('#fc').innerHTML = '<option value="">All clients</option>' + A.clients.map((n) => `<option>${n}</option>`).join('');
  $n('#fa').innerHTML = '<option value="">All owners</option>' + A.owners.map((n) => `<option>${n}</option>`).join('');

  /* UI helpers */
  const RT = { Hot: 'dn', Warm: 'am', Cold: 'g' };
  const ratingChip = (r) => `<span class="chip whitespace-nowrap ${RT[r] === 'g' ? '' : RT[r]}" ${RT[r] === 'g' ? 'style="background:var(--hover);color:var(--mute)"' : ''}>${r}</span>`;
  const stChip = (s) => `<span class="chip whitespace-nowrap" ${s === 'New' ? 'style="background:var(--soft);color:var(--or)"' : s === 'Contacted' ? 'style="background:var(--ambbg);color:var(--amb)"' : s === 'Lost' ? 'style="background:var(--redbg);color:var(--red)"' : ''}>${esc(s)}</span>`;
  const scoreChip = (l) => { const n = scoreOf(l); return `<span class="chip whitespace-nowrap ${n >= 60 ? 'dn' : n >= 30 ? 'am' : ''}" ${n < 30 ? 'style="background:var(--hover);color:var(--mute)"' : ''} title="Lead score">${ic('flame', 'h-3 w-3')}${n}</span>`; };
  const fuChip = (l) => (l.followup && open(l) ? `<span class="chip whitespace-nowrap ${l.followup < TODAY ? 'dn' : l.followup === TODAY ? 'am' : ''}" ${l.followup > TODAY ? 'style="background:var(--hover);color:var(--mute)"' : ''}>${ic('calendar', 'h-3 w-3')}${l.followup === TODAY ? 'Today' : fd(l.followup)}</span>` : '');
  const ownerHtml = (l) => (l.owner ? `<span class="av" title="${l.owner}">${AV(l.owner)}</span><span class="min-w-0 truncate text-xs text-mute">${l.owner}</span>` : '<span class="chip" style="background:var(--hover);color:var(--mute)">Unassigned</span>');
  const ib = (act, id, icon, label) => `<button class="ibtn" data-act="${act}" data-id="${id}" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const lk = (href, icon, label) => `<a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} class="ibtn" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</a>`;
  const log = (l, text) => l.log.unshift([ME, text, 'Just now']);

  const st = { chip: 'All', q: '', t: '', c: '', s: '', a: '', r: '', view: 'board', page: 1, narrow: false };
  const CHL = { All: 'All leads', 'Follow-up due': 'Follow-up due', Unassigned: 'Unassigned', Hot: 'Hot leads', 'Top scored': 'Top scored' };
  const CH = { All: () => true, 'Follow-up due': due, Unassigned: (l) => !l.owner && open(l), Hot: (l) => l.rating === 'Hot' && open(l), 'Top scored': (l) => open(l) && scoreOf(l) >= 60 };
  const base = (skip) => { const q = st.q.trim().toLowerCase(); return L.filter((l) => (!q || [l.name, l.phone, l.email, l.client, l.city || '', (l.answers || []).map((a) => a[1]).join(' ')].some((x) => x.toLowerCase().includes(q))) && (skip === 't' || !st.t || l.status === st.t) && (!st.r || l.rating === st.r) && (!st.c || l.client === st.c) && (!st.s || l.source === st.s) && (!st.a || (st.a === 'Unassigned' ? !l.owner : l.owner === st.a))); };
  const filtered = () => base().filter(CH[st.chip]).sort((a, b) => (st.chip === 'Top scored' ? scoreOf(b) - scoreOf(a) : 0) || b.created.localeCompare(a.created) || b.id - a.id);

  function summary() {
    const won = L.filter((l) => l.status === 'Won').length;
    const K = [['users', 'Total leads', L.length], ['sparkles', 'New', L.filter((l) => l.status === 'New').length], ['badge-check', 'Qualified', L.filter((l) => l.status === 'Qualified').length], ['trophy', 'Won', won], ['percent', 'Conversion', Math.round((won / (L.length || 1)) * 100) + '%']];
    $('#kpis').innerHTML = K.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
    const b = base();
    $n('#fsh').innerHTML = Object.keys(CH).map((k) => `<option value="${esc(k)}" ${st.chip === k ? 'selected' : ''}>${CHL[k] || esc(k)} (${b.filter(CH[k]).length})</option>`).join('');
    const bs = base('t').filter(CH[st.chip]);
    $n('#fst').innerHTML = [['', 'All stages', bs.length], ...STATUS.map((x) => [x, x, bs.filter((l) => l.status === x).length])].map(([v, lb, n]) => `<option value="${esc(v)}" ${st.t === v ? 'selected' : ''}>${esc(lb)} (${n})</option>`).join('');
    $n('#fclr').classList.toggle('hidden', !(st.q || st.chip !== 'All' || st.t || st.c || st.s || st.a || st.r));
  }

  const card = (l) => `<div draggable="true" data-id="${l.id}" class="min-w-0 cursor-grab rounded-lg border border-line bg-card p-2.5 shadow-sm active:cursor-grabbing">
    <div class="flex items-center justify-between gap-2">${ratingChip(l.rating)}<span class="flex min-w-0 items-center gap-1 text-[11px] text-mute" title="${l.source}">${ic(SRC[l.source], 'h-3 w-3 shrink-0')}<span class="truncate">${l.source}</span></span></div>
    <button data-act="view" data-id="${l.id}" class="mt-2 block w-full text-left"><b class="block truncate text-[13px]">${l.name}</b><span class="block truncate text-xs text-mute">${l.client}${l.city ? ' · ' + l.city : ''}</span></button>
    <div class="mt-2 flex min-w-0 items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-1.5">${ownerHtml(l)}</div>${fuChip(l)}</div>
    <div class="mt-2.5 flex items-center gap-1.5"><span class="min-w-0 flex-1 truncate text-xs font-semibold">${val(l.value)}<span class="ml-1 font-normal text-mute" title="Lead score">· ${scoreOf(l)} pts</span></span>${lk('tel:' + l.phone.replace(/\s/g, ''), 'phone', 'Call')}${lk('https://wa.me/' + waDigits(l), 'message-circle', 'WhatsApp')}${nextOf(l) ? ib('next', l.id, 'arrow-right', 'Move to ' + nextOf(l)) : ''}</div></div>`;

  function render() {
    try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) { /* ignore */ }
    summary();
    const rows = filtered(), board = st.narrow || st.view === 'board';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (board ? 'board' : 'list'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });
    $('#pager').classList.toggle('hidden', board);
    if (!rows.length) {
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
        <tr class="border-t border-line hover:bg-hov/50"><td class="max-w-[220px] py-2 pl-3 pr-2"><b class="block truncate">${l.name}</b><span class="block truncate text-xs text-mute">${l.client} · ${val(l.value)}</span></td>
          <td class="max-w-[180px] px-2"><span class="block truncate">${l.phone}</span><span class="block truncate text-xs text-mute">${[l.email, l.city].filter(Boolean).join(' · ')}</span></td>
          <td class="whitespace-nowrap px-2 text-xs">${l.source}</td><td class="px-2">${ratingChip(l.rating)}</td><td class="px-2">${scoreChip(l)}</td>
          <td class="max-w-[150px] px-2"><div class="flex min-w-0 items-center gap-1.5">${ownerHtml(l)}</div></td><td class="px-2">${fuChip(l) || '<span class="text-xs text-mute">-</span>'}</td><td class="px-2">${stChip(l.status)}${l.status === 'Lost' && l.lost ? `<div class="truncate text-[11px] text-mute">${l.lost}</div>` : ''}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${ib('view', l.id, 'eye', 'View')}${lk('tel:' + l.phone.replace(/\s/g, ''), 'phone', 'Call')}${nextOf(l) ? ib('next', l.id, 'arrow-right', 'Move to ' + nextOf(l)) : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
      $('#pager').innerHTML = `<span>Showing ${from}–${Math.min(st.page * PAGE, rows.length)} of ${rows.length} leads</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${pages}</span><button class="ibtn disabled:opacity-40" data-act="next-page" aria-label="Next page" ${st.page >= pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    }
    A.icons();
  }

  /* Activity box inside the lead details: pick an outcome, add a note, log the attempt */
  const actBlock = (l) => {
    if (!open(l)) return '';
    const used = l.acts || {};
    const rules = CFG.acts.filter((a) => a.max).map((a) => `${esc(a.name)}: after ${a.max} attempt${a.max > 1 ? 's' : ''} ${a.to === 'Stay' ? 'stay on this stage' : 'move to ' + esc(a.to)}`).join(' · ');
    return `<div class="rounded-xl border border-line p-3"><h3 class="mb-2 text-xs font-semibold text-mute">Log activity</h3>
      <select id="actsel" class="sel w-full" aria-label="Activity">${CFG.acts.map((a) => `<option value="${esc(a.name)}">${esc(a.name)}${a.max ? ' (' + (used[a.name] || 0) + '/' + a.max + ' attempts)' : ''}</option>`).join('')}</select>
      <div class="mt-2 flex gap-2"><input id="actnote" placeholder="Note (optional)" class="h-8 min-w-0 flex-1 rounded-lg border border-line bg-card px-2.5 text-xs outline-none"><button class="btn-p" data-act="actlog" data-id="${l.id}">Log attempt</button></div>
      ${rules ? `<p class="mt-2 text-[11px] leading-snug text-mute">${rules}</p>` : ''}</div>`;
  };

  /* Attachments on a lead (links to files in Drive / Dropbox etc.) */
  const attBlock = (l) => `<div><div class="mb-1 flex items-center justify-between"><h3 class="text-xs font-semibold text-mute">Attachments</h3><button class="btn-o" data-act="attach" data-id="${l.id}">${ic('paperclip', 'h-3.5 w-3.5')}Add link</button></div>${(l.attach || []).length ? l.attach.map((a) => `<a class="block truncate py-0.5 text-[13px] text-brand hover:underline" target="_blank" rel="noopener" href="${esc(a.link)}">${esc(a.name)}</a>`).join('') : '<p class="text-[13px] text-mute">No attachments.</p>'}</div>`;

  /* Auto-assign (round-robin). When ON, every new lead that has no owner (added by hand, imported, from forms) goes to the next
     team member in turn. You choose who is in the rotation, and "Assign now" gives all current unassigned leads an owner. */
  const RR_KEY = 'kn-leads-rr'; let rr = false, rrN = 0, rrOff = [];
  try { const v = JSON.parse(localStorage.getItem(RR_KEY)); rr = !!(v && v.on); rrN = (v && v.n) || 0; rrOff = (v && v.off) || []; } catch (e) { /* ignore */ }
  const rrSave = () => { try { localStorage.setItem(RR_KEY, JSON.stringify({ on: rr, n: rrN, off: rrOff })); } catch (e) { /* ignore */ } };
  const rrTeam = () => A.owners.filter((n) => n && n !== 'Unassigned' && !/^all\b/i.test(n));
  const rrActive = () => rrTeam().filter((n) => !rrOff.includes(n));
  const rrPeek = () => { const t = rrActive(); return t.length ? t[rrN % t.length] : ''; };
  const rrPick = () => { const t = rrActive(); if (!t.length) return ''; const o = t[rrN % t.length]; rrN++; rrSave(); return o; };
  const rrNext = () => (rr ? rrPick() : '');
  /* Keeps the tile in the page in sync: title, one-line status and highlight when ON */
  const rrBtn = () => {
    const b = document.querySelector('[data-act="rr"]'); if (!b) return;
    const t = b.querySelector('b'), s = b.querySelector('small');
    if (t) t.textContent = 'Auto-assign: ' + (rr ? 'On' : 'Off');
    if (s) s.textContent = rr ? 'Next lead goes to ' + (rrPeek() || 'nobody (select team)') + '. Click to manage' : 'Click to set up and turn on';
    b.classList.toggle('border-brand', rr); b.classList.toggle('bg-soft', rr);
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
        <div class="flex items-center gap-3 rounded-xl border ${rr ? 'border-brand bg-soft' : 'border-line'} p-3">
          <div class="min-w-0 flex-1"><b class="block text-[13px]">Auto-assign is ${rr ? 'ON' : 'OFF'}</b><span class="block text-xs text-mute">${rr ? 'New leads without an owner are given to the team in turn.' : 'New leads stay Unassigned until someone picks them.'}</span></div>
          <button type="button" role="switch" aria-checked="${rr}" data-rr="toggle" class="relative h-6 w-11 shrink-0 rounded-full ${rr ? 'bg-brand' : 'bg-hov'}" aria-label="Turn auto-assign ${rr ? 'off' : 'on'}"><span class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${rr ? 'left-[22px]' : 'left-0.5'}"></span></button>
        </div>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">1. Who gets leads? (tick the team members)</h3>
          <div class="divide-y divide-line rounded-lg border border-line">${team.length ? team.map((n) => `<label class="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-[13px]"><input type="checkbox" data-rrm="${esc(n)}" ${rrOff.includes(n) ? '' : 'checked'} class="h-4 w-4 accent-[var(--or)]"><span class="av">${AV(n)}</span><span class="min-w-0 flex-1 truncate font-medium">${esc(n)}</span><span class="shrink-0 text-xs text-mute">${L.filter((l) => open(l) && l.owner === n).length} open leads</span></label>`).join('') : '<p class="p-3 text-[13px] text-mute">No team members found.</p>'}</div></section>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">2. What happens next</h3>
          <p class="rounded-lg bg-bg p-3 text-[13px]">${act.length ? `With ${act.length} member${act.length > 1 ? 's' : ''} selected, the <b>next new lead goes to ${esc(next)}</b>, then the one after to ${esc(act[(rrN + 1) % act.length])}, and so on in a circle.` : 'Select at least one team member.'}</p></section>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">3. Leads already without an owner</h3>
          <div class="flex flex-wrap items-center gap-2 rounded-lg border border-line p-3"><span class="min-w-0 flex-1 text-[13px]"><b>${un}</b> open lead${un === 1 ? '' : 's'} unassigned</span><button type="button" class="btn-p ${un && act.length ? '' : 'opacity-40'}" data-rr="now" ${un && act.length ? '' : 'disabled'}>${ic('shuffle', 'h-3.5 w-3.5')}Assign them now</button></div></section>
      </div>
      <div class="flex shrink-0 justify-end border-t border-line p-3"><button type="button" class="btn-o" data-close>Done</button></div></div>`;
    A.icons();
  }
  function onRRClick(e) {
    if (e.target.id === 'rrp' || e.target.closest('[data-close]')) { closeRR(); return; }
    const b = e.target.closest('[data-rr]'); if (!b) return;
    if (b.dataset.rr === 'toggle') {
      if (!rr && !rrActive().length) { A.toast('Tick at least one team member first'); return; }
      rr = !rr; rrSave(); rrBtn(); drawRR(); A.toast(rr ? 'Auto-assign is ON' : 'Auto-assign is OFF');
    } else if (b.dataset.rr === 'now') {
      const un = L.filter((l) => open(l) && !l.owner); if (!un.length || !rrActive().length) return;
      un.forEach((l) => { l.owner = rrPick(); log(l, 'Auto-assigned to ' + l.owner); });
      rrBtn(); render(); drawRR(); A.toast(un.length + ' lead' + (un.length > 1 ? 's' : '') + ' assigned');
    }
  }
  function onRRChange(e) {
    const c = e.target.closest('[data-rrm]'); if (!c) return;
    rrOff = rrOff.filter((n) => n !== c.dataset.rrm); if (!c.checked) rrOff.push(c.dataset.rrm);
    if (rr && !rrActive().length) { rr = false; A.toast('No one selected: auto-assign turned OFF'); }
    rrSave(); rrBtn(); drawRR();
  }

  /* Follow-up calendar: a real month grid. Each day shows how many open leads are due. Click a day to see its leads. */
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

  /* Lost lead report: why leads were lost, how much value, and by whom */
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

  /* Lead details: centered overlay */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  function detail(id) {
    const l = find(id); if (!l) return;
    closeDetail();
    const row = (k, v) => `<div class="grid grid-cols-[96px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${k}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const warn = due(l) ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--ambbg)] p-3 text-[13px] font-semibold text-[var(--amb)]">${ic('calendar-clock')}Follow-up ${l.followup < TODAY ? 'overdue since ' + fd(l.followup) : 'due today'}</div>` : l.status === 'Lost' ? `<div class="rounded-lg bg-[var(--redbg)] p-3 text-[13px] font-semibold text-[var(--red)]">Lost: ${l.lost || 'No reason recorded'}</div>` : l.status === 'Won' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--grnbg)] p-3 text-[13px] font-semibold text-[var(--grn)]">${ic('trophy')}Won, ${inr(l.value)}</div>` : '';
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Lead details" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${l.name}</h2><span class="block truncate text-xs text-mute">${l.client}</span></div>${ratingChip(l.rating)}<button data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        <div class="flex flex-wrap gap-1 rounded-lg bg-bg p-1">${STATUS.map((s) => `<button data-act="status" data-id="${l.id}" data-s="${esc(s)}" class="min-w-[76px] flex-1 truncate rounded-md px-1.5 py-1.5 text-xs font-medium ${l.status === s ? 'bg-card text-ink shadow-sm' : 'text-mute hover:text-ink'}">${esc(s)}</button>`).join('')}</div>
        ${warn}
        <div class="flex flex-wrap gap-2"><a class="btn-o" href="tel:${l.phone.replace(/\s/g, '')}">${ic('phone', 'h-3.5 w-3.5')}Call</a><a class="btn-o" target="_blank" rel="noopener" href="https://wa.me/${waDigits(l)}">${ic('message-circle', 'h-3.5 w-3.5')}WhatsApp</a><a class="btn-o" href="mailto:${l.email}">${ic('mail', 'h-3.5 w-3.5')}Email</a></div>
        <div class="divide-y divide-line">${row('Phone', l.phone)}${row('Email', `<span class="break-all">${l.email || '-'}</span>`)}${l.city ? row('City', l.city) : ''}${row('Campaign', l.campaign || 'None')}${row('Source', l.source)}${row('Owner', l.owner || 'Unassigned')}${row('Follow-up', l.followup && open(l) ? fd(l.followup) : 'Not scheduled')}${row('Lead score', scoreChip(l))}${row('Potential value', inr(l.value))}${row('Received', fd(l.created))}</div>
        ${(l.answers || []).length ? `<div><h3 class="mb-1 text-xs font-semibold text-mute">Form answers</h3><div class="divide-y divide-line rounded-lg border border-line px-3">${l.answers.map(([k, v]) => `<div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${k}</span><span class="break-words font-medium">${v}</span></div>`).join('')}</div></div>` : ''}
        ${l.notes ? `<div><h3 class="mb-1 text-xs font-semibold text-mute">Notes</h3><p class="break-words text-[13px]">${l.notes}</p></div>` : ''}
        ${attBlock(l)}
        ${actBlock(l)}
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Timeline</h3><div class="space-y-2.5">${l.log.map(([who, text, when]) => `<div class="flex gap-2.5 text-[13px]"><span class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"></span><div class="min-w-0"><div class="break-words">${text}</div><div class="text-xs text-mute">${who}, ${when}</div></div></div>`).join('')}</div></div>
      </div>
      <div class="ov-ft start"><button class="btn-p" data-act="edit" data-id="${l.id}">${ic('pencil', 'h-3.5 w-3.5')}Edit</button><button class="btn-o" data-act="leadpro" data-id="${l.id}">${ic('file-text', 'h-3.5 w-3.5')}Proforma</button><button class="btn-o" data-act="leadinv" data-id="${l.id}">${ic('receipt', 'h-3.5 w-3.5')}Invoice</button><button class="btn-o" data-act="followup" data-id="${l.id}">${ic('calendar-plus', 'h-3.5 w-3.5')}Follow-up</button><button class="btn-o" data-act="note" data-id="${l.id}">${ic('message-square-plus', 'h-3.5 w-3.5')}Add note</button><button class="btn-d ml-auto" data-act="delete" data-id="${l.id}">${ic('trash-2', 'h-3.5 w-3.5')}Delete</button></div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }
  const refresh = (id) => { render(); if ($('#detail')) (find(id) ? detail(id) : closeDetail()); };

  /* Moving a lead. Lost always asks for a reason. */
  function move(l, s) {
    if (!l || l.status === s) return;
    if (s === 'Lost') { A.openForm('leadLost', { id: l.id, label: l.name }); return; }
    const from = l.status; l.status = s; l.lost = '';
    log(l, `Moved from ${from} to ${s}`); A.toast(`${l.name}: ${s}`); refresh(l.id);
  }

  /* Log one attempt of an activity. Applies the follow-up date and, at the attempt limit, the rule (Lost / stage / stay). */
  function logAct(l, name, note) {
    const r = CFG.acts.find((a) => a.name === name);
    if (!l || !r || !open(l)) return;
    l.acts = l.acts || {};
    const n = (l.acts[name] || 0) + 1; l.acts[name] = n;
    log(l, name + (r.max ? ` (attempt ${n} of ${r.max})` : '') + (note ? ': ' + note : ''));
    if (r.fu) { l.followup = addDays(r.fu); log(l, 'Follow-up scheduled for ' + fd(l.followup)); }
    if (r.max && n >= r.max && r.to !== 'Stay') {
      if (r.to === 'Lost') { l.status = 'Lost'; l.lost = `Auto: ${n} attempt${n > 1 ? 's' : ''} of ${name}`; l.followup = ''; log(l, 'Moved to Lost automatically: ' + l.lost); }
      else if (STATUS.includes(r.to) && r.to !== l.status) { const from = l.status; l.status = r.to; log(l, `Moved from ${from} to ${r.to} automatically (limit of ${name} reached)`); }
      l.acts[name] = 0; /* start counting again if the lead is re-opened */
    }
    A.toast(l.name + ': ' + name + (l.status === 'Lost' ? ' (moved to Lost)' : ''));
  }

  /* ---- Pipeline settings overlay: stages + activity rules ---- */
  let draft = null;
  const fld = 'h-8 min-w-0 rounded-lg border border-line bg-card px-2 text-xs text-ink outline-none disabled:opacity-60';
  function closeCfg() { const d = $('#cfg'); if (d) d.remove(); if (!$('#detail')) document.body.classList.remove('overflow-hidden'); draft = null; }
  const toDraft = (cfg, keep) => ({
    stages: cfg.stages.map((n) => ({ name: n, orig: keep.includes(n) ? n : null, pts: cfg.pts[n] || 0 })),
    acts: cfg.acts.map((a) => ({ ...a, isNew: false })),
  });
  function openCfg() { closeDetail(); closeCfg(); draft = toDraft(CFG, CFG.stages); drawCfg(); }
  /* Copy what the person typed back into `draft` before any redraw */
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
      <div class="flex shrink-0 flex-wrap gap-2 border-t border-line p-3"><button type="button" class="btn-p" data-cfg="save">${ic('check', 'h-3.5 w-3.5')}Save settings</button><button type="button" class="btn-o" data-close>Cancel</button><button type="button" class="btn-d ml-auto" data-cfg="reset">${ic('rotate-ccw', 'h-3.5 w-3.5')}Reset to default</button></div></div>`;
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
    else if (k === 'reset') draft = toDraft(DEFAULT_CFG, CFG.stages);
    else if (k === 'save') { saveCfg(); return; }
    drawCfg();
  }
  function saveCfg() {
    const S = draft.stages.map((s) => ({ ...s, name: s.name.trim() })), AC = draft.acts.map((a) => ({ ...a, name: a.name.trim() }));
    const dup = (arr) => new Set(arr.map((x) => x.toLowerCase())).size !== arr.length;
    if (S.some((s) => !s.name)) return A.toast('Every stage needs a name');
    if (dup(S.map((s) => s.name))) return A.toast('Stage names must be different');
    if (AC.some((a) => !a.name)) return A.toast('Every activity needs a name');
    if (dup(AC.map((a) => a.name))) return A.toast('Activity names must be different');
    const ren = {}; S.forEach((s) => { if (s.orig && s.orig !== s.name) ren[s.orig] = s.name; });
    const gone = CFG.stages.filter((n) => !S.some((s) => s.orig === n));
    L.forEach((l) => {
      if (ren[l.status]) l.status = ren[l.status];
      else if (gone.includes(l.status)) { l.status = 'New'; log(l, 'Stage was removed, moved to New'); }
    });
    const names = S.map((s) => s.name);
    CFG = {
      stages: names, pts: Object.fromEntries(S.map((s) => [s.name, s.pts])), rating: CFG.rating,
      acts: AC.map(({ isNew, ...a }) => ({ ...a, to: a.to === 'Stay' || a.to === 'Lost' || names.includes(a.to) ? a.to : 'Stay' })),
    };
    try { localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); } catch (e) { /* ignore */ }
    STATUS = CFG.stages; if (!CH[st.chip]) st.chip = 'All';
    closeCfg(); render(); A.toast('Pipeline settings saved');
  }

  /* CSV export of the filtered list */
  function exportCsv() {
    const rows = filtered(), esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const head = ['Name', 'Phone', 'Email', 'Client', 'Campaign', 'Source', 'Status', 'Interest', 'Owner', 'Value', 'Received', 'Follow-up', 'Score', 'City', 'Form answers'];
    const csv = [head, ...rows.map((l) => [l.name, l.phone, l.email, l.client, l.campaign, l.source, l.status, l.rating, l.owner || 'Unassigned', l.value, l.created, l.followup, scoreOf(l), l.city || '', (l.answers || []).map((a) => a[0] + ': ' + a[1]).join(' | ')])].map((r) => r.map(esc).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'leads.csv'; document.body.append(a); a.click(); a.remove();
    A.toast(`Exported ${rows.length} leads`);
  }

  /* Bulk WhatsApp: one message to every open lead in the current filter, with a gap between messages to protect the number.
     DEMO: only writes to the lead timeline. Backend later: POST /api/whatsapp/send {phone, text} at the marked line. */
  let bulkTimer = null;
  const bulkTargets = () => filtered().filter((l) => open(l) && l.phone);
  function closeBc() { const d = $('#bulkc'); if (d) d.remove(); if (!$('#bulkq') && !$('#detail')) document.body.classList.remove('overflow-hidden'); }
  /* Step 1: write the message and tick the people. Step 2 (bulkRun): send list. Works without any backend. */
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
          <p class="mt-1 text-[11px] text-mute">The gap is used only if your WhatsApp API is connected. Without it, you tap Send for each lead and WhatsApp opens with the message ready.</p></section>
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
  /* Send queue. Works without a backend: each row has a Send button that opens WhatsApp with the message ready.
     To send automatically, define window.WA_API_URL (your backend endpoint, POST {phone, text}) and use "Send all automatically". */
  let bq = null;
  function closeBq() { const d = $('#bulkq'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); bq = null; render(); }
  const bqMark = (it) => { it.s = 'Sent'; log(it.l, 'Bulk WhatsApp sent: ' + it.text); };
  function bqPaint() {
    const el = $('#bulkq'); if (!el || !bq) return; const done = bq.items.filter((i) => i.s === 'Sent').length, API = !!window.WA_API_URL;
    el.querySelector('[data-body]').innerHTML = `<div class="mb-2 text-xs text-mute">${done} of ${bq.items.length} sent · ${bq.gap} s gap between automatic messages</div><div class="mb-3 h-1.5 overflow-hidden rounded-full bg-hov"><div class="h-full rounded-full bg-brand" style="width:${Math.round((done / bq.items.length) * 100)}%"></div></div>
      <div class="divide-y divide-line rounded-lg border border-line">${bq.items.map((it, i) => `<div class="flex min-w-0 items-center gap-2 px-3 py-2 text-[13px]"><span class="min-w-0 flex-1"><b class="block truncate">${esc(it.l.name)}</b><span class="block truncate text-xs text-mute">${esc(it.l.phone)}</span></span><span class="chip ${it.s === 'Sent' ? '' : it.s === 'Failed' ? 'dn' : 'am'}">${it.s}</span>${it.s !== 'Sent' ? `<button class="btn-o" data-bq="${i}">${ic('send', 'h-3.5 w-3.5')}Send</button>` : ''}</div>`).join('')}</div>
      ${API ? '' : '<p class="mt-2 text-[11px] text-mute">Tap Send for each lead. WhatsApp opens with the message ready. For automatic sending, connect your WhatsApp API (window.WA_API_URL).</p>'}`;
    el.querySelector('[data-auto]').classList.toggle('hidden', !API); A.icons();
  }
  async function bqAuto() {
    const q = bq; if (!q) return;
    for (const it of q.items) {
      if (bq !== q) return; if (it.s === 'Sent') continue;
      try { const r = await fetch(window.WA_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: it.l.phone, text: it.text }) }); if (!r.ok) throw new Error('bad'); bqMark(it); } catch (e) { it.s = 'Failed'; }
      bqPaint(); await new Promise((r) => setTimeout(r, q.gap * 1000));
    }
  }
  function bulkRun(msg, gap, list) {
    closeBq(); const items = (list || bulkTargets()).map((l) => ({ l, text: String(msg || '').replace(/\{name\}/g, l.name.split(' ')[0]), s: 'Pending' }));
    if (!items.length) return A.toast('No open leads in this filter');
    bq = { items, gap: Math.max(1, gap) };
    const el = document.createElement('div'); el.id = 'bulkq'; el.className = OVL;
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Bulk WhatsApp" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[90dvh]"><div class="flex shrink-0 items-center gap-2.5 border-b border-line p-4"><h2 class="min-w-0 flex-1 text-base font-semibold">Bulk WhatsApp</h2><button data-close aria-label="Close" class="ibtn">${ic('x')}</button></div><div data-body class="min-h-0 flex-1 overflow-y-auto p-4"></div><div class="flex shrink-0 gap-2 border-t border-line p-3"><button class="btn-p hidden" data-auto>${ic('zap', 'h-3.5 w-3.5')}Send all automatically</button><button class="btn-o" data-close>Close</button></div></div>`;
    el.addEventListener('click', (e) => {
      if (e.target === el || e.target.closest('[data-close]')) return closeBq();
      if (e.target.closest('[data-auto]')) return bqAuto();
      const b = e.target.closest('[data-bq]'); if (!b) return; const it = bq.items[+b.dataset.bq];
      window.open('https://wa.me/' + waDigits(it.l) + '?text=' + encodeURIComponent(it.text), '_blank'); bqMark(it); bqPaint();
    });
    document.body.append(el); document.body.classList.add('overflow-hidden'); bqPaint();
  }
  const toInvoice = (l, type) => { location.href = 'invoices.html?' + new URLSearchParams({ from: 'lead', type, client: l.client, desc: 'Ad management services' + (l.campaign ? ' – ' + l.campaign : ''), rate: l.value || '' }); };

  /* Clicks */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, l = find(b.dataset.id);
    try {
      if (a === 'new') A.openForm('lead', { source: 'Manual', rating: 'Warm', owner: 'Unassigned', followup: TODAY });
      else if (a === 'export') exportCsv();
      else if (a === 'bulkwa') bulkWa();
      else if (a === 'lostrep') lostReport();
      else if (a === 'cal') calendar();
      else if (a === 'rr') drawRR();
      else if (a === 'attach' && l) A.openForm('leadAttach', { id: l.id, label: l.name });
      else if (a === 'leadinv' && l) toInvoice(l, 'invoice');
      else if (a === 'leadpro' && l) toInvoice(l, 'proforma');
      else if (a === 'cfg') openCfg();
      else if (a === 'actlog') { const sel = $('#actsel'), nt = $('#actnote'); if (sel) { logAct(l, sel.value, nt ? nt.value.trim() : ''); refresh(l.id); } }
      else if (a === 'view') detail(l.id);
      else if (a === 'edit') A.openForm('leadEdit', { ...l, note: l.notes, owner: l.owner || 'Unassigned' });
      else if (a === 'next') move(l, nextOf(l));
      else if (a === 'status') move(l, b.dataset.s);
      else if (a === 'followup') A.openForm('followup', { id: l.id, label: l.name, followup: l.followup || TODAY });
      else if (a === 'note') A.openForm('leadNote', { id: l.id, label: l.name });
      else if (a === 'delete') A.openForm('leadDelete', { id: l.id, label: l.name });
      else if (a === 'prev') { st.page--; render(); } else if (a === 'next-page') { st.page++; render(); }
      else if (a === 'clear') { Object.assign(st, { chip: 'All', q: '', t: '', c: '', s: '', a: '', r: '', page: 1 }); $('#q').value = ''; ['fc', 'fs', 'fa', 'fr'].forEach((i) => ($n('#' + i).value = '')); render(); }
    } catch (err) {
      /* Never fail silently: show the problem on screen and in the console (F12) */
      console.error('Leads action "' + a + '" failed:', err);
      A.toast('Could not open "' + a + '": ' + (err && err.message ? err.message : 'unknown error'));
    }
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

  /* Overlay forms (including "Add lead" from the topbar Create menu) */
  document.addEventListener('form:saved', ({ detail: { key, data, vals } }) => {
    const l = vals && vals.id ? find(vals.id) : null, owner = (data.owner || '') === 'Unassigned' ? '' : data.owner || '';
    if (key === 'lead') {
      const id = Math.max(0, ...L.map((x) => x.id)) + 1;
      L.unshift(mk(id, [data.name, data.client, data.campaign || '', data.source, 'New', data.rating, owner || rrNext(), +data.value || 0, TODAY, data.followup || '', data.note || ''], [[ME, 'Added the lead manually', 'Just now']]));
      Object.assign(st, { chip: 'All', page: 1 });
    } else if (key === 'leadEdit' && l) {
      const ch = [];
      if (owner !== l.owner) ch.push(owner ? 'Assigned to ' + owner : 'Unassigned');
      if (data.rating !== l.rating) ch.push('Interest changed to ' + data.rating);
      if ((data.followup || '') !== l.followup) ch.push(data.followup ? 'Follow-up set for ' + fd(data.followup) : 'Follow-up removed');
      Object.assign(l, { name: data.name, phone: data.phone, email: data.email, client: data.client, source: data.source, rating: data.rating, owner, value: +data.value || 0, followup: data.followup || '', campaign: data.campaign || '', notes: data.note || '' });
      (ch.length ? ch : ['Details updated']).reverse().forEach((x) => log(l, x));
    } else if (key === 'followup' && l) { l.followup = data.followup; log(l, 'Follow-up scheduled for ' + fd(data.followup) + (data.note ? ': ' + data.note : '')); }
    else if (key === 'leadNote' && l) log(l, data.comment);
    else if (key === 'leadLost' && l) { l.status = 'Lost'; l.lost = data.reason; l.followup = ''; log(l, 'Marked as lost: ' + data.reason + (data.note ? ' (' + data.note + ')' : '')); }
    else if (key === 'leadAttach' && l) { if (!/^https?:\/\//i.test(data.link || '')) { A.toast('Link must start with http:// or https://'); return; } (l.attach = l.attach || []).push({ name: data.name, link: data.link }); log(l, 'Attached ' + data.name); }
    else if (key === 'leadDelete' && l) { L = L.filter((x) => x.id !== l.id); }
    else return;
    refresh(l ? l.id : undefined);
  });

  /* Hook used by js/lead-import.js */
  A.leadsApi = {
    TODAY,
    all: () => L,
    addMany(list) {
      let id = Math.max(0, ...L.map((x) => x.id));
      const made = list.map((d) => {
        if (d.client && !A.clients.includes(d.client)) A.clients.push(d.client);
        const l = mk(++id, [d.name, d.client, d.campaign || '', d.source, 'New', d.rating, rrNext(), d.value || 0, d.created, d.followup || '', d.notes || ''],
          [['System', 'Imported from ' + (d.file || 'file'), fd(d.created)]]);
        l.phone = d.phone || l.phone; l.email = d.email || ''; l.city = d.city || ''; l.answers = d.answers || [];
        return l;
      });
      L = made.concat(L);
      $n('#fc').innerHTML = '<option value="">All clients</option>' + A.clients.map((n) => `<option>${n}</option>`).join('');
      Object.assign(st, { chip: 'All', page: 1, c: '', s: '', a: '', q: '' }); $('#q').value = ''; ['fs', 'fa'].forEach((i) => ($n('#' + i).value = '')); render();
      return made.length;
    },
  };

  rrBtn();
  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  render();
})();/* Leads page only. Sample data: replace `L` with API data later.
   Added in this version (from the Trakor CRM):
   1. Pipeline settings: add / rename / reorder stages (e.g. Proposal Sent, Negotiation).
   2. Activity log with attempt limits (e.g. 5 x Not Picking Call -> Lost) and auto follow-up dates.
   3. Lead score: points for interest, stage and activities. Top scored chip + Score column.
   4. Lead tools are shown as tiles above the table (no dropdown); popups sit above the topbar (z-[100]).
   5. Calendar is a month grid; Auto-assign has its own panel; Bulk WhatsApp is built in (no modals.js form needed). */
(function () {
  const A = window.AdDesk, $ = (s) => document.querySelector(s), $n = (s) => $(s) || document.createElement('div');
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const TODAY = '2026-11-18', PAGE = 10, ME = 'John Doe';
  const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const val = (n) => (n >= 100000 ? '₹' + +(n / 100000).toFixed(2) + 'L' : inr(n));
  const fd = (i) => new Date(i + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const AV = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const addDays = (n) => { const d = new Date(TODAY + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  /* Backdrop classes shared by every popup of this page (above the topbar and sidebar) */
  const OVL = 'fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 sm:p-6';
  /* ---- Pipeline settings: stages, activity rules, score points. Saved in the browser; replace with API later. ---- */
  const SYS = ['New', 'Won', 'Lost']; /* system stages: cannot be renamed, moved or deleted */
  const CFG_KEY = 'adesk_lead_cfg_v1';
  /* Activity rule: max = attempts allowed (0 = no limit), to = what happens at the limit ('Lost', a stage name, or 'Stay'),
     fu = auto follow-up in N days (0 = none), pts = lead score points per attempt */
  const DEFAULT_CFG = {
    stages: ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'],
    pts: { New: 0, Contacted: 10, Qualified: 25, 'Proposal Sent': 40, Negotiation: 50, Won: 100, Lost: 0 },
    rating: { Hot: 20, Warm: 10, Cold: 0 },
    acts: [
      { name: 'Not Picking Call', max: 5, to: 'Lost', fu: 1, pts: -3 },
      { name: 'Call Back Required', max: 0, to: 'Stay', fu: 1, pts: 5 },
      { name: 'Follow Up', max: 0, to: 'Stay', fu: 2, pts: 5 },
      { name: 'Send Demo WhatsApp', max: 0, to: 'Stay', fu: 2, pts: 10 },
      { name: 'Price Details', max: 0, to: 'Stay', fu: 3, pts: 10 },
      { name: "Don't Call Me", max: 1, to: 'Lost', fu: 0, pts: -10 },
    ],
  };
  const loadCfg = () => {
    const d = JSON.parse(JSON.stringify(DEFAULT_CFG));
    try {
      const c = JSON.parse(localStorage.getItem(CFG_KEY) || 'null');
      if (c && Array.isArray(c.stages) && SYS.every((x) => c.stages.includes(x)) && Array.isArray(c.acts)) {
        const mid = c.stages.filter((x) => !SYS.includes(x));
        return { stages: ['New', ...mid, 'Won', 'Lost'], pts: { ...d.pts, ...(c.pts || {}) }, rating: { ...d.rating, ...(c.rating || {}) }, acts: c.acts };
      }
    } catch (e) { /* ignore */ }
    return d;
  };
  let CFG = loadCfg();
  let STATUS = CFG.stages;
  const SRC = { 'Meta Lead Ad': 'megaphone', 'Google Ads': 'search', Website: 'globe', Manual: 'user-plus' };
  A.clients = ['Sharma Garments', 'Kapoor Jewellers', 'Urban Brew Café', 'FitZone Gym', 'Glow Salon', 'Green Basket', 'Bright Smiles Dental', 'Nest Interiors', 'EduSpark Classes', 'Zenith Motors'];

  /* name, client, campaign, source, status, interest, owner, value, created, follow-up, note, lost reason */
  const R = [
    ['Aditi Verma', 'Sharma Garments', 'Diwali Sale 2026', 'Meta Lead Ad', 'New', 'Hot', '', 12000, '2026-11-18', '2026-11-18', 'Asked about silk sarees under ₹5,000.'],
    ['Rahul Deshmukh', 'Sharma Garments', 'Diwali Sale 2026', 'Google Ads', 'Contacted', 'Warm', 'Riya Shah', 8500, '2026-11-16', '2026-11-19', 'Will visit the store this weekend.'],
    ['Sunita Rao', 'Glow Salon', 'Bridal Package', 'Meta Lead Ad', 'Qualified', 'Hot', 'Neha Rao', 25000, '2026-11-14', '2026-11-18', 'Wedding on 12 Dec. Wants a trial makeup first.'],
    ['Mohit Jain', 'FitZone Gym', 'Membership Drive', 'Meta Lead Ad', 'New', 'Warm', '', 11999, '2026-11-18', '', ''],
    ['Kavita Patil', 'FitZone Gym', 'Membership Drive', 'Meta Lead Ad', 'Contacted', 'Cold', 'Kabir Jain', 11999, '2026-11-12', '2026-11-17', 'Not picking up calls. Try WhatsApp.'],
    ['Amit Shah', 'Urban Brew Café', 'Cold Coffee Offer', 'Website', 'Won', 'Warm', 'Neha Rao', 4500, '2026-11-05', '', 'Booked a corporate coffee order.'],
    ['Neha Kulkarni', 'Nest Interiors', 'Winter Collection', 'Website', 'Qualified', 'Hot', 'Kabir Jain', 32000, '2026-11-15', '2026-11-20', 'Interested in the 3-seater sofa.'],
    ['Rohan Mehta', 'Zenith Motors', 'Year-end Car Fest', 'Google Ads', 'New', 'Hot', '', 600000, '2026-11-18', '2026-11-18', 'Wants a test drive and exchange quote.'],
    ['Pooja Nair', 'Bright Smiles Dental', 'Dental Checkup Camp', 'Meta Lead Ad', 'New', 'Warm', 'Riya Shah', 3000, '2026-11-17', '2026-11-19', ''],
    ['Sanjay Gupta', 'Kapoor Jewellers', 'Dhanteras Gold Offer', 'Manual', 'Won', 'Hot', 'Kabir Jain', 76000, '2026-10-28', '', 'Bought two 10 g coins.'],
    ['Farah Khan', 'EduSpark Classes', 'Exam Prep Batch', 'Website', 'Contacted', 'Warm', 'Neha Rao', 10500, '2026-11-13', '2026-11-18', 'Asked about the fee after the price drop.'],
    ['Vikas Pawar', 'Green Basket', 'Fresh Veg Weekend', 'Google Ads', 'Lost', 'Cold', 'Riya Shah', 1200, '2026-11-09', '', '', 'Outside service area'],
    ['Divya Iyer', 'Glow Salon', 'Bridal Package', 'Meta Lead Ad', 'Contacted', 'Hot', 'Neha Rao', 24999, '2026-11-17', '2026-11-19', 'Comparing two salons.'],
    ['Arjun Kapoor', 'Kapoor Jewellers', 'Dhanteras Gold Offer', 'Meta Lead Ad', 'Lost', 'Cold', 'Kabir Jain', 38500, '2026-11-01', '', '', 'Price too high'],
    ['Meena Joshi', 'Sharma Garments', 'Diwali Sale 2026', 'Meta Lead Ad', 'Won', 'Hot', 'Riya Shah', 15000, '2026-11-02', '', 'Ordered 3 sarees.'],
    ['Tushar Bhosale', 'Zenith Motors', 'Year-end Car Fest', 'Manual', 'Qualified', 'Warm', 'Neha Rao', 450000, '2026-11-16', '2026-11-21', 'Wants to finalise after the exchange valuation.'],
    ['Isha Malhotra', 'Nest Interiors', 'Winter Collection', 'Meta Lead Ad', 'New', 'Cold', '', 25600, '2026-11-18', '', ''],
    ['Karan Singh', 'Urban Brew Café', 'Cold Coffee Offer', 'Meta Lead Ad', 'Contacted', 'Cold', 'Riya Shah', 800, '2026-11-15', '2026-11-16', ''],
    ['Priyanka Chavan', 'Sharma Garments', 'Diwali Sale 2026', 'Meta Lead Ad', 'Proposal Sent', 'Hot', 'Riya Shah', 18000, '2026-11-11', '2026-11-19', 'Sent the wedding saree catalogue.'],
    ['Nikhil Joshi', 'Zenith Motors', 'Year-end Car Fest', 'Google Ads', 'Negotiation', 'Hot', 'Kabir Jain', 720000, '2026-11-08', '2026-11-18', 'Negotiating the exchange value of his old hatchback.'],
    ['Swati Kulkarni', 'Bright Smiles Dental', 'Dental Checkup Camp', 'Meta Lead Ad', 'Contacted', 'Warm', 'Riya Shah', 4500, '2026-11-16', '2026-11-18', 'Wants a weekend appointment.'],
    ['Harsh Vora', 'Kapoor Jewellers', 'Dhanteras Gold Offer', 'Meta Lead Ad', 'Proposal Sent', 'Warm', 'Neha Rao', 52000, '2026-11-06', '2026-11-17', 'Quote sent for gold coins and a chain.'],
    ['Anjali Menon', 'Glow Salon', 'Bridal Package', 'Website', 'New', 'Hot', '', 24999, '2026-11-18', '2026-11-18', 'Wants a bridal trial this week.'],
    ['Deepak Chauhan', 'FitZone Gym', 'Membership Drive', 'Google Ads', 'Qualified', 'Warm', 'Kabir Jain', 11999, '2026-11-14', '2026-11-19', 'Visiting the gym on Thursday.'],
    ['Ritu Agarwal', 'Nest Interiors', 'Winter Collection', 'Meta Lead Ad', 'Negotiation', 'Hot', 'Kabir Jain', 54000, '2026-11-05', '2026-11-18', 'Asked for a discount on the dining set.'],
    ['Sameer Qureshi', 'Urban Brew Café', 'Cold Coffee Offer', 'Meta Lead Ad', 'New', 'Cold', '', 1500, '2026-11-17', '', ''],
    ['Lata Bhide', 'EduSpark Classes', 'Exam Prep Batch', 'Meta Lead Ad', 'Qualified', 'Hot', 'Neha Rao', 22500, '2026-11-12', '2026-11-20', 'Parent wants a demo class for Class 12.'],
    ['Gaurav Saxena', 'Zenith Motors', 'Year-end Car Fest', 'Website', 'Contacted', 'Warm', 'Riya Shah', 550000, '2026-11-15', '2026-11-19', 'Comparing with another dealer.'],
    ['Mansi Deshpande', 'Green Basket', 'Healthy Tiffin Launch', 'Meta Lead Ad', 'Contacted', 'Warm', 'Neha Rao', 3600, '2026-11-14', '2026-11-18', 'Wants a trial week of tiffins.'],
    ['Yash Thakur', 'Sharma Garments', 'Diwali Sale 2026', 'Google Ads', 'Lost', 'Cold', 'Riya Shah', 6500, '2026-11-03', '', '', 'Bought from a competitor'],
    ['Bhavna Soni', 'Glow Salon', 'Bridal Package', 'Meta Lead Ad', 'Won', 'Hot', 'Neha Rao', 24999, '2026-11-04', '', 'Booked the bridal package for 5 Dec.'],
    ['Rajesh Naik', 'FitZone Gym', 'Membership Drive', 'Manual', 'Won', 'Warm', 'Kabir Jain', 11999, '2026-11-07', '', 'Joined the annual plan.'],
    ['Tanvi Kamat', 'Kapoor Jewellers', 'Dhanteras Gold Offer', 'Website', 'New', 'Warm', '', 31000, '2026-11-18', '2026-11-18', 'Wants to see diamond earrings.'],
    ['Omkar Pawar', 'Nest Interiors', 'Winter Collection', 'Google Ads', 'Lost', 'Cold', 'Kabir Jain', 18000, '2026-11-02', '', '', 'Not interested anymore'],
    ['Shruti Rane', 'Bright Smiles Dental', 'Dental Checkup Camp', 'Website', 'Qualified', 'Hot', 'Riya Shah', 6500, '2026-11-13', '2026-11-20', 'Interested in teeth whitening.'],
    ['Faisal Sheikh', 'Urban Brew Café', 'Cold Coffee Offer', 'Manual', 'Contacted', 'Warm', 'Neha Rao', 6000, '2026-11-10', '2026-11-15', 'Bulk order for an office pantry.'],
    ['Kiran Patankar', 'EduSpark Classes', 'Exam Prep Batch', 'Website', 'New', 'Warm', '', 25000, '2026-11-18', '', ''],
    ['Sneha Gokhale', 'Green Basket', 'Fresh Veg Weekend', 'Google Ads', 'Won', 'Warm', 'Riya Shah', 2400, '2026-11-06', '', 'Subscribed to the weekly basket.'],
    ['Vivek Kale', 'Zenith Motors', 'Year-end Car Fest', 'Meta Lead Ad', 'Proposal Sent', 'Warm', 'Neha Rao', 480000, '2026-11-09', '2026-11-16', 'Quotation sent for the extended warranty.'],
    ['Nandini Rao', 'Sharma Garments', 'Diwali Sale 2026', 'Website', 'Contacted', 'Cold', 'Riya Shah', 3200, '2026-11-13', '2026-11-17', 'Asked for a size chart.'],
  ];
  const mk = (id, [name, client, campaign, source, status, rating, owner, value, created, followup, notes, lost], log) => ({
    id, name, client, campaign, source, status, rating, owner, value, created, followup, notes, lost: lost || '', acts: {},
    phone: '+91 9' + String(8000000000 + id * 7919317).slice(-9).replace(/(\d{4})(\d{5})/, '$1 $2'), email: name.split(' ')[0].toLowerCase() + '@example.com',
    log: log || [['System', 'Lead received from ' + source, fd(created)]],
  });
  const KEY = 'adesk_leads_v2';
  let L = R.map((r, i) => mk(i + 1, r));
  try { const saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(saved) && saved.length) L = saved; } catch (e) { /* ignore */ }
  /* Leads delivered by Meta forms. In demo mode js/meta-api.js puts them in this queue; in live mode the backend saves them
     and this queue stays empty. A repeat phone number adds a note to the old lead instead of creating a duplicate. */
  try {
    const QK = 'adesk_incoming_leads_v1', inc = JSON.parse(localStorage.getItem(QK) || '[]');
    if (Array.isArray(inc) && inc.length) {
      const last10 = (p) => String(p || '').replace(/\D/g, '').slice(-10);
      let nid = Math.max(0, ...L.map((x) => x.id));
      inc.forEach((d) => {
        const old = L.find((x) => last10(x.phone) === last10(d.phone));
        if (old) { old.log.unshift(['System', 'Repeat enquiry from Meta form: ' + d.formName, 'Just now']); return; }
        const n = mk(++nid, [d.name, d.client, d.campaign || '', 'Meta Lead Ad', 'New', d.rating || 'Warm', d.owner || '', 0, TODAY, d.rating === 'Cold' ? '' : TODAY, ''],
          [['System', 'Lead received from Meta form: ' + d.formName, 'Just now']]);
        n.phone = d.phone; n.email = d.email || ''; n.city = d.city || ''; n.answers = d.answers || [];
        L.unshift(n);
      });
      localStorage.removeItem(QK);
    }
  } catch (e) { /* ignore */ }
  L.forEach((l) => { if (!STATUS.includes(l.status)) l.status = 'New'; if (!l.acts) l.acts = {}; });
  L.forEach((l) => { if (l.client && !A.clients.includes(l.client)) A.clients.push(l.client); });
  const find = (id) => L.find((l) => l.id === +id);
  const open = (l) => l.status !== 'Won' && l.status !== 'Lost';
  const due = (l) => open(l) && l.followup && l.followup <= TODAY;
  const nextOf = (l) => { const n = STATUS[STATUS.indexOf(l.status) + 1]; return n && n !== 'Lost' ? n : undefined; };
  /* Lead score = interest points + current stage points + points of every logged activity attempt */
  const scoreOf = (l) => Math.max(0, (CFG.rating[l.rating] || 0) + (CFG.pts[l.status] || 0) + Object.entries(l.acts || {}).reduce((t, [k, n]) => t + n * ((CFG.acts.find((a) => a.name === k) || {}).pts || 0), 0));
  const waDigits = (l) => l.phone.replace(/\D/g, '');
  $n('#fc').innerHTML = '<option value="">All clients</option>' + A.clients.map((n) => `<option>${n}</option>`).join('');
  $n('#fa').innerHTML = '<option value="">All owners</option>' + A.owners.map((n) => `<option>${n}</option>`).join('');

  /* UI helpers */
  const RT = { Hot: 'dn', Warm: 'am', Cold: 'g' };
  const ratingChip = (r) => `<span class="chip whitespace-nowrap ${RT[r] === 'g' ? '' : RT[r]}" ${RT[r] === 'g' ? 'style="background:var(--hover);color:var(--mute)"' : ''}>${r}</span>`;
  const stChip = (s) => `<span class="chip whitespace-nowrap" ${s === 'New' ? 'style="background:var(--soft);color:var(--or)"' : s === 'Contacted' ? 'style="background:var(--ambbg);color:var(--amb)"' : s === 'Lost' ? 'style="background:var(--redbg);color:var(--red)"' : ''}>${esc(s)}</span>`;
  const scoreChip = (l) => { const n = scoreOf(l); return `<span class="chip whitespace-nowrap ${n >= 60 ? 'dn' : n >= 30 ? 'am' : ''}" ${n < 30 ? 'style="background:var(--hover);color:var(--mute)"' : ''} title="Lead score">${ic('flame', 'h-3 w-3')}${n}</span>`; };
  const fuChip = (l) => (l.followup && open(l) ? `<span class="chip whitespace-nowrap ${l.followup < TODAY ? 'dn' : l.followup === TODAY ? 'am' : ''}" ${l.followup > TODAY ? 'style="background:var(--hover);color:var(--mute)"' : ''}>${ic('calendar', 'h-3 w-3')}${l.followup === TODAY ? 'Today' : fd(l.followup)}</span>` : '');
  const ownerHtml = (l) => (l.owner ? `<span class="av" title="${l.owner}">${AV(l.owner)}</span><span class="min-w-0 truncate text-xs text-mute">${l.owner}</span>` : '<span class="chip" style="background:var(--hover);color:var(--mute)">Unassigned</span>');
  const ib = (act, id, icon, label) => `<button class="ibtn" data-act="${act}" data-id="${id}" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const lk = (href, icon, label) => `<a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} class="ibtn" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</a>`;
  const log = (l, text) => l.log.unshift([ME, text, 'Just now']);

  const st = { chip: 'All', q: '', t: '', c: '', s: '', a: '', r: '', view: 'board', page: 1, narrow: false };
  const CHL = { All: 'All leads', 'Follow-up due': 'Follow-up due', Unassigned: 'Unassigned', Hot: 'Hot leads', 'Top scored': 'Top scored' };
  const CH = { All: () => true, 'Follow-up due': due, Unassigned: (l) => !l.owner && open(l), Hot: (l) => l.rating === 'Hot' && open(l), 'Top scored': (l) => open(l) && scoreOf(l) >= 60 };
  const base = (skip) => { const q = st.q.trim().toLowerCase(); return L.filter((l) => (!q || [l.name, l.phone, l.email, l.client, l.city || '', (l.answers || []).map((a) => a[1]).join(' ')].some((x) => x.toLowerCase().includes(q))) && (skip === 't' || !st.t || l.status === st.t) && (!st.r || l.rating === st.r) && (!st.c || l.client === st.c) && (!st.s || l.source === st.s) && (!st.a || (st.a === 'Unassigned' ? !l.owner : l.owner === st.a))); };
  const filtered = () => base().filter(CH[st.chip]).sort((a, b) => (st.chip === 'Top scored' ? scoreOf(b) - scoreOf(a) : 0) || b.created.localeCompare(a.created) || b.id - a.id);

  function summary() {
    const won = L.filter((l) => l.status === 'Won').length;
    const K = [['users', 'Total leads', L.length], ['sparkles', 'New', L.filter((l) => l.status === 'New').length], ['badge-check', 'Qualified', L.filter((l) => l.status === 'Qualified').length], ['trophy', 'Won', won], ['percent', 'Conversion', Math.round((won / (L.length || 1)) * 100) + '%']];
    $('#kpis').innerHTML = K.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
    const b = base();
    $n('#fsh').innerHTML = Object.keys(CH).map((k) => `<option value="${esc(k)}" ${st.chip === k ? 'selected' : ''}>${CHL[k] || esc(k)} (${b.filter(CH[k]).length})</option>`).join('');
    const bs = base('t').filter(CH[st.chip]);
    $n('#fst').innerHTML = [['', 'All stages', bs.length], ...STATUS.map((x) => [x, x, bs.filter((l) => l.status === x).length])].map(([v, lb, n]) => `<option value="${esc(v)}" ${st.t === v ? 'selected' : ''}>${esc(lb)} (${n})</option>`).join('');
    $n('#fclr').classList.toggle('hidden', !(st.q || st.chip !== 'All' || st.t || st.c || st.s || st.a || st.r));
  }

  const card = (l) => `<div draggable="true" data-id="${l.id}" class="min-w-0 cursor-grab rounded-lg border border-line bg-card p-2.5 shadow-sm active:cursor-grabbing">
    <div class="flex items-center justify-between gap-2">${ratingChip(l.rating)}<span class="flex min-w-0 items-center gap-1 text-[11px] text-mute" title="${l.source}">${ic(SRC[l.source], 'h-3 w-3 shrink-0')}<span class="truncate">${l.source}</span></span></div>
    <button data-act="view" data-id="${l.id}" class="mt-2 block w-full text-left"><b class="block truncate text-[13px]">${l.name}</b><span class="block truncate text-xs text-mute">${l.client}${l.city ? ' · ' + l.city : ''}</span></button>
    <div class="mt-2 flex min-w-0 items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-1.5">${ownerHtml(l)}</div>${fuChip(l)}</div>
    <div class="mt-2.5 flex items-center gap-1.5"><span class="min-w-0 flex-1 truncate text-xs font-semibold">${val(l.value)}<span class="ml-1 font-normal text-mute" title="Lead score">· ${scoreOf(l)} pts</span></span>${lk('tel:' + l.phone.replace(/\s/g, ''), 'phone', 'Call')}${lk('https://wa.me/' + waDigits(l), 'message-circle', 'WhatsApp')}${nextOf(l) ? ib('next', l.id, 'arrow-right', 'Move to ' + nextOf(l)) : ''}</div></div>`;

  function render() {
    try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) { /* ignore */ }
    summary();
    const rows = filtered(), board = st.narrow || st.view === 'board';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (board ? 'board' : 'list'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });
    $('#pager').classList.toggle('hidden', board);
    if (!rows.length) {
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
        <tr class="border-t border-line hover:bg-hov/50"><td class="max-w-[220px] py-2 pl-3 pr-2"><b class="block truncate">${l.name}</b><span class="block truncate text-xs text-mute">${l.client} · ${val(l.value)}</span></td>
          <td class="max-w-[180px] px-2"><span class="block truncate">${l.phone}</span><span class="block truncate text-xs text-mute">${[l.email, l.city].filter(Boolean).join(' · ')}</span></td>
          <td class="whitespace-nowrap px-2 text-xs">${l.source}</td><td class="px-2">${ratingChip(l.rating)}</td><td class="px-2">${scoreChip(l)}</td>
          <td class="max-w-[150px] px-2"><div class="flex min-w-0 items-center gap-1.5">${ownerHtml(l)}</div></td><td class="px-2">${fuChip(l) || '<span class="text-xs text-mute">-</span>'}</td><td class="px-2">${stChip(l.status)}${l.status === 'Lost' && l.lost ? `<div class="truncate text-[11px] text-mute">${l.lost}</div>` : ''}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${ib('view', l.id, 'eye', 'View')}${lk('tel:' + l.phone.replace(/\s/g, ''), 'phone', 'Call')}${nextOf(l) ? ib('next', l.id, 'arrow-right', 'Move to ' + nextOf(l)) : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
      $('#pager').innerHTML = `<span>Showing ${from}–${Math.min(st.page * PAGE, rows.length)} of ${rows.length} leads</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${pages}</span><button class="ibtn disabled:opacity-40" data-act="next-page" aria-label="Next page" ${st.page >= pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    }
    A.icons();
  }

  /* Activity box inside the lead details: pick an outcome, add a note, log the attempt */
  const actBlock = (l) => {
    if (!open(l)) return '';
    const used = l.acts || {};
    const rules = CFG.acts.filter((a) => a.max).map((a) => `${esc(a.name)}: after ${a.max} attempt${a.max > 1 ? 's' : ''} ${a.to === 'Stay' ? 'stay on this stage' : 'move to ' + esc(a.to)}`).join(' · ');
    return `<div class="rounded-xl border border-line p-3"><h3 class="mb-2 text-xs font-semibold text-mute">Log activity</h3>
      <select id="actsel" class="sel w-full" aria-label="Activity">${CFG.acts.map((a) => `<option value="${esc(a.name)}">${esc(a.name)}${a.max ? ' (' + (used[a.name] || 0) + '/' + a.max + ' attempts)' : ''}</option>`).join('')}</select>
      <div class="mt-2 flex gap-2"><input id="actnote" placeholder="Note (optional)" class="h-8 min-w-0 flex-1 rounded-lg border border-line bg-card px-2.5 text-xs outline-none"><button class="btn-p" data-act="actlog" data-id="${l.id}">Log attempt</button></div>
      ${rules ? `<p class="mt-2 text-[11px] leading-snug text-mute">${rules}</p>` : ''}</div>`;
  };

  /* Attachments on a lead (links to files in Drive / Dropbox etc.) */
  const attBlock = (l) => `<div><div class="mb-1 flex items-center justify-between"><h3 class="text-xs font-semibold text-mute">Attachments</h3><button class="btn-o" data-act="attach" data-id="${l.id}">${ic('paperclip', 'h-3.5 w-3.5')}Add link</button></div>${(l.attach || []).length ? l.attach.map((a) => `<a class="block truncate py-0.5 text-[13px] text-brand hover:underline" target="_blank" rel="noopener" href="${esc(a.link)}">${esc(a.name)}</a>`).join('') : '<p class="text-[13px] text-mute">No attachments.</p>'}</div>`;

  /* Auto-assign (round-robin). When ON, every new lead that has no owner (added by hand, imported, from forms) goes to the next
     team member in turn. You choose who is in the rotation, and "Assign now" gives all current unassigned leads an owner. */
  const RR_KEY = 'kn-leads-rr'; let rr = false, rrN = 0, rrOff = [];
  try { const v = JSON.parse(localStorage.getItem(RR_KEY)); rr = !!(v && v.on); rrN = (v && v.n) || 0; rrOff = (v && v.off) || []; } catch (e) { /* ignore */ }
  const rrSave = () => { try { localStorage.setItem(RR_KEY, JSON.stringify({ on: rr, n: rrN, off: rrOff })); } catch (e) { /* ignore */ } };
  const rrTeam = () => A.owners.filter((n) => n && n !== 'Unassigned' && !/^all\b/i.test(n));
  const rrActive = () => rrTeam().filter((n) => !rrOff.includes(n));
  const rrPeek = () => { const t = rrActive(); return t.length ? t[rrN % t.length] : ''; };
  const rrPick = () => { const t = rrActive(); if (!t.length) return ''; const o = t[rrN % t.length]; rrN++; rrSave(); return o; };
  const rrNext = () => (rr ? rrPick() : '');
  /* Keeps the tile in the page in sync: title, one-line status and highlight when ON */
  const rrBtn = () => {
    const b = document.querySelector('[data-act="rr"]'); if (!b) return;
    const t = b.querySelector('b'), s = b.querySelector('small');
    if (t) t.textContent = 'Auto-assign: ' + (rr ? 'On' : 'Off');
    if (s) s.textContent = rr ? 'Next lead goes to ' + (rrPeek() || 'nobody (select team)') + '. Click to manage' : 'Click to set up and turn on';
    b.classList.toggle('border-brand', rr); b.classList.toggle('bg-soft', rr);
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
        <div class="flex items-center gap-3 rounded-xl border ${rr ? 'border-brand bg-soft' : 'border-line'} p-3">
          <div class="min-w-0 flex-1"><b class="block text-[13px]">Auto-assign is ${rr ? 'ON' : 'OFF'}</b><span class="block text-xs text-mute">${rr ? 'New leads without an owner are given to the team in turn.' : 'New leads stay Unassigned until someone picks them.'}</span></div>
          <button type="button" role="switch" aria-checked="${rr}" data-rr="toggle" class="relative h-6 w-11 shrink-0 rounded-full ${rr ? 'bg-brand' : 'bg-hov'}" aria-label="Turn auto-assign ${rr ? 'off' : 'on'}"><span class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${rr ? 'left-[22px]' : 'left-0.5'}"></span></button>
        </div>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">1. Who gets leads? (tick the team members)</h3>
          <div class="divide-y divide-line rounded-lg border border-line">${team.length ? team.map((n) => `<label class="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-[13px]"><input type="checkbox" data-rrm="${esc(n)}" ${rrOff.includes(n) ? '' : 'checked'} class="h-4 w-4 accent-[var(--or)]"><span class="av">${AV(n)}</span><span class="min-w-0 flex-1 truncate font-medium">${esc(n)}</span><span class="shrink-0 text-xs text-mute">${L.filter((l) => open(l) && l.owner === n).length} open leads</span></label>`).join('') : '<p class="p-3 text-[13px] text-mute">No team members found.</p>'}</div></section>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">2. What happens next</h3>
          <p class="rounded-lg bg-bg p-3 text-[13px]">${act.length ? `With ${act.length} member${act.length > 1 ? 's' : ''} selected, the <b>next new lead goes to ${esc(next)}</b>, then the one after to ${esc(act[(rrN + 1) % act.length])}, and so on in a circle.` : 'Select at least one team member.'}</p></section>
        <section><h3 class="mb-1 text-xs font-semibold text-mute">3. Leads already without an owner</h3>
          <div class="flex flex-wrap items-center gap-2 rounded-lg border border-line p-3"><span class="min-w-0 flex-1 text-[13px]"><b>${un}</b> open lead${un === 1 ? '' : 's'} unassigned</span><button type="button" class="btn-p ${un && act.length ? '' : 'opacity-40'}" data-rr="now" ${un && act.length ? '' : 'disabled'}>${ic('shuffle', 'h-3.5 w-3.5')}Assign them now</button></div></section>
      </div>
      <div class="flex shrink-0 justify-end border-t border-line p-3"><button type="button" class="btn-o" data-close>Done</button></div></div>`;
    A.icons();
  }
  function onRRClick(e) {
    if (e.target.id === 'rrp' || e.target.closest('[data-close]')) { closeRR(); return; }
    const b = e.target.closest('[data-rr]'); if (!b) return;
    if (b.dataset.rr === 'toggle') {
      if (!rr && !rrActive().length) { A.toast('Tick at least one team member first'); return; }
      rr = !rr; rrSave(); rrBtn(); drawRR(); A.toast(rr ? 'Auto-assign is ON' : 'Auto-assign is OFF');
    } else if (b.dataset.rr === 'now') {
      const un = L.filter((l) => open(l) && !l.owner); if (!un.length || !rrActive().length) return;
      un.forEach((l) => { l.owner = rrPick(); log(l, 'Auto-assigned to ' + l.owner); });
      rrBtn(); render(); drawRR(); A.toast(un.length + ' lead' + (un.length > 1 ? 's' : '') + ' assigned');
    }
  }
  function onRRChange(e) {
    const c = e.target.closest('[data-rrm]'); if (!c) return;
    rrOff = rrOff.filter((n) => n !== c.dataset.rrm); if (!c.checked) rrOff.push(c.dataset.rrm);
    if (rr && !rrActive().length) { rr = false; A.toast('No one selected: auto-assign turned OFF'); }
    rrSave(); rrBtn(); drawRR();
  }

  /* Follow-up calendar: a real month grid. Each day shows how many open leads are due. Click a day to see its leads. */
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

  /* Lost lead report: why leads were lost, how much value, and by whom */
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

  /* Lead details: centered overlay */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  function detail(id) {
    const l = find(id); if (!l) return;
    closeDetail();
    const row = (k, v) => `<div class="grid grid-cols-[96px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${k}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const warn = due(l) ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--ambbg)] p-3 text-[13px] font-semibold text-[var(--amb)]">${ic('calendar-clock')}Follow-up ${l.followup < TODAY ? 'overdue since ' + fd(l.followup) : 'due today'}</div>` : l.status === 'Lost' ? `<div class="rounded-lg bg-[var(--redbg)] p-3 text-[13px] font-semibold text-[var(--red)]">Lost: ${l.lost || 'No reason recorded'}</div>` : l.status === 'Won' ? `<div class="flex items-center gap-1.5 rounded-lg bg-[var(--grnbg)] p-3 text-[13px] font-semibold text-[var(--grn)]">${ic('trophy')}Won, ${inr(l.value)}</div>` : '';
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Lead details" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${l.name}</h2><span class="block truncate text-xs text-mute">${l.client}</span></div>${ratingChip(l.rating)}<button data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        <div class="flex flex-wrap gap-1 rounded-lg bg-bg p-1">${STATUS.map((s) => `<button data-act="status" data-id="${l.id}" data-s="${esc(s)}" class="min-w-[76px] flex-1 truncate rounded-md px-1.5 py-1.5 text-xs font-medium ${l.status === s ? 'bg-card text-ink shadow-sm' : 'text-mute hover:text-ink'}">${esc(s)}</button>`).join('')}</div>
        ${warn}
        <div class="flex flex-wrap gap-2"><a class="btn-o" href="tel:${l.phone.replace(/\s/g, '')}">${ic('phone', 'h-3.5 w-3.5')}Call</a><a class="btn-o" target="_blank" rel="noopener" href="https://wa.me/${waDigits(l)}">${ic('message-circle', 'h-3.5 w-3.5')}WhatsApp</a><a class="btn-o" href="mailto:${l.email}">${ic('mail', 'h-3.5 w-3.5')}Email</a></div>
        <div class="divide-y divide-line">${row('Phone', l.phone)}${row('Email', `<span class="break-all">${l.email || '-'}</span>`)}${l.city ? row('City', l.city) : ''}${row('Campaign', l.campaign || 'None')}${row('Source', l.source)}${row('Owner', l.owner || 'Unassigned')}${row('Follow-up', l.followup && open(l) ? fd(l.followup) : 'Not scheduled')}${row('Lead score', scoreChip(l))}${row('Potential value', inr(l.value))}${row('Received', fd(l.created))}</div>
        ${(l.answers || []).length ? `<div><h3 class="mb-1 text-xs font-semibold text-mute">Form answers</h3><div class="divide-y divide-line rounded-lg border border-line px-3">${l.answers.map(([k, v]) => `<div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${k}</span><span class="break-words font-medium">${v}</span></div>`).join('')}</div></div>` : ''}
        ${l.notes ? `<div><h3 class="mb-1 text-xs font-semibold text-mute">Notes</h3><p class="break-words text-[13px]">${l.notes}</p></div>` : ''}
        ${attBlock(l)}
        ${actBlock(l)}
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Timeline</h3><div class="space-y-2.5">${l.log.map(([who, text, when]) => `<div class="flex gap-2.5 text-[13px]"><span class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"></span><div class="min-w-0"><div class="break-words">${text}</div><div class="text-xs text-mute">${who}, ${when}</div></div></div>`).join('')}</div></div>
      </div>
      <div class="ov-ft start"><button class="btn-p" data-act="edit" data-id="${l.id}">${ic('pencil', 'h-3.5 w-3.5')}Edit</button><button class="btn-o" data-act="leadpro" data-id="${l.id}">${ic('file-text', 'h-3.5 w-3.5')}Proforma</button><button class="btn-o" data-act="leadinv" data-id="${l.id}">${ic('receipt', 'h-3.5 w-3.5')}Invoice</button><button class="btn-o" data-act="followup" data-id="${l.id}">${ic('calendar-plus', 'h-3.5 w-3.5')}Follow-up</button><button class="btn-o" data-act="note" data-id="${l.id}">${ic('message-square-plus', 'h-3.5 w-3.5')}Add note</button><button class="btn-d ml-auto" data-act="delete" data-id="${l.id}">${ic('trash-2', 'h-3.5 w-3.5')}Delete</button></div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }
  const refresh = (id) => { render(); if ($('#detail')) (find(id) ? detail(id) : closeDetail()); };

  /* Moving a lead. Lost always asks for a reason. */
  function move(l, s) {
    if (!l || l.status === s) return;
    if (s === 'Lost') { A.openForm('leadLost', { id: l.id, label: l.name }); return; }
    const from = l.status; l.status = s; l.lost = '';
    log(l, `Moved from ${from} to ${s}`); A.toast(`${l.name}: ${s}`); refresh(l.id);
  }

  /* Log one attempt of an activity. Applies the follow-up date and, at the attempt limit, the rule (Lost / stage / stay). */
  function logAct(l, name, note) {
    const r = CFG.acts.find((a) => a.name === name);
    if (!l || !r || !open(l)) return;
    l.acts = l.acts || {};
    const n = (l.acts[name] || 0) + 1; l.acts[name] = n;
    log(l, name + (r.max ? ` (attempt ${n} of ${r.max})` : '') + (note ? ': ' + note : ''));
    if (r.fu) { l.followup = addDays(r.fu); log(l, 'Follow-up scheduled for ' + fd(l.followup)); }
    if (r.max && n >= r.max && r.to !== 'Stay') {
      if (r.to === 'Lost') { l.status = 'Lost'; l.lost = `Auto: ${n} attempt${n > 1 ? 's' : ''} of ${name}`; l.followup = ''; log(l, 'Moved to Lost automatically: ' + l.lost); }
      else if (STATUS.includes(r.to) && r.to !== l.status) { const from = l.status; l.status = r.to; log(l, `Moved from ${from} to ${r.to} automatically (limit of ${name} reached)`); }
      l.acts[name] = 0; /* start counting again if the lead is re-opened */
    }
    A.toast(l.name + ': ' + name + (l.status === 'Lost' ? ' (moved to Lost)' : ''));
  }

  /* ---- Pipeline settings overlay: stages + activity rules ---- */
  let draft = null;
  const fld = 'h-8 min-w-0 rounded-lg border border-line bg-card px-2 text-xs text-ink outline-none disabled:opacity-60';
  function closeCfg() { const d = $('#cfg'); if (d) d.remove(); if (!$('#detail')) document.body.classList.remove('overflow-hidden'); draft = null; }
  const toDraft = (cfg, keep) => ({
    stages: cfg.stages.map((n) => ({ name: n, orig: keep.includes(n) ? n : null, pts: cfg.pts[n] || 0 })),
    acts: cfg.acts.map((a) => ({ ...a, isNew: false })),
  });
  function openCfg() { closeDetail(); closeCfg(); draft = toDraft(CFG, CFG.stages); drawCfg(); }
  /* Copy what the person typed back into `draft` before any redraw */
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
      <div class="flex shrink-0 flex-wrap gap-2 border-t border-line p-3"><button type="button" class="btn-p" data-cfg="save">${ic('check', 'h-3.5 w-3.5')}Save settings</button><button type="button" class="btn-o" data-close>Cancel</button><button type="button" class="btn-d ml-auto" data-cfg="reset">${ic('rotate-ccw', 'h-3.5 w-3.5')}Reset to default</button></div></div>`;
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
    else if (k === 'reset') draft = toDraft(DEFAULT_CFG, CFG.stages);
    else if (k === 'save') { saveCfg(); return; }
    drawCfg();
  }
  function saveCfg() {
    const S = draft.stages.map((s) => ({ ...s, name: s.name.trim() })), AC = draft.acts.map((a) => ({ ...a, name: a.name.trim() }));
    const dup = (arr) => new Set(arr.map((x) => x.toLowerCase())).size !== arr.length;
    if (S.some((s) => !s.name)) return A.toast('Every stage needs a name');
    if (dup(S.map((s) => s.name))) return A.toast('Stage names must be different');
    if (AC.some((a) => !a.name)) return A.toast('Every activity needs a name');
    if (dup(AC.map((a) => a.name))) return A.toast('Activity names must be different');
    const ren = {}; S.forEach((s) => { if (s.orig && s.orig !== s.name) ren[s.orig] = s.name; });
    const gone = CFG.stages.filter((n) => !S.some((s) => s.orig === n));
    L.forEach((l) => {
      if (ren[l.status]) l.status = ren[l.status];
      else if (gone.includes(l.status)) { l.status = 'New'; log(l, 'Stage was removed, moved to New'); }
    });
    const names = S.map((s) => s.name);
    CFG = {
      stages: names, pts: Object.fromEntries(S.map((s) => [s.name, s.pts])), rating: CFG.rating,
      acts: AC.map(({ isNew, ...a }) => ({ ...a, to: a.to === 'Stay' || a.to === 'Lost' || names.includes(a.to) ? a.to : 'Stay' })),
    };
    try { localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); } catch (e) { /* ignore */ }
    STATUS = CFG.stages; if (!CH[st.chip]) st.chip = 'All';
    closeCfg(); render(); A.toast('Pipeline settings saved');
  }

  /* CSV export of the filtered list */
  function exportCsv() {
    const rows = filtered(), esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const head = ['Name', 'Phone', 'Email', 'Client', 'Campaign', 'Source', 'Status', 'Interest', 'Owner', 'Value', 'Received', 'Follow-up', 'Score', 'City', 'Form answers'];
    const csv = [head, ...rows.map((l) => [l.name, l.phone, l.email, l.client, l.campaign, l.source, l.status, l.rating, l.owner || 'Unassigned', l.value, l.created, l.followup, scoreOf(l), l.city || '', (l.answers || []).map((a) => a[0] + ': ' + a[1]).join(' | ')])].map((r) => r.map(esc).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'leads.csv'; document.body.append(a); a.click(); a.remove();
    A.toast(`Exported ${rows.length} leads`);
  }

  /* Bulk WhatsApp: one message to every open lead in the current filter, with a gap between messages to protect the number.
     DEMO: only writes to the lead timeline. Backend later: POST /api/whatsapp/send {phone, text} at the marked line. */
  let bulkTimer = null;
  const bulkTargets = () => filtered().filter((l) => open(l) && l.phone);
  function closeBc() { const d = $('#bulkc'); if (d) d.remove(); if (!$('#bulkq') && !$('#detail')) document.body.classList.remove('overflow-hidden'); }
  /* Step 1: write the message and tick the people. Step 2 (bulkRun): send list. Works without any backend. */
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
          <p class="mt-1 text-[11px] text-mute">The gap is used only if your WhatsApp API is connected. Without it, you tap Send for each lead and WhatsApp opens with the message ready.</p></section>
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
  /* Send queue. Works without a backend: each row has a Send button that opens WhatsApp with the message ready.
     To send automatically, define window.WA_API_URL (your backend endpoint, POST {phone, text}) and use "Send all automatically". */
  let bq = null;
  function closeBq() { const d = $('#bulkq'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); bq = null; render(); }
  const bqMark = (it) => { it.s = 'Sent'; log(it.l, 'Bulk WhatsApp sent: ' + it.text); };
  function bqPaint() {
    const el = $('#bulkq'); if (!el || !bq) return; const done = bq.items.filter((i) => i.s === 'Sent').length, API = !!window.WA_API_URL;
    el.querySelector('[data-body]').innerHTML = `<div class="mb-2 text-xs text-mute">${done} of ${bq.items.length} sent · ${bq.gap} s gap between automatic messages</div><div class="mb-3 h-1.5 overflow-hidden rounded-full bg-hov"><div class="h-full rounded-full bg-brand" style="width:${Math.round((done / bq.items.length) * 100)}%"></div></div>
      <div class="divide-y divide-line rounded-lg border border-line">${bq.items.map((it, i) => `<div class="flex min-w-0 items-center gap-2 px-3 py-2 text-[13px]"><span class="min-w-0 flex-1"><b class="block truncate">${esc(it.l.name)}</b><span class="block truncate text-xs text-mute">${esc(it.l.phone)}</span></span><span class="chip ${it.s === 'Sent' ? '' : it.s === 'Failed' ? 'dn' : 'am'}">${it.s}</span>${it.s !== 'Sent' ? `<button class="btn-o" data-bq="${i}">${ic('send', 'h-3.5 w-3.5')}Send</button>` : ''}</div>`).join('')}</div>
      ${API ? '' : '<p class="mt-2 text-[11px] text-mute">Tap Send for each lead. WhatsApp opens with the message ready. For automatic sending, connect your WhatsApp API (window.WA_API_URL).</p>'}`;
    el.querySelector('[data-auto]').classList.toggle('hidden', !API); A.icons();
  }
  async function bqAuto() {
    const q = bq; if (!q) return;
    for (const it of q.items) {
      if (bq !== q) return; if (it.s === 'Sent') continue;
      try { const r = await fetch(window.WA_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: it.l.phone, text: it.text }) }); if (!r.ok) throw new Error('bad'); bqMark(it); } catch (e) { it.s = 'Failed'; }
      bqPaint(); await new Promise((r) => setTimeout(r, q.gap * 1000));
    }
  }
  function bulkRun(msg, gap, list) {
    closeBq(); const items = (list || bulkTargets()).map((l) => ({ l, text: String(msg || '').replace(/\{name\}/g, l.name.split(' ')[0]), s: 'Pending' }));
    if (!items.length) return A.toast('No open leads in this filter');
    bq = { items, gap: Math.max(1, gap) };
    const el = document.createElement('div'); el.id = 'bulkq'; el.className = OVL;
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Bulk WhatsApp" class="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl sm:max-h-[90dvh]"><div class="flex shrink-0 items-center gap-2.5 border-b border-line p-4"><h2 class="min-w-0 flex-1 text-base font-semibold">Bulk WhatsApp</h2><button data-close aria-label="Close" class="ibtn">${ic('x')}</button></div><div data-body class="min-h-0 flex-1 overflow-y-auto p-4"></div><div class="flex shrink-0 gap-2 border-t border-line p-3"><button class="btn-p hidden" data-auto>${ic('zap', 'h-3.5 w-3.5')}Send all automatically</button><button class="btn-o" data-close>Close</button></div></div>`;
    el.addEventListener('click', (e) => {
      if (e.target === el || e.target.closest('[data-close]')) return closeBq();
      if (e.target.closest('[data-auto]')) return bqAuto();
      const b = e.target.closest('[data-bq]'); if (!b) return; const it = bq.items[+b.dataset.bq];
      window.open('https://wa.me/' + waDigits(it.l) + '?text=' + encodeURIComponent(it.text), '_blank'); bqMark(it); bqPaint();
    });
    document.body.append(el); document.body.classList.add('overflow-hidden'); bqPaint();
  }
  const toInvoice = (l, type) => { location.href = 'invoices.html?' + new URLSearchParams({ from: 'lead', type, client: l.client, desc: 'Ad management services' + (l.campaign ? ' – ' + l.campaign : ''), rate: l.value || '' }); };

  /* Clicks */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, l = find(b.dataset.id);
    try {
      if (a === 'new') A.openForm('lead', { source: 'Manual', rating: 'Warm', owner: 'Unassigned', followup: TODAY });
      else if (a === 'export') exportCsv();
      else if (a === 'bulkwa') bulkWa();
      else if (a === 'lostrep') lostReport();
      else if (a === 'cal') calendar();
      else if (a === 'rr') drawRR();
      else if (a === 'attach' && l) A.openForm('leadAttach', { id: l.id, label: l.name });
      else if (a === 'leadinv' && l) toInvoice(l, 'invoice');
      else if (a === 'leadpro' && l) toInvoice(l, 'proforma');
      else if (a === 'cfg') openCfg();
      else if (a === 'actlog') { const sel = $('#actsel'), nt = $('#actnote'); if (sel) { logAct(l, sel.value, nt ? nt.value.trim() : ''); refresh(l.id); } }
      else if (a === 'view') detail(l.id);
      else if (a === 'edit') A.openForm('leadEdit', { ...l, note: l.notes, owner: l.owner || 'Unassigned' });
      else if (a === 'next') move(l, nextOf(l));
      else if (a === 'status') move(l, b.dataset.s);
      else if (a === 'followup') A.openForm('followup', { id: l.id, label: l.name, followup: l.followup || TODAY });
      else if (a === 'note') A.openForm('leadNote', { id: l.id, label: l.name });
      else if (a === 'delete') A.openForm('leadDelete', { id: l.id, label: l.name });
      else if (a === 'prev') { st.page--; render(); } else if (a === 'next-page') { st.page++; render(); }
      else if (a === 'clear') { Object.assign(st, { chip: 'All', q: '', t: '', c: '', s: '', a: '', r: '', page: 1 }); $('#q').value = ''; ['fc', 'fs', 'fa', 'fr'].forEach((i) => ($n('#' + i).value = '')); render(); }
    } catch (err) {
      /* Never fail silently: show the problem on screen and in the console (F12) */
      console.error('Leads action "' + a + '" failed:', err);
      A.toast('Could not open "' + a + '": ' + (err && err.message ? err.message : 'unknown error'));
    }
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

  /* Overlay forms (including "Add lead" from the topbar Create menu) */
  document.addEventListener('form:saved', ({ detail: { key, data, vals } }) => {
    const l = vals && vals.id ? find(vals.id) : null, owner = (data.owner || '') === 'Unassigned' ? '' : data.owner || '';
    if (key === 'lead') {
      const id = Math.max(0, ...L.map((x) => x.id)) + 1;
      L.unshift(mk(id, [data.name, data.client, data.campaign || '', data.source, 'New', data.rating, owner || rrNext(), +data.value || 0, TODAY, data.followup || '', data.note || ''], [[ME, 'Added the lead manually', 'Just now']]));
      Object.assign(st, { chip: 'All', page: 1 });
    } else if (key === 'leadEdit' && l) {
      const ch = [];
      if (owner !== l.owner) ch.push(owner ? 'Assigned to ' + owner : 'Unassigned');
      if (data.rating !== l.rating) ch.push('Interest changed to ' + data.rating);
      if ((data.followup || '') !== l.followup) ch.push(data.followup ? 'Follow-up set for ' + fd(data.followup) : 'Follow-up removed');
      Object.assign(l, { name: data.name, phone: data.phone, email: data.email, client: data.client, source: data.source, rating: data.rating, owner, value: +data.value || 0, followup: data.followup || '', campaign: data.campaign || '', notes: data.note || '' });
      (ch.length ? ch : ['Details updated']).reverse().forEach((x) => log(l, x));
    } else if (key === 'followup' && l) { l.followup = data.followup; log(l, 'Follow-up scheduled for ' + fd(data.followup) + (data.note ? ': ' + data.note : '')); }
    else if (key === 'leadNote' && l) log(l, data.comment);
    else if (key === 'leadLost' && l) { l.status = 'Lost'; l.lost = data.reason; l.followup = ''; log(l, 'Marked as lost: ' + data.reason + (data.note ? ' (' + data.note + ')' : '')); }
    else if (key === 'leadAttach' && l) { if (!/^https?:\/\//i.test(data.link || '')) { A.toast('Link must start with http:// or https://'); return; } (l.attach = l.attach || []).push({ name: data.name, link: data.link }); log(l, 'Attached ' + data.name); }
    else if (key === 'leadDelete' && l) { L = L.filter((x) => x.id !== l.id); }
    else return;
    refresh(l ? l.id : undefined);
  });

  /* Hook used by js/lead-import.js */
  A.leadsApi = {
    TODAY,
    all: () => L,
    addMany(list) {
      let id = Math.max(0, ...L.map((x) => x.id));
      const made = list.map((d) => {
        if (d.client && !A.clients.includes(d.client)) A.clients.push(d.client);
        const l = mk(++id, [d.name, d.client, d.campaign || '', d.source, 'New', d.rating, rrNext(), d.value || 0, d.created, d.followup || '', d.notes || ''],
          [['System', 'Imported from ' + (d.file || 'file'), fd(d.created)]]);
        l.phone = d.phone || l.phone; l.email = d.email || ''; l.city = d.city || ''; l.answers = d.answers || [];
        return l;
      });
      L = made.concat(L);
      $n('#fc').innerHTML = '<option value="">All clients</option>' + A.clients.map((n) => `<option>${n}</option>`).join('');
      Object.assign(st, { chip: 'All', page: 1, c: '', s: '', a: '', q: '' }); $('#q').value = ''; ['fs', 'fa'].forEach((i) => ($n('#' + i).value = '')); render();
      return made.length;
    },
  };

  rrBtn();
  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  render();
})();