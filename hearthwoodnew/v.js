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
  $$('.open .btn[href="#quiz"],.eve .btn[href="#quiz"],footer.hwx').forEach(function(e){io.observe(e)});
  /* laptop bar: arrives once the opening picture has gone, away over the evening and the map tour */
  var bar=$('.bar');var past=false,end=false,small=matchMedia('(max-width:760px)'),up=false,last=0,kdoor=$('.knock'),atDoor=function(){if(!kdoor||!small.matches)return false;var r=kdoor.getBoundingClientRect();return r.top<=64&&r.bottom>innerHeight*.6},setBar=function(){bar.classList.toggle('on',past&&!end&&(!small.matches||up&&!atDoor()))};
  /* phones: the logo and menu come back as soon as you scroll up */
  addEventListener('scroll',function(){var y=scrollY;var u=y<last;if(u!==up&&Math.abs(y-last)<40)return;last=y;if(u!==up||small.matches){up=u;setBar()}},{passive:true});new IntersectionObserver(function(es){past=!es[0].isIntersecting&&es[0].boundingClientRect.top<0;setBar()},{rootMargin:'-90px 0px 0px'}).observe($('.open'));
  /* the closing picture has its own button, and the bar would sit on its headline */
  new IntersectionObserver(function(es){end=es[0].isIntersecting;setBar()},{rootMargin:'-90px 0px -80% 0px'}).observe($('.eve'));
  /* the knock: scroll or knock, the door swings, you go through it, then five places fill the screen */
  (function(){
    var k=$('.knock');if(!k)return;
    var box=$('.knock-in',k),sc=$('.scenes',k),house=$('.house',k),leaf=$('.leaf',k),swing=$('.leaf div',k),shade=$('.leaf i',k),told=$('.told',k),row=$('.picks',k),pics=$$('.scenes picture',k),says=$$('.told-t>div',k),th=$$('.picks button',k);
    var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,at=0,taken=false,p=calm?1:0,g={},wait=0,run=0,phone=false;
    function show(i){
      if(i===at)return;k.classList.add('ran');k.classList.toggle('back',i===(at+pics.length-1)%pics.length||i<at&&!(at===pics.length-1&&i===0));row.scrollTo({left:th[i].offsetLeft-(row.clientWidth-th[i].offsetWidth)/2,behavior:calm?'auto':'smooth'});
      pics.forEach(function(e,n){e.classList.toggle('was',n===at);e.classList.toggle('on',n===i)});
      says.forEach(function(e,n){e.classList.toggle('on',n===i)});th.forEach(function(e,n){e.setAttribute('aria-pressed',n===i)});at=i;
    }
    /* only the first scene comes with the page; the rest arrive just ahead of time */
    var warmed={};
    function warm(i){i=(i+pics.length)%pics.length;if(warmed[i])return warmed[i];pics[i].classList.add('ready');var m=$('img',pics[i]);m.loading='eager';return warmed[i]=(m.decode?m.decode().catch(function(){}):Promise.resolve())}
    var want=0;function bring(i){want=i;var go=function(){if(want===i){show(i);warm(i+1);warm(i+2)}};Promise.race([warm(i),new Promise(function(r){setTimeout(r,2500)})]).then(go)}
    new IntersectionObserver(function(es,o){if(!es[0].isIntersecting)return;o.disconnect();warm(1);warm(2)},{rootMargin:'0px 0px -40% 0px'}).observe(k);
    function pick(i){taken=true;play();k.classList.add('picked');$('.told-t',k).setAttribute('aria-live','polite');th.forEach(function(e,n){e.setAttribute('aria-pressed',n===i)});bring(i)}
    told.addEventListener('click',function(){taken=true;play()});
    th.forEach(function(e,i){e.addEventListener('click',function(){pick(i)})});
    /* swipe the picture on a phone */
    var sx=0,sy=0;sc.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
    sc.addEventListener('touchend',function(e){var x=e.changedTouches[0].clientX-sx,y=e.changedTouches[0].clientY-sy;if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.4)pick((at+(x<0?1:pics.length-1))%pics.length)},{passive:true});
    var on=false;new IntersectionObserver(function(es){on=es[0].intersectionRatio>.6;if(typeof play==='function')play()},{threshold:[0,.6,.7]}).observe(box);
    /* the week plays */
    function play(){k.classList.toggle('auto',!calm&&!taken&&on&&k.classList.contains('in'))}
    row.addEventListener('animationend',function(e){if(e.animationName!=='day-fill'||taken)return;if(at===pics.length-1)taken=true;bring((at+1)%pics.length);if(taken)play()});
    told.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible')){taken=true;play()}});
    new MutationObserver(play).observe(k,{attributes:true,attributeFilter:['class']});
    /* end week */
    if(calm)return;
    k.classList.add('go','wait');
    /* nothing behind the door shows until the house and the door are ready */
    var ready=function(){k.classList.remove('wait')};Promise.all($$('.house img',k).map(function(i){return i.decode?i.decode().catch(function(){}):0})).then(ready);setTimeout(ready,8000);
    var auto=null,last=0,press=0,HOLD=$('.fx')?(innerWidth<761?.7:.9):.3,TR=innerWidth<761?.7:1.2,clamp=function(x){return x<0?0:x>1?1:x},ease=function(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
    function size(){
      var w=box.clientWidth,pr=box.appendChild(document.createElement('i'));pr.style.cssText='position:absolute;visibility:hidden;width:0;height:100svh';var h=pr.offsetHeight,gap=Math.max(0,box.clientHeight-h);pr.remove();box.style.setProperty('--gap',gap+'px');sc.style.transformOrigin='50% '+h/2+'px';var W=Math.max(w,(h+gap)*16/9)*1.113,H=W*9/16,cx=W*0.50000,cy=H*0.57712,L=w/2-cx,T=Math.min(-H*.03,Math.max(h+gap-H,h/2-cy+(w>760?36:0)));
      phone=w<761;house.style.cssText='width:'+W+'px;height:'+H+'px;left:'+L+'px;top:'+T+'px';leaf.style.setProperty('--deep',H*.95+'px');
      var dw=W*0.12390,dh=H*0.45294,f=Math.max(dw/w,dh/h);g={gap:gap,w:w,h:h,dw:dw,dh:dh,y:T+cy-h/2,far:Math.max(w/dw,h/dh)*1.24,near:Math.max(f*1.16,.4),told:phone?told.offsetHeight:0};draw();
    }
    function draw(){
      wait=0;var r=k.getBoundingClientRect();if(r.top>innerHeight*1.2||r.bottom<-200)return;
      var aim=clamp((-r.top-HOLD*g.h)/(g.h*TR)),now=performance.now(),far=aim-p,dt=Math.min(34,now-(last||now-16)),held=phone&&r.top<=1&&r.bottom>=g.h;if(auto!==null)p=auto;else if(Math.abs(far)<.0006||Math.abs(far)>.6&&!held)p=aim;else{var go=far*(1-Math.exp(-dt/85)),cap=phone?dt/1500:1;p+=Math.max(-cap,Math.min(cap,go)); /* a hard flick still opens the door at a walking pace */wait=requestAnimationFrame(draw)}last=wait?now:0; /* scrolling by hand: the door glides after the finger instead of stepping with it */
      var u=clamp((p-.05)/.48),o=ease(u),turn=Math.max(press,clamp(p/.04))*(1-clamp((p-.5)/.04)),z=ease(clamp((p-.26)/.62)),e=ease(clamp((p-.66)/.28)),s=Math.pow(g.far,z);
      /* the handle turns, the latch gives, then the door swings into the light */
      swing.style.transform='rotateY('+(o*96)+'deg)';shade.style.opacity=o;leaf.style.setProperty('--open',o);leaf.style.setProperty('--turn',-26*turn+'deg');leaf.style.setProperty('--sheen',Math.sin(Math.PI*Math.min(1,o*1.15))*.16);leaf.style.setProperty('--shut',1-clamp(o*60));
      house.style.transform='translate3d(0,'+(-g.y*z)+'px,0) scale('+s+')';house.style.visibility=z>=1?'hidden':'visible';
      var gy=g.y*(1-z),hole=Math.max(g.dw*s/g.w,g.dh*s/g.h),fill=Math.min(hole,1+2*Math.abs(gy)/g.h)*1.03; /* the picture always fills the doorway */
      sc.style.transform=z>=1&&e>=1?'none':'translate3d(0,'+gy+'px,0) scale('+(1+(Math.max(Math.pow(g.near,1-z),fill)-1)*(1-e))+')';
      sc.style.bottom=(phone?g.told*e:0)+'px';
      k.classList.toggle('in',p>.94);k.classList.toggle('off',p>.05);
    }
    addEventListener('scroll',function(){if(!wait)wait=requestAnimationFrame(draw)},{passive:true});addEventListener('resize',size);size();addEventListener('load',size);
    /* press the button or the door: the handle goes down, the door swings and you walk in, all on a clock. The page itself only moves once, unseen, at the end */
    function stop(){cancelAnimationFrame(run);run=0;auto=null;press=0;draw()}
    addEventListener('wheel',function(e){if(run&&!e.isTrusted)stop()},{passive:true}); /* a map link asks for the page back */
    var kit=$('.scenes .on img,.scenes img',k),kin=false;kit.loading='eager';Promise.race([kit.decode?kit.decode().catch(function(){}):0,new Promise(function(r){setTimeout(r,6000)})]).then(function(){kin=true});
    function knock(){
      if(run)return;
      if(!kin||k.classList.contains('wait')){clearTimeout(knock.t);knock.t=setTimeout(knock,80);return} /* never opens onto an empty room */
      var r=k.getBoundingClientRect(),p0=p,t0=performance.now(),PRE=180,T=3700,a0=Math.max(p0,.051);if(r.top>0)scrollTo({top:scrollY+r.top+g.h*(document.documentElement.classList.contains('stops')?.6:.05),behavior:'smooth'});
      auto=p0;run=requestAnimationFrame(function f(t){var q=clamp((t-t0)/PRE),x=clamp((t-t0-PRE)/T);
        press=x<.5?1-Math.pow(1-q,2):0;auto=x?a0+(1-a0)*(.5-Math.cos(Math.PI*x)/2):p0+(a0-p0)*q;draw();
        if(x<1){run=requestAnimationFrame(f);return}
        /* the page catches up with the open door. A phone can refuse the first ask, so it asks until it has landed: the door never swings shut on you */
        var tries=0;(function land(){var n=k.getBoundingClientRect(),y=Math.round(scrollY+n.top+g.h*(TR+.03+HOLD));if(n.top<=0&&n.bottom>g.h&&scrollY<y-3&&tries++<120){scrollTo({top:y,behavior:'instant'});run=requestAnimationFrame(land);return}stop()})()});
    }
    var kb=$('.knock-b',k),kx=0,ky=0;kb.addEventListener('click',knock);kb.addEventListener('touchstart',function(e){kx=e.touches[0].clientX;ky=e.touches[0].clientY},{passive:true});kb.addEventListener('touchend',function(e){var c=e.changedTouches[0];if(Math.abs(c.clientX-kx)+Math.abs(c.clientY-ky)<16){if(e.cancelable)e.preventDefault();knock()}});house.addEventListener('click',knock);
  })();

  /* life7: every age is loaded before anyone presses its button */
  (function(){var s=$('#things');if(!s)return;var o=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;o.disconnect();$$('.lf-g img',s).forEach(function(i){i.decoding='sync';i.loading='eager'})},{rootMargin:'300px'});o.observe($('.lf-h',s))})();

  /* choose an age or a home: the big photo slides across, the buttons follow a swipe */
  $$('.rail').forEach(function(r){
    var row=r.previousElementSibling,bs=$$('button',row),fs=$$('figure',r),at=0,held=0,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    r.classList.add('live');
    function mark(i){if(i===at)return;at=i;bs.forEach(function(b,n){b.setAttribute('aria-pressed',n===i)});fs.forEach(function(f,n){f.classList.toggle('on',n===i)});
      row.scrollTo({left:bs[i].offsetLeft-(row.clientWidth-bs[i].offsetWidth)/2,behavior:calm?'auto':'smooth'})}
    function spot(i){return Math.min(fs[i].offsetLeft-fs[0].offsetLeft,r.scrollWidth-r.clientWidth)}
    function go(i){mark(i);held=performance.now()+1100;r.scrollTo({left:spot(i),behavior:calm?'auto':'smooth'})}
    bs.forEach(function(b,i){b.addEventListener('click',function(){go(i)})});fs.forEach(function(f,i){f.addEventListener('click',function(){if(i!==at)go(i)})});
    r.addEventListener('scroll',function(){if(performance.now()<held)return;var b=0;fs.forEach(function(f,i){if(Math.abs(spot(i)-r.scrollLeft)<Math.abs(spot(b)-r.scrollLeft))b=i});mark(b)},{passive:true});
    r.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();go(Math.max(0,Math.min(fs.length-1,at+d)))});
    if(r.closest('#homes')&&fs.length===3){held=performance.now()+1500;r.scrollLeft=spot(1);mark(1);addEventListener('load',function(){if(at===1)r.scrollLeft=spot(1)})}
  });

  /* photos start loading well before they are reached, so quick scrolling never shows a gap */
  addEventListener('load',function(){var near=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){near.unobserve(e.target);e.target.loading='eager'}})},{rootMargin:innerWidth<761?'900px 0px':'2600px 0px'});$$('main > section:not(.open) img[loading=lazy]').forEach(function(i){if(!i.closest('.age[hidden],.seven-pic,.scenes picture:not(:first-child)'))near.observe(i)})});
  /* two moments that follow the scroll: evening falls over the village, and the drawing becomes the house */
  var eve=$('.eve'),plan=$('.plan-in input')&&$('.plan-in'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,held=false,due=0;
  function cut(v){plan.style.setProperty('--p',v+'%');$('input',plan).value=v}
  function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  function paint(){due=0;var h=innerHeight,r=eve.getBoundingClientRect();if(r.top<h&&r.bottom>0)eve.style.setProperty('--e',ease(-r.top/(r.height-h)*1.25-.05).toFixed(3));
    if(plan&&!held){r=plan.getBoundingClientRect();if(r.top<h&&r.bottom>0)cut(Math.round((92-84*ease((h*.62-r.top)/(h*.55)))*10)/10)}}
  if(plan)$('input',plan).addEventListener('input',function(){held=true;plan.style.setProperty('--p',this.value+'%')});
  if(!still){d.documentElement.classList.add('js');addEventListener('scroll',function(){if(!due)due=requestAnimationFrame(paint)},{passive:true});addEventListener('resize',paint);paint()}
  /* homes: each one has a second side */
  $$('.hv').forEach(function(v){var b=$('.hv-b',v),i=$$('img',v),t=b.textContent,back={'See the front':'See the lake side','See the garden':'See the front','See the terrace':'See the lake side'}[t],n=0;
    if(i[0].src.indexOf('vs_4')>-1)back='See the terrace';i[1].setAttribute('aria-hidden','true');
    b.addEventListener('click',function(){n=1-n;i[1].loading='eager';v.classList.toggle('flip',!!n);b.textContent=n?back:t;i[1].setAttribute('aria-hidden',n?'false':'true');i[0].setAttribute('aria-hidden',n?'true':'false');if(window.hwTrack)hwTrack('home_side',{})})});
/*AD*/
  /* the rooms: arrows and a swipe, with a count of where you are */
  $$('.rr,.band-pin').forEach(function(q){var r=$('.rr-row,.band',q),fs=$$('figure',r),b=$$('.rr-n button',q),n=$('.rr-n span',q),ev=q.matches('.rr')?'home_photos':'school_photos',seen=false,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    function step(){return fs[1].offsetLeft-fs[0].offsetLeft}
    function mark(){var s=step(),m=r.scrollWidth-r.clientWidth,w=Math.max(1,Math.round((r.clientWidth-parseFloat(getComputedStyle(r).paddingLeft)*2)/s)),a=r.scrollLeft>=m-4?fs.length-w:Math.round(r.scrollLeft/s),x=(a+1)+(w>1?'\u2013'+(a+w):'')+' of '+fs.length;
      if(n.textContent!==x)n.textContent=x;b[0].disabled=r.scrollLeft<4;b[1].disabled=r.scrollLeft>=m-4;if(!seen&&r.scrollLeft>40){seen=true;if(window.hwTrack)hwTrack(ev,{})}}
    b.forEach(function(e,i){e.addEventListener('click',function(){r.scrollBy({left:(i?1:-1)*step(),behavior:calm?'auto':'smooth'})})});
    r.addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark();
    var o=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;o.disconnect();$$('img',r).forEach(function(m){m.loading='eager'})},{rootMargin:'700px'});o.observe(r)});
  /* more questions */
  $$('.qm-b').forEach(function(b){b.addEventListener('click',function(){var m=d.getElementById(b.getAttribute('aria-controls'));m.hidden=false;b.hidden=true;$('summary',m).focus({preventScroll:true});if(window.hwTrack)hwTrack('more_questions',{})})});
