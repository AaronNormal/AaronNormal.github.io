/* Quiz 1, the approved design (1 Jan 2027). Built by make.py from this file, quiz.css and the two ending photos.
 * Screens, words and order: the board 6jimQVKZHuNF85dJkegTd4, every one approved by Aaron.
 * Saving, tracking, the saved place and the postcode lookup work as they do on hearthwoodvillage.co.uk.
 * Needs server.py's changes on the Worker FIRST ('Change it' and the new answers). Saved values never change without that file. */
(function () {
'use strict';
const SEC = document.querySelector('.quiz-section'); if (!SEC) return;
window.hwTrack = window.hwTrack || function () {};
window.hwQ1 = 'children';
const API = 'https://hearthwoodvillage.co.uk', R = HW_RULES, O = R.OPTS, LINK = 'https://hearthwoodvillage.co.uk/';
// phones older than iOS 15.4 have no randomUUID, and the server only takes a real UUID
const RID = crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
const A = {}, FORM = { name: '', family: '', email: '', research: false, news: false };
let i = 0, lockUntil = 0, dir = 1, autoSchool = false, started = false, stepNow = null;

/* ---------- the family ---------- */
const NONE = 'None yet', PAYS = ['Independent school', 'A mix of both'];
const kids = () => R.childCount(A.children);
const ages = () => (A.ages || []).filter(Boolean);
const atSchool = () => ages().filter(a => a !== 'Under 4' && a !== '18 or over').length;   // 4 to 17
const all = f => ages().length > 0 && ages().every(f);
const under4 = a => a === 'Under 4', to10 = a => ['Under 4', '4 to 6', '7 to 10'].includes(a);
const SAFE = O.childhood.find(o => /^Safe to roam/.test(o));
const LOVES = {
  pool: ['Go swimming', 'Pool and water slides'], adv: ['Zip wire and quad bikes', 'Zip wire and quad bikes'], dens: ['Build dens in the woods', 'Den building and campfires'],
  play: ['The playground', 'Playgrounds and soft play'], gym: ['Indoor sports', 'Gymnastics and dance'], team: ['Play football or team sport', 'Team sport'],
  art: ['Art, music or drama', 'Art, music and drama'], lake: ['The lake', 'Kayaks and paddleboards'],
  splash: ['Go swimming', 'Splashing in the pool'], woods: ['Build dens in the woods', 'Exploring the woods'], farm: ['Feeding the animals', 'Feeding the animals'],
  dance: ['Music and dance', 'Music and dance'], messy: ['Messy play', 'Messy play'], bikes: ['Mountain bike trails', 'Riding their bikes'], bike: ['Mountain bike trails', 'Riding their bike']
};
const loves = () => (all(under4) ? ['splash', 'woods', 'play', 'farm', 'dance', 'messy', kids() === 1 ? 'bike' : 'bikes']
  : all(a => !to10(a)) ? ['pool', 'adv', 'lake', 'team', 'dens', 'gym', 'art'] : ['pool', 'adv', 'dens', 'play', 'gym', 'team', 'art']).map(k => LOVES[k]);
const same = l => l.map(x => [x, x]);
const F1 = ['Under £15,000', '£15,000 to £20,000', '£20,000 to £25,000', '£25,000 to £30,000', 'Over £30,000'];
const F2 = ['Under £15,000', '£15,000 to £30,000', '£30,000 to £45,000', '£45,000 to £70,000', 'Over £70,000'];
const F3 = F2.slice(0, 4).concat('£70,000 to £100,000', 'Over £100,000');
const mix = () => A.school_now === 'A mix of both';
const feeFor = () => {
  const n = atSchool(), part = n < kids();   // some of the children are too young or too old for school fees
  if (mix()) return 'your children';
  if (n === 1) return part ? 'your school-age child' : 'your child';
  return part ? 'your school-age children' : n === 2 ? 'both children' : n === 3 ? 'all three children' : n === 4 ? 'all four children' : 'all your children';
};
const CALC = { 3: ['3-bed, about £714,000', '£700,000 to £900,000'], 4: ['4-bed, about £995,000', '£900,000 to £1.2 million'], 5: ['5-bed, about £1.47m', '£1.2 million to £1.5 million'] };
const carried = () => { try { return CALC[sessionStorage.getItem('hw_home')]; } catch (e) { return null; } };
let carry = false;

/* ---------- the 17 steps. opts: [saved value, words on screen] ---------- */
const QS = [
  { id: 'children', n: 1, type: 'children', h: () => 'How many children|do you have?', s: () => 'We’ll build your free brochure around this.|Count a baby on the way.',
    opts: () => [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5 or more', '5+']], link: [NONE, 'No children yet'] },
  { id: 'childhood', n: 2, type: 'multi', max: 3, h: () => 'What draws you|to Hearthwood?', s: () => 'Choose up to three, most important first.|We’ll build your brochure around them.',
    opts: () => [[SAFE, 'Safe to roam, with no cars'], ['More time together as a family', 'More family time together'], ['A great education, a walk away', 'A great education close by'],
      ['Sport, clubs and adventure', 'Sport, clubs and adventure'], ['Friends next door', 'Friends living next door']] },
  { id: 'age0', n: 3, type: 'ages', when: () => kids() > 0, h: () => kids() === 1 ? 'How old is|your child?' : 'How old are|your children?',
    s: () => kids() === 1 ? 'Tap their age.|We’ll build your brochure around this.' : 'Tap an age for each child.|' + (A.children === '5 or more' ? 'More than five? Add your five youngest.' : 'We’ll build your brochure around this.'),
    opts: () => O.ages.map(a => [a, a === '18 or over' ? '18 or over, at home' : a]) },
  { id: 'school_now', n: 4, type: 'single', when: () => atSchool() > 0, h: () => kids() === 1 ? 'Where does your child|go to school now?' : 'Where do your children|go to school now?',
    s: () => 'Families come to us from|all kinds of schools.',
    opts: () => same(O.school_now.filter(o => (o !== 'A mix of both' || kids() > 1) && (o !== 'Not at school yet' || ages().some(a => a === 'Under 4' || a === '4 to 6')))) },
  { id: 'school_would', n: 5, type: 'single', when: () => !PAYS.includes(A.school_now) && !all(a => a === '18 or over'), h: () => 'Would you choose an|independent school?',
    s: () => 'Our planned school is independent,|subject to planning. Not sure yet is fine.', opts: () => same(['Yes', 'It depends on the fees', 'Not sure yet', 'No']) },
  { id: 'loves', n: 6, type: 'multi', max: 3, when: () => kids() > 0, h: () => `What would your ${kids() === 1 ? 'child' : 'children'}|love at Hearthwood?`,
    s: () => 'It’s all planned, a walk or bike ride from home.|Choose up to three.', opts: loves },
  { id: 'adults_love', n: 7, type: 'multi', max: 3, h: () => 'What would you love|to do at Hearthwood?', s: () => 'Here’s what’s planned for you.|Choose up to three.',
    opts: () => [['Friends round the corner', 'Catch up with friends'], ['Friends and dinners out', 'Go for dinner or drinks'], ['Spa and a calm pool', 'Relax in the pool and spa'],
      ['Quiet time', 'Walk round the lake'], ['Gym, padel or sport', 'Play padel or use the gym'], ['Working from home or the club', 'Work from the club']] },
  { id: 'city_days', n: 8, type: 'single', h: () => 'How often do you need to|commute for work?', s: () => 'Think of a normal month.|Choose the closest answer.',
    opts: () => [['Every day', 'Five days a week'], ['Two or three days a week', 'Two or three days a week'], ['About once a week', 'About once a week'], ['A few times a month', 'A few times a month'],
      ['Rarely, we work from home', 'We work from home']] },
  { id: 'live_now', n: 9, type: 'postcode', h: () => 'Where do you|live now?', s: () => 'Add your postcode, or just the first half.|It helps us choose where to build.' },
  { id: 'move_far', n: 10, type: 'single', h: () => 'How far would you move|for a ' + (kids() ? 'childhood' : 'life') + ' like this?',
    s: () => kids() ? 'They’d walk to school, play outside|and grow up with friends, not screens.' : 'You’d have woods and a lake to walk,|friends nearby and dinner at the pub.',
    opts: () => [['Up to an hour away', 'Within an hour of home'], ['Up to two hours away', 'Within two hours of home'], ['Anywhere in England', 'Anywhere in England'], ['From abroad', 'We’d come from abroad']] },
  { id: 'fees_now', n: 11, type: 'single', when: () => atSchool() > 0 && PAYS.includes(A.school_now),
    h: () => atSchool() === 1 && !mix() ? 'What do you pay|in school fees a year?' : 'What do you pay in total|for school fees a year?',
    s: () => 'We’ll build your Hearthwood quote and|compare the fees for ' + feeFor() + '.', opts: () => same(mix() ? F2 : atSchool() === 1 ? F1 : atSchool() === 2 ? F2 : F3) },
  { id: 'rooms', n: 12, type: 'multi', only: 'Nothing more', h: () => 'What extra rooms|would you love?', s: () => `We’ll match your home to ${kids() ? 'your family' : 'you'}.|Choose as many as you like.`,
    opts: () => kids() ? [['A guest room for grandparents', 'A room for grandparents'], ['A home office', 'A home office'],
      ['A playroom or snug', all(to10) ? 'A playroom' : all(a => !to10(a)) ? 'A teen snug' : 'A playroom or teen snug'], ['Room for a nanny or au pair', 'A room for a nanny'], ['Nothing more', 'No extra rooms']]
      : [['A home office', 'A home office'], ['A guest room for grandparents', 'A guest room'], ['A playroom or snug', 'A snug'], ['Nothing more', 'No extra rooms']] },
  { id: 'budget', n: 13, type: 'single', h: () => 'What could you spend|on your next home?',
    s: () => { const c = carried(); return carry && c && A.budget === c[1] ? 'You looked at the ' + c[0] + '.|Choose another if it isn’t right.' : 'We’ll show you a home that suits you|and your budget. A rough figure is fine.'; },
    opts: () => [['Under £500,000', 'Under £500k'], ['£500,000 to £700,000', '£500k to £700k'], ['£700,000 to £900,000', '£700k to £900k'], ['£900,000 to £1.2 million', '£900k to £1.2m'],
      ['£1.2 million to £1.5 million', '£1.2m to £1.5m'], ['Over £1.5 million', 'Over £1.5m']], link: ['Not sure yet', 'Not sure yet'] },
  { id: 'own_home', n: 14, type: 'single', h: () => 'Do you own|your home now?', s: () => 'This stays private. It helps us plan|homes at the right prices.',
    opts: () => [['Yes, with over £500,000 equity', 'Yes, over £500k after mortgage'], ['Yes, with under £500,000', 'Yes, under £500k after mortgage'], ['I rent', 'No, we rent now'], ['Something else', 'No, something else']],
    link: ['Prefer not to say', 'I’d rather not say'] },
  { id: 'estate_intro', n: 15, type: 'read', h: () => kids() ? 'Everything they love,|on your doorstep' : 'Everything you’d love,|on your doorstep',
    s: () => kids() ? 'Hearthwood is planned around childhood,|with more time together as a family.' : 'Hearthwood is planned for a slower life,|with the countryside all around you.',
    lines: () => kids() ? ['Car-free lanes to roam', 'A school they can walk to', '50+ activities for all ages', 'Friends a few doors away', '900 acres to explore']
      : ['Car-free lanes to walk', '900 acres to explore', 'A pool, a spa and a gym', 'Friends a few doors away', 'Dinner a walk from home'] },
  { id: 'worry', n: 16, type: 'multi', max: 3, only: 'Nothing yet', h: () => 'What would you need|to make the move?', s: () => 'Choose up to three, most important first.|Your brochure will cover each one.',
    opts: () => { const W = { loc: ['The location', 'The exact location'], cost: ['The price and the charge', 'Every cost on one page'], sch: ['Schools and the move', 'A place at the school'], res: ['Resale value later', 'Resale terms in writing'],
      rul: ['Rules about how we live', 'A clear set of village rules'], head: ['The quality of the school', 'A chance to meet the head'], shop: ['Few shops nearby', 'A food shop nearby'], no: ['Nothing yet', 'Nothing, we’re ready'] };
      return (kids() ? ['loc', 'cost', 'sch', 'res', 'rul', 'head', 'no'] : ['cost', 'loc', 'res', 'rul', 'shop', 'no']).map(k => W[k]); } },
  { id: 'details', n: 17, type: 'form', h: () => 'Where should we|send your brochure?', s: () => (atSchool() ? 'It shows your home, school fees and costs.' : 'It shows your home and its monthly costs.') + '|We’ll email you a link to confirm first.' }
];
const shown = () => QS.filter(q => !q.when || q.when());

/* answers that no longer fit, after someone goes back and changes an earlier one */
function tidy() {
  const n = kids();
  if (!n) delete A.ages; else if (A.ages && ages().length > n) delete A.ages;
  const auto = n > 0 && ages().length === n && !atSchool();
  if (auto && ages().some(under4)) { A.school_now = 'Not at school yet'; autoSchool = true; }
  else if (autoSchool || auto) { delete A.school_now; autoSchool = false; }
  QS.forEach(q => {
    if (!q.opts || q.type === 'ages' || q.type === 'children' || A[q.id] === undefined) return;
    if (q.when && !q.when()) { if (!(q.id === 'school_now' && autoSchool)) delete A[q.id]; return; }
    const ok = q.opts().map(o => o[0]).concat(q.link ? q.link[0] : []);
    if (Array.isArray(A[q.id])) { A[q.id] = A[q.id].filter(v => ok.includes(v)); if (!A[q.id].length) delete A[q.id]; } else if (!ok.includes(A[q.id])) delete A[q.id];
  });
  if (n && A.school_now && !QS.find(q => q.id === 'fees_now').when()) A.fees_now = 'None';
}

/* ---------- saving ---------- */
function save(extra) {
  const rec = Object.assign({ rid: RID }, A, extra, { utm: location.search, page: location.pathname, site: 'new', at: new Date().toISOString() });
  if (window.hwRef && hwRef()) rec.ref = hwRef();
  if (A.details && window.hwShareCode) rec.share_code = hwShareCode(A.details.name);
  try { if (localStorage.getItem('hw_consent') === 'yes') { rec.ad_ok = true;
    const ck = n => (document.cookie.match('(?:^|; )' + n + '=([^;]*)') || [])[1]; if (ck('_fbp')) rec.fbp = ck('_fbp'); if (ck('_fbc')) rec.fbc = ck('_fbc');
    if (ck('__oppref')) rec.oppref = decodeURIComponent(ck('__oppref')); if (ck('__obref')) rec.obref = decodeURIComponent(ck('__obref')); } } catch (e) {}
  return fetch(API + '/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(rec), keepalive: true })
    .then(r => r.ok ? true : r.status === 422 ? 'email' : false).catch(() => false);
}
const track = (ev, props) => { try { window.hwTrack(ev, Object.assign({ quiz: 'v5', design: 'calm' }, props)); } catch (e) {} };

/* your place is kept on this phone for 7 days. Never your name, email, postcode or area. */
const PLACE = 'hw_place', KEEP = QS.filter(q => q.opts && q.type !== 'ages').map(q => q.id).concat('ages');
let resumeTo = null, welcome = false;
const dropPlace = () => { try { localStorage.removeItem(PLACE); } catch (e) {} };
const wipe = () => { Object.keys(A).forEach(k => delete A[k]); autoSchool = false; resumeTo = null; welcome = false; carry = false; PC.code = PC.typed = ''; PC.ok = false; };
function keepPlace() {
  if (i === 0) return;
  try { const a = {}; KEEP.forEach(k => { if (A[k] !== undefined) a[k] = A[k]; });
    localStorage.setItem(PLACE, JSON.stringify({ v: 2, t: Date.now(), q: resumeTo || QS[i].id, a, s: autoSchool, h: sessionStorage.getItem('hw_home') })); } catch (e) {}
}
function openPlace() {
  let p; try { p = JSON.parse(localStorage.getItem(PLACE)); } catch (e) {}
  if (!p) return;
  if (p.v !== 2 || !p.a || !(Date.now() - p.t < 6048e5)) return dropPlace();   // an older quiz's place doesn't fit these questions
  KEEP.forEach(k => { if (p.a[k] !== undefined) A[k] = p.a[k]; }); autoSchool = !!p.s;
  if (p.h) try { sessionStorage.setItem('hw_home', p.h); } catch (e) {}
  tidy();
  const list = shown(), at = list.findIndex(q => q.id === p.q), pc = list.findIndex(q => q.type === 'postcode');
  if (at < 1) { wipe(); return dropPlace(); }
  if (at > pc) { resumeTo = p.q; i = QS.indexOf(list[pc]); } else i = QS.indexOf(list[at]);   // the postcode isn't kept, so it is asked again
  welcome = true; started = true;
}

/* ---------- the frame ---------- */
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, TICK = svg('M5 12.5l4.5 4.5L19 7.5');
SEC.className = 'quiz-section hqc';
SEC.innerHTML = `<div class="hd"><button type="button" class="ic bk" aria-label="Back" hidden>${svg('M15 5l-7 7 7 7')}</button><div class="wm" role="img" aria-label="Hearthwood"></div>
  <p class="wb" role="status" hidden>We kept your place. <button type="button">Start again</button></p></div>
  <div class="qbar" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="m"></div>`;
const $ = s => SEC.querySelector(s), $$ = s => Array.from(SEC.querySelectorAll(s)), M = $('.m'), modal = () => document.getElementById('qmodal');
const two = t => t.split('|').join(' <br>'), plain = t => t.replace('|', ' ');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const head = (h, s) => `<h2 class="h" id="qh" tabindex="-1" aria-label="${plain(h)}">${two(h)}</h2>${s ? `<p class="s">${two(s)}</p>` : ''}`;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const top0 = () => { const q = modal(); if (q && !q.hidden) q.scrollTop = 0; };
const isOpen = () => !!SEC.closest('.qmodal');
function enter() {   // a new screen: back to the top, eased in, and read out from its heading
  top0(); M.classList.remove('in', 'out'); void M.offsetWidth; if (!calm()) M.classList.add(dir > 0 ? 'in' : 'out');
  const h = $('.h'); if (h && isOpen()) h.focus({ preventScroll: true });
}
window.hwQuizOpened = () => { if (stepNow) stepNow(); };
function render(first) {
  const q = QS[i], list = shown();
  SEC.className = 'quiz-section hqc q-' + q.id;
  // the first question is drawn before anyone opens the quiz, so a step only counts once it is open
  stepNow = () => { stepNow = null; track('quiz_step_viewed', { step: q.id, number: list.indexOf(q) + 1, of: list.length }); };
  if (isOpen()) stepNow();
  if (i > 0 && !started) { started = true; track('quiz_started', { first: 'children', childhood: A.childhood || null }); }
  keepPlace();
  const pct = Math.round(q.n / 17 * 100); $('.qbar i').style.width = pct + '%'; $('.qbar').setAttribute('aria-valuenow', pct);
  $('.bk').hidden = i === 0; $('.wb').hidden = !welcome; $('.wm').hidden = welcome;
  lockUntil = Date.now() + 350;
  DRAW[q.type](q);
  if (!first) enter();
}
function go() {
  const q = QS[i];
  if (welcome) { welcome = false; track('quiz_resumed', { step: resumeTo || q.id }); }
  if (q.type === 'postcode' && A.live_now !== 'Abroad') track('quiz_postcode', { result: A.pc_area ? 'found' : 'unchecked' });
  tidy();
  const list = shown(), j = list.indexOf(q); let next = list[j + 1];
  if (resumeTo && q.type === 'postcode') { next = list.find(x => x.id === resumeTo) || next; resumeTo = null; }
  i = QS.indexOf(next); dir = 1; render();
}
function back() { const list = shown(), j = list.indexOf(QS[i]); if (j < 1) return; welcome = false; i = QS.indexOf(list[j - 1]); dir = -1; render(); }
$('.bk').addEventListener('click', back);
$('.wb button').addEventListener('click', () => { dropPlace(); wipe(); i = 0; dir = -1; render(); });
const pressed = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
const pick = f => e => { const b = e.target.closest('[data-v]'); if (b && Date.now() >= lockUntil) f(b.dataset.v, b); };
const opt = (o, on) => `<button type="button" class="o${on ? ' on' : ''}" aria-pressed="${!!on}" data-v="${esc(o[0])}">${o[1]}</button>`;
const quiet = (q, on) => q.link ? `<button type="button" class="none${on ? ' on' : ''}" aria-pressed="${!!on}" data-v="${esc(q.link[0])}">${q.link[1]}</button>` : '';
function choose(set) {   // one answer: it turns dark, then the next screen opens
  return pick((v, b) => { set(v); $$('[data-v]').forEach(x => pressed(x, x === b)); lockUntil = Infinity; setTimeout(go, 260); });
}

/* ---------- each kind of screen ---------- */
const DRAW = {
  children(q) {
    M.innerHTML = head(q.h(), q.s()) + `<div class="n" role="group" aria-labelledby="qh">${q.opts().map(o => `<button type="button" aria-pressed="${A.children === o[0]}" class="${A.children === o[0] ? 'on' : ''}" aria-label="${o[0]}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>` + quiet(q, A.children === NONE);
    M.onclick = choose(v => { if (kids() > R.childCount(v)) delete A.ages; A.children = v; });
  },
  single(q) {
    if (q.id === 'budget') { const c = carried(); if (c && !A.budget) { A.budget = c[1]; carry = true; } }   // the home they chose in the calculator
    const cur = A[q.id], held = q.id === 'budget' && carry && cur;
    M.innerHTML = head(q.h(), q.s()) + `<div class="l sg" role="group" aria-labelledby="qh">${q.opts().map(o => opt(o, o[0] === cur)).join('')}</div>` + quiet(q, q.link && q.link[0] === cur) + (held ? '<button type="button" class="go on">Continue</button>' : '');
    const f = choose(v => { A[q.id] = v; }); M.onclick = e => { if (held && e.target.closest('.go')) { if (Date.now() >= lockUntil) go(); } else f(e); };
  },
  multi(q) {
    const O2 = q.opts(); let list = A[q.id] || [];
    M.innerHTML = head(q.h(), q.s()) + `<div class="l" role="group" aria-labelledby="qh">${O2.map(o => opt(o, false)).join('')}</div><button type="button" class="go" disabled>Continue</button>`;
    const B = $$('.o'), N = $('.go'), draw = () => {
      B.forEach((b, k) => { const at = list.indexOf(b.dataset.v), num = at > -1 && b.dataset.v !== q.only;
        pressed(b, at > -1); b.innerHTML = O2[k][1] + (num ? `<span class="r"><span class="vh">, choice </span>${at + 1}</span>` : ''); });
      const full = !!q.max && list.length >= q.max; B.forEach(b => b.classList.toggle('dim', full && !list.includes(b.dataset.v) && b.dataset.v !== q.only));
      N.disabled = !list.length; N.classList.toggle('on', !!list.length);
    };
    const tap = pick(v => {
      if (list.includes(v)) list = list.filter(x => x !== v); else if (v === q.only) list = [v];
      else { const rest = list.filter(x => x !== q.only); if (q.max && rest.length >= q.max) return; list = rest.concat(v); }
      if (list.length) A[q.id] = list; else delete A[q.id]; keepPlace(); draw();
    });
    M.onclick = e => { if (e.target.closest('.go')) { if (list.length && Date.now() >= lockUntil) go(); } else tap(e); }; draw();
  },
  ages(q) {
    const need = kids();
    if (need === 1) {
      M.innerHTML = head(q.h(), q.s()) + `<div class="l sg" role="group" aria-labelledby="qh">${q.opts().map(o => opt(o, ages()[0] === o[0])).join('')}</div>`;
      M.onclick = choose(v => { A.ages = [v]; }); return;
    }
    M.innerHTML = head(q.h(), q.s()) + `<div class="l" role="group" aria-labelledby="qh">${q.opts().map(o => `<div class="st" data-v="${esc(o[0])}"><button type="button" class="ad">${o[1]}<span class="vh"></span></button><button type="button" class="mn" aria-label="Take one away: ${o[1]}" hidden>${svg('M6 12h12')}</button><b aria-hidden="true"></b><i>${svg('M6 12h12M12 6v12')}</i></div>`).join('')}</div><button type="button" class="go cnt" aria-live="polite"></button>`;
    const N = $('.go'), draw = () => {
      const have = ages(), full = have.length === need;
      $$('.st').forEach(r => { const n = have.filter(a => a === r.dataset.v).length, mn = r.querySelector('.mn'), ad = r.querySelector('.ad');
        r.classList.toggle('on', n > 0); r.classList.toggle('full', full); r.querySelector('b').textContent = n || ''; ad.querySelector('span').textContent = n ? `, ${n} added` : '';
        ad.setAttribute('aria-disabled', full); if (!n && document.activeElement === mn) ad.focus({ preventScroll: true }); mn.hidden = !n; });
      N.textContent = full ? 'Continue' : `${have.length} of ${need} added`; N.classList.toggle('on', full); N.setAttribute('aria-disabled', !full);
    };
    M.onclick = e => {
      if (Date.now() < lockUntil) return;
      if (e.target.closest('.go')) { if (ages().length === need) go(); return; }
      const r = e.target.closest('.st'); if (!r) return; let l = ages().slice(); const v = r.dataset.v;
      if (e.target.closest('.mn')) l.splice(l.lastIndexOf(v), 1); else if (l.length < need) l.push(v); else return;
      A.ages = O.ages.reduce((t, o) => t.concat(l.filter(a => a === o)), []); keepPlace(); draw();
    }; draw();
  },
  read(q) {
    M.innerHTML = head(q.h(), q.s()) + `<div class="l"><ul class="k">${q.lines().map(x => `<li>${TICK}${x}</li>`).join('')}</ul><p class="f">Leasehold homes, with a monthly charge. <br>Your brochure explains both.</p></div><button type="button" class="go on">Continue</button>`;
    M.onclick = e => { if (e.target.closest('.go') && Date.now() >= lockUntil) go(); };
  },
  postcode: drawPostcode, form: drawForm
};

/* ---------- question 9 ---------- */
const PC = { code: '', ok: false, typed: '' }, PC_API = 'https://api.postcodes.io';
const PC_FULL = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/, PC_OUT = /^[A-Z]{1,2}\d[A-Z\d]?$/;
let pcTimer = 0, pcSeq = 0;
const one = v => (Array.isArray(v) ? v[0] : v) || '';
function pcTidy(v) { const s = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), m = s.match(PC_FULL); return m ? { code: m[1] + ' ' + m[2], kind: 'full' } : PC_OUT.test(s) ? { code: s, kind: 'out' } : { code: s, kind: '' }; }
const pcPlace = () => { const a = A.pc_area, b = A.pc_county || (A.pc_region === 'England' ? '' : A.pc_region); return [a, b && b !== a ? b : ''].filter(Boolean).join(', '); };
function pcSet(ok, r) { PC.ok = ok; ['pc_area', 'pc_county', 'pc_region'].forEach(k => delete A[k]); if (r) { A.pc_area = one(r.admin_district); A.pc_county = one(r.admin_county); A.pc_region = one(r.region) || one(r.country); } }
const ask = (url, ms) => { const c = window.AbortController ? new AbortController() : null, t = setTimeout(() => c && c.abort(), ms); return fetch(PC_API + url, c ? { signal: c.signal } : {}).then(r => { clearTimeout(t); return r.status === 404 ? null : r.ok ? r.json() : Promise.reject(r.status); }); };
let vvOff = null;
function drawPostcode(q) {
  M.innerHTML = head(q.h(), q.s()) + `<div class="l"><input id="f-pc" class="pc" aria-label="Postcode, or just the first half" aria-describedby="pc-er" autocomplete="postal-code" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="next" maxlength="10" placeholder="e.g. SW11" value="${esc(PC.typed)}">
    <p class="ok" role="status" hidden>${svg('M5 12.5l4.5 4.5L19 7')}<span></span></p><p class="er" id="pc-er" role="alert" hidden></p><button type="button" class="ab">We live abroad</button></div><button type="button" class="go">Continue</button>`;
  const inp = $('.pc'), okEl = $('.ok'), er = $('.er'), ab = $('.ab'), N = $('.go'); let want = false;
  const on = () => { N.classList.toggle('on', PC.ok); N.setAttribute('aria-disabled', !PC.ok); ab.hidden = PC.ok; };
  const say = m => { er.textContent = m || ''; er.hidden = !m; inp.classList.toggle('bad', !!m); inp.setAttribute('aria-invalid', !!m); if (m) want = false; };
  const clear = () => { okEl.hidden = true; }, found = () => { okEl.querySelector('span').textContent = pcPlace() || 'Postcode added'; okEl.hidden = false; say(''); };
  const next = () => { if (lockUntil === Infinity) return; lockUntil = Infinity; inp.blur(); go(); };
  function lookup(t) {
    const seq = ++pcSeq, live = () => seq === pcSeq && inp.isConnected;
    ask((t.kind === 'full' ? '/postcodes/' : '/outcodes/') + encodeURIComponent(t.code), 4000).then(j => {
      if (!live()) return;
      if (!j || !j.result) { pcSet(false); clear(); on(); say('We couldn’t find that postcode. Check it, or just add the first half.'); return; }
      const r = j.result; pcSet(true, r); found(); on();
      // half a postcode comes back with no region, only "England": ask for the nearest full one to learn it
      if (t.kind === 'out' && !one(r.region) && A.pc_region === 'England' && r.latitude) ask(`/postcodes?lon=${r.longitude}&lat=${r.latitude}&wideSearch=true&limit=1`, 4000).then(k => {
        const n = k && k.result && k.result[0]; if (seq !== pcSeq || !n || !n.region) return; A.pc_region = n.region; if (inp.isConnected && PC.ok) found(); }).catch(() => {});
      if (want) next();
    }).catch(() => { if (!live()) return; pcSet(true); found(); on(); if (want) next(); });   // lookup down or slow: a well-formed postcode still counts
  }
  function typed(now) {
    clearTimeout(pcTimer); PC.typed = inp.value; const t = pcTidy(inp.value);
    if (t.kind) { PC.code = t.code; pcTimer = setTimeout(() => lookup(t), now ? 0 : 450); return; }
    PC.code = ''; pcSeq++; pcSet(false); clear(); on();
    if (t.code.length >= 2) pcTimer = setTimeout(() => { if (inp.isConnected) say('That doesn’t look like a UK postcode. Try one like SW11 4NJ.'); }, now ? 0 : 1400); else { say(''); if (now && want) say('Add your postcode, or tap We live abroad.'); }
  }
  const press = () => { if (Date.now() < lockUntil) return; if (PC.ok) return next(); want = true; if (!inp.value.trim()) { say('Add your postcode, or tap We live abroad.'); inp.focus(); return; } typed(true); };
  inp.addEventListener('input', () => { delete A.live_now; say(''); clear(); PC.ok = false; want = false; pcSeq++; on(); typed(false); });
  inp.addEventListener('blur', () => { if (!inp.isConnected) return; const t = pcTidy(inp.value); if (t.kind === 'full') inp.value = PC.typed = t.code; if (inp.value.trim() && !PC.ok) typed(true); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); press(); } });
  M.onclick = e => {
    if (e.target.closest('.go')) press();
    else if (e.target.closest('.ab') && Date.now() >= lockUntil) { clearTimeout(pcTimer); pcSeq++; PC.code = PC.typed = ''; pcSet(false); A.live_now = 'Abroad'; track('quiz_postcode', { result: 'abroad' }); lockUntil = Infinity; inp.blur(); go(); }
  };
  // Continue stays above the phone's keyboard
  const vv = window.visualViewport; if (vvOff) vvOff();
  if (vv) { const fit = () => { if (!inp.isConnected) return vvOff && vvOff(); const kb = document.activeElement === inp && vv.scale < 1.05 && Math.max(window.innerHeight, document.documentElement.clientHeight) - vv.height > 120;
      SEC.classList.toggle('kb', kb); SEC.style.minHeight = kb ? vv.height + 'px' : ''; if (kb) { const q2 = modal(); if (q2) q2.scrollTop = 0; } };
    vv.addEventListener('resize', fit); inp.addEventListener('blur', () => setTimeout(fit, 50)); vvOff = () => { vv.removeEventListener('resize', fit); SEC.classList.remove('kb'); SEC.style.minHeight = ''; vvOff = null; }; }
  if (PC.ok && PC.code) found(); on();
}

/* ---------- question 17 ---------- */
let told = '';
const MS = /@(outlook|hotmail|live|msn)\.[a-z]{2,}/i;
function drawForm(q) {
  new Image().src = PHOTO[matchMedia('(min-aspect-ratio:1/1)').matches ? 1 : 0];   // the last screen's photo, ready before it is needed
  const fd = (k, l, a) => `<div class="fd"><div class="bx"><input id="f-${k}" name="${k}" placeholder=" " aria-describedby="e-${k}" required ${a} value="${esc(FORM[k])}"><label for="f-${k}">${l}</label></div><p class="e" id="e-${k}" role="alert" hidden></p>${k === 'email' ? '<p class="tip" role="status" hidden>Hotmail and Outlook often put new senders in Junk, so look there too.</p>' : ''}</div>`;
  M.innerHTML = head(q.h(), q.s()) + `<form novalidate><div class="l">${fd('name', 'First name', 'autocomplete="given-name" autocapitalize="words" enterkeyhint="next"')}${fd('family', 'Family name', 'autocomplete="family-name" autocapitalize="words" enterkeyhint="next"')}${fd('email', 'Email', 'type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="done"')}</div>
    <div class="tk"><label class="t"><input type="checkbox" id="f-research" aria-describedby="e-research" required${FORM.research ? ' checked' : ''}><span>Use my answers to make my brochure and help plan Hearthwood. Required.</span></label><p class="e" id="e-research" role="alert" hidden>Please tick this box so we can send your brochure.</p>
    <label class="t"><input type="checkbox" id="f-news"${FORM.news ? ' checked' : ''}><span>Email me when the exact location is confirmed, and other Hearthwood news.</span></label></div>
    <p class="pv">Unsubscribe any time. We never sell your details. <a href="https://hearthwoodvillage.co.uk/privacy" target="_blank" rel="noopener">Privacy notice</a></p><button type="button" class="go on">Send my brochure</button></form>`;
  const el = k => $('#f-' + k), T = ['name', 'family', 'email'], tip = () => { $('.tip').hidden = !MS.test(el('email').value); };
  const clear = k => { $('#e-' + k).hidden = true; el(k).removeAttribute('aria-invalid'); };
  const bad = (k, m) => { if (m) $('#e-' + k).textContent = m; $('#e-' + k).hidden = false; el(k).setAttribute('aria-invalid', 'true'); };
  const test = k => {
    const v = el(k).value, r = k === 'name' ? R.checkName(v) : k === 'family' ? R.checkFamily(v) : R.checkEmail(v);
    if (r.ok || (r.suggest && told === v.trim())) { clear(k); return true; }
    bad(k, r.message);
    if (r.suggest) { told = v.trim(); const b = document.createElement('button'); b.type = 'button'; b.textContent = r.message; b.onclick = () => { el('email').value = FORM.email = r.suggest; clear('email'); tip(); el('email').focus(); }; $('#e-email').textContent = ''; $('#e-email').append(b); }
    return false;
  };
  T.forEach(k => el(k).addEventListener('input', () => { FORM[k] = el(k).value; clear(k); if (k === 'email') tip(); }));
  el('research').onchange = () => { FORM.research = el('research').checked; clear('research'); }; el('news').onchange = () => { FORM.news = el('news').checked; };
  el('name').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el('family').focus(); } });
  el('family').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el('email').focus(); } });
  el('email').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el('email').blur(); $('.go').scrollIntoView({ block: 'end' }); } });   // so the two boxes and the button show
  $('form').onsubmit = e => e.preventDefault(); M.onclick = null; tip();
  $('.go').onclick = () => {
    if (Date.now() < lockUntil) return;
    T.forEach(k => { FORM[k] = el(k).value; });   // autofill doesn't always say it typed
    const w = T.filter(k => !test(k)); if (!el('research').checked) { bad('research'); w.push('research'); }
    if (w.length) { el(w[0]).focus({ preventScroll: true }); el(w[0]).scrollIntoView({ block: 'center' }); return; }
    lockUntil = Infinity; if (document.activeElement) document.activeElement.blur();
    A.family_name = R.tidyName(FORM.family) || '';
    A.details = { name: R.tidyName(FORM.name), email: FORM.email.trim(), consent_research: true, consent_marketing: el('news').checked };
    if (PC.code && A.live_now !== 'Abroad') A.details.postcode = PC.code;
    if (welcome) welcome = false; send();
  };
}
function badEmail() {
  track('quiz_email_undeliverable'); dir = -1; i = QS.length - 1; render();
  $('#e-email').textContent = 'We can’t send email to that address. Please check it for a typo.'; $('#e-email').hidden = false; $('#f-email').setAttribute('aria-invalid', 'true'); $('#f-email').focus({ preventScroll: true });
}

