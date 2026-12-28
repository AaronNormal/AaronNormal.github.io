// CRO notes: what is going well and what needs work and what to test this week (added 28 Dec 2026)
[['cro-good', 'good', 'Next: '], ['cro-work', 'work', 'Next: '], ['cro-test', 'test', 'Watch: ']].forEach(([name, kind, lead]) => dash.draw(name, (el) => {
  const d = dash.data('cro');
  el.replaceChildren();
  for (const r of d.status === 'ok' ? d.data.filter((x) => x.kind === kind) : []) {
    const li = document.createElement('li'), b = document.createElement('b'), p = document.createElement('p');
    b.textContent = r.title; p.textContent = r.note; li.append(b, p);
    if (r.next) { const n = document.createElement('p'); n.className = 'cro-next'; n.textContent = lead + r.next; li.append(n); }
    el.append(li);
  }
}));
dash.draw('cro-week', (el) => {
  const d = dash.data('cro'), t = d.status === 'ok' && d.data[0] ? d.data[0].week_to : null;
  el.textContent = t ? new Date(t + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'}) : '—';
});