/*/AD*/
/*BK*/
  /* the brochure on the table: pages turn on a laptop and swipe on a phone */
  $$('.bk-w').forEach(function(q){var bk=$('.bk-b',q),vw=$('.bk-v',q),lv=$$('.lv',q),ar=$$('.bk-a',q),pg=$$('.bkp',q),at=0,max=lv.length,opened=false,told=false,big=matchMedia('(min-width:761px)'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    function tell(){if(!told){told=true;if(window.hwTrack)hwTrack('brochure_pages',{})}}
    function rest(){lv.forEach(function(l,i){l.style.zIndex=i<at?i+1:max-i+1;l.classList.toggle('s',i<at)})}
    function lift(){var f=lv.filter(function(l){return l.classList.contains('s')});f.forEach(function(l){l.style.transition='none';l.classList.remove('s')});void bk.offsetWidth;f.forEach(function(l){l.style.transition=''})}
    function show(){lv.forEach(function(l,i){l.classList.toggle('t',i<at)});bk.classList.toggle('shut',!at);ar[0].disabled=!at;ar[1].disabled=at===max}
    function turn(n){n=Math.max(0,Math.min(max,n));if(n===at)return;lift();var m=lv[n>at?at:n];at=n;m.style.zIndex=20;show();clearTimeout(bk.t);bk.t=setTimeout(rest,calm?0:1200)}
    rest();show();
    $$('.bk-g button').forEach(function(g,n,all){g.addEventListener('click',function(){opened=true;
      all.forEach(function(x){x.setAttribute('aria-pressed',x===g)});
      $$('.wk-a',q).forEach(function(w){w.hidden=w.dataset.w!==g.dataset.w;if(!w.hidden)$$('img',w).forEach(function(m){m.loading='eager'})});
      if(big.matches)turn(max);else{var w=$('.wk:not(.g)',q);vw.scrollTo({left:vw.scrollLeft+w.getBoundingClientRect().left-(innerWidth-w.offsetWidth)/2,behavior:calm?'auto':'smooth'})}
      if(window.hwTrack)hwTrack('brochure_age',{age:g.dataset.age})})});
    ar.forEach(function(a,i){a.addEventListener('click',function(){opened=true;tell();turn(at+(i?1:-1))})});
    bk.addEventListener('click',function(e){if(!big.matches)return;var b=bk.getBoundingClientRect();opened=true;tell();turn(at+(!at||e.clientX>b.left+b.width/2?1:-1))});
    vw.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k&&big.matches){e.preventDefault();opened=true;tell();turn(at+k)}});
    vw.addEventListener('scroll',function(){if(vw.scrollLeft>60)tell()},{passive:true});
    new IntersectionObserver(function(e,o){if(!e[0].isIntersecting)return;o.disconnect();$$('img',q).forEach(function(m){if(!m.closest('[hidden]'))m.loading='eager'})},{rootMargin:'700px'}).observe(q);
    new IntersectionObserver(function(e,o){if(!e[0].isIntersecting)return;o.disconnect();setTimeout(function(){if(!opened&&big.matches)turn(1)},900)},{threshold:.7}).observe(vw)});
