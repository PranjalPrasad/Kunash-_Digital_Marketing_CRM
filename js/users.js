/* Users & roles page, fully backed by the Spring Boot API (http://localhost:8099).
 *
 * Endpoints used
 *   GET  /api/users?q&role&status&page&size     list (page is 0-based on the server)
 *   GET  /api/users/{id}                        details
 *   POST /api/users                             invite / create
 *   PUT  /api/users/{id}                        edit
 *   PATCH /api/users/{id}/status                enable / disable
 *   POST /api/users/{id}/invite                 (re)send invite
 *   PUT  /api/users/{id}/clients                client access
 *   GET  /api/roles/matrix                      role cards + "Access by module"
 *   GET  /api/clients                           client list for the access dialog (assumed endpoint)
 *
 * All DTO field-name guesses live in the "ADAPTERS" section. If your DTO names differ,
 * change them there only.
 */
(function () {
  const A = window.AdDesk, $ = (s) => document.querySelector(s), $n = (s) => $(s) || document.createElement('div');
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const AV = (n) => String(n || '?').split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const PAGE = 8, OWNER_CODE = 'OWNER';

  /* ------------------------------------------------------------------ API */
  /* All HTTP goes through /js/api.js (KunashApi): base URL (port 8099), Bearer token,
     token refresh, login redirect and error handling all live there. */
  const K = window.KunashApi;
  if (!K) throw new Error('/js/api.js must be loaded before users.js');
  K.guard(['OWNER', 'MANAGER']);
  async function api(path, { method = 'GET', body } = {}) {
    return { data: await K.request(method, path, body), message: '' };
  }
  const qs = (o) => Object.entries(o).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

  /* -------------------------------------------------------------- ADAPTERS */
  const pretty = (code) => String(code || '').toLowerCase().replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
  let ROLE_LIST = []; // [{code,label,d,no,client}]
  const roleByCode = (c) => ROLE_LIST.find((r) => r.code === c);
  const roleByLabel = (l) => ROLE_LIST.find((r) => r.label === l);
  const roleLabel = (c) => (roleByCode(c) || {}).label || pretty(c);
  const isClientCode = (c) => { const r = roleByCode(c); return r && r.client != null ? !!r.client : /^CLIENT/.test(c || ''); };

  function ago(iso) {
    if (!iso) return 'Never';
    const d = new Date(iso); if (isNaN(d)) return String(iso);
    const mins = Math.round((Date.now() - d) / 60000), days = Math.floor(mins / 1440);
    const t = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
    if (mins < 1) return 'Just now';
    if (d.toDateString() === new Date().toDateString()) return 'Today, ' + t;
    if (days <= 1) return 'Yesterday';
    if (days < 14) return days + ' days ago';
    if (days < 60) return Math.floor(days / 7) + ' weeks ago';
    return Math.floor(days / 30) + ' months ago';
  }
  const monthYear = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }); };

  /* UserResponse -> UI user */
  function normUser(r) {
    const code = r.role && r.role.code ? r.role.code : r.role;
    const status = String(r.status || '').toUpperCase();
    const list = r.clients || r.assignedClients || r.clientAccess || [];
    const clients = list.map((c) => (typeof c === 'object' ? { id: c.id ?? c.clientId, name: c.name || c.clientName || c.businessName || '' } : { id: c, name: String(c) }));
    if (!list.length && Array.isArray(r.clientIds)) r.clientIds.forEach((id, i) => clients.push({ id, name: (r.clientNames || [])[i] || (CLIENTS.find((c) => c.id === id) || {}).name || '#' + id }));
    if (!clients.length && r.clientId) clients.push({ id: r.clientId, name: r.clientName || (CLIENTS.find((c) => c.id === r.clientId) || {}).name || '#' + r.clientId });
    return {
      id: r.id, name: r.name || r.fullName || '', email: r.email || '', phone: r.phone || r.mobile || '',
      roleCode: code, role: r.roleLabel || roleLabel(code),
      clients, mfa: !!(r.mfaEnabled ?? r.mfa ?? r.twoFactorEnabled),
      last: ago(r.lastLoginAt || r.lastLogin), statusCode: status, status: pretty(status),
      created: monthYear(r.createdAt || r.created),
    };
  }
  /* PageResponse -> {items,total,pages} (also accepts a plain array) */
  function normPage(d) {
    if (Array.isArray(d)) return { items: d, total: d.length, pages: 1 };
    const items = d.content || d.items || d.data || [];
    const total = d.totalElements ?? d.total ?? items.length;
    return { items, total, pages: d.totalPages ?? Math.max(1, Math.ceil(total / PAGE)) };
  }
  /* RoleMatrixResponse -> roles + module rows */
  function normMatrix(m) {
    const roles = (m.roles || []).map((r) => {
      if (typeof r === 'string') return { code: r, label: pretty(r), d: '', no: '', client: /^CLIENT/.test(r) };
      const code = r.code || r.role || r.name;
      return { code, label: r.label || r.displayName || pretty(code), d: r.description || r.can || '', no: r.restrictions || r.cannot || r.limitations || '', client: r.clientScoped ?? r.client ?? /^CLIENT/.test(code) };
    });
    const modules = (m.modules || m.rows || m.matrix || []).map((x) => {
      const a = x.access || x.permissions || x.levels || x.cells;
      return { name: x.module || x.name || x.label, cells: roles.map((r, i) => (Array.isArray(a) ? a[i] : a ? a[r.code] : null)) };
    });
    return { roles, modules };
  }
  const lvl = (v) => { const s = String(v ?? '').trim(); return !s || /^(none|no|-|null)$/i.test(s) ? '-' : pretty(s); };
  const LV = { Full: '', Edit: 'o', Approve: 'o', Connect: 'o', Assigned: 'am', View: 'g' };

  /* ----------------------------------------------------------------- STATE */
  let CLIENTS = [];      // [{id,name}] from backend
  let MODULES = [];      // matrix rows
  let ALL = [];          // every user (for KPIs and role counts)
  const st = { tab: 'Users', q: '', r: '', s: '', page: 1, narrow: false, rows: [], total: 0, pages: 1, loading: true, error: '' };
  let cur = null, curUser = null, seq = 0;
  const meEmail = () => (K.me().email || '').toLowerCase();
  const isMe = (u) => !!meEmail() && u.email.toLowerCase() === meEmail();
  const find = (id) => st.rows.find((u) => u.id === +id) || ALL.find((u) => u.id === +id) || (curUser && curUser.id === +id ? curUser : null);
  const fail = (e) => A.toast(e.message || 'Something went wrong');

  async function loadMatrix() {
    const m = normMatrix((await api('/api/roles/matrix')).data || {});
    ROLE_LIST = m.roles; MODULES = m.modules;
    A.roles = ROLE_LIST.map((r) => r.label); // for the invite/edit forms in modals.js
  }
  async function loadClients() {
    CLIENTS = normPage((await api('/api/clients?' + qs({ page: 0, size: 500 }))).data || []).items
      .map((c) => ({ id: c.id, name: c.name || c.businessName || c.clientName }));
    A.clients = CLIENTS.map((c) => c.name); // for the invite form in modals.js
  }
  async function loadAll() { // used for KPIs and role counts
    ALL = normPage((await api('/api/users?' + qs({ page: 0, size: 1000 }))).data || {}).items.map(normUser);
  }
  async function loadList() {
    const my = ++seq;
    st.loading = true; st.error = ''; usersView();
    try {
      const p = normPage((await api('/api/users?' + qs({ q: st.q.trim(), role: st.r, status: st.s, page: st.page - 1, size: PAGE }))).data || {});
      if (my !== seq) return;
      st.rows = p.items.map(normUser); st.total = p.total; st.pages = Math.max(1, p.pages);
      if (st.page > st.pages) { st.page = st.pages; return loadList(); }
    } catch (e) { if (my !== seq) return; st.rows = []; st.total = 0; st.pages = 1; st.error = e.message; }
    st.loading = false; render();
  }
  async function refresh() {
    try { await loadAll(); } catch (e) { /* KPIs just stay empty */ }
    await loadList();
  }

  /* ---------------------------------------------------------------- UI bits */
  const GREY = 'style="background:var(--hover);color:var(--mute)"', ORG = 'style="background:var(--soft);color:var(--or)"';
  const chip = (t, k = '') => `<span class="chip whitespace-nowrap ${/^(am|dn)$/.test(k) ? k : ''}" ${k === 'g' ? GREY : k === 'o' ? ORG : ''}>${esc(t)}</span>`;
  const SK = { Active: '', Invited: 'o', Disabled: 'g' };
  const mfaChip = (u) => (u.mfa ? chip('On') : chip('Off', isClientCode(u.roleCode) ? 'g' : 'dn'));
  const access = (u) => (u.roleCode === OWNER_CODE ? 'All clients' : u.clients.length ? (isClientCode(u.roleCode) ? esc(u.clients[0].name) : `${u.clients.length} client${u.clients.length === 1 ? '' : 's'}`) : '<span class="text-[var(--amb)]">None assigned</span>');
  const ib = (act, id, icon, label) => `<button class="ibtn" data-act="${act}" data-id="${id}" aria-label="${label}" title="${label}">${ic(icon, 'h-3.5 w-3.5')}</button>`;
  const actions = (u) => ib('view', u.id, 'eye', 'View') + ib('access', u.id, 'building-2', 'Client access') + ib('edit', u.id, 'pencil', 'Edit');
  const sortedRoles = () => ROLE_LIST;

  function fillFilters() {
    $n('#fr').innerHTML = '<option value="">All roles</option>' + sortedRoles().map((r) => `<option value="${esc(r.code)}">${esc(r.label)}</option>`).join('');
    $n('#fr').value = st.r;
  }

  function kpis() {
    const staff = ALL.filter((u) => !isClientCode(u.roleCode));
    const K = [['users', 'Total users', ALL.length], ['circle-check', 'Active', ALL.filter((u) => u.statusCode === 'ACTIVE').length], ['briefcase', 'Agency staff', staff.length], ['building-2', 'Client users', ALL.length - staff.length], ['shield-alert', 'Staff without MFA', staff.filter((u) => !u.mfa && u.statusCode !== 'DISABLED').length], ['mail', 'Pending invites', ALL.filter((u) => u.statusCode === 'INVITED').length]];
    $('#kpis').innerHTML = K.map(([i, l, v]) => `<div class="card"><div class="kc-t"><div class="ico">${ic(i)}</div><div class="min-w-0"><div class="ttl" title="${l}">${l}</div><div class="kc-v">${v}</div></div></div></div>`).join('');
  }

  function usersView() {
    const sl = st.rows;
    if (st.loading) $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center text-xs text-mute">Loading users…</div>`;
    else if (st.error) $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('triangle-alert')}</div><b>Could not load users</b><span class="text-xs text-mute">${esc(st.error)}</span><button class="btn-o" data-act="retry">Try again</button></div>`;
    else if (!sl.length) $('#list').innerHTML = `<div class="grid place-items-center gap-2 px-4 py-12 text-center"><div class="ico">${ic('search-x')}</div><b>No users match these filters</b><span class="text-xs text-mute">Try a different search or clear the filters.</span><button class="btn-o" data-act="clear">Clear filters</button></div>`;
    else if (st.narrow) $('#list').innerHTML = `<div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-3 p-3">${sl.map((u) => `
      <div class="min-w-0 rounded-xl border border-line p-3">
        <div class="flex min-w-0 items-center gap-2.5"><div class="av">${esc(AV(u.name))}</div><div class="min-w-0 flex-1"><b class="block truncate text-[13px]">${esc(u.name)}</b><span class="block truncate text-xs text-mute">${esc(u.email)}</span></div>${chip(u.status, SK[u.status])}</div>
        <div class="mt-3 flex flex-wrap items-center gap-2 text-xs"><span class="font-medium">${esc(u.role)}</span><span class="text-mute">${access(u)}</span>${mfaChip(u)}</div>
        <div class="mt-3 flex items-center justify-between gap-2"><span class="truncate text-xs text-mute">Last login: ${esc(u.last)}</span><div class="flex gap-1.5">${actions(u)}</div></div></div>`).join('')}</div>`;
    else $('#list').innerHTML = `<div class="overflow-x-auto"><table class="w-full min-w-[820px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">User</th><th class="px-2 font-medium">Role</th><th class="px-2 font-medium">Client access</th><th class="px-2 font-medium">MFA</th><th class="px-2 font-medium">Last login</th><th class="px-2 font-medium">Status</th><th class="py-2 pl-2 pr-3 text-right font-medium">Actions</th></tr></thead><tbody>${sl.map((u) => `
      <tr class="border-t border-line hover:bg-hov/50">
        <td class="max-w-[260px] py-2 pl-3 pr-2"><div class="flex min-w-0 items-center gap-2.5"><div class="av">${esc(AV(u.name))}</div><div class="min-w-0"><b class="block truncate">${esc(u.name)}${isMe(u) ? ' <span class="text-xs font-normal text-mute">(you)</span>' : ''}</b><span class="block truncate text-xs text-mute">${esc(u.email)}</span></div></div></td>
        <td class="whitespace-nowrap px-2">${esc(u.role)}</td><td class="max-w-[180px] truncate px-2" title="${esc(u.clients.map((c) => c.name).join(', '))}">${access(u)}</td><td class="px-2">${mfaChip(u)}</td><td class="whitespace-nowrap px-2 text-xs text-mute">${esc(u.last)}</td><td class="px-2">${chip(u.status, SK[u.status])}</td>
        <td class="py-2 pl-2 pr-3"><div class="flex justify-end gap-1.5">${actions(u)}</div></td></tr>`).join('')}</tbody></table></div>`;
    const from = st.rows.length ? (st.page - 1) * PAGE + 1 : 0;
    $('#pager').innerHTML = st.loading || st.error ? '' : `<span>Showing ${from}–${from ? from + st.rows.length - 1 : 0} of ${st.total} users</span><div class="flex items-center gap-2"><button class="ibtn disabled:opacity-40" data-act="prev" aria-label="Previous page" ${st.page <= 1 ? 'disabled' : ''}>${ic('chevron-left', 'h-3.5 w-3.5')}</button><span>Page ${st.page} of ${st.pages}</span><button class="ibtn disabled:opacity-40" data-act="next" aria-label="Next page" ${st.page >= st.pages ? 'disabled' : ''}>${ic('chevron-right', 'h-3.5 w-3.5')}</button></div>`;
    A.icons();
  }

  function rolesView() {
    const n = (c) => ALL.filter((u) => u.roleCode === c).length;
    if (!ROLE_LIST.length) { $('#list').innerHTML = '<div class="px-4 py-12 text-center text-xs text-mute">Role information could not be loaded from the server.</div>'; $('#pager').innerHTML = ''; return; }
    $('#list').innerHTML = `<div class="space-y-4 p-3">
      <div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-3">${ROLE_LIST.map((r) => `
        <div class="min-w-0 rounded-xl border border-line p-3"><div class="flex items-center gap-2"><b class="min-w-0 flex-1 truncate text-[13px]">${esc(r.label)}</b>${chip(n(r.code) + ' user' + (n(r.code) === 1 ? '' : 's'), 'g')}</div>
          ${r.d ? `<p class="mt-2 text-xs">${esc(r.d)}</p>` : ''}${r.no ? `<p class="mt-2 text-xs text-mute"><b class="font-semibold">Cannot:</b> ${esc(r.no)}</p>` : ''}<p class="mt-2 text-xs text-mute">${isClientCode(r.code) ? 'Tied to exactly one client.' : r.code === OWNER_CODE ? 'Sees every client.' : 'Sees only assigned clients.'}</p></div>`).join('')}</div>
      <div><h3 class="mb-2 text-xs font-semibold text-mute">Access by module</h3><div class="overflow-x-auto rounded-xl border border-line"><table class="w-full min-w-[760px] text-[13px]"><thead><tr class="text-left text-xs text-mute"><th class="py-2 pl-3 pr-2 font-medium">Module</th>${ROLE_LIST.map((r) => `<th class="px-2 font-medium">${esc(r.label)}</th>`).join('')}</tr></thead><tbody>${MODULES.map((m) => `<tr class="border-t border-line"><td class="py-2 pl-3 pr-2 font-medium">${esc(m.name)}</td>${m.cells.map((v) => { const l = lvl(v); return `<td class="px-2">${l === '-' ? '<span class="text-mute">-</span>' : chip(l, LV[l] ?? 'g')}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></div></div>`;
    $('#pager').innerHTML = '';
  }

  function render() {
    kpis();
    $('#tabs').innerHTML = [['Users', ALL.length || st.total], ['Roles & access', ROLE_LIST.length]].map(([t, n]) => `<button role="tab" aria-selected="${st.tab === t}" data-act="tab" data-tab="${t}" class="ov-tab">${t}<small>${n}</small></button>`).join('');
    $('#bar').classList.toggle('hidden', st.tab !== 'Users'); $n('#fclr').classList.toggle('hidden', !(st.q || st.r || st.s));
    st.tab === 'Users' ? usersView() : rolesView();
    A.icons();
  }

  /* --------------------------------------------------------- User details */
  const closeDetail = () => { const d = $('#detail'); if (d) d.remove(); cur = null; curUser = null; document.body.classList.remove('overflow-hidden'); };
  async function detail(id) {
    let u;
    try { u = normUser((await api('/api/users/' + id)).data); } catch (e) { fail(e); return; }
    const keep = $('#detail .scr') ? $('#detail .scr').scrollTop : 0;
    closeDetail(); cur = u.id; curUser = u;
    const role = roleByCode(u.roleCode) || {};
    const row = (l, v) => `<div class="grid grid-cols-[110px_minmax(0,1fr)] gap-2 py-1.5 text-[13px]"><span class="text-mute">${l}</span><span class="min-w-0 break-words font-medium">${v}</span></div>`;
    const el = document.createElement('div');
    el.id = 'detail'; el.className = 'ov';
    el.innerHTML = `<aside role="dialog" aria-modal="true" aria-label="User details" class="ov-box">
      <div class="ov-h"><div class="av h-10 w-10 text-xs">${esc(AV(u.name))}</div><div class="min-w-0 flex-1"><h2>${esc(u.name)}</h2><span class="block truncate text-xs text-mute">${esc(u.email)}</span></div>${chip(u.status, SK[u.status])}<button data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>
      <div class="scr ov-b space-y-4">
        <div class="divide-y divide-line">${row('Role', esc(u.role))}${row('Phone', esc(u.phone || '-'))}${row('Added', esc(u.created || '-'))}${row('Last login', esc(u.last))}${row('Two-step login', u.mfa ? 'On (authenticator app)' : 'Off' + (isClientCode(u.roleCode) ? '' : '. Recommended for all agency staff.'))}</div>
        ${role.d || role.no ? `<div><h3 class="mb-1 text-xs font-semibold text-mute">What this role can do</h3>${role.d ? `<p class="text-[13px]">${esc(role.d)}</p>` : ''}${role.no ? `<p class="mt-1 text-xs text-mute">Cannot: ${esc(role.no)}</p>` : ''}</div>` : ''}
        <div><h3 class="mb-2 text-xs font-semibold text-mute">Client access</h3>${u.roleCode === OWNER_CODE ? '<p class="text-[13px]">Owner can open every client.</p>' : u.clients.length ? `<div class="flex flex-wrap gap-1.5">${u.clients.map((c) => chip(c.name, 'g')).join('')}</div>` : '<p class="text-[13px] text-[var(--amb)]">No clients assigned yet. This user cannot open any client.</p>'}</div>
      </div>
      <div class="ov-ft start"><button class="btn-p" data-act="edit" data-id="${u.id}">${ic('pencil', 'h-3.5 w-3.5')}Edit</button><button class="btn-o" data-act="access" data-id="${u.id}">${ic('building-2', 'h-3.5 w-3.5')}Client access</button>${u.statusCode === 'INVITED' ? `<button class="btn-o" data-act="resend" data-id="${u.id}">${ic('mail', 'h-3.5 w-3.5')}Resend invite</button>` : ''}<button class="btn-o ml-auto" data-act="toggle" data-id="${u.id}">${u.statusCode === 'DISABLED' ? 'Enable user' : 'Disable user'}</button></div></aside>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeDetail(); });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons(); $('#detail .scr').scrollTop = keep;
  }

  /* ------------------------------------------------------ Client access dialog */
  const closeAcc = () => { const a = $('#acc'); if (a) a.remove(); if (!$('#detail')) document.body.classList.remove('overflow-hidden'); };
  function accessDialog(u) {
    closeAcc();
    const el = document.createElement('div');
    el.id = 'acc'; el.className = 'ov'; el.style.zIndex = 55;
    const one = isClientCode(u.roleCode), have = new Set(u.clients.map((c) => c.id));
    const body = u.roleCode === OWNER_CODE ? '<p class="p-4 text-[13px]">Agency owners can open every client. Nothing to assign.</p>'
      : !CLIENTS.length ? '<p class="p-4 text-[13px]">No clients were returned by the server.</p>'
      : `<div class="ov-b"><p class="mb-3 text-xs text-mute">${one ? 'Client users are tied to exactly one client.' : 'Pick the clients this person can open. They will not see any others.'}</p>${one ? '' : '<label class="mb-2 flex items-center gap-2 text-[13px] font-medium"><input type="checkbox" id="all"> Select all</label>'}<div class="grid gap-1.5 sm:grid-cols-2">${CLIENTS.map((c) => `<label class="flex min-w-0 items-center gap-2 rounded-lg border border-line px-2.5 py-2 text-[13px]"><input type="${one ? 'radio' : 'checkbox'}" name="cl" value="${esc(c.id)}" ${have.has(c.id) ? 'checked' : ''}><span class="truncate">${esc(c.name)}</span></label>`).join('')}</div></div>`;
    el.innerHTML = `<form role="dialog" aria-modal="true" aria-label="Client access" class="ov-box"><div class="ov-h"><h2>Client access: ${esc(u.name)}</h2><button type="button" data-close aria-label="Close" class="ov-x">${ic('x', 'h-4 w-4')}</button></div>${body}<div class="ov-ft"><button type="button" data-close class="ov-no">Cancel</button>${u.roleCode === OWNER_CODE || !CLIENTS.length ? '' : '<button class="ov-ok">Save access</button>'}</div></form>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeAcc(); });
    const all = el.querySelector('#all'); if (all) all.onchange = () => el.querySelectorAll('input[name=cl]').forEach((c) => (c.checked = all.checked));
    el.querySelector('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const ids = [...el.querySelectorAll('input[name=cl]:checked')].map((c) => { const f = CLIENTS.find((x) => String(x.id) === c.value); return f ? f.id : c.value; });
      if (one && ids.length !== 1) { A.toast('Choose exactly one client for a client user'); return; }
      try {
        const r = await api(`/api/users/${u.id}/clients`, { method: 'PUT', body: { clientIds: ids } });
        closeAcc(); A.toast(r.message || 'Client access saved');
        await refresh(); if (cur) detail(cur);
      } catch (err) { fail(err); }
    });
    document.body.append(el); document.body.classList.add('overflow-hidden'); A.icons();
  }

  /* ----------------------------------------------------------------- Clicks */
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, u = find(b.dataset.id);
    try {
      if (a === 'tab') { st.tab = b.dataset.tab; render(); }
      else if (a === 'view' && u) detail(u.id);
      else if (a === 'edit' && u) A.openForm('userEdit', u);
      else if (a === 'access' && u) accessDialog(u);
      else if (a === 'resend' && u) {
        const r = await api(`/api/users/${u.id}/invite`, { method: 'POST' });
        A.toast(r.message || (r.data && r.data.emailSent ? 'Invite sent' : 'Invite saved, but the email could not be sent'));
        detail(u.id);
      }
      else if (a === 'toggle' && u) {
        if (u.statusCode !== 'DISABLED' && isMe(u)) { A.toast('You cannot disable your own account'); return; }
        const next = u.statusCode === 'DISABLED' ? 'ACTIVE' : 'DISABLED';
        const r = await api(`/api/users/${u.id}/status`, { method: 'PATCH', body: { status: next } });
        A.toast(r.message || `${u.name} is now ${next.toLowerCase()}`);
        await refresh(); detail(u.id);
      }
      else if (a === 'prev') { st.page--; loadList(); }
      else if (a === 'next') { st.page++; loadList(); }
      else if (a === 'retry') refresh();
      else if (a === 'clear') { Object.assign(st, { q: '', r: '', s: '', page: 1 }); $('#q').value = ''; ['#fr', '#fs'].forEach((i) => ($n(i).value = '')); loadList(); }
    } catch (err) { fail(err); }
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || e.defaultPrevented) return; if ($('#acc')) { e.preventDefault(); closeAcc(); } else closeDetail(); });

  let timer;
  const bind = (id, key, ev = 'change', wait = 0) => $n(id).addEventListener(ev, (e) => {
    st[key] = e.target.value; st.page = 1; clearTimeout(timer);
    timer = setTimeout(loadList, wait);
  });
  bind('#q', 'q', 'input', 300); bind('#fr', 'r'); bind('#fs', 's');

  /* ------------------------------------------------------------ Saved forms */
  document.addEventListener('form:saved', async ({ detail: { key, data, vals } }) => {
    try {
      if (key === 'userInvite') {
        const rc = (roleByLabel(data.role) || {}).code;
        if (!rc) { A.toast('Unknown role: ' + data.role); return; }
        const one = isClientCode(rc);
        const cl = CLIENTS.find((c) => c.name === data.client);
        if (one && !cl) { A.toast('Choose the client for a client user'); return; }
        if (!one && data.client && data.client !== 'Not applicable') { A.toast('Client is only for client roles. Set it to Not applicable'); return; }
        const allClients = !one && rc !== OWNER_CODE && data.access === 'All clients';
        const nm = data.name.trim(), body = { fullName: nm, name: nm, email: data.email.trim().toLowerCase(), phone: data.phone || null, role: rc, clientId: one ? cl.id : null, clientIds: one ? [cl.id] : [] };
        // no password => backend sends the invite email
        const r = await api('/api/users', { method: 'POST', body });
        if (allClients && r.data && r.data.id) await api(`/api/users/${r.data.id}/clients`, { method: 'PUT', body: { clientIds: CLIENTS.map((c) => c.id) } });
        Object.assign(st, { tab: 'Users', page: 1, q: '', r: '', s: '' }); $('#q').value = ''; $n('#fr').value = ''; $n('#fs').value = '';
        A.toast(r.message || 'Invite sent to ' + body.email);
        await refresh();
        if (!one && rc !== OWNER_CODE && !allClients && r.data) accessDialog(normUser(r.data));
      } else if (key === 'userEdit') {
        const u = find(vals.id); if (!u) return;
        const rc = (roleByLabel(data.role) || {}).code || u.roleCode;
        const nm = data.name.trim(), ids = rc === OWNER_CODE ? [] : u.clients.map((c) => c.id), body = { fullName: nm, name: nm, email: u.email, phone: data.phone || u.phone || null, role: rc, clientId: isClientCode(rc) && ids.length ? ids[0] : null, clientIds: ids };
        const r = await api('/api/users/' + u.id, { method: 'PUT', body });
        A.toast(r.message || 'User updated');
        await refresh(); if (cur) detail(cur);
      }
    } catch (err) { fail(err); }
  });

  /* ------------------------------------------------------------------- Init */
  const cq = document.querySelector('.cq');
  new ResizeObserver(() => { const n = cq.clientWidth < 720; if (n !== st.narrow) { st.narrow = n; if (!st.loading) usersView(); } }).observe(cq);
  st.narrow = cq.clientWidth < 720;
  render();
  (async () => {
    await Promise.allSettled([loadMatrix(), loadClients()]).then((rs) => rs.forEach((r) => r.status === 'rejected' && fail(r.reason)));
    fillFilters();
    await refresh();
  })();
})();