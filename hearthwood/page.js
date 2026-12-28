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
  const S = {tab: 'overview', wk: null, m: 'families', sm: 'follows', pf: 'both', ads: 'week', quiz: '1', who: 'all', q: 'all', site: null};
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
    ['families', 'Families joined', num, 1, 'Both quizzes together'], ['cost', 'Cost per family', money, -1, 'All ad spend, all families'], ['spend', 'Ad spend', money, 0],
    ['perfect', 'Perfect families', num, 1, 'Independent school, £900k+'], ['pcost', 'Cost per perfect family', money, -1], ['hot', 'Hot families', num, 1, 'Can afford it, work from home'],
    ['visitors', 'Website visitors', num, 0], ['open', 'Visitors who open the quiz', pc1, 1], ['finish', 'Openers who join', pc1, 1], ['confirmed', 'Confirmed their email', pc0, 1]];
  const SOC = [['follows', 'New followers', num, 1], ['views', 'Views', num, 1], ['visits', 'Profile visits', num, 1], ['link_clicks', 'Link clicks', num, 1, 'To the website'], ['per1k', 'New followers per 1,000 views', one, 1], ['clicks1k', 'Link clicks per 1,000 views', one, 1]];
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
  const change = (now, was, k, good) => {
    const a = now[k], b = was[k]; if (a == null || b == null || !b) return ['', ''];
    const p = Math.round((a / b - 1) * 100), x = (now.base || {})[k], y = (was.base || {})[k];
    return [p === 0 ? 'Same' : (p > 0 ? '+' : '−') + Math.abs(p) + '%', good && (/cost|^c$/.test(k) ? costReal(p, a, b, x, y) : real(p, x, y)) ? (p * good > 0 ? 'good' : 'bad') : 'flat', p];
  };
  const showChange = (d, [text, tone, p]) => {
    d.className = 'num chg ' + tone; d.replaceChildren(); if (!text) return;
    if (tone !== 'flat') { const i = el('i', p > 0 ? '▲' : '▼'); i.setAttribute('aria-hidden', 'true'); d.append(i); d.title = tone === 'good' ? 'Better than the week before' : 'Worse than the week before'; }
    d.append(document.createTextNode(text));
  };
  const matrix = (t, list, get, keep, cur, act, all) => {
    const ws = weeks(), W = chosen(ws), shown = ws.slice(-7); if (!shown.includes(W)) shown.unshift(W);
    const i0 = shown.indexOf(W), use = (w) => w.days.filter(keep), vals = shown.map((w) => get(use(w))), nowDays = use(W), was = W.mon === FIRST ? {} : get(before(nowDays));
    const cls = (i) => (i === i0 ? ' on' : i === i0 - 1 ? ' prev' : ' far');
    const head = el('thead'), hr = head.insertRow(); hr.append(el('th', ''));
    shown.forEach((w, i) => { const th = el('th', null, 'num wk' + cls(i)), d = use(w); th.append(btn(d.length ? ends(d) : ends(w.days), 'week', w.mon, i === i0, 'v-wk')); hr.append(th); });
    hr.append(el('th', 'Change', 'num')); if (all) hr.append(el('th', 'Since launch', 'num all'));
    const body = el('tbody');
    for (const [k, name, f, good, note] of list) {
      const tr = body.insertRow(), c = tr.insertCell(); if (k === cur) tr.className = 'cur';
      c.append(btn(name, act, k, k === cur, 'v-row')); if (note) c.append(el('small', note));
      const full = vals.map((v, i) => (use(shown[i]).length === 7 ? v[k] : null)).filter((v) => v != null), best = good && full.length > 1 ? (good > 0 ? Math.max(...full) : Math.min(...full)) : null;
      vals.forEach((v, i) => { const d = tr.insertCell(); d.className = 'num wk' + cls(i) + (best != null && v[k] === best ? ' best' : ''); d.textContent = f(v[k]); });
      showChange(tr.insertCell(), change(vals[i0], was, k, good));
      if (all) { const a = tr.insertCell(); a.className = 'num all'; a.textContent = f(all[k]); }
    }
    t.replaceChildren(head, body);
  };
  const lastDay = () => { const ws = weeks(), w = ws[ws.length - 1]; return w.days[w.days.length - 1]; };
  draw('wk-table', BASE, (t) => matrix(t, ROWS, figures, () => true, S.m, 'measure', launch(lastDay())));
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
  draw('say', BASE, (e) => { const n = figures(chosen(weeks()).days); e.textContent = `${num(n.families)} families joined, at ${money(n.cost)} each.`; });
  draw('say-more', BASE, (e) => {
    const ws = weeks(), W = chosen(ws), n = figures(W.days), b = W.mon === FIRST ? null : figures(before(W.days)), full = ws.filter((w) => w.days.length === 7), out = [];
    if (W.days.length === 7) {
      const top = full.every((w) => w === W || figures(w.days).families < n.families), low = full.every((w) => w === W || figures(w.days).cost > n.cost);
      if (top && low) out.push('More families and a lower cost than any other week.'); else if (top) out.push('More families than any other week.'); else if (low) out.push('The lowest cost of any week.');
    }
    if (b) {
      if (!out.length) out.push(`The week before it was ${num(b.families)} at ${money(b.cost)}.`);
      const bad = ROWS.filter((r) => change(n, b, r[0], r[3])[1] === 'bad').map((r) => r[1].toLowerCase());
      out.push(bad.length ? `Going the wrong way: ${bad.join(', ')}.` : 'Nothing got worse.');
    }
    e.textContent = out.join(' ');
  });

  // ---------- written notes ----------
  const notes = (name, kind, empty) => draw(name, ['efficiency', 'cro'], (e) => {
    const W = chosen(weeks()), r = rows('cro').filter((x) => x.kind === kind && x.week_to === W.sun); e.replaceChildren();
    if (!r.length) { e.append(el('p', empty || 'No notes were written for this week. Choose 21 to 27 Dec to see the latest.', 'hw-muted')); return; }
    for (const x of r) { const d = el('div', null, 'v-note'); d.append(el('h3', x.title), el('p', x.note)); if (x.next) { const p = el('p', null, 'do'); p.append(el('b', 'Next: '), document.createTextNode(x.next)); d.append(p); } e.append(d); }
  });
  notes('n-good', 'good'); notes('n-work', 'work'); notes('n-ads', 'ads'); notes('n-web', 'website'); notes('n-fam', 'families'); notes('n-soc', 'social');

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
  draw('ad-line', ADS, (e) => { const {known, avg} = adList(); e.textContent = known ? `Straight from an ad, a family cost ${money(avg)}. The Overview figure is lower because it also counts families who came for free.` : 'Spend for each ad is added once the week is over.'; });
  draw('ad-table', ADS, (tb) => {
    const {list, known, avg} = adList(); tb.replaceChildren(); if (!known) return;
    const finder = list.filter((x) => x.p >= 5).sort((x, y) => x.pc - y.pc)[0];
    for (const a of list.filter((x) => x.s >= 5).sort((x, y) => y.s - x.s)) {
      const tr = tb.insertRow(), [n, sm] = adName(a.r), c = tr.insertCell(); c.append(el('span', n, 'v-name'), el('small', sm));
      const v = a === finder ? ['Best for perfect families', 'good'] : !a.f && a.s >= avg * 4 ? ['No families', 'bad'] : a.f < 5 ? ['Too few to judge', 'flat'] : a.c <= avg * 0.9 ? ['Good value', 'good'] : a.c <= avg * 1.5 ? ['About average', 'flat'] : ['Expensive', 'bad'];
      const vc = tr.insertCell(); vc.className = 'chg ' + v[1]; vc.textContent = v[0];
      [[num(a.f)], [money(a.c), 'strong'], ['£' + num(a.s)], [num(a.p)], [money(a.pc), 'strong']].forEach(([t, k]) => { const d = tr.insertCell(); d.className = 'num' + (k ? ' ' + k : ''); d.textContent = t; });
    }
  });
  draw('ad-quiet', ADS, (e) => { const q = S.ads === 'week' && S.wk == null ? adList().list.filter((a) => a.on && a.s < 5) : []; e.textContent = q.length ? `Switched on, but Meta barely showed them: ${q.map((a) => adName(a.r)[0] + ' (' + adName(a.r)[1] + ')').join(', ')}.` : ''; });
  const tableRows = (tb, list) => { tb.replaceChildren(); for (const r of list) { const tr = tb.insertRow(); r.forEach((v, i) => { const d = tr.insertCell(); d.textContent = v; d.className = i ? 'num' : 'strong'; }); } };
  draw('hours', ['hourly', 'leads'], (tb) => {
    const h = rows('hourly'), from = h[0].from, to = h[0].to, fam = rows('leads').filter((r) => r.source === 'meta' && day(r) >= from && day(r) <= to), all = sum(h, (r) => r.spend);
    tableRows(tb, [['Midnight to 5am', 0, 5], ['5am to 9am', 5, 9], ['9am to 5pm', 9, 17], ['5pm to 8pm', 17, 20], ['8pm to midnight', 20, 24]].map(([n, a, b]) => {
      const s = sum(h.filter((r) => +r.hour >= a && +r.hour < b), (r) => r.spend), f = fam.filter((r) => { const x = +String(r.joined).slice(11, 13); return x >= a && x < b; }); return [n, num(f.length), money(f.length ? s / f.length : null), num(f.filter(perfect).length), pc0(rate(s, all))]; }));
  });
  const demo = (name, k, order) => draw(name, ['demo'], (tb) => {
    const d = rows('demo'), s = sum(d, (r) => r.spend), l = sum(d, (r) => r.meta_leads);
    tableRows(tb, order.map((g) => { const x = d.filter((r) => r[k] === g), xs = sum(x, (r) => r.spend), xl = sum(x, (r) => r.meta_leads), p = xl ? Math.round((xs / xl / (s / l) - 1) * 100) : 0; return [g === 'Unknown' ? 'Not known' : g.replace('-', ' to '), pc0(rate(xs, s)), xl < 5 ? 'Too few to say' : Math.abs(p) < 5 ? 'Average' : `${Math.abs(p)}% ${p < 0 ? 'cheaper' : 'dearer'}`]; }));
  });
  demo('who-gender', 'gender', ['Female', 'Male', 'Unknown']); demo('who-age', 'age', ['18-24', '25-34', '35-44', '45-54', '55-64', '65+']);

  // ---------- website ----------
  draw('quizzes', ['leads', 'efficiency', 'adweeks', 'conversion'], (tb) => {
    const W = chosen(weeks()), ph = rows('conversion').filter((r) => r.kind === 'week');
    const q = (k, ds, mon) => {
      const D = new Set(ds), w = rows('leads').filter((r) => String(r.quiz) === k && D.has(day(r))), sp = rows('adweeks').filter((r) => r.week_to === shift(mon, 6) && isQ2(r.campaign) === (k === '2')), mine = new Set(sp.map(key)), s = sum(sp, (r) => r.spend), f = w.filter((r) => mine.has(key(r))).length, p = ph.find((r) => String(r.quiz) === k && r.key === mon);
      return {f: w.length, cost: s && f ? s / f : null, open: p && +p.n1 >= 40 ? rate(+p.n2, +p.n1) : null, join: p && +p.n2 >= 20 ? rate(+p.n4, +p.n2) : null, perf: rate(w.filter(perfect).length, w.length), conf: rate(w.filter(yes).length, w.length),
        base: {f: [w.length], cost: [f], open: p ? [+p.n2, +p.n1] : null, join: p ? [+p.n4, +p.n2] : null, perf: [w.filter(perfect).length, w.length], conf: [w.filter(yes).length, w.length]}};
    };
    const N = ['1', '2'].map((k) => q(k, W.days, W.mon)), P = ['1', '2'].map((k) => (W.mon === FIRST ? {} : q(k, before(W.days), shift(W.mon, -7)))); tb.replaceChildren();
    for (const [l, k, f, good] of [['Families joined', 'f', num, 1], ['Cost per family, straight from its ads', 'cost', money, -1], ['Visitors who open it', 'open', pc0, 1], ['Openers who join', 'join', pc0, 1], ['Perfect families', 'perf', pc0, 1], ['Confirmed their email', 'conf', pc0, 1]]) {
      const tr = tb.insertRow(); tr.insertCell().append(el('span', l, 'v-name'));
      N.forEach((n, i) => { const d = tr.insertCell(); d.className = 'num strong'; d.textContent = f(n[k]); showChange(tr.insertCell(), change(n, P[i], k, good)); });
    }
  });
  draw('fun-switch', ['conversion'], (e) => e.replaceChildren(btn('Quiz 1', 'quiz', '1', S.quiz === '1'), btn('Quiz 2', 'quiz', '2', S.quiz === '2')));
  const funnel = () => {
    const c = rows('conversion').filter((r) => String(r.quiz) === S.quiz), top = c.find((r) => r.kind === 'top'), steps = c.filter((r) => r.kind === 'step').sort((a, b) => a.n2 - b.n2);
    const L = [['Opened the quiz', +top.n2], ...steps.map((s) => [s.label, +s.n1]), ['Joined', +top.n4]].map((r, i, a) => ({l: r[0], n: r[1], lost: i ? Math.max(0, a[i - 1][1] - r[1]) : 0, pct: i ? rate(Math.max(0, a[i - 1][1] - r[1]), a[i - 1][1]) : 0, of: a[0][1], from: i ? a[i - 1][0] : ''}));
    return {L, big: L.filter((x) => x.pct >= 10)};
  };
  draw('fun-line', ['conversion'], (e) => { const {L, big} = funnel(), last = L[L.length - 1]; e.textContent = `${pc0(rate(last.n, last.of))} of people who open Quiz ${S.quiz} go on to join. Red marks the steps where one in ten or more leave.`; });
  draw('funnel', ['conversion'], (box) => {
    const {L, big} = funnel(); box.replaceChildren();
    for (const r of L) { const d = el('div', null, 'v-step' + (big.includes(r) ? ' big' : '')), t = el('div', null, 'trk'), f = el('div', null, 'fl'); f.style.width = Math.max(1, (100 * r.n) / r.of) + '%'; t.append(f); d.append(el('span', r.l, 'l'), t, el('span', num(r.n), 'n'), el('span', r.pct >= 5 ? `${Math.round(r.pct)}% left` : '', 'x')); box.append(d); }
  });
  draw('sources', ['conversion'], (tb) => {
    const g = (k) => (k === 'launch' ? 'Quiz 1 main ads' : /^launch_q2/.test(k) ? 'Quiz 2 main ads' : k === 'christmas' ? 'Christmas ads' : k === 'reel' ? 'Reel ad' : /^areas/.test(k) ? 'Top towns ads' : /^(bighouses|big_homes)/.test(k) ? 'Big homes ads' : /chatgpt|^cmpn_/.test(k) ? 'ChatGPT ads' : /instagram/.test(k) ? 'Instagram profile' : /facebook/.test(k) ? 'Facebook page' : /google|bing|duckduckgo|yahoo/.test(k) ? 'Search' : /mumsnet/.test(k) ? 'Mumsnet' : k === 'ref:direct' ? 'Typed the address' : null);
    const G = new Map(); for (const r of rows('conversion').filter((x) => x.kind === 'src')) { const n = g(r.key); if (!n) continue; const o = G.get(n) || [0, 0, 0]; o[0] += +r.n1 || 0; o[1] += +r.n2 || 0; o[2] += +r.n4 || 0; G.set(n, o); }
    tableRows(tb, [...G].filter(([, n]) => n[0] >= 40).sort((a, b) => b[1][2] / b[1][0] - a[1][2] / a[1][0]).map(([n, v]) => [n, num(v[0]), pc0(rate(v[1], v[0])), pc0(rate(v[2], v[0]))]));
  });

  // ---------- families ----------
  const upTo = () => { const l = lastDay(); return rows('leads').filter((r) => day(r) <= l); };
  const FAM = ['leads', 'efficiency'];
  const people = () => { const W = chosen(weeks()), D = new Set(W.days); return upTo().filter((r) => (S.q === 'all' || String(r.quiz) === S.q) && (S.who === 'all' || (S.who === 'week' ? D.has(day(r)) : perfect(r)))); };
  const top = (list, k, n) => { const c = new Map(); let base = 0; for (const r of list) { const v = [...new Set(arr(r[k]))]; if (!v.length) continue; base++; v.forEach((x) => c.set(x, (c.get(x) || 0) + 1)); } return {base, list: [...c].sort((a, b) => b[1] - a[1]).slice(0, n || 99).map(([a, m]) => ({a, n: m, p: rate(m, base)}))}; };
  draw('pf-title', FAM, (e) => { const all = upTo(), p = all.filter(perfect); e.textContent = `The perfect family: ${num(p.length)} so far, ${pc0(rate(p.length, all.length))} of everyone`; });
  // traits are picked by hand; the shares are worked out live, perfect families against everyone
  const TRAITS = [
    ['Money', [['Own a home with over £500,000 equity', (r) => r.own_home, (r) => r.own_home === 'Yes, with over £500,000 equity'], ['Could spend £1.2 million or more', (r) => r.budget, (r) => RICH.has(r.budget) && r.budget !== '£900,000 to £1.2 million']]],
    ['Children', [['Two or more children', (r) => r.children, (r) => /^(2|3|4|5)/.test(r.children)], ['A child aged 4 to 10', (r) => r.ages, (r) => arr(r.ages).some((a) => a === '4 to 6' || a === '7 to 10')], ['A child aged 11 to 17', (r) => r.ages, (r) => arr(r.ages).some((a) => /^(11|13|16)/.test(a))]]],
    ['Life', [['In the city two or more days a week', (r) => r.city_days, (r) => r.city_days === 'Every day' || r.city_days === 'Two or three days a week'], ['Would move two hours or further', (r) => r.move_far, (r) => r.move_far === 'Up to two hours away' || r.move_far === 'Anywhere in England']]],
    ['Wants', [['A great education, a walk away', (r) => r.childhood, (r) => arr(r.childhood).includes('A great education, a walk away')], ['Safe to roam free, with no cars', (r) => r.childhood, (r) => arr(r.childhood).includes('Safe to roam free, with no cars')], ['Village traditions', (r) => r.priorities, (r) => arr(r.priorities).includes('Village traditions')]]],
    ['Worries', [['The location', (r) => r.worry, (r) => arr(r.worry).includes('The location')], ['The price and the charge', (r) => r.worry, (r) => arr(r.worry).includes('The price and the charge')], ['The quality of the school', (r) => r.worry, (r) => arr(r.worry).includes('The quality of the school')]]]];
  draw('pf-table', FAM, (tb) => {
    const all = upTo(), p = all.filter(perfect), share = (l, has, is) => { const a = l.filter(has); return rate(a.filter(is).length, a.length); }; tb.replaceChildren();
    for (const [g, list] of TRAITS) list.forEach(([l, has, is], i) => {
      const tr = tb.insertRow(), a = share(p, has, is), b = share(all, has, is); if (!i) tr.className = 'first';
      const h = tr.insertCell(); h.className = 'grp'; h.textContent = i ? '' : g; const n = tr.insertCell(); n.className = 'strong'; n.textContent = l;
      const c = tr.insertCell(), t = el('div', null, 'v-pair'), f = el('i'), m = el('b'); c.className = 'barcell'; f.style.width = a + '%'; m.style.left = b + '%'; t.append(f, m); c.append(t);
      [pc0(a), pc0(b)].forEach((v, j) => { const d = tr.insertCell(); d.className = 'num' + (j ? '' : ' strong'); d.textContent = v; });
    });
  });
  draw('pf-line', [...FAM, 'spend'], (e) => {
    const p = upTo().filter(perfect), areas = top(p, 'area', 4).list.map((x) => x.a), sp = new Map(rows('spend').map((r) => [key(r), r])), g = new Map(); p.forEach((r) => { if (sp.has(key(r))) g.set(key(r), (g.get(key(r)) || 0) + 1); });
    const best = [...g].filter(([, n]) => n >= 5).map(([k, n]) => [sp.get(k), n, +sp.get(k).spend / n]).sort((a, b) => a[2] - b[2])[0];
    e.textContent = `Most live in ${areas.slice(0, -1).join(', ')} and ${areas[areas.length - 1]}. ${best ? `The ad that finds them for least is ${adName(best[0])[0]}, on Quiz ${isQ2(best[0].campaign) ? 2 : 1}: ${best[1]} of them, at ${money(best[2])} each.` : ''}`;
  });
  draw('who-switch', FAM, (e) => { const g = (l, list) => { const d = el('div', null, 'v-seg'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', l); d.append(...list); return d; };
    e.replaceChildren(g('Which families', [btn('Everyone', 'who', 'all', S.who === 'all'), btn(ends(chosen(weeks()).days), 'who', 'week', S.who === 'week'), btn('Perfect families', 'who', 'perfect', S.who === 'perfect')]), g('Which quiz', [btn('Both quizzes', 'q', 'all', S.q === 'all'), btn('Quiz 1', 'q', '1', S.q === '1'), btn('Quiz 2', 'q', '2', S.q === '2')]), el('span', num(people().length) + ' families', 'hw-muted')); });
  const Q = [
    ['Home and money', [['budget', 'Budget for a home'], ['own_home', 'Own their home now'], ['estate_charge', 'A fair yearly estate charge'], ['rooms', 'Extra rooms they want']]],
    ['Children and school', [['children', 'How many children'], ['ages', 'Families with a child aged'], ['school_now', 'School now'], ['fees_now', 'School fees they pay now']]],
    ['The life they want', [['childhood', 'The childhood they want'], ['priorities', 'What matters most'], ['adults_love', 'What parents would love'], ['kids_love', 'What children would love']]],
    ['Moving', [['worry', 'What worries them'], ['move_far', 'How far they would move'], ['city_days', 'Days in the city'], ['school_planned', 'School planned for younger children']]]];
  draw('answers', FAM, (box) => {
    const P = people(); box.replaceChildren();
    for (const [g, qs] of Q) {
      const sec = el('div', null, 'v-group'), grid = el('div', null, 'v-qs'); sec.append(el('h3', g), grid);
      for (const [k, l] of qs) {
        const t = top(P, k), d = el('div', null, 'v-q'); if (!t.base) continue; d.append(el('h4', l));
        const line = (x) => { const r = el('div', null, 'v-a'), tr = el('div', null, 'trk'), f = el('div', null, 'fl'); f.style.width = x.p + '%'; tr.append(f); r.append(el('span', x.a, 'l'), el('span', pc0(x.p), 'n'), tr); return r; };
        d.append(...t.list.slice(0, 4).map(line));
        if (t.list.length > 4) { const m = el('details'); m.append(el('summary', `${t.list.length - 4} more`), ...t.list.slice(4).map(line)); d.append(m); }
        if (P.length - t.base > P.length * 0.1) d.append(el('p', `Asked of ${num(t.base)} families`, 'hw-muted'));
        grid.append(d);
      }
      box.append(sec);
    }
  });
  draw('estate-rows', ['estate'], (tb) => tableRows(tb, rows('estate').map((r) => [r.home, r.homes, ...['estate_fee', 'club', 'heat', 'total', 'per_month'].map((k) => '£' + Number(r[k]).toLocaleString('en-GB'))])));

  // ---------- map: families as shaded areas, sites as numbered pins ----------
  const proj = (lat, lng) => { const M = window.HW_MAP; return [(lng + 11) * 60 * M.k, (M.yy0 - (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI) * 60 * M.k]; };
  const miles = (a, b, c, d) => { const r = Math.PI / 180, h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2; return 7917.6 * Math.asin(Math.sqrt(h)); };
  const FOCUS = '1', VIEW = [172, 335, 282, 345], SHADE = [[1, '#cfe0d5'], [4, '#9dbfa9'], [10, '#5f8f74'], [20, '#1f3a2e']];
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
      const b = btn(null, 'site', x.id, on, 'v-site' + (x.id === FOCUS ? ' focus' : '')); b.append(el('i', x.id), el('span', x.s.name)); c.append(b, el('small', x.id === FOCUS ? x.s.area + ' · our focus' : x.s.area)); if (on) c.append(el('small', x.s.travel));
      [x.a, x.b, x.c].forEach((v, i) => { const d = tr.insertCell(); d.className = 'num' + (i === 2 ? ' strong' : ''); d.textContent = num(v); });
    }
  });
  draw('map-note', MAP, (e) => { e.textContent = `${num(placed().length)} of ${num(people().length)} families gave a postcode we can place. One hour is 45 miles and two hours is 90, in a straight line, so treat it as a rough guide.`; });

  // ---------- social ----------
  draw('soc-say', ['efficiency', 'social'], (e) => { const r = rows('social'), l = (p) => r.filter((x) => x.platform === p && !blank(x.total)).sort((a, b) => (a.date < b.date ? 1 : -1))[0], i = l('instagram'), f = l('facebook'); e.textContent = `${num(+i.total + +f.total)} followers: ${num(+i.total)} on Instagram, ${num(+f.total)} on Facebook.`; });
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
    const t = ev.target.closest('[data-tab]'); if (t) { tab(t.dataset.tab); return; }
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
