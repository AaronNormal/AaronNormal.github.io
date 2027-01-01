/* The question under the opening: each answer moves the village map to that place. Every [data-map] link goes to the full map. */
(function(){var d=document,s=d.querySelector('.fx');
d.addEventListener('click',function(e){var a=e.target.closest('a[data-map]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
var h=d.documentElement,go=function(){h.style.scrollBehavior='auto';if(location.hash==='#village')d.getElementById('village').scrollIntoView();else location.hash='village';requestAnimationFrame(function(){h.style.scrollBehavior=''})};
if(d.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)d.startViewTransition(go);else go();
if(window.hwTrack)hwTrack('map_link',{where:a.dataset.map})});
if(!s)return;
var m=s.querySelector('.fx-m'),st=s.querySelector('.fx-s'),b=[].slice.call(s.querySelectorAll('.fx-a button')),p=[].slice.call(st.querySelectorAll('b')),at=0,used=false;
function aim(x,y){var w=m.clientWidth,h=m.clientHeight,W=Math.max(w*(w<700?2.3:1.7),h*16/9*1.15),H=W*9/16;st.style.setProperty('--w',W+'px');
var X=Math.min(0,Math.max(w-W,w/2-W*x)),Y=Math.min(0,Math.max(h-H,h*.48-H*y));st.style.transform='translate('+X+'px,'+Y+'px)';m.style.setProperty('--x',X+W*x+'px');m.style.setProperty('--y',Y+H*y+'px')}
function show(i){at=i;b.forEach(function(x,k){x.setAttribute('aria-pressed',k===i)});p.forEach(function(x,k){x.classList.toggle('on',k===i)});aim(parseFloat(p[i].style.left)/100,parseFloat(p[i].style.top)/100)}
b.forEach(function(x,i){x.addEventListener('click',function(){used=true;s.classList.add('go');show(i);if(window.hwTrack)hwTrack('first_choice',{place:x.firstChild.textContent})})});
show(0);addEventListener('resize',function(){s.classList.remove('go');show(at)});
/* arrives over the homes, then travels to the lake once it is on screen */
if(window.IntersectionObserver&&!matchMedia('(prefers-reduced-motion:reduce)').matches){aim(.17,.5);var o=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;o.disconnect();var i=st.querySelector('img');(i.decode?i.decode().catch(function(){}):Promise.resolve()).then(function(){setTimeout(function(){if(!used){s.classList.add('go');show(0)}},500)})},{threshold:.45});o.observe(m)}
})();
