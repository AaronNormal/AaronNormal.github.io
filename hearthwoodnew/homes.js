/* a link to what the estate charge covers opens the list as well as going to it */
(function(){var c=document.getElementById('covers');if(!c)return;function o(){if(location.hash==='#covers')c.open=true}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href="#covers"]');if(a)c.open=true});addEventListener('hashchange',o);o()})();
