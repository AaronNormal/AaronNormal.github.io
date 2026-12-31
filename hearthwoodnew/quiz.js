window.hwTrack = window.hwTrack || function () {};
const API = ''; // preview: answers go nowhere
// 22 Dec: phones older than iOS 15.4 have no randomUUID. The server only takes a real UUID, so the old fallback made every sign-up from them fail.
const RID = crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
const O = HW_RULES.OPTS;
const NONE_YET = 'None yet';
const PLAN_SOON = ['Yes, in the next few years', 'Maybe one day'];
const PLAN_ANY = PLAN_SOON.concat('Not sure yet');
const PLANNING = 'planning';
const PLAN_NO = O.plan_kids[O.plan_kids.length - 1];
const STEPS_ON = () => kidCount() > 1;
const PAYS_FEES = ['Independent school', 'A mix of both'];
const KID_SKIP = ['Padel, tennis and gym', 'The pub and dining', 'Clay and driving range', 'Somewhere calm to work'];

window.hwQ1 = (location.search.match(/[?&]q1=(top|today|children)/) || [])[1] || (/(^|\.)hearthwoodvillage\.co\.uk$/.test(location.hostname) ? (Math.random() < .5 ? 'top' : 'today') : 'top');
const Q1TOP = window.hwQ1 === 'top';
const QS = [
  { id: 'childhood', type: 'multi', q: 'What do you want most for your children?', hint: 'Pick any that matter to you.', opts: O.childhood,
    labels: { 'Friends next door': 'Friends living next door', [O.childhood.find(o => /^Safe to roam/.test(o))]: 'Safe to roam, with no cars', 'A great education, a walk away': 'A great education close by', 'More time together as a family': 'More family time together' },
    under: 'A free brochure, made for your family.' },
  { id: 'childhood_order', type: 'rank', sub: true, when: () => false, q: 'Number them by what\u2019s most important to your family.', hint: () => 'Tap 1 for the most important, up to ' + (A.childhood || []).length + '. Tap again to undo.' },
  { id: 'children', type: 'single', q: 'How many children live with you, or are on the way?', opts: O.children,
    labels: { [NONE_YET]: 'No children' } },
  { id: 'plan_kids', type: 'single', q: 'Are you planning to have children?', opts: O.plan_kids, when: () => false },
  ...[0, 1, 2, 3, 4].map(k => ({ id: 'age' + k, age: k, type: 'single', opts: O.ages,
    hint: () => k === 4 && A.children === '5 or more' ? 'More than five? Choose your youngest here.' : 'Count a baby on the way as under 4.',
    labels: { '18 or over': '18 or over, still at home' },
    q: () => kidCount() === 1 ? 'How old is your child?' : `How old is your ${ORDINAL[k].toLowerCase()} child?`,
    when: () => STEPS_ON() ? k === 0 : k < kidCount() })),
  { id: 'school_now', type: 'single', q: () => kidCount() === 1 ? 'Where is your child at school now?' : 'Where are your children at school now?',
    opts: () => O.school_now.filter(o => (o !== 'A mix of both' || kidCount() > 1)
      && (o !== 'Not at school yet' || (A.ages || []).slice(0, kidCount()).some(a => a === 'Under 4' || a === '4 to 6'))),
    when: () => kidCount() > 0 && !allUnder4() },
  { id: 'school_planned', type: 'single', q: () => kidCount() === 0 ? 'What kind of education would you want for them?' : kidCount() === 1 ? 'What kind of education are you planning for your child?' : 'What kind of education are you planning for them?', opts: O.school_planned,
    labels: { 'An independent school': 'An independent education', 'A state school': 'A state education' },
    when: () => (kidCount() > 0 && A.school_now === 'Not at school yet') || (kidCount() === 0 && PLAN_SOON.includes(A.plan_kids)) },
  { id: 'loves', type: 'multi', max: 3,
    q: () => kidCount() === 0 ? 'What would you love your children to do here?' : 'Tell us about your family. They love\u2026',
    when: () => kidCount() > 0 || PLAN_ANY.includes(A.plan_kids),
    hint: 'We love activities that match family life. All a short walk or bike ride from home. Choose up to three.',
    opts: O.loves, optsFilter: o => !KID_SKIP.includes(o),
    labels: { 'The playground': 'Swings and soft play', 'The lake': 'Kayaks and paddleboards', 'Climb, high ropes and zip wire': 'Clip and climb, zip wire', 'Mountain bike trails': 'Bikes and quad bikes', 'Go swimming': 'Swimming at the club', 'Play football or team sport': 'Rugby and team sport', 'Build dens in the woods': 'Dens and woodland play', 'Indoor sports': 'Gymnastics and dance', 'Padel, bowling and laser tag': 'Padel, bowling, laser tag', 'Kids club and holiday clubs': 'Kids\u2019 and holiday clubs' } },
  { id: 'adults_love', type: 'multi', max: 3, q: 'How would you spend your own time here?',
    hint: () => kidCount() > 0 ? 'With the school a short walk from home, the school run is gone. Choose up to three.' : 'Choose up to three.', opts: O.adults_love,
    optsFilter: o => !['A pub and a coffee with a view', 'Quiet time', 'Run club or cycling'].includes(o),
    labels: { 'Friends and dinners out': 'Evenings out, no driving', 'Gym, padel or sport': 'Gym, padel and tennis', 'Spa and a calm pool': 'A calm pool and spa',
      'A pub and a coffee with a view': 'A pub and coffee by the lake', 'Working from home or the club': 'A calm place to work', 'Quiet time': 'Time to yourselves',
      'Run club or cycling': 'Running and cycling', 'Clay shooting or a driving range': 'Clay shooting, golf range' } },
  { id: 'priorities', type: 'multi', max: 3, optsFilter: o => o !== 'Time together', q: 'What matters most to your family?', hint: 'Choose up to three. Your first tap counts most.', opts: O.priorities,
    labels: { 'Independent school': 'A great education', 'The club, pool and spa': 'The village club and pool' } },
  { id: 'city_days', type: 'single', q: 'How often do you need to commute for work?', opts: O.city_days,
    labels: { 'Every day': 'Five days a week' } },
  { id: 'live_now', type: 'postcode', q: 'Where do you live now?', hint: 'We\u2019re in talks on several sites. This shows us which would suit you.' },
  { id: 'move_far', type: 'single', q: 'How far would you move to give your children this life?', hint: 'Planned with car-free lanes and an independent school, a walk from home.', opts: O.move_far,
    labels: { 'Up to an hour away': 'Within an hour of home', 'Up to two hours away': 'Within two hours', 'Anywhere in England': 'Anywhere in the UK', 'From abroad': 'We\u2019d come from abroad' } },
  { id: 'fees_now', type: 'single', q: () => kidCount() === 1 ? 'Roughly what do you pay in school fees a year?' : `Roughly what do you pay in school fees a year, for ${kidCount() === 2 ? 'both' : 'all ' + (WORDS[kidCount()] || 'your')} children?`,
    hint: 'A rough figure is fine. Your brochure compares it with Hearthwood\u2019s fees.', opts: () => kidCount() === 1 ? ['Under £15,000', '£15,000 to £30,000', 'Over £30,000']
      : kidCount() === 2 ? ['Under £15,000', '£15,000 to £30,000', '£30,000 to £45,000', '£45,000 to £70,000', 'Over £70,000']
      : O.fees_now.filter(o => o !== 'None'),
    when: () => kidCount() > 0 && (!A.school_now || PAYS_FEES.includes(A.school_now)) },
  { id: 'rooms', type: 'multi', only: 'Nothing more', q: 'How would you like to use the extra space?', hint: () => kidCount() === 0 ? 'This sets the size of your home.' : 'As well as a bedroom for each child. This sets the size of your home.', opts: O.rooms,
    labels: { 'A home office': 'Space to work from home', 'A guest room for grandparents': 'Space for grandparents to stay', 'A playroom or snug': 'A playroom or teen snug', 'Room for a nanny or au pair': 'Space for a nanny or au pair', 'Nothing more': 'Just the bedrooms we need' } },
  { id: 'budget', type: 'single', q: 'What could you spend on your next home?', hint: 'Your brochure shows the home that fits.', opts: O.budget,
    labels: { 'Under £500,000': 'Under £500k', '£500,000 to £700,000': '£500k to £700k', 'Under £700,000': 'Under £700k', '£700,000 to £900,000': '£700k to £900k', '£900,000 to £1.2 million': '£900k to £1.2m',
      '£1.2 million to £1.5 million': '£1.2m to £1.5m', '£1.5 million to £2 million': '£1.5m to £2m', '£2 million to £3 million': '£2m to £3m',
      'Over £3 million': 'Over £3m' } },
  { id: 'own_home', type: 'single', q: 'Do you own your home now?', hint: 'This stays private. It helps us plan homes at the right prices.', opts: O.own_home,
    labels: { 'Yes, with over £500,000 equity': 'Yes, over £500k after mortgage', 'Yes, with under £500,000': 'Yes, under £500k after mortgage',
      'I rent': 'No, we rent now', 'Something else': 'No, something else', 'Prefer not to say': 'I\u2019d rather not say' } },
  { id: 'estate_intro', statement: true },
  { id: 'estate_charge', type: 'single', when: () => false, q: 'What would all of this be worth to your family each year?',
    hint: 'One yearly charge covers the village club, round-the-clock security and the care of the village. Residents would also have 10% off food, drink and activities. School fees are separate. Homes are leasehold.',
    opts: O.estate_charge },
  { id: 'worry', type: 'multi', max: 3, only: 'Nothing yet', q: 'What would you need to make the move?', hint: 'Choose up to three.', opts: O.worry,
    optsFilter: o => !['Feeling gated or cut off', 'Leaving friends and family', 'Selling our home first', 'Busy, crowded facilities', 'Hidden extra costs'].includes(o),
    labels: { 'Feeling gated or cut off': 'Countryside that feels open', 'Leaving friends and family': 'Room for family and friends to stay',
      'Schools and the move': 'How school places work', 'The price and the charge': 'Every cost on one page', 'Selling our home first': 'Help selling our current home',
      'Resale value later': 'Resale terms in writing', 'Holiday guests close by': 'Holiday lodges set apart', 'Rules about how we live': 'To read the rules first',
      'The location': 'The exact location', 'The quality of the school': 'To meet the head first', 'Few shops nearby': 'A food shop nearby',
      'Hidden extra costs': 'No surprise costs', 'Busy, crowded facilities': 'A club that never feels crowded', 'Nothing yet': 'Nothing, we\u2019re ready' } },
  { id: 'details', form: true, q: 'Where should we send your brochure?' }
];
/* swaps57 */
if (window.hwQ1 === 'children') { const a = QS.findIndex(x => x.id === 'children'), c = QS.splice(a, 1)[0], h = QS.find(x => x.id === 'childhood'); c.under = h.under; delete h.under; QS.unshift(c); }
const ORDINAL = ['First', 'Second', 'Third', 'Fourth', 'Fifth'];
const WORDS = { 2: 'two', 3: 'three', 4: 'four' };

