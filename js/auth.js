/* Shared auth + API helper for every page. Load it BEFORE the page script:
   <script src="/js/auth.js"></script>
   Exposes window.AdDesk.auth = { API_BASE, getToken, setSession, clearSession, isLoggedIn, requireLogin, logout, api, login, verifyMfa }
   Backend: /api/auth/login, /api/auth/mfa/verify, /api/auth/refresh (port 8099). */
(function () {
  const A = (window.AdDesk = window.AdDesk || {});

  /* ------------------------------------------------------------------ config */
  const API_BASE = window.API_BASE || 'http://localhost:8099'; // set to '' if the frontend is served by the backend itself
  const LOGIN_PAGE = window.LOGIN_PAGE || '/login.html';
  const ACCESS_KEY = 'token', REFRESH_KEY = 'refreshToken', USER_KEY = 'user';

  /* ------------------------------------------------------------------ session storage */
  const get = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { /* storage blocked */ } };

  const getToken = () => get(ACCESS_KEY);
  const isLoggedIn = () => !!getToken();

  /* Accepts the "data" part of a login/refresh response and stores whatever it contains */
  function setSession(d) {
    if (!d) return false;
    const access = d.accessToken || d.token || d.access_token || d.jwt;
    if (!access) return false;
    set(ACCESS_KEY, access);
    const refresh = d.refreshToken || d.refresh_token;
    if (refresh) set(REFRESH_KEY, refresh);
    const user = d.user || d.profile;
    if (user) set(USER_KEY, JSON.stringify(user));
    return true;
  }
  function clearSession() { [ACCESS_KEY, REFRESH_KEY, USER_KEY].forEach((k) => set(k, '')); }

  function goLogin() {
    const here = location.pathname.split('/').pop() + location.search;
    location.href = LOGIN_PAGE + '?next=' + encodeURIComponent(here);
  }
  /* Call at the top of a protected page */
  function requireLogin() { if (!isLoggedIn()) { goLogin(); return false; } return true; }
  function logout() { clearSession(); location.href = LOGIN_PAGE; }

  /* ------------------------------------------------------------------ HTTP */
  async function send(path, opts) {
    const headers = { 'Content-Type': 'application/json' };
    const t = getToken();
    if (t && !opts.noAuth) headers.Authorization = 'Bearer ' + t;
    let res;
    try {
      res = await fetch(API_BASE + '/api' + path, { method: opts.method || 'GET', headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
    } catch (e) { throw new Error('Cannot connect to the server. Is the backend running on port 8099?'); }
    let json = null; try { json = await res.json(); } catch (e) { /* empty body */ }
    return { res, json };
  }

  let refreshing = null;   // one refresh at a time, shared by parallel requests
  async function refreshToken() {
    const rt = get(REFRESH_KEY);
    if (!rt) return false;
    if (!refreshing) {
      refreshing = send('/auth/refresh', { method: 'POST', body: { refreshToken: rt }, noAuth: true })
        .then(({ res, json }) => (res.ok && setSession(json && json.data !== undefined ? json.data : json)))
        .catch(() => false)
        .finally(() => { refreshing = null; });
    }
    return refreshing;
  }

  /* Returns the "data" of the ApiResponse. Retries once after a token refresh. Redirects to login when the session is dead. */
  async function api(path, opts = {}) {
    let { res, json } = await send(path, opts);
    if (res.status === 401 && !opts.noAuth) {
      if (await refreshToken()) ({ res, json } = await send(path, opts));
      if (res.status === 401) {
        clearSession();
        const err = new Error('Your session has expired. Please log in again.');
        err.auth = true;
        goLogin();
        throw err;
      }
    }
    if (!res.ok || (json && json.success === false)) {
      const err = new Error((json && (json.message || json.error)) || 'Request failed (' + res.status + ')');
      err.status = res.status;
      throw err;
    }
    return json && json.data !== undefined ? json.data : json;
  }

  /* ------------------------------------------------------------------ login */
  /* Resolves to { done: true } when logged in, or { mfa: true, mfaToken } when a code is needed */
  async function login(identity, password) {
    // email and username are both sent; Spring ignores the one your LoginRequest does not have
    const data = await api('/auth/login', { method: 'POST', noAuth: true, body: { email: identity, username: identity, password } });
    if (setSession(data)) return { done: true };
    if (data && (data.mfaRequired || data.mfaToken || data.mfa)) return { mfa: true, mfaToken: data.mfaToken || data.token || data.challengeId || '' };
    throw new Error('Login response did not contain a token.');
  }
  async function verifyMfa(mfaToken, code) {
    const data = await api('/auth/mfa/verify', { method: 'POST', noAuth: true, body: { mfaToken, token: mfaToken, code } });
    if (!setSession(data)) throw new Error('Verification response did not contain a token.');
    return { done: true };
  }

  A.auth = { API_BASE, getToken, setSession, clearSession, isLoggedIn, requireLogin, logout, api, login, verifyMfa };
  window.AdDeskAuth = A.auth;   // second handle, in case another script replaces window.AdDesk later
})();