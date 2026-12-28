// Conversion week by week: 7-day blocks counted back from the last full day (added 28 Dec 2026)
dash.calc('conv', {
  inputs: ['efficiency', 'visitors'],
  title: 'Conversion week by week',
  description: 'Seven-day blocks back from the last saved day. Visitors and quiz opens are from Plausible, families from the sign-up database (both quizzes). A week with any day missing is left out.',
  fn: (efficiency, visitors) => {
    const V = new Map(visitors.filter((r) => r.visitors != null && r.quiz_opened != null).map((r) => [r.day, r]));
    const F = new Map(efficiency.filter((r) => r.day).map((r) => [r.day, (+r.families_q1 || 0) + (+r.families_q2 || 0)]));
    const last = [...F.keys()].filter((d) => V.has(d)).sort().pop();
    if (!last) return [];
    const back = (n) => new Date(Date.parse(last + 'T00:00:00Z') - n * 864e5).toISOString().slice(0, 10);
    const nice = (s) => new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'});
    const p1 = (a, b) => (b ? (a / b * 100).toFixed(1) + '%' : '—');
    const out = [];
    for (let w = 0; w < 6; w++) {
      const ds = d3.range(7).map((i) => back(w * 7 + i));
      if (!ds.every((d) => V.has(d) && F.has(d))) continue;
      const v = d3.sum(ds, (d) => +V.get(d).visitors), o = d3.sum(ds, (d) => +V.get(d).quiz_opened), f = d3.sum(ds, (d) => F.get(d));
      out.push({week: `${ds[6].slice(0, 7) === ds[0].slice(0, 7) ? +ds[6].slice(8) : nice(ds[6])} to ${nice(ds[0])}`, visitors: v, opened: p1(o, v), openers_join: p1(f, o), families: f, visitors_join: p1(f, v)});
    }
    return out;
  }
});
dash.draw('conv-rows', (tb) => {
  const d = dash.data('conv');
  tb.replaceChildren();
  for (const r of d.status === 'ok' && d.data ? d.data : []) {
    const tr = document.createElement('tr');
    ['week', 'visitors_join', 'opened', 'openers_join', 'visitors', 'families'].forEach((k, i) => {
      const td = document.createElement('td');
      if (i) td.className = 'num'; else td.style.whiteSpace = 'nowrap';
      if (k === 'visitors_join') td.className = 'num strong';
      td.textContent = typeof r[k] === 'number' ? r[k].toLocaleString('en-GB') : r[k];
      tr.append(td);
    });
    tb.append(tr);
  }
});
