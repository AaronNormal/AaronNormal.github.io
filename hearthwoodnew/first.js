/* Every [data-map] link goes to the full map. */
(function(){var d=document;
d.addEventListener('click',function(e){var a=e.target.closest('a[data-map]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
var h=d.documentElement,go=function(){h.style.scrollBehavior='auto';if(location.hash==='#village')d.getElementById('village').scrollIntoView();else location.hash='village';requestAnimationFrame(function(){h.style.scrollBehavior=''})};
if(d.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)d.startViewTransition(go);else go();
if(window.hwTrack)hwTrack('map_link',{where:a.dataset.map})});
})();
