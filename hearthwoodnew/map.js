(function () {
  var box = document.querySelector('.vmap');
  if (box) (function () {
    var view = box.querySelector('.vmap-view'), stage = box.querySelector('.vmap-stage'), img = stage.querySelector('img'), card = box.querySelector('.vcard');
    var pins = [].slice.call(stage.querySelectorAll('.vpin')), key = document.querySelector('.vkey'), items = key ? [].slice.call(key.querySelectorAll('li')) : [];
    var IW = 3168, IH = 1768, s = 1, x = 0, y = 0, minS = 1, maxS = 4, cur = -1, pinned = false, hi = 0, touched = false, moved = false, zoomed = false;
    var zin = box.querySelector('[data-z="in"]'), zout = box.querySelector('[data-z="out"]');
    var seen = [], tourGo = box.querySelector('.vtour-go'), tourN = box.querySelector('.vtour-n'), tourDone = box.querySelector('.vtour-done');
    [5, 8].forEach(function (k) { if (pins[k]) pins[k].classList.add('l-left'); });
    tourGo.addEventListener('click', function (e) { e.stopPropagation(); used(); show(0, true, true); hwTrack('map_tour_start', {}); });
    box.querySelector('.vtour').addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    
    var load = function () { if (img.dataset.src) { if (!img.lv) img.src = img.dataset.src; img.removeAttribute('data-src'); } };
    if ('IntersectionObserver' in window) { var lio = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { load(); lio.disconnect(); } }, { rootMargin: '800px 0px' }); lio.observe(box); } else load();
    var phone = function () { return view.clientWidth < 768; };
    function info(i) { var li = items[i]; return li ? { name: li.querySelector('b').textContent, line: li.querySelector('span').textContent } : { name: '', line: '' }; }
    pins.forEach(function (p, i) { var d = info(i); p.setAttribute('aria-label', (i + 1) + ': ' + d.name + '. ' + d.line); });
    function limits() { var w = view.clientWidth, h = view.clientHeight; minS = Math.max(w / IW, h / IH); maxS = Math.min(minS * 3.6, 1.3); }
    function clamp() { var w = view.clientWidth, h = view.clientHeight; s = Math.min(maxS, Math.max(minS, s)); x = Math.min(0, Math.max(w - IW * s, x)); y = Math.min(0, Math.max(h - IH * s, y)); }
    function apply() {
      clamp();
      stage.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
      stage.style.setProperty('--k', (1 / s).toFixed(4));
      zin.disabled = s >= maxS - 1e-3; zout.disabled = s <= minS + 1e-3;
      view.style.touchAction = s > minS * 1.02 ? 'none' : 'pan-y';
      
      if (s > minS * 1.02) zoomed = true;
      box.classList.toggle('zl', s > minS * 1.25);
      var need = s * (devicePixelRatio || 1) * IW, tiers = (img.dataset.hi || '').split(' ');
      if (zoomed) for (var tI = tiers.length - 1; tI >= hi; tI--) if (tiers[tI] && need > (tI ? 3168 : 1600) * 1.05) { var nI = new Image(); hi = nI.lv = tI + 1; nI.onload = function () { if (this.lv > (img.lv || 0)) { img.lv = this.lv; img.src = this.src; } }; nI.src = tiers[tI]; break; }
      if (cur >= 0) place();
    }
    function animate() { stage.classList.add('anim'); clearTimeout(animate.t); animate.t = setTimeout(function () { stage.classList.remove('anim'); }, 480); }
    function home(anim) { limits(); s = minS; x = (view.clientWidth - IW * s) / 2; y = (view.clientHeight - IH * s) / 2; if (phone()) x = view.clientWidth / 2 - IW * s * .48; if (anim) animate(); apply(); }
    function zoomAt(ns, cx, cy) { ns = Math.min(maxS, Math.max(minS, ns)); x = cx - (cx - x) * ns / s; y = cy - (cy - y) * ns / s; s = ns; apply(); }
    function used() { if (!touched) { touched = true; box.classList.add('used'); } }
    function pinXY(i) { var p = pins[i]; return { x: parseFloat(p.style.left) / 100 * IW, y: parseFloat(p.style.top) / 100 * IH }; }
    function place() {
      if (phone()) return;
      
      var q = pinXY(cur), px = x + q.x * s, py = y + q.y * s, w = view.clientWidth, h = view.clientHeight, half = 145 + 12, ch = card.offsetHeight, below = py - ch - 30 < 8;
      if (below) py = Math.min(py, h - ch - 38); else py = Math.min(py, h - 8);
      card.style.left = Math.max(half, Math.min(w - half, px)) + 'px'; card.style.top = py + 'px';
      card.classList.toggle('below', below);
    }
    function show(i, fly, hold) {
      cur = i; pinned = !!hold; var d = info(i);
      card.querySelector('i').textContent = (i + 1) + ' of ' + pins.length;
      card.querySelector('b').textContent = d.name; card.querySelector('span').textContent = d.line;
      card.hidden = false; box.classList.add('carded');
      var nx = (i + 1) % pins.length; card.querySelector('.vnext em').textContent = i === pins.length - 1 ? 'Back to the start' : 'Next: ' + pins[nx].dataset.l;
      if (hold) seen[i] = 1; var cnt = seen.filter(Boolean).length;
      if (cnt) { tourN.hidden = cnt >= pins.length; tourGo.hidden = true; tourN.querySelector('span').textContent = cnt + ' of ' + pins.length + ' explored'; tourN.querySelector('b').style.width = (cnt / pins.length * 100) + '%';
      tourDone.hidden = cnt < pins.length; }
      card.querySelector('.vcard-cta').hidden = cnt < 6 && i !== pins.length - 1;
      if (cnt === 6 || cnt === pins.length) { if (!seen['t' + cnt]) { seen['t' + cnt] = 1; hwTrack('map_explored', { count: String(cnt) }); } }
      pins.forEach(function (p, k) { p.classList.toggle('on', k === i); });
      items.forEach(function (li, k) { li.classList.toggle('on', k === i); }); if (key) key.classList.add('focus');
      if (fly) {
        var q = pinXY(i), ns = Math.min(maxS, Math.max(s, minS * 2)), w = view.clientWidth, h = view.clientHeight;
        s = ns; x = w / 2 - q.x * s; y = (phone() ? h * .36 : Math.min(h - 40, Math.max(h * .5, card.offsetHeight + 46))) - q.y * s; animate();
      }
      apply();
    }
    function hide() { box.classList.remove('carded'); cur = -1; pinned = false; card.hidden = true; pins.forEach(function (p) { p.classList.remove('on'); }); items.forEach(function (li) { li.classList.remove('on'); }); if (key) key.classList.remove('focus'); }
    var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    pins.forEach(function (p, i) {
      p.addEventListener('click', function (e) { e.stopPropagation(); if (moved) return; used(); if (cur === i && pinned) { hide(); return; } show(i, true, true); hwTrack('map_pin_opened', { pin: String(i + 1), place: p.dataset.l }); });
      if (fine) { p.addEventListener('mouseenter', function () { if (!pinned) show(i, false); }); p.addEventListener('mouseleave', function () { if (!pinned) hide(); }); }
    });
    items.forEach(function (li, i) {
      li.addEventListener('click', function () { used(); show(i, true, true); var r = box.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) box.scrollIntoView({ behavior: 'smooth', block: 'center' }); hwTrack('map_pin_opened', { pin: String(i + 1), place: pins[i].dataset.l, where: 'key' }); });
      if (fine) { li.addEventListener('mouseenter', function () { if (!pinned) show(i, false); }); li.addEventListener('mouseleave', function () { if (!pinned) hide(); }); }
    });
    card.querySelector('.vcard-x').addEventListener('click', function (e) { e.stopPropagation(); hide(); });
    card.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); show((cur + +b.dataset.step + pins.length) % pins.length, true, true); }); });
    card.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    box.querySelectorAll('[data-z]').forEach(function (b) { b.addEventListener('click', function () {
      used(); var w = view.clientWidth / 2, h = view.clientHeight / 2; animate();
      if (b.dataset.z === 'home') { hide(); home(true); } else zoomAt(s * (b.dataset.z === 'in' ? 1.6 : 1 / 1.6), w, h);
      hwTrack('map_zoom', { action: b.dataset.z });
    }); });
    
    var pts = {}, n = 0;
    function pt(e) { var r = view.getBoundingClientRect(), z = view.currentCSSZoom || 1; return { x: (e.clientX - r.left) / z, y: (e.clientY - r.top) / z }; }
    view.addEventListener('pointerdown', function (e) { if (e.button) return; if (!n) moved = false; pts[e.pointerId] = pt(e); n = Object.keys(pts).length; stage.classList.remove('anim'); });
    view.addEventListener('pointermove', function (e) {
      var o = pts[e.pointerId]; if (!o) return; var p = pt(e);
      if (n === 1) {
        if (!moved && Math.abs(p.x - o.x) + Math.abs(p.y - o.y) < 6) return;
        if (!moved) { moved = true; used(); box.classList.add('dragging'); try { view.setPointerCapture(e.pointerId); } catch (_) {} }
        x += p.x - o.x; y += p.y - o.y; pts[e.pointerId] = p; apply();
      } else if (n === 2) {
        var id = Object.keys(pts).filter(function (k) { return k != e.pointerId; })[0], q = pts[id];
        var d0 = Math.hypot(o.x - q.x, o.y - q.y) || 1, d1 = Math.hypot(p.x - q.x, p.y - q.y);
        x += (p.x - o.x) / 2; y += (p.y - o.y) / 2; moved = true; used();
        pts[e.pointerId] = p; zoomAt(s * d1 / d0, (p.x + q.x) / 2, (p.y + q.y) / 2);
      }
    });
    function up(e) { delete pts[e.pointerId]; n = Object.keys(pts).length; if (!n) box.classList.remove('dragging'); }
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('click', function () { if (!moved && cur >= 0) hide(); });
    view.addEventListener('dblclick', function (e) { var p = pt(e); used(); animate(); zoomAt(s * 1.8, p.x, p.y); });
    
    view.addEventListener('wheel', function (e) { if (!e.ctrlKey) return; e.preventDefault(); used(); var p = pt(e); zoomAt(s * Math.exp(-e.deltaY * .01), p.x, p.y); }, { passive: false });
    if (fine) { var g0 = 1; view.addEventListener('gesturestart', function (e) { e.preventDefault(); g0 = s; }); view.addEventListener('gesturechange', function (e) { e.preventDefault(); used(); var p = pt(e); zoomAt(g0 * e.scale, p.x, p.y); }); }
    view.addEventListener('keydown', function (e) {
      var k = e.key, st = 80; if (k === '+' || k === '=') zoomAt(s * 1.4, view.clientWidth / 2, view.clientHeight / 2); else if (k === '-') zoomAt(s / 1.4, view.clientWidth / 2, view.clientHeight / 2);
      else if (k === 'ArrowLeft') { x += st; apply(); } else if (k === 'ArrowRight') { x -= st; apply(); } else if (k === 'ArrowUp') { y += st; apply(); } else if (k === 'ArrowDown') { y -= st; apply(); } else return;
      e.preventDefault(); used();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur >= 0) hide(); });
    document.addEventListener('click', function (e) { if (pinned && !box.contains(e.target) && !(key && key.contains(e.target))) hide(); });
    var lastW = 0;
    function resize() { var w = view.clientWidth; if (w === lastW) return; lastW = w; if (!touched) home(false); else { limits(); apply(); } }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(view); else addEventListener('resize', resize);
    resize();
  })();
  
  var nbox = document.querySelector('.vmap'), night = nbox && nbox.querySelector('.vmap-night'), modes = nbox ? nbox.querySelectorAll('.vmap-mode button') : [];
  if (night && modes.length) (function () {
    var day = nbox.querySelector('.vmap-stage img'), tiers = (night.dataset.night || '').split(' '), want = '';
    function sync() {
      if (!nbox.classList.contains('night') && !night.dataset.on) return;
      night.dataset.on = '1';
      var t = tiers[Math.min(tiers.length - 1, day.lv || 0)];
      if (!t || t === want) return; want = t;
      var i = new Image(); i.onload = function () { if (want === t) night.src = t; }; i.src = t;
    }
    day.addEventListener('load', sync);
    modes.forEach(function (b) { b.addEventListener('click', function () {
      var on = b.dataset.mode === 'night';
      nbox.classList.toggle('night', on);
      modes.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      if (on) sync();
    }); });
  })();
  var grid = document.querySelector('.day .day-grid'), dots = document.querySelector('.day-dots');
  if (grid && dots) {
    var cards = grid.querySelectorAll('.day-card'), btns = dots.querySelectorAll('button');
    function current() { var best = 0, d = 1e9; cards.forEach(function (c, i) { var x = Math.abs(c.offsetLeft - grid.offsetLeft - grid.scrollLeft - 20); if (x < d) { d = x; best = i; } }); return best; }
    function paint() { var k = current(); btns.forEach(function (b, i) { b.classList.toggle('on', i === k); b.setAttribute('aria-current', i === k ? 'true' : 'false'); }); }
    var t = null; grid.addEventListener('scroll', function () { if (!t) t = setTimeout(function () { t = null; paint(); }, 60); }, { passive: true });
    btns.forEach(function (b, i) { b.addEventListener('click', function () { grid.scrollTo({ left: cards[i].offsetLeft - grid.offsetLeft - 20, behavior: 'smooth' }); }); });
    paint();
  }
})();