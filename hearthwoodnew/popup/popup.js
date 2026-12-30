/* Hearthwood brochure pop-up for the new homepage. See README.md. */
(function () {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;

  var WAIT = 20;          // seconds of looking before it may appear
  var LEAVE_WAIT = 8;     // laptops: seconds before it may appear when the mouse leaves by the top
  var PAUSE = 700;        // ms without scrolling
  var DAYS = 30;          // once per person in this many days
  var SEEN = 'hw_pop';    // same note the live pop-up leaves, so nobody gets both
  var SHARE = .5;         // the test: this share of people see it. 1 = everyone sees it (test over, it won), 0 = nobody
  var HALF = 'hw_test2';  // which half this person is in. Kept only after cookie Accept

  var d = document, body = d.body;
  var me = d.currentScript, img = me && me.dataset.img || 'img/';
  var test = (/[?&]pop=(show|now)(&|$)/.exec(location.search) || [])[1] || me && me.dataset.test;  // show = real wait, ignores the 30 days. now = straight away

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function remember() { if (!test) try { localStorage.setItem(SEEN, Date.now()); } catch (e) {} }
  function drop1(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function fresh(t) { return Date.now() - (+t || 0) < DAYS * 864e5; }
  function track(name, props) { if (window.hwTrack && !test) hwTrack(name, props); }

  /* The test. A coin is tossed at the moment the pop-up would appear, so both halves got equally far down the page.
     It runs only on the real site. Any other address (previews, mockups) always shows the pop-up and counts nothing. */
  var real = !test && /(^|\.)hearthwoodvillage\.co\.uk$/.test(location.hostname);
  var half = '', since0 = 0, counted = {}, wrapped = false;
  function yes() { return get('hw_consent') === 'yes'; }
  if (!yes()) drop1(HALF);
  else if (real) {
    var was = (get(HALF) || '').split('|');
    if (/^(not )?shown$/.test(was[0]) && fresh(was[1])) { half = was[0]; since0 = +was[1]; if (was[2]) counted.request = 1; } else drop1(HALF);
  }
  function keep() { if (yes()) try { localStorage.setItem(HALF, half + '|' + (since0 = since0 || Date.now()) + (counted.request ? '|1' : '')); } catch (e) {} }
  function count(what) {  // once a visit. A request is counted once a person if cookies are accepted
    if (!real || !half || counted[what]) return;
    counted[what] = 1; keep();
    try { window.plausible('New pop-up ' + what + ': ' + half); } catch (e) {}
  }
  function wrap() {  // listens to the events the site already sends
    var send = window.hwTrack; if (wrapped || !real || !send) return; wrapped = true;
    window.hwTrack = function (ev, p) {
      if (half) { p = p || {}; p.popup_new = half; }
      var out = send.call(this, ev, p);
      if (ev === 'quiz_opened') count('quiz opened');
      if (ev === 'founding_list_joined') count('request');
      return out;
    };
  }
  wrap(); addEventListener('load', wrap);
  d.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-consent=no]')) drop1(HALF); }, true);

  if (!test && (half || get('hw_share') || fresh(get(SEEN)))) return;

  var box = d.createElement('dialog');
  box.className = 'bp';
  box.setAttribute('aria-labelledby', 'bp-t');
  box.innerHTML =
    '<div class="bp-b"></div><div class="bp-c" tabindex="-1" autofocus>' +
    '<div class="bp-pic"><picture><source media="(max-width:699.9px)"><img alt="Three children walking to the leisure centre together" width="1100" height="1376" draggable="false"></picture></div>' +
    '<div class="bp-w"><h2 id="bp-t">Remember walking everywhere with your friends?</h2>' +
    '<div class="bp-r"><p>They could too. Answer a few questions and we’ll email you the homes, the school fees and what it all costs.</p><div class="bp-f" aria-hidden="true"><img src="img/pop/page-fees.webp" alt="" loading="lazy"><img src="img/pop/page-home.webp" alt="" loading="lazy"></div></div>' +
    '<a class="bp-go" href="#quiz" data-cta="popup" draggable="false">Get your family brochure<svg viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6h15.500M11.800 1.300 16.500 6l-4.700 4.700"/></svg></a>' +
    '<small>Proposed village, subject to planning</small></div>' +
    '<button type="button" class="bp-x" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14"/></svg></button></div>';
  body.appendChild(box);
  var card = box.querySelector('.bp-c'), pic = box.querySelector('img');

  /* when */
  var secs = 0, moved = 0, used = 0, ready = 0, done = false, timer = setInterval(tick, 250);
  function finish() { done = true; clearInterval(timer); }
  function shown(el) { return el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }
  function inView(el) { var r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; }
  function some(sel, f) { return [].some.call(d.querySelectorAll(sel), f); }
  function blocked() {  // never over the questions, the menu, the cookie box or a field being typed in
    var f = d.activeElement;
    return body.classList.contains('qopen') || shown(d.querySelector('.menu')) || shown(d.getElementById('consent')) ||
      !!d.querySelector('dialog[open]') || !!f && /^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName);
  }
  function busy() {  // never in the middle of the door or map scenes, a photo row being used, or with a brochure button or the footer already in view
    return Date.now() - used < 6000 || some('.knock,.walk,.dm', inView) ||
      some('main a[href="#quiz"],.quiz-section,footer', inView);
  }
  function past() {  // the opening story is behind them
    var k = d.querySelector('.knock');
    return k ? k.getBoundingClientRect().bottom < 0 : scrollY > innerHeight * 4;
  }
  function load() {
    ready = 1; box.querySelector('source').srcset = img + 'walk-wide.webp'; pic.src = img + 'walk-tall.webp';
    pic.decode().then(function () { ready = 2; }, finish);
  }
  function tick() {
    if (d.hidden || done) return;
    secs += .25;
    if (!ready && (secs > 5 || test === 'now')) load();
    if (ready < 2) return;
    if (test === 'now' ? !blocked() : secs >= WAIT && Date.now() - moved > PAUSE && past() && !busy() && !blocked()) due();
  }
  addEventListener('scroll', function () { moved = Date.now(); }, { passive: true });
  ['pointerdown', 'keydown'].forEach(function (n) { d.addEventListener(n, function (e) { if (e.target.closest && e.target.closest('main button,main summary,.rail,.vmap')) used = Date.now(); }, { passive: true, capture: true }); });
  d.addEventListener('mouseout', function (e) {
    if (!e.relatedTarget && e.clientY <= 0 && !done && ready === 2 && secs >= LEAVE_WAIT && innerWidth >= 700 &&
      matchMedia('(hover:hover) and (pointer:fine)').matches && !blocked()) due();
  });

  /* open and close */
  var since = 0, closing = 0, tall = false;
  function due() {  // the moment it would appear
    finish(); wrap();
    if (!getComputedStyle(box).getPropertyValue('--ink')) return;  // its styles did not arrive: stay away, count nobody
    if (real) {
      half = Math.random() < SHARE ? 'shown' : 'not shown'; keep(); count('test'); track('popup_test', { design: 'new' });
      if (half === 'not shown') return;
    }
    show();
  }
  function show() {
    remember(); box.showModal(); since = Date.now();
    tall = card.scrollHeight > card.clientHeight + 1;
    void card.offsetHeight; box.classList.add('on');
    track('popup_shown', { design: 'new' });
  }
  function hide(how) {
    if (!box.open || closing) return;
    box.classList.remove('on', 'drag'); box.classList.add('off');
    closing = setTimeout(function () { box.close(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 300);
    track('popup_closed', { how: how, design: 'new' });
  }
  box.addEventListener('close', function () { clearTimeout(closing); closing = 0; box.classList.remove('on', 'off', 'drag'); });
  box.addEventListener('cancel', function (e) { e.preventDefault(); hide('esc'); });
  box.querySelector('.bp-x').addEventListener('click', function () { hide('x'); });
  box.querySelector('.bp-b').addEventListener('click', function () { if (Date.now() - since > 600) hide('outside'); });
  // any brochure button: it has done its job. Shuts at once so the questions open cleanly
  d.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('a[href="#quiz"]')) return;
    finish(); remember();
    if (box.open) { track('popup_closed', { how: 'cta', design: 'new' }); box.close(); }
  }, true);

  /* the page behind stays still, without hiding its scroll bar (which would make it jump sideways) */
  function still(e) { if (!(tall && card.contains(e.target)) && e.cancelable) e.preventDefault(); }
  box.addEventListener('wheel', still, { passive: false });
  box.addEventListener('touchmove', still, { passive: false });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') {  // two things to land on, round and round
      e.preventDefault();
      box.querySelector(d.activeElement === box.querySelector('.bp-go') || e.shiftKey && d.activeElement === card ? '.bp-x' : '.bp-go').focus();
      return;
    }
    if (tall) return;
    if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key) || e.key === ' ' && e.target.tagName !== 'BUTTON') e.preventDefault();
  });

  /* phones: swipe down to close */
  var y0 = null, t0 = 0, dy = 0;
  card.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && e.isPrimary && innerWidth < 700 && !tall) { y0 = e.clientY; t0 = Date.now(); dy = 0; } });
  card.addEventListener('pointermove', function (e) {
    if (y0 === null || !e.isPrimary) return;
    dy = Math.max(0, e.clientY - y0);
    if (dy > 8 && !box.classList.contains('drag')) { box.classList.add('drag'); try { card.setPointerCapture(e.pointerId); } catch (x) {} }
    card.style.setProperty('--dy', dy + 'px');
  });
  function drop(e) {
    if (y0 === null || !e.isPrimary) return;
    y0 = null; if (!box.classList.contains('drag')) return;
    if (e.type === 'pointerup' && (dy > 110 || dy > 30 && dy / (Date.now() - t0) > .5)) hide('swipe');
    else box.classList.remove('drag');
  }
  card.addEventListener('pointerup', drop); card.addEventListener('pointercancel', drop);
})();