const A = {};
let i = 0, lockUntil = 0, dir = 1;
let rankTmp = [];
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kidCount = () => HW_RULES.childCount(A.children);
const allUnder4 = () => { const a = (A.ages || []).slice(0, kidCount()); return a.length === kidCount() && a.length > 0 && a.every(x => x === 'Under 4'); };
let autoSchool = false;
const shown = () => QS.filter(q => !q.when || q.when());
const SHUFFLE = new Set(['childhood', 'loves', 'adults_love', 'priorities', 'worry', 'rooms']);
const KEEP_LAST = ['Nothing more', 'Nothing yet'];
const AGE_SUB = {};
function seeded(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => (h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967296; }
function orderOf(q) {
  let base = typeof q.opts === 'function' ? q.opts() : q.opts;
  if (q.optsFilter) base = base.filter(q.optsFilter);
  if (!SHUFFLE.has(q.id)) return base;
  const rnd = seeded(RID + q.id), keep = base.filter(o => KEEP_LAST.includes(o)), rest = base.filter(o => !KEEP_LAST.includes(o));
  for (let k = rest.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [rest[k], rest[j]] = [rest[j], rest[k]]; }
  return rest.concat(keep);
}
const qText = q => (typeof q.q === 'function' ? q.q() : q.q);
const getA = q => (q.age != null ? (A.ages || [])[q.age] : A[q.id]);
const setA = (q, v) => { if (q.age != null) { A.ages = (A.ages || []).slice(0, kidCount()); A.ages[q.age] = v; } else A[q.id] = v; };
const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const ARROW = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

function save(extra) {
  const rec = { rid: RID, ...A, ...extra, utm: location.search, page: location.pathname, at: new Date().toISOString() };
  if (window.hwRef && hwRef()) rec.ref = hwRef();
  if (A.details && window.hwShareCode) rec.share_code = hwShareCode(A.details.name);
  try { if (localStorage.getItem('hw_consent') === 'yes') { rec.ad_ok = true;
    const ck = n => (document.cookie.match('(?:^|; )' + n + '=([^;]*)') || [])[1]; if (ck('_fbp')) rec.fbp = ck('_fbp'); if (ck('_fbc')) rec.fbc = ck('_fbc');
    if (ck('__oppref')) rec.oppref = decodeURIComponent(ck('__oppref')); if (ck('__obref')) rec.obref = decodeURIComponent(ck('__obref')); } } catch (e) {}
  if (API) {
    return fetch(API + '/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(rec), keepalive: true }).then(r => r.ok ? true : r.status === 422 ? 'email' : false).catch(() => false);
  }
  return Promise.resolve(true);
}

const track = (ev, props) => { try { if (window.hwTrack) window.hwTrack(ev, props); } catch (e) {} };

const SEC = document.querySelector('.quiz-section');
SEC.classList.add('hq');
const HQV = (new URLSearchParams(location.search).get('hqv') || 'b').replace(/[^abcn]/g, '') || 'b';
SEC.classList.add('hq-v-' + HQV);
SEC.innerHTML = `<div class="hq-invite">
    <h2>Could you live here?</h2>
    <p>Answer a few questions about your family and we\u2019ll make you a brochure: your home, your school fees and a week here for each of you.</p>
    <div class="hq-peek" role="img" aria-label="Sample brochure pages: your home, your school fees and your week here">
      <span><img src="img/pop/page-home.webp" alt="" width="480" height="679" loading="lazy" decoding="async">Your home</span>
      <span><img src="img/pop/page-fees.webp" alt="" width="480" height="679" loading="lazy" decoding="async">Your school fees</span>
      <span><img src="img/pop/page-week.webp" alt="" width="480" height="679" loading="lazy" decoding="async">Your week here</span>
    </div>
    <a class="hq-start" href="#quiz">Get your family brochure</a>
  </div><div class="hq-panel">
  <div class="hq-top">
    <div class="hq-track" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100"><i></i></div>
    <div class="hq-meta"><button type="button" class="hq-back">${ARROW}<span>Back</span></button><p class="hq-count" aria-live="polite"></p></div>
  </div>
  <div class="hq-body">
    <div class="hq-screen"></div>
  </div>
  <div class="hq-foot">
    <p class="hq-why" hidden></p>
    <button type="button" class="hq-next" disabled>Continue</button>
    <p class="hq-small">Proposed village, subject to planning. Prices and the estate charge are estimates and may change.</p>
  </div></div>`;
const S = SEC.querySelector('.hq-screen'), NEXT = SEC.querySelector('.hq-next'), BACK = SEC.querySelector('.hq-back');

function chrome(show) { SEC.classList.toggle('hq-plain', !show); }

const STEPS = QS.filter(x => !x.form && !x.statement && !x.sub && !(x.age > 0) && x.id !== 'school_planned' && x.id !== 'plan_kids').length;
function totalSteps() { return STEPS; }
const stepOf = (q, list) => {
  if (q.statement) q = list[list.indexOf(q) + 1] || q;
  if (q.sub) q = list[list.indexOf(q) - 1] || q;
  const flat = list.filter(x => !(x.age > 0) && !x.statement); return flat.indexOf(q.age > 0 ? QS.find(x => x.age === 0) : q) + 1;
};
let stepNow = null;
window.hwQuizOpened = () => { if (stepNow) stepNow(); };
function render() {
  SEC.classList.remove('hq-end');
  const q = QS[i], list = shown(), n = stepOf(q, list), total = list.length;
  // 22 Dec: the first question is drawn when the page loads, before anyone opens the quiz, so a step only counts once the quiz is open
  stepNow = () => { stepNow = null; track('quiz_step_viewed', { quiz: 'v5', step: q.id, number: n, of: total }); };
  if (SEC.closest('.qmodal')) stepNow();
  // 14 Nov: a start is logged on leaving the first question; most paths skip number 2, so 'n === 2' missed about 6 in 7 starts
  if (i > 0 && !render.started) { render.started = true; track('quiz_started', { quiz: 'v5', first: window.hwQ1, childhood: A.childhood || null }); }
  { const qm = document.getElementById('qmodal'); if (qm && !qm.hidden) qm.scrollTop = 0; }
  chrome(true);
  SEC.classList.toggle('hq-first', i === 0);
  SEC.classList.toggle('hq-form', !!q.form);
  const tot = totalSteps();
  const pct = q.form ? 100 : Math.round((list.filter(x => !(x.age > 0) && !x.sub).indexOf(q.age > 0 ? QS.find(x => x.age === 0) : q) + 1) / (tot + 2) * 100);
  SEC.querySelector('.hq-track i').style.width = pct + '%';
  SEC.querySelector('.hq-track').setAttribute('aria-valuenow', pct);
  BACK.hidden = i === 0;
  SEC.querySelector('.hq-count').textContent = q.form ? 'Last step' : '';
  NEXT.hidden = q.type === 'single' && !(q.age === 0 && STEPS_ON());
  NEXT.textContent = q.form ? 'Send my brochure' : 'Continue';
  lockUntil = Date.now() + 350;
  document.querySelectorAll('.hq-after').forEach(e => e.remove());
  S.classList.remove('hq-in', 'hq-back-in'); void S.offsetWidth;
  if (!reduce()) S.classList.add(dir > 0 ? 'hq-in' : 'hq-back-in');
  if (q.form) return form(q);
  if (q.statement) return statement(q);
  if (q.id === 'childhood_order') { rankTmp = []; return rankChildhood(q); }
  if (q.type === 'postcode') return postcodeStep(q);
  options(q);
}

function rankChildhood(q) {
  const picks = A.childhood || [], L = (QS.find(x => x.id === 'childhood') || {}).labels || {};
  S.innerHTML = `<h3 class="hq-q">${qText(q)}</h3><p class="hq-hint">${typeof q.hint === 'function' ? q.hint() : q.hint}</p>
    <div class="hq-opts" role="group" aria-label="${esc(qText(q))}">${picks.map(o => {
      const n = rankTmp.indexOf(o) + 1;
      return `<button type="button" class="hq-opt${n ? ' on' : ''}" role="checkbox" aria-checked="${!!n}" data-v="${esc(o)}"><span class="hq-n" aria-hidden="true">${n || ''}</span><span>${L[o] || o}</span></button>`;
    }).join('')}</div>`;
  S.querySelectorAll('.hq-opt').forEach(b => b.addEventListener('click', () => {
    if (Date.now() < lockUntil) return;
    const o = b.dataset.v;
    rankTmp = rankTmp.includes(o) ? rankTmp.filter(x => x !== o) : rankTmp.concat(o);
    const keep = window.scrollY; rankChildhood(q); window.scrollTo(0, keep); lockUntil = 0;
    check();
  }));
  check();
}

function childrenTiles(q) {
  const cur = A.children === NONE_YET ? (PLAN_ANY.includes(A.plan_kids) ? PLANNING : NONE_YET) : A.children;
  const counts = q.opts.filter(o => o !== NONE_YET).concat([PLANNING, NONE_YET]), label = { [NONE_YET]: 'No children', [PLANNING]: 'No children yet, we\u2019re planning', '1': '1 child', '2': '2 children', '3': '3 children', '4': '4 children', '4 or more': '4 or more children', '5 or more': '5 or more children' };
  S.innerHTML = `${q.under ? `<p class="hq-under hq-over">${q.under}</p>` : ''}<h3 class="hq-q">${q.q}</h3>
    <p class="hq-hint">Made with families in mind, and open to everyone.</p>
    <div class="hq-opts hq-tiles" role="radiogroup" aria-label="${esc(q.q)}">${counts.map(c =>
      `<button type="button" class="hq-opt hq-tile${cur === c ? ' on' : ''}" role="radio" aria-checked="${cur === c}" data-v="${esc(c)}"><span>${label[c] || c}</span></button>`).join('')}</div>
`;
  S.querySelectorAll('.hq-tile').forEach(b => b.addEventListener('click', () => {
    if (Date.now() < lockUntil) return;
    const v = b.dataset.v;
    if (v === PLANNING) { A.children = NONE_YET; A.plan_kids = PLAN_SOON[0]; }
    else if (v === NONE_YET) { A.children = NONE_YET; A.plan_kids = PLAN_NO; }
    else A.children = v;
    S.querySelectorAll('.hq-tile').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    lockUntil = Infinity; setTimeout(go, 260);
  }));
  check();
}
function ageSteppers(q) {
  const need = kidCount(), L = q.labels || {};
  A.ages = (A.ages || []).filter(Boolean).slice(0, need);
  const ages = A.ages, n = o => ages.filter(a => a === o).length, full = ages.length >= need;
  S.innerHTML = `<h3 class="hq-q">How old are your children?</h3><p class="hq-hint">${A.children === '5 or more' ? 'Tap + for each child. More than five? Add your five youngest.' : 'Tap + for each child. Count a baby on the way as under 4.'}</p>
    <div class="hq-opts hq-steps" role="group" aria-label="How old are your children?">${O.ages.map(o => `<div class="hq-step${n(o) ? ' has' : ''}"><span class="hq-step-l">${L[o] || o}</span><button type="button" class="hq-pm" data-v="${esc(o)}" data-d="-1" aria-label="Take away one: ${esc(L[o] || o)}"${n(o) ? '' : ' disabled'}>−</button><span class="hq-step-n">${n(o)}</span><button type="button" class="hq-pm" data-v="${esc(o)}" data-d="1" aria-label="Add a child: ${esc(L[o] || o)}"${full ? ' disabled' : ''}>+</button></div>`).join('')}</div>
    <p class="hq-under" aria-live="polite">${full ? `All ${need} added` : `${ages.length} of ${need} added`}</p>`;
  S.querySelectorAll('.hq-pm').forEach(b => b.addEventListener('click', () => {
    let list = (A.ages || []).slice();
    if (b.dataset.d === '1') { if (list.length < need) list.push(b.dataset.v); }
    else { const k = list.lastIndexOf(b.dataset.v); if (k > -1) list.splice(k, 1); }
    A.ages = O.ages.flatMap(o => list.filter(a => a === o));
    const keep = window.scrollY, qm = document.getElementById('qmodal'), mTop = qm ? qm.scrollTop : 0;
    ageSteppers(q); window.scrollTo(0, keep); if (qm) qm.scrollTop = mTop;
  }));
  check();
}
function options(q) {
  if (q.age === 0 && STEPS_ON()) return ageSteppers(q);
  if (q.id === 'children') return childrenTiles(q);
  const cur = getA(q) || (q.type === 'single' ? null : []);
  const opts = orderOf(q);
  const tick = q.type === 'multi';
  const isOn = o => q.type === 'single' ? cur === o : cur.includes(o);
  const full = q.max && q.type !== 'single' && cur.length >= q.max;
  S.innerHTML = `${q.under && Q1TOP ? `<p class="hq-under hq-over">${q.under}</p>` : ''}<h3 class="hq-q">${qText(q)}</h3>${q.hint ? `<p class="hq-hint">${typeof q.hint === 'function' ? q.hint() : q.hint}</p>` : ''}
    <div class="hq-opts${tick ? ' hq-multi' : ''}${q.age != null ? ' hq-agegrid' : ''}${['loves', 'adults_love', 'priorities', 'budget', 'worry'].includes(q.id) ? ' hq-grid2' : opts.length > 6 ? ' hq-long' : ''}" role="${q.type === 'single' ? 'radiogroup' : 'group'}" aria-label="${esc(qText(q))}">${opts.map(o => {
      const rank = q.type === 'rank' && cur.includes(o) ? cur.indexOf(o) + 1 : '';
      const dim = full && !isOn(o) ? ' dim' : '';
      return `<button type="button" class="hq-opt${isOn(o) ? ' on' : ''}${dim}" role="${q.type === 'single' ? 'radio' : 'checkbox'}" aria-checked="${isOn(o)}" data-v="${esc(o)}">
        ${q.type === 'rank' && !tick ? `<span class="hq-n" aria-hidden="true">${rank}</span>` : ''}${tick ? `<span class="hq-cb${q.id === 'priorities' && isOn(o) ? ' hq-num' : ''}" aria-hidden="true">${q.id === 'priorities' && isOn(o) ? cur.indexOf(o) + 1 : ''}</span>` : ''}<span>${(q.labels && q.labels[o]) || o}${q.age != null && AGE_SUB[o] ? `<small>${AGE_SUB[o]}</small>` : ''}</span></button>`;
    }).join('')}</div>${q.under && !Q1TOP ? `<p class="hq-under">${q.under}</p>` : ''}`;
  S.querySelectorAll('.hq-opt').forEach(b => b.addEventListener('click', () => {
    if (Date.now() < lockUntil) return;
    const o = b.dataset.v;
    if (q.type === 'single') {
      setA(q, o);
      S.querySelectorAll('.hq-opt').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
      lockUntil = Infinity; setTimeout(go, 260); return;
    }
    let list = (A[q.id] || []).slice();
    if (list.includes(o)) list = list.filter(x => x !== o);
    else if (o === q.only) list = [o];
    else if (!q.max || list.filter(x => x !== q.only).length < q.max) list = list.filter(x => x !== q.only).concat(o);
    A[q.id] = list;
    const keep = window.scrollY, qm = document.getElementById('qmodal'), mTop = qm ? qm.scrollTop : 0;
    options(q); lockUntil = 0;
    window.scrollTo(0, keep); if (qm) qm.scrollTop = mTop;
  }));
  check();
}

function form(q) {
  const d = A.details || {};
  S.innerHTML = `<h3 class="hq-q">${q.q}</h3>
    <p class="hq-hint">Your home, your school fees and a week here, made for your family. We’ll email you a link to confirm first.</p>
    <div class="hq-names"><div class="hq-field"><label for="f-name">First name</label><input id="f-name" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" value="${esc(d.name || '')}">
      <p class="hq-err" id="e-name" hidden>Please add your first name.</p></div>
    <div class="hq-field"><label for="f-family">Family name</label><input id="f-family" autocomplete="family-name" autocapitalize="words" enterkeyhint="next" value="${esc(A.family_name || '')}">
      <p class="hq-err" id="e-family" hidden>Please add your family name.</p></div></div>
    <div class="hq-field"><label for="f-email">Email</label><input id="f-email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="send" value="${esc(d.email || '')}">
      <p class="hq-err" id="e-email" hidden>Please check your email address.</p>
      <p class="hq-junktip" id="junktip" role="status" hidden>Hotmail and Outlook often put new senders in Junk, so look there too.</p></div>
    <label class="hq-tick"><input type="checkbox" id="c-research"${d.consent_research ? ' checked' : ''}><span class="hq-box" aria-hidden="true"></span>
      <span>Use my answers to make my brochure and help plan Hearthwood. <b>Required.</b></span></label>
    <p class="hq-err" id="e-research" hidden>Please tick this box so we can send your brochure.</p>
    <label class="hq-tick"><input type="checkbox" id="c-marketing"${d.consent_marketing ? ' checked' : ''}><span class="hq-box" aria-hidden="true"></span>
      <span>Email me Hearthwood news, like where it will be and when homes are released.</span></label>`;
  const after = document.createElement('p'); after.className = 'hq-note hq-after';
  after.innerHTML = 'Unsubscribe any time. Read our <a href="https://hearthwoodvillage.co.uk/privacy" target="_blank" rel="noopener">privacy notice</a>. We never sell your details.';
  NEXT.after(after);
  const clear = id => () => { const e = $(id); if (e) e.hidden = true; };
  $('#f-name').addEventListener('input', clear('#e-name'));
  $('#f-family').addEventListener('input', clear('#e-family'));
  $('#f-email').addEventListener('input', clear('#e-email'));
  const tip = () => { $('#junktip').hidden = !/@(outlook|hotmail|live|msn)\.[a-z]{2,}/i.test($('#f-email').value); };
  $('#f-email').addEventListener('input', tip); tip();
  $('#c-research').addEventListener('change', clear('#e-research'));
  $('#f-name').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#f-family').focus(); } });
  $('#f-family').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#f-email').focus(); } });
  $('#f-email').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('.hq-next').click(); } });
  check();
}

