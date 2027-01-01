// The village: one house for every family, in the home their budget buys. 1 Jan 2027.
// Needs window.HW_VILLAGE (names and money answers, only sent after the password) and window.HW_ALL. Without them the section stays hidden.
(() => {
  const box = document.getElementById('village'); if (!box) return;
  const $ = (q) => box.querySelector(q), el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const num = (n) => Math.round(n).toLocaleString('en-GB'), pct = (a, b) => (b ? Math.round((100 * a) / b) : 0) + '%';
  const say = (x) => (x === 'Independent school' ? 'Private school' : x);
  const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(' | ') : []).filter(Boolean);
  const RICH = new Set(['£900,000 to £1.2 million', '£1.2 million to £1.5 million', '£1.5 million to £2 million', '£2 million to £3 million', 'Over £3 million']);
  const HOME = {
    5: {name: '5‑bed homes', one: 'a 5‑bed home on the lake', where: 'On the lake', budget: '£1.2 million or more'},
    4: {name: '4‑bed homes', one: 'a 4‑bed home', where: 'Round their own green', budget: '£900,000 to £1.2 million'},
    3: {name: '3‑bed homes', one: 'a 3‑bed home', where: 'Round their own green', budget: '£700,000 to £900,000'},
    2: {name: '2‑bed homes', one: 'a 2‑bed cottage', where: 'Round their own green', budget: '£500,000 to £700,000'},
    0: {name: 'No home yet', one: 'no home yet', where: 'Edge of the village', budget: 'Under £500,000, or not sure'}};
  const ORDER = [5, 4, 3, 2, 0];
  const typeOf = (r) => {
    const p = {'2-bed cottage': 2, '3-bed home': 3, '4-bed family home': 4, '5-bed lakeside': 5, 'More than £1.5 million': 5}[r.pick]; if (p) return p;
    if (['£500,000 to £700,000', 'Under £700,000', '£550,000 to £750,000'].includes(r.budget)) return 2;
    return r.budget === '£700,000 to £900,000' ? 3 : r.budget === '£900,000 to £1.2 million' ? 4 : RICH.has(r.budget) ? 5 : 0;
  };

  // ---------- families ----------
  let F = [], LAST = '';
  const load = () => {
    const key = (d, r, kids, move) => [d, r.budget, r.area, kids, move, r.score].map((x) => x ?? '').join('|'), Q = new Map();
    for (const l of window.HW_ALL) { const k = key(String(l.joined).slice(5, 10).replace('-', ''), l, l.children, l.move_far); if (!Q.has(k)) Q.set(k, []); Q.get(k).push(l); }
    F = window.HW_VILLAGE.map((r, i) => {
      const l = (Q.get(key(r.day, r, r.kids, r.move)) || []).shift() || {}, f = {...r, i, type: typeOf(r)};
      f.date = l.joined ? String(l.joined).slice(0, 10) : `${+r.day.slice(0, 2) >= 9 ? 2026 : 2027}-${r.day.slice(0, 2)}-${r.day.slice(2)}`;
      f.school = l.school_now || r.school; f.ages = list(r.ages); f.pri = list(r.pri); f.worry = list(r.worry); f.love = list(l.childhood);
      f.name = `${r.fn || ''} ${r.fam || ''}`.trim().replace(/\s+/g, ' ') || 'A family'; f.perfect = (f.school === 'Independent school' || f.school === 'A mix of both') && RICH.has(r.budget);
      f.aff = ''; try { if (r.income && window.HW_RULES) f.aff = HW_RULES.afford({home_pick: r.pick, income: r.income, deposit: r.deposit, consider_school: r.extra, children: r.kids, ages: f.ages}).verdict; } catch (e) { f.aff = ''; } if (!['yes', 'mid', 'no'].includes(f.aff)) f.aff = '';
      // strength: perfect, then private school, then hot or can afford it, then everyone else. Inside each, the ones with most in their favour come first
      const pays = f.school === 'Independent school' || f.school === 'A mix of both'; f.tier = f.perfect ? 0 : pays ? 1 : f.score === 'hot' || f.aff === 'yes' ? 2 : 3;
      f.rank = (3 - f.tier) * 1000 + ({yes: 20, mid: 10, no: -10}[f.aff] || 0) + ({hot: 8, warm: 4}[f.score] || 0) + (/over £500,000/i.test(f.own || '') ? 5 : 0) + (f.conf === true || f.conf === 'true' ? 2 : 0);
      return f;
    });
    LAST = F.reduce((a, f) => (f.date > a ? f.date : a), '');
  };
  // three grades and nothing else: best is a perfect family, good has a private school, is hot, or can afford the home, and the rest are white
  const TINT = [['#0a5fd0', '#0049a6'], ['#7db7fa', '#5b9ff0'], ['#ffffff', '#e2e7e3']], grade = (f) => (f.tier === 0 ? 0 : f.tier < 3 ? 1 : 2);
  const ONLY = {hot: ['lead', (f) => f.score === 'hot'], warm: ['lead', (f) => f.score === 'warm'], cold: ['lead', (f) => f.score === 'cold'], afford: ['afford', (f) => f.aff === 'yes'], equity: ['equity', (f) => /over £500,000/i.test(f.own || '')], fresh: ['fresh', (f) => Date.parse(LAST) - Date.parse(f.date) < 7 * 864e5]};
  let pick = 'all', found = null, picked = null, zone = null, LINE = {}; const only = new Set();
  const allowed = (f) => { const g = {}; for (const k of only) { const [n, fn] = ONLY[k]; g[n] = g[n] || fn(f); } return Object.values(g).every(Boolean); };
  const lit = (f) => (found ? found.has(f) : (pick === 'all' || grade(f) === (pick === 'best' ? 0 : 1)) && allowed(f)), picky = () => !!(found || pick !== 'all' || only.size);

  // ---------- the plan: a lake with the 5-bed homes on its shore, and a community for each other size, in rings round its own green. It grows with the number of families ----------
  let W = 1800, H = 1000, tall = null, PL = [], LB = {}, LY = '';
  const SIZE = {5: [11.8, 15, 13.8], 4: [12, 12, 14.2], 3: [11, 11.2, 13.2], 2: [9.8, 10.4, 12], 0: [9, 9.6, 11.2]}, N = 1440;
  const line = (P, z) => P.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') + (z ? 'Z' : ''), d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // best family gets the best house, in whichever order is chosen
  const settle = () => { LINE = {}; for (const t of ORDER) { LINE[t] = F.filter((f) => f.type === t).sort((a, b) => b.rank - a.rank || (a.date < b.date ? -1 : 1)); let i = 0; for (const p of PL) if (p.t === t) { p.f = LINE[t][i++]; if (p.f) p.f.place = i; } } PL = PL.filter((p) => p.f); };
  const pebble = (rx, ry, h) => {
    const S = Array.from({length: N}, (_, i) => { const a = (i / N) * 2 * Math.PI, r = 1 + h[0] * Math.cos(2 * a + h[1]) + h[2] * Math.cos(3 * a + h[3]); return [rx * r * Math.cos(a), ry * r * Math.sin(a)]; });
    const nor = S.map((p, i) => { const a = S[(i - 10 + N) % N], b = S[(i + 10) % N], L = d2(a, b); return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; }), off = (d) => S.map((p, i) => [p[0] + nor[i][0] * d, p[1] + nor[i][1] * d]);
    return {S, off, ang: (i) => (Math.atan2(nor[i][1], nor[i][0]) * 180) / Math.PI + 90};
  };
  const len = (P) => P.reduce((n, p, i) => n + d2(p, P[(i + 1) % N]), 0);
  const plan = () => {
    const fam = {}; for (const t of ORDER) fam[t] = F.filter((f) => f.type === t).sort((a, b) => b.rank - a.rank || (a.date < b.date ? -1 : 1));
    const grow = Math.max(1, Math.sqrt(F.length / 1250)), near = {}; for (const t of [4, 3, 2, 0]) near[t] = tall ? (N * 3) / 4 : N / 2;
    const M = {}, GAP = 16, LANE = 42, turnUp = (i, c) => { const d = (((i - c) % N) + N) % N; return Math.min(d, N - d); };
    // homes evenly spaced along part of a ring
    const row = (out, p, C, d, i0, i1, n) => { if (n < 1) return; let L = 0; for (let i = i0; i < i1; i++) L += d2(C[i % N], C[(i + 1) % N]); const st = L / n; let acc = st / 2, c = 0; for (let i = i0; i < i1 && c < n; i++) { const a = C[i % N], b = C[(i + 1) % N], D = d2(a, b); while (acc <= D && c < n) { const q = acc / D; out.push({x: a[0] + (b[0] - a[0]) * q, y: a[1] + (b[1] - a[1]) * q, a: p.ang(i % N), i: i % N, d, st}); acc += st; c++; } acc -= D; } };
    // the lake is as long as it needs to be to give every 5-bed home its own place on the shore
    { const sx = tall ? 1.18 : 1.3, h = tall ? [0.02, 0.6, 0.03, 1.9] : [0.03, 2.3, 0.032, 2.0], k = Math.min(385 * grow, Math.max(260, ((fam[5].length * SIZE[5][2]) / len(pebble(100 * sx, 100, h).off(16))) * 100)), p = pebble(k * sx, k, h), out = []; row(out, p, p.off(16), 0, 0, N, fam[5].length); const c = tall ? N / 4 : 0; out.sort((a, b) => turnUp(a.i, c) - turnUp(b.i, c)); M[5] = {p, out, edge: 50, lanes: [36]}; }
    // a community: rings of homes, both sides of each lane, with four footpaths through to the green
    for (const t of [4, 3, 2, 0]) { const n = fam[t].length; if (!n) continue; const g = (tall ? 1.3 : 1.08) * grow, h = {4: [0.05, 0.4, 0.04, 1], 3: [0.05, 2.2, 0.05, 2.6], 2: [0.05, 1.2, 0.04, 4], 0: [0.04, 3, 0.05, 0.3]}[t], p = pebble(104 * g, 72 * g, h), ring = (m) => [14, ...Array.from({length: m * 2}, (_, r) => 14 + 21 + Math.floor(r / 2) * LANE + (r % 2 ? 31 : 11.4))];
      let m = 1; const cap = (m) => ring(m).reduce((s, d) => s + len(p.off(d)) - 4 * GAP, 0) / SIZE[t][2]; while (cap(m) < n && m < 40) m++;
      // the last ring is only half used if that fits better
      let D = ring(m); if (D.slice(0, -1).reduce((s, d) => s + len(p.off(d)) - 4 * GAP, 0) / SIZE[t][2] >= n) D = D.slice(0, -1);
      const paths = [0, 1, 2, 3].map((q) => Math.round(near[t] + (q * N) / 4) % N), seg = []; for (const d of D) { const C = p.off(d), per = len(C) / N, g2 = Math.round(GAP / 2 / per); for (let q = 0; q < 4; q++) { const i0 = paths[q] + g2, i1 = paths[q] + N / 4 - g2; seg.push({d, C, i0, i1, l: (i1 - i0) * per}); } }
      const all = seg.reduce((s, q) => s + q.l, 0); let left = n; seg.forEach((q) => { const v = (n * q.l) / all; q.n = Math.floor(v); q.r = v - q.n; left -= q.n; }); [...seg].sort((a, b) => b.r - a.r).slice(0, left).forEach((q) => q.n++);
      const out = []; seg.forEach((q) => row(out, p, q.C, q.d, q.i0, q.i1, q.n)); const c = near[t]; out.sort((a, b) => a.d - b.d || turnUp(a.i, c) - turnUp(b.i, c)); const last = D[D.length - 1]; M[t] = {p, out, edge: last + 26, lanes: Array.from({length: Math.ceil((D.length - 1) / 2)}, (_, r) => 14 + 21 + 21.2 + r * LANE - 0), paths, last}; }
    // put them on the ground: the lake first, the communities in a row below it (two rows on a phone)
    const size = (t) => { const P = M[t].p.off(M[t].edge), X = P.map((q) => q[0]), Y = P.map((q) => q[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; }, Q = [4, 3, 2, 0].filter((t) => M[t]), lines = tall ? [Q.slice(0, 2), Q.slice(2)] : [Q], gap = tall ? 26 : 40, B = {}; for (const t of [5, ...Q]) B[t] = size(t);
    const put = (t, cx, cy) => { M[t].x = cx; M[t].y = cy; };
    if (tall) { const wide = (L) => L.reduce((s, t) => s + B[t][2] - B[t][0], 0) + gap * (L.length - 1), mx = 22, my = 26; W = Math.max(B[5][2] - B[5][0], ...lines.map(wide)) + mx * 2; let y = my; put(5, W / 2 - (B[5][0] + B[5][2]) / 2, y - B[5][1]); y += B[5][3] - B[5][1] + 30;
      for (const L of lines) { const h = Math.max(...L.map((t) => B[t][3] - B[t][1])), sp = (W - mx * 2 - wide(L)) / (L.length + 1); let x = mx + sp; for (const t of L) { put(t, x - B[t][0], y + h / 2 - (B[t][1] + B[t][3]) / 2); x += B[t][2] - B[t][0] + gap + sp; } y += h + gap; } H = y - gap + my; }
    else { // the lake on the left, and the four communities gathered beside it as one settlement
      const mx = 40, my = 34, w = (t) => (B[t] ? B[t][2] - B[t][0] : 0), h = (t) => (B[t] ? B[t][3] - B[t][1] : 0), G = [[Q[0], Q[1]], [Q[2], Q[3]]], rows = G.map((L) => Math.max(...L.map(h))), cols = [0, 1].map((c) => Math.max(...G.map((L) => w(L[c])))), gx = 30, gy = 30, tot = rows[0] + rows[1] + gy, lh = h(5), inner = Math.max(lh, tot); H = inner + my * 2; W = mx * 2 + w(5) + cols[0] + cols[1] + gx * 2 + 16;
      H = Math.max(H, W / 2.02); put(5, mx - B[5][0], H / 2 - (B[5][1] + B[5][3]) / 2); const x1 = mx + w(5) + gx + 8, spare = (H - my * 2 - tot) / 3; let y = my + spare; G.forEach((L, r) => { L.forEach((t, c) => { if (B[t]) put(t, x1 + (c ? cols[0] + gx + 8 : 0) + cols[c] / 2 - (B[t][0] + B[t][2]) / 2, y + rows[r] / 2 - (B[t][1] + B[t][3]) / 2); }); y += rows[r] + gy + spare; }); }
    const on = (t, P) => P.map((q) => [q[0] + M[t].x, q[1] + M[t].y]), all5 = [5, ...Q];
    // one avenue from each community up to the lake road, with a line of trees each side
    const road = [], lake = on(5, M[5].p.off(36));
    for (const t of Q) { const E = on(t, M[t].p.off(M[t].last + 12)), a = E[near[t] % N]; let z = lake[0]; if (tall && lines[1].includes(t)) { const up = lines[0][lines[1].indexOf(t)] ?? lines[0][0]; z = on(up, M[up].p.off(M[up].last + 12))[N / 4]; } else if (!tall && (t === Q[1] || t === Q[3])) { const L = t === Q[1] ? Q[0] : Q[2], U = on(L, M[L].p.off(M[L].last + 12)); z = U[0]; } else for (const q of lake) if (d2(q, a) < d2(z, a)) z = q; road.push(Array.from({length: 25}, (_, n) => { const q = n / 24, u = 1 - q, e = tall ? 1 : 0, m = [0, 1].map((k) => (a[k] + z[k]) / 2), A = e ? [a[0], m[1]] : [m[0], a[1]], Z = e ? [z[0], m[1]] : [m[0], z[1]]; return [0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * q * A[k] + 3 * u * q * q * Z[k] + q ** 3 * z[k]); })); for (const i of M[t].paths) road.push([on(t, M[t].p.off(2))[i], E[i]]); }
    PL = []; for (const t of ORDER) { if (!M[t]) continue; M[t].out.forEach((p) => { PL.push({t, x: p.x + M[t].x, y: p.y + M[t].y, a: p.a, f: null, w: Math.min(SIZE[t][0] * 1.1, p.st - 2.2), h: SIZE[t][1]}); }); } settle();
    LB = {}; for (const t of all5) { const P = PL.filter((p) => p.t === t); if (!P.length) continue; const X = P.map((p) => p.x), Y = P.map((p) => p.y); LB[t] = {b: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], at: [M[t].x, M[t].y]}; }
    const lanes = all5.flatMap((t) => M[t].lanes.map((d) => line(on(t, M[t].p.off(d)), 1))).join('');
    LY = `<rect width="${W}" height="${H}" fill="#cfe0c2"/><path fill="#e0ecd6" d="${all5.map((t) => line(on(t, M[t].p.off(M[t].edge)), 1)).join('')}"/><path d="${road.map((p) => line(p)).join('')}" fill="none" stroke="#e0ecd6" stroke-width="20" stroke-linecap="round"/><path d="${lanes}${road.map((p) => line(p)).join('')}" fill="none" stroke="#f4f8f0" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path fill="#c0dbad" d="${Q.map((t) => line(on(t, M[t].p.off(0)), 1)).join('')}"/><path d="${line(on(5, M[5].p.S), 1)}" fill="#bfdff2"/>`;
  };
  // a house is a small white block: a roof with one side in shade, and a soft shadow
  const rect = (p, x, y, w, h, s = 1, e = 0, g = 0) => { const a = (p.a * Math.PI) / 180, c = Math.cos(a) * s, d = Math.sin(a) * s, q = (u, v) => (p.x + e + u * c - v * d).toFixed(1) + ' ' + (p.y + g + u * d + v * c).toFixed(1); return `M${q(x, y)}L${q(x + w, y)}L${q(x + w, y + h)}L${q(x, y + h)}Z`; };
  const roof = (p, s) => rect(p, -p.w / 2, -p.h / 2, p.w, p.h, s), shade = (p, s) => rect(p, -p.w / 2, 0, p.w, p.h / 2, s);

  // ---------- view ----------
  const svg = $('.vsvg'), frame = $('.vframe'), labels = $('.vlabels'), tip = $('.vtip'), card = $('.vcard'), NS = 'http://www.w3.org/2000/svg';
  let V = {x: 0, y: 0, w: 1800}, anim = 0; const px = () => frame.clientWidth / V.w, MAXZ = 9, calm = matchMedia('(prefers-reduced-motion: reduce)'), tallOf = (w) => (w * frame.clientHeight) / (frame.clientWidth || 1), homeV = () => { const room = (frame.clientHeight || 1) - (tall && box.classList.contains('full') ? 72 : 0), w = Math.max(W, (H * frame.clientWidth) / room); return {w, x: (W - w) / 2, y: (H - (w * room) / (frame.clientWidth || 1)) / 2}; };
  const full = () => { const h = homeV(); return Math.abs(V.w - h.w) < W * 0.015 && Math.abs(V.x - h.x) < W * 0.01 && Math.abs(V.y - h.y) < H * 0.01; }, most = () => homeV().w * 1.15;
  // drag as far as you like, as long as half the view still has village in it
  const clamp = (v) => { const w = Math.min(most(), Math.max(W / MAXZ, v.w)), h = tallOf(w); return {w, x: Math.min(W - w * 0.4, Math.max(-w * 0.6, v.x)), y: Math.min(H - h * 0.4, Math.max(-h * 0.6, v.y))}; };
  const look = (v) => {
    V = clamp(v); const k = px(), show = V.w > W * 0.4; svg.setAttribute('viewBox', `${V.x} ${V.y} ${V.w} ${tallOf(V.w)}`); frame.classList.toggle('in', V.w < W * 0.985); atHome = full(); $('[data-v=all]').disabled = atHome; $('[data-v=in]').disabled = V.w <= W / MAXZ + 1; $('[data-v=out]').disabled = V.w >= most() - 1;
    labels.style.opacity = show ? 1 : 0; labels.inert = !show; for (const b of labels.children) { const l = LB[b.dataset.t]; b.style.transform = `translate(${(l.at[0] - V.x) * k}px,${(l.at[1] - V.y) * k}px) translate(-50%,-50%)`; }
  };
  const go = (v) => { cancelAnimationFrame(anim); v = clamp(v); if (calm.matches || document.hidden) return look(v); const a = {...V}, t0 = performance.now(), A = [a.x + a.w / 2, a.y + tallOf(a.w) / 2], B = [v.x + v.w / 2, v.y + tallOf(v.w) / 2]; const step = (t) => { const q = Math.min(1, (t - t0) / 420), e = 1 - (1 - q) ** 3, w = a.w * (v.w / a.w) ** e, m = Math.abs(v.w - a.w) < 1 ? e : (a.w - w) / (a.w - v.w); look({w, x: A[0] + (B[0] - A[0]) * m - w / 2, y: A[1] + (B[1] - A[1]) * m - tallOf(w) / 2}); if (q < 1) anim = requestAnimationFrame(step); }; anim = requestAnimationFrame(step); };
  // let go while moving and the map glides to a stop
  const glide = (vx, vy) => { if (calm.matches || Math.hypot(vx, vy) < 0.08) return; let last = performance.now(); const step = (t) => { const d = Math.min(40, t - last); last = t; const f = Math.exp(-d / 260); look({w: V.w, x: V.x - (vx * d) / px(), y: V.y - (vy * d) / px()}); vx *= f; vy *= f; if (Math.hypot(vx, vy) > 0.02) anim = requestAnimationFrame(step); }; anim = requestAnimationFrame(step); };
  const at = (x, y, w) => go({w, x: x - w / 2, y: y - tallOf(w) / 2}), home = () => go(homeV()), by = (f, x, y) => { x ??= V.x + V.w / 2; y ??= V.y + tallOf(V.w) / 2; const w = Math.min(most(), Math.max(W / MAXZ, V.w * f)), q = w / V.w; return {w, x: x - (x - V.x) * q, y: y - (y - V.y) * q}; };
  const side = () => (tall ? 0 : 348 / frame.clientWidth); // share of the map the card covers
  const toZone = (t) => { const b = LB[t].b, c = side(), w = Math.min(most(), Math.max((b[2] - b[0] + 90) / (1 - c), ((b[3] - b[1] + 110) * frame.clientWidth) / frame.clientHeight)); go({w, x: (b[0] + b[2]) / 2 - (w * (1 - c)) / 2, y: (b[1] + b[3]) / 2 - tallOf(w) / 2}); };

  // ---------- paint ----------
  const paint = () => {
    const sel = picked && PL.find((p) => p.f === picked);
    const draw = (Q, fade) => { const A = Q.filter((p) => lit(p.f)), Z = Q.filter((p) => !lit(p.f)); return `<g${fade ? ' opacity=".4"' : ''}><path fill="#fff" fill-opacity=".42" d="${Z.map((p) => roof(p)).join('')}"/><path fill="#1d3a12" fill-opacity=".24" d="${A.map((p) => rect(p, -p.w / 2, -p.h / 2, p.w, p.h, 1, 1.1, 1.8)).join('')}"/>${TINT.map(([c, d], n) => { const P = A.filter((p) => grade(p.f) === n); return `<path fill="${c}" d="${P.map((p) => roof(p)).join('')}"/><path fill="${d}" d="${P.map((p) => shade(p)).join('')}"/>`; }).join('')}</g>`; };
    $('.vh').innerHTML = (zone == null ? draw(PL) : draw(PL.filter((p) => p.t !== zone), true) + draw(PL.filter((p) => p.t === zone))) + (sel ? `<path fill="${TINT[grade(sel.f)][0]}" stroke="#1d1d1f" stroke-width="1.5" stroke-linejoin="round" d="${roof(sel, 1.4)}"/>` : '');
    const count = (A, g) => A.filter((f) => grade(f) === g).length;
    for (const b of labels.children) { const P = PL.filter((p) => p.t === +b.dataset.t).map((p) => p.f), n = P.filter(lit).length, name = HOME[b.dataset.t].name, best = count(P, 0), good = count(P, 1), note = picky() ? `of ${num(P.length)}` : best ? `${num(best)} best` : good ? `${num(good)} good` : ''; b.replaceChildren(el('b', num(n)), el('span', tall && b.dataset.t !== '5' ? name.replace(' homes', '') : name), ...(note ? [el('small', note)] : [])); b.setAttribute('aria-label', `${name}: ${num(n)} families, ${note}. Open.`); }
    const A = F.filter(allowed), C = {best: count(A, 0), good: count(A, 1), all: A.length}; box.querySelectorAll('[data-pick]').forEach((b) => { b.querySelector('b').textContent = num(C[b.dataset.pick]); b.setAttribute('aria-pressed', String(!found && b.dataset.pick === pick)); });
    const shown = F.filter(lit).length; $('.vsay').textContent = found ? `${num(shown)} ${shown === 1 ? 'family matches' : 'families match'} your search.` : pick === 'best' ? 'Dark blue: at a private school, with £900,000 or more to spend.' : pick === 'good' ? 'Light blue: at a private school, a hot lead, or able to afford their home.' : 'Dark blue is best, light blue is good, and white is everyone else.';
    box.querySelectorAll('[data-only]').forEach((b) => b.setAttribute('aria-pressed', String(only.has(b.dataset.only)))); $('.vmore').lastChild.textContent = only.size ? `Filters, ${only.size} on` : 'Filters'; $('.vclear').hidden = !only.size; look(V);
  };

  // ---------- the card: one family, or one part of the village ----------
  const day = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}), and = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '');
  const shut = () => { card.hidden = true; picked = zone = null; paint(); };
  const open = (...kids) => { const x = el('button', null, 'vx'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'; x.onclick = shut; card.replaceChildren(x, ...kids); card.hidden = false; card.scrollTop = 0; };
  const AD = () => { const d = dash.data('spend'); return new Map(d.status === 'ok' ? d.data.map((r) => [r.campaign + '/' + r.ad, r.ad_name]) : []); };
  const from = (s) => { if (!s) return ''; const n = AD().get(s); if (n) return 'Ad: ' + n.replace(/ · carousel/, ''); const c = s.split('/')[0]; return {ig: 'Instagram profile', instagram: 'Instagram profile', facebook: 'Facebook page', direct: 'Came straight to the site', share: 'A link someone shared', meta: 'Meta ad'}[c] || (/chatgpt/.test(c) ? 'ChatGPT' : s.includes('/') ? 'Meta ad' : c); };
  const family = (f, zoom) => {
    picked = f; zone = null; card.hidden = false; const p = PL.find((q) => q.f === f); paint(); if (zoom && p) { const w = Math.min(V.w, W / 3.2); at(p.x + (w * side()) / 2, p.y, w); }
    const mates = LINE[f.type].filter((x) => lit(x) || x === f), me = mates.indexOf(f), nav = el('div', null, 'vnav'), step = (t, x) => { const b = el('button', t); b.type = 'button'; b.disabled = !x; if (x) b.dataset.f = x.i; return b; }; nav.append(step('‹ Better', mates[me - 1]), el('span', `No. ${num(f.place)} of ${num(LINE[f.type].length)}`), step('Next ›', mates[me + 1]));
    const tags = el('div', null, 'vtags'); if (grade(f) < 2) tags.append(el('span', ['Best', 'Good'][grade(f)], 'pill vp')); if (f.score) tags.append(el('span', {hot: 'Hot lead', warm: 'Warm lead', cold: 'Cold lead'}[f.score] || f.score, 'pill')); if (f.aff) tags.append(el('span', {yes: 'Can afford it', mid: 'A stretch', no: 'Out of reach for now'}[f.aff], 'pill'));
    const dl = el('dl'), add = (k, v) => { if (v) dl.append(el('dt', k), el('dd', v)); };
    add('Children', [f.kids, f.ages.length ? 'aged ' + and([...new Set(f.ages)].map((a) => a.toLowerCase().replace(/ /g, '\u00a0'))) : ''].filter(Boolean).join(', ')); add('Budget', f.budget); add('Income', f.income); add('Deposit', f.deposit); add('Own a home', f.own); add('School now', say(f.school)); add('School fees', f.fees); add('In the city', f.city); add('Would move', f.move); add('Wants most', f.pri.map(say).join(', ')); add('Worries about', f.worry.join(', ')); add('Joined', day(f.date)); add('Email', f.conf === true || f.conf === 'true' ? 'Confirmed' : 'Not confirmed yet'); add('Found us by', from(f.src));
    const place = [f.area || f.oc, f.county && f.county !== f.area ? f.county : ''].filter(Boolean).join(', ');
    open(el('h3', f.name), el('p', (place ? `From ${place}. ` : '') + (f.type ? `Their budget buys ${HOME[f.type].one}.` : 'Their budget doesn’t buy a home here yet.'), 'mut'), nav, ...(tags.children.length ? [tags] : []), dl);
  };
  const part = (t, zoom) => {
    zone = t; picked = null; card.hidden = false; paint(); if (zoom) toZone(t); const P = F.filter((f) => f.type === t), pf = P.filter((f) => f.perfect).length, bars = el('div', null, 'vbars');
    for (const [l, g] of [['School now', (f) => f.school], ['Children aged', (f) => f.ages], ['Want most', (f) => f.pri], ['Worry about', (f) => f.worry]]) {
      const M = new Map(); let base = 0; for (const f of P) { const v = [].concat(g(f) || []).filter(Boolean); if (!v.length) continue; base++; for (const x of new Set(v)) M.set(x, (M.get(x) || 0) + 1); } if (!base) continue; const s = el('div'); s.append(el('h4', l));
      for (const [x, n] of [...M].sort((a, b) => b[1] - a[1]).slice(0, 3)) { const r = el('div', null, 'a'), k = el('div', null, 'trk'), i = el('div', null, 'fl'); i.style.width = (100 * n) / base + '%'; k.append(i); r.append(el('span', say(x), 'l'), el('span', pct(n, base), 'n'), k); s.append(r); } bars.append(s);
    }
    const best = el('div', null, 'vbest'); best.append(el('h4', picky() ? 'Best of these' : 'Best five')); for (const f of LINE[t].filter(lit).slice(0, 5)) { const b = el('button'); b.type = 'button'; b.dataset.f = f.i; b.append(el('i', String(f.place)), el('span', f.name), el('small', f.area || f.oc || '')); best.append(b); }
    const A = new Map(); P.forEach((f) => { const a = f.county || f.area; if (a) A.set(a, (A.get(a) || 0) + 1); }); const near = [...A].sort((a, b) => b[1] - a[1]).slice(0, 3).map((a) => a[0]);
    open(el('h3', HOME[t].name), el('p', `${HOME[t].where}. ${num(P.length)} families, and ${num(pf)} ${pf === 1 ? 'is' : 'are'} among the best.${near.length === 3 ? ` The top areas are ${and(near)}.` : ''}`, 'mut'), ...(best.children.length > 1 ? [best] : []), bars);
  };

  // ---------- finger, mouse and keys ----------
  const world = (e) => { const r = frame.getBoundingClientRect(), k = px(); return [V.x + (e.clientX - r.left) / k, V.y + (e.clientY - r.top) / k]; };
  const near = (e, reach) => { const [x, y] = world(e); let b = null, d = reach / px(); d = Math.max(d, 9); for (const p of PL) { const q = Math.hypot(p.x - x, p.y - y); if (q < d) { d = q; b = p; } } return b; };
  const P = new Map(); let drag = null, moved = false, pinch = 0, trail = [];
  svg.addEventListener('pointerdown', (e) => { cancelAnimationFrame(anim); trail = []; P.set(e.pointerId, e); moved = P.size > 1; if (P.size === 2) { const [a, b] = [...P.values()]; pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); } drag = {x: e.clientX, y: e.clientY, v: {...V}}; });
  svg.addEventListener('pointermove', (e) => {
    if (P.has(e.pointerId)) { P.set(e.pointerId, e); cancelAnimationFrame(anim);
      if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), m = world({clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2}); if (pinch) look(by(pinch / d, ...m)); pinch = d; moved = true; return; }
      if (drag && (e.pointerType === 'mouse' || V.w < W * 0.985)) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!moved && Math.hypot(dx, dy) < 4) return; if (!moved) { moved = true; frame.classList.add('drag'); try { svg.setPointerCapture(e.pointerId); } catch (x) {} } tip.hidden = true; trail.push([performance.now(), e.clientX, e.clientY]); if (trail.length > 6) trail.shift(); look({w: V.w, x: drag.v.x - dx / px(), y: drag.v.y - dy / px()}); } return; }
    if (e.pointerType !== 'mouse') return; const p = near(e, 7); svg.style.cursor = p ? 'pointer' : 'grab'; tip.hidden = !p; if (!p) return; tip.replaceChildren(el('b', p.f.name), el('span', [`No. ${num(p.f.place)} of ${num(LINE[p.t].length)}`, ['Best', 'Good', ''][grade(p.f)], p.f.area].filter(Boolean).join(' · '))); const r = frame.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; tip.style.transform = `translate(${Math.min(r.width - tip.offsetWidth - 8, Math.max(8, x + 14))}px,${y > r.height - 70 ? y - tip.offsetHeight - 12 : y + 18}px)`; });
  const up = (e) => { P.delete(e.pointerId); pinch = 0; frame.classList.remove('drag'); if (!P.size) { drag = null; const a = trail[0], b = trail[trail.length - 1]; if (moved && trail.length > 2 && performance.now() - b[0] < 60) glide((b[1] - a[1]) / Math.max(1, b[0] - a[0]), (b[2] - a[2]) / Math.max(1, b[0] - a[0])); trail = []; } else { const q = [...P.values()][0]; drag = {x: q.clientX, y: q.clientY, v: {...V}}; } };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('pointerleave', () => { tip.hidden = true; });
  svg.addEventListener('click', (e) => { if (moved) { moved = false; return; } const small = px() * 12 < 5; if (small) { const [x, y] = world(e); return at(x, y, W / 3.2); } const p = near(e, matchMedia('(pointer:coarse)').matches ? 20 : 8); if (p) family(p.f); else if (picked) shut(); });
  // pinch on a trackpad, or hold ⌘ and scroll. A plain scroll still moves the page, and says so
  let hintT; frame.addEventListener('wheel', (e) => { if (e.target.closest('.vcard')) return; if (!e.ctrlKey && !e.metaKey) { const h = $('.vhelp'); h.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.remove('on'), 1100); return; } e.preventDefault(); cancelAnimationFrame(anim); look(by(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? 0.011 : 0.006)), ...world(e))); }, {passive: false});
  svg.addEventListener('dblclick', (e) => go(by(0.5, ...world(e))));
  box.addEventListener('keydown', (e) => { if (e.target !== svg) return; const k = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key]; if (k) { e.preventDefault(); go({w: V.w, x: V.x + k[0] * V.w * 0.2, y: V.y + k[1] * V.w * 0.15}); } else if (e.key === '+' || e.key === '=') go(by(0.65)); else if (e.key === '-') go(by(1 / 0.65)); });
  box.addEventListener('click', (e) => {
    const s = e.target.closest('[data-pick]'), x = e.target.closest('[data-only]'), v = e.target.closest('[data-v]'), f = e.target.closest('[data-f]'), t = e.target.closest('.vlabels button');
    const again = () => { found = null; q.value = ''; res.hidden = true; if (picked) family(picked); else if (zone != null) part(zone); else paint(); };
    if (s) { pick = s.dataset.pick; again(); } else if (x) { const k = x.dataset.only; only.has(k) ? only.delete(k) : only.add(k); again(); } else if (e.target.closest('.vclear')) { only.clear(); again(); } else if (e.target.closest('.vmore')) menu($('.vmenu').hidden);
    else if (v) { const a = v.dataset.v; if (a === 'big') { fill(!box.classList.contains('full')); } else if (a === 'all') { if (!card.hidden) shut(); home(); } else go(by(a === 'in' ? 0.6 : 1 / 0.6)); } else if (t) part(+t.dataset.t, true); else if (f) { res.hidden = true; family(F[+f.dataset.f], true); frame.scrollIntoView({block: 'nearest'}); }
  });
  const menu = (o) => { $('.vmenu').hidden = !o; $('.vmore').setAttribute('aria-expanded', String(o)); }; document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.vpop')) menu(false); });
  // full screen: the section fills the window, controls and all. Esc or the same button brings it back
  const big = $('[data-v=big]'), fill = (f) => { atHome = true; box.classList.toggle('full', f); big.textContent = f ? 'Leave full screen' : 'Full screen'; document.documentElement.style.overflow = f ? 'hidden' : ''; requestAnimationFrame(() => look(homeV())); if (!f) box.scrollIntoView({block: 'nearest'}); };
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || !frame.clientWidth) return; if (!$('.vmenu').hidden) { menu(false); $('.vmore').focus(); } else if (!card.hidden) shut(); else if (box.classList.contains('full')) fill(false); else if (box.contains(document.activeElement)) home(); });
  const q = $('.vq'), res = $('.vres');
  q.addEventListener('input', () => { const s = q.value.trim().toLowerCase(); if (s.length < 2) { found = null; res.hidden = true; return paint(); } const M = F.filter((f) => [f.name, f.area, f.county, f.oc].some((x) => x && String(x).toLowerCase().includes(s))); found = new Set(M); res.replaceChildren(el('p', M.length ? `${num(M.length)} ${M.length === 1 ? 'family' : 'families'}` : 'No family or town by that name')); for (const f of M.slice(0, 6)) { const b = el('button'); b.type = 'button'; b.dataset.f = f.i; b.append(el('span', f.name), el('small', f.area || f.oc || '')); res.append(b); } res.hidden = false; if (!card.hidden) { card.hidden = true; picked = zone = null; } paint(); home(); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.vfind')) res.hidden = true; }); q.addEventListener('focus', () => { if (found) res.hidden = false; });

  // ---------- start, and again when the data or the screen changes ----------
  let had = null, shape = '', atHome = true;
  const start = () => {
    if (!window.HW_VILLAGE || !window.HW_VILLAGE.length || !window.HW_ALL) { box.hidden = true; return; } box.hidden = false; if (!frame.clientWidth) return;
    const t = innerWidth <= 640, was = had && shape !== frame.clientWidth + 'x' + frame.clientHeight && atHome; shape = frame.clientWidth + 'x' + frame.clientHeight; if (had === window.HW_VILLAGE && t === tall) { if (was) V = homeV(); return look(V); } if (had !== window.HW_VILLAGE) load(); had = window.HW_VILLAGE; tall = t; plan();
    frame.style.aspectRatio = `${W} / ${H}`; $('.vg').innerHTML = LY; labels.replaceChildren(...ORDER.filter((x) => LB[x]).map((x) => { const b = el('button'); b.type = 'button'; b.dataset.t = x; if (x === 5) b.className = 'water'; return b; }));
    V = homeV(); paint();
  };
  const ro = new ResizeObserver(start); ro.observe(box); ro.observe(frame); window.addEventListener('hw-data', start); start();
})();
