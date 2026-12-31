/* Ideas Aaron approved on 31 Dec. Each part stands alone: if one fails, the section it replaces stays as it was. Loads before v.js, so v.js sees the new buttons. */
(function(){
var d=document,$=function(s,c){return(c||d).querySelector(s)},$$=function(s,c){return[].slice.call((c||d).querySelectorAll(s))};
function part(f){try{f()}catch(e){if(window.console)console.warn('ui31',e)}}
function make(t,o){var e=d.createElement(t);for(var k in o)e[k]=o[k];return e}
function press(b,k){b.forEach(function(x,i){x.setAttribute('aria-pressed',i===k)})}
/* a copy of a picture, keeping its sharp sizes */
function pic(i,sizes){var c=i.cloneNode();c.removeAttribute('class');c.removeAttribute('style');if(c.srcset)c.sizes=sizes;return c}
/* fetch hidden pictures just before they are needed */
function warm(box){if(!window.IntersectionObserver)return;var o=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;o.disconnect();$$('img',box).forEach(function(m){m.loading='eager'})},{rootMargin:'500px'});o.observe(box)}

/* phones: a solid bar in place of the floating button. It comes and goes by the same rules as that button. */
part(function(){var p=$('.btn.pin')||$('.pin');if(!p)return;var home=d.body.classList.contains('p-index'),b=make('nav',{id:'u-bar',innerHTML:'<a href="'+(home?'':'index.html')+'#cost">See prices</a><a href="#quiz" data-cta="sticky">Get your family brochure</a>'});b.setAttribute('aria-label','Quick links');p.after(b);
var c=$('.cbar');function f(){var k=p.classList;b.classList.toggle('on',k.contains('on')&&!k.contains('door')&&!(c&&c.classList.contains('on')&&!c.classList.contains('hold')))}
var o=new MutationObserver(f);o.observe(p,{attributes:true,attributeFilter:['class']});if(c)o.observe(c,{attributes:true,attributeFilter:['class']});f();d.documentElement.classList.add('u-b')});