let emailTold = '';
function validDetails() {
  const bad = [];
  const n = HW_RULES.checkName($('#f-name').value), m = HW_RULES.checkEmail($('#f-email').value);
  if (!n.ok) { $('#e-name').textContent = n.message.replace(/^Please add/, 'Add'); bad.push('#e-name'); }
  { const fr = HW_RULES.checkFamily($('#f-family').value);   // 26 Nov: any alphabet, & and initials; say what is wrong
    if (!fr.ok) { $('#e-family').textContent = fr.message.replace(/^Please add/, 'Add'); bad.push('#e-family'); } }
  if (!m.ok && !(m.suggest && emailTold === $('#f-email').value.trim())) {
    const e = $('#e-email');
    if (m.suggest) {
      emailTold = $('#f-email').value.trim(); e.textContent = '';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hq-link'; b.textContent = m.message;
      b.addEventListener('click', () => { $('#f-email').value = m.suggest; e.hidden = true; $('#f-email').focus(); });
      e.appendChild(b);
    } else e.textContent = m.message;
    bad.push('#e-email');
  }
  if (!$('#c-research').checked) bad.push('#e-research');
  bad.forEach(id => { $(id).hidden = false; $(id).setAttribute('role', 'alert'); const f = $(id).closest('.hq-field'), b = id === '#e-research' ? $('#c-research') : f && f.querySelector('input'); if (b) { b.setAttribute('aria-invalid', 'true'); b.setAttribute('aria-describedby', id.slice(1)); b.addEventListener(b.type === 'checkbox' ? 'change' : 'input', () => b.removeAttribute('aria-invalid'), { once: true }); } });
  if (bad.length) { const f = $(bad[0]).closest('.hq-field'); (f ? f.querySelector('input') : $('#c-research')).focus({ preventScroll: true }); $(bad[0]).scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  return !bad.length;
}

const VALUE_HEAD = { 'Safety and security': 'Safe, calm and looked after.', 'Privacy and calm': 'Quiet, calm and looked after.',
  'Friends and community': 'A village that looks after its own.', 'Nature and fresh air': 'Woods, meadows and a lake, kept for you.',
  'Car-free streets': 'Lanes for bikes, not cars.', 'Independent school': 'Everything your family needs, a walk away.',
  'Village traditions': 'A village with traditions all year.', 'The club, pool and spa': 'Your club, a walk from home.',
  'Lower energy bills': 'Lower bills, and one simple charge.' };
function statement(q) {
  const head = VALUE_HEAD[(A.priorities || [])[0]] || 'A village that looks after its own.';
  S.innerHTML = `<div class="hq-stmt"><h3 class="hq-q">Everything they love, on your doorstep.</h3>
    <p><b>One estate charge</b> covers security, the grounds and play areas, the main pool and slides, the village club and the shared heating. Your energy, council tax and school fees are separate.</p>
    <p><b>For the children,</b> clubs, sport, swimming and the lake all year round.</p>
    <p><b>For you,</b> a calm pool, the gym, padel and dinner out, without getting in the car.</p>
    <p><b>Safe and calm,</b> with round-the-clock security and lanes kept free of cars.</p>
    <p>Homes are leasehold.</p></div>`;
  check();
}
const PC = { code: '', ok: false, typed: '' };
const PC_FULL = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/, PC_OUT = /^[A-Z]{1,2}\d[A-Z\d]?$/;
const PC_API = 'https://api.postcodes.io';
let pcTimer = 0, pcSeq = 0;
function pcTidy(v) {
  const s = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const m = s.match(PC_FULL);
  return m ? { code: m[1] + ' ' + m[2], kind: 'full' } : PC_OUT.test(s) ? { code: s, kind: 'out' } : { code: s, kind: '' };
}
function pcPlace(r) {
  const pick = v => Array.isArray(v) ? v[0] : v;
  const a = pick(r.admin_district), b = pick(r.admin_county) || pick(r.region) || pick(r.country);
  return [a, b && b !== a ? b : ''].filter(Boolean).join(', ');
}
function pcSet(ok, area) {
  PC.ok = ok;
  ['pc_area', 'pc_county', 'pc_region'].forEach(k => delete A[k]);
  if (area) Object.assign(A, area);
}
function postcodeStep(q) {
  const tick = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  S.innerHTML = `<h3 class="hq-q">${qText(q)}</h3><p class="hq-hint">${q.hint}</p>
    <div class="hq-field hq-pc"><label for="f-pc">Postcode <span>(the first half is fine, like SW11)</span></label>
      <input id="f-pc" autocomplete="postal-code" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="next" maxlength="10" value="${esc(PC.typed || '')}">
      <p class="hq-pc-ok" id="pc-ok" hidden>${tick}<span id="pc-place"></span></p>
      <p class="hq-err" id="pc-err" role="alert" hidden></p></div>
    <div class="hq-pc-alt"><button type="button" class="hq-link" id="pc-geo">Use my location</button><button type="button" class="hq-link" id="pc-abroad">We live abroad</button></div>
    <p class="hq-under">Kept private. We use it for your brochure and to help plan Hearthwood.</p>`;
  const inp = $('#f-pc'), okEl = $('#pc-ok'), place = $('#pc-place'), err = $('#pc-err');
  const show = (msg) => { err.textContent = msg || ''; err.hidden = !msg; };
  const found = (label) => { place.textContent = label || 'Postcode added'; okEl.hidden = false; inp.classList.add('hq-pc-good'); show(''); };
  const clear = () => { okEl.hidden = true; inp.classList.remove('hq-pc-good'); };
  function lookup(t, quiet) {
    const seq = ++pcSeq;
    const url = t.kind === 'full' ? PC_API + '/postcodes/' + encodeURIComponent(t.code) : PC_API + '/outcodes/' + encodeURIComponent(t.code);
    const ctl = window.AbortController ? new AbortController() : null;
    const stop = setTimeout(() => ctl && ctl.abort(), 4000);
    fetch(url, ctl ? { signal: ctl.signal } : {}).then(r => r.status === 404 ? null : r.ok ? r.json() : Promise.reject(r.status)).then(j => {
      clearTimeout(stop); if (seq !== pcSeq) return;
      if (!j || !j.result) { pcSet(false); clear(); if (!quiet) show('We couldn’t find that postcode. Check it, or just add the first half.'); check(); return; }
      const r = j.result, pick = v => Array.isArray(v) ? v[0] : v;
      pcSet(true, { pc_area: pick(r.admin_district) || '', pc_county: pick(r.admin_county) || '', pc_region: pick(r.region) || pick(r.country) || '' });
      found(pcPlace(r)); check();
    }).catch(() => {
      clearTimeout(stop); if (seq !== pcSeq) return;
      pcSet(true); found(''); check();   // lookup down or slow: a well-formed postcode still counts
    });
  }
  function onType(final) {
    clearTimeout(pcTimer);
    PC.typed = inp.value;
    const t = pcTidy(inp.value);
    if (t.kind) {
      PC.code = t.code;
      if (t.kind === 'full' && inp.value !== t.code && document.activeElement !== inp) inp.value = PC.typed = t.code;
      pcTimer = setTimeout(() => lookup(t, false), final ? 0 : 450);
    } else {
      PC.code = ''; pcSet(false); clear(); check();
      if (t.code.length >= 2) pcTimer = setTimeout(() => show('That doesn’t look like a UK postcode. Try one like SW11 4NJ.'), final ? 0 : 1400);
      else show('');
    }
  }
  inp.addEventListener('input', () => { if (A.live_now === 'Abroad') delete A.live_now; show(''); clear(); PC.ok = false; check(); onType(false); });
  inp.addEventListener('blur', () => { if (!inp.isConnected || A.live_now === 'Abroad') return; const t = pcTidy(inp.value); if (t.kind === 'full') inp.value = PC.typed = t.code; if (inp.value.trim()) onType(true); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!NEXT.disabled) NEXT.click(); else onType(true); } });
  $('#pc-abroad').addEventListener('click', () => {
    clearTimeout(pcTimer); pcSeq++; PC.code = ''; PC.typed = ''; pcSet(false); A.live_now = 'Abroad';
    track('quiz_postcode', { quiz: 'v5', result: 'abroad' }); lockUntil = 0; go();
  });
  const geo = $('#pc-geo');
  if (!navigator.geolocation) geo.hidden = true;
  else geo.addEventListener('click', () => {
    geo.disabled = true; geo.textContent = 'Finding you…'; show('');
    navigator.geolocation.getCurrentPosition(p => {
      fetch(PC_API + '/postcodes?lon=' + p.coords.longitude + '&lat=' + p.coords.latitude + '&limit=1').then(r => r.json()).then(j => {
        const r = j && j.result && j.result[0];
        geo.disabled = false; geo.textContent = 'Use my location';
        if (!r) { show('We couldn’t match your location to a UK postcode. Please type it in.'); return; }
        inp.value = PC.typed = r.postcode; PC.code = r.postcode; pcSeq++;
        pcSet(true, { pc_area: r.admin_district || '', pc_county: r.admin_county || '', pc_region: r.region || r.country || '' });
        found(pcPlace(r)); check();
      }).catch(() => { geo.disabled = false; geo.textContent = 'Use my location'; show('We couldn’t get your location. Please type your postcode.'); });
    }, () => { geo.disabled = false; geo.textContent = 'Use my location'; show('We couldn’t get your location. Please type your postcode.'); },
    { timeout: 10000, maximumAge: 600000 });
  });
  if (PC.ok && PC.code) { found(pcPlace({ admin_district: A.pc_area, admin_county: A.pc_county || A.pc_region })); }
  check();
}
function check() {
  const q = QS[i];
  let ok, why = '';
  if (q.form || q.statement) ok = true;
  else if (q.id === 'childhood_order') ok = rankTmp.length === (A.childhood || []).length;
  else if (q.type === 'postcode') ok = PC.ok || A.live_now === 'Abroad';
  else if (q.age === 0 && STEPS_ON()) ok = (A.ages || []).filter(Boolean).length === kidCount();
  else if (q.type === 'single') ok = !!getA(q);
  else ok = (A[q.id] || []).length > 0;
  NEXT.disabled = false; NEXT.classList.toggle('hq-off', !ok); NEXT.setAttribute('aria-disabled', String(!ok)); if (!ok) NEXT.pcGo = false; else if (NEXT.pcGo && q.type === 'postcode') { NEXT.pcGo = false; go(); return; }
  const w = SEC.querySelector('.hq-why'); w.textContent = why; w.hidden = !why;
}

