/* Lead import (Meta Lead Ads CSV / any CSV or TSV / Excel). Loads after js/leads.js.
   Reads UTF-16 (Meta) and UTF-8 files, tab / comma / semicolon separated.
   The file is parsed in the browser; the cleaned leads are then saved by the backend (POST /api/leads/import)
   through A.leadsApi.addMany() in leads.js. Duplicate check uses the leads already loaded from the backend. */
(function () {
  const A = window.AdDesk, K = window.KunashApi;
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------- decoding + parsing ---------- */
  function decode(buf) {
    const u = new Uint8Array(buf);
    if (u[0] === 0xff && u[1] === 0xfe) return new TextDecoder('utf-16le').decode(u).replace(/^\ufeff/, '');
    if (u[0] === 0xfe && u[1] === 0xff) return new TextDecoder('utf-16be').decode(u).replace(/^\ufeff/, '');
    return new TextDecoder('utf-8').decode(u).replace(/^\ufeff/, '');
  }
  function parseTable(text) {
    const first = text.split(/\r?\n/)[0];
    const sep = [['\t', first.split('\t').length], [',', first.split(',').length], [';', first.split(';').length]].sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === sep) { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some((x) => x.trim())) rows.push(row); row = []; }
      else cur += c;
    }
    if (cur || row.length) { row.push(cur); if (row.some((x) => x.trim())) rows.push(row); }
    const head = rows.shift().map(normKey);
    return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
  }
  /* "Full Name", "full_name", "FULL NAME" all become full_name */
  function normKey(h) { return String(h).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); }
  /* Excel (.xlsx / .xls) -> same row objects as CSV. Needs the SheetJS script in leads.html */
  function parseExcel(buf) {
    if (!window.XLSX) throw new Error('Excel reader not loaded');
    const wb = XLSX.read(buf, { type: 'array' }), ws = wb.Sheets[wb.SheetNames[0]];
    return XLSX.utils.sheet_to_json(ws, { defval: '', raw: false }).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [normKey(k), String(v).trim()])))
      .filter((r) => Object.values(r).some(Boolean));
  }

  /* ---------- cleaning ---------- */
  const SKIP = /^(client|client_name|company|project|builder|id|created_time|created|date|lead_date|ad_id|ad_name|adset_id|adset_name|campaign_id|campaign_name|campaign|form_id|form_name|is_organic|platform|source|full_name|name|lead_name|customer_name|phone_number|phone|mobile|mobile_number|contact|contact_number|whatsapp_number|email|email_id|city|location|lead_status|status)$/i;
  const human = (v) => v.replace(/[_*?]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^./, (c) => c.toUpperCase());
  const phoneDigits = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length > 10 ? d.slice(-10) : d; };
  const fmtPhone = (p) => { const d = phoneDigits(p); return d.length === 10 ? '+91 ' + d.slice(0, 5) + ' ' + d.slice(5) : String(p || '').replace(/^p:/, ''); };
  const niceName = (n) => (n === n.toLowerCase() || n === n.toUpperCase()) && /\s/.test(n) ? n.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : n;
  const BUDGET = [[/below/i, 8000000], [/85.*95/i, 9000000], [/95.*1\.?0?5|1\.05/i, 10000000]];
  const budgetValue = (t) => { for (const [re, v] of BUDGET) if (re.test(t)) return v; return 0; };
  const PUNE = /pune|pimpri|chinchwad|punawale|rahatani|wakad|hinjewadi|baner|kalewadi|pcmc|thergaon|ravet|aundh|nigdi|akurdi|bhosari/i;

  /* Hot = wants to visit now and shared a budget. Warm = interested but vague or later. Cold = far away or only "next month". */
  function rate(visit, budget, city) {
    const asap = /as soon|7 days|asap|immediately/i.test(visit), soon = /15 days/i.test(visit), noBudget = /pricing/i.test(budget) || !budget;
    if (city && !PUNE.test(city)) return 'Cold';
    if (asap && !noBudget) return 'Hot';
    if (asap || soon) return 'Warm';
    return /upcoming|month/i.test(visit) ? 'Cold' : 'Warm';
  }

  function toLead(r, file) {
    const get = (...ks) => { for (const k of ks) if (r[k]) return String(r[k]).replace(/[<>"`]/g, ''); return ''; };
    const name = niceName(get('full_name', 'name', 'lead_name', 'customer_name') || 'Unknown');
    const phoneRaw = get('phone_number', 'phone', 'mobile', 'mobile_number', 'contact', 'contact_number', 'whatsapp_number');
    const dateRaw = get('created_time', 'created', 'date', 'lead_date');
    const dm = dateRaw.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/), d = dm ? new Date(+dm[3], +dm[2] - 1, +dm[1]) : new Date(dateRaw), iso = /^\d{4}-\d{2}-\d{2}/.test(dateRaw) ? dateRaw.slice(0, 10) : isNaN(d) ? A.leadsApi.TODAY : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const extra = Object.keys(r).filter((k) => !SKIP.test(k) && r[k] && !/^[a-z]{1,3}:\d+$/.test(r[k]));
    const ans = extra.map((k) => [k, human(String(r[k]).replace(/[<>"`]/g, ''))]);
    const answers = ans.map(([k, v]) => [human(k), v]);
    const find = (re) => (ans.find(([k]) => re.test(k)) || ['', ''])[1];
    const budget = find(/budget/i), visit = find(/visit|when/i), city = get('city', 'location');
    const notes = '';
    const camp = get('campaign_name', 'campaign');
    const guess = camp.replace(/\b\d{1,2}\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/gi, '').replace(/\bcampaign\b/gi, '').replace(/\s+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase());
    return {
      answers,
      client: get('client', 'client_name', 'company', 'project', 'builder') || guess || 'Imported leads',
      name, phone: fmtPhone(phoneRaw), email: get('email', 'email_id'), city,
      campaign: get('campaign_name', 'campaign'), created: iso,
      source: /google/i.test(get('platform', 'source')) ? 'Google Ads' : /website/i.test(get('source')) ? 'Website' : /manual/i.test(get('source')) ? 'Manual' : 'Meta Lead Ad', platform: get('platform'),
      rating: rate(visit, budget, city), value: budgetValue(budget), notes, file, key: phoneDigits(phoneRaw) || get('email', 'email_id'),
    };
  }

  /* ---------- modal ---------- */
  let rows = [], fileName = '';
  const close = () => { const m = $('#li'); if (m) m.remove(); document.body.classList.remove('overflow-hidden'); };
  const stat = () => {
    const have = new Set(A.leadsApi.all().map((l) => String(l.phone).replace(/\D/g, '').slice(-10)));
    const seen = new Set(); let dup = 0, bad = 0;
    const fresh = rows.filter((l) => { if (!l.key) { bad++; return false; } if (have.has(l.key) || seen.has(l.key)) { dup++; return false; } seen.add(l.key); return true; });
    return { fresh, dup, bad };
  };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function paint() {
    const { fresh, dup, bad } = stat(), c = (r) => fresh.filter((l) => l.rating === r).length;
    $('#li-sum').innerHTML = `<div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
      ${[['In file', rows.length], ['New to import', fresh.length], ['Duplicates skipped', dup + bad], ['Hot / Warm / Cold', c('Hot') + ' / ' + c('Warm') + ' / ' + c('Cold')]]
        .map(([k, v]) => `<div class="rounded-lg border border-line p-2"><div class="text-[11px] text-mute">${k}</div><b class="text-base">${v}</b></div>`).join('')}</div>
      <div class="max-h-64 overflow-auto rounded-lg border border-line"><table class="w-full min-w-[560px] text-xs"><thead class="sticky top-0 bg-card text-left text-mute"><tr><th class="p-2">#</th><th>Name</th><th>Phone</th><th>City</th><th>Details</th><th>Interest</th></tr></thead><tbody>
      ${fresh.map((l, i) => `<tr class="border-t border-line align-top"><td class="p-2 text-mute">${i + 1}</td><td class="pr-2 font-medium">${esc(l.name)}</td><td class="whitespace-nowrap pr-2">${esc(l.phone)}</td><td class="pr-2">${esc(l.city)}</td><td class="pr-2 text-mute">${esc((l.answers || []).map((a) => a[1]).join(' · '))}</td><td>${l.rating}</td></tr>`).join('')}</tbody></table></div>
      ${dup + bad ? `<p class="text-xs text-mute">Skipped: ${dup} already in CRM / repeated in file${bad ? `, ${bad} without phone or email` : ''}.</p>` : ''}`;
    $('#li-go').disabled = !fresh.length; $('#li-go').textContent = fresh.length ? `Import ${fresh.length} leads` : 'Nothing to import';
  }
  function open() {
    rows = []; fileName = ''; close();
    const m = document.createElement('div');
    m.id = 'li'; m.className = 'fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3';
    m.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Import leads" class="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl">
      <div class="flex items-center justify-between border-b border-line p-4"><h2 class="text-base font-semibold">Import leads (Meta / CSV)</h2><button data-x class="ibtn" aria-label="Close">✕</button></div>
      <div class="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <label id="li-drop" class="block rounded-xl border-2 border-dashed border-line p-5 text-center text-xs text-mute">
          <input id="li-file" type="file" accept=".csv,.tsv,.txt,.xlsx,.xls" class="hidden"><b class="block text-sm text-ink" id="li-fn">Choose your leads file</b>Excel (.xlsx) or CSV. Click here or drop the file</label>
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <input id="li-url" type="url" placeholder="Or paste Google Sheet link (Meta auto-delivery sheet)" class="h-8 min-w-0 flex-1 rounded-lg border border-line bg-card px-2 text-xs text-ink outline-none">
          <button id="li-fetch" class="btn-o">Load sheet</button><button id="li-sample" class="btn-o">Sample file</button>
        </div>
        <div id="li-sum" class="space-y-3"></div>
      </div>
      <div class="flex justify-end gap-2 border-t border-line p-3"><button data-x class="btn-o">Cancel</button><button id="li-go" class="btn-p disabled:opacity-40" disabled>Import</button></div></div>`;
    document.body.append(m); document.body.classList.add('overflow-hidden');
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-x]')) close(); });
    const show = (data, name) => { rows = data.map((r) => toLead(r, name)); fileName = name; $('#li-fn').textContent = name; paint(); if (!rows.length) A.toast('No leads found in this file'); };
    const readFile = async (f) => {
      if (!f) return;
      try { const buf = await f.arrayBuffer(); show(/\.xlsx?$/i.test(f.name) ? parseExcel(buf) : parseTable(decode(buf)), f.name); }
      catch (err) { console.error(err); A.toast('Could not read this file'); }
    };
    $('#li-file').onchange = (e) => readFile(e.target.files[0]);
    const dz = $('#li-drop');
    ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('bg-soft'); }));
    ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('bg-soft'); }));
    dz.addEventListener('drop', (e) => readFile(e.dataTransfer.files[0]));

    /* Google Sheet: the sheet must be published (File > Share > Publish to web > CSV) or shared as "anyone with link".
       Only the last-used link is remembered in this browser, for convenience. */
    try { $('#li-url').value = localStorage.getItem('adesk_sheet_url') || ''; } catch (e) { /* ignore */ }
    $('#li-fetch').onclick = async () => {
      let u = $('#li-url').value.trim(); if (!u) return;
      const m = u.match(/spreadsheets\/d\/([\w-]+)/), g = u.match(/gid=(\d+)/);
      if (m && !/\/d\/e\//.test(u) && !/output=csv|format=csv/.test(u)) u = `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv${g ? '&gid=' + g[1] : ''}`;
      $('#li-fetch').textContent = 'Loading…';
      try {
        const res = await fetch(u); if (!res.ok) throw new Error(res.status);
        show(parseTable(await res.text()), 'Google Sheet');
        try { localStorage.setItem('adesk_sheet_url', $('#li-url').value.trim()); } catch (e) { /* ignore */ }
      } catch (err) { console.error(err); A.toast('Could not load the sheet. In Google Sheets use File > Share > Publish to web > CSV and paste that link.'); }
      $('#li-fetch').textContent = 'Load sheet';
    };
    /* Template for the person to fill in: a download, not CRM data */
    $('#li-sample').onclick = () => {
      const csv = 'full_name,phone_number,email,city,campaign_name,created_time,which_type_of_home_are_you_looking_for?,what_is_your_approximate_budget?,when_would_you_prefer_to_visit_the_site?\n';
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'leads-template.csv'; document.body.append(a); a.click(); a.remove();
    };
    $('#li-go').onclick = async () => {
      const { fresh } = stat(); if (!fresh.length) return;
      const btn = $('#li-go'); btn.disabled = true; btn.textContent = 'Importing…';
      fresh.forEach((l) => { l.followup = l.rating === 'Cold' ? '' : A.leadsApi.TODAY; l.file = fileName; });
      try { const n = await A.leadsApi.addMany(fresh); close(); A.toast(n + ' leads imported'); }
      catch (err) { btn.disabled = false; paint(); if (K) K.showError(err); else A.toast(err.message); }
    };
  }

  /* ---------- "Import" tile, placed just before the Export CSV tile ---------- */
  const bar = $('[data-act="export"]');
  if (bar) {
    const b = document.createElement('button'); b.className = 'qa-item'; b.type = 'button';
    b.innerHTML = '<span class="qa-ico"><i data-lucide="upload" class="h-4 w-4"></i></span><span class="min-w-0"><b>Import CSV / Excel</b><small>Upload leads from Meta, Google Sheets or any spreadsheet</small></span>';
    b.onclick = open;
    bar.before(b); A.icons();
  }
  A.leadImport = { parseTable, parseExcel, decode, toLead };
})();