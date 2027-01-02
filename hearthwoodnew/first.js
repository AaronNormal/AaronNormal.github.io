/* Every [data-map] link goes to the full map. From behind the door it opens the place that day is about. */
(function(){var d=document;
d.addEventListener('click',function(e){var a=e.target.closest('a[data-map]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();dispatchEvent(new Event('wheel')); /* ends the door's opening glide, which would pull the page back */
var h=d.documentElement,day=a.dataset.map==='door'?[].indexOf.call(d.querySelectorAll('.knock .picks button'),d.querySelector('.knock .picks [aria-pressed="true"]')):-1,name=['Homes','The lake','Village club','Village club','The pub','Adventure woods','The farm'][day],pin=name&&[].filter.call(d.querySelectorAll('.dm-pin'),function(b){return b.dataset.p===name})[0],go=function(){h.style.scrollBehavior='auto';if(location.hash==='#village')d.getElementById('village').scrollIntoView();else location.hash='village';if(pin){scrollTo(0,d.querySelector('.dm-run').getBoundingClientRect().top+scrollY+4);requestAnimationFrame(function(){requestAnimationFrame(function(){if(pin.getAttribute('aria-pressed')!=='true')pin.click()})})}requestAnimationFrame(function(){h.style.scrollBehavior=''})};
if(d.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)d.startViewTransition(go);else go();
if(window.hwTrack)hwTrack('map_link',{where:a.dataset.map})});
})();
/* their way home. Laptops: scrolling down moves the strip sideways. Phones and upright tablets: each stretch of scrolling brings in the next whole picture, so nothing ever rests half way.
   With reduced motion, or no script, it is a plain row you swipe. */
(function(){var d=document,s=d.querySelector('.fx');if(!s||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var q=function(a){return s.querySelector(a)},box=q('.fx-in'),h=q('h2'),tr=q('.fx-track'),end=q('.fx-end'),go=q('.fx-go'),big=q('.fx-big'),figs=[].slice.call(s.querySelectorAll('figure')),K=.62,A=.08,B=.5,dist=0,span=0,x=0,to=0,room=0,tail=0,edge=0,run=0,w=0,was=null,small=matchMedia('(max-width:760px), (orientation:portrait)'),pos=[],
STOPS=[.36,.74,1.1],LAST=1.45,vh=0,at=-1; /* in screens: picture two, picture three, the answer; then the door starts to rise */
s.classList.add('go');
/* the next picture is ready before it slides in, never a blank panel */
[].forEach.call(s.querySelectorAll('figure img'),function(i){i.decoding='sync';if(i.decode)i.decode().catch(function(){})});
/* the walk ends at the front door. It follows the scroll: the words go first, then the house comes up through the last of the picture, so the screen is never empty, and grows a little, as if you were walking up to it.
   Stop half way and it gently finishes by itself, so it never rests as a ghost */
var door=s.nextElementSibling,home=door.querySelector('.house'),NEAR=.6,v=0,aimv=0,mrun=0,mt=0,rest=0,vs={};
function ss(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
function paint(){var q=Math.max(0,Math.min(1,(v-.19)/.81)),c=1-(1-q)*(1-q);box.style.opacity=(1-c).toFixed(3);var o=1-ss(v/.18),pic=1-ss((v-.02)/.28);figs.forEach(function(f){f.querySelector('figcaption').style.filter=o<1?'opacity('+o.toFixed(3)+')':''});tr.style.opacity=pic.toFixed(3);end.style.filter=o<1?'opacity('+o.toFixed(3)+')':'';home.style.scale=c>=1?'':(.9434+.0566*c).toFixed(4);s.classList.toggle('gone',v>.3);s.classList.toggle('out',v>=1)}
function mstep(t){var d=Math.min(34,t-(mt||t-16));mt=t;v+=(aimv-v)*(1-Math.exp(-d/95));if(Math.abs(aimv-v)<.002)v=aimv;paint();mrun=v===aimv?0:requestAnimationFrame(mstep);if(!mrun)mt=0}
function go2(x){aimv=x;if(!mrun&&v!==aimv)mrun=requestAnimationFrame(mstep)}
function melt(){var y=-door.getBoundingClientRect().top/innerHeight/(small.matches?.45:NEAR);y=y<0?0:y>1?1:y;go2(hold(vs,y));clearTimeout(rest);if(y>0&&y<1)rest=setTimeout(function(){vs.r=y;vs.s=y>.3?1:0;go2(vs.s)},220)}
addEventListener('scroll',melt,{passive:true});addEventListener('load',melt);
/* the link under the last picture walks you up to the door and opens it */
q('.fx-go a').addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();var b=door.querySelector('.knock-b'),t0=performance.now(),off=0;
 door.classList.add('self');function no(){off=1}['touchstart','wheel'].forEach(function(n){addEventListener(n,no,{passive:true,once:true})});
 scrollTo({top:door.getBoundingClientRect().top+scrollY+(small.matches?vh*.6:innerHeight*.76),behavior:'smooth'});
 (function wait(){if(off||performance.now()-t0>12000){door.classList.remove('self');return}if(v>.9&&!door.classList.contains('wait')){b.click();setTimeout(function(){door.classList.remove('self')},1500);return}requestAnimationFrame(wait)})();
 if(window.hwTrack)hwTrack('door_link',{where:'intro'})});
function size(){var m=small.matches;if(m&&was===m&&w===innerWidth)return;
 if(was!==m){[h,end,tr].concat(figs.map(function(f){return f.querySelector('img')})).forEach(function(e){e.style.transform=e.style.opacity=''});s.classList.remove('end','by');figs.forEach(function(f){f.querySelector('figcaption').style.opacity='';f.firstElementChild.style.transform=''});at=-1}
 was=m;w=innerWidth;
 if(m){vh=box.offsetHeight;LAST=ph.matches?2.3:1.85;STOPS=ph.matches?[.38,1.1,1.8]:[.36,.74,1.1];s.style.height=Math.round(vh*(2+LAST))+'px';snaps();go.style.top=tr.offsetTop+tr.offsetHeight+(innerHeight<620?14:28)+'px';big.style.top=h.offsetTop+h.offsetHeight-big.offsetHeight+'px';step1();return}
 go.style.top=big.style.top='';var o=h.offsetWidth;dist=Math.max(0,o+tr.offsetWidth+end.offsetWidth-w);span=dist*K;s.style.height='calc(200svh + '+Math.round(span+innerHeight*(A+B))+'px)';
 [h,end].forEach(function(e){e.style.transform=''});
 pos=figs.map(function(f){return[o+f.offsetLeft-figs[0].offsetLeft,f.offsetWidth]});var g=d.createRange();edge=parseFloat(getComputedStyle(h).paddingLeft);g.selectNodeContents(h);room=Math.max(60,o-(g.getBoundingClientRect().right-h.getBoundingClientRect().left)-16);g.selectNodeContents(big);tail=Math.max(40,end.getBoundingClientRect().right-g.getBoundingClientRect().right);aim();x=to;draw()}
/* phones: each picture slides over the last with your finger. A fast flick still shows every picture in turn, and one left half way finishes by itself */
var u=0,raw=0,urun=0,ut=0,urest=0,us={};
function hold(o,y){if(o.s==null)return y;if(o.s>o.r?y>=o.s||y<o.r-.06:y<=o.s||y>o.r+.06){o.s=null;return y}return o.s}
function slides(){figs.forEach(function(f,i){var a=Math.max(0,Math.min(1,u-i+1)),b=Math.max(0,Math.min(1,u-i));f.firstElementChild.style.transform=!i&&!b||a===1&&!b?'none':'translate3d('+((1-a)*101-b*28).toFixed(3)+'%,0,0)'});
 var y=-s.getBoundingClientRect().top/vh,k=Math.round(u),n=y>=STOPS[2]&&u>1.9?3:k;
 if(n!==at){at=n;figs.forEach(function(f,i){f.classList.toggle('is',i===k);f.classList.toggle('was',i<k)});s.classList.toggle('end',n===3)}}
function ustep(t){var d=Math.min(34,t-(ut||t-16)),to=hold(us,raw),by=(to-u)*(1-Math.exp(-d/70)),max=d/300;ut=t;u+=Math.max(-max,Math.min(max,by));if(Math.abs(to-u)<.0015)u=to;slides();urun=u===to?0:requestAnimationFrame(ustep);if(!urun)ut=0}
function step1(){var y=-s.getBoundingClientRect().top/vh;raw=0;[0,1].forEach(function(i){raw+=Math.max(0,Math.min(1,(y-STOPS[i]+.17)/.34))});
 if(at<0){u=raw;slides()}else if(!urun&&u!==hold(us,raw))urun=requestAnimationFrame(ustep);slides();
 clearTimeout(urest);if(raw%1)urest=setTimeout(function(){us.r=raw;us.s=Math.round(raw);if(!urun)urun=requestAnimationFrame(ustep)},180);
 s.classList.toggle('by',y>LAST+.52); /* the words bow out just before the door reaches them */
}
/* phones: one flick, one thing to read. The stops sit further apart than a thumb travels, so none can be swiped past. The page stops at each picture, the answer, the closed door and the kitchen, however hard you flick; after that it scrolls freely */
var marks=[],still=0,root=d.documentElement,ph=matchMedia('(max-width:760px) and (orientation:portrait)');
function snaps(){if(!marks.length)marks=[[s,0],[s,.72],[s,1.44],[s,2.16],[door,.6],[door,1.43]].map(function(m){var i=m[0].appendChild(d.createElement('i'));i.className='stop';i.setAttribute('aria-hidden','true');return[i,m[1]]});marks.forEach(function(m){m[0].style.top=Math.round(m[1]*vh)+'px'});settle()}
var hero=d.querySelector('.open'),loaded=d.readyState==='complete';addEventListener('load',function(){loaded=true;settle()});
/* menu and page links always go exactly where they say */
d.addEventListener('click',function(e){if(e.target.closest('a[href*="#"]'))root.classList.remove('stops')},true);
function spots(){return [hero].concat(marks.map(function(m){return m[0]})).map(function(e){return Math.round(e.getBoundingClientRect().top+scrollY)})}
/* the stops switch off once you are past the kitchen, and come back when you come to rest above it */
var sent=location.hash.length>1; /* arrived on a link straight to a section: leave the page where it was sent until a finger touches it */
addEventListener('touchstart',function(){sent=false},{passive:true,once:true});
function settle(){if(!marks.length||!loaded||sent)return;if(!ph.matches){root.classList.remove('stops');return}var y=scrollY,p=spots(),last=p[p.length-1];if(y>last-3){root.classList.remove('stops');return}if(root.classList.contains('stops'))return;
 var n=p.reduce(function(a,b){return Math.abs(b-y)<Math.abs(a-y)?b:a});if(Math.abs(n-y)>2){scrollTo({top:n,behavior:'smooth'});return}root.classList.add('stops')}
addEventListener('scroll',function(){if(!marks.length)return;if(root.classList.contains('stops')&&marks[marks.length-1][0].getBoundingClientRect().top<-2)root.classList.remove('stops');clearTimeout(still);still=setTimeout(settle,160)},{passive:true});
function turn(by){var n=Math.max(0,Math.min(STOPS.length,at+by));scrollTo({top:s.getBoundingClientRect().top+scrollY+vh*(ph.matches?[0,.72,1.44,2.16]:[0,.55,.92,1.3])[n],behavior:'smooth'})}
/* laptops */
function aim(){var y=-s.getBoundingClientRect().top-innerHeight*A;to=Math.max(0,Math.min(1,span?y/span:0))*dist}
function draw(){var t='translate3d('+(-x)+'px,0,0)';tr.style.transform=end.style.transform=t; /* words never leave cut in half: the headline stands still and fades before the first picture reaches it, the ending fades in once it fits */
 h.style.opacity=x>room?0:1;h.style.transform=x>room?'translate3d('+(room-x)+'px,0,0)':'';end.style.opacity=x>=dist-tail+24?1:0; /* words are either there or gone, with a short fade between: stop anywhere and nothing rests as a ghost */
 figs.forEach(function(f,i){var l=pos[i][0]-x,c=(l+pos[i][1]/2)/w;f.classList.toggle('on',l<w*.72);f.querySelector('figcaption').style.opacity=l<6?0:'';f.querySelector('img').style.transform='translate3d('+(-Math.max(0,Math.min(1,(1.15-c)/1.3))*10.7).toFixed(2)+'%,0,0)'})}
function step(){if(small.matches){run=0;return}x+=(to-x)*.16;if(Math.abs(to-x)<.3)x=to;draw();run=x===to?0:requestAnimationFrame(step)}
addEventListener('scroll',function(){if(small.matches){if(vh)step1();return}aim();if(!run&&x!==to)run=requestAnimationFrame(step)},{passive:true});
addEventListener('resize',size);addEventListener('load',function(){w=0;size()});if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){w=0;size()});size();
/* a sideways swipe: the next picture on phones, the strip itself on a touch laptop */
var sx=0,sy=0,x0=0,side=0;box.addEventListener('touchstart',function(e){x0=sx=e.touches[0].clientX;sy=e.touches[0].clientY;side=0},{passive:true});
box.addEventListener('touchmove',function(e){var p=e.touches[0],dx=p.clientX-sx;if(!side)side=Math.abs(dx)>Math.abs(p.clientY-sy)?1:-1;if(side>0&&!small.matches){scrollBy({top:-dx*K,behavior:'instant'});sx=p.clientX}},{passive:true});
box.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-x0;if(side>0&&small.matches&&Math.abs(dx)>40)turn(dx<0?1:-1)},{passive:true});
/* keyboard: tabbing to the link brings you to the end of the walk */
s.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible')){box.scrollLeft=0;scrollTo({top:s.getBoundingClientRect().top+scrollY+(small.matches?vh*(STOPS[2]+.1):s.offsetHeight-2*innerHeight-2),behavior:'instant'})}});
})();
/* the school and the homes: pick an age or a size by tap, arrow keys or a swipe on the picture */
[].forEach.call(document.querySelectorAll('.ag'),function(g){var q=function(s){return [].slice.call(g.querySelectorAll(s))},b=q('.ag-t button'),im=q('.ag-i img'),tx=q('.ag-x>div'),p=g.querySelector('.ag-p'),want=Math.max(0,b.findIndex(function(x){return x.getAttribute('aria-pressed')==='true'})),n=want,told=false;
function go(k,f){if(k<0||k>=b.length||k===want)return;want=k;b.forEach(function(x,i){x.setAttribute('aria-pressed',i===k)});if(f)b[k].focus({preventScroll:true});
var i=im[k],put=function(){if(want!==k)return;n=k;im.forEach(function(x,m){x.classList.toggle('on',m===k)});tx.forEach(function(x,m){x.classList.toggle('on',m===k)})};i.loading='eager';i.decode?i.decode().then(put,put):put();
if(!told&&window.hwTrack){told=true;hwTrack(g.dataset.track||'school_age',{stage:k})}}
b.forEach(function(x,k){x.addEventListener('click',function(){go(k)})});
g.querySelector('.ag-t').addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();go((want+d+b.length)%b.length,true)}});
var x0=null,y0=0;p.addEventListener('touchstart',function(e){x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});
p.addEventListener('touchend',function(e){if(x0===null)return;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.5)go(want+(dx<0?1:-1))},{passive:true});
/* the other three pictures are ready before you ask */
if(window.IntersectionObserver){var o=new IntersectionObserver(function(e){if(e.some(function(x){return x.isIntersecting})){o.disconnect();im.forEach(function(x){x.loading='eager'})}},{rootMargin:'600px 0px'});o.observe(g)}});