function go() {
  const q = QS[i];
  if (q.form) return send();
  if (q.type === 'postcode' && A.live_now !== 'Abroad') track('quiz_postcode', { quiz: 'v5', result: A.pc_area ? 'found' : 'unchecked' });
  if (q.id === 'childhood_order') A.childhood = rankTmp.slice();
  if (q.id === 'children') {
    if (A.children === NONE_YET) { delete A.ages; delete A.school_now; delete A.fees_now; autoSchool = false; }
    else delete A.plan_kids;
  }
  if (q.age != null) {
    if (allUnder4()) { A.school_now = 'Not at school yet'; autoSchool = true; }
    else if (autoSchool) { delete A.school_now; autoSchool = false; }
  }
  if ((q.id === 'school_now' || (q.age != null && autoSchool)) && !PAYS_FEES.includes(A.school_now)) A.fees_now = 'None';
  const list = shown(), j = list.indexOf(q);
  if (j < list.length - 1) { i = QS.indexOf(list[j + 1]); dir = 1; render(); }
}

function back() {
  const list = shown(), j = list.indexOf(QS[i]);
  if (j > 0) { i = QS.indexOf(list[j - 1]); dir = -1; render(); }
}

function send() {
  if ($('#f-name')) { if (!validDetails()) return; collect(); }
  sendNow();
}
function collect() {
  A.family_name = HW_RULES.tidyName($('#f-family').value) || '';
  A.details = { name: HW_RULES.tidyName($('#f-name').value), email: $('#f-email').value.trim(),
    consent_research: $('#c-research').checked, consent_marketing: $('#c-marketing').checked };
  if (PC.code && A.live_now !== 'Abroad') A.details.postcode = PC.code;
}
function sendNow() {
  const r = HW_RULES.compute(A);
  const joined = { quiz: 'v5', kids: A.children, school: A.school_now, fees: A.fees_now, budget: A.budget,
    work: A.city_days, move_far: A.move_far, estate_charge: A.estate_charge, childhood: A.childhood || null,
    heard: A.heard || null, lead_score: r.leadScore, rid: RID };
  const saving = save({ qualified: true, lead_score: r.leadScore, lead_key: r.lead && r.lead.key, worry_key: r.worryKey,
    home: r.homeMatch.key, home_verdict: r.homeMatch.verdict, fee_total_year: r.feeTotalYear });
  // 22 Dec: counted once, after the server has saved it. Before, a failed send, a mistyped email and every "Try again" counted as another family
  saving.then(ok => { if (ok === true && !sendNow.counted) { sendNow.counted = true; track('founding_list_joined', joined); } });
  const kids = kidCount();
  const steps = ['Matching the right home', kids === 1 ? 'Planning your child’s week here' : 'Planning your children’s week here',
    'Sending to ' + A.details.email];
  chrome(false);
  SEC.classList.add('hq-end');
  S.innerHTML = `<div class="hq-make hq-make-photo" role="status" aria-live="polite"><div class="hq-mp-in">
    <img class="hq-mp-logo" src="img/hearthwood-logo-stacked-cream.svg" alt="Hearthwood">
    <p class="hq-make-t">Making your brochure</p>
    <p class="hq-make-s" id="mk-s">${esc(steps[0])}</p>
    <div class="hq-bar"><i></i></div></div></div>`;
  const line = S.querySelector('#mk-s'), bar = S.querySelector('.hq-bar i');
  const T = reduce() ? 600 : 3200, t0 = performance.now();
  const timer = new Promise(res => {
    (function tick(now) {
      const p = Math.min(1, (now - t0) / T);
      bar.style.width = p * 100 + '%';
      line.textContent = steps[Math.min(steps.length - 1, Math.floor(p * steps.length))];
      p < 1 ? requestAnimationFrame(tick) : res();
    })(t0);
  });
  Promise.all([saving, timer]).then(([ok]) => ok === true ? inbox() : ok === 'email' ? badEmail() : failed());
}

