/* sawee-menu.js — มือถือ: แตะหัวข้อเมนูเพื่อกาง แตะซ้ำเพื่อยุบ (เว็บ รพ.สวี) */
(function(){
  var mq = window.matchMedia('(max-width: 980px)');
  document.documentElement.classList.add('jsmenu');
  function closeAll(except){
    var o = document.querySelectorAll('#mainmenu li.parent.open');
    for (var i=0;i<o.length;i++){ if(!except || !o[i].contains(except)) o[i].classList.remove('open'); }
  }
  document.addEventListener('click', function(e){
    if(!mq.matches) return;
    var a = e.target.closest ? e.target.closest('#mainmenu li.parent > a') : null;
    if(!a){ if(!e.target.closest || !e.target.closest('#mainmenu')) closeAll(); return; }
    var li = a.parentNode, h = a.getAttribute('href');
    if(h && h.indexOf('javascript')!==0 && h!=='#') return;   // ลิงก์จริง ปล่อยให้เปิดหน้า
    e.preventDefault();
    var wasOpen = li.classList.contains('open');
    closeAll(li);
    // ปิดพี่น้องในระดับเดียวกัน
    var sib = li.parentNode.children;
    for (var i=0;i<sib.length;i++){ if(sib[i]!==li){ sib[i].classList.remove('open'); var d=sib[i].querySelectorAll('.open'); for(var j=0;j<d.length;j++) d[j].classList.remove('open'); } }
    if(wasOpen){ li.classList.remove('open'); var d2=li.querySelectorAll('.open'); for(var k=0;k<d2.length;k++) d2[k].classList.remove('open'); a.blur(); }
    else li.classList.add('open');
  }, true);
})();
