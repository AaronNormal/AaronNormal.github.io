/* Ideas Aaron approved on 31 Dec. Each part stands alone: if one fails, the section it replaces stays as it was. */
(function(){
function part(f){try{f()}catch(e){if(window.console)console.warn("ui31",e)}}
function pic(i,z){var c=i.cloneNode();c.removeAttribute("class");c.sizes=z;return c.outerHTML}
/* dates */
part(function(){var b=document.querySelector('#dates .dx-t>.nb');if(b)document.querySelector('#dates ol li').append(b)});
/* farm */
part(function(){var o=document.querySelector('#woods .hp-l'),i=o.querySelectorAll('img'),h=o.querySelectorAll('h3'),p=o.querySelectorAll('p'),d=document.createElement('div');d.id='u-fm';[0,1].forEach(function(k){var e=document.createElement('div'),m=i[k].cloneNode();m.className='';m.sizes='60vw';if(k)m.style.objectPosition='50% 30%';e.append(m,h[k].cloneNode(true),p[k].cloneNode(true));d.append(e)});var n=p[2].cloneNode(true);n.className='n';d.append(n);o.replaceWith(d)});
/* map */
part(function(){var b=[].slice.call(document.querySelectorAll('.mpx-m button')),d=document.createElement('div');d.id='u-pl';d.setAttribute('role','group');d.setAttribute('aria-label','Places on the map');
b.forEach(function(x,i){var y=document.createElement('button');y.type='button';y.textContent=x.textContent;y.setAttribute('aria-pressed',i===0);y.onclick=function(){x.click()};d.append(y);x.addEventListener('click',function(){[].forEach.call(d.children,function(z,k){z.setAttribute('aria-pressed',k===i)});d.scrollTo({left:y.offsetLeft-d.offsetLeft-d.clientWidth/2+y.offsetWidth/2,behavior:'smooth'})})});document.querySelector('.mpx-s').after(d)});
/* menu */
part(function(){var a=[].slice.call(document.querySelectorAll('.nh .nv a[href^="#"]:not(.nv-j)')),z=['what','woods','heritage','food','year','map','membership','dates','questions'],own={what:'#what',woods:'#what',heritage:'#what',map:'#map',membership:'#membership',dates:'#membership'};
function f(){var c=null;z.forEach(function(i){var e=document.getElementById(i);if(e&&e.getBoundingClientRect().top<=innerHeight*.35)c=i});a.forEach(function(x){own[c]===x.getAttribute('href')?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current')})}addEventListener('scroll',f,{passive:true});f()});
/* price */
part(function(){var n=document.querySelector('#membership .mb-n'),p=n.querySelector('.mb-p'),t=n.querySelector('.mb-s'),d=document.createElement('div');d.id='u-pr';d.innerHTML='<div class="g" role="group" aria-label="How to pay"><button type="button">Pay once</button><button type="button">Six payments</button></div>';n.before(d);var b=d.querySelectorAll('button');n.setAttribute('aria-live','polite');
function go(k){b.forEach(function(x,i){x.setAttribute('aria-pressed',i===k)});p.textContent=k?'6 × £220':'£1,320';t.textContent=k?'to join. That’s £1,320 in all, the same as paying once':'to join, paid once'}b.forEach(function(x,k){x.onclick=function(){go(k)}});go(1)});
/* who */
part(function(){var y='<svg viewBox="0 0 24 24" role="img" aria-label="Yes"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',R=[['The Lucky Pheasant',y,y],['The farm shop',y,y],['The Christmas market',y,y],['The country show','With a ticket','With a ticket'],['Over 1,400 acres to explore',y,0],['The woods and treehouses',y,0],['The farm and its animals',y,0],['The gardens and the green',y,0]],d=document.createElement('div');d.id='u-who';
d.innerHTML='<table><col><col><col><thead><tr><th scope="col">Where you can go</th><th scope="col">Families who join</th><th scope="col">Everyone</th></tr></thead><tbody>'+R.map(function(r){return'<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td class="x">'+(r[2]||'<span role="img" aria-label="No">–</span>')+'</td></tr>'}).join('')+'</tbody></table><p>Families who join get first call on the big days.</p><p>Paid for separately: food and drink, classes and activities, rooms at The Lucky Pheasant and some events.</p>';document.querySelector('#membership .mb-l').replaceWith(d)});
/* year */
part(function(){var u=document.querySelector('#year>ul'),L=['.y1','.y2','.y3','.y4'].map(function(q){var l=u.querySelector(q),i=l.querySelector('img');return{i:i,h:l.querySelector('h3').textContent,p:l.querySelector('p').textContent}});
var e=document.createElement('div'),c=document.createElement('div'),q=document.createElement('div');e.id='u-ex';c.id='u-cp';q.id='u-sq';
var SZ='(max-width:699px) 46vw, 60vw';e.innerHTML=L.map(function(x){return'<button type="button" aria-label="'+x.h+'">'+pic(x.i,SZ)+'</button>'}).join('');c.innerHTML=L.map(function(x){return'<div><h3>'+x.h+'</h3><p>'+x.p+'</p></div>'}).join('');q.innerHTML=L.map(function(x){return'<div>'+pic(x.i,SZ)+'<h3>'+x.h+'</h3><p>'+x.p+'</p></div>'}).join('');u.replaceWith(e,c,q);
var b=e.querySelectorAll('button');function go(k){b.forEach(function(x,n){x.setAttribute('aria-pressed',n===k);c.children[n].classList.toggle('on',n===k)})}b.forEach(function(x,k){x.onclick=x.onmouseenter=x.onfocus=function(){go(k)}});go(1)});
})();
