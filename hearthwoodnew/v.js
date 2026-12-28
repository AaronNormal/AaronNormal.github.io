/* menu, pinned button, seven designs, ages, brochure questions */
(function(){
  var d=document,b=d.body,$=function(s,c){return(c||d).querySelector(s)},$$=function(s,c){return[].slice.call((c||d).querySelectorAll(s))};
  function lock(on,keep){$$('body > *').forEach(function(e){if(e!==keep&&e.tagName!=='SCRIPT')e.inert=on})}
  var menu=$('.menu'),burgers=$$('.burger'),burger=burgers[0];
  function setMenu(on){menu.hidden=!on;burgers.forEach(function(x){x.setAttribute('aria-expanded',on)});lock(on,menu);b.style.overflow=on?'hidden':'';(on?$('button',menu):burger).focus({preventScroll:true,focusVisible:false})}
  burgers.forEach(function(x){x.addEventListener('click',function(){burger=x;setMenu(true)})});
  menu.addEventListener('click',function(e){if(e.target.closest('a,button'))setMenu(false)});
  matchMedia('(min-width:1101px)').addEventListener('change',function(m){if(m.matches&&!menu.hidden)setMenu(false)});
  /* phone button: away while another brochure button is on screen */
  var pin=$('.pin'),seen=new Set(),io=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?seen.add(e.target):seen.delete(e.target)});pin.classList.toggle('on',!seen.size)});
  $$('main .btn,.tabs,.vmap,.walk').forEach(function(e){io.observe(e)});
  /* laptop bar: arrives once the opening picture has gone, away over the evening and the map tour */
  var bar=$('.bar');var past=false,end=false,small=matchMedia('(max-width:760px)'),up=false,last=0,setBar=function(){bar.classList.toggle('on',past&&!end&&(!small.matches||up))};
  /* phones: the logo and menu come back as soon as you scroll up */
  addEventListener('scroll',function(){var y=scrollY;if(Math.abs(y-last)<8)return;var u=y<last;last=y;if(u!==up){up=u;setBar()}},{passive:true});new IntersectionObserver(function(es){past=!es[0].isIntersecting&&es[0].boundingClientRect.top<0;setBar()},{rootMargin:'-90px 0px 0px'}).observe($('.open'));
  /* the closing picture has its own button, and the bar would sit on its headline */
  new IntersectionObserver(function(es){end=es[0].isIntersecting;setBar()},{rootMargin:'-90px 0px -80% 0px'}).observe($('.eve'));
  /* story cards: plays while you hover, one gentle round by itself, stops for good once someone takes over */
  (function(){
    var cards=$$('.idea-3 .card');if(!cards.length)return;
    var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,vis=new Map(),taken=false,turn=0,left=0,hov=0;
    var S=cards.map(function(c){
      var t=$('.gal-t',c),n=t.children.length,ps=$$('.says p',c),at=0;
      var o={g:$('.gal',c),next:function(){var i=(Math.round(t.scrollLeft/t.clientWidth)+1)%n;t.scrollTo({left:i*t.clientWidth,behavior:calm?'auto':'smooth'})}};
      t.addEventListener('scroll',function(){
        var i=Math.max(0,Math.min(n-1,Math.round(t.scrollLeft/t.clientWidth)));if(i===at)return;
        ps[at].classList.toggle('on',false);ps[i].classList.toggle('on',true);at=i;$('.gal-c',c).textContent=(i+1)+'/'+n;
      },{passive:true});
      function tap(){taken=true;clearInterval(hov);$('.says',c).setAttribute('aria-live','polite');o.next()}
      $('.gal-n',c).addEventListener('click',tap);t.addEventListener('click',tap);
      t.addEventListener('touchstart',function(){taken=true},{passive:true});
      c.addEventListener('focusin',function(){taken=true});
      c.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse'||calm)return;taken=true;clearInterval(hov);hov=setInterval(o.next,1900)});
      c.addEventListener('pointerleave',function(){clearInterval(hov)});
      left+=n;return o;
    });
    if(calm)return;
    var v=new IntersectionObserver(function(es){es.forEach(function(e){vis.set(e.target,e.intersectionRatio>.75)})},{threshold:[0,.75,.8]});
    S.forEach(function(o){v.observe(o.g)});
    var tick=setInterval(function(){
      if(taken||left<=0){clearInterval(tick);return}
      if(d.hidden)return;
      for(var k=0;k<S.length;k++){var o=S[(turn+k)%S.length];if(vis.get(o.g)){turn=(turn+k+1)%S.length;left--;o.next();return}}
    },2600);
  })();
  /* photos start loading well before they are reached, so quick scrolling never shows a gap */
  addEventListener('load',function(){var near=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){near.unobserve(e.target);e.target.loading='eager'}})},{rootMargin:innerWidth<761?'900px 0px':'2600px 0px'});$$('main > section:not(.open) img[loading=lazy]').forEach(function(i){if(!i.closest('.age[hidden],.seven-pic'))near.observe(i)})});
  /* two moments that follow the scroll: evening falls over the village, and the drawing becomes the house */
  var eve=$('.eve'),plan=$('.plan-in'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,held=false,due=0;
  function cut(v){plan.style.setProperty('--p',v+'%');$('input',plan).value=v}
  function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  function paint(){due=0;var h=innerHeight,r=eve.getBoundingClientRect();if(r.top<h&&r.bottom>0)eve.style.setProperty('--e',ease(-r.top/(r.height-h)*1.25-.05).toFixed(3));
    if(plan&&!held){r=plan.getBoundingClientRect();if(r.top<h&&r.bottom>0)cut(Math.round((92-84*ease((h*.62-r.top)/(h*.55)))*10)/10)}}
  if(plan)$('input',plan).addEventListener('input',function(){held=true;plan.style.setProperty('--p',this.value+'%')});
  if(!still){d.documentElement.classList.add('js');addEventListener('scroll',function(){if(!due)due=requestAnimationFrame(paint)},{passive:true});addEventListener('resize',paint);paint()}
  /* seven designs */
  /* the row of village pictures: two arrows on a laptop, a swipe on a phone */
  var row=$('.band'),bp=$('.bn.prev'),bn=$('.bn.next');
  if(row&&bn){var ends=function(){bp.disabled=row.scrollLeft<20;bn.disabled=row.scrollLeft>row.scrollWidth-row.clientWidth-20},go=function(k){row.scrollBy({left:k*(row.firstElementChild.firstElementChild.offsetWidth+14)*2,behavior:still?'auto':'smooth'})};
    bn.addEventListener('click',function(){go(1)});bp.addEventListener('click',function(){go(-1)});row.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);ends()}
  var pics=$$('.seven-pic img'),names=$$('.seven-list button');
  names.forEach(function(n,i){function go(){names.forEach(function(x,j){x.setAttribute('aria-pressed',j===i)});pics.forEach(function(p,j){p.classList.toggle('on',j===i);p.setAttribute('aria-hidden',j!==i)})}
    n.addEventListener('click',go)});
  if(names.length){var pre=new IntersectionObserver(function(es){if(es[0].isIntersecting){pre.disconnect();pics.forEach(function(p){p.loading='eager'})}},{rootMargin:'500px'});pre.observe($('.seven'))}
  /* ages: the choice is kept in the address, so a link opens on the right one */
  var tabs=$$('[role=tab]');
  function tab(i,focus,keep){tabs.forEach(function(t,j){var on=j===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;$('#'+t.getAttribute('aria-controls')).hidden=!on});if(focus)tabs[i].focus();if(keep)try{history.replaceState(history.state,'','#'+tabs[i].dataset.age)}catch(e){}}
  tabs.forEach(function(t,i){t.addEventListener('click',function(){tab(i,false,true)});t.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();tab((i+k+tabs.length)%tabs.length,true,true)}});if(location.hash==='#'+t.dataset.age){tab(i);$('#life').scrollIntoView()}});
  /* a school day: the map follows a child from the front door to school, the pool, the lake and home again */
  var walk=$('.walk');
  if(walk&&!still){(function(){
    var stage=$('.walk-map',walk),box=$('.walk-in',walk),me=$('.walk-me',walk),night=$('.walk-night',walk),li=$$('li',walk),ways=$$('.way',walk),drawn=[],legs=[[.13,.33],[.39,.58],[.64,.76],[.81,.94]],wait=0,shown=-1,mist=d.createElement('i');mist.className='walk-mist';mist.setAttribute('aria-hidden','true');box.insertBefore(mist,me);
    var len=ways.map(function(p){return p.getTotalLength()});
    /* one dash per dot walked so far, then nothing: only repaints when a new dot appears */
    function dots(i,n){if(drawn[i]===n)return;drawn[i]=n;ways[i].style.opacity=n?1:0;ways[i].style.strokeDasharray=n?new Array(n).join('1 17 ')+'1 9999':''}
    walk.classList.add('go');
    function go(){wait=0;var vw=box.clientWidth,vh=box.clientHeight,r=walk.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
      var p=Math.max(0,Math.min(1,-r.top/(r.height-vh))),pt=ways[0].getPointAtLength(0),at=0;
      legs.forEach(function(g,i){var q=ease((p-g[0])/(g[1]-g[0]));dots(i,Math.floor(len[i]*q/18));if(p>=g[0])pt=ways[i].getPointAtLength(len[i]*q);if(q>(i<3?.72:.3))at=i+1});
      var cover=Math.max(vw/2576,vh/1438),near=Math.max(cover*1.05,vw/(vw<761?470:1180)),z=ease(p/.12),s=cover*Math.pow(near/cover,z),x0=vw<761?700:1288,cx=x0+(pt.x-x0)*z,cy=719+(pt.y-719)*z;
      var x=Math.min(0,Math.max(vw-2576*s,vw/2-cx*s)),y=Math.min(0,Math.max(vh-1438*s,vh*.44-cy*s));
      stage.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) scale('+s.toFixed(4)+')';
      me.style.transform='translate3d('+(x+pt.x*s).toFixed(1)+'px,'+(y+pt.y*s).toFixed(1)+'px,0)';me.style.opacity=ease((p-.05)/.06);
      night.style.opacity=ease((p-.72)/.2);
      mist.style.transform='translate3d('+(x+pt.x*s).toFixed(1)+'px,'+(y+pt.y*s).toFixed(1)+'px,0)';mist.style.opacity=z*(1-ease((p-.72)/.14));
      if(at!==shown){shown=at;li.forEach(function(l,i){l.classList.toggle('on',i===at)})}}
    function ask(){if(!wait)wait=requestAnimationFrame(go)}
    addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);go();
  })()}
  /* brochure questions open over the page, as on the live site */
  var modal=$('#qmodal'),inner=$('.qmodal-body'),card=$('.quiz-section'),home=card.parentNode,open=false,y0=0,from=null;
  function show(where){if(open)return;open=true;y0=scrollY;from=d.activeElement;inner.appendChild(card);modal.hidden=false;b.classList.add('qopen');lock(true,modal);modal.scrollTop=0;$('.qmodal-close').focus({preventScroll:true,focusVisible:false});try{history.pushState({hwq:1},'')}catch(e){}if(window.hwTrack)hwTrack('quiz_opened',{where:where});if(window.hwQuizOpened)hwQuizOpened()}
  function hide(back){if(!open)return;open=false;home.appendChild(card);modal.hidden=true;b.classList.remove('qopen');lock(false);scrollTo({top:y0,behavior:'instant'});if(from&&d.contains(from))from.focus({preventScroll:true});if(!back)try{history.back()}catch(e){}}
  d.addEventListener('click',function(e){var a=e.target.closest('a[href="#quiz"]');if(!a)return;e.preventDefault();show(a.dataset.cta||'other')});
  $('.qmodal-close').addEventListener('click',function(){hide(false)});
  d.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(open)hide(false);else if(!menu.hidden)setMenu(false)});
  addEventListener('popstate',function(){if(open)hide(true)});
})();