function badEmail() {
  track('quiz_email_undeliverable', { quiz: 'v5' });
  SEC.classList.remove('hq-plain', 'hq-retry');
  i = QS.findIndex(q => q.form); render();
  const e = $('#e-email'); if (e) { e.textContent = 'We can\u2019t send email to that address. Please check it for a typo.'; e.hidden = false; }
  const f = $('#f-email'); if (f) f.focus({ preventScroll: true });
}
function failed() {
  S.innerHTML = `<div class="hq-done">
    <h3 class="hq-q">That didn’t send.</h3>
    <p>Please check your connection and try again. Your answers are still here.</p></div>`;
  NEXT.hidden = false; NEXT.disabled = false; NEXT.textContent = 'Try again';
  SEC.classList.add('hq-plain', 'hq-retry');
}

const MAIL = [[/@(gmail|googlemail)\./i, 'Open Gmail', 'https://mail.google.com/mail/u/0/#search/from%3Ahearthwoodvillage.co.uk'],
  [/@(outlook|hotmail|live|msn)\./i, 'Open Outlook', 'https://outlook.live.com/mail/'],
  [/@(icloud|me|mac)\.com$/i, 'Open iCloud Mail', 'https://www.icloud.com/mail'],
  [/@(yahoo|ymail)\./i, 'Open Yahoo Mail', 'https://mail.yahoo.com/']];

