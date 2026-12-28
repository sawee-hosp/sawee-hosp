/* ปุ่มรูปตา แสดง/ซ่อนรหัสผ่าน — ใส่ได้ทุกหน้า: <script src="https://sawee-hosp.github.io/sawee-hosp/web/pw-eye.js"></script>
 * ทำงานกับช่อง password ทุกช่อง รวมถึงช่องที่สร้างขึ้นภายหลัง (เช่นในหน้าต่าง login) */
(function () {
  if (window.__pwEye) return; window.__pwEye = 1;
  const OPEN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const SHUT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
  const st = document.createElement('style');
  st.textContent = '.pw-eye-w{position:relative;display:block}.pw-eye-w>input{padding-right:42px!important;width:100%;box-sizing:border-box}' +
    '.pw-eye{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:none;padding:6px;cursor:pointer;color:#64748b;line-height:0;border-radius:8px}' +
    '.pw-eye:hover{color:#1565c0;background:rgba(21,101,192,.08)}input::-ms-reveal{display:none}';
  (document.head || document.documentElement).appendChild(st);
  function add(inp) {
    if (inp.dataset.pwEye) return; inp.dataset.pwEye = 1;
    const w = document.createElement('span'); w.className = 'pw-eye-w';
    const cs = getComputedStyle(inp), pw = inp.parentNode.clientWidth || 0, full = /100%/.test(inp.style.width) || (pw && inp.offsetWidth >= pw * .9) || cs.display === 'block';
    if (!full) { w.style.display = 'inline-block'; w.style.width = inp.offsetWidth ? inp.offsetWidth + 'px' : ''; }
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pw-eye'; b.tabIndex = -1;
    b.title = 'แสดงรหัสผ่าน'; b.setAttribute('aria-label', 'แสดงรหัสผ่าน'); b.innerHTML = OPEN;
    b.onmousedown = e => e.preventDefault();
    b.onclick = () => { const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; b.innerHTML = show ? SHUT : OPEN;
      b.title = show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'; inp.focus(); };
    w.appendChild(b);
  }
  const scan = r => (r.querySelectorAll ? r.querySelectorAll('input[type=password]') : []).forEach(add);
  const start = () => { scan(document); new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches && n.matches('input[type=password]')) add(n); else scan(n); } }))).observe(document.body, { childList: true, subtree: true }); };
  document.body ? start() : document.addEventListener('DOMContentLoaded', start);
})();
