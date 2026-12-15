/* Media library page. Every number, folder, file and picture comes from the backend (Spring Boot, port 8099).
   Nothing here is sample data. Endpoints used:
     GET    /api/clients
     GET    /api/clients/{id}/media            (q, folderId, type, sort, page, size)
     GET    /api/clients/{id}/media/stats
     POST   /api/clients/{id}/media            (multipart: files, folderId, tags)
     PATCH  /api/clients/{id}/media/move       { ids, folderId }
     PATCH  /api/media/{id}                    { name, folderId, tags }
     DELETE /api/media/{id}
     GET    /api/media/{id}/download | /thumbnail   (need the token, so they are fetched as blobs)
     GET    /api/clients/{id}/media-folders
     POST   /api/clients/{id}/media-folders    { name }
*/
(function () {
  'use strict';
  const A = (window.AdDesk = window.AdDesk || {});
  const $ = (s) => document.querySelector(s);

  /* ============================== CONFIG (change here only) ============================== */
  const ORIGIN = 'http://localhost:8099';
  const API = ORIGIN + '/api';
  /* Path of your login page, for example '/pages/login.html'. Leave empty to only show a message (no redirect). */
  const LOGIN_URL = '';
  /* Where your login page saved the tokens. These names are tried first; if none match, the page looks for a token by itself. */
  const TOKEN_KEYS = ['accessToken', 'access_token', 'token', 'adesk_token', 'adesk.token', 'adesk_access_token'];
  const REFRESH_KEYS = ['refreshToken', 'refresh_token', 'adesk_refresh_token', 'adesk.refreshToken'];
  const CLIENT_KEY = 'adesk.media.clientId';
  const PAGE = 12;
  /* ======================================================================================= */

  /* ------------------------------------------------------------------ small helpers */
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const icons = () => { if (typeof A.icons === 'function') A.icons(); else if (window.lucide) window.lucide.createIcons(); };
  const toast = (m) => { if (typeof A.toast === 'function') A.toast(m); else console.log(m); };
  const fmtSize = (b) => { b = Number(b) || 0; return b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(b ? 1 : 0, Math.round(b / 1024)) + ' KB'; };
  const fmtDate = (iso) => { const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'; };
  const ext = (n) => (String(n).includes('.') ? String(n).split('.').pop().toUpperCase() : 'FILE');
  const TYPE_ICON = { IMAGE: 'image', VIDEO: 'circle-play', DOCUMENT: 'file-text' };
  const TYPE_HUE = { IMAGE: 25, VIDEO: 265, DOCUMENT: 200 };
  const TABS = [['All', 'All types', 'totalFiles'], ['Image', 'Images', 'images'], ['Video', 'Videos', 'videos'], ['Document', 'Documents', 'documents']];

  /* ------------------------------------------------------------------ API layer (token, refresh, errors) */
  class ApiError extends Error { constructor(message, status) { super(message); this.status = status; } }

  const stores = () => { const out = []; for (const n of ['localStorage', 'sessionStorage']) { try { out.push(window[n]); } catch (e) { /* blocked */ } } return out; };
  const unquote = (v) => { if (v && v[0] === '"') { try { return JSON.parse(v); } catch (e) { return v; } } return v; };
  const JWT = /^eyJ[\w-]+\.[\w-]+\.[\w-]*$/;
  const FIELDS = { access: ['accessToken', 'access_token', 'token'], refresh: ['refreshToken', 'refresh_token'] };

  /* Finds a token: configured key names first, then any stored JWT, then a JSON object that holds accessToken/refreshToken. */
  function pick(kind) {
    const keys = kind === 'access' ? TOKEN_KEYS : REFRESH_KEYS;
    for (const s of stores()) for (const k of keys) { try { const v = s.getItem(k); if (v) return { s, k, v, field: null }; } catch (e) { /* ignore */ } }
    for (const s of stores()) {
      let n = 0; try { n = s.length; } catch (e) { continue; }
      for (let i = 0; i < n; i++) {
        let k, v; try { k = s.key(i); v = s.getItem(k); } catch (e) { continue; }
        if (!v) continue;
        if (JWT.test(unquote(v) || '')) { if ((kind === 'refresh') === /refresh/i.test(k)) return { s, k, v, field: null }; continue; }
        if (v[0] === '{') {
          try { const o = JSON.parse(v); for (const f of FIELDS[kind]) if (typeof o[f] === 'string' && o[f]) return { s, k, v, field: f }; } catch (e) { /* not json */ }
        }
      }
    }
    return null;
  }
  const valueOf = (f) => { if (!f) return ''; if (f.field) { try { return JSON.parse(f.v)[f.field] || ''; } catch (e) { return ''; } } return unquote(f.v); };
  function saveToken(kind, value) {
    const f = pick(kind); if (!f) return;
    try {
      if (f.field) { const o = JSON.parse(f.v); o[f.field] = value; f.s.setItem(f.k, JSON.stringify(o)); }
      else f.s.setItem(f.k, f.v[0] === '"' ? JSON.stringify(value) : value);
    } catch (e) { /* ignore */ }
  }
  function getToken() {
    if (typeof A.getToken === 'function') { const t = A.getToken(); if (t) return t; }
    const t = valueOf(pick('access'));
    if (!t) console.warn('[media] No access token found in localStorage/sessionStorage. Log in first.');
    return t;
  }

  let refreshing = null;
  function refreshToken() {
    if (refreshing) return refreshing;
    const rt = valueOf(pick('refresh'));
    if (!rt) return Promise.resolve(false);
    refreshing = (async () => {
      try {
        const res = await fetch(API + '/auth/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: rt }) });
        const body = await res.json().catch(() => null);
        if (!res.ok || !body || body.status !== 'SUCCESS' || !body.data) return false;
        saveToken('access', body.data.accessToken);
        saveToken('refresh', body.data.refreshToken);
        return true;
      } catch (e) { return false; } finally { refreshing = null; }
    })();
    return refreshing;
  }

  let leaving = false;
  function goLogin() {
    const url = A.loginUrl || LOGIN_URL;
    if (leaving) return;
    if (!url) { toast('Your session has expired. Please log in again'); return; }
    leaving = true;
    toast('Your session has expired. Please log in again');
    setTimeout(() => { window.location.href = url; }, 1200);
  }

  const fullUrl = (p) => (/^https?:/i.test(p) ? p : p.startsWith('/api/') ? ORIGIN + p : API + p);

  async function raw(path, opts = {}, retry = true) {
    const headers = Object.assign({ Accept: 'application/json' }, opts.headers || {});
    const token = getToken();
    if (token) headers.Authorization = 'Bearer ' + token;
    let res;
    try { res = await fetch(fullUrl(path), Object.assign({}, opts, { headers })); }
    catch (e) { throw new ApiError('Cannot reach the server. Check that the backend is running on ' + ORIGIN, 0); }
    if (res.status === 401) {
      if (retry && (await refreshToken())) return raw(path, opts, false);
      goLogin();
      throw new ApiError('Your session has expired. Please log in again', 401);
    }
    return res;
  }
  async function failMessage(res) {
    try { const b = await res.json(); if (b && b.message) return b.message; } catch (e) { /* not json */ }
    return res.status === 403 ? 'You do not have permission to do this' : 'Request failed (' + res.status + ')';
  }
  async function json(path, opts) {
    const res = await raw(path, opts);
    let body = null;
    try { body = await res.json(); } catch (e) { /* empty body */ }
    if (!res.ok || (body && body.status === 'ERROR')) throw new ApiError((body && body.message) || (await failMessage(res)), res.status);
    return body ? body.data : null;
  }
  const send = (method, path, data) => json(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });

  /* Files need the Authorization header, so pictures and downloads are fetched as blobs. */
  const blobs = new Map();
  function blobUrl(path) {
    if (blobs.has(path)) return blobs.get(path);
    const p = (async () => {
      const res = await raw(path, { headers: { Accept: '*/*' } });
      if (!res.ok) throw new ApiError(await failMessage(res), res.status);
      return URL.createObjectURL(await res.blob());
    })();
    blobs.set(path, p);
    p.catch(() => blobs.delete(path));
    return p;
  }
  function clearBlobs() { blobs.forEach((p) => p.then((u) => URL.revokeObjectURL(u)).catch(() => {})); blobs.clear(); }

  const queue = []; let active = 0;
  function pump() {
    while (active < 4 && queue.length) {
      const job = queue.shift(); active++;
      job().catch(() => {}).finally(() => { active--; pump(); });
    }
  }
  function hydrate(root) {
    root.querySelectorAll('img[data-src]').forEach((img) => {
      const path = img.dataset.src; img.removeAttribute('data-src');
      queue.push(async () => {
        try { const u = await blobUrl(path); if (img.isConnected) { img.src = u; img.classList.remove('opacity-0'); } }
        catch (e) { img.remove(); }
      });
    });
    pump();
  }

  /* ------------------------------------------------------------------ state */
  const st = { clientId: null, folderId: '', tab: 'All', q: '', so: 'new', page: 1, view: 'grid', narrow: false };
  const D = { clients: [], clientsLoaded: false, folders: [], stats: null, rows: [], total: 0, pages: 1, loading: true, error: '' };
  const sel = new Set();
  let seqFiles = 0, seqSide = 0;
  A.folders = [];

  const folderIdByName = (name) => { const f = D.folders.find((x) => x.name === name); return f ? f.id : null; };
  const find = (id) => D.rows.find((m) => m.id === +id);
  const filtersOn = () => !!(st.q.trim() || st.folderId || st.tab !== 'All');

  function busy(msg) { const b = $('#busy'); b.textContent = msg || ''; b.classList.toggle('hidden', !msg); }

  async function loadClients() {
    try {
      const data = await json('/clients?size=100');
      D.clients = (data && data.content) || [];
    } catch (e) { D.error = e.message; D.clients = []; }
    D.clientsLoaded = true;
    let saved = null; try { saved = localStorage.getItem(CLIENT_KEY); } catch (e) { /* ignore */ }
    const pick = D.clients.find((c) => String(c.id) === String(saved)) || D.clients[0];
    st.clientId = pick ? pick.id : null;
    drawClients();
  }

  async function loadSide() {
    if (!st.clientId) { D.folders = []; D.stats = null; A.folders = []; return; }
    const my = ++seqSide, id = st.clientId;
    try {
      const [folders, stats] = await Promise.all([json(`/clients/${id}/media-folders`), json(`/clients/${id}/media/stats`)]);
      if (my !== seqSide) return;
      D.folders = folders || []; D.stats = stats; A.folders = D.folders.map((f) => f.name);
    } catch (e) { if (my === seqSide) toast(e.message); }
    if (my === seqSide) render();
  }

  async function loadFiles() {
    if (!st.clientId) { D.rows = []; D.total = 0; D.pages = 1; D.loading = false; render(); return; }
    const my = ++seqFiles;
    D.loading = true; D.error = ''; render();
    try {
      const qs = new URLSearchParams({ sort: st.so, page: String(st.page - 1), size: String(PAGE) });
      if (st.q.trim()) qs.set('q', st.q.trim());
      if (st.folderId) qs.set('folderId', st.folderId);
      if (st.tab !== 'All') qs.set('type', st.tab.toUpperCase());
      const data = await json(`/clients/${st.clientId}/media?${qs}`);
      if (my !== seqFiles) return;
      D.rows = data.content || []; D.total = data.totalElements || 0; D.pages = Math.max(1, data.totalPages || 1);
      if (st.page > D.pages) { st.page = D.pages; return loadFiles(); }
    } catch (e) {
      if (my !== seqFiles) return;
      D.rows = []; D.total = 0; D.pages = 1; D.error = e.message;
    }
    if (my === seqFiles) { D.loading = false; render(); }
  }

  const reloadAll = () => Promise.all([loadSide(), loadFiles()]);

  /* ------------------------------------------------------------------ drawing */
  function drawClients() {
    const el = $('#fcl');
    el.innerHTML = D.clients.length
      ? D.clients.map((c) => `<option value="${c.id}" ${c.id === st.clientId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')
      : '<option value="">No clients</option>';
    el.disabled = !D.clients.length;
  }

  function imgSrc(m, big) {
    if (m.mediaType !== 'IMAGE') return null;
    if (!big && m.thumbnailUrl) return m.thumbnailUrl;
    return m.downloadUrl ? m.downloadUrl + (m.downloadUrl.includes('?') ? '&' : '?') + 'inline=true' : null;
  }
  /* Picture of a file. Images load through the API; videos and documents get a clean icon tile. */
  function thumb(m, o = {}) {
    const cls = o.cls || 'w-full aspect-[4/3]', hue = TYPE_HUE[m.mediaType] == null ? 200 : TYPE_HUE[m.mediaType];
    const src = imgSrc(m, o.big);
    const icon = `<span class="absolute inset-0 grid place-items-center text-mute">${ic(TYPE_ICON[m.mediaType] || 'file', o.mini ? 'h-4 w-4' : 'h-8 w-8')}</span>`;
    const img = src ? `<img data-src="${esc(src)}" alt="${esc(m.name)}" class="absolute inset-0 h-full w-full ${o.big ? 'object-contain' : 'object-cover'} opacity-0 transition-opacity duration-200">` : '';
    const play = o.big && m.mediaType === 'VIDEO' ? `<button data-act="play" data-id="${m.id}" aria-label="Play video" class="absolute inset-0 z-10 grid place-items-center"><span class="grid h-14 w-14 place-items-center rounded-full bg-card text-ink shadow-lg">${ic('play', 'h-6 w-6')}</span></button>` : '';
    const tag = o.mini ? '' : `<span class="absolute bottom-2 left-2 z-[1] rounded-md bg-card px-1.5 text-[11px] font-medium text-mute shadow-sm">${esc(ext(m.name))}</span>`;
    return `<div class="relative overflow-hidden ${cls}" data-thumb style="background:linear-gradient(135deg,hsl(${hue} 85% 55% / .28),hsl(${hue} 85% 55% / .08))">${icon}${img}${play}${tag}</div>`;
  }
  const tagChips = (m, n = 2) => (m.tags || []).slice(0, n).map((t) => `<span class="max-w-[90px] truncate rounded bg-bg px-1.5 text-[11px] text-mute">${esc(t)}</span>`).join('');
  const ib = (act, id, icon, label) => `<button class="ibtn" data-act="${act}" data-id="${id}" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const cb = (m) => `<input type="checkbox" data-sel="${m.id}" ${sel.has(m.id) ? 'checked' : ''} aria-label="Select ${esc(m.name)}" class="h-3.5 w-3.5 accent-[var(--or)]">`;

  function summary() {
    const s = D.stats, v = (x) => (s ? x : '-');
    const K = [['folder-open', 'Total files', v(s && s.totalFiles)], ['hard-drive', 'Storage used', v(s && fmtSize(s.storageUsedBytes) + ' / ' + fmtSize(s.storageLimitBytes))],
      ['image', 'Images', v(s && s.images)], ['circle-play', 'Videos', v(s && s.videos)], ['file-text', 'Documents', v(s && s.documents)]];
    $('#kpis').style.gridTemplateColumns = `repeat(${K.length},minmax(0,1fr))`;
    $('#kpis').innerHTML = K.map(([i, l, val]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${esc(val)}</div></div></div></div>`).join('');
    $('#ffo').innerHTML = [['', 'All folders', s ? s.totalFiles : 0], ...D.folders.map((f) => [String(f.id), f.name, f.fileCount])]
      .map(([val, l, n]) => `<option value="${esc(val)}" ${String(st.folderId) === val ? 'selected' : ''}>${esc(l)} (${n})</option>`).join('');
    $('#fty').innerHTML = TABS.map(([val, l, key]) => `<option value="${val}" ${st.tab === val ? 'selected' : ''}>${l}${s ? ' (' + s[key] + ')' : ''}</option>`).join('');
    $('#fclr').classList.toggle('hidden', !filtersOn());
    $('#selbar').innerHTML = sel.size ? `<div class="flex flex-wrap items-center gap-2 border-b border-line bg-soft px-3 py-2"><b class="text-xs text-brand">${sel.size} selected</b><div class="ml-auto flex flex-wrap gap-2"><button class="btn-o bg-card" data-act="bmove">${ic('folder-input', 'h-3.5 w-3.5')}Move</button><button class="btn-d bg-card" data-act="bdelete">${ic('trash-2', 'h-3.5 w-3.5')}Delete</button><button class="btn-o bg-card" data-act="bclear">Clear</button></div></div>` : '';
  }

  const msgBox = (icon, title, text, buttons) => `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic(icon)}</div><b>${title}</b><span class="max-w-md text-xs text-mute">${text}</span><div class="flex gap-2">${buttons || ''}</div></div>`;

  function render() {
    summary();
    const rows = D.rows, grid = st.narrow || st.view === 'grid';
    $('#vt').classList.toggle('hidden', st.narrow);
    document.querySelectorAll('#vt button').forEach((b) => { const on = b.dataset.v === (grid ? 'grid' : 'list'); b.classList.toggle('bg-card', on); b.classList.toggle('shadow-sm', on); b.classList.toggle('text-mute', !on); });
    const list = $('#list');
    list.setAttribute('aria-busy', D.loading ? 'true' : 'false');

    if (D.clientsLoaded && !D.clients.length) {
      list.innerHTML = msgBox('users', D.error ? 'Could not load clients' : 'No clients yet', esc(D.error || 'Media files belong to a client. Create or get access to a client first.'), D.error ? '<button class="btn-o" data-act="retry">Try again</button>' : '');
    } else if (D.loading && !rows.length) {
      list.innerHTML = msgBox('loader', 'Loading media', 'Getting the files from the server.');
    } else if (D.error) {
      list.innerHTML = msgBox('triangle-alert', 'Could not load media', esc(D.error), '<button class="btn-o" data-act="retry">Try again</button>');
    } else if (!rows.length) {
      list.innerHTML = msgBox(filtersOn() ? 'search-x' : 'folder-open', filtersOn() ? 'No files found' : 'No media yet',
        filtersOn() ? 'Change the filters or upload new media.' : 'Upload logos, photos, videos or documents for this client.',
        (filtersOn() ? '<button class="btn-o" data-act="clear">Clear filters</button>' : '') + '<button class="btn-p" data-act="upload">Upload media</button>');
    } else if (grid) {
      list.innerHTML = `<div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,190px),1fr))] gap-3 p-3 ${D.loading ? 'opacity-60' : ''}">${rows.map((m) => `
        <div class="relative min-w-0 overflow-hidden rounded-xl border ${sel.has(m.id) ? 'border-brand' : 'border-line'}">
          <label class="absolute right-2 top-2 z-10 grid h-6 w-6 place-items-center rounded-md bg-card">${cb(m)}</label>
          <button data-act="view" data-id="${m.id}" class="block w-full text-left">${thumb(m)}
            <div class="p-2.5"><b class="block truncate text-[13px]" title="${esc(m.name)}">${esc(m.name)}</b><span class="block truncate text-xs text-mute">${esc(m.folderName || 'No folder')} · ${fmtSize(m.sizeBytes)}</span><div class="mt-1.5 flex min-h-[18px] gap-1 overflow-hidden">${tagChips(m)}</div></div></button>
        </div>`).join('')}</div>`;
    } else {
      const all = rows.every((m) => sel.has(m.id));
      list.innerHTML = `<div class="overflow-x-auto ${D.loading ? 'opacity-60' : ''}"><table class="w-full min-w-[720px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="w-9 py-2 pl-3"><input type="checkbox" data-selall ${all ? 'checked' : ''} aria-label="Select all on this page" class="h-3.5 w-3.5 accent-[var(--or)]"></th><th class="px-2 font-medium">File</th><th class="px-2 font-medium">Folder</th><th class="px-2 font-medium">Type</th><th class="px-2 font-medium">Size</th><th class="px-2 font-medium">Uploaded</th><th class="py-2 pl-2 pr-3 text-right font-medium">Actions</th></tr></thead><tbody>${rows.map((m) => `
        <tr class="border-t border-line hover:bg-hov/50"><td class="py-2 pl-3">${cb(m)}</td>
          <td class="max-w-[260px] px-2"><div class="flex min-w-0 items-center gap-2.5"><div class="shrink-0">${thumb(m, { cls: 'w-[72px] shrink-0 rounded-lg border border-line aspect-[4/3]', mini: true })}</div><div class="min-w-0"><b class="block truncate" title="${esc(m.name)}">${esc(m.name)}</b><div class="flex gap-1 overflow-hidden">${tagChips(m)}</div></div></div></td>
          <td class="max-w-[150px] truncate px-2">${esc(m.folderName || '-')}</td><td class="px-2">${esc(m.typeLabel)}</td><td class="whitespace-nowrap px-2">${fmtSize(m.sizeBytes)}</td><td class="whitespace-nowrap px-2 text-xs text-mute">${fmtDate(m.createdAt)}</td>
          <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${ib('view', m.id, 'eye', 'View')}${ib('download', m.id, 'download', 'Download')}</div></td></tr>`).join('')}</tbody></table></div>`;
    }
    const from = D.total ? (st.page - 1) * PAGE + 1 : 0;
    $('#pager').innerHTML = `<span>Showing ${from}–${Math.min(st.page * PAGE, D.total)} of ${D.total} files</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 || D.loading ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${D.pages}</span><button class="ibtn disabled:opacity-40" data-act="next" aria-label="Next page" ${st.page >= D.pages || D.loading ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    icons();
    hydrate(list);
  }

  /* ------------------------------------------------------------------ file details */
  function closeDetail() { const d = $('#detail'); if (d) d.remove(); document.body.classList.remove('overflow-hidden'); }
  function detail(id) {
    const m = find(id); if (!m) return;
    closeDetail();
    const row = (l, v) => `<div class="grid grid-cols-[88px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${l}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const B = (act, label, icon, cls) => `<button class="${cls}" data-act="${act}" data-id="${m.id}">${ic(icon, 'h-3.5 w-3.5')}${label}</button>`;
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<div role="dialog" aria-modal="true" aria-label="File details" class="ov-box">
      <div class="ov-h"><div class="min-w-0 flex-1"><h2>${esc(m.name)}</h2><span class="block truncate text-xs text-mute">${esc(m.folderName || 'No folder')}</span></div><button data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="ov-b space-y-4">
        <div id="dpv" class="overflow-hidden rounded-xl border border-line">${thumb(m, { cls: 'w-full aspect-[16/10]', big: true })}</div>
        <div class="divide-y divide-line">${row('Type', esc(m.typeLabel))}${row('Size', fmtSize(m.sizeBytes))}${row('Details', esc(m.meta))}${row('Folder', esc(m.folderName || 'No folder'))}${row('Uploaded', `${esc(m.uploadedByName || 'Unknown')}, ${fmtDate(m.createdAt)}`)}</div>
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Tags</h3><div class="flex flex-wrap gap-1.5">${(m.tags || []).length ? m.tags.map((t) => `<span class="rounded-md bg-bg px-2 py-0.5 text-xs">${esc(t)}</span>`).join('') : '<span class="text-[13px] text-mute">No tags</span>'}</div></div>
      </div>
      <div class="ov-ft start">${B('edit', 'Edit', 'pencil', 'btn-p')}${B('move', 'Move', 'folder-input', 'btn-o')}${m.contentType === 'application/pdf' ? B('open', 'Open', 'external-link', 'btn-o') : ''}${B('download', 'Download', 'download', 'btn-o')}${B('delete', 'Delete', 'trash-2', 'btn-d ml-auto')}</div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); icons(); hydrate(el);
  }

  /* ------------------------------------------------------------------ actions that talk to the server */
  async function download(m) {
    busy('Downloading ' + m.name + '…');
    try {
      const res = await raw(m.downloadUrl, { headers: { Accept: '*/*' } });
      if (!res.ok) throw new ApiError(await failMessage(res), res.status);
      const u = URL.createObjectURL(await res.blob());
      const a = document.createElement('a'); a.href = u; a.download = m.name; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 15000);
    } finally { busy(''); }
  }
  async function openPdf(m) {
    const w = window.open('about:blank', '_blank');   /* opened first, so the browser does not block it */
    try {
      const u = await blobUrl(m.downloadUrl + '?inline=true');
      if (w) w.location.href = u; else toast('Allow pop-ups to open the file');
    } catch (e) { if (w) w.close(); throw e; }
  }
  async function playVideo(m) {
    busy('Loading video…');
    try {
      const u = await blobUrl(m.downloadUrl + '?inline=true');
      const box = $('#dpv');
      if (box) box.innerHTML = `<video controls autoplay playsinline src="${u}" class="aspect-[16/10] w-full bg-black"></video>`;
    } finally { busy(''); }
  }

  async function doUpload(data) {
    if (!st.clientId) throw new Error('Select a client first');
    const files = (data.files || []).map((f) => f.file).filter(Boolean);
    if (!files.length) throw new Error('Choose at least one file');
    if (files.length > 20) throw new Error('You can upload at most 20 files at a time');
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f, f.name));
    const fid = folderIdByName(data.folder);
    if (fid) fd.append('folderId', String(fid));
    if (data.tags && data.tags.trim()) fd.append('tags', data.tags.trim());
    busy('Uploading ' + files.length + (files.length === 1 ? ' file…' : ' files…'));
    try { await json(`/clients/${st.clientId}/media`, { method: 'POST', body: fd }); } finally { busy(''); }
    toast(files.length === 1 ? 'File uploaded' : files.length + ' files uploaded');
    st.so = 'new'; $('#so').value = 'new'; st.page = 1;
    await reloadAll();
  }

  async function doDelete(ids) {
    busy('Deleting…');
    let results;
    try { results = await Promise.allSettled(ids.map((id) => json(`/media/${id}`, { method: 'DELETE' }))); } finally { busy(''); }
    const failed = results.filter((r) => r.status === 'rejected');
    ids.forEach((id, i) => { if (results[i].status === 'fulfilled') sel.delete(id); });
    toast(failed.length ? (ids.length - failed.length) + ' deleted, ' + failed.length + ' failed: ' + failed[0].reason.message : (ids.length === 1 ? 'File deleted' : ids.length + ' files deleted'));
    await reloadAll();
  }

  async function onSaved(key, data, vals) {
    const ids = (vals && (vals.ids || (vals.id ? [vals.id] : []))) || [];
    if (key === 'media') return doUpload(data);
    if (key === 'mediaEdit') {
      await send('PATCH', `/media/${vals.id}`, { name: (data.name || '').trim(), folderId: folderIdByName(data.folder), tags: (data.tags || '').trim() });
      toast('File updated');
    } else if (key === 'move') {
      if (!st.clientId) throw new Error('Select a client first');
      await send('PATCH', `/clients/${st.clientId}/media/move`, { ids, folderId: folderIdByName(data.folder) });
      sel.clear(); toast(ids.length === 1 ? 'File moved' : ids.length + ' files moved');
    } else if (key === 'folder') {
      if (!st.clientId) throw new Error('Select a client first');
      const created = await send('POST', `/clients/${st.clientId}/media-folders`, { name: (data.name || '').trim() });
      if (created && created.id) { st.folderId = String(created.id); st.page = 1; }
      toast('Folder created');
    } else if (key === 'delete') return doDelete(ids);
    else return;
    await reloadAll();
    if ($('#detail')) { const keep = ids[0]; if (keep && find(keep)) detail(keep); else closeDetail(); }
  }
  document.addEventListener('form:saved', ({ detail: { key, data, vals } }) => {
    onSaved(key, data, vals).then(() => { if (key === 'delete') closeDetail(); }).catch((e) => toast(e.message || 'Something went wrong'));
  });

  /* ------------------------------------------------------------------ events */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, m = find(b.dataset.id), ids = [...sel], fname = (id) => (D.folders.find((f) => String(f.id) === String(id)) || {}).name || '';
    const fail = (p) => p.catch((x) => toast(x.message || 'Something went wrong'));
    if (a === 'upload') A.openForm('media', { folder: fname(st.folderId) });
    else if (a === 'view' && m) detail(m.id);
    else if (a === 'edit' && m) A.openForm('mediaEdit', { id: m.id, name: m.name, folder: m.folderName || '', tags: (m.tags || []).join(', ') });
    else if (a === 'move' && m) A.openForm('move', { ids: [m.id], label: m.name, folder: m.folderName || '' });
    else if (a === 'delete' && m) A.openForm('delete', { ids: [m.id], label: m.name });
    else if (a === 'download' && m) fail(download(m));
    else if (a === 'open' && m) fail(openPdf(m));
    else if (a === 'play' && m) fail(playVideo(m));
    else if (a === 'bmove') A.openForm('move', { ids, label: ids.length + ' files', folder: fname(st.folderId) });
    else if (a === 'bdelete') A.openForm('delete', { ids, label: ids.length === 1 ? '1 file' : ids.length + ' files' });
    else if (a === 'bclear') { sel.clear(); render(); }
    else if (a === 'prev' && st.page > 1) { st.page--; loadFiles(); }
    else if (a === 'next' && st.page < D.pages) { st.page++; loadFiles(); }
    else if (a === 'clear') { Object.assign(st, { folderId: '', tab: 'All', q: '', page: 1 }); $('#q').value = ''; loadFiles(); }
    else if (a === 'retry') { D.error = ''; (D.clients.length ? reloadAll() : init()); }
  });
  document.addEventListener('change', (e) => {
    const c = e.target.closest('[data-sel]'), all = e.target.closest('[data-selall]');
    if (c) { c.checked ? sel.add(+c.dataset.sel) : sel.delete(+c.dataset.sel); render(); }
    else if (all) { D.rows.forEach((m) => (all.checked ? sel.add(m.id) : sel.delete(m.id))); render(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) closeDetail(); });

  let qTimer = null;
  $('#q').addEventListener('input', (e) => { st.q = e.target.value; st.page = 1; clearTimeout(qTimer); qTimer = setTimeout(loadFiles, 300); });
  $('#fcl').addEventListener('change', (e) => {
    st.clientId = +e.target.value || null;
    try { localStorage.setItem(CLIENT_KEY, String(st.clientId || '')); } catch (x) { /* ignore */ }
    Object.assign(st, { folderId: '', tab: 'All', page: 1 }); sel.clear(); clearBlobs(); closeDetail();
    D.rows = []; D.stats = null; D.folders = []; A.folders = [];
    reloadAll();
  });
  $('#ffo').addEventListener('change', (e) => { st.folderId = e.target.value; st.page = 1; loadFiles(); });
  $('#fty').addEventListener('change', (e) => { st.tab = e.target.value; st.page = 1; loadFiles(); });
  $('#so').addEventListener('change', (e) => { st.so = e.target.value; st.page = 1; loadFiles(); });
  $('#vt').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; render(); } };

  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; render(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;

  async function init() {
    D.loading = true; render();
    await loadClients();
    await reloadAll();
  }
  window.addEventListener('pagehide', clearBlobs);
  init();
})();