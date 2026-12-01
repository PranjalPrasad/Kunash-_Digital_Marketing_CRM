/* Campaigns page: connects the AI panel to campaign data.
   Adds the "Ask AI" header button and an "AI insights" button inside the campaign details popup.
   Load after campaigns.js and the js/ai/* files. */
(function () {
  const A = window.AdDesk;
  if (!A.aiPanel || typeof A.campaignsData !== 'function') return;

  /* Only the fields the AI needs, in the shape the backend will receive later */
  function getData() {
    const { rows, today } = A.campaignsData();
    return {
      today,
      campaigns: rows.map((c) => ({
        id: c.id, name: c.name, client: c.client, platform: c.platform, objective: c.objective, status: c.status,
        budget: c.budget, spent: c.spent, leads: c.leads, start: c.start, end: c.end,
        budgetUsedPercent: c.budget ? Math.round((c.spent / c.budget) * 100) : 0,
        costPerLead: c.leads ? Math.round(c.spent / c.leads) : null,
        creatives: {
          approved: c.creatives.filter((x) => x.s === 'ok').length,
          waitingForClient: c.creatives.filter((x) => x.s === 'wait').length,
          outdated: c.creatives.filter((x) => x.s === 'out').length,
          changesRequested: c.creatives.filter((x) => x.s === 'chg').length,
        },
        brief: (c.brief || '').slice(0, 200),
      })),
    };
  }

  const ai = A.aiPanel.create({
    module: 'campaigns',
    title: 'Campaign AI',
    subtitle: 'Ask about spend, leads and performance',
    intro: 'Ask me about the campaigns on this page: spend, leads, cost per lead and what needs attention.',
    placeholder: 'Ask about your campaigns…',
    chips: [
      'Which campaigns need attention?',
      'Which campaign has the lowest cost per lead?',
      'Where is budget being wasted?',
      'Summarise performance by client',
    ],
    getData,
  });

  document.addEventListener('click', (e) => { if (e.target.closest('[data-ai-open]')) ai.open(); });

  /* "AI insights" button inside the campaign details popup */
  new MutationObserver(() => {
    const d = document.getElementById('detail');
    if (!d || d.dataset.aiDone || !d.dataset.cid) return;
    d.dataset.aiDone = '1';
    const close = d.querySelector('[data-close]'); if (!close) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn-o'; btn.innerHTML = '<i data-lucide="sparkles" class="h-3.5 w-3.5"></i>AI insights';
    btn.onclick = () => {
      const id = +d.dataset.cid, name = (d.querySelector('h2') || {}).textContent || 'campaign';
      close.click(); ai.open();
      ai.ask(`Analyse the campaign "${name}"`, { focus: { id }, label: `AI insights: ${name}` });
    };
    close.parentElement.insertBefore(btn, close);
    A.icons();
  }).observe(document.body, { childList: true });
})();