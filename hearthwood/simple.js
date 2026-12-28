// Dashboard, simple version (28 Dec 2026). One week switcher drives every tab, each figure appears once,
// and "a family" always means the same thing: finished either quiz and left their details.
window.HW_SIMPLE = () => {
  const F = window.HW_FILES || {}, ALL = window.HW_ALL || [], $ = (id) => document.getElementById(id);
  const csv = (n) => (F[n] ? d3.csvParse(F[n]) : []), blank = (v) => v == null || v === '';
  const at = (d) => Date.parse(d + 'T00:00:00Z'), shift = (d, n) => new Date(at(d) + n * 864e5).toISOString().slice(0, 10);
  const nice = (d, o) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC', ...o});
  const span = (a, b) => (a === b ? nice(a) : a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)} to ${nice(b)}` : `${nice(a)} to ${nice(b)}`);
  const money = (v) => (v == null ? '—' : v >= 100 ? '£' + Math.round(v).toLocaleString('en-GB') : '£' + v.toFixed(2));
  const num = (v) => (v == null ? '—' : v.toLocaleString('en-GB')), pc = (v) => (v == null ? '—' : v.toFixed(1) + '%'), pc0 = (v) => (v == null ? '—' : Math.round(v) + '%');
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const day = (r) => String(r.joined).slice(0, 10), yes = (r) => r.confirmed === true || r.confirmed === 'true', rate = (a, b) => (b ? (100 * a) / b : null);
  const spendDay = new Map(csv('efficiency').filter((r) => !blank(r.spend)).map((r) => [r.day, +r.spend]));
  const vis = new Map(csv('visitors').map((r) => [r.day, r])), ads = csv('spend'), adWeeks = csv('adweeks');
  const last = [...spendDay.keys()].sort().pop(); if (!last) return;

  // the weeks: Monday to Sunday, newest first; a week still running is compared with the same days of the week before
  const FIRST = '2026-11-16', weeks = [];
  for (let m = FIRST; m <= last; m = shift(m, 7)) { const end = shift(m, 6) < last ? shift(m, 6) : last; weeks.unshift({mon: m, sun: shift(m, 6), days: d3.range((at(end) - at(m)) / 864e5 + 1).map((i) => shift(m, i))}); }
  const whole = weeks.filter((w) => w.days.length === 7);
  let W = weeks.find((w) => w.mon === window.HW_WEEK) || whole[0] || weeks[0];
  window.HW_WEEK = W.mon;
  const wi = weeks.indexOf(W), newest = W === (whole[0] || weeks[0]), days = W.days, prev = W.mon === FIRST ? null : days.map((d) => shift(d, -7));
  const label = span(days[0], days[days.length - 1]) + (days.length < 7 ? ' (so far)' : '');
  window.HW_DAYS = days;
  const sel = $('wk-sel'), go = (i) => { window.HW_WEEK = weeks[i].mon; window.HW_SIMPLE(); };
  sel.replaceChildren(...weeks.map((w, i) => { const o = el('option', span(w.days[0], w.days[w.days.length - 1]) + (w.days.length < 7 ? ' (so far)' : '')); o.value = i; o.selected = i === wi; return o; }));
  sel.onchange = () => go(+sel.value);
  $('wk-old').disabled = wi === weeks.length - 1; $('wk-new').disabled = wi === 0;
  $('wk-old').onclick = () => go(wi + 1); $('wk-new').onclick = () => go(wi - 1);
  $('wk-vs').textContent = prev ? `Compared with ${span(prev[0], prev[prev.length - 1])}` : 'The first full week, so there is nothing to compare';

  const sums = (ds) => {
    const S = new Set(ds), fam = ALL.filter((r) => S.has(day(r)));
    const full = (m, k) => ds.every((d) => m.has(d) && (!k || !blank(m.get(d)[k])));
    const spend = full(spendDay) ? d3.sum(ds, (d) => spendDay.get(d)) : null;
    const v = full(vis, 'visitors') ? d3.sum(ds, (d) => +vis.get(d).visitors) : null, o = full(vis, 'quiz_opened') ? d3.sum(ds, (d) => +vis.get(d).quiz_opened) : null;
    return {spend, visitors: v, open: v && o != null ? rate(o, v) : null, finish: o ? rate(fam.length, o) : null, families: fam.length,
      cost: spend != null && fam.length ? spend / fam.length : null, hot: fam.filter((r) => r.score === 'hot').length, confirmed: rate(fam.filter(yes).length, fam.length)};
  };
  const now = sums(days), was = prev ? sums(prev) : {}, life = ALL.filter((r) => day(r) <= last), lifeSpend = d3.sum(ads, (r) => +r.spend);
  const all = {spend: lifeSpend, families: life.length, cost: life.length ? lifeSpend / life.length : null, hot: life.filter((r) => r.score === 'hot').length, confirmed: rate(life.filter(yes).length, life.length)};
  const ROWS = [
    ['Families joined', 'families', num, 1, ''],
    ['Cost per family', 'cost', money, -1, 'All ad spend ÷ all families, free ones included'],
    ['Ad spend', 'spend', money, 0, ''],
    ['Hot families', 'hot', num, 1, ''],
    ['Visitors', 'visitors', num, 1, ''],
    ['Visitors who open the quiz', 'open', pc, 1, ''],
    ['Openers who join', 'finish', pc, 1, ''],
    ['Confirmed their email', 'confirmed', pc0, 1, newest ? 'Recent families may still confirm' : '']];
  const judge = (a, b, good) => {
    if (a == null || b == null || !b) return ['—', ''];
    const p = Math.round((a / b - 1) * 100), t = p === 0 ? 'No change' : `${p > 0 ? 'Up' : 'Down'} ${Math.abs(p)}%`;
    return [t, Math.abs(p) < 3 || !good ? 'flat' : p * good > 0 ? 'good' : 'bad'];
  };
  const tb = $('s-score'), worse = []; tb.replaceChildren();
  for (const [label, k, f, good, note] of ROWS) {
    const tr = tb.insertRow(), c = tr.insertCell(); c.append(el('span', label, 's-name')); if (note) c.append(el('small', note));
    const n = tr.insertCell(); n.className = 'num s-now'; n.textContent = f(now[k]);
    const [t, cls] = judge(now[k], was[k], good), g = tr.insertCell(); g.className = 'num'; g.append(el('span', t, 's-chip ' + cls));
    const w = tr.insertCell(); w.className = 'num s-was'; w.textContent = f(was[k]);
    const a = tr.insertCell(); a.className = 'num s-all'; a.textContent = f(all[k]);
    if (cls === 'bad') worse.push(label.toLowerCase());
  }
  const more = now.families > was.families, cheap = now.cost < was.cost, rest = worse.filter((x) => x !== 'families joined' && x !== 'cost per family');
  $('s-line').textContent = !prev ? 'The first full week of ads.'
    : (more ? (cheap ? 'More families joined, and each one cost less.' : 'More families joined, but each one cost more.') : cheap ? 'Fewer families joined, but each one cost less.' : 'Fewer families joined, and each one cost more.')
      + (rest.length ? ` Going the wrong way: ${rest.join(', ')}.` : ' Nothing else got worse.');

  // notes belong to the week they were written for
  const notes = csv('cro').filter((r) => r.week_to === W.sun);
  $('s-do').hidden = !notes.length;
  for (const [id, kind, lead] of [['n-work', 'work', 'Next: '], ['n-test', 'test', 'Watch: '], ['n-good', 'good', 'Next: ']])
    $(id).replaceChildren(...notes.filter((r) => r.kind === kind).map((r) => { const li = el('li'); li.append(el('b', r.title), el('p', r.note)); if (r.next) li.append(el('p', lead + r.next, 'cro-next')); return li; }));

  // one chart for every figure, by week or by day
  const drawTrend = () => {
    const by = window.HW_S_BY || 'week', cur = ROWS.find((m) => m[1] === (window.HW_S_M || 'families')), box = $('s-days');
    const btn = (t, on, f) => { const b = el('button', t); b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.onclick = f; return b; };
    $('s-pick').replaceChildren(...ROWS.map((m) => btn(m[0], m === cur, () => { window.HW_S_M = m[1]; drawTrend(); })));
    $('s-by').replaceChildren(...[['week', 'Weeks'], ['day', 'Days']].map(([k, t]) => btn(t, k === by, () => { window.HW_S_BY = k; drawTrend(); })));
    const wide = box.clientWidth - 36 || 600, narrow = wide < 560, H = 210, m = {t: 22, b: 26};
    const pts = by === 'week' ? weeks.slice(0, narrow ? 6 : 10).reverse().map((w) => ({k: w.mon, v: sums(w.days)[cur[1]], on: w === W, label: narrow ? nice(w.days[0]) : span(w.days[0], w.days[w.days.length - 1]), go: weeks.indexOf(w)}))
      : d3.range(narrow ? 14 : 28).map((i) => shift(days[days.length - 1], -i)).reverse().filter((d) => d >= '2026-11-13').map((d, i, a) => ({k: d, v: sums([d])[cur[1]], on: days.includes(d), label: (a.length - 1 - i) % (narrow ? 4 : 3) === 0 ? nice(d) : ''}));
    const f = cur[1] === 'spend' || (cur[1] === 'cost' && by === 'day') ? (v) => '£' + (cur[1] === 'cost' ? v.toFixed(1) : Math.round(v)) : by === 'day' && cur[2] === pc ? pc0 : cur[2];
    box.replaceChildren();
    const x = d3.scaleBand().domain(pts.map((p) => p.k)).range([0, wide]).padding(by === 'week' ? 0.3 : 0.2).align(0.5), y = d3.scaleLinear().domain([0, d3.max(pts, (p) => p.v) || 1]).range([H - m.b, m.t]);
    const svg = d3.select(box).append('svg').attr('width', '100%').attr('viewBox', `0 0 ${wide} ${H}`).attr('role', 'img').attr('aria-label', `${cur[0]} by ${by}`);
    const g = svg.selectAll('g').data(pts).join('g').style('cursor', (p) => (p.go != null ? 'pointer' : null)).on('click', (e, p) => { if (p.go != null) go(p.go); });
    g.append('rect').attr('x', (p) => x(p.k)).attr('width', x.bandwidth()).attr('y', 0).attr('height', H).style('fill', 'transparent');
    const has = g.filter((p) => p.v != null);
    has.append('rect').attr('x', (p) => x(p.k)).attr('width', x.bandwidth()).attr('y', (p) => y(p.v)).attr('height', (p) => y(0) - y(p.v)).attr('rx', 3).style('fill', (p) => (p.on ? '#1f3a2e' : '#a9c4b3'));
    has.append('text').attr('x', (p) => x(p.k) + x.bandwidth() / 2).attr('y', (p) => y(p.v) - 6).attr('text-anchor', 'middle').text((p) => f(p.v));
    g.append('text').attr('x', (p) => x(p.k) + x.bandwidth() / 2).attr('y', H - 8).attr('text-anchor', 'middle').text((p) => p.label);
  };
  drawTrend();

  // ads: the chosen week, then everything since launch
  const inW = new Set(days), meta = ads.filter((r) => r.channel === 'Meta ads'), key = (r) => (r.campaign || '') + '|' + r.ad;
  const wkSpend = new Map(adWeeks.filter((r) => r.week_to === W.sun).map((r) => [key(r), +r.spend]));
  const list = ads.map((r) => {
    const mine = ALL.filter((l) => key(l) === key(r)), wk = mine.filter((l) => inW.has(day(l))), tot = mine.filter((l) => day(l) <= r.through).length, s = wkSpend.get(key(r)) || 0, hot = wk.filter((l) => l.score === 'hot').length;
    const quiz2 = /^(launch_q2|bighouses|big_homes)/.test(r.campaign), bare = r.ad_name.replace(/ · (carousel|video)/, '').replace(/ \(.*\)/, '').replace(/^(Quiz 2|Reserve) · /, ''), n = bare.match(/Ad (\d) · v(\d)$/), idea = n && !/Christmas/.test(bare) && {1: 'After school', 2: 'Childhood to remember', 3: 'School walk', 9: 'Weekends'}[n[1]];
    const name = (/^Leics/.test(bare) ? 'Leics and Warks: ' : '') + (idea ? (/^Leics/.test(bare) ? idea.toLowerCase() : idea) : /^Cost/.test(bare) ? 'The whole cost' : bare.replace(/ · v\d$/, '').replace(/^Christmas Ad \d · /, 'Christmas: ').replace(/^(Reel|Top towns|Big houses|Big homes|Areas) · /, '$1: '));
    const small = `Quiz ${quiz2 ? 2 : 1}${n && !/Christmas/.test(bare) ? ` · Ad ${n[1]} v${n[2]}` : (bare.match(/ · (v\d)$/) || [])[1] ? ' · ' + bare.match(/ · (v\d)$/)[1] : ''}`;
    const pw = mine.filter((l) => prev && prev.includes(day(l))).length, ps = prev ? +(adWeeks.find((x) => x.week_to === shift(W.sun, -7) && key(x) === key(r)) || {}).spend || 0 : 0;
    return {name, small, was: ps >= 5 && pw >= 5 ? ps / pw : null, on: r.status === 'On', s, f: wk.length, hot, c: s && wk.length ? s / wk.length : null, ch: s && hot ? s / hot : null, spend: +r.spend, fam: tot, cost: tot ? +r.spend / tot : null};
  });
  const sW = d3.sum(list, (a) => a.s), fW = d3.sum(list, (a) => a.f), avg = fW ? sW / fW : null, known = wkSpend.size > 0;
  const shown = list.filter((a) => a.s >= 5).sort((a, b) => b.s - a.s), barely = list.filter((a) => a.on && a.s < 5);
  $('a-line').textContent = known ? `Each family who came straight from an ad cost ${money(avg)}. The Overview figure is lower because it also counts families who found us for free.` : 'Spend for each ad is added once the week is over.';
  const verdict = (a) => (!a.f && a.s >= avg * 4 ? ['No families', 'bad'] : a.f < 5 ? ['Too few to judge', 'flat'] : a.c <= avg * 0.9 ? ['Good value', 'good'] : a.c <= avg * 1.5 ? ['About average', 'flat'] : ['Expensive', 'bad']);
  const cells = (tr, vals, strong) => vals.forEach((t, i) => { const c = tr.insertCell(); c.className = 'num' + (i === strong ? ' s-now' : ''); c.textContent = t; });
  const A = $('a-on'); A.replaceChildren(); $('a-tab').hidden = !known;
  for (const a of shown) { const tr = A.insertRow(), v = verdict(a), c = tr.insertCell(); c.append(el('span', a.name, 's-name'), el('small', a.small + (a.on ? '' : ' · now off'))); tr.insertCell().append(el('span', v[0], 's-chip ' + v[1])); cells(tr, [money(a.c), a.f, money(a.s), a.hot, money(a.ch)], 0); if (a.was && a.c) tr.cells[2].append(el('small', 'was ' + money(a.was))); }
  $('a-barely').textContent = newest && barely.length ? `Switched on, but Meta barely showed them: ${barely.map((a) => `${a.name} (${a.small})`).join(', ')}.` : '';
  const O = $('a-all'); O.replaceChildren();
  for (const a of list.filter((x) => x.spend >= 1).sort((x, y) => y.spend - x.spend)) { const tr = O.insertRow(); const c = tr.insertCell(); c.append(el('span', a.name), el('small', a.small + (a.on ? '' : ' · off'))); cells(tr, [money(a.cost), a.fam, money(a.spend)], 0); }

  // the two quizzes; opens and joins come from PostHog, which has them for each quiz
  const Q = $('w-quiz'), ph = csv('conversion').filter((r) => r.kind === 'week'); Q.replaceChildren();
  const q = (k, ds, mon) => {
    const S = new Set(ds), w = ALL.filter((r) => r.quiz === k && S.has(day(r))), sun = shift(mon, 6), mine = new Set(meta.filter((r) => /^(launch_q2|bighouses|big_homes)/.test(r.campaign) === (k === '2')).map(key));
    const sp = d3.sum(adWeeks.filter((r) => r.week_to === sun && mine.has(key(r))), (r) => +r.spend), af = w.filter((r) => mine.has(key(r))).length, p = ph.find((r) => r.quiz === k && r.key === mon);
    return {f: w.length, cost: sp && af ? sp / af : null, open: p && +p.n1 >= 40 ? rate(+p.n2, +p.n1) : null, join: p && +p.n2 >= 20 ? rate(+p.n4, +p.n2) : null, hot: rate(w.filter((r) => r.score === 'hot').length, w.length), conf: rate(w.filter(yes).length, w.length)};
  };
  const N = {'1': q('1', days, W.mon), '2': q('2', days, W.mon)}, P = prev ? {'1': q('1', prev, shift(W.mon, -7)), '2': q('2', prev, shift(W.mon, -7))} : {'1': {}, '2': {}};
  for (const [l, k, f, good, note] of [['Families joined', 'f', num, 1], ['Cost per family from its ads', 'cost', money, -1], ['Visitors who open the quiz', 'open', pc0, 1, 'Visitors who accept cookies'], ['Openers who join', 'join', pc0, 1, 'Visitors who accept cookies'], ['Hot families', 'hot', pc0, 1], ['Confirmed their email', 'conf', pc0, 1]]) {
    const tr = Q.insertRow(), h = tr.insertCell(); h.append(el('span', l, 's-name')); if (note) h.append(el('small', note));
    for (const z of ['1', '2']) { const c = tr.insertCell(), j = judge(N[z][k], P[z][k], good); c.className = 'num s-now'; c.append(document.createTextNode(f(N[z][k]))); if (j[1]) c.append(el('small', j[0], 's-' + j[1])); }
  }
  // families: everyone, or only the chosen week
  $('f-week').textContent = `Joined ${label}`;
  document.querySelectorAll('[data-fam]').forEach((b) => { b.setAttribute('aria-pressed', String((window.HW_FAM || 'all') === b.dataset.fam)); b.onclick = () => { window.HW_FAM = b.dataset.fam; window.HW_SIMPLE(); }; });
  window.HW_SET_QUIZ(window.HW_QUIZ || 'all', true); window.HW_RENDER();
  $('foot-date').textContent = nice(last);
  try { window.HW_IG(); } catch (e) { console.error(e); }
};
// tabs
window.HW_TABS = () => {
  const T = [...document.querySelectorAll('[role=tab]')];
  const show = (id, focus) => {
    if (!T.some((t) => t.dataset.tab === id)) id = 'overview';
    T.forEach((t) => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    document.querySelectorAll('[role=tabpanel]').forEach((p) => { p.hidden = p.id !== 'tab-' + id; });
    window.HW_TAB = id; window.HW_SIMPLE();
  };
  const to = (t, focus) => { history.replaceState(null, '', '#' + t.dataset.tab); show(t.dataset.tab, focus); };
  T.forEach((t, i) => { t.onclick = () => to(t); t.onkeydown = (e) => { const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (n) to(T[(i + n + T.length) % T.length], true); }; });
  show(location.hash.slice(1) || 'overview');
  let r; window.addEventListener('resize', () => { clearTimeout(r); r = setTimeout(window.HW_SIMPLE, 160); });
};
