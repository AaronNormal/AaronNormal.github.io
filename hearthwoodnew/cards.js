/* the two arrows beside a row of cards. Without script it is still a row you can swipe */
(function(){[].forEach.call(document.querySelectorAll('.cards'),function(c){var r=c.querySelector('.cards-r'),n=c.querySelector('.cards-n'),b=n.querySelectorAll('button'),f=r.children,calm=matchMedia('(prefers-reduced-motion:reduce)');
function step(){return f[1].offsetLeft-f[0].offsetLeft}
function set(){var end=r.scrollWidth-r.clientWidth;n.hidden=end<4;b[0].disabled=r.scrollLeft<4;b[1].disabled=r.scrollLeft>end-4}
function go(d){var s=step(),at=Math.round(r.scrollLeft/s),by=Math.max(1,Math.floor(r.clientWidth/s/2));r.scrollTo({left:(at+d*by)*s,behavior:calm.matches?'auto':'smooth'})}
b[0].addEventListener('click',function(){go(-1)});b[1].addEventListener('click',function(){go(1)});
r.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();go(d)}});
r.addEventListener('scroll',set,{passive:true});addEventListener('resize',set);set();
/* every picture is ready before the row is reached, so a quick swipe never shows a blank card */
new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();[].forEach.call(r.querySelectorAll('img'),function(i){i.loading='eager'})}},{rootMargin:'1200px 0px'}).observe(c)})})();
