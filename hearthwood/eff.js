// Cost per family: the last 7 days against the 7 before (added 28 Dec 2026)
dash.calc('eff', {
  inputs: ['efficiency'],
  title: 'Cost per family, last 7 days against the 7 before',
  description: 'Meta spend divided by every founding family who joined in the same days: both quizzes, free ones included. Empty until there are 14 days in a row.',
  fn: (efficiency) => {
    const days = efficiency.filter((r) => r.day && r.spend != null)
      .map((r) => ({day: r.day, spend: +r.spend, families: (+r.families_q1 || 0) + (+r.families_q2 || 0)}))
      .sort((a, b) => (a.day < b.day ? -1 : 1));
    const at = (s) => Date.parse(s + 'T00:00:00Z') / 864e5;
    // totals for the 7 days ending at row i, only if none is missing
    const week = (i) => {
      if (i < 6 || at(days[i].day) - at(days[i - 6].day) !== 6) return null;
      const w = days.slice(i - 6, i + 1), spend = w.reduce((a, r) => a + r.spend, 0), families = w.reduce((a, r) => a + r.families, 0);
      return families && spend ? {from: w[0].day, to: w[6].day, spend, families, cost: spend / families} : null;
    };
    const n = days.length - 1, now = week(n), before = week(n - 7);
    if (!now || !before || at(now.from) - at(before.to) !== 1) return [];
    const nice = (s) => new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'});
    const pct = (a, b) => Math.round((a / b - 1) * 100);
    const word = (p) => (p === 0 ? 'the same as' : `${Math.abs(p)}% ${p < 0 ? 'lower' : 'higher'} than`);
    const chg = (p) => (p === 0 ? 'no change' : `${p > 0 ? 'up' : 'down'} ${Math.abs(p)}%`);
    const costPct = pct(now.cost, before.cost);
    return [{
      cost_pct: costPct, change: word(costPct), cost: '£' + now.cost.toFixed(2), cost_before: '£' + before.cost.toFixed(2),
      families: now.families, families_before: before.families, families_change: chg(pct(now.families, before.families)),
      spend: '£' + Math.round(now.spend), spend_before: '£' + Math.round(before.spend), spend_change: chg(pct(now.spend, before.spend)),
      dates: `${nice(now.from)} to ${nice(now.to)}`, dates_before: `${nice(before.from)} to ${nice(before.to)}`
    }];
  }
});
['change', 'cost', 'cost_before', 'families', 'families_before', 'families_change', 'spend', 'spend_before', 'spend_change', 'dates', 'dates_before'].forEach((f) => {
  dash.draw('eff-' + f.replace('_', '-'), (el) => {
    const d = dash.data('eff');
    el.textContent = d.status === 'ok' && d.data && d.data[0] ? String(d.data[0][f]) : '—';
  });
});
