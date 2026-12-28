/* hero slideshow: extra photos load after the page, rotate every 7s, stop off screen, in a hidden tab, under reduced motion, or when paused */
(function(){var hero=document.querySelector('.hero7');if(!hero)return;var first=hero.querySelector('.h7-img'),btn=hero.querySelector('.h7-pause');
var files=[['photo_family_nb3','A family walking by the lake, stone homes behind','84% 50%','76% 50%','img/photo_family_nb3-900.webp 900w, img/photo_family_nb3-1300.webp 1300w, img/photo_family_nb3-1700.webp 1700w, img/photo_family_nb3-2200.webp 2200w','img/photo_family_nb3-1300.webp','56%','img/hero_lake_wide_nb5-1600.webp 1600w, img/hero_lake_wide_nb5-2400.webp 2400w','img/hero_lake_wide_nb5-1600.webp','60% 50%'],['hero_pool_nb3','A girl splashing out of the flume as her mum cheers','62% 50%','50% 80%',null,null,'56%','img/hero_pool_wide_nb5-1600.webp 1600w, img/hero_pool_wide_nb5-2400.webp 2400w','img/hero_pool_wide_nb5-1600.webp','50% 50%'],['hero_homes_nb3','Homes along a village lane at sunset','30% 50%','38% 50%',null,null,null,'img/hero_homes_wide_nb5-1600.webp 1600w, img/hero_homes_wide_nb5-2400.webp 2400w','img/hero_homes_wide_nb5-1600.webp','50% 50%'],['hero_pub_nb3','Friends at a table in the pub garden','82% 50%','62% 50%','img/hero_pub_nb5-900.webp 900w, img/hero_pub_nb5-1440.webp 1440w','img/hero_pub_nb5-1440.webp',null,'img/hero_pub_wide_nb5-1600.webp 1600w, img/hero_pub_wide_nb5-2400.webp 2400w','img/hero_pub_wide_nb5-1600.webp','50% 50%'],['hero_bike_nb3','Children cycling and scooting down a village lane at dusk, lit homes behind','66% 50%','56% 40%',null,null,null,'img/hero_bike_wide_nb5-1600.webp 1600w, img/hero_bike_wide_nb5-2400.webp 2400w','img/hero_bike_wide_nb5-1600.webp','50% 50%']];
var mq=matchMedia('(max-width:760px)'),lq=matchMedia('(min-width:1200px)'),rm=matchMedia('(prefers-reduced-motion: reduce)');
var pics=[first],cur=0,timer,tidy,seen=true,paused=rm.matches;first.classList.add('extra','on');
function pos(im,f){var ph=mq.matches&&f[6];im.style.objectPosition=mq.matches?f[3]:(lq.matches&&f[9])||f[2];im.style.height=ph||'';im.classList.toggle('h7-short',!!ph)}
/* each photo downloads only when it is next in line, phones get the smaller files (audit, 17 Dec) */
/* 18 Dec (Aaron): a photo can have its own wide version for laptops (f[7], f[8]), so the people sit right of the headline */
function load(im){if(!im||!im._f||im._l)return;var f=im._f;im._l=1;if(f[7]&&!mq.matches){im.sizes='100vw';var w=f[7],u=f[8];/* laptops get the natural set (nb8); tablets keep theirs (nb5) */if(lq.matches){u=u.replace('_nb5-','_nb9-');w=w.replace(/_nb5-/g,'_nb9-')+', '+u.replace('-1600.','-2720.')+' 2720w'}im.srcset=w;im.src=u;return}im.sizes=f[4]?'(max-width:760px) 140vw, 100vw':'(max-width:760px) 75vw, 100vw';im.srcset=f[4]||('img/'+f[0]+'-900.webp 900w, img/'+f[0]+'-1440.webp 1440w');im.src=f[5]||('img/'+f[0]+'-1440.webp')}
/* the first photo sits in a <picture> so laptops get its wide version; move the pair together */
function bx(im){var p=im.parentNode;return p&&p.tagName==='PICTURE'?p:im}
function build(){files.forEach(function(f){var im=new Image();im.className='h7-img extra';im.alt='';im.setAttribute('aria-hidden','true');im.decoding='async';im._f=f;pos(im,f);hero.insertBefore(im,(pics.length>1?pics[pics.length-1]:bx(first)).nextSibling);pics.push(im)});
 mq.addEventListener&&mq.addEventListener('change',function(){pics.forEach(function(im){if(im._f){pos(im,im._f);if(im._f[7]&&im._l){im._l=0;load(im)}}})});lq.addEventListener&&lq.addEventListener('change',function(){pics.forEach(function(im){if(im._f){pos(im,im._f);if(im._f[7]&&im._l){im._l=0;load(im)}}})});btn.hidden=false;if(!paused)load(pics[1]);sched()}
function show(i){var im=pics[i];load(im);function go(){var imgs=hero.querySelectorAll('.h7-img'),top=imgs[imgs.length-1];
  /* the next photo moves to the top of the stack and fades in over the one showing, which stays solid underneath, so there is never a gap or a dip to dark */
  if(top!==im){im.classList.remove('on');bx(top).after(bx(im));void im.offsetWidth}
  hero.setAttribute('data-s',im._f?im._f[0]:'school');im.classList.add('on');clearTimeout(tidy);tidy=setTimeout(function(){pics.forEach(function(p){if(p!==im)p.classList.remove('on')})},im.classList.contains('h7-short')?0:480);cur=i;load(pics[(i+1)%pics.length]);sched()}
 if(im.complete&&im.naturalWidth)go();else{im.addEventListener('load',go,{once:true});im.addEventListener('error',function(){cur=i;sched()},{once:true})}}
function sched(){clearTimeout(timer);btn.classList.toggle('paused',paused);btn.setAttribute('aria-label',paused?'Play photos':'Pause photos');
 if(paused||!seen||document.hidden||pics.length<2)return;timer=setTimeout(function(){show((cur+1)%pics.length)},6000)}
btn.addEventListener('click',function(){paused=!paused;sched()});
rm.addEventListener&&rm.addEventListener('change',function(){if(rm.matches){paused=true;sched()}});
document.addEventListener('visibilitychange',sched);
if('IntersectionObserver'in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;sched()}).observe(hero);
function start(){setTimeout(build,600)}
if(document.readyState==='complete')start();else addEventListener('load',start,{once:true});
})();
/* hero exit: scroll progress 0..1 while the hero leaves, as --hp */
(function(){var h=document.querySelector('.hero7');if(!h||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var t=0;
function run(){t=0;var p=Math.max(0,Math.min(1,scrollY/h.offsetHeight));h.style.setProperty('--hp',p.toFixed(4));h.classList.toggle('covered',p>.85);h.classList.toggle('gone',p>=1)}
addEventListener('scroll',function(){if(!t){t=1;requestAnimationFrame(run)}},{passive:true});addEventListener('resize',run);run()})();