/*/BK*/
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
/*DM*/
  /* one map: a child's day drawn along the lanes as you scroll, and any place can be picked on the way */
  var dm=$('.dm');
  if(dm)(function(){
    var run=$('.dm-run',dm),view=$('.dm-view',dm),stage=$('.dm-stage',dm),me=$('.dm-me',dm),night=$('.dm-night',dm),li=$$('li',dm),pins=$$('.dm-pin',dm),place=$('.dm-place',dm),list=$('ol',dm),ways=$$('.way',dm),runs=$$('.run',dm),kid=$('.dm-kid',dm),clock=$('.dm-time',dm);
    var legs=[[.04,.14],[.19,.3],[.38,.48],[.53,.62],[.66,.75],[.85,.93]],long=runs.map(function(p){return p.getTotalLength()}),TIME=[[0,505],[.04,505],[.14,525],[.19,525],[.3,555],[.38,930],[.48,945],[.53,1000],[.62,1010],[.66,1040],[.75,1050],[.815,1080],[.83,1215],[.93,1230],[1,1230]],len=ways.map(function(p){return p.getTotalLength()}),drawn=[],shown=-1,picked=null,wait=0,pan=0,x=0,min=0;
    function mark(){var at=picked?picked.dataset.p:still?'':li[Math.max(0,shown)].dataset.at;pins.forEach(function(b){b.classList.toggle('on',b.dataset.p===at);b.setAttribute('aria-pressed',b===picked)})}
    function pick(b){picked=b;list.hidden=!!b&&!still;place.hidden=!b;if(b){$('h3',place).textContent=b.dataset.p;$('p',place).textContent=b.dataset.t}if(b&&!still&&view.clientWidth<=1000){pan+=view.clientWidth/2-b.offsetLeft-x;stage.style.transition='transform .6s cubic-bezier(.2,.7,.2,1)';go();setTimeout(function(){stage.style.transition=''},620)}mark()}
    pins.forEach(function(b){b.addEventListener('click',function(){if(drag.moved)return;pick(picked===b?null:b);if(picked&&window.hwTrack)hwTrack('map_pin_opened',{place:b.dataset.p})})});
    place.setAttribute('role','status');
    $('.dm-x',dm).addEventListener('click',function(){var b=picked;pick(null);if(b)b.focus({preventScroll:true})});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&picked)pick(null)});
    var drag={on:false,moved:false};
    function said(p){var i=1;while(i<TIME.length-1&&p>TIME[i][0])i++;var a=TIME[i-1],b=TIME[i],m=Math.round((a[1]+(b[1]-a[1])*Math.min(1,(p-a[0])/(b[0]-a[0])))/5)*5,h=Math.floor(m/60),t=('0'+h).slice(-2)+':'+('0'+m%60).slice(-2);if(clock.textContent!==t)clock.textContent=t}
    function ramp(p,a,b){return Math.max(0,Math.min(1,(p-a)/(b-a)))}
    function spot(el,q){el.style.left=q.x/2576*100+'%';el.style.top=q.y/1438*100+'%'}
    function face(el,n){if(el.was===undefined)el.was=n;if(Math.abs(n-el.was)>24){el.classList.toggle('dm-west',n<el.was);el.was=n}}   /* they look the way they walk */
    function side(){var l=kid.offsetLeft+x+19,a=me.offsetLeft-kid.offsetLeft,b=me.offsetTop-kid.offsetTop,s=(view.clientWidth<=360?14:17)*(1-Math.min(1,Math.hypot(a,b)/84));me.style.transform='translateX('+s.toFixed(1)+'px)';kid.style.transform='translateX('+(-s).toFixed(1)+'px)';dm.classList.toggle('dm-far',Math.abs(a)+Math.abs(b)>60);dm.classList.toggle('apart',(walking||view.clientWidth>1000)&&Math.hypot(a,b*2)>(l<88?116:96));kid.classList.toggle('flip',l<88)}
    if(still){mark();return}
    dm.classList.add('go');
    var KEEP=34,GONE=60,crumbs=[],head=0,gone=[];   /* the trail is their own footsteps: strong for the walk just done, fading over the one before */
    ways.forEach(function(w){w.style.display='none'});
    for(var n=0;n<6;n++){gone.push(head);for(var k=0;k<Math.floor(long[n]/20);k++){var q=runs[n].getPointAtLength(k*20),c=d.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('class','crumb');c.setAttribute('cx',q.x);c.setAttribute('cy',q.y);c.setAttribute('r',4.5);ways[0].parentNode.insertBefore(c,ways[0]);crumbs.push({el:c,x:q.x,y:q.y,at:head+k,o:-1,off:1e9})}head+=Math.floor(long[n]/20)}
    /* walking back over old ground: the older dot steps aside for the new one */
    crumbs.forEach(function(c,i){for(var j=i+3;j<crumbs.length;j++)if(Math.hypot(c.x-crumbs[j].x,c.y-crumbs[j].y)<17){c.off=crumbs[j].at;break}});
    function trail(h){crumbs.forEach(function(c){var a=h-c.at,o=a<=0||h>c.off?0:a<=KEEP?1:Math.max(0,Math.round(20*(1-(a-KEEP)/(GONE-KEEP)))/20);if(o!==c.o){c.o=o;c.el.style.opacity=o}})}
    var box=null,boxW=0,want=[],walking=false,look=false;if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){boxW=0;ask()});
    function edge(){var vw=view.clientWidth,W=stage.offsetWidth,g=8,seen=[];
      if(vw>1000){if(box){pins.forEach(function(b){b.style.removeProperty('--s');b.classList.remove('out')});box=null;boxW=0}return}
      if(!box||boxW!==W){boxW=W;box=pins.map(function(b){return{x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth}})}
      var put=box.map(function(o,i){var l=x+o.x-o.w/2,s=l<g?g-l:l+o.w>vw-g?vw-g-o.w-l:0;return{i:i,s:s,l:l+s,r:l+s+o.w,y:o.y,out:Math.abs(s)>o.w*.45}});
      if(!pan&&!look)put.forEach(function(q){if(want.indexOf(pins[q.i].dataset.p)<0&&pins[q.i]!==picked)q.out=true});
      put.slice().sort(function(a,b){return Math.abs(a.s)-Math.abs(b.s)}).forEach(function(q){if(!q.out&&q.s&&seen.some(function(o){return q.l<o.r+4&&q.r>o.l-4&&Math.abs(q.y-o.y)<36}))q.out=true;if(!q.out)seen.push(q)});
      put.forEach(function(q){var b=pins[q.i];b.style.setProperty('--s',(q.out?0:q.s).toFixed(1)+'px');b.classList.toggle('out',q.out)})}
    pins.forEach(function(b){b.addEventListener('focus',function(){if(view.clientWidth>1000||!b.matches(':focus-visible'))return;setTimeout(function(){view.scrollLeft=0;pan+=view.clientWidth/2-b.offsetLeft-x;go()},60)})});
    function put(){x=Math.min(0,Math.max(min,x));stage.style.transform='translate3d('+x.toFixed(1)+'px,0,0)';edge();side()}
    function go(){wait=0;var r=run.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
      var p=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight))),pt=runs[0].getPointAtLength(0),ch=pt,at=0,w=stage.offsetWidth,vw=view.clientWidth;
      /* they set off together, part at the school gate, meet again at the pool */
      var far=0;legs.forEach(function(g,i){var q=ease(ramp(p,g[0],g[1]));
        if(p>=g[0])far=gone[i]+Math.floor(long[i]*q/20);
        if(p>=g[0]){pt=runs[i].getPointAtLength(long[i]*q);
          if(i===2)ch=runs[6].getPointAtLength(long[6]*q);
          else if(i!==1&&i!==5)ch=pt}
        if(i===5?p>.83:q>(i===2?.12:.55))at=i+1});
      trail(far);spot(me,pt);spot(kid,ch);face(me,pt.x);face(kid,ch.x);said(p);
      /* where the words say they are, where they are heading, and where the children are if not with you */
      var c=-1;legs.forEach(function(g,i){if(p>=g[0])c=i});walking=c>=0&&p<legs[c][1]+.015;
      want=[li[at].dataset.at];if(c>=0)want.push(li[c+1].dataset.at);if(c===1)want.push('School');if(c===5)want.push('Homes');
      /* daylight goes gently from teatime, and is gone by the pub */
      night.style.opacity=(.7*ramp(p,.55,.76)+.3*ramp(p,.8,.88)).toFixed(3);
      min=vw-w;if(vw<=1000){x=vw/2-pt.x/2576*w;if(p>.83)x=Math.max(x,26-ch.x/2576*w);x+=pan}else x=min/2;put();
      if(at!==shown){shown=at;li.forEach(function(l,i){l.classList.toggle('on',i===at)});if(picked)pick(null);else mark()}}
    function ask(){if(!wait)wait=requestAnimationFrame(go)}
    addEventListener('scroll',function(){if(pan){pan*=.86;if(Math.abs(pan)<1)pan=0}else look=false;ask()},{passive:true});addEventListener('resize',ask);go();
    /* phones: the map is wider than the screen, so a sideways swipe looks around */
    view.addEventListener('pointerdown',function(e){if(view.clientWidth>1000)return;drag={on:true,moved:false,x:e.clientX,from:x}});
    view.addEventListener('pointermove',function(e){if(!drag.on)return;var k=e.clientX-drag.x;if(!drag.moved&&Math.abs(k)<8)return;drag.moved=look=true;var was=x;x=drag.from+k;put();pan+=x-was});
    ['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){drag.on=false;setTimeout(function(){drag.moved=false},0)})});
  })();
