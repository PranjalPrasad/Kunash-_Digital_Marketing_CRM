/* Meta Lead Ads API layer. Load BEFORE js/integrations.js (and after component/modals.js).

   MODE 'mock' : works with no backend. Data is kept in localStorage and test leads are put in a queue that js/leads.js picks up.
   MODE 'live' : calls the Spring Boot backend. Same function names, same shapes, so the pages do not change.

   Backend endpoints expected in 'live' mode (BASE = /api/integrations/meta):
     GET    /connections                         -> [{id, client, pageId, pageName, status, tokenExpiresAt, lastSyncAt}]
     GET    /oauth/start?client=NAME             -> {url}  (page opens Meta login, backend callback returns to /integrations.html)
     DELETE /connections/{id}
     GET    /connections/{id}/forms              -> [{id, name, questions:[..], linked}]
     GET    /form-links                          -> [{id, connectionId, formId, formName, client, pageName, campaign, owner, rating, active, leads, lastLeadAt}]
     POST   /form-links                          body {connectionId, formId, formName, campaign, owner, rating, syncExisting}
     PATCH  /form-links/{id}                     body {active}
     DELETE /form-links/{id}
     GET    /form-links/{id}/status              -> {leads, lastLeadAt}
     GET    /log                                 -> [{t, src, msg, lv}]
     GET    /stats                               -> {leadsToday, forms, connections}
   Login token (if your backend needs one) is read from localStorage 'adesk_token'. */
