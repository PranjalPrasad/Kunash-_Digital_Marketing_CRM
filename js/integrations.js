/* Integrations page only. Needs js/meta-api.js and js/data.js loaded before this file.
   Ad accounts / Services below are still sample data (replace with API later).
   The "Lead forms" tab (Meta Lead Ads -> CRM leads) talks to A.metaApi, which runs in mock mode until the backend is ready. */
(function () {
  const A = window.AdDesk, $ = (s) => document.querySelector(s);
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const T0 = new Date('2026-11-26T00:00:00'), iso = (d) => d.toISOString().slice(0, 10);
  const fd = (i) => (i ? new Date(i + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
  const left = (i) => Math.round((new Date(i + 'T00:00:00') - T0) / 864e5);
  const plus = (n) => iso(new Date(T0.getTime() + n * 864e5));
  const inp = 'h-9 w-full rounded-lg border border-line bg-card px-2.5 text-ink outline-none';
  const PL = { Meta: 'facebook', 'Google Ads': 'search' };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* client, platform, account name, account id, connected, token expiry, last sync */
  let ACC = [
    ['Sharma Garments', 'Meta', 'Sharma Garments – FB & IG', 'act_4821937', 1, plus(48), 'Today, 6:00 am'],
    ['Sharma Garments', 'Google Ads', 'Sharma Garments Search', '482-193-7706', 1, plus(90), 'Today, 6:00 am'],
    ['Kapoor Jewellers', 'Meta', 'Kapoor Jewellers Official', 'act_7730412', 1, plus(5), 'Today, 6:00 am'],
    ['Kapoor Jewellers', 'Google Ads', 'Kapoor Gold Offers', '913-440-2281', 1, plus(61), 'Today, 6:00 am'],
    ['Urban Brew Café', 'Meta', 'Urban Brew Café', 'act_1190275', 1, plus(-3), '23 Nov, 6:00 am'],
    ['FitZone Gym', 'Meta', 'FitZone Gym Pune', 'act_5502876', 1, plus(33), 'Today, 6:00 am'],
    ['FitZone Gym', 'Google Ads', 'FitZone Memberships', '207-515-9942', 0, '', 'Never'],
    ['Glow Salon', 'Meta', 'Glow Salon & Spa', 'act_3068841', 1, plus(2), 'Today, 6:00 am'],
    ['Zenith Motors', 'Google Ads', 'Zenith Car Fest', '615-882-0034', 1, plus(75), 'Today, 6:00 am'],
    ['Nest Interiors', 'Meta', '', '', 0, '', 'Never'],
  ].map((r, i) => ({ id: i + 1, client: r[0], pf: r[1], name: r[2], acct: r[3], on: r[4], exp: r[5], sync: r[6] }));
  const st = (a) => (!a.on ? 'Not connected' : left(a.exp) < 0 ? 'Expired' : left(a.exp) <= 7 ? 'Expiring' : 'Connected');
  const BADGE = { Connected: 'var(--grnbg);color:var(--grn)', Expiring: 'var(--ambbg);color:var(--amb)', Expired: 'var(--redbg);color:var(--red)', 'Not connected': 'var(--hover);color:var(--mute)', 'Pending approval': 'var(--ambbg);color:var(--amb)', Active: 'var(--grnbg);color:var(--grn)', Paused: 'var(--ambbg);color:var(--amb)' };
  const bdg = (s) => `<span class="inline-flex items-center whitespace-nowrap rounded-full px-2 text-[11px] font-semibold leading-5" style="background:${BADGE[s]}">${s}</span>`;

  /* key, name, category, icon, cost, required?, status, description */
  let SVC = [
    ['meta', 'Meta Marketing API & Lead Ads', 'Ads & leads', 'megaphone', 'Free', 1, 'Connected', 'Facebook and Instagram campaigns, metrics and lead webhooks. Needs app review.'],
    ['gads', 'Google Ads API', 'Ads & leads', 'search', 'Free', 1, 'Pending approval', 'Campaigns and performance data. Waiting for developer token approval.'],
    ['oauth', 'Meta & Google login (OAuth)', 'Ads & leads', 'key-round', 'Free', 1, 'Connected', 'Lets clients connect ad accounts without sharing passwords.'],
    ['email', 'Email service (SES / Brevo / Resend)', 'Messaging', 'mail', 'Free tier, then paid', 1, 'Connected', 'Approval, lead and invoice emails and scheduled reports.'],
    ['storage', 'File storage (S3 / Cloudflare R2)', 'Infrastructure', 'hard-drive', 'Pay as you use', 1, 'Connected', 'Images, videos, logos and generated PDFs.'],
    ['sentry', 'Sentry & UptimeRobot', 'Infrastructure', 'activity', 'Free tier', 1, 'Not connected', 'Error tracking and uptime alerts.'],
    ['wa', 'WhatsApp Business Platform', 'Messaging', 'message-circle', 'Per message', 0, 'Not connected', 'Approval and invoice alerts on WhatsApp. Templates need approval.'],
    ['sms', 'SMS gateway (MSG91 / Twilio)', 'Messaging', 'smartphone', 'Paid', 0, 'Not connected', 'SMS alerts. DLT registration needed in India.'],
    ['rzp', 'Razorpay', 'Payments & accounts', 'credit-card', 'Per transaction', 0, 'Not connected', 'Clients pay agency invoices online.'],
    ['acct', 'Zoho Books / Tally / ClearTax', 'Payments & accounts', 'calculator', 'Paid', 0, 'Not connected', 'GST e-invoicing and accounts sync.'],
    ['ga4', 'Google Analytics 4 & Looker Studio', 'Analytics', 'line-chart', 'Free', 0, 'Not connected', 'Website traffic beside ad results. Client must give access.'],
    ['shop', 'Shopify & WooCommerce', 'Commerce', 'shopping-bag', 'Free API', 0, 'Not connected', 'Sync products from client online stores.'],
    ['cat', 'Meta Commerce & Google Merchant Center', 'Commerce', 'package', 'Free', 0, 'Not connected', 'Product catalogue ads. Catalogue approval required.'],
    ['ai', 'AI API (Claude / OpenAI)', 'AI & media', 'sparkles', 'Pay per use', 0, 'Not connected', 'Caption and ad copy suggestions, always reviewed by a person.'],
    ['cdn', 'Cloudinary', 'AI & media', 'image', 'Free tier, then paid', 0, 'Not connected', 'Image and video resizing and delivery.'],
    ['li', 'LinkedIn Marketing API', 'Ads & leads', 'linkedin', 'Free API', 0, 'Not connected', 'LinkedIn ads for B2B clients. Needs LinkedIn approval.'],
  ].map((r) => ({ key: r[0], name: r[1], cat: r[2], icon: r[3], cost: r[4], req: r[5], status: r[6], desc: r[7] }));

  let LOG = [
    ['Today, 6:00 am', 'Meta', 'Performance sync completed for 7 accounts', 'ok'],
    ['Today, 6:00 am', 'Google Ads', 'Performance sync completed for 4 accounts', 'ok'],
    ['Today, 5:42 am', 'Meta Lead Ads', '3 new leads received from Glow Salon form', 'ok'],
    ['23 Nov, 6:00 am', 'Meta', 'Urban Brew Café: access token expired, sync stopped', 'err'],
    ['22 Nov, 4:15 pm', 'Google Ads', 'Developer token still waiting for Google approval', 'warn'],
    ['21 Nov, 11:20 am', 'Email service', 'Invoice reminder emails sent (12)', 'ok'],
  ].map((r) => ({ t: r[0], src: r[1], msg: r[2], lv: r[3] }));
  const log = (src, msg, lv = 'ok') => LOG.unshift({ t: 'Just now', src, msg, lv });

  let tab = 'acc', q = '', fs = '', fc = 'All';

  /* ---------- Meta Lead Ads data (from A.metaApi) ---------- */
  const M = A.metaApi;
  let META = { conns: [], links: [], log: [], stats: { leadsToday: 0, forms: 0, connections: 0 } };
  async function loadMeta() {
    try {
      const [conns, links, mlog, stats] = await Promise.all([M.connections(), M.formLinks(), M.log(), M.stats()]);
      META = { conns, links, log: mlog, stats };
    } catch (err) { console.error(err); A.toast('Could not load Meta lead forms: ' + err.message); }
    draw();
  }

  /* ---------- Overlay modal ---------- */
  const closeM = () => { const m = $('#imodal'); if (m) m.remove(); document.body.classList.remove('overflow-hidden'); };
  function modal(title, body, ok, onOk, danger) {
    closeM();
    const el = document.createElement('div');
    el.id = 'imodal'; el.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-6';
    el.innerHTML = `<form role="dialog" aria-modal="true" aria-label="${title}" class="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl">
      <div class="flex items-center justify-between border-b border-line px-4 py-3"><h2 class="truncate text-base font-semibold">${title}</h2><button type="button" data-x aria-label="Close" class="grid h-8 w-8 place-items-center rounded-lg text-mute hover:bg-hov">${ic('x')}</button></div>
      <div class="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">${body}</div>
      <div class="flex justify-end gap-2 border-t border-line px-4 py-3"><button type="button" data-x class="h-9 rounded-lg border border-line px-4 font-medium hover:bg-hov">Cancel</button><button class="h-9 rounded-lg px-4 font-semibold text-white ${danger ? '' : 'bg-brand'}" ${danger ? 'style="background:var(--red)"' : ''}>${ok}</button></div></form>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-x]')) closeM(); });
    el.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); closeM(); onOk(d); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
    const f = el.querySelector('input,select'); if (f) f.focus();
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeM(); const w = $('#wiz'); if (w) { w.remove(); document.body.classList.remove('overflow-hidden'); } } });
  const lab = (l, c) => `<label class="block"><span class="mb-1 block text-xs font-medium text-mute">${l}</span>${c}</label>`;
  const opts = (a, v) => a.map((x) => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('');

  /* ---------- Actions ---------- */
  function connect(a) {
    const isNew = !a, pre = a || {};
    modal(pre.on ? 'Reconnect ad account' : 'Connect ad account',
      lab('Client', `<select name="client" class="${inp}" ${isNew ? '' : 'disabled'}>${opts(A.clients, pre.client)}</select>`) +
      lab('Platform', `<select name="pf" class="${inp}" ${isNew ? '' : 'disabled'}>${opts(['Meta', 'Google Ads'], pre.pf)}</select>`) +
      `<p class="rounded-lg bg-soft p-3 text-xs text-mute">${ic('shield-check', 'mr-1 inline h-3.5 w-3.5 text-brand')}You will be taken to the official Meta or Google sign-in page to give permission. No password is shared with the CRM and the access token is stored encrypted.</p>`,
      'Continue to sign-in', (d) => {
        let r = a || ACC.find((x) => x.client === d.client && x.pf === d.pf && !x.on);
        if (!r) { r = { id: ACC.length + 1, client: d.client, pf: d.pf }; ACC.push(r); }
        Object.assign(r, { on: 1, exp: plus(60), sync: 'Just now', name: r.name || r.client + ' – ' + r.pf, acct: r.acct || (r.pf === 'Meta' ? 'act_' : '') + String(1000000 + r.id * 7919).slice(0, 7) });
        log(r.pf, `${r.client}: account connected`); A.toast(`${r.pf} connected for ${r.client}`); draw();
      });
  }
  function disconnect(a) {
    modal('Disconnect account', `<p>Stop syncing <b>${a.name}</b> (${a.pf}) for ${a.client}? Live campaigns on the platform are not affected, but new performance data will stop coming in.</p>`, 'Disconnect', () => {
      Object.assign(a, { on: 0, exp: '', sync: 'Never' }); log(a.pf, `${a.client}: account disconnected`, 'warn'); A.toast('Account disconnected'); draw();
    }, 1);
  }
  function syncNow(a, btn) {
    if (btn) { btn.disabled = true; btn.querySelector('svg')?.classList.add('animate-spin'); }
    setTimeout(() => { a.sync = 'Just now'; log(a.pf, `${a.client}: performance data synced`); A.toast('Synced ' + a.client); draw(); }, 900);
  }
  function configure(s) {
    const on = s.status === 'Connected';
    modal((on ? 'Manage ' : 'Connect ') + s.name,
      `<p class="text-xs text-mute">${s.desc}</p>` +
      lab('API key / token', `<input name="key" type="password" autocomplete="off" placeholder="${on ? '••••••••••••••••' : 'Paste key here'}" ${on ? '' : 'required'} class="${inp}">`) +
      lab('Environment', `<select name="env" class="${inp}">${opts(['Production', 'Test / sandbox'])}</select>`) +
      `<p class="text-xs text-mute">Keys are kept on the server only and are never shown again after saving.</p>`,
      on ? 'Save changes' : 'Connect', () => { s.status = 'Connected'; log(s.name, 'Connection saved'); A.toast(s.name + ' connected'); draw(); });
  }

  /* ---------- Render ---------- */
  const kpi = (i, t, v, s, k) => `<div class="card" style="--k:${k}"><div class="flex items-center gap-3 p-3"><span class="ico h-10 w-10">${ic(i, 'h-5 w-5')}</span><div class="min-w-0"><div class="ttl">${t}</div><div class="truncate text-xl font-bold">${v}</div><div class="truncate text-[11px] text-mute">${s}</div></div></div></div>`;
  function head() {
    const on = ACC.filter((a) => a.on), bad = ACC.filter((a) => ['Expired', 'Expiring'].includes(st(a)));
    $('#kpis').innerHTML = kpi('plug-zap', 'Connected accounts', `${on.length}/${ACC.length}`, 'Meta and Google Ads', '#EF7F1B') +
      kpi('alert-triangle', 'Need attention', bad.length, 'Expiring or expired tokens', '#E0A100') +
      kpi('webhook', 'Leads via Meta forms', META.stats.leadsToday, `Received today · ${META.stats.forms} form${META.stats.forms === 1 ? '' : 's'} linked`, '#2BB673') +
      kpi('refresh-cw', 'Last sync', 'Today, 6:00 am', 'Runs every 6 hours', '#3B82F6');
    $('#alert').innerHTML = bad.length ? `<div class="flex flex-wrap items-center gap-3 rounded-xl p-3" style="background:var(--redbg);color:var(--red)">${ic('alert-circle', 'h-5 w-5 shrink-0')}<div class="min-w-0 flex-1"><b>${bad.length} ad account${bad.length > 1 ? 's need' : ' needs'} to be reconnected.</b> <span class="opacity-90">Reports stop updating when a token expires: ${bad.map((a) => a.client + ' (' + a.pf + ')').join(', ')}.</span></div><button class="btn-d" data-act="fix">Reconnect now</button></div>` : '';
    const n = { acc: ACC.length, forms: META.links.length, svc: SVC.length, log: LOG.length + META.log.length };
    $('#tabs').innerHTML = [['acc', 'Ad accounts', 'megaphone'], ['forms', 'Lead forms', 'file-input'], ['svc', 'Services', 'blocks'], ['log', 'Activity log', 'history']].map(([k, l, i]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}" class="flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2 text-xs font-semibold ${tab === k ? 'border-brand text-brand' : 'border-transparent text-mute hover:text-ink'}">${ic(i, 'h-3.5 w-3.5')}${l}<span class="rounded-full bg-hov px-1.5 text-[10px]">${n[k]}</span></button>`).join('');
  }
  function viewAcc() {
    const rows = ACC.filter((a) => (!fs || st(a) === fs) && (a.client + a.name + a.pf).toLowerCase().includes(q.toLowerCase()));
    return `<div class="flex flex-wrap items-center gap-2 border-b border-line p-3">
      <label class="flex h-8 min-w-[160px] flex-1 items-center gap-2 rounded-lg border border-line px-2.5 text-mute">${ic('search', 'h-3.5 w-3.5')}<input id="q" value="${q}" aria-label="Search accounts" placeholder="Search client, account or platform" class="w-full min-w-0 bg-transparent text-xs text-ink outline-none"></label>
      <select id="fs" class="sel" aria-label="Status"><option value="">All statuses</option>${opts(['Connected', 'Expiring', 'Expired', 'Not connected'], fs)}</select></div>
      <div class="overflow-x-auto"><table class="w-full min-w-[760px] text-left text-xs"><thead class="text-mute"><tr class="border-b border-line"><th class="px-3 py-2">Client</th><th class="px-3 py-2">Platform</th><th class="px-3 py-2">Account</th><th class="px-3 py-2">Status</th><th class="px-3 py-2">Token expires</th><th class="px-3 py-2">Last sync</th><th class="px-3 py-2 text-right">Actions</th></tr></thead><tbody>` +
      (rows.length ? rows.map((a) => { const s = st(a); return `<tr class="li border-b border-line"><td class="px-3 py-2.5 font-semibold">${a.client}</td><td class="px-3 py-2.5"><span class="inline-flex items-center gap-1.5">${ic(PL[a.pf], 'h-3.5 w-3.5 text-brand')}${a.pf}</span></td><td class="px-3 py-2.5"><div class="max-w-[200px] truncate">${a.name || '—'}</div><div class="text-[11px] text-mute">${a.acct || ''}</div></td><td class="px-3 py-2.5">${bdg(s)}</td><td class="whitespace-nowrap px-3 py-2.5">${a.on ? fd(a.exp) + (left(a.exp) <= 7 ? ` <span class="text-mute">(${left(a.exp) < 0 ? 'expired' : left(a.exp) + ' d left'})</span>` : '') : '—'}</td><td class="whitespace-nowrap px-3 py-2.5 text-mute">${a.sync}</td><td class="px-3 py-2.5"><div class="flex items-center justify-end gap-1.5">${!a.on ? `<button class="btn-p" data-a="conn" data-id="${a.id}">Connect</button>` : (s !== 'Connected' ? `<button class="btn-o" data-a="conn" data-id="${a.id}">Reconnect</button>` : '') + `<button class="ibtn" data-a="sync" data-id="${a.id}" title="Sync now" aria-label="Sync now">${ic('refresh-cw', 'h-3.5 w-3.5')}</button><button class="ibtn" data-a="disc" data-id="${a.id}" title="Disconnect" aria-label="Disconnect">${ic('unplug', 'h-3.5 w-3.5')}</button>`}</div></td></tr>`; }).join('') : `<tr><td colspan="7" class="p-8 text-center text-mute">No accounts match your filters.</td></tr>`) + `</tbody></table></div>`;
  }
  function viewSvc() {
    const cats = ['All', ...new Set(SVC.map((s) => s.cat))], list = SVC.filter((s) => fc === 'All' || s.cat === fc);
    return `<div class="flex gap-2 overflow-x-auto border-b border-line p-3">${cats.map((c) => `<button data-cat="${c}" class="shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${fc === c ? 'bg-brand text-white' : 'bg-hov text-mute hover:text-ink'}">${c}</button>`).join('')}</div>
      <div class="grid gap-3 p-3 sm:grid-cols-2 xl:grid-cols-3">${list.map((s) => `<div class="flex min-w-0 flex-col gap-2 rounded-xl border border-line p-3"><div class="flex items-start gap-3"><span class="ico h-10 w-10">${ic(s.icon, 'h-5 w-5')}</span><div class="min-w-0 flex-1"><div class="font-semibold leading-snug">${s.name}</div><div class="text-[11px] text-mute">${s.cat} · ${s.cost}</div></div></div><p class="flex-1 text-xs text-mute">${s.desc}</p><div class="flex items-center justify-between gap-2">${bdg(s.status)}<span class="text-[11px] text-mute">${s.req ? 'Required' : 'Optional'}</span><button class="${s.status === 'Connected' ? 'btn-o' : 'btn-p'}" data-a="cfg" data-k="${s.key}">${s.status === 'Connected' ? 'Manage' : 'Connect'}</button></div></div>`).join('')}</div>`;
  }
  function viewLog() {
    const C = { ok: ['check-circle-2', 'var(--grn)'], warn: ['alert-triangle', 'var(--amb)'], err: ['x-circle', 'var(--red)'] };
    const all = META.log.concat(LOG);
    return `<ul>${all.map((l) => `<li class="li flex items-start gap-3 border-b border-line px-3 py-2.5"><span style="color:${C[l.lv][1]}">${ic(C[l.lv][0], 'mt-0.5 h-4 w-4')}</span><div class="min-w-0 flex-1"><div>${esc(l.msg)}</div><div class="text-[11px] text-mute">${esc(l.src)}</div></div><span class="shrink-0 text-[11px] text-mute">${l.t}</span></li>`).join('')}</ul>`;
  }
  /* ---------- Lead forms tab ---------- */
  function viewForms() {
    const rows = META.links;
    const demo = M.MODE === 'mock' ? `<div class="m-3 flex items-start gap-2 rounded-lg bg-soft p-3 text-xs text-mute">${ic('info', 'mt-0.5 h-3.5 w-3.5 shrink-0 text-brand')}<span><b class="text-ink">Demo mode.</b> The backend is not connected yet, so Meta is simulated and test leads appear on the Leads page. Set <code>MODE</code> to <code>live</code> in js/meta-api.js when the Spring Boot API is ready.</span></div>` : '';
    return demo + `<div class="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3"><p class="text-xs text-mute">Each connected Meta form sends new leads straight to the Leads page. No Google Sheet is needed.</p><button class="btn-p" data-a="fadd">${ic('plus', 'h-3.5 w-3.5')}Connect lead form</button></div>
      <div class="overflow-x-auto"><table class="w-full min-w-[860px] text-left text-xs"><thead class="text-mute"><tr class="border-b border-line"><th class="px-3 py-2">Form</th><th class="px-3 py-2">Client</th><th class="px-3 py-2">Campaign</th><th class="px-3 py-2">Assigned to</th><th class="px-3 py-2">Status</th><th class="px-3 py-2">Leads</th><th class="px-3 py-2">Last lead</th><th class="px-3 py-2 text-right">Actions</th></tr></thead><tbody>` +
      (rows.length ? rows.map((l) => `<tr class="li border-b border-line"><td class="px-3 py-2.5"><div class="max-w-[220px] truncate font-semibold">${esc(l.formName)}</div><div class="max-w-[220px] truncate text-[11px] text-mute">${esc(l.pageName)} · ID ${esc(l.formId)}</div></td><td class="px-3 py-2.5">${esc(l.client)}</td><td class="px-3 py-2.5">${l.campaign ? esc(l.campaign) : '<span class="text-mute">None</span>'}</td><td class="px-3 py-2.5">${esc(l.owner)}<div class="text-[11px] text-mute">Default: ${esc(l.rating)}</div></td><td class="px-3 py-2.5">${bdg(l.active ? 'Active' : 'Paused')}</td><td class="px-3 py-2.5 font-semibold">${l.leads}</td><td class="whitespace-nowrap px-3 py-2.5 text-mute">${l.lastLeadAt ? esc(l.lastLeadAt) : 'No leads yet'}</td><td class="px-3 py-2.5"><div class="flex items-center justify-end gap-1.5">${M.MODE === 'mock' ? `<button class="ibtn" data-a="ftest" data-id="${l.id}" title="Send test lead" aria-label="Send test lead">${ic('send', 'h-3.5 w-3.5')}</button>` : ''}<button class="ibtn" data-a="ftoggle" data-id="${l.id}" title="${l.active ? 'Pause' : 'Resume'}" aria-label="${l.active ? 'Pause' : 'Resume'}">${ic(l.active ? 'pause' : 'play', 'h-3.5 w-3.5')}</button><button class="ibtn" data-a="fdel" data-id="${l.id}" title="Remove" aria-label="Remove">${ic('trash-2', 'h-3.5 w-3.5')}</button></div></td></tr>`).join('')
        : `<tr><td colspan="8" class="p-8 text-center text-mute">No lead forms connected yet. Click <b>Connect lead form</b> to start.</td></tr>`) + `</tbody></table></div>`;
  }

  /* ---------- Connect lead form: 5-step wizard (same steps as Meta's own setup) ---------- */
  const STEPS = ['Facebook Page', 'Instant form', 'Preview and test', 'Connect', 'Validate delivery'];
  const closeW = () => { const m = $('#wiz'); if (m) m.remove(); document.body.classList.remove('overflow-hidden'); };
  function wizard(preClient) {
    closeW();
    const w = { step: 1, client: preClient || A.clients[0], conn: null, forms: [], formsLoaded: false, form: null, search: '', sync: false, campaign: '', owner: 'Unassigned', rating: 'Warm', link: null, busy: false, tested: false, baseline: 0 };
    const el = document.createElement('div');
    el.id = 'wiz'; el.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-6';
    document.body.append(el); document.body.classList.add('overflow-hidden');
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-wx]')) closeW(); });
    const campaigns = () => ((A.data && A.data.campaigns) || []).filter((c) => c.client === w.client).map((c) => c.name);
    const setConn = () => { w.conn = META.conns.find((c) => c.client === w.client) || null; };
    const stepper = () => STEPS.map((t, i) => { const n = i + 1, done = n < w.step; return `<li class="flex items-center gap-2 py-1.5 text-xs ${n === w.step ? 'font-semibold text-ink' : 'text-mute'}"><span class="grid h-4 w-4 shrink-0 place-items-center rounded-full border ${done ? 'border-transparent bg-brand text-white' : 'border-line'}">${done ? ic('check', 'h-3 w-3') : ''}</span>${t}</li>`; }).join('');
    const listHtml = () => {
      const f = w.forms.filter((x) => x.name.toLowerCase().includes(w.search.toLowerCase()));
      return f.length ? f.map((x) => `<label class="flex cursor-pointer items-center gap-2 border-b border-line px-3 py-2 ${x.linked ? 'opacity-50' : 'hover:bg-hov'}"><input type="radio" name="frm" value="${esc(x.id)}" ${x.linked ? 'disabled' : ''} ${w.form && w.form.id === x.id ? 'checked' : ''}><span class="min-w-0 flex-1 truncate">${esc(x.name)}</span>${x.linked ? '<span class="text-[11px] text-mute">Already connected</span>' : ''}</label>`).join('') : '<p class="p-4 text-center text-xs text-mute">No forms found.</p>';
    };
    const sel = 'h-9 w-full rounded-lg border border-line bg-card px-2.5 text-ink outline-none';
    function body() {
      if (w.step === 1) {
        setConn();
        return `<h3 class="text-sm font-semibold">Select client and Facebook Page</h3><p class="mb-3 text-xs text-mute">Leads from the forms of this Page will be added to the chosen client.</p>
          ${lab('Client', `<select id="w-client" class="${sel}">${opts(A.clients, w.client)}</select>`)}
          <div class="mt-3 rounded-lg border border-line p-3 text-xs">${w.conn ? `<div class="flex items-center gap-2">${ic('check-circle-2', 'h-4 w-4 text-[var(--grn)]')}<div class="min-w-0"><div class="truncate font-semibold">${esc(w.conn.pageName)}</div><div class="text-mute">Connected</div></div></div>`
            : `<p class="mb-2 text-mute">No Facebook Page connected for this client yet. You will sign in on Meta's own screen. No password is shared with the CRM.</p><button type="button" class="btn-p" data-w="login" ${w.busy ? 'disabled' : ''}>${ic('facebook', 'h-3.5 w-3.5')}${w.busy ? 'Connecting…' : 'Connect Facebook Page'}</button>`}</div>`;
      }
      if (w.step === 2) {
        return `<h3 class="text-sm font-semibold">Select the instant form</h3><p class="mb-3 text-xs text-mute">Choose the form whose leads should come to the CRM.</p>
          <label class="mb-2 flex h-9 items-center gap-2 rounded-lg border border-line px-2.5 text-mute">${ic('search', 'h-3.5 w-3.5')}<input id="w-search" value="${esc(w.search)}" placeholder="Search forms" class="w-full min-w-0 bg-transparent text-xs text-ink outline-none"></label>
          <div id="w-list" class="max-h-56 overflow-y-auto rounded-lg border border-line text-xs">${w.formsLoaded ? listHtml() : '<p class="p-4 text-center text-xs text-mute">Loading forms…</p>'}</div>
          <label class="mt-3 flex items-center gap-2 text-xs"><input id="w-sync" type="checkbox" ${w.sync ? 'checked' : ''}>Also import existing leads of this form</label>`;
      }
      if (w.step === 3) {
        const cs = ['None'].concat(campaigns());
        return `<h3 class="text-sm font-semibold">Preview and settings</h3>
          <div class="mt-2 space-y-1 rounded-lg bg-soft p-3 text-xs"><div><span class="text-mute">Form name:</span> <b>${esc(w.form.name)}</b></div><div><span class="text-mute">Form ID:</span> ${esc(w.form.id)}</div><div><span class="text-mute">Questions:</span> ${w.form.questions.map(esc).join(', ')}</div></div>
          <div class="mt-3 space-y-3">${lab('Campaign for these leads', `<select id="w-camp" class="${sel}">${cs.map((c) => `<option ${(w.campaign || 'None') === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`)}
          ${lab('Assign new leads to', `<select id="w-owner" class="${sel}">${opts(A.owners, w.owner)}</select>`)}
          ${lab('Default interest', `<select id="w-rating" class="${sel}">${opts(['Hot', 'Warm', 'Cold'], w.rating)}</select>`)}</div>`;
      }
      if (w.step === 4) {
        return `<h3 class="text-sm font-semibold">Ready to connect</h3><p class="mb-3 text-xs text-mute">Check the details, then connect.</p>
          <div class="divide-y divide-line rounded-lg border border-line text-xs">${[['Client', w.client], ['Facebook Page', w.conn.pageName], ['Form', w.form.name], ['Campaign', w.campaign || 'None'], ['Assigned to', w.owner], ['Default interest', w.rating], ['Import existing leads', w.sync ? 'Yes' : 'No']].map(([k, v]) => `<div class="flex justify-between gap-3 px-3 py-2"><span class="text-mute">${k}</span><b class="min-w-0 truncate text-right">${esc(v)}</b></div>`).join('')}</div>`;
      }
      return `<h3 class="text-sm font-semibold">Validate delivery</h3>
        <div class="mt-2 flex items-start gap-2 rounded-lg p-3 text-xs" style="background:var(--grnbg);color:var(--grn)">${ic('check-circle-2', 'mt-0.5 h-4 w-4 shrink-0')}<span><b>${esc(w.form.name)}</b> is connected. Now send a test lead to confirm that it reaches the CRM.</span></div>
        ${M.MODE === 'mock' ? '<p class="mt-3 text-xs text-mute">Click the button to simulate a lead from the form.</p>' : `<ol class="mt-3 list-decimal space-y-1 pl-4 text-xs text-mute"><li>Open Meta's <b>Lead Ads Testing Tool</b> (developers.facebook.com/tools/lead-ads-testing).</li><li>Choose this Page and form, then click <b>Create lead</b>.</li><li>Come back here and click <b>Check delivery</b>.</li></ol>`}
        <div class="mt-3"><button type="button" class="btn-o" data-w="test" ${w.busy ? 'disabled' : ''}>${ic(M.MODE === 'mock' ? 'send' : 'refresh-cw', 'h-3.5 w-3.5')}${w.busy ? 'Checking…' : M.MODE === 'mock' ? 'Send test lead' : 'Check delivery'}</button></div>
        <p id="w-res" class="mt-3 text-xs">${w.tested ? `<span style="color:var(--grn)"><b>Lead received.</b> It is now on the Leads page.</span>` : ''}</p>`;
    }
    function foot() {
      const back = w.step > 1 && w.step < 5 ? `<button type="button" class="h-9 rounded-lg border border-line px-4 font-medium hover:bg-hov" data-w="back">Back</button>` : '';
      let next = '';
      if (w.step === 1) next = `<button type="button" class="h-9 rounded-lg bg-brand px-4 font-semibold text-white disabled:opacity-40" data-w="next" ${w.conn ? '' : 'disabled'}>Next</button>`;
      else if (w.step === 2) next = `<button type="button" class="h-9 rounded-lg bg-brand px-4 font-semibold text-white disabled:opacity-40" data-w="next" ${w.form ? '' : 'disabled'}>Next</button>`;
      else if (w.step === 3) next = `<button type="button" class="h-9 rounded-lg bg-brand px-4 font-semibold text-white" data-w="next">Next</button>`;
      else if (w.step === 4) next = `<button type="button" class="h-9 rounded-lg bg-brand px-4 font-semibold text-white disabled:opacity-40" data-w="connect" ${w.busy ? 'disabled' : ''}>${w.busy ? 'Connecting…' : 'Connect'}</button>`;
      else next = `<button type="button" class="h-9 rounded-lg bg-brand px-4 font-semibold text-white" data-w="done">${w.tested ? 'Finish' : 'Skip and finish'}</button>`;
      return `${w.step < 5 ? '<button type="button" data-wx class="h-9 rounded-lg px-3 font-medium text-mute hover:bg-hov">Cancel</button>' : ''}${back}${next}`;
    }
    function paint() {
      el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Connect lead form" class="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl">
        <div class="flex items-center justify-between border-b border-line px-4 py-3"><h2 class="text-base font-semibold">Connect Meta lead form</h2><button type="button" data-wx aria-label="Close" class="grid h-8 w-8 place-items-center rounded-lg text-mute hover:bg-hov">${ic('x')}</button></div>
        <div class="flex min-h-0 flex-1 flex-col sm:flex-row"><ol class="shrink-0 border-b border-line bg-soft px-4 py-3 sm:w-48 sm:border-b-0 sm:border-r">${stepper()}</ol>
        <div class="min-h-[260px] min-w-0 flex-1 overflow-y-auto p-4">${body()}</div></div>
        <div class="flex justify-end gap-2 border-t border-line px-4 py-3">${foot()}</div></div>`;
      A.icons(); bind();
    }
    function bind() {
      const c = $('#w-client'); if (c) c.onchange = () => { w.client = c.value; w.form = null; w.formsLoaded = false; w.campaign = ''; paint(); };
      const s = $('#w-search'); if (s) s.oninput = () => { w.search = s.value; $('#w-list').innerHTML = listHtml(); bindList(); };
      const sy = $('#w-sync'); if (sy) sy.onchange = () => { w.sync = sy.checked; };
      const ca = $('#w-camp'); if (ca) ca.onchange = () => { w.campaign = ca.value === 'None' ? '' : ca.value; };
      const ow = $('#w-owner'); if (ow) ow.onchange = () => { w.owner = ow.value; };
      const ra = $('#w-rating'); if (ra) ra.onchange = () => { w.rating = ra.value; };
      bindList();
    }
    function bindList() { el.querySelectorAll('input[name="frm"]').forEach((r) => { r.onchange = () => { w.form = w.forms.find((x) => x.id === r.value); const n = el.querySelector('[data-w="next"]'); if (n) n.disabled = false; }; }); }
    async function loadForms() {
      try { w.forms = await M.forms(w.conn.id); } catch (err) { console.error(err); A.toast('Could not load forms: ' + err.message); w.forms = []; }
      w.formsLoaded = true; if (w.step === 2) paint();
    }
    const fresh = async () => { await loadMeta(); setConn(); };
    el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-w]'); if (!b || w.busy) return;
      const a = b.dataset.w;
      if (a === 'login') {
        w.busy = true; paint();
        try { await M.startConnect(w.client); await fresh(); } catch (err) { console.error(err); A.toast('Could not connect: ' + err.message); }
        w.busy = false; paint();
      } else if (a === 'next') { w.step++; paint(); if (w.step === 2 && !w.formsLoaded) loadForms(); }
      else if (a === 'back') { w.step--; paint(); }
      else if (a === 'connect') {
        w.busy = true; paint();
        try { w.link = await M.linkForm({ connectionId: w.conn.id, formId: w.form.id, formName: w.form.name, campaign: w.campaign, owner: w.owner, rating: w.rating, syncExisting: w.sync }); await loadMeta(); w.baseline = w.link.leads || 0; w.step = 5; }
        catch (err) { console.error(err); A.toast('Could not connect: ' + err.message); }
        w.busy = false; paint();
      } else if (a === 'test') {
        w.busy = true; paint();
        try {
          if (M.MODE === 'mock') await M.sendTest(w.link.id);
          const st = await M.status(w.link.id);
          w.tested = st.leads > w.baseline || M.MODE === 'mock';
          if (!w.tested) A.toast('No new lead yet. Create the test lead in Meta and try again.');
        } catch (err) { console.error(err); A.toast(err.message); }
        w.busy = false; await loadMeta(); paint();
      } else if (a === 'done') { closeW(); A.toast(w.tested ? 'Lead form connected and tested' : 'Lead form connected'); }
    });
    paint();
  }

  async function formAction(act, l) {
    try {
      if (act === 'ftest') { await M.sendTest(l.id); A.toast('Test lead sent. Open the Leads page to see it.'); }
      else if (act === 'ftoggle') { await M.setActive(l.id, !l.active); A.toast(l.active ? 'Form paused' : 'Form resumed'); }
    } catch (err) { console.error(err); A.toast(err.message); }
    loadMeta();
  }
  function removeForm(l) {
    modal('Remove lead form', `<p>Stop sending leads from <b>${esc(l.formName)}</b> to the CRM? Leads already received stay in the Leads page.</p>`, 'Remove', async () => {
      try { await M.removeLink(l.id); A.toast('Form removed'); } catch (err) { console.error(err); A.toast(err.message); }
      loadMeta();
    }, 1);
  }

  function draw() {
    head(); $('#view').innerHTML = tab === 'acc' ? viewAcc() : tab === 'forms' ? viewForms() : tab === 'svc' ? viewSvc() : viewLog(); A.icons();
    const s = $('#q'); if (s) { s.oninput = () => { q = s.value; const p = s.selectionStart; draw(); const n = $('#q'); n.focus(); n.setSelectionRange(p, p); }; }
    const f = $('#fs'); if (f) f.onchange = () => { fs = f.value; draw(); };
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab],[data-cat],[data-a],[data-act]'); if (!t) return;
    const d = t.dataset, acc = ACC.find((x) => x.id == d.id), fl = META.links.find((x) => x.id == d.id);
    if (d.tab) { tab = d.tab; draw(); }
    else if (d.cat) { fc = d.cat; draw(); }
    else if (d.a === 'conn') connect(acc);
    else if (d.a === 'disc') disconnect(acc);
    else if (d.a === 'sync') syncNow(acc, t);
    else if (d.a === 'cfg') configure(SVC.find((x) => x.key === d.k));
    else if (d.a === 'fadd' || d.act === 'addform') wizard();
    else if (d.a === 'ftest' || d.a === 'ftoggle') { if (fl) formAction(d.a, fl); }
    else if (d.a === 'fdel') { if (fl) removeForm(fl); }
    else if (d.act === 'connect') connect();
    else if (d.act === 'fix') { tab = 'acc'; fs = ''; q = ''; const b = ACC.find((x) => ['Expired', 'Expiring'].includes(st(x))); draw(); if (b) connect(b); }
    else if (d.act === 'syncall') { const on = ACC.filter((x) => x.on); on.forEach((x) => (x.sync = 'Just now')); log('All', `Manual sync started for ${on.length} accounts`); A.toast(`Syncing ${on.length} accounts…`); draw(); }
  });
  draw();
  loadMeta();
})();