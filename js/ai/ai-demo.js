/* Demo answers for the Campaigns AI. Used only while AI_CONFIG.MODE is "demo".
   It works out real numbers from the campaign data on the page, so the screen behaves like the final product.
   Delete this file when MODE is "live" for good. */
(function () {
  const A = window.AdDesk; A.aiDemo = A.aiDemo || {};

  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const has = (q, words) => words.some((w) => q.includes(w));
  const sum = (rows, k) => rows.reduce((t, c) => t + (c[k] || 0), 0);
  const cpl = (c) => (c.leads ? c.spent / c.leads : null);
  const day = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 86400000;
  const table = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}`;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  const stale = (c) => c.creatives.outdated;
  const notApproved = (c) => c.creatives.waitingForClient + c.creatives.changesRequested;

  function portfolioCpl(rows) {
    const live = rows.filter((c) => c.leads > 0);
    return live.length ? sum(live, 'spent') / sum(live, 'leads') : null;
  }

  /* ---- Individual answers ---- */
  function attention(rows) {
    const out = [];
    rows.forEach((c) => {
      const why = [];
      if (c.status === 'Active' && c.budgetUsedPercent >= 90) why.push(`${c.budgetUsedPercent}% of the budget is already used`);
      if (c.status === 'Active' && stale(c)) why.push(`${plural(stale(c), 'creative')} outdated (price changed), so the ad may show a wrong offer`);
      if (c.status === 'Paused') why.push('paused, so it is not generating leads');
      if (['Draft', 'Pending approval', 'Scheduled'].includes(c.status)) {
        if (!c.creatives.approved && !notApproved(c) && !stale(c)) why.push('no creatives added yet');
        if (notApproved(c)) why.push(`${plural(notApproved(c), 'creative')} not approved by the client`);
        if (stale(c)) why.push(`${plural(stale(c), 'creative')} outdated`);
      }
      if (why.length) out.push(`- **${c.name}** (${c.client}): ${why.join('; ')}.`);
    });
    return out.length
      ? `${plural(out.length, 'campaign')} need attention:\n\n${out.join('\n')}\n\n**Suggested next step:** fix the live campaigns with outdated creatives first, because they are spending money on the wrong offer.`
      : 'Nothing urgent right now. All live campaigns are within budget and use approved creatives.';
  }

  function costPerLead(rows) {
    const list = rows.filter((c) => c.leads > 0).sort((a, b) => cpl(a) - cpl(b));
    if (!list.length) return 'No campaign has generated leads yet, so cost per lead cannot be calculated.';
    const best = list[0], worst = list[list.length - 1];
    return `${table(['Campaign', 'Client', 'Spent', 'Leads', 'Cost per lead'],
      list.map((c) => [c.name, c.client, inr(c.spent), c.leads, inr(cpl(c))]))}\n\n- **Lowest cost per lead:** ${best.name} at ${inr(cpl(best))}.\n- **Highest:** ${worst.name} at ${inr(cpl(worst))}.\n- **Overall average:** ${inr(portfolioCpl(rows))} per lead.`;
  }

  function waste(rows) {
    const avg = portfolioCpl(rows), out = [];
    rows.forEach((c) => {
      if (!c.spent) return;
      if (!c.leads) out.push(`- **${c.name}** has spent ${inr(c.spent)} with no leads. Review targeting and creatives.`);
      else if (avg && cpl(c) > avg * 1.3) out.push(`- **${c.name}** costs ${inr(cpl(c))} per lead, about ${Math.round((cpl(c) / avg - 1) * 100)}% above the average of ${inr(avg)}. Test new creatives or narrow the audience.`);
      if (c.status === 'Active' && stale(c)) out.push(`- **${c.name}** is still running with ${plural(stale(c), 'outdated creative')}. Replace them before spending more.`);
    });
    return out.length ? `Possible budget waste:\n\n${out.join('\n')}` : 'No obvious waste found. Spend and leads look balanced across campaigns.';
  }

  function byClient(rows) {
    const map = new Map();
    rows.forEach((c) => { const g = map.get(c.client) || { n: 0, spent: 0, leads: 0 }; g.n++; g.spent += c.spent; g.leads += c.leads; map.set(c.client, g); });
    const list = [...map].sort((a, b) => b[1].spent - a[1].spent);
    return table(['Client', 'Campaigns', 'Spent', 'Leads', 'Cost per lead'],
      list.map(([n, g]) => [n, g.n, inr(g.spent), g.leads, g.leads ? inr(g.spent / g.leads) : '-']));
  }

  function topLeads(rows) {
    const list = [...rows].sort((a, b) => b.leads - a.leads).slice(0, 5).filter((c) => c.leads);
    return list.length ? table(['Campaign', 'Client', 'Leads', 'Platform'], list.map((c) => [c.name, c.client, c.leads, c.platform])) : 'No leads have been generated yet.';
  }

  function totals(rows) {
    const avg = portfolioCpl(rows), active = rows.filter((c) => c.status === 'Active').length;
    return `- **Campaigns:** ${rows.length} (${active} active)\n- **Total budget:** ${inr(sum(rows, 'budget'))}\n- **Total spent:** ${inr(sum(rows, 'spent'))} (${Math.round((sum(rows, 'spent') / (sum(rows, 'budget') || 1)) * 100)}% of budget)\n- **Total leads:** ${sum(rows, 'leads').toLocaleString('en-IN')}\n- **Average cost per lead:** ${avg ? inr(avg) : '-'}`;
  }

  /* ---- Single campaign analysis ("AI insights" button) ---- */
  function analyse(c, rows, today) {
    const avg = portfolioCpl(rows), pts = [], act = [];
    pts.push(`- **Status:** ${c.status} on ${c.platform}, objective ${c.objective}.`);
    pts.push(`- **Budget:** ${inr(c.spent)} spent of ${inr(c.budget)} (${c.budgetUsedPercent}%).`);
    if (c.leads) {
      const diff = avg ? Math.round((cpl(c) / avg - 1) * 100) : 0;
      pts.push(`- **Leads:** ${c.leads} at ${inr(cpl(c))} each${avg ? `, ${Math.abs(diff)}% ${diff <= 0 ? 'lower' : 'higher'} than the average of ${inr(avg)}` : ''}.`);
      const done = c.status === 'Completed';
      if (avg && diff > 30) act.push(done ? 'Cost per lead was high. Use new creatives or tighter targeting when this client runs the next campaign.' : 'Cost per lead is high. Test new creatives or tighten the audience.');
      if (avg && diff < -10) act.push(done ? 'This was a cheap source of leads. Reuse the same approach in the next campaign.' : 'This is one of your cheapest sources of leads. Consider moving some budget here.');
    } else if (c.spent) { pts.push('- **Leads:** none yet despite spend.'); act.push('Check targeting, landing page and creatives, since spend is not turning into leads.'); }
    else pts.push('- **Leads:** campaign has not started spending yet.');

    if (c.status === 'Active' && c.start && c.end) {
      const el = (day(today) - day(c.start)) / Math.max(1, day(c.end) - day(c.start)), used = c.budgetUsedPercent / 100;
      const e = Math.max(0, Math.min(1, el));
      if (used - e > 0.15) { pts.push(`- **Pacing:** spending faster than time (${Math.round(used * 100)}% of budget in ${Math.round(e * 100)}% of the schedule).`); act.push('Budget may run out before the end date. Lower the daily cap or extend the budget.'); }
      else if (e - used > 0.25) { pts.push(`- **Pacing:** spending slower than planned (${Math.round(used * 100)}% of budget in ${Math.round(e * 100)}% of the schedule).`); act.push('Budget is under-used. Check if ads are limited by audience size or bids.'); }
      else pts.push('- **Pacing:** spend is on track with the schedule.');
    }
    if (stale(c)) { pts.push(`- **Creatives:** ${plural(stale(c), 'creative')} outdated.`); act.unshift('Replace outdated creatives with the new price or offer.'); }
    if (notApproved(c)) { pts.push(`- **Creatives:** ${plural(notApproved(c), 'creative')} waiting for client approval.`); act.push('Follow up with the client to approve pending creatives.'); }
    if (c.status === 'Paused') act.push('Resume the campaign once the reason for pausing is resolved.');
    if (!act.length) act.push('No changes needed right now. Keep monitoring cost per lead weekly.');
    return `**${c.name}** (${c.client})\n\n${pts.join('\n')}\n\n**Next actions:**\n${act.slice(0, 3).map((a, i) => `${i + 1}. ${a}`).join('\n')}`;
  }

  /* ---- Entry point ---- */
  A.aiDemo.campaigns = function (question, data, focus) {
    const rows = data.campaigns, q = question.toLowerCase();
    if (!rows.length) return 'There are no campaigns to analyse yet.';
    if (focus) { const c = rows.find((x) => x.id === focus.id); if (c) return analyse(c, rows, data.today); }
    if (has(q, ['attention', 'risk', 'problem', 'issue', 'urgent', 'dhyan', 'dikkat'])) return attention(rows);
    if (has(q, ['waste', 'wast', 'underperform', 'kharab', 'bekar'])) return waste(rows);
    if (has(q, ['cost per lead', 'cpl', 'cheapest', 'lowest', 'sasta', 'efficient'])) return costPerLead(rows);
    if (has(q, ['client'])) return byClient(rows);
    if (has(q, ['most leads', 'top', 'best', 'highest lead', 'zyada lead'])) return topLeads(rows);
    if (has(q, ['total', 'overall', 'summary', 'summarise', 'summarize', 'how many', 'kitne', 'spend', 'budget'])) return totals(rows);
    return `I'm running in **demo mode**, so I can answer a set of campaign questions from the data on this page:\n\n- Which campaigns need attention?\n- Which campaign has the lowest cost per lead?\n- Where is budget being wasted?\n- Summarise performance by client\n- Which campaigns generated the most leads?\n- What is our total spend and leads?\n\nOpen a campaign and tap **AI insights** for a full analysis.`;
  };
})();