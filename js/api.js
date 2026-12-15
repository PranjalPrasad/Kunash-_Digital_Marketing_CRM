/* Kunash CRM: the ONE file that talks to the Spring Boot backend.
   Load it first on every page:  <script src="/js/api.js"></script>   (before /component/modals.js)
   index.html sets  window.KUNASH_PUBLIC = true  before loading it, so the login page is not redirected to itself.

   Use:
     const K = window.KunashApi;
     const page  = await K.get('/users', { q: 'riya', page: 0, size: 20 });   // returns response.data
     const user  = await K.post('/users', { fullName, email, role, clientId });
     await K.patch('/users/5/status', { status: 'DISABLED' });
     await K.upload('/clients/3/media', formData);
     await K.download('/invoices/9/pdf', 'INV-0009.pdf');
   Errors are thrown as ApiError { message, status, code }. Show them with K.showError(err).

   Backend answer shape:  { status: 'SUCCESS', data, message }  or  { status: 'ERROR', message, code }.
   Base URL: same domain through Nginx ('' + '/api'). On localhost (any port except 8099) it uses http://localhost:8099.
   Override with  window.KUNASH_API_BASE = 'https://crm.kunashmedia.com'  before this file if you ever need to. */
(function () {
  'use strict';

  const DEV = ['localhost', '127.0.0.1'].indexOf(location.hostname) !== -1 && location.port && location.port !== '8099';
  const ROOT = (typeof window.KUNASH_API_BASE === 'string' ? window.KUNASH_API_BASE : (DEV ? 'http://localhost:8099' : '')).replace(/\/$/, '');
  const AUTH_KEY = 'kunash-auth';        /* tokens */
  const SESSION_KEY = 'kunash-session';  /* profile shown by the topbar: { name, email, role, ... } */
  const PUBLIC_PATHS = ['/auth/login', '/auth/mfa/verify', '/auth/refresh', '/auth/forgot-password', '/auth/reset-password'];

  function ApiError(message, status, code) {
    const e = new Error(message);
    e.name = 'ApiError';
    e.status = status || 0;
    e.code = code || null;
    return e;
  }

  /* ---------- storage (localStorage when "keep me signed in", else sessionStorage) ---------- */
  function findStore() {
    for (const st of [localStorage, sessionStorage]) {
      try { if (st.getItem(AUTH_KEY)) return st; } catch (e) { /* storage blocked */ }
    }
    return null;
  }
  function readJson(key) {
    for (const st of [localStorage, sessionStorage]) {
      try { const v = st.getItem(key); if (v) return JSON.parse(v); } catch (e) { /* ignore */ }
    }
    return null;
  }
  function clearAll() {
    for (const st of [localStorage, sessionStorage]) {
      try { st.removeItem(AUTH_KEY); st.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
    }
  }
  function readAuth() { return readJson(AUTH_KEY); }
  function saveTokens(tokens, store) {
    const st = store || findStore() || sessionStorage;
    try { st.setItem(AUTH_KEY, JSON.stringify({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken })); } catch (e) { /* ignore */ }
  }
  function saveLogin(res, remember) {
    clearAll();
    const st = remember ? localStorage : sessionStorage;
    saveTokens(res, st);
    const u = res.user || {};
    const session = {
      id: u.id, email: u.email, name: u.fullName, role: u.roleLabel, roleCode: u.role, status: u.status,
      clientId: u.clientId || null, clientIds: u.clientIds || [], mfaEnabled: !!u.mfaEnabled, at: Date.now(),
    };
    try { st.setItem(SESSION_KEY, JSON.stringify(session)); } catch (e) { /* ignore */ }
    return session;
  }

  /* ---------- low level ---------- */
  function qs(params) {
    if (!params) return '';
    const p = new URLSearchParams();
    Object.keys(params).forEach((k) => {
      const v = params[k];
      if (v !== undefined && v !== null && v !== '') p.append(k, v);
    });
    const s = p.toString();
    return s ? '?' + s : '';
  }
  function urlFor(path) { return path.indexOf('/api/') === 0 ? ROOT + path : ROOT + '/api' + path; }
  function isPublic(path) { return PUBLIC_PATHS.some((p) => path.slice(-p.length) === p); }

  async function send(method, path, body) {
    const headers = { Accept: 'application/json' };
    const auth = readAuth();
    if (auth && auth.accessToken && !isPublic(path)) headers.Authorization = 'Bearer ' + auth.accessToken;
    let payload;
    if (body instanceof FormData) payload = body;
    else if (body !== undefined && body !== null) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
    try {
      return await fetch(urlFor(path), { method, headers, body: payload });
    } catch (e) {
      throw ApiError('Could not reach the server. Check your internet connection and try again.', 0, 'NETWORK');
    }
  }

  /* one refresh at a time: parallel 401s wait for the same answer */
  let refreshing = null;
  function refreshTokens() {
    if (refreshing) return refreshing;
    const auth = readAuth();
    if (!auth || !auth.refreshToken) return Promise.resolve(false);
    refreshing = (async () => {
      try {
        const res = await send('POST', '/auth/refresh', { refreshToken: auth.refreshToken });
        if (!res.ok) return false;
        const out = await res.json();
        if (!out || !out.data || !out.data.accessToken) return false;
        saveTokens(out.data);
        return true;
      } catch (e) { return false; } finally { setTimeout(() => { refreshing = null; }, 0); }
    })();
    return refreshing;
  }

  function goLogin() { if (!window.KUNASH_PUBLIC) location.replace('/index.html'); }

  async function parse(res, blob) {
    if (blob && res.ok) return res.blob();
    let out = null;
    try { out = await res.json(); } catch (e) { /* empty or not json */ }
    if (!res.ok || (out && out.status === 'ERROR')) {
      const msg = (out && out.message) || (res.status === 403 ? 'You do not have permission to do this.' : 'Server error (HTTP ' + res.status + ').');
      throw ApiError(msg, res.status, out && out.code);
    }
    if (res.status === 204 || out === null) return null;
    return Object.prototype.hasOwnProperty.call(out, 'data') ? out.data : out;
  }

  async function request(method, path, body, opts) {
    const o = opts || {};
    let res = await send(method, path, body);
    if (res.status === 401 && !isPublic(path)) {
      const ok = await refreshTokens();
      if (ok) res = await send(method, path, body);
      if (!ok || res.status === 401) {
        clearAll(); goLogin();
        throw ApiError('Your session has ended. Please sign in again.', 401, 'UNAUTHORIZED');
      }
    }
    return parse(res, o.blob);
  }

  /* ---------- sign in / out ---------- */
  async function login(email, password, remember) {
    const res = await request('POST', '/auth/login', { email, password });
    if (res.mfaRequired) return { mfaRequired: true, mfaToken: res.mfaToken };
    return { mfaRequired: false, user: saveLogin(res, remember) };
  }
  async function verifyMfa(mfaToken, code, remember) {
    const res = await request('POST', '/auth/mfa/verify', { mfaToken, code });
    return { user: saveLogin(res, remember) };
  }
  async function logout() {
    const auth = readAuth();
    if (auth && auth.refreshToken) {
      try { await request('POST', '/auth/logout', { refreshToken: auth.refreshToken }); } catch (e) { /* signing out anyway */ }
    }
    clearAll();
    location.replace('/index.html');
  }

  /* ---------- who is signed in ---------- */
  const isLoggedIn = () => !!(readAuth() && readAuth().accessToken);
  function me() {
    return readJson(SESSION_KEY) || { id: null, name: 'User', email: '', role: '', roleCode: '', clientId: null, clientIds: [] };
  }
  /* K.can('OWNER', 'MANAGER') */
  const can = (...codes) => codes.indexOf(me().roleCode) !== -1;
  /* The server decides everything. This only hides screens a role can never open. */
  function guard(codes, fallback) { if (!can.apply(null, codes)) location.replace(fallback || '/dashboard.html'); }
  function requireLogin() { if (!isLoggedIn()) { clearAll(); goLogin(); } }

  /* ---------- small helpers pages need ---------- */
  function todayISO() {
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function showError(err) {
    const msg = (err && err.message) || 'Something went wrong.';
    if (window.AdDesk && typeof window.AdDesk.toast === 'function') window.AdDesk.toast(msg);
    else window.alert(msg);
  }
  async function download(path, filename) {
    const blob = await request('GET', path, undefined, { blob: true });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename || 'download';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  window.KunashApi = {
    ROOT, request,
    get: (p, params) => request('GET', p + qs(params)),
    post: (p, body) => request('POST', p, body === undefined ? {} : body),
    put: (p, body) => request('PUT', p, body),
    patch: (p, body) => request('PATCH', p, body === undefined ? {} : body),
    del: (p) => request('DELETE', p),
    upload: (p, formData) => request('POST', p, formData),
    download,
    login, verifyMfa, logout,
    forgotPassword: (email) => request('POST', '/auth/forgot-password', { email }),
    resetPassword: (token, password) => request('POST', '/auth/reset-password', { token, password }),
    isLoggedIn, requireLogin, me, can, guard, todayISO, showError, ApiError,
  };

  if (!window.KUNASH_PUBLIC) requireLogin();
})();