/* ---------- the two end screens ---------- */
const PHOTO = ['img/quiz-ending-tall-1jan.webp', 'img/quiz-ending-wide-1jan.webp'];
const MAIL = [[/@(gmail|googlemail)\./i, 'Open Gmail', 'https://mail.google.com/mail/u/0/#search/from%3Ahearthwoodvillage.co.uk'], [/@(outlook|hotmail|live|msn)\./i, 'Open your Junk folder', 'https://outlook.live.com/mail/0/junkemail'],
  [/@(icloud|me|mac)\.com$/i, 'Open iCloud Mail', 'https://www.icloud.com/mail'], [/@(yahoo|ymail)\./i, 'Open Yahoo Mail', 'https://mail.yahoo.com/']];
function scene(name) {
  SEC.className = 'quiz-section hqc end ' + name; $('.bk').hidden = true; $('.wb').hidden = true; $('.wm').hidden = false; M.classList.remove('in', 'out'); M.onclick = null; top0();
  if (!$('.ph')) { const p = document.createElement('picture'); p.innerHTML = `<source media="(min-aspect-ratio:1/1)" srcset="${PHOTO[1]}"><img class="ph" alt="" src="${PHOTO[0]}">`; SEC.append(p); }
}
function send() {
  const r = R.compute(A), home = r.homeMatch || {};
  const joined = { kids: A.children, school: A.school_now, school_would: A.school_would || null, fees: A.fees_now, budget: A.budget, work: A.city_days, move_far: A.move_far, childhood: A.childhood || null, heard: null, lead_score: r.leadScore, rid: RID };
  const saving = save({ qualified: true, lead_score: r.leadScore, lead_key: r.lead && r.lead.key, worry_key: r.worryKey, home: home.key, home_verdict: home.verdict, fee_total_year: r.feeTotalYear });
  // counted once, and only after the server has saved it
  saving.then(ok => { if (ok === true) { dropPlace(); if (!send.counted) { send.counted = true; track('founding_list_joined', joined); } } });
  const steps = ['Finding your home', atSchool() ? 'Working out your school fees' : 'Working out your costs', 'Sending your link'];
  scene('making');
  M.innerHTML = head('Making your|brochure') + `<p class="s" role="status">${steps[0]}</p><div class="mb" aria-hidden="true"><i></i></div>`; $('.h').focus({ preventScroll: true });
  const line = $('.s'), bar = $('.mb i'), T = calm() ? 600 : 3200;
  const timer = new Promise(done => { const t0 = performance.now(); let n = 0; const end = setTimeout(done, T + 400);   // a phone put away mid-way still finishes
    (function tick(now) { const p = Math.min(1, Math.max(0, now - t0) / T), k = Math.min(2, Math.floor(p * 3)); bar.style.width = p * 100 + '%'; if (k !== n) { n = k; line.textContent = steps[k]; } if (p < 1) requestAnimationFrame(tick); else { clearTimeout(end); done(); } })(t0); });
  Promise.all([saving, timer]).then(([ok]) => { if (ok === true) { SEC.classList.remove('arr'); inbox('first'); SEC.classList.add('arr'); } else if (ok === 'email') badEmail(); else failed(); });
}
function failed() {
  scene('failed'); M.innerHTML = head('Your brochure|didn’t send', 'Check your connection and try again.|Your answers are still here.') + '<button type="button" class="go on">Try again</button>'; $('.h').focus({ preventScroll: true });
  $('.go').onclick = send;
}
const post = body => fetch(API + '/api/resend', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json().catch(() => ({})).then(b => ({ status: r.status, b })));
let waitTimer = 0;
function inbox(state) {
  const d = A.details, ms = MS.test(d.email), m = MAIL.find(x => x[0].test(d.email)), name = [...d.name].length <= 12 ? ', ' + d.name : '';
  const size = Math.max(13, Math.min(17, (Math.min(innerWidth, 420) - 48) / (d.email.length * .56)));
  scene('inbox');
  M.innerHTML = `<h2 class="h" id="qh" tabindex="-1" aria-label="${ms ? 'Check your inbox and Junk folder' : 'Check your inbox' + esc(name)}">${ms ? 'Check your inbox <br>and Junk folder' : 'Check your <br>inbox' + esc(name)}</h2><p class="s">Tap the link we’ve sent to <br><b style="font-size:${size}px">${esc(d.email)}</b> <br>and we’ll send your brochure.</p>
    ${m ? `<a class="go on" href="${m[2]}" target="_blank" rel="noopener">${m[1]}</a>` : ''}<p class="nt" aria-live="polite"></p>
    <div class="sr"><h3 aria-live="polite">Who would you bring with you?</h3><div><button type="button" data-who="partner">Send to my partner</button><button type="button" data-who="friend">Send to a friend</button></div></div>`;
  note(state === 'sent' ? 'sent' : 'ask'); $('.h').focus({ preventScroll: true });
  $$('.sr button').forEach(b => { b.onclick = () => share(b.dataset.who, b); });
}
function note(state) {   // the one line under the button. It always offers the next thing to try
  const el = $('.nt'), ms = MS.test(A.details.email); if (!el) return; clearTimeout(waitTimer);
  const S = { ask: [ms ? 'Not there?' : 'Not there? Check Junk, or', ms ? 'Send it again' : 'send it again', again], sent: ['Sent again. Wrong email?', 'Change it', change], wait: ['Give it a minute. Wrong email?', 'Change it', change],
    limit: ['We’ve sent it a few times now. Please check Junk.'], fail: ['That didn’t send.', 'Try again', again] }[state];
  const had = el.contains(document.activeElement); el.textContent = S[0] + ' ';
  if (S[1]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'a'; b.textContent = S[1]; b.onclick = () => S[2](b); el.append(b); if (had) b.focus({ preventScroll: true }); }
}
function again(b) {
  if (b.disabled) return; b.disabled = true; b.textContent = 'Sending';
  post({ rid: RID }).then(({ status, b: r }) => { track('quiz_resend', { result: status === 200 ? 'sent' : r.reason || status }); if (status === 200) return note('sent'); if (r.reason === 'limit') return note('limit');
    if (r.reason !== 'wait') return note('fail'); note('wait'); waitTimer = setTimeout(() => note('ask'), Math.min(90, r.retry_after || 60) * 1000); }).catch(() => note('fail'));
}
function change() {
  clearTimeout(waitTimer); scene('change');
  M.innerHTML = head('Change|your email') + `<form class="cf" novalidate><label for="f-new">Email</label><input id="f-new" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-describedby="e-new" value="${esc(A.details.email)}"><p id="e-new" role="alert"></p><button class="go on">Send my link</button></form><button type="button" class="a bk2">Back</button>`;
  const inp = $('#f-new'), er = $('#e-new'), N = $('.go'); let hinted = '';
  const say = m => { er.textContent = m; inp.setAttribute('aria-invalid', !!m); N.disabled = false; N.textContent = 'Send my link'; if (m) inp.focus({ preventScroll: true }); };
  inp.oninput = () => { er.textContent = ''; inp.removeAttribute('aria-invalid'); }; $('.bk2').onclick = () => inbox(); inp.focus({ preventScroll: true });
  $('form').onsubmit = e => {
    e.preventDefault(); if (N.disabled) return; const v = inp.value.trim(), c = R.checkEmail(v);
    if (!c.ok && !(c.suggest && hinted === v)) { hinted = v; return say(c.message); }
    N.disabled = true; N.textContent = 'Sending';
    post({ rid: RID, email: v }).then(({ status, b }) => {
      track('quiz_email_changed', { result: status === 200 ? 'sent' : b.reason || status });
      if (status === 200) { A.details.email = FORM.email = v; if (inp.isConnected) inbox(); return; }
      if (!inp.isConnected) return;
      say(status === 422 ? 'We can’t send email to that address. Please check it for a typo.' : status === 409 ? 'That link has been used, so your brochure is on its way.' : b.reason === 'limit' ? 'We’ve sent a few links now. Please check Junk.' : b.reason === 'wait' ? 'Please wait a minute, then try again.' : 'That didn’t send. Please try again.');
    }).catch(() => { if (inp.isConnected) say('That didn’t send. Please try again.'); });
  };
}

