/* Every [data-map] link goes to the full map. */
(function(){var d=document;
d.addEventListener('click',function(e){var a=e.target.closest('a[data-map]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
var h=d.documentElement,go=function(){h.style.scrollBehavior='auto';if(location.hash==='#village')d.getElementById('village').scrollIntoView();else location.hash='village';requestAnimationFrame(function(){h.style.scrollBehavior=''})};
if(d.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)d.startViewTransition(go);else go();
if(window.hwTrack)hwTrack('map_link',{where:a.dataset.map})});
})();
/* their way home: scrolling down moves the strip sideways; a sideways swipe works too. With reduced motion, or no script, it is a plain row you swipe. */
(function(){var d=document,s=d.querySelector('.fx');if(!s||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var q=function(a){return s.querySelector(a)},box=q('.fx-in'),h=q('h2'),tr=q('.fx-track'),end=q('.fx-end'),go=q('.fx-go'),figs=[].slice.call(s.querySelectorAll('figure')),K=.62,A=.08,B=.1,dist=0,span=0,x=0,to=0,run=0,w=0,was=null,small=matchMedia('(max-width:760px), (orientation:portrait)'),pos=[];
s.classList.add('go');
function size(){var m=small.matches;if(m&&was===m&&w===innerWidth)return;was=m;w=innerWidth;K=m?1:.62;B=m?.5:.1;
 var o=m?0:h.offsetWidth;dist=Math.max(0,m?tr.offsetWidth-w:o+tr.offsetWidth+end.offsetWidth-w);span=dist*K;s.style.height='calc(100svh + '+Math.round(span+innerHeight*(A+B))+'px)';
 [h,end].forEach(function(e){e.style.transform=''});go.style.top=m?(figs[0].firstElementChild.getBoundingClientRect().bottom-box.getBoundingClientRect().top+14)+'px':'';
 var big=q('.fx-big');big.style.top=m?(h.offsetTop+h.offsetHeight-big.offsetHeight)+'px':'';
 pos=figs.map(function(f){return[o+f.offsetLeft-figs[0].offsetLeft+(m?parseFloat(getComputedStyle(tr).paddingLeft):0),f.offsetWidth]});aim();x=to;draw()}
function aim(){var y=-s.getBoundingClientRect().top-innerHeight*A;to=Math.max(0,Math.min(1,span?y/span:0))*dist;s.classList.toggle('end',small.matches&&y-span>innerHeight*.16)}
function draw(){var t='translate3d('+(-x)+'px,0,0)';tr.style.transform=t;if(!small.matches)h.style.transform=end.style.transform=t;
 figs.forEach(function(f,i){var l=pos[i][0]-x,c=(l+pos[i][1]/2)/w;f.classList.toggle('on',l<w*.72);f.querySelector('img').style.transform='translate3d('+(-Math.max(0,Math.min(1,(1.15-c)/1.3))*10.7).toFixed(2)+'%,0,0)'})}
function step(){x+=(to-x)*.16;if(Math.abs(to-x)<.3)x=to;draw();run=x===to?0:requestAnimationFrame(step)}
addEventListener('scroll',function(){aim();if(!run&&x!==to)run=requestAnimationFrame(step)},{passive:true});
addEventListener('resize',size);addEventListener('load',function(){w=0;size()});if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){w=0;size()});size();
var sx=0,sy=0,side=0;box.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY;side=0},{passive:true});
box.addEventListener('touchmove',function(e){var p=e.touches[0],dx=p.clientX-sx;if(!side)side=Math.abs(dx)>Math.abs(p.clientY-sy)?1:-1;if(side>0){scrollBy({top:-dx*K,behavior:'instant'});sx=p.clientX}},{passive:true});
/* keyboard: tabbing to the link brings you to the end of the walk */
s.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible')){box.scrollLeft=0;scrollTo({top:s.getBoundingClientRect().top+scrollY+s.offsetHeight-innerHeight-2,behavior:'instant'})}});
})();