/*/DM*/
  /* the old direct debits are crossed out, once, when they come into view */
  var ac=$('.acct');
  if(ac&&$('.ac-o',ac)&&'IntersectionObserver'in window){ac.classList.add('ac-wait');var ao=new IntersectionObserver(function(e){if(e[e.length-1].isIntersecting){ac.classList.remove('ac-wait');ao.disconnect()}},{threshold:1,rootMargin:'0px 0px -12% 0px'});ao.observe($('.ac-o',ac))}
  /* the train by the location picture only runs while it is on screen */
  var loc=$('.loc');
  if(loc&&'IntersectionObserver'in window){loc.classList.add('loc-off');new IntersectionObserver(function(e){loc.classList.toggle('loc-off',!e[e.length-1].isIntersecting)},{threshold:.25}).observe($('.loc-view',loc))}
  /* cost sums */
  var cost=$('#cost .cc');
  if(cost){var dep=$('#c-dep'),mine=0,gbp=function(n){return'£'+Math.round(n).toLocaleString('en-GB')};
    var sums=function(){var h=$('input:checked',cost),fees=0;cost.querySelectorAll('.kid').forEach(function(k){var n=+$('output',k).textContent;fees+=n*k.dataset.fee;$('[data-d="-1"]',k).disabled=n<1;$('[data-d="1"]',k).disabled=n>5});
      var price=+h.dataset.cost,D=mine?Math.min(mine,price):price*.25,dl=$('.ctot dl',cost),i=dl.dataset.rate/1200,m=D>=price?0:Math.round((price-D)*i/(1-Math.pow(1+i,-12*dl.dataset.years)));
      dep.max=Math.ceil(price/5000)*5000;dep.value=D;dep.style.setProperty('--at',(dep.value-dep.min)/(dep.max-dep.min));dep.setAttribute('aria-valuetext',gbp(D));$('#c-depv').textContent=gbp(D);$('#c-mort').textContent=gbp(m);
      var f=Math.round(fees/12),c=Math.round(h.dataset.charge/12);$('#c-total').textContent=$('.cbar b').textContent=gbp(m+f+c);$('#c-fees').textContent=gbp(f);$('#c-charge').textContent=gbp(c);$('#c-price').textContent='about '+h.dataset.price};
    dep.addEventListener('input',function(){mine=+dep.value;sums()});cost.addEventListener('change',sums);
    cost.addEventListener('click',function(e){var s=e.target.closest('[data-d]');if(!s)return;var o=$('output',s.parentNode);o.textContent=Math.max(0,Math.min(6,+o.textContent+ +s.dataset.d));sums();if(s.disabled)$('[data-d]:not(:disabled)',s.parentNode).focus()});sums()}
  if(cost){var cb=$('.cbar'),vis=new Set(),bo=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?vis.add(e.target):vis.delete(e.target)});cb.classList.toggle('on',vis.has($('.pick',cost))&&!vis.has($('.cbig',cost)))},{rootMargin:'0px 0px -84px 0px'});bo.observe($('.pick',cost));bo.observe($('.cbig',cost));
    }
  /* end cost sums */
  /* brochure questions open over the page, as on the live site */
  var modal=$('#qmodal'),inner=$('.qmodal-body'),card=$('.quiz-section'),home=card.parentNode,open=false,y0=0,from=null;
  function show(where){if(open)return;open=true;y0=scrollY;from=d.activeElement;inner.appendChild(card);modal.hidden=false;b.classList.add('qopen');lock(true,modal);modal.scrollTop=0;$('.qmodal-close').focus({preventScroll:true,focusVisible:false});try{history.scrollRestoration='manual';history.pushState({hwq:1},'')}catch(e){}if(window.hwTrack)hwTrack('quiz_opened',{where:where,first:window.hwQ1});if(window.hwQuizOpened)hwQuizOpened()}
  function hide(back){if(!open)return;open=false;home.appendChild(card);modal.hidden=true;b.classList.remove('qopen');lock(false);scrollTo({top:y0,behavior:'instant'});if(from&&d.contains(from))from.focus({preventScroll:true});if(!back)try{history.back()}catch(e){}}
  d.addEventListener('click',function(e){var a=e.target.closest('a[href="#quiz"]');if(!a)return;e.preventDefault();show(a.dataset.cta||'other')});
  $('.qmodal-close').addEventListener('click',function(){hide(false)});
  d.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(open)hide(false);else if(!menu.hidden)setMenu(false)});
  addEventListener('popstate',function(){var y=y0,was=open;if(open)hide(true);setTimeout(function(){if(history.state&&history.state.hwq)return;try{history.scrollRestoration='auto'}catch(e){}},0)});
})();
/* nine 29dec: the fade behind the floating button takes the colour of the section under it, and stays away over photos */
(function(){var p=document.querySelector('.pin'),f=document.querySelector('.pinfade'),due=0;if(!p||!f)return;
  function look(){due=0;if(innerWidth>760||!p.classList.contains('on')){return}
    var e=document.elementsFromPoint(24,innerHeight-30).filter(function(x){return x!==p&&x!==f})[0],c='';if(e&&e.closest('.knock')&&!e.closest('.told'))e=null;
    for(;e;e=e.parentElement){if(/^(IMG|PICTURE|VIDEO|CANVAS)$/.test(e.tagName)){c='';break}var s=getComputedStyle(e);if(s.backgroundImage!=='none'){c='';break}if(s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='transparent'){c=s.backgroundColor;break}if(e===document.documentElement){c='#fff'}}
    f.classList.toggle('words',!!c);if(c)f.style.setProperty('--f',c)}
  function ask(){if(!due)due=requestAnimationFrame(look)}
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);new MutationObserver(ask).observe(p,{attributes:true,attributeFilter:['class']});ask()})();

