/* Reusable AI chat panel (slide-over). Any page can use it:
     const ai = AdDesk.aiPanel.create({ module:'campaigns', title:'Campaign AI', chips:[...], getData: () => ({...}) });
     ai.open();   ai.ask('question', { focus:{ id:3 }, label:'text shown in chat' });
   Load after modals.js, ai-config.js and ai-service.js. */
(function () {
  const A = window.AdDesk;
  const ic = (n, c = 'h-4 w-4') => `<i data-lucide="${n}" class="${c}"></i>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Small safe markdown: bold, lists, tables, headings. Input is escaped first. */
  function md(text) {
    const lines = esc(text).split('\n');
    const inl = (s) => s.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    let html = '', list = null, i = 0;
    const end = () => { if (list) { html += `</${list}>`; list = null; } };
    while (i < lines.length) {
      const l = lines[i]; let m;
      if (l.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
        end();
        const head = cells(l), rows = []; i += 2;
        while (i < lines.length && lines[i].includes('|')) rows.push(cells(lines[i++]));
        html += `<div class="my-2 overflow-x-auto rounded-lg border border-line"><table class="w-full min-w-[320px] text-xs"><thead><tr class="bg-bg text-left text-mute">${head.map((h) => `<th class="whitespace-nowrap px-2 py-1.5 font-medium">${inl(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr class="border-t border-line">${r.map((c) => `<td class="px-2 py-1.5">${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        continue;
      }
      if ((m = l.match(/^\s*[-*•]\s+(.*)/))) {
        if (list !== 'ul') { end(); html += '<ul class="my-1 list-disc space-y-1 pl-5">'; list = 'ul'; }
        html += `<li>${inl(m[1])}</li>`;
      } else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) {
        if (list !== 'ol') { end(); html += '<ol class="my-1 list-decimal space-y-1 pl-5">'; list = 'ol'; }
        html += `<li>${inl(m[1])}</li>`;
      } else if ((m = l.match(/^\s*#{1,6}\s+(.*)/))) { end(); html += `<b class="mt-2 block">${inl(m[1])}</b>`; }
      else if (!l.trim()) end();
      else { end(); html += `<p class="my-1">${inl(l)}</p>`; }
      i++;
    }
    end();
    return html;
  }

  function create(opt) {
    const history = [];
    let busy = false, started = false;
    const demoMode = A.ai.mode !== 'live';

    const scrim = document.createElement('div');
    scrim.className = 'fixed inset-0 z-[55] hidden bg-black/30';
    const panel = document.createElement('aside');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', opt.title); panel.setAttribute('aria-hidden', 'true');
    panel.className = 'fixed right-0 top-0 z-[60] flex h-dvh w-full translate-x-full flex-col border-l border-line bg-card shadow-2xl transition-transform duration-200 sm:w-[420px]';
    panel.innerHTML = `
      <div class="flex shrink-0 items-center gap-2.5 border-b border-line p-3">
        <div class="ico text-brand">${ic('sparkles')}</div>
        <div class="min-w-0 flex-1"><b class="flex items-center gap-1.5 text-sm"><span class="truncate">${esc(opt.title)}</span>${demoMode ? '<span class="chip shrink-0" style="background:var(--soft);color:var(--or)">Demo</span>' : ''}</b><span class="block truncate text-[11px] text-mute">${esc(opt.subtitle || '')}</span></div>
        <button type="button" class="ibtn" data-p="clear" title="New chat" aria-label="New chat">${ic('square-pen', 'h-3.5 w-3.5')}</button>
        <button type="button" class="ibtn" data-p="close" title="Close" aria-label="Close">${ic('x', 'h-4 w-4')}</button>
      </div>
      <div class="min-h-0 flex-1 space-y-3 overflow-y-auto p-3" data-p-msgs aria-live="polite"></div>
      <div class="shrink-0 border-t border-line p-3">
        <div class="flex items-end gap-2">
          <textarea rows="1" maxlength="1000" placeholder="${esc(opt.placeholder || 'Ask anything…')}" aria-label="Your question" class="max-h-28 min-h-[36px] min-w-0 flex-1 resize-none rounded-lg border border-line bg-card px-3 py-2 text-xs text-ink outline-none focus:border-brand"></textarea>
          <button type="button" class="btn-p h-9 disabled:opacity-50" data-p="send" aria-label="Send" disabled>${ic('send', 'h-3.5 w-3.5')}</button>
        </div>
        <p class="mt-1.5 text-[11px] text-mute">${demoMode ? 'Demo mode: answers come from the data on this page.' : 'AI can make mistakes. Check important numbers.'}</p>
      </div>`;
    document.body.append(scrim, panel);

    const msgs = panel.querySelector('[data-p-msgs]'), input = panel.querySelector('textarea'), send = panel.querySelector('[data-p="send"]');
    const scroll = () => { msgs.scrollTop = msgs.scrollHeight; };

    function welcome() {
      msgs.innerHTML = `<div class="rounded-xl bg-bg p-3 text-[13px]"><b>Hi, I'm ${esc(opt.title)}.</b> ${esc(opt.intro || '')}</div>
        <div class="flex flex-wrap gap-1.5">${(opt.chips || []).map((q) => `<button type="button" data-q="${esc(q)}" class="rounded-full border border-line px-2.5 py-1 text-left text-xs hover:border-brand hover:text-brand">${esc(q)}</button>`).join('')}</div>`;
    }
    function bubble(role, html) {
      const d = document.createElement('div');
      d.className = role === 'user' ? 'ml-8 rounded-xl bg-brand px-3 py-2 text-[13px] text-white' : 'mr-3 rounded-xl border border-line px-3 py-2 text-[13px]';
      d.innerHTML = html; msgs.append(d); scroll(); return d;
    }

    async function ask(question, o = {}) {
      question = String(question || '').trim();
      if (!question || busy) return;
      busy = true; send.disabled = true;
      if (!started) { msgs.innerHTML = ''; started = true; }
      bubble('user', esc(o.label || question));
      const wait = bubble('ai', '<span class="text-mute">Analysing your data…</span>');
      try {
        const answer = await A.ai.ask({ module: opt.module, question, data: opt.getData(), focus: o.focus || null, history });
        history.push({ role: 'user', text: question }, { role: 'ai', text: answer });
        wait.innerHTML = md(answer);
      } catch (e) {
        wait.className = 'mr-3 rounded-xl bg-[var(--redbg)] px-3 py-2 text-[13px] text-[var(--red)]';
        wait.textContent = e.message;
      }
      busy = false; send.disabled = !input.value.trim(); scroll();
    }

    function open() {
      scrim.classList.remove('hidden'); panel.classList.remove('translate-x-full'); panel.setAttribute('aria-hidden', 'false');
      setTimeout(() => input.focus(), 220);
    }
    function close() { scrim.classList.add('hidden'); panel.classList.add('translate-x-full'); panel.setAttribute('aria-hidden', 'true'); }

    panel.addEventListener('click', (e) => {
      const q = e.target.closest('[data-q]'); if (q) return ask(q.dataset.q);
      const b = e.target.closest('[data-p]'); if (!b) return;
      if (b.dataset.p === 'close') close();
      if (b.dataset.p === 'send') { const t = input.value; input.value = ''; input.style.height = 'auto'; ask(t); }
      if (b.dataset.p === 'clear' && !busy) { history.length = 0; started = false; welcome(); A.icons(); }
    });
    scrim.onclick = close;
    input.addEventListener('input', () => { send.disabled = busy || !input.value.trim(); input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 112) + 'px'; });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!send.disabled) send.click(); } });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.getAttribute('aria-hidden') === 'false') close(); });

    welcome(); A.icons();
    return { open, close, ask };
  }

  A.aiPanel = { create };
})();