/* homepage: a row of links under the menu showing where you are */
part(function(){var h=$('.bar');if(!h||!d.body.classList.contains('p-index'))return;
var L=[['school','School'],['homes','Homes'],['cost','Prices'],['where','Location'],['things','Things to do'],['village','The village'],['questions','Questions']].filter(function(l){return d.getElementById(l[0])});
var n=make('nav',{id:'u-jump',innerHTML:'<div>'+L.map(function(l){return'<a href="#'+l[0]+'">'+l[1]+'</a>'}).join('')+'</div>'});n.setAttribute('aria-label','On this page');h.after(n);
var a=$$('a',n),box=n.firstChild,last=-1,q=0,small=matchMedia('(max-width:760px)'),end=$('.eve');
function f(){q=0;var on=h.classList.contains('on'),b=on?h.offsetHeight:0,line=b+140,c=-1;L.forEach(function(l,i){if(d.getElementById(l[0]).getBoundingClientRect().top<=line)c=i});
n.style.top=b+'px';on=c>=0&&(small.matches?!end||end.getBoundingClientRect().top>innerHeight*.2:on);n.classList.toggle('on',on);n.inert=!on;
if(c!==last){last=c;a.forEach(function(x,i){i===c?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current')});if(c>=0)box.scrollLeft=a[c].offsetLeft-box.clientWidth/2+a[c].offsetWidth/2}}
function g(){q=q||requestAnimationFrame(f)}addEventListener('scroll',g,{passive:true});addEventListener('resize',g);new MutationObserver(g).observe(h,{attributes:true,attributeFilter:['class']});f()});

/* homepage: the questions, by topic */
part(function(){var s=$('body.p-index #questions');if(!s)return;var g=$('.qg',s),all=$$('details',s),T=[['The plan',/^(Where will Hearthwood|Who is behind|When will|What is Hearthwood|Does getting|What happens to my)/],['Homes and costs',/(cost to live|estate charge|sell our|freehold|affordable|broadband)/],['The school',/(Hearthwood School|school fees)/],['Village life',/./]];
var topic=all.map(function(e){var q=$('summary',e).textContent,k=0;while(!T[k][1].test(q))k++;return k});
var box=make('div',{id:'u-top'});box.setAttribute('role','group');box.setAttribute('aria-label','Choose a topic');
var b=T.map(function(t,i){var x=make('button',{type:'button',textContent:t[0]});x.onclick=function(){go(i)};box.append(x);return x});
function go(i){press(b,i);var first=true;all.forEach(function(e,k){var m=topic[k]===i;e.classList.toggle('u-no',!m);e.classList.toggle('u-1',m&&first);e.open=m&&first;if(m)first=false})}
var more=$('.qm',s),mb=$('.qm-b',s);if(more){$$('details',more).forEach(function(e){g.append(e)});more.remove()}if(mb)mb.remove();
$('h2',s).after(box);go(0)});

/* homes: three homes and what each would cost a month, in one table */
part(function(){var S=d.getElementById('sizes'),A=d.getElementById('account');if(!S||!A)return;
var st=$$('.pz-st',S),rows=$$('tbody tr',A),s=make('section',{className:'pz u-cmp'});s.dataset.n=2;s.append($('.pz-h',S).cloneNode(true));
var seg=make('div',{className:'u-seg'});seg.setAttribute('role','group');seg.setAttribute('aria-label','Choose a size');
var b=[3,4,5].map(function(n,i){var x=make('button',{type:'button',textContent:n+' bed'});x.onclick=function(){s.dataset.n=i+1;press(b,i)};seg.append(x);return x});press(b,1);
var t=make('table',{id:'account',innerHTML:'<caption class="pz-v">Size, price and monthly cost of each home</caption><col><col><col><col><thead><tr><td></td></tr></thead><tbody></tbody>'});
st.forEach(function(a,i){var h=make('th',{scope:'col',className:'c'+(i+1)});h.append(pic($('img',a),'(max-width:760px) 100vw, 330px'),make('b',{textContent:$('h3',a).textContent}),make('span',{textContent:$('p',a).textContent}));$('thead tr',t).append(h)});
rows.forEach(function(r,k){var w=make('tr',{className:k===rows.length-1?'u-sum':''});[].forEach.call(r.children,function(c,i){var e=c.cloneNode(true);if(i)e.className='c'+i;w.append(e)});$('tbody',t).append(w)});
s.append(seg,t,$('.pz-s',A).cloneNode(true),$('.pz-a',A).cloneNode(true));A.remove();S.replaceWith(s);s.id='sizes';warm(s)});

/* homes: all five designs at once */
part(function(){var c=$('.a56d');if(!c)return;var f=$$('figure',c),v=make('div',{id:'u-des'}),big=pic($('img',f[0]),'(max-width:760px) 100vw, 820px'),cap=make('p',{className:'u-cap'}),ul=make('ul'),want=0;cap.setAttribute('aria-live','polite');v.append(big,cap,ul);
var b=f.map(function(x,k){var li=make('li'),y=make('button',{type:'button'}),m=pic($('img',x),'112px'),w=make('span',{innerHTML:$('figcaption',x).innerHTML});m.alt='';y.append(m,w);y.onclick=function(){go(k)};li.append(y);ul.append(li);return y});
function go(k){want=k;press(b,k);cap.innerHTML=$('figcaption',f[k]).innerHTML;var i=pic($('img',f[k]),big.sizes);i.loading='eager';function put(){if(want===k){big.replaceWith(i);big=i}}i.decode?i.decode().then(put,put):put()}
press(b,0);cap.innerHTML=$('figcaption',f[0]).innerHTML;c.replaceWith(v)});

/* school: fees by age */
part(function(){var L=$('#fees .pz-sts');if(!L)return;var a=$$('.pz-st',L),g=['Age 4 to 7','Age 7 to 11','Age 11 to 16','Age 16 to 18'];if(a.length!==4)return;var v=make('div',{id:'u-age'});
var r=a.map(function(x,i){var e=make('div',{className:'r'}),y=make('button',{type:'button'}),w=make('div',{className:'d',id:'ua'+i}),h=make('h3');
y.setAttribute('aria-controls','ua'+i);y.append(make('b',{textContent:g[i]}),make('em',{textContent:$('.pz-f b',x).textContent+' a year'}),make('i',{textContent:$('h3',x).textContent+', '+$('.pz-y',x).textContent}),make('i',{textContent:$('.pz-m',x).textContent.replace(', including VAT','')}));y.onclick=function(){go(i)};
w.append(pic($('img',x),'(max-width:760px) 100vw, 640px'),make('p',{textContent:$('div>p:not([class])',x).textContent}));h.append(y);e.append(h,w);v.append(e);return e});
function go(k){r.forEach(function(x,i){x.classList.toggle('on',i===k);$('button',x).setAttribute('aria-expanded',i===k)})}go(0);
$('#fees .pz-h h2').textContent='How old is your child?';$('#fees .pz-h p').textContent='Pick a stage to see what it would be like. Fees are for each child, and include VAT.';L.replaceWith(v);warm(v)});

/* homepage: open a room full screen */
part(function(){var r=$('[aria-label="Rooms in the homes"]');if(!r||!window.HTMLDialogElement)return;var f=$$('figure',r),v=make('dialog',{id:'u-view'}),n=0;v.setAttribute('aria-label','Rooms in the homes');
v.innerHTML='<header><span></span><button type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><img alt=""><footer><button type="button" aria-label="Previous picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><p aria-live="polite"></p><button type="button" aria-label="Next picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></footer>';d.body.append(v);
function go(k){n=(k+f.length)%f.length;var i=pic($('img',f[n]),'100vw');i.loading='eager';v.children[1].replaceWith(i);$('p',v).textContent=$('figcaption',f[n]).textContent;$('span',v).textContent=(n+1)+' of '+f.length}
var b=$$('button',v),x0=null;b[0].onclick=function(){v.close()};b[1].onclick=function(){go(n-1)};b[2].onclick=function(){go(n+1)};
v.addEventListener('keydown',function(e){if(e.key==='ArrowRight')go(n+1);if(e.key==='ArrowLeft')go(n-1)});
v.addEventListener('touchstart',function(e){x0=e.touches.length===1?e.touches[0].clientX:null},{passive:true});v.addEventListener('touchend',function(e){if(x0===null||(window.visualViewport&&visualViewport.scale>1.05))return;var m=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(m)>50)go(n+(m<0?1:-1))},{passive:true});
f.forEach(function(x,k){var i=$('img',x),o=make('button',{type:'button',className:'u-op'});o.setAttribute('aria-label','Open picture: '+$('figcaption',x).textContent);i.before(o);o.append(i);o.onclick=function(){go(k);v.showModal()}})});
})();