function inbox() {
  SEC.classList.remove('hq-retry');
  SEC.classList.add('hq-end');
  chrome(false);
  const m = MAIL.find(([re]) => re.test(A.details.email));
  const shareCode = window.hwShareCode ? hwShareCode(A.details.name) : '';
  const shareLink = 'https://hearthwoodvillage.co.uk/?' + (shareCode ? 'ref=' + shareCode + '&' : '') + 'start=quiz&utm_source=share&utm_medium=whatsapp';
  const waUrl = 'https://wa.me/?text=' + encodeURIComponent('Have you seen Hearthwood? A new family village with its own school, car-free lanes and a lake. Answer a few questions and they’ll send you a brochure made for your family. ' + shareLink);
  // 14 Nov (Aaron approved): Hotmail and Outlook confirm at 36% against 85% elsewhere, most likely Junk, so they get a tip and a Junk button
  const ms = /@(outlook|hotmail|live|msn)\./i.test(A.details.email);
  S.innerHTML = `<div class="hq-done hq-done-photo"><div class="hq-mp-in">
    <img class="hq-mp-logo" src="img/hearthwood-logo-stacked-cream.svg" alt="Hearthwood">
    <h3 class="hq-q">Check your inbox, ${esc(A.details.name)}.</h3>
    <p>We’ve sent an email to <b>${esc(A.details.email)}</b>. Tap the link inside and your brochure is on its way.</p>
    ${ms ? `<div class="hq-junk"><p><b>Hotmail and Outlook often put new senders in Junk.</b></p><p>If it isn’t in your inbox within a minute, look in Junk and choose Not junk, so the brochure lands in your inbox too.</p></div>
    <a class="hq-btn" href="https://outlook.live.com/mail/0/junkemail" target="_blank" rel="noopener">Open your Junk folder</a>
    <p class="hq-note">Still not there? <button type="button" class="hq-link" id="resend">Send it again</button>.</p>` : `${m ? `<a class="hq-btn" href="${m[2]}" target="_blank" rel="noopener">${m[1]}</a>` : ''}
    <p class="hq-note">Not there? Check your junk folder, or <button type="button" class="hq-link" id="resend">send it again</button>.</p>`}
    <div class="hq-sharebox"><p class="hq-sb-h">Look through it together</p><p class="hq-sb-p">Send Hearthwood to your partner, or to a family you’d like as neighbours.</p><a class="hq-sb-wa" href="${waUrl}" target="_blank" rel="noopener">Send to my partner</a><button type="button" class="hq-sb-btn" id="hq-share" aria-live="polite">Send to a friend</button></div>
  </div></div>`;
  $('#hq-share').addEventListener('click', e => {
    const code = window.hwShareCode ? hwShareCode(A.details.name) : '';
    const url = 'https://hearthwoodvillage.co.uk/?' + (code ? 'ref=' + code + '&' : '') + 'start=quiz&utm_source=share&utm_medium=';
    const text = 'Have you seen Hearthwood? A new family village with its own school, car-free lanes and a lake. Answer a few questions and they’ll send you a brochure made for your family.';
    track('share_clicked', { where: 'thanks', channel: navigator.share ? 'native' : 'link', personal: !!code });
    if (navigator.share) { navigator.share({ title: 'Hearthwood Family Village', text, url: url + 'native' }).catch(() => {}); return; }
    const b = e.currentTarget, u = url + 'link', said = () => { b.textContent = 'Link copied'; setTimeout(() => { b.textContent = 'Send to a friend'; }, 2200); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(u).then(said, said); else said();
  });
  $('#resend').addEventListener('click', e => {
    const btn = e.target;
    if (!API) { btn.replaceWith('we’ve sent it again'); return; }
    btn.disabled = true;
    fetch(API + '/api/resend', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ rid: RID }) })
      .then(r => r.json().catch(() => ({})).then(b => ({ status: r.status, b })))
      .then(({ status, b }) => {
        if (status === 200) btn.replaceWith('we’ve sent it again');
        else if (b.reason === 'limit') btn.replaceWith('we’ve sent it a few times now. Please check your junk folder');
        else { btn.disabled = false; btn.textContent = 'send it again in a minute'; }
      })
      .catch(() => { btn.disabled = false; btn.textContent = 'try again'; });
  });
}

