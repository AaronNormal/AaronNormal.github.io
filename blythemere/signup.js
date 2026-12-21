/* Blythemere sign-ups: sends every register form to the form inbox.
   Set FORM_URL to the Formspree endpoint (https://formspree.io/f/xxxxxxx). */
(function(){
  var FORM_URL = 'https://formspree.io/f/REPLACE_ME';
  var ready = FORM_URL.indexOf('REPLACE_ME') === -1;

  function source(){
    var q = new URLSearchParams(location.search), o = {}, ss = null;
    try { ss = window.sessionStorage; ss.getItem('bm_t'); } catch (e) { ss = null; }
    ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'].forEach(function(k){
      var v = q.get(k) || (ss ? ss.getItem('bm_'+k) : null);
      if (q.get(k) && ss) { try { ss.setItem('bm_'+k, q.get(k)); } catch (e) {} }
      if (v) o[k] = v;
    });
    o.page = location.pathname.split('/').pop() || 'index.html';
    o.referrer = document.referrer || '';
    return o;
  }
  source(); // remember ad tags on first page view

  /* send(data) returns a promise that resolves true when the inbox has it */
  window.bmSignup = function(data){
    var body = Object.assign({}, data, source(), {sent_at: new Date().toISOString()});
    if (!ready) { console.warn('Blythemere: FORM_URL not set, sign-up not sent', body); return Promise.resolve(false); }
    return fetch(FORM_URL, {
      method: 'POST',
      headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    }).then(function(r){ return r.ok; }).catch(function(){ return false; });
  };
  window.bmSignupReady = ready;
  window.bmEmailOk = function(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
})();

/* card:8 start  The Blythemere letter: any <form data-letter> on the page sends {form:'letter', email}.
   Success shows only when bmSignup resolves true. */
(function(){
  function bind(f){
    var box=f.closest('.f21-letter'), msg=box.querySelector('.f21-msg'), btn=f.querySelector('button');
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var em=f.elements.email, hp=f.elements._gotcha;
      msg.hidden=true; msg.className='f21-msg'; em.removeAttribute('aria-invalid');
      if(!msg.id){msg.id='f21m'+Math.random().toString(36).slice(2,7);em.setAttribute('aria-describedby',msg.id)}
      if(!em.value.trim()||!em.checkValidity()||!window.bmEmailOk(em.value.trim())){msg.hidden=false;msg.classList.add('bad');msg.textContent='Enter an email like name@example.com';em.setAttribute('aria-invalid','true');em.focus();return}
      if(hp&&hp.value){f.hidden=true;msg.textContent='Thank you. You’re on the list. We’ll write when there’s real news.';msg.hidden=false;return}
      btn.disabled=true;var label=btn.textContent;btn.textContent='Sending…';
      (typeof window.bmSignup==='function'?window.bmSignup({form:'letter',email:em.value.trim()}):Promise.resolve(false)).then(function(ok){
        btn.disabled=false;btn.textContent=label;
        if(ok){f.hidden=true;var fine=box.querySelector('.f21-fine');if(fine)fine.hidden=true;msg.innerHTML='<span class="f21-ok">Thank you. You’re on the list. We’ll write when there’s real news.</span>';msg.hidden=false;msg.focus&&msg.focus()}
        else{msg.hidden=false;msg.classList.add('bad');msg.textContent='That didn’t go through. Check your connection and try again.'}
      });
    });
  }
  function init(){[].forEach.call(document.querySelectorAll('form[data-letter]'),bind)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* card:8 end */

/* card:10 start  Meta Pixel, NOT active. To switch on: replace PIXEL_ID, remove the comment markers,
   and only after the cookie banner allows marketing cookies. Fire fbq('track','Lead') where bmSignup resolves true.
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','PIXEL_ID');
fbq('track','PageView');
card:10 end */