/* ---------- sharing ---------- */
const SAY = { partner: 'I’ve asked for a Hearthwood brochure for us. It’s a new village planned for families, with its own school, car-free lanes and a lake. Have a look?',
  friend: 'Have you seen this? It’s a new village planned for families, with its own school, car-free lanes and a lake. I’d love to know what you think.' };
let busy = false;
async function share(who, b) {
  if (busy) return;
  const code = window.hwShareCode ? hwShareCode(A.details.name) : '', words = b.dataset.words = b.dataset.words || b.textContent;
  // the link sits inside the message: as a separate address, iPhone's Copy left it out
  const msg = ch => SAY[who] + ' ' + LINK + '?' + (code ? 'ref=' + code + '&' : '') + 'utm_source=share&utm_medium=' + (who === 'partner' ? 'partner' : ch);
  const count = via => track('share_clicked', { where: 'thanks', channel: who === 'partner' ? 'partner' : via, via, personal: !!code });
  const wa = () => { count('whatsapp'); const a = document.createElement('a'); a.href = 'https://wa.me/?text=' + encodeURIComponent(msg('whatsapp')); a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); };
  if (navigator.share) {
    busy = true;   // the menu takes about three seconds to open the first time, so a second tap does nothing
    try { const p = navigator.share({ title: 'Hearthwood Family Village', text: msg('native') }); count('native'); await p; const h = $('.sr h3'); if (h) h.textContent = 'Thank you. Anyone else?'; track('share_sent', { where: 'thanks', who }); return; }
    catch (e) { if (e.name === 'AbortError' || e.name === 'InvalidStateError') return; } finally { busy = false; }
  }
  if (matchMedia('(pointer:coarse)').matches) return wa();
  try { await navigator.clipboard.writeText(msg('link')); count('link'); b.textContent = 'Message copied'; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = words; }, 2400); } catch (e) { wa(); }
}

openPlace();
render(true);
})();
