// Hearthwood dashboard page, 28 Dec 2026. The same file runs on mockups94 and in the Claude copy.
// One week switcher drives every tab. A family is anyone who finished either quiz; both quizzes always count together.
(() => {
  const LISTS = ['ages', 'childhood', 'priorities', 'rooms', 'worry', 'adults_love', 'kids_love'];
  dash.loader('leads', {
    description: "Takes the rows out of the database tool's wrapped text answer.",
    fn: ({answer}) => {
      const t = typeof answer === 'string' ? answer : (answer && typeof answer.result === 'string' ? answer.result : null);
      if (t == null) { if (Array.isArray(answer)) return answer; throw new Error('Unexpected answer from the database'); }
      const start = t.indexOf('\n<untrusted-data-'); if (start < 0) throw new Error(t.slice(0, 300));
      const open = t.indexOf('>', start) + 1;
      return JSON.parse(t.slice(open, t.indexOf('</untrusted-data-', open)).trim()).map((r) => {
        const o = {...r};
        for (const k of LISTS) { let v = o[k]; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = [v]; } } o[k] = Array.isArray(v) ? v.join(' | ') : null; }
        return o;
      });
    }
  });

  // ---------- small helpers ----------
  const S = {tab: 'overview', wk: null, m: 'families', sm: 'follows', pf: 'both', ads: 'week', quiz: '1', who: 'all', q: 'all', site: null, topic: '0'};
  const rows = (id) => { const d = dash.data(id); return d.status === 'ok' && Array.isArray(d.data) ? d.data : null; };
  const waiting = (ids) => { for (const id of ids) { const s = dash.data(id).status; if (s !== 'ok') return s === 'error' ? 'This part didn’t load. Refresh the page to try again.' : 'Loading…'; } return ''; };
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const btn = (text, act, val, on, cls) => { const b = el('button', text, cls); b.type = 'button'; b.dataset.act = act; b.dataset.val = val; if (on != null) b.setAttribute('aria-pressed', String(on)); return b; };
  const at = (d) => Date.parse(d + 'T00:00:00Z'), shift = (d, n) => new Date(at(d) + n * 864e5).toISOString().slice(0, 10);
  const nice = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'}).replace('Sept', 'Sep');
  const span = (a, b) => (a === b ? nice(a) : a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)} to ${nice(b)}` : `${nice(a)} to ${nice(b)}`);
  const ends = (ds) => span(ds[0], ds[ds.length - 1]);
  const money = (v) => (v == null ? '—' : v >= 100 ? '£' + Math.round(v).toLocaleString('en-GB') : '£' + v.toFixed(2));
  const num = (v) => (v == null ? '—' : Math.round(v).toLocaleString('en-GB')), pc1 = (v) => (v == null ? '—' : v.toFixed(1) + '%'), pc0 = (v) => (v == null ? '—' : Math.round(v) + '%'), one = (v) => (v == null ? '—' : v.toFixed(1));
  const rate = (a, b) => (b ? (100 * a) / b : null), sum = (a, f) => a.reduce((t, x) => t + (+f(x) || 0), 0), blank = (v) => v == null || v === '';
  const arr = (v) => (Array.isArray(v) ? v : v ? String(v).split(' | ').filter(Boolean) : []);
  const day = (r) => String(r.joined).slice(0, 10), yes = (r) => r.confirmed === true || r.confirmed === 'true', hot = (r) => r.score === 'hot';
  const RICH = new Set(['£900,000 to £1.2 million', '£1.2 million to £1.5 million', '£1.5 million to £2 million', '£2 million to £3 million', 'Over £3 million']);
  const perfect = (r) => (r.school_now === 'Independent school' || r.school_now === 'A mix of both') && RICH.has(r.budget);
  const names = [];
  const draw = (name, needs, fn) => { names.push(name); dash.draw(name, (e) => {
    const w = waiting(needs);
    if (w) { if (/^(TBODY|THEAD|SELECT)$/.test(e.tagName)) e.replaceChildren(); else e.textContent = /^(H1|H2|SPAN|A)$/.test(e.tagName) ? '—' : w; return; }
    fn(e);
  }); };
  const again = () => names.forEach((n) => dash.draw(n));

  // ---------- weeks ----------
  const FIRST = '2026-11-16';
  const weeks = () => {
    const last = rows('efficiency').filter((r) => !blank(r.spend)).map((r) => r.day).sort().pop(), out = [];
    for (let m = FIRST; m <= last; m = shift(m, 7)) { const end = shift(m, 6) < last ? shift(m, 6) : last, n = (at(end) - at(m)) / 864e5 + 1; out.push({mon: m, sun: shift(m, 6), days: Array.from({length: n}, (_, i) => shift(m, i))}); }
    return out;
  };
  const chosen = (ws) => ws.find((w) => w.mon === S.wk) || ws.filter((w) => w.days.length === 7).pop() || ws[ws.length - 1];
  const before = (ds) => ds.map((d) => shift(d, -7));
  const BASE = ['leads', 'efficiency', 'visitors', 'spend'];
  const figures = (ds) => {
    const D = new Set(ds), fam = rows('leads').filter((r) => D.has(day(r)));
    const eff = new Map(rows('efficiency').map((r) => [r.day, r])), vis = new Map(rows('visitors').map((r) => [r.day, r]));
    const add = (m, k) => (ds.length && ds.every((d) => m.has(d) && !blank(m.get(d)[k])) ? sum(ds, (d) => m.get(d)[k]) : null);
    const spend = add(eff, 'spend'), v = add(vis, 'visitors'), o = add(vis, 'quiz_opened'), n = fam.length, p = fam.filter(perfect).length;
    return {families: n, spend, cost: spend != null && n ? spend / n : null, perfect: p, pcost: spend != null && p ? spend / p : null, hot: fam.filter(hot).length, visitors: v,
      open: v && o != null ? rate(o, v) : null, finish: o ? rate(n, o) : null, confirmed: rate(fam.filter(yes).length, n),
      base: {families: [n], cost: [n], perfect: [p], pcost: [p], hot: [fam.filter(hot).length], open: [o, v], finish: [n, o == null ? null : Math.max(o, n)], confirmed: [fam.filter(yes).length, n]}};
  };
  const launch = (last) => {
    const fam = rows('leads').filter((r) => day(r) <= last), spend = sum(rows('spend'), (r) => r.spend), p = fam.filter(perfect).length;
    return {families: fam.length, spend, cost: spend / fam.length, perfect: p, pcost: spend / p, hot: fam.filter(hot).length, confirmed: rate(fam.filter(yes).length, fam.length)};
  };
  // key, name, number style, good direction (1 up, -1 down, 0 neither), what it means
  const ROWS = [
    ['families', 'Families joined', num, 1, 'Finished either quiz'], ['cost', 'Cost per family', money, -1, 'Ad spend divided by all families'], ['spend', 'Ad spend', money, 0, 'All ads together'],
    ['perfect', 'Perfect families', num, 1, 'Private school and £900k or more'], ['pcost', 'Cost per perfect family', money, -1, 'Ad spend divided by perfect families'], ['hot', 'Hot families', num, 1, 'Can afford it and mostly work from home'],
    ['visitors', 'Website visitors', num, 0, 'Different people each day'], ['open', 'Visitors who open a quiz', pc1, 1, 'Out of all visitors'], ['finish', 'Openers who join', pc1, 1, 'Out of everyone who opens a quiz'], ['confirmed', 'Confirmed their email', pc0, 1, 'Out of families who joined']];
  const SOC = [['follows', 'New followers', num, 1, 'People who followed us'], ['views', 'Views', num, 1, 'Times our posts were seen'], ['visits', 'Profile visits', num, 1, 'People who opened our page'], ['link_clicks', 'Link clicks', num, 1, 'Taps through to the website'], ['per1k', 'Followers per 1,000 views', one, 1, 'How well views turn into followers'], ['clicks1k', 'Clicks per 1,000 views', one, 1, 'How well views turn into website visits']];
  const social = (ds) => {
    const D = new Set(ds), r = rows('social').filter((x) => D.has(x.date) && (S.pf === 'both' || x.platform === S.pf)); if (!r.length) return {};
    const t = (k) => (r.some((x) => !blank(x[k])) ? sum(r, (x) => x[k]) : null), v = t('views');
    return {follows: t('follows'), views: v, visits: t('visits'), link_clicks: t('link_clicks'), per1k: v ? (1000 * t('follows')) / v : null, clicks1k: v ? (1000 * t('link_clicks')) / v : null,
      base: {follows: [t('follows')], views: [t('views')], visits: [t('visits')], link_clicks: [t('link_clicks')], per1k: [t('follows'), v], clicks1k: [t('link_clicks'), v]}};
  };
  const wholeDays = () => { const bad = new Set(rows('social').filter((r) => r.partial === 'yes').map((r) => r.date)); return new Set(rows('social').map((r) => r.date).filter((d) => !bad.has(d))); };

  // ---------- week by week table ----------
  // An arrow means the change is at least 10% and too big to be chance (about 9 in 10 sure). base: [n] for a count or a cost, [hits, out of] for a share.
  const real = (p, x, y) => {
    if (Math.abs(p) < 10 || !x || !y || x.some((v) => v == null) || y.some((v) => v == null)) return false;
    if (x.length === 1) return x[0] + y[0] >= 20 && Math.abs(Math.log(Math.max(x[0], 0.5) / Math.max(y[0], 0.5))) / Math.sqrt(1 / Math.max(x[0], 1) + 1 / Math.max(y[0], 1)) >= 1.64;
    const q = (x[0] + y[0]) / (x[1] + y[1]); return x[1] >= 20 && y[1] >= 20 && Math.abs(x[0] / x[1] - y[0] / y[1]) / Math.sqrt(Math.max(q * (1 - q), 1e-9) * (1 / x[1] + 1 / y[1])) >= 1.64;
  };
  const costReal = (p, a, b, x, y) => Math.abs(p) >= 10 && x && y && x[0] >= 10 && y[0] >= 10 && Math.abs(Math.log(a / b)) / Math.sqrt(1 / x[0] + 1 / y[0]) >= 1.64;
  // green: really better. red: really worse. amber: looks worse, could be chance. grey: no real change, or neither good nor bad.
  const RATE = /^(open|finish|confirmed|join|perf|conf|per1k|clicks1k)$/, COST = /cost/;
  const change = (now, was, k, good) => {
    const a = now[k], b = was[k]; if (a == null || b == null || !b) return ['', ''];
    const p = Math.round((a / b - 1) * 100), n = Math.abs(p), x = (now.base || {})[k], y = (was.base || {})[k];
    if (n < 3) return ['No change', 'flat', 0];
    const sure = good && (COST.test(k) ? costReal(p, a, b, x, y) : real(p, x, y));
    const word = COST.test(k) ? (p < 0 ? 'cheaper' : 'dearer') : RATE.test(k) ? (p < 0 ? 'lower' : 'higher') : p > 0 ? 'more' : k === 'spend' ? 'less' : 'fewer';
    return [`${n}% ${word}`, sure ? (p * good > 0 ? 'good' : 'bad') : good && p * good < 0 && n >= 5 ? 'warn' : 'flat', COST.test(k) ? 0 : p];
  };
  const WHY = {good: 'Better, and too big a change to be chance', bad: 'Worse, and too big a change to be chance', warn: 'Looks worse, but it could be chance', flat: ''};
  const showChange = (d, [text, tone, p]) => {
    d.className = 'num chg ' + tone; d.replaceChildren(); if (!text) return; d.title = WHY[tone] || ''; const s = el('span', null, 'pill');
    if (tone !== 'flat' && p) { const i = el('i', p > 0 ? '▲' : '▼'); i.setAttribute('aria-hidden', 'true'); s.append(i); }
    s.append(document.createTextNode(text)); d.append(s);
  };
  const matrix = (t, list, get, keep, cur, act, all) => {
    const ws = weeks(), W = chosen(ws), shown = ws.slice(-7); if (!shown.includes(W)) shown.unshift(W);
    const i0 = shown.indexOf(W), use = (w) => w.days.filter(keep), vals = shown.map((w) => get(use(w))), nowDays = use(W), was = W.mon === FIRST ? {} : get(before(nowDays));
    const cls = (i) => (i === i0 ? ' on' : i === i0 - 1 ? ' prev' : ' far');
    const head = el('thead'), hr = head.insertRow(); hr.append(el('th', ''));
    shown.forEach((w, i) => { const th = el('th', null, 'num wk' + cls(i)), d = use(w); th.append(btn(d.length ? ends(d) : ends(w.days), 'week', w.mon, i === i0, 'wkb')); hr.append(th); });
    hr.append(el('th', 'On the week before', 'num')); if (all) hr.append(el('th', 'Since launch', 'num all'));
    const body = el('tbody');
    for (const [k, name, f, good, note] of list) {
      const tr = body.insertRow(), c = tr.insertCell(); if (k === cur) tr.className = 'cur';
      c.append(btn(name, act, k, k === cur, 'rowb')); if (note) c.append(el('small', note));
      
      vals.forEach((v, i) => { const d = tr.insertCell(); d.className = 'num wk' + cls(i); d.textContent = f(v[k]); });
      showChange(tr.insertCell(), change(vals[i0], was, k, good));
      if (all) { const a = tr.insertCell(); a.className = 'num all'; a.textContent = f(all[k]); }
    }
    t.replaceChildren(head, body);
  };
  const lastDay = () => { const ws = weeks(), w = ws[ws.length - 1]; return w.days[w.days.length - 1]; };
  draw('wk-table', BASE, (t) => matrix(t, ROWS, figures, () => true, S.m, 'measure'));
  draw('soc-table', ['efficiency', 'social'], (t) => { const ok = wholeDays(); matrix(t, SOC, social, (d) => ok.has(d), S.sm, 'smeasure'); });

  // ---------- day by day chart ----------
  const days28 = (box, pts, f, label) => {
    const wide = Math.max(280, box.clientWidth), H = 190, t = 22, b = 24, max = Math.max(...pts.map((p) => p.v || 0), 0.0001), step = wide / pts.length, bw = step * 0.76, small = step < 30;
    const NS = 'http://www.w3.org/2000/svg', mk = (n, a, text) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (text != null) e.textContent = text; return e; };
    const svg = mk('svg', {width: '100%', viewBox: `0 0 ${wide} ${H}`, role: 'img', 'aria-label': label});
    pts.forEach((p, i) => {
      const x = i * step + (step - bw) / 2, h = p.v == null ? 0 : (p.v / max) * (H - t - b), g = mk('g', {class: p.on ? 'on' : ''});
      g.append(mk('title', {}, `${nice(p.d)}: ${f(p.v)}`), mk('rect', {x: i * step, y: 0, width: step, height: H, fill: 'transparent'}));
      if (p.v != null) { g.append(mk('rect', {class: 'bar', x, y: H - b - h, width: bw, height: Math.max(h, 1), rx: 2})); if (!small || p.on) g.append(mk('text', {class: 'val', x: x + bw / 2, y: H - b - h - 6, 'text-anchor': 'middle'}, f(p.v))); }
      if (i % 7 === 0) g.append(mk('text', {x, y: H - 6}, nice(p.d)));
      svg.append(g);
    });
    box.replaceChildren(svg);
  };
  const window28 = () => { const W = chosen(weeks()), n = window.innerWidth < 640 ? 14 : 28, end = shift(W.mon, 6), out = []; for (let i = n - 1; i >= 0; i--) out.push(shift(end, -i)); return [W, out]; };
  const short = (k, f) => (k === 'cost' || k === 'pcost' ? (v) => '£' + v.toFixed(1) : k === 'spend' ? (v) => '£' + Math.round(v) : f === pc1 ? pc0 : k === 'views' ? (v) => (v >= 10000 ? Math.round(v / 1000) + 'k' : v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(v)) : f);
  draw('day-title', BASE, (e) => { e.textContent = ROWS.find((r) => r[0] === S.m)[1] + ', day by day'; });
  draw('day-chart', BASE, (e) => { const [W, ds] = window28(), r = ROWS.find((x) => x[0] === S.m), last = lastDay(); days28(e, ds.map((d) => ({d, on: d >= W.mon && d <= W.sun, v: d < '2026-11-13' || d > last ? null : figures([d])[S.m]})), short(S.m, r[2]), r[1] + ' by day'); });
  draw('soc-day-title', ['efficiency', 'social'], (e) => { e.textContent = SOC.find((r) => r[0] === S.sm)[1] + ', day by day'; });
  draw('soc-day', ['efficiency', 'social'], (e) => { const [W, ds] = window28(), ok = wholeDays(), r = SOC.find((x) => x[0] === S.sm); days28(e, ds.map((d) => ({d, on: d >= W.mon && d <= W.sun, v: ok.has(d) ? social([d])[S.sm] : null})), short(S.sm, r[2]), r[1] + ' by day'); });

  // ---------- headline and week switcher ----------
  draw('wk-sel', ['efficiency'], (e) => { const ws = weeks(), W = chosen(ws); e.replaceChildren(...[...ws].reverse().map((w) => { const o = el('option', ends(w.days) + (w.days.length < 7 ? ' (so far)' : '')); o.value = w.mon; o.selected = w === W; return o; })); });
  draw('wk-vs', ['efficiency'], (e) => {
    const ws = weeks(), W = chosen(ws), i = ws.indexOf(W); e.textContent = W.mon === FIRST ? 'The first full week' : 'compared with ' + ends(before(W.days));
    document.querySelectorAll('[data-act=older]').forEach((b) => { b.disabled = i === 0; }); document.querySelectorAll('[data-act=newer]').forEach((b) => { b.disabled = i === ws.length - 1; });
  });
  const latest = () => { const ws = weeks(), W = chosen(ws); return W === ws.filter((w) => w.days.length === 7).pop(); };
  // a record: a full week that beats every other full week, and is clearly better than the week before. needs four full weeks to compare.
  const record = (W, k) => {
    const good = ROWS.find((r) => r[0] === k)[3], full = weeks().filter((w) => w.days.length === 7); if (!good || W.days.length < 7 || W.mon === FIRST || full.length < 4) return false;
    const me = figures(W.days), v = me[k]; return v != null && change(me, figures(before(W.days)), k, good)[1] === 'good' && full.every((w) => { if (w.mon === W.mon) return true; const x = figures(w.days)[k]; return x != null && (v - x) * good > 0; });
  };
  draw('verdict', BASE, (e) => {
    const W = chosen(weeks()); if (W.mon === FIRST) { e.textContent = 'The first full week'; e.className = 'say'; return; }
    const a = figures(W.days), b = figures(before(W.days)), tone = (k) => change(a, b, k, ROWS.find((r) => r[0] === k)[3])[1], score = (ks) => ks.map(tone).reduce((t, x) => t + (x === 'good') - (x === 'bad'), 0), n = score(['perfect', 'pcost']) || score(['families', 'cost']);
    const best = record(W, 'perfect') && record(W, 'pcost'); e.textContent = best ? 'Best week yet' : n > 0 ? 'Getting closer to the goal' : n < 0 ? 'Moving away from the goal' : 'Holding steady'; e.className = 'say'; if (best) { const p = el('span', '🎉', 'party'); p.setAttribute('aria-hidden', 'true'); e.append(p); }
  });
  draw('verdict-why', BASE, (e) => {
    const W = chosen(weeks()); e.replaceChildren(); if (W.mon === FIRST) return;
    const a = figures(W.days), b = figures(before(W.days)), of = (t) => ROWS.filter((r) => change(a, b, r[0], r[3])[1] === t).map((r) => r[1].toLowerCase());
    for (const [t, l] of [['good', 'Better'], ['bad', 'Worse'], ['warn', 'Keep an eye on']]) { const x = of(t); if (!x.length) continue; const p = el('p'); p.append(el('b', l, 'pill ' + t), document.createTextNode(x.join(', '))); e.append(p); }
  });
  draw('totals', BASE, (box) => {
    const W = chosen(weeks()), now = figures(W.days), was = W.mon === FIRST ? {} : figures(before(W.days)), all = launch(lastDay()), when = latest() ? 'last week' : W.days.length < 7 ? 'this week so far' : 'that week'; box.replaceChildren();
    for (const k of ['perfect', 'pcost', 'hot', 'families', 'cost', 'spend']) {
      const [, name, f, good, note] = ROWS.find((x) => x[0] === k), d = el('div', null, 'tot'), c = el('span'), n = el('p', null, 'now'), big = el('p', f(all[k]), 'big'); showChange(c, change(now, was, k, good)); c.classList.remove('num');
      n.append(el('b', f(now[k])), document.createTextNode(' ' + when)); big.append(el('small', 'since launch')); if (/cost/.test(k) && record(W, k)) { d.classList.add('top'); c.querySelector('.pill').textContent = 'Lowest yet'; } d.append(el('h3', name), el('p', note, 'mut'), big, n, c); box.append(d);
    }
  });

  // ---------- written notes ----------
  // what happened belongs to the chosen week; what to do next is always the newest advice
  const notes = (name, kind) => draw(name, ['efficiency', 'cro'], (e) => {
    const W = chosen(weeks()), r = rows('cro').filter((x) => x.kind === kind && x.week_to === W.sun); e.replaceChildren();
    if (!r.length) { e.append(el('li', 'Nothing was written for this week.', 'mut')); return; }
    for (const x of r) { const li = el('li'); li.append(el('b', x.title), el('span', x.note)); e.append(li); }
  });
  notes('n-good', 'good'); notes('n-work', 'work'); notes('n-use', 'use');
  // scroll rows: title = how many screens down, note = people who got there|people measured
  const scr = () => rows('cro').filter((x) => x.kind === 'scroll' && x.week_to === chosen(weeks()).sun).map((x) => { const [n, of] = x.note.split('|').map(Number); return {s: +x.title, n, of}; });
  draw('scr-line', ['efficiency', 'cro'], (e) => { const L = scr(), h = L.filter((x) => x.n / x.of >= .5).pop(); e.hidden = !h; if (h) e.textContent = `Half of phone visitors scroll ${h.s} screens or more`; });
  draw('scr', ['efficiency', 'cro'], (box) => { box.replaceChildren(); for (const x of scr()) { const d = el('div', null, 'step'), t = el('div', null, 'trk'), f = el('div', null, 'fl'); f.style.width = rate(x.n, x.of) + '%'; t.append(f); d.append(el('span', `${x.s} screens`, 'l'), t, el('span', pc0(rate(x.n, x.of)), 'n')); box.append(d); } });
  // device rows: title = where the page was opened, note = visitors|opened a quiz|joined
  const devs = (sun) => rows('cro').filter((x) => x.kind === 'device' && x.week_to === sun).map((x) => { const [v, o, j] = x.note.split('|').map(Number); return {t: x.title, v, o, j}; });
  draw('dev-line', ['efficiency', 'cro'], (e) => { const d = devs(chosen(weeks()).sun), all = sum(d, (x) => x.v); e.textContent = all ? `${pc0(rate(sum(d.filter((x) => x.t !== 'Computer' && x.t !== 'Tablet'), (x) => x.v), all))} of visitors are on a phone, so judge the website on a phone first.` : 'Nothing was counted for this week.'; });
  draw('devices', ['efficiency', 'cro'], (tb) => { const W = chosen(weeks()), was = devs(shift(W.sun, -7)); tb.replaceChildren(); for (const x of devs(W.sun)) {
    const tr = tb.insertRow(), p = was.find((y) => y.t === x.t), few = x.v < 40, m = (y) => ({open: rate(y.o, y.v), base: {open: [y.o, y.v]}}); tr.insertCell().append(el('span', x.t, 'strong'), el('small', num(x.v) + ' visitors'));
    for (const c of [num(x.v), few ? 'Too few' : pc0(rate(x.o, x.v)), null, few ? 'Too few' : pc0(rate(x.j, x.v))]) { const td = tr.insertCell(); td.className = 'num'; if (c != null) td.textContent = c; else if (!few && p && p.v >= 40) showChange(td, change(m(x), m(p), 'open', 1)); }
  } });
  // "next" holds: button label | the job, in words, for Claude. The button opens Claude with it typed in; nothing runs until it is sent.
  // The Claude copy may only open web links, so there the job opens as a chat. On mockups94 it opens in Claude Code.
  const CODE = /(^|\.)mockups94\.xyz$|^127\./.test(location.hostname);
  const actions = (name, kind, from = 0, to = 99) => draw(name, ['cro'], (e) => {
    const cro = rows('cro'), all = cro.filter((x) => x.kind === kind), last = all.map((x) => x.week_to).sort().pop(), folder = (cro.find((x) => x.kind === 'folder') || {}).title;
    e.replaceChildren(...all.filter((x) => x.week_to === last).slice(from, to).map((x) => {
      const li = el('li'), d = el('div'), [label, job] = String(x.next || '').split(' | '); d.append(el('b', x.title), el('span', x.note)); li.append(d);
      if (job) { const a = el('a', label, 'go'); if (CODE) a.href = 'claude://code/new?q=' + encodeURIComponent(job) + (folder ? '&folder=' + encodeURIComponent(folder) : ''); else { a.href = 'https://claude.ai/new?q=' + encodeURIComponent(job); a.target = '_blank'; a.rel = 'noopener'; } a.setAttribute('aria-label', `${label}: ${x.title}. Opens Claude`); li.append(a); }
      return li;
    }));
  });
  actions('n-do', 'do', 0, 3); actions('n-do-more', 'do', 3); actions('n-ads', 'ads'); actions('n-web', 'website'); actions('n-fam', 'families'); actions('n-soc', 'social'); actions('n-mail', 'mail');

  // ---------- search and AI ----------
  // always the newest check. ai, kw and tactic notes hold: tone|pill|sentence. find notes hold: visitors|opened|joined, one row a week
  actions('n-search', 'search', 0, 3); actions('n-search-more', 'search', 3);
  for (const n of ['quiz-when', 'use-when']) draw(n, ['efficiency'], (e) => { const m = chosen(weeks()).mon; e.textContent = span(m, shift(m, 6)) + '.'; });
  const newest = (kind) => { const a = rows('cro').filter((x) => x.kind === kind), last = a.map((x) => x.week_to).sort().pop(); return a.filter((x) => x.week_to === last); };
  const tag = (x) => { const [tone, pill, ...s] = x.note.split('|'), w = el('span', null, tone + ' tg'); w.append(el('span', pill, 'pill')); return [w, s.join('|')]; };
  draw('se-say', ['cro'], (e) => { e.textContent = (newest('searchline')[0] || {}).title || ''; });
  draw('se-line', ['cro'], (e) => { e.textContent = (newest('searchline')[0] || {}).note || ''; });
  draw('se-weeks', ['efficiency', 'cro'], (box) => { const L = rows('cro').filter((x) => x.kind === 'find').sort((a, b) => (a.week_to < b.week_to ? 1 : -1)).map((x) => { const [v, , j] = x.note.split('|').map(Number); return {sun: x.week_to, v, j}; }), top = Math.max(...L.map((x) => x.v)), on = chosen(weeks()).sun; box.replaceChildren();
    for (const x of L) { const d = el('div', null, 'step' + (x.sun === on ? ' on' : '')), t = el('div', null, 'trk'), f = el('div', null, 'fl'); f.style.width = rate(x.v, top) + '%'; t.append(f); d.append(el('span', `${nice(shift(x.sun, -6))} to ${nice(x.sun)}`, 'l'), t, el('span', num(x.v), 'n'), el('span', `${x.j} joined`, 'x')); box.append(d); } });
  for (const [name, kind] of [['se-ai', 'ai'], ['se-tac', 'tactic']]) draw(name, ['cro'], (e) => { e.replaceChildren(...newest(kind).map((x) => { const li = el('li'), h = el('div', null, 'th'), [p, s] = tag(x); h.append(el('b', x.title), p); li.append(h, el('span', s)); return li; })); });
  for (const [name, kind] of [['se-good', 'sgood'], ['se-bad', 'sbad']]) draw(name, ['cro'], (e) => { e.replaceChildren(...newest(kind).map((x) => { const li = el('li'); li.append(el('b', x.title), el('span', x.note)); return li; })); });
  draw('se-tacs', ['cro'], (e) => { const c = new Map(); for (const x of newest('tactic')) { const p = x.note.split('|')[1]; c.set(p, (c.get(p) || 0) + 1); } e.textContent = [...c].map(([p, n]) => `${n} ${p.toLowerCase()}`).join(', ') + '.'; });
  draw('se-kw', ['cro'], (tb) => { tb.replaceChildren(); for (const x of newest('kw').sort((a, b) => b.next - a.next)) { const tr = tb.insertRow(), [p, s] = tag(x); tr.insertCell().append(el('span', x.title, 'strong'), el('small', s)); tr.insertCell().append(p); const c = tr.insertCell(); c.className = 'num'; c.textContent = num(+x.next); } });

  // ---------- email ----------
  // Counts only, worked out once a day by email-groups.sql. A family is in the first group it fits. The drafts use public facts from the Quiz 2 page.
  const END = ['The Hearthwood team', 'Proposed village, subject to planning. Unsubscribe at any time.'];
  const MAIL = [
    ['perfect', 'Perfect families', 'Private school now, or a mix of private and state, and a budget of £900,000 or more.', null],
    ['school', 'School first', 'A budget of £700,000 or more, and at least one of these: a child at private school now, they picked “Independent school” as a priority, they plan on one, or they said “Yes, we’d love that” to ours.',
      ['The school we’re planning', 'Hello [first name],', 'Hearthwood School would sit at the heart of the village: an independent school for around 800 pupils, with playing fields and forest school close by.', 'Children would walk or cycle in along car-free lanes, so there’d be no school run. Fees would be £18,000 to £28,800 a year, including VAT.', 'A founding Head would shape the school from its first day, and you’d be able to meet them before you decide.', 'What would you most like to know about it? Just reply. We read every answer.']],
    ['village', 'Village first', 'A budget of £700,000 or more, and none of the school answers above.',
      ['A Saturday at Hearthwood', 'Hello [first name],', 'Picture a Saturday. The children are off on their bikes before breakfast, because cars stay at the edge of the village.', 'There’d be swimming at the village pool, kayaks on the lake and high ropes in the woods. You could meet friends at the pub by the lake while the children play on the green.', 'That’s the village we’re planning: 385 homes to buy, with 900 acres of countryside to explore.', 'Which part would your family use most? Just reply and tell us.']],
    ['small', 'Smaller budget', 'A budget under £700,000. That covers the 2-bed cottage at £522,000 for some, and none of our homes for those under £500,000.',
      ['Where our plans have got to', 'Hello [first name],', 'A short update on Hearthwood. We’re in talks on several sites, and we’ll name the location once the land is secured. Families on the list will be the first to know.', 'We’re planning 385 homes to buy, from £522,000 to £1.47 million, plus a yearly estate charge for the club, grounds and security.', 'We’ll write again when there’s real news.']],
    ['unknown', 'Budget not known', 'They chose “Not sure yet” when we asked about budget.',
      ['Which home would suit your family?', 'Hello [first name],', 'When you joined, you weren’t sure of your budget yet, and that’s fine. Here is what we’re planning, so you can see what might fit.', 'Homes would run from £522,000 to £1.47 million, from 2-bed cottages to 5-bed houses, plus a yearly estate charge.', 'Which is closest for you? Reply with a letter.', 'A. Under £700,000\nB. £700,000 to £900,000\nC. Over £900,000\nD. Still not sure']]];
  const emSum = (k) => sum(rows('email'), (r) => r[k]);
  draw('em-say', ['email'], (e) => { e.textContent = `${num(emSum('ready'))} families are ready to email`; });
  draw('em-line', ['email'], (e) => { e.textContent = `They ticked “Email me Hearthwood news” and confirmed their email address. ${num(emSum('said_yes'))} of ${num(emSum('families'))} ticked the box, and the rest must not get news emails.`; });
  draw('em-when', ['email'], (e) => { e.textContent = `Everyone who joined up to ${nice(rows('email')[0].to)}, counted once. Each family is in one group only.`; });
  draw('em-list', ['email'], (e) => {
    const open = new Set([...e.querySelectorAll('details[open]')].map((d) => d.dataset.g));
    e.replaceChildren(...MAIL.map(([k, name, why, mail]) => {
      const r = rows('email').find((x) => x.grp === k) || {}, li = el('li'), h = el('div', null, 'gh'), n = el('p', null, 'gn'); n.append(el('b', num(+r.ready)), document.createTextNode(` of ${num(+r.families)} ready`));
      h.append(el('h3', name), n); li.append(h, el('p', why, 'mut'));
      if (!mail) { const b = el('button', 'See the personal note on Families', 'lnk'); b.type = 'button'; b.dataset.tab = 'families'; b.dataset.go = 'fam-ideas'; li.append(b); return li; }
      const d = el('details', null, 'fold'), m = el('div', null, 'mail'); d.dataset.g = k; d.open = open.has(k); d.append(el('summary', 'Read the draft email')); m.append(el('p', mail[0], 'subj'), ...mail.slice(1).map((t) => el('p', t)), el('p', END[0]), el('p', END[1], 'mut')); d.append(m); li.append(d); return li;
    }));
  });

  // ---------- ads ----------
  const IDEA = {1: 'After school', 2: 'Childhood to remember', 3: 'School walk', 9: 'Weekends'}, isQ2 = (c) => /^(launch_q2|bighouses|big_homes)/.test(c), key = (r) => (r.campaign || '') + '|' + (r.ad || '');
  const adName = (r) => {
    const bare = r.ad_name.replace(/ · (carousel|video)/, '').replace(/ \(.*\)/, '').replace(/^(Quiz 2|Reserve) · /, ''), n = bare.match(/Ad (\d) · v(\d)$/), leics = /^Leics/.test(bare), xmas = /Christmas/.test(bare), idea = n && !xmas && IDEA[n[1]];
    const v = (bare.match(/ · (v\d)$/) || [])[1];
    return [(leics ? 'Leics and Warks: ' : '') + (idea ? (leics ? idea.toLowerCase() : idea) : /^Cost/.test(bare) ? 'The whole cost' : /^Walk/.test(bare) ? 'School walk, new version' : bare.replace(/ · v\d$/, '').replace(/^Christmas Ad \d · /, 'Christmas: ').replace(/^(Reel|Top towns|Big houses|Big homes|Areas) · /, '$1: ')),
      `Quiz ${isQ2(r.campaign) ? 2 : 1}${n && !xmas ? ` · Ad ${n[1]} v${n[2]}` : v ? ' · ' + v : ''}${r.status === 'On' ? '' : ' · off now'}`];
  };
  const adList = () => {
    const W = chosen(weeks()), wk = S.ads === 'week', D = new Set(W.days), sp = new Map(rows('adweeks').filter((r) => r.week_to === W.sun).map((r) => [key(r), +r.spend])), last = lastDay();
    const list = rows('spend').map((r) => { const f = rows('leads').filter((l) => key(l) === key(r) && (wk ? D.has(day(l)) : day(l) <= last)), s = wk ? sp.get(key(r)) || 0 : +r.spend, p = f.filter(perfect).length; return {r, on: r.status === 'On', s, f: f.length, p, c: f.length ? s / f.length : null, pc: p ? s / p : null}; });
    return {list, known: !wk || sp.size > 0, avg: sum(list, (a) => a.s) / Math.max(1, sum(list, (a) => a.f))};
  };
  const ADS = ['leads', 'efficiency', 'spend', 'adweeks'];
  draw('ad-switch', ADS, (e) => e.replaceChildren(btn(ends(chosen(weeks()).days), 'ads', 'week', S.ads === 'week'), btn('Since launch', 'ads', 'all', S.ads === 'all')));
  draw('ad-line', ADS, (e) => { const {known, avg} = adList(); e.textContent = known ? `Each ad is judged against the average, ${money(avg)} for a family who came straight from an ad.` : 'Spend for each ad is added once the week is over.'; });
  draw('ad-table', ADS, (tb) => {
    const {list, known, avg} = adList(); tb.replaceChildren(); if (!known) return;
    const finder = list.filter((x) => x.p >= 5).sort((x, y) => x.pc - y.pc)[0];
    for (const a of list.filter((x) => x.s >= 5).sort((x, y) => y.s - x.s)) {
      const tr = tb.insertRow(), [n, sm] = adName(a.r), c = tr.insertCell(); c.append(el('span', n, 'strong'), el('small', sm));
      const v = a === finder ? ['Best for perfect families', 'good'] : !a.f && a.s >= avg * 4 ? ['No families', 'bad'] : a.f < 5 ? ['Too few to judge', 'flat'] : a.c <= avg * 0.9 ? ['Good value', 'good'] : a.c <= avg * 1.2 ? ['About average', 'flat'] : a.c <= avg * 1.5 ? ['A little dear', 'warn'] : ['Expensive', 'bad'];
      const vc = tr.insertCell(), put = (t, k) => { const d = tr.insertCell(); d.className = 'num ' + (k || ''); d.textContent = t; }; vc.className = 'chg ' + v[1]; vc.append(el('span', v[0], 'pill'));
      put(num(a.f)); put(money(a.c), 'strong'); put(num(a.p)); put(money(a.pc), 'strong'); put('£' + num(a.s), 'dim');
    }
  });
  const tableRows = (tb, list) => { tb.replaceChildren(); for (const r of list) { const tr = tb.insertRow(); r.forEach((v, i) => { const d = tr.insertCell(); d.textContent = v; d.className = i ? 'num' : 'strong'; }); } };
  const versus = (d, p, few) => { const n = Math.abs(p); d.className = 'num chg ' + (few || n < 10 ? 'flat' : p < 0 ? 'good' : n > 25 ? 'bad' : 'warn'); d.append(el('span', few ? 'Too few to say' : n < 10 ? 'About average' : `${n}% ${p < 0 ? 'cheaper' : 'dearer'}`, 'pill')); };
  draw('hours', ['hourly', 'leads'], (tb) => {
    const h = rows('hourly'), from = h[0].from, to = h[0].to, fam = rows('leads').filter((r) => r.source === 'meta' && day(r) >= from && day(r) <= to), avg = sum(h, (r) => r.spend) / fam.length; tb.replaceChildren();
    for (const [n, a, b] of [['Midnight to 5am', 0, 5], ['5am to 9am', 5, 9], ['9am to 5pm', 9, 17], ['5pm to 8pm', 17, 20], ['8pm to midnight', 20, 24]]) {
      const s = sum(h.filter((r) => +r.hour >= a && +r.hour < b), (r) => r.spend), f = fam.filter((r) => { const x = +String(r.joined).slice(11, 13); return x >= a && x < b; }).length, tr = tb.insertRow();
      [[n, 'strong'], [num(f), 'num'], [money(s / f), 'num']].forEach(([t, c]) => { const d = tr.insertCell(); d.textContent = t; d.className = c; }); versus(tr.insertCell(), Math.round((s / f / avg - 1) * 100), f < 20);
    }
  });
  const demo = (name, k, order) => draw(name, ['demo'], (tb) => {
    const d = rows('demo'), s = sum(d, (r) => r.spend), l = sum(d, (r) => r.meta_leads); tb.replaceChildren();
    for (const [g, n] of order) { const x = d.filter((r) => r[k] === g), xs = sum(x, (r) => r.spend), xl = sum(x, (r) => r.meta_leads), tr = tb.insertRow(), c = tr.insertCell(), e = tr.insertCell(); c.textContent = n; c.className = 'strong'; e.textContent = pc0(rate(xs, s)); e.className = 'num'; versus(tr.insertCell(), xl ? Math.round((xs / xl / (s / l) - 1) * 100) : 0, xl < 15); }
  });
  demo('who-gender', 'gender', [['Female', 'Women'], ['Male', 'Men']]); demo('who-age', 'age', ['25-34', '35-44', '45-54', '55-64'].map((a) => [a, 'Aged ' + a.replace('-', ' to ')]));

  // ---------- website ----------
  draw('quizzes', ['leads', 'efficiency', 'adweeks', 'conversion'], (tb) => {
    const W = chosen(weeks()), ph = rows('conversion').filter((r) => r.kind === 'week');
    const q = (k, ds, mon) => {
      const D = new Set(ds), w = rows('leads').filter((r) => String(r.quiz) === k && D.has(day(r))), sp = rows('adweeks').filter((r) => r.week_to === shift(mon, 6) && isQ2(r.campaign) === (k === '2')), mine = new Set(sp.map(key)), s = sum(sp, (r) => r.spend), f = w.filter((r) => mine.has(key(r))).length, p = ph.find((r) => String(r.quiz) === k && r.key === mon);
      return {f: w.length, cost: s && f ? s / f : null, open: p && +p.n1 >= 40 ? rate(+p.n2, +p.n1) : null, join: p && +p.n2 >= 20 ? rate(+p.n4, +p.n2) : null, perf: rate(w.filter(perfect).length, w.length), conf: rate(w.filter(yes).length, w.length),
        base: {f: [w.length], cost: [f], open: p ? [+p.n2, +p.n1] : null, join: p ? [+p.n4, +p.n2] : null, perf: [w.filter(perfect).length, w.length], conf: [w.filter(yes).length, w.length]}};
    };
    const N = ['1', '2'].map((k) => q(k, W.days, W.mon)), P = ['1', '2'].map((k) => (W.mon === FIRST ? {} : q(k, before(W.days), shift(W.mon, -7)))); tb.replaceChildren();
    for (const [l, k, f, good, note] of [['Families joined', 'f', num, 1, 'Finished this quiz'], ['Cost per family', 'cost', money, -1, 'Families straight from its ads'], ['Visitors who open it', 'open', pc0, 1, 'Out of everyone who saw the page'], ['Openers who join', 'join', pc0, 1, 'Out of everyone who opened it'], ['Share who are perfect', 'perf', pc0, 1, 'Private school and £900k or more'], ['Confirmed their email', 'conf', pc0, 1, 'Share of the families who joined']]) {
      const tr = tb.insertRow(); tr.insertCell().append(el('span', l, 'strong'), el('small', note));
      N.forEach((n, i) => { const d = tr.insertCell(); d.className = 'num strong'; d.textContent = f(n[k]); showChange(tr.insertCell(), change(n, P[i], k, good)); });
    }
  });
  draw('fun-switch', ['conversion'], (e) => e.replaceChildren(btn('Quiz 1', 'quiz', '1', S.quiz === '1'), btn('Quiz 2', 'quiz', '2', S.quiz === '2')));
  const funnel = () => {
    const c = rows('conversion').filter((r) => String(r.quiz) === S.quiz), top = c.find((r) => r.kind === 'top'), steps = c.filter((r) => r.kind === 'step').sort((a, b) => a.n2 - b.n2);
    const L = [['Opened the quiz', +top.n2], ...steps.map((s) => [s.label, +s.n1]), ['Joined', +top.n4]].map((r, i, a) => ({l: r[0], n: r[1], lost: i ? Math.max(0, a[i - 1][1] - r[1]) : 0, pct: i ? rate(Math.max(0, a[i - 1][1] - r[1]), a[i - 1][1]) : 0, of: a[0][1], from: i ? a[i - 1][0] : ''}));
    return {L, big: L.filter((x) => x.pct >= 10)};
  };
  const stages = (L) => { const mid = Math.round((L.length - 1) / 2), at = [0, 1, mid, L.length - 2, L.length - 1], nm = ['Opened the quiz', 'Answered the first question', 'Got halfway', 'Reached the last screen', 'Joined']; return at.map((i, j) => { const from = j ? L[at[j - 1]].n : L[0].n, lost = Math.max(0, from - L[i].n); return {l: nm[j], n: L[i].n, of: L[0].n, lost, pct: j ? rate(lost, from) : 0}; }); };
  const steps = (box, list, worst) => { box.replaceChildren(); for (const r of list) { const d = el('div', null, 'step' + (r === worst ? ' big' : '')), t = el('div', null, 'trk'), f = el('div', null, 'fl'); f.style.width = Math.max(1, (100 * r.n) / r.of) + '%'; t.append(f); d.append(el('span', r.l, 'l'), t, el('span', num(r.n), 'n'), el('span', r.pct >= 3 ? `${num(r.lost)} left` : '', 'x')); box.append(d); } };
  draw('fun-line', ['conversion'], (e) => { const L = funnel().L, g = stages(L), w = [...g].sort((a, b) => b.lost - a.lost)[0]; e.textContent = `${num(rate(g[4].n, g[0].n))} in 100 people who open Quiz ${S.quiz} go on to join. Most are lost ${w.l === 'Answered the first question' ? 'on the first question, “What do you want most for your children?”' : w.l === 'Got halfway' ? 'before they get halfway' : w.l === 'Joined' ? 'on the last screen' : 'before they reach the last screen'}, shown in red. Since launch.`; });
  draw('funnel', ['conversion'], (box) => { const g = stages(funnel().L); steps(box, g, [...g].sort((a, b) => b.lost - a.lost)[0]); });
  draw('funnel-all', ['conversion'], (box) => steps(box, funnel().L, null));
  draw('sources', ['conversion'], (tb) => {
    const g = (k) => (k === 'launch' ? 'Quiz 1 main ads' : /^launch_q2/.test(k) ? 'Quiz 2 main ads' : k === 'christmas' ? 'Christmas ads' : k === 'reel' ? 'Reel ad' : /^areas/.test(k) ? 'Top towns ads' : /^(bighouses|big_homes)/.test(k) ? 'Big homes ads' : /chatgpt|^cmpn_/.test(k) ? 'ChatGPT ads' : /instagram/.test(k) ? 'Instagram profile' : /facebook/.test(k) ? 'Facebook page' : /google|bing|duckduckgo|yahoo/.test(k) ? 'Search' : /mumsnet/.test(k) ? 'Mumsnet' : k === 'ref:direct' ? 'Typed the address' : null);
    const G = new Map(); for (const r of rows('conversion').filter((x) => x.kind === 'src')) { const n = g(r.key); if (!n) continue; const o = G.get(n) || [0, 0, 0]; o[0] += +r.n1 || 0; o[1] += +r.n2 || 0; o[2] += +r.n4 || 0; G.set(n, o); }
    const L = [...G].filter(([, n]) => n[0] >= 100).map(([n, v]) => ({n, v: v[0], o: rate(v[1], v[0]), j: rate(v[2], v[0])})).sort((a, b) => b.j - a.j), max = L[0].j; tb.replaceChildren();
    for (const x of L) { const tr = tb.insertRow(), c = tr.insertCell(), b = tr.insertCell(), t = el('div', null, 'trk'), f = el('div', null, 'fl'); c.textContent = x.n; c.className = 'strong'; f.style.width = (100 * x.j) / max + '%'; t.append(f); b.append(t); b.className = 'barcell'; [[pc0(x.j), 'num strong'], [pc0(x.o), 'num'], [num(x.v), 'num dim']].forEach(([y, k]) => { const d = tr.insertCell(); d.textContent = y; d.className = k; }); }
  });

  // ---------- families ----------
  const upTo = () => { const l = lastDay(); return rows('leads').filter((r) => day(r) <= l); };
  const FAM = ['leads', 'efficiency'];
  const people = () => { const W = chosen(weeks()), D = new Set(W.days); return upTo().filter((r) => (S.q === 'all' || String(r.quiz) === S.q) && (S.who === 'all' || (S.who === 'week' ? D.has(day(r)) : perfect(r)))); };
  const top = (list, k, n) => { const c = new Map(); let base = 0; for (const r of list) { const v = [...new Set(arr(r[k]))]; if (!v.length) continue; base++; v.forEach((x) => c.set(x, (c.get(x) || 0) + 1)); } return {base, list: [...c].sort((a, b) => b[1] - a[1]).slice(0, n || 99).map(([a, m]) => ({a, n: m, p: rate(m, base)}))}; };
  draw('pf-title', FAM, (e) => { const all = upTo(), p = all.filter(perfect); e.textContent = `${num(p.length)} perfect families so far, ${num(rate(p.length, all.length))} in every 100`; });
  // traits are picked by hand; the shares are worked out live, perfect families against everyone
  const TRAITS = [
    ['Money', [['Own a home with over £500,000 equity', (r) => r.own_home, (r) => r.own_home === 'Yes, with over £500,000 equity'], ['Could spend £1.2 million or more', (r) => r.budget, (r) => RICH.has(r.budget) && r.budget !== '£900,000 to £1.2 million']]],
    ['Children', [['Have two or more children', (r) => r.children, (r) => /^(2|3|4|5)/.test(r.children)], ['Have a child aged 4 to 10', (r) => r.ages, (r) => arr(r.ages).some((a) => a === '4 to 6' || a === '7 to 10')], ['Have a child aged 11 to 17', (r) => r.ages, (r) => arr(r.ages).some((a) => /^(11|13|16)/.test(a))]]],
    ['Life', [['In the city two or more days a week', (r) => r.city_days, (r) => r.city_days === 'Every day' || r.city_days === 'Two or three days a week'], ['Would move two hours or further', (r) => r.move_far, (r) => r.move_far === 'Up to two hours away' || r.move_far === 'Anywhere in England']]],
    ['Wants', [['Want a great education, a walk away', (r) => r.childhood, (r) => arr(r.childhood).includes('A great education, a walk away')], ['Want children safe to roam, with no cars', (r) => r.childhood, (r) => arr(r.childhood).includes('Safe to roam free, with no cars')], ['Want village traditions', (r) => r.priorities, (r) => arr(r.priorities).includes('Village traditions')]]],
    ['Worries', [['Worry about the location', (r) => r.worry, (r) => arr(r.worry).includes('The location')], ['Worry about the price and the charge', (r) => r.worry, (r) => arr(r.worry).includes('The price and the charge')], ['Worry about the quality of the school', (r) => r.worry, (r) => arr(r.worry).includes('The quality of the school')]]]];
  // two plain bars for each trait: what sets them apart first (10 points or more from everyone), then what they share
  const traits = (name, apart) => draw(name, FAM, (box) => {
    const all = upTo(), p = all.filter(perfect), share = (l, has, is) => { const a = l.filter(has); return rate(a.filter(is).length, a.length); };
    const list = TRAITS.flatMap(([, t]) => t).map(([l, has, is]) => ({l, a: share(p, has, is), b: share(all, has, is)})).filter((x) => (Math.abs(x.a - x.b) >= 9.5) === apart).sort((x, y) => (apart ? Math.abs(y.a - y.b) - Math.abs(x.a - x.b) : y.a - x.a));
    box.replaceChildren(...list.map((x) => { const d = el('div', null, 'trait'), bar = (v, k) => { const r = el('div', null, 'two ' + k), t = el('div', null, 'trk'), f = el('div', null, 'fl'); f.style.width = v + '%'; t.append(f); r.append(t, el('span', pc0(v), 'n')); return r; }; d.append(el('span', x.l, 'l'), bar(x.a, 'pf'), bar(x.b, 'ev')); return d; }));
  });
  traits('pf-apart', true); traits('pf-same', false);
  draw('pf-line', FAM, (e) => { const a = top(upTo().filter(perfect), 'area', 4).list.map((x) => x.a); e.textContent = `Most live in ${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}.`; });
  draw('who-switch', FAM, (e) => { const g = (l, list) => { const d = el('div', null, 'seg'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', l); d.append(...list); return d; };
    e.replaceChildren(g('Which families', [btn('Everyone', 'who', 'all', S.who === 'all'), btn(ends(chosen(weeks()).days), 'who', 'week', S.who === 'week'), btn('Perfect families', 'who', 'perfect', S.who === 'perfect')]), g('Which quiz', [btn('Both quizzes', 'q', 'all', S.q === 'all'), btn('Quiz 1', 'q', '1', S.q === '1'), btn('Quiz 2', 'q', '2', S.q === '2')]), el('span', num(people().length) + ' families', 'mut')); });
  const Q = [
    ['Home and money', [['budget', 'Budget for a home'], ['own_home', 'Own their home now'], ['estate_charge', 'A fair yearly estate charge'], ['rooms', 'Extra rooms they want']]],
    ['Children and school', [['children', 'How many children'], ['ages', 'Families with a child aged'], ['school_now', 'School now'], ['fees_now', 'School fees they pay now']]],
    ['The life they want', [['childhood', 'The childhood they want'], ['priorities', 'What matters most'], ['adults_love', 'What parents would love'], ['kids_love', 'What children would love']]],
    ['Moving', [['worry', 'What worries them'], ['move_far', 'How far they would move'], ['city_days', 'Days in the city'], ['school_planned', 'School planned for younger children']]]];
  draw('topic-switch', FAM, (e) => e.replaceChildren(...Q.map(([g], i) => btn(g, 'topic', String(i), S.topic === String(i)))));
  draw('answers', FAM, (box) => {
    const P = people(); box.replaceChildren();
    for (const [, qs] of [Q[+S.topic]]) {
      const sec = el('div', null, 'group'), grid = el('div', null, 'qs'); sec.append(grid);
      for (const [k, l] of qs) {
        const t = top(P, k), d = el('div', null, 'q'); if (!t.base) continue; d.append(el('h3', l));
        const line = (x) => { const r = el('div', null, 'a'), tr = el('div', null, 'trk'), f = el('div', null, 'fl'); f.style.width = x.p + '%'; tr.append(f); r.append(el('span', x.a, 'l'), el('span', pc0(x.p), 'n'), tr); return r; };
        d.append(...t.list.slice(0, 4).map(line));
        if (t.list.length > 4) { const m = el('details'); m.append(el('summary', `${t.list.length - 4} more`), ...t.list.slice(4).map(line)); d.append(m); }
        if (P.length - t.base > P.length * 0.1) d.append(el('p', `Asked of ${num(t.base)} families`, 'mut'));
        grid.append(d);
      }
      box.append(sec);
    }
  });
  draw('estate-rows', ['estate'], (tb) => tableRows(tb, rows('estate').map((r) => [r.home, r.homes, ...['estate_fee', 'club', 'heat', 'total', 'per_month'].map((k) => '£' + Number(r[k]).toLocaleString('en-GB'))])));

  // ---------- map: families as shaded areas, sites as numbered pins ----------
  const proj = (lat, lng) => { const M = window.HW_MAP; return [(lng + 11) * 60 * M.k, (M.yy0 - (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI) * 60 * M.k]; };
  const miles = (a, b, c, d) => { const r = Math.PI / 180, h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2; return 7917.6 * Math.asin(Math.sqrt(h)); };
  const FOCUS = '1', VIEW = [172, 335, 282, 345], SHADE = [[1, '#d3e7ff'], [4, '#8fc3ff'], [10, '#3395ff'], [20, '#0055b3']];
  const placed = () => { const look = new Map(rows('outcodes').map((o) => [o.outcode, o])); return people().map((r) => ({r, o: look.get(r.outcode)})).filter((x) => x.o).map(({r, o}) => ({lat: +o.lat, lng: +o.lng, area: r.area || o.town, far: r.move_far})); };
  const sites = () => { const P = placed(); return rows('sites').map((s) => { let a = 0, b = 0, c = 0; for (const p of P) { const d = miles(p.lat, p.lng, +s.lat, +s.lng); if (d <= 45) a++; if (d <= 90) b++; if (p.far === 'Anywhere in England' || (p.far === 'Up to an hour away' && d <= 45) || (p.far === 'Up to two hours away' && d <= 90)) c++; } return {s, id: String(s.site), a, b, c}; }).sort((x, y) => y.c - x.c); };
  const MAP = [...FAM, 'outcodes', 'sites'];
  draw('map', MAP, (box) => {
    if (!window.HW_MAP) { box.textContent = 'The map didn’t load.'; return; }
    const NS = 'http://www.w3.org/2000/svg', mk = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
    const R = 7, w = R * Math.sqrt(3), H = new Map();
    for (const p of placed()) { const [x, y] = proj(p.lat, p.lng); let row = Math.round(y / (R * 1.5)), col = Math.round(x / w - (row & 1) / 2), best = null; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const rr = row + i, cc = col + j, cx = (cc + (rr & 1) / 2) * w, cy = rr * R * 1.5, d = (cx - x) ** 2 + (cy - y) ** 2; if (!best || d < best[0]) best = [d, cx, cy]; } const k = best[1].toFixed(1) + ',' + best[2].toFixed(1), h = H.get(k) || {x: best[1], y: best[2], n: 0, a: new Map()}; h.n++; h.a.set(p.area, (h.a.get(p.area) || 0) + 1); H.set(k, h); }
    const svg = mk('svg', {viewBox: VIEW.join(' '), role: 'img', 'aria-label': 'Map of England and Wales. Darker areas have more families. Numbered pins are the seven possible sites.'});
    svg.append(mk('path', {class: 'land', d: window.HW_MAP.gb}));
    const hex = Array.from({length: 6}, (_, i) => { const a = Math.PI / 6 + (i * Math.PI) / 3; return [(R - 0.4) * Math.cos(a), (R - 0.4) * Math.sin(a)].map((v) => v.toFixed(2)).join(','); }).join(' ');
    for (const h of H.values()) { const g = mk('polygon', {points: hex, transform: `translate(${h.x} ${h.y})`, fill: SHADE.filter(([m]) => h.n >= m).pop()[1]}); g.append(mk('title', {}, `${h.n} ${h.n === 1 ? 'family' : 'families'}: ${[...h.a].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]).join(', ')}`)); svg.append(g); }
    const L = sites(), sel = L.find((x) => x.id === S.site), mile = (proj(53, -1.5)[1] - proj(54, -1.5)[1]) / 69;
    if (sel) { const [x, y] = proj(+sel.s.lat, +sel.s.lng); for (const [m, t] of [[90, 'Two hours'], [45, 'One hour']]) svg.append(mk('circle', {class: 'ring', cx: x, cy: y, r: m * mile}), mk('text', {class: 'ringt', x, y: y - m * mile - 3, 'text-anchor': 'middle'}, t)); }
    for (const [n, la, ln, dx, an] of [['London', 51.507, -0.128, 5, 'start'], ['Birmingham', 52.48, -1.9, -5, 'end'], ['Manchester', 53.48, -2.24, -5, 'end'], ['Bristol', 51.455, -2.59, 6, 'start'], ['Newcastle', 54.978, -1.617, 6, 'start']]) { const [x, y] = proj(la, ln); svg.append(mk('text', {class: 'city', x: x + dx, y: y + 3, 'text-anchor': an}, n)); }
    for (const x of [...L].sort((a, b) => (a.id === FOCUS) - (b.id === FOCUS) || (a === sel) - (b === sel))) { const [px, py] = proj(+x.s.lat, +x.s.lng), g = mk('g', {class: 'pin' + (x.id === FOCUS ? ' focus' : '') + (x === sel ? ' sel' : ''), transform: `translate(${px} ${py})`, 'data-act': 'site', 'data-val': x.id}); g.append(mk('title', {}, `${x.id}. ${x.s.name}`), mk('circle', {r: 7}), mk('text', {'text-anchor': 'middle', dy: '.35em'}, x.id)); svg.append(g); }
    box.replaceChildren(svg);
  });
  draw('map-key', [], (e) => { e.replaceChildren(...SHADE.map(([m, c], i) => { const s = el('span'), b = el('i'); b.style.background = c; s.append(b, document.createTextNode(i === 3 ? '20 or more' : `${m} to ${SHADE[i + 1][0] - 1}`)); return s; }), el('span', 'families')); });
  draw('site-rows', MAP, (tb) => {
    tb.replaceChildren();
    for (const x of sites()) {
      const tr = tb.insertRow(), on = x.id === S.site, c = tr.insertCell(); if (on) tr.className = 'cur';
      const b = btn(null, 'site', x.id, on, 'siteb' + (x.id === FOCUS ? ' focus' : '')); b.append(el('i', x.id), el('span', x.s.name)); c.append(b, el('small', x.id === FOCUS ? x.s.area + ' · our first choice' : x.s.area)); if (on) c.append(el('small', x.s.travel));
      [x.a, x.b, x.c].forEach((v, i) => { const d = tr.insertCell(); d.className = 'num' + (i === 2 ? ' strong' : ''); d.textContent = num(v); });
    }
  });
  draw('map-note', MAP, (e) => { e.textContent = `${num(placed().length)} of ${num(people().length)} families gave a postcode we can place. One hour is 45 miles and two hours is 90, in a straight line, so treat it as a rough guide.`; });

  // ---------- social ----------
  draw('soc-say', ['efficiency', 'social'], (e) => { const r = rows('social'), l = (p) => r.filter((x) => x.platform === p && !blank(x.total)).sort((a, b) => (a.date < b.date ? 1 : -1))[0], i = l('instagram'), f = l('facebook'); e.textContent = `${num(+i.total + +f.total)} followers`; });
  draw('soc-split', ['efficiency', 'social'], (e) => { const r = rows('social'), l = (p) => r.filter((x) => x.platform === p && !blank(x.total)).sort((a, b) => (a.date < b.date ? 1 : -1))[0]; e.textContent = `${num(+l('instagram').total)} on Instagram and ${num(+l('facebook').total)} on Facebook`; });
  draw('soc-switch', ['social'], (e) => e.replaceChildren(...[['both', 'Both'], ['instagram', 'Instagram'], ['facebook', 'Facebook']].map(([k, l]) => btn(l, 'pf', k, S.pf === k))));
  draw('soc-note', ['efficiency', 'social'], (e) => { const W = chosen(weeks()), ok = wholeDays(), d = W.days.filter((x) => ok.has(x)); e.textContent = (d.length < W.days.length ? (d.length ? `Full figures run to ${nice(d[d.length - 1])}, so the change compares the same days of the week before. ` : 'No full days from Instagram and Facebook yet for this week. ') : '') + 'Views, visits and clicks may include people who saw an ad.'; });
  draw('foot-date', ['efficiency'], (e) => { e.textContent = nice(lastDay()); });

  // ---------- clicks ----------
  const tab = (id, focus) => {
    const T = [...document.querySelectorAll('[role=tab]')]; if (!T.some((t) => t.dataset.tab === id)) id = 'overview'; S.tab = id;
    T.forEach((t) => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    document.querySelectorAll('[role=tabpanel]').forEach((p) => { p.hidden = p.id !== 'tab-' + id; }); again();
  };
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-tab]'); if (t) { tab(t.dataset.tab); const g = t.dataset.go && document.getElementById(t.dataset.go); if (g) g.scrollIntoView({block: 'start'}); return; }
    const b = ev.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, v = b.dataset.val;
    if (a === 'older' || a === 'newer') { const ws = weeks(), n = ws[ws.indexOf(chosen(ws)) + (a === 'older' ? -1 : 1)]; if (n) S.wk = n.mon; }
    else if (a === 'week') S.wk = v; else if (a === 'measure') S.m = v; else if (a === 'smeasure') S.sm = v; else if (a === 'site') S.site = S.site === v ? null : v; else if (a in S) S[a] = v;
    if (S.wk) { const f = weeks().filter((w) => w.days.length === 7).pop(); if (f && S.wk === f.mon) S.wk = null; }
    again();
    if (b.isConnected) return; const n = document.querySelector(`[data-act="${a}"][data-val="${v}"]`); if (n && n.focus) n.focus({preventScroll: true});
  });
  document.addEventListener('change', (ev) => { if (ev.target.matches('[data-act=pickweek]')) { S.wk = ev.target.value; const f = weeks().filter((w) => w.days.length === 7).pop(); if (f && S.wk === f.mon) S.wk = null; again(); } });
  document.addEventListener('keydown', (ev) => { const t = ev.target.closest && ev.target.closest('[role=tab]'), n = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (!t || !n) return; const T = [...document.querySelectorAll('[role=tab]')]; tab(T[(T.indexOf(t) + n + T.length) % T.length].dataset.tab, true); });
  let wide = window.innerWidth, r; window.addEventListener('resize', () => { if (window.innerWidth === wide) return; wide = window.innerWidth; clearTimeout(r); r = setTimeout(again, 160); });
  window.HW_TAB_OPEN = tab;
  if (document.querySelector('[role=tab]')) tab('overview');
})();