function screenedOut() {
  track('quiz_screened_out', { quiz: 'v5' });
  chrome(false);
  S.innerHTML = `<div class="hq-done">
    <h3 class="hq-q">Hearthwood is planned for families with children.</h3>
    <p>If that changes, or you’d like to follow along anyway, leave your email and we’ll keep you posted.</p>
    <div class="hq-field"><label for="s-email">Email</label><input id="s-email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false"></div>
    <button type="button" class="hq-btn" id="s-go" disabled>Keep me posted</button>
    <p class="hq-note"><button type="button" class="hq-link" id="s-back">Go back</button></p></div>`;
  const em = $('#s-email'), btn = $('#s-go');
  em.addEventListener('input', () => { btn.disabled = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim()); });
  btn.addEventListener('click', () => {
    btn.disabled = true;
    save({ qualified: false, stay_in_touch: 'yes', details: { email: em.value.trim(), consent_marketing: true } }).then(() => {
      S.querySelector('.hq-done').innerHTML = `<h3 class="hq-q">Thank you.</h3><p>We’ll be in touch when there’s news.</p>`;
    });
  });
  $('#s-back').addEventListener('click', () => { A.children = undefined; dir = -1; render(); });
}

NEXT.addEventListener('click', () => { if (NEXT.classList.contains('hq-off')) { const q = QS[i], pc = $('#f-pc'); if (q.type === 'postcode' && pc && pc.value.trim()) { NEXT.pcGo = true; pc.dispatchEvent(new Event('blur')); return; } const w = SEC.querySelector('.hq-why'); w.textContent = q.type === 'postcode' ? 'Add your postcode, or tap We live abroad.' : q.age != null ? 'Add an age for each child.' : 'Pick at least one to carry on.'; w.hidden = false; return; } if (SEC.classList.contains('hq-retry')) { NEXT.hidden = true; return send(); } go(); });
BACK.addEventListener('click', back);
render();
