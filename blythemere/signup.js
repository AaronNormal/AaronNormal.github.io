/* Blythemere sign-ups. Everything goes to the one Blythemere list, through list.js (load that first).
   The earlier Klaviyo version is in git at ac0f7b62, for when Klaviyo takes over. */
window.bmSignupReady = !!window.bmListReady;
window.bmEmailOk = function(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
/* gives true only when the list has really saved the email */
window.bmSignup = function(data){
  if (!window.bmSave) return Promise.resolve(false);
  return window.bmSave(Object.assign({}, data, { source: data.form === 'letter' ? 'letter' : 'site', name: (data.name || '').trim().split(/\s+/)[0] }));
};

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
      if(hp&&hp.value){msg.hidden=false;msg.classList.add('bad');msg.textContent='That didn’t go through. Check your connection and try again.';return}
      btn.disabled=true;var label=btn.textContent;btn.textContent='Sending…';
      (typeof window.bmSignup==='function'?window.bmSignup({form:'letter',email:em.value.trim()}):Promise.resolve(false)).then(function(ok){
        btn.disabled=false;btn.textContent=label;
        if(ok){f.hidden=true;var fine=box.querySelector('.f21-fine');if(fine)fine.hidden=true;msg.innerHTML='<span class="f21-ok">Thank you. You’re on the list. We’ll write when there’s real news.</span>';msg.hidden=false;msg.focus&&msg.focus()}
        else{msg.hidden=false;msg.classList.add('bad');msg.textContent=window.bmSignupReady===false?'Sorry, the letter isn’t switched on yet. Please try again soon.':'That didn’t go through. Check your connection and try again.'}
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
