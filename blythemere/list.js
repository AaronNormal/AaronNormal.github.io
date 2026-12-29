/* The one Blythemere list. Every sign-up form sends here: Christmas page, main site, farm shop, pub.
   ENDPOINT is our own Cloudflare service (blythemere-register). Leave it empty until the service is live:
   the forms then say so, and never show a false thank-you. */
(function(){
  var ENDPOINT = '';
  var KEYS = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
  function store(k, v){ try { if (v === undefined) return sessionStorage.getItem('bm_' + k); sessionStorage.setItem('bm_' + k, v); } catch (e) { return null; } }
  function tags(){ var q = new URLSearchParams(location.search), o = {}; KEYS.forEach(function(k){ var v = q.get(k); if (v) store(k, v); v = v || store(k); if (v) o[k] = v; }); return o; }
  tags(); // remember the ad on the first page they see
  window.bmListReady = !!ENDPOINT;
  /* bmSave({email, source, ...}) gives true only when the service says it has saved the email */
  window.bmSave = function(data){
    if (!ENDPOINT) return Promise.resolve(false);
    var body = Object.assign({ page: location.pathname.split('/').pop() || 'index.html' }, tags(), data);
    var c = new AbortController(), t = setTimeout(function(){ c.abort(); }, 15000);
    return fetch(ENDPOINT + '/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal })
      .then(function(r){ return r.ok ? r.json() : {}; }).then(function(j){ return j.saved === true; }).catch(function(){ return false; })
      .finally(function(){ clearTimeout(t); });
  };
  window.bmRemove = function(email){
    if (!ENDPOINT) return Promise.resolve(false);
    return fetch(ENDPOINT + '/remove', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email }) })
      .then(function(r){ return r.ok ? r.json() : {}; }).then(function(j){ return j.ok === true; }).catch(function(){ return false; });
  };
  var OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  [].forEach.call(document.querySelectorAll('form[data-list]'), function(f){
    var em = f.elements.email, msg = f.querySelector('.msg'), btn = f.querySelector('button'), label = btn.textContent;
    function say(t, bad){ msg.textContent = t; msg.hidden = false; if (bad) { em.setAttribute('aria-invalid', 'true'); em.focus(); } }
    f.addEventListener('submit', function(e){
      e.preventDefault(); if (btn.disabled) return;
      msg.hidden = true; em.removeAttribute('aria-invalid');
      var v = em.value.trim(); if (!OK.test(v)) return say('Enter an email like name@example.com', true);
      btn.disabled = true; btn.textContent = 'Sending…';
      window.bmSave({ email: v, source: f.dataset.source || 'christmas', form: f.dataset.list, website: f.elements.website.value }).then(function(ok){
        btn.disabled = false; btn.textContent = label;
        if (!ok) return say(window.bmListReady ? 'That didn’t go through. Please press the button again.' : 'Sorry, the list isn’t switched on yet. Please try again soon.');
        [].forEach.call(document.querySelectorAll('form[data-list]'), function(x){ var d = document.createElement('div'); d.className = 'f done'; if (f.dataset.done) d.textContent = f.dataset.done; else d.innerHTML = '<b>Thank you.</b>You’re on the list. We’ll write when there’s real news.'; if (x === f) { d.tabIndex = -1; d.setAttribute('role', 'status'); } x.replaceWith(d); if (x === f) d.focus({ preventScroll: true }); });
        var bar = document.querySelector('.bar'); if (bar) bar.remove();
        document.dispatchEvent(new CustomEvent('bm:saved', { detail: { email: v } }));
      });
    });
  });
})();