(function () {
  const A = window.AdDesk;
  const CONFIG = { MODE: 'mock', BASE: '/api/integrations/meta' };

  /* ---------- tiny helpers ---------- */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked: memory only */ } },
  };
  const nowLabel = () => new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

  /* ---------- LIVE mode ---------- */
  async function http(method, path, body) {
    const headers = { 'Content-Type': 'application/json' };
    const tok = store.get('adesk_token', '');
    if (tok) headers.Authorization = 'Bearer ' + tok;
    const res = await fetch(CONFIG.BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 401) { window.location.href = '/index.html'; throw new Error('Login required'); }
    if (!res.ok) throw new Error('Server error ' + res.status);
    return res.status === 204 ? null : res.json();
  }

  /* ---------- MOCK mode ---------- */
  const KEY = 'adesk_meta_mock_v1', QUEUE = 'adesk_incoming_leads_v1';
  const FORMS = [
    ['Standard form', ['Full name', 'Phone number', 'Email']],
    ['Brand awareness 14 nov', ['Insurance Type', 'Full name', 'Phone number', 'Email']],
    ['Interested in Bajaj Allianz agency', ['Full name', 'Phone number', 'City']],
    ['I am interested to become an insurance advisor', ['Full name', 'Phone number', 'Email', 'City']],
  ];
  const ANSWERS = { 'Insurance Type': ['Life Insurance', 'Health Insurance', 'General Insurance'], City: ['Pune', 'Mumbai', 'Nashik'] };
  const NAMES = ['Anita Kulkarni', 'Rohit Pawar', 'Sneha Joshi', 'Vijay Patil', 'Pallavi Desai', 'Nikhil More'];
  const seed = () => ({ seq: 1, conns: [], links: [], log: [], today: { d: new Date().toDateString(), n: 0 } });
  let DB = store.get(KEY, null) || seed();
  const save = () => store.set(KEY, DB);
  const mlog = (src, msg, lv = 'ok') => { DB.log.unshift({ t: nowLabel(), src, msg, lv }); DB.log = DB.log.slice(0, 100); save(); };
  const newId = () => DB.seq++;
  const todayCount = () => { if (DB.today.d !== new Date().toDateString()) DB.today = { d: new Date().toDateString(), n: 0 }; return DB.today; };
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const formId = (c, i) => '17895' + String(Math.abs([...(c.pageId + i)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7))).padStart(9, '0');

  function formsFor(conn) {
    const first = conn.client + ' – Lead form';
    const list = [[first, ['Full name', 'Phone number', 'Email', 'City']]].concat(FORMS);
    return list.map(([name, questions], i) => ({ id: formId(conn, i), name, questions, linked: DB.links.some((l) => l.formId === formId(conn, i)) }));
  }
  function bump(link) { const t = todayCount(); t.n++; link.leads++; link.lastLeadAt = nowLabel(); }

  /* Creates one lead in the queue js/leads.js reads when the Leads page opens. */
  function deliver(link) {
    const conn = DB.conns.find((c) => c.id === link.connectionId) || {};
    const form = formsFor(conn).find((f) => f.id === link.formId) || { questions: [] };
    const name = NAMES[Math.floor(Math.random() * NAMES.length)] + ' (Test)';
    const phone = '+91 9' + String(Math.floor(100000000 + Math.random() * 899999999)).replace(/(\d{4})(\d{5})/, '$1 $2');
    const answers = form.questions.filter((q) => ANSWERS[q] && q !== 'City').map((q) => [q, ANSWERS[q][Math.floor(Math.random() * ANSWERS[q].length)]]);
    const lead = { metaLeadId: 'test_' + Date.now(), name, phone, email: slug(name.split(' ')[0]) + '@example.com', city: 'Pune', client: link.client, campaign: link.campaign, owner: link.owner === 'Unassigned' ? '' : link.owner, rating: link.rating, formName: link.formName, answers };
    const q = store.get(QUEUE, []); q.push(lead); store.set(QUEUE, q);
    bump(link); mlog('Meta Lead Ads', `New lead received from "${link.formName}" (${link.client})`); save();
    return lead;
  }

  const mock = {
    async connections() { return DB.conns.map((c) => ({ ...c })); },
    async startConnect(client) {
      await wait(500);                                   /* live: backend returns {url} and the page opens Meta login */
      let c = DB.conns.find((x) => x.client === client);
      if (!c) {
        c = { id: newId(), client, pageId: 'page_' + slug(client).slice(0, 8) + newId(), pageName: client + ' – Official Page', status: 'CONNECTED', tokenExpiresAt: '', lastSyncAt: nowLabel() };
        DB.conns.push(c); mlog('Meta', `${client}: Facebook Page connected`);
      } else { c.status = 'CONNECTED'; mlog('Meta', `${client}: Facebook Page reconnected`); }
      save(); return { ...c };
    },
    async disconnect(id) {
      const c = DB.conns.find((x) => x.id === id); DB.conns = DB.conns.filter((x) => x.id !== id); DB.links = DB.links.filter((l) => l.connectionId !== id);
      if (c) mlog('Meta', `${c.client}: Page disconnected and its forms removed`, 'warn'); save();
    },
    async forms(connectionId) { await wait(450); const c = DB.conns.find((x) => x.id === connectionId); return c ? formsFor(c) : []; },
    async formLinks() { return DB.links.map((l) => ({ ...l })); },
    async linkForm(p) {
      await wait(600);
      const c = DB.conns.find((x) => x.id === p.connectionId);
      if (!c) throw new Error('Connection not found');
      if (DB.links.some((l) => l.formId === p.formId)) throw new Error('This form is already connected');
      const l = { id: newId(), connectionId: c.id, formId: p.formId, formName: p.formName, client: c.client, pageName: c.pageName, campaign: p.campaign || '', owner: p.owner || 'Unassigned', rating: p.rating || 'Warm', active: true, leads: 0, lastLeadAt: '' };
      DB.links.push(l); mlog('Meta Lead Ads', `Form "${l.formName}" connected to ${l.client}`);
      if (p.syncExisting) { for (let i = 0; i < 2; i++) deliver(l); mlog('Meta Lead Ads', `Existing leads synced for "${l.formName}" (2)`); }
      save(); return { ...l };
    },
    async setActive(id, active) { const l = DB.links.find((x) => x.id === id); if (l) { l.active = active; mlog('Meta Lead Ads', `Form "${l.formName}" ${active ? 'resumed' : 'paused'}`, active ? 'ok' : 'warn'); save(); } },
    async removeLink(id) { const l = DB.links.find((x) => x.id === id); DB.links = DB.links.filter((x) => x.id !== id); if (l) mlog('Meta Lead Ads', `Form "${l.formName}" removed`, 'warn'); save(); },
    async sendTest(id) { await wait(900); const l = DB.links.find((x) => x.id === id); if (!l) throw new Error('Form not found'); if (!l.active) throw new Error('Form is paused'); return deliver(l); },
    async status(id) { const l = DB.links.find((x) => x.id === id); return l ? { leads: l.leads, lastLeadAt: l.lastLeadAt } : { leads: 0, lastLeadAt: '' }; },
    async log() { return DB.log.map((x) => ({ ...x })); },
    async stats() { return { leadsToday: todayCount().n, forms: DB.links.length, connections: DB.conns.length }; },
  };

  /* ---------- LIVE implementations (same names) ---------- */
  const live = {
    connections: () => http('GET', '/connections'),
    async startConnect(client) { const r = await http('GET', '/oauth/start?client=' + encodeURIComponent(client)); window.location.href = r.url; return new Promise(() => {}); },
    disconnect: (id) => http('DELETE', '/connections/' + id),
    forms: (id) => http('GET', '/connections/' + id + '/forms'),
    formLinks: () => http('GET', '/form-links'),
    linkForm: (p) => http('POST', '/form-links', p),
    setActive: (id, active) => http('PATCH', '/form-links/' + id, { active }),
    removeLink: (id) => http('DELETE', '/form-links/' + id),
    sendTest: async () => { throw new Error('LIVE_TEST'); },   /* in live mode the test lead is sent from Meta's Lead Ads Testing Tool */
    status: (id) => http('GET', '/form-links/' + id + '/status'),
    log: () => http('GET', '/log'),
    stats: () => http('GET', '/stats'),
  };

  const api = new Proxy({}, { get: (_, k) => (k === 'MODE' ? CONFIG.MODE : k === 'CONFIG' ? CONFIG : (CONFIG.MODE === 'live' ? live : mock)[k]) });
  A.metaApi = api;
})();