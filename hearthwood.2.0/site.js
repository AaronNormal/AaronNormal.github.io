/* Hearthwood redesign: header, menu, the day, the seven designs, ages, and opening the brochure questions. */
(function () {
  var d = document, body = d.body;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  var calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* header: clear over the opening photo, white once the page slides up beneath it */
  var top = $('.top'), sheet = $('.after');
  if (sheet) {
    var over = function () { top.classList.toggle('over', sheet.getBoundingClientRect().top > 72 && !body.classList.contains('menu-on')); };
    addEventListener('scroll', over, { passive: true }); addEventListener('resize', over); over();
    var down = $('.h7-down'); if (down) down.addEventListener('click', function () { sheet.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); });
  }

  /* phone menu */
  var burger = $('.burger'), menu = $('.menu'), main = $('#main'), foot = $('.foot'), stick = $('.stick');
  function setMenu(on) {
    burger.setAttribute('aria-expanded', String(on)); burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    menu.hidden = !on; body.classList.toggle('menu-on', on);
    [main, foot].forEach(function (e) { e.inert = on; }); if (over) over();
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width:1100px)').addEventListener('change', function (m) { if (m.matches && !menu.hidden) setMenu(false); });

  /* phone button: there once the opening button has gone, away while the row of times is on screen (it would cover it) and when the closing one arrives */
  if (stick && 'IntersectionObserver' in window) {
    var seen = new Set(), io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); }); stick.classList.toggle('on', !seen.size);
    }, { rootMargin: '-64px 0px 0px 0px' });
    $$('.h7-cta, .page-top .head, .day-nav, .ask .btn, .close-w, .foot').forEach(function (e) { io.observe(e); });
  }

  /* one day */
  var strip = $('.day-strip');
  if (strip) (function () {
    var slots = $$('.slot', strip), n = slots.length, mins = slots.map(function (s) { return +s.dataset.m; }), box = strip.parentNode;
    var wide = matchMedia('(min-width:1180px)'), narrow = matchMedia('(max-width:619px)'), faces = $$('.day-clock span', box), nav = $$('.day-nav button', box), at = -1, last = '';
    function words(m) { var h = Math.floor(m / 60), x = m % 60; return ((h + 11) % 12 + 1) + '.' + (x < 10 ? '0' : '') + x + '<small>' + (h < 12 ? 'am' : 'pm') + '</small>'; }
    function paint() {
      var w = narrow.matches ? strip.clientWidth : slots[1].offsetLeft - slots[0].offsetLeft, p = Math.max(0, Math.min(n - 1, strip.scrollLeft / w)), i = Math.min(n - 2, Math.floor(p)), f = p - i;
      var e = f < .5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f), m = mins[i] + (mins[i + 1] - mins[i]) * e;
      m = f < .015 || f > .985 ? mins[Math.round(p)] : Math.round(m / 5) * 5;
      var t = words(m); if (t !== last) { last = t; faces.forEach(function (s) { s.innerHTML = t; }); }
      /* the numbers turn white exactly where the evening photo begins */
      var edge = Math.max(0, Math.min(w, slots[n - 1].offsetLeft - strip.scrollLeft));
      faces[0].style.clipPath = 'inset(0 ' + (w - edge) + 'px 0 0)'; faces[1].style.clipPath = 'inset(0 0 0 ' + edge + 'px)';
      var k = Math.round(p); if (k !== at) { at = k; nav.forEach(function (b, j) { b.setAttribute('aria-current', String(j === k)); }); }
    }
    var tick = 0; function ask() { if (!tick) tick = requestAnimationFrame(function () { tick = 0; paint(); }); }
    strip.addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); paint();
    nav.forEach(function (b, i) { b.addEventListener('click', function () { strip.scrollTo({ left: slots[i].offsetLeft - slots[0].offsetLeft, behavior: calm.matches ? 'auto' : 'smooth' }); }); });

    function open(i) { slots.forEach(function (s, j) { s.classList.toggle('on', j === i); }); }
    var wait; slots.forEach(function (s, i) {
      s.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse' || !wide.matches) return; clearTimeout(wait); wait = setTimeout(function () { open(i); }, 90); });
      s.addEventListener('pointerleave', function () { clearTimeout(wait); });
      $('button', s).addEventListener('focus', function () { if (wide.matches) open(i); });
      s.addEventListener('click', function () { if (wide.matches) open(i); });
    });

    /* on phones, a small lean the first time it is seen, so people know the day carries on */
    if (!calm.matches && 'IntersectionObserver' in window && slots[0].animate) {
      var lean = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; lean.disconnect(); if (!narrow.matches || strip.scrollLeft > 4) return;
        slots.slice(0, 2).forEach(function (s) { s.animate([{ transform: 'none' }, { transform: 'translateX(-34px)', offset: .42 }, { transform: 'none' }], { duration: 1100, delay: 500, easing: 'cubic-bezier(.4,0,.2,1)' }); });
      }, { threshold: .75 }); lean.observe(strip);
    }
  })();

  /* seven designs: one picture, seven names */
  var pics = $$('.seven-pic img'), names = $$('.seven-list button'), tag = $('.seven-now');
  function pick(i) { names.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); }); pics.forEach(function (p, j) { p.classList.toggle('on', j === i); p.toggleAttribute('aria-hidden', j !== i); if (j !== i) p.setAttribute('aria-hidden', 'true'); }); if (tag) tag.innerHTML = '<b>' + $('b', names[i]).textContent + '</b>' + (i + 1) + ' of ' + names.length; }
  names.forEach(function (b, i) {
    b.addEventListener('click', function () { pick(i); });
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(i); });
  });
  /* on phones the photo stays put while the names pass under it, and it shows whichever name is next to it */
  var frame = $('.seven-pic'), small = matchMedia('(max-width:699px)'), now = 0, due = 0;
  if (frame) addEventListener('scroll', function () {
    if (due || !small.matches) return;
    due = requestAnimationFrame(function () {
      due = 0; var line = frame.getBoundingClientRect().bottom + 30; if (line < 0 || line > innerHeight + 200) return;
      for (var i = 0; i < names.length - 1 && names[i].getBoundingClientRect().bottom < line; i++);
      if (i !== now) { now = i; pick(i); }
    });
  }, { passive: true });
  if (names.length && 'IntersectionObserver' in window) { var pre = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { pre.disconnect(); pics.forEach(function (p) { p.loading = 'eager'; }); } }, { rootMargin: '600px' }); pre.observe($('.seven')); }

  /* ages */
  var tabs = $$('[role=tab]');
  function tab(i, focus) { tabs.forEach(function (t, j) { var on = j === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; }); if (focus) tabs[i].focus(); }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { tab(i); });
    t.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); tab((i + k + tabs.length) % tabs.length, true); } });
  });

  /* brochure questions, opening over the page (same behaviour as the live site) */
  var modal = $('#qmodal'), inner = $('.qmodal-body', modal), card = $('.quiz-section'), home = card.parentNode, open = false, y0 = 0, opener = null;
  function lock(on) { $$('body > *').forEach(function (el) { if (el !== modal && el.tagName !== 'SCRIPT') el.inert = on; }); }
  function show(where) {
    if (open) return; open = true; y0 = scrollY; opener = d.activeElement;
    inner.appendChild(card); modal.hidden = false; body.classList.add('qopen'); lock(true); modal.scrollTop = 0;
    $('.qmodal-close', modal).focus({ preventScroll: true, focusVisible: false });
    try { history.pushState({ hwq: 1 }, ''); } catch (e) {}
    if (window.hwTrack) hwTrack('quiz_opened', { where: where }); if (window.hwQuizOpened) hwQuizOpened();
  }
  function hide(fromHistory) {
    if (!open) return; open = false; home.appendChild(card); modal.hidden = true; body.classList.remove('qopen'); lock(false);
    scrollTo({ top: y0, behavior: 'instant' }); if (opener && opener.focus && d.contains(opener)) opener.focus({ preventScroll: true });
    if (!fromHistory) { try { history.back(); } catch (e) {} }
  }
  d.addEventListener('click', function (e) { var a = e.target.closest('a[href="#quiz"]'); if (!a) return; e.preventDefault(); show(a.dataset.cta || 'other'); });
  $('.qmodal-close', modal).addEventListener('click', function () { hide(false); });
  d.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') hide(false); });
  addEventListener('popstate', function () { if (open) hide(true); });
})();