/*pages 29dec*/
(function(){
  var d=document,m=d.querySelector('.pz-map');
  if(m){
    var pins=[].slice.call(m.querySelectorAll('.pz-pin')),li=[].slice.call(m.querySelectorAll('.pz-mc li')),v=m.querySelector('.pz-mv'),n=m.querySelectorAll('.pz-mn button'),c=m.querySelector('.pz-mn span'),at=matchMedia('(max-width:760px)').matches?2:6;
    var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    var mid=function(soft){var b=pins[at];if(v.scrollWidth>v.clientWidth+4)v.scrollTo({left:b.offsetLeft-v.clientWidth/2,behavior:soft&&!calm?'smooth':'auto'})};
    var pick=function(i){at=(i+pins.length)%pins.length;pins.forEach(function(b,j){b.setAttribute('aria-pressed',j===at)});li.forEach(function(l,j){l.hidden=j!==at});c.textContent=at+1+' of '+pins.length;mid(true);if(window.hwTrack)hwTrack('map_pin_opened',{place:pins[at].textContent})};
    pins.forEach(function(b,i){b.addEventListener('click',function(){pick(i)});b.addEventListener('focus',function(){if(b.matches(':focus-visible')&&v.scrollWidth>v.clientWidth+4)v.scrollLeft=b.offsetLeft-v.clientWidth/2})});
    n[0].addEventListener('click',function(){pick(at-1)});n[1].addEventListener('click',function(){pick(at+1)});
    if(at!==6){pins.forEach(function(b,j){b.setAttribute('aria-pressed',j===at)});li.forEach(function(l,j){l.hidden=j!==at});c.textContent=at+1+' of '+pins.length}
    mid();addEventListener('load',function(){mid()});var w=innerWidth;addEventListener('resize',function(){if(innerWidth!==w){w=innerWidth;mid()}});
  }
  var r=d.querySelector('#run input');
  if(r){var run=function(){var t=+r.value,h=Math.round(t*4*175/60),s=t===60?'1 hour':t+' minutes';d.getElementById('run-m').textContent=s;r.setAttribute('aria-valuetext',s);r.style.setProperty('--at',(t-5)/55);d.getElementById('run-h').textContent=h+' hours';d.getElementById('run-d').textContent=Math.round(h/8)+' working days'};
    r.addEventListener('input',run);r.addEventListener('change',function(){if(window.hwTrack)hwTrack('school_run_set',{minutes:+r.value})});run()}
})();

/* phones: the brochure button waits while the front door is shut, so there is one thing to press */
(function(){var k=document.querySelector('.knock'),p=document.querySelector('.pin');if(!k||!p)return;function look(){var r=k.getBoundingClientRect();p.classList.toggle('door',k.classList.contains('go')&&!k.classList.contains('in')&&r.top<innerHeight*(document.querySelector('.fx')?-.16:.3)&&r.bottom>innerHeight*.9)}
addEventListener('scroll',look,{passive:true});addEventListener('resize',look);new MutationObserver(look).observe(k,{attributes:true,attributeFilter:['class']});look()})();
