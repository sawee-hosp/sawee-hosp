/* ปุ่ม "เจ้าหน้าที่" กลาง ใช้ร่วมทุกหน้า · โรงพยาบาลสวี
 * ใส่ในหน้า: <script src="sawee-staff.js"></script>
 * หน้าใช้งาน: SaweeStaff.user / SaweeStaff.token / SaweeStaff.has('news') / SaweeStaff.api({...})
 *           SaweeStaff.on(fn) — เรียก fn(user|null) ทุกครั้งที่ login/logout (และทันทีตอนลงทะเบียน fn)
 *           SaweeStaff.open() — เปิดหน้าต่างเข้าสู่ระบบ
 */
(function () {
  const API = 'https://script.google.com/macros/s/AKfycbxiWhyIpHCDJEpqmBheRkdirF6KvMUs72AVNfEDQ8u03Q2m-1FBoILkYF-LsQIkeMTTEA/exec';
  const PN = { news: 'ประกาศ', ita: 'ITA', gallery: 'แกลลอรี่', dept: 'หน้าหน่วยงาน', feedback: 'เรื่องร้องเรียน', room: 'จองห้องประชุม', helpdesk: 'ระบบแจ้งซ่อม (ผู้ดูแล)' };
  const RN = { super: 'ผู้ดูแลสูงสุด', exec: 'ผู้บริหาร', dept: 'หน่วยงาน', staff: 'เจ้าหน้าที่' };
  const TTL = 6 * 3600 * 1000 - 60000;
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let TOK = '', USER = null, subs = [];
  try { const s = JSON.parse(LS('sawee_staff') || 'null'); if (s && s.exp > Date.now()) { TOK = s.token; USER = s.user; } } catch (e) {}

  /* ---------------- style ---------------- */
  const css = `
#ssBtn{display:inline-flex;align-items:center;gap:6px;font:600 14px/1 Prompt,Sarabun,sans-serif;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.55);background:rgba(255,255,255,.16);color:#fff;cursor:pointer;backdrop-filter:blur(6px);white-space:nowrap}
#ssBtn:hover{background:rgba(255,255,255,.28)}#ssBtn svg{width:16px;height:16px}
#ssBtn.fix{position:fixed;top:10px;right:10px;z-index:9990;background:#0d47a1;border-color:#0d47a1;box-shadow:0 4px 14px rgba(13,71,161,.3)}
#ssBtn.on{background:#fff;color:#0d47a1;border-color:#fff}#ssBtn.fix.on{border-color:#0d47a1}
#ssBtn .dot{width:8px;height:8px;border-radius:50%;background:#22c55e}
#ssMask{position:fixed;inset:0;background:rgba(10,25,60,.45);z-index:9999;display:none;align-items:flex-start;justify-content:center;padding:6vh 12px;overflow:auto}
#ssMask.on{display:flex}
#ssBox{background:#fff;border-radius:18px;width:100%;max-width:420px;padding:22px 22px 18px;box-shadow:0 20px 60px rgba(0,0,0,.25);font:15px/1.55 Sarabun,Prompt,sans-serif;color:#1e293b;animation:ssIn .2s ease}
#ssBox.wide{max-width:920px}
@keyframes ssIn{from{opacity:0;transform:translateY(10px)}to{opacity:1}}
#ssBox h3{margin:0 0 12px;font:700 19px Prompt,sans-serif;color:#0d47a1;display:flex;align-items:center;gap:8px}
#ssBox h3 .x{margin-left:auto;border:0;background:#f1f5f9;border-radius:50%;width:30px;height:30px;cursor:pointer;font-size:16px;color:#475569}
#ssBox label{display:block;font-size:13px;color:#475569;margin:10px 0 4px}
#ssBox input,#ssBox select{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font:15px Sarabun,sans-serif}
#ssBox input:focus,#ssBox select:focus{outline:2px solid #90caf9;border-color:#1565c0}
.ss-b{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;border-radius:10px;padding:10px 16px;font:600 14px Prompt,sans-serif;cursor:pointer;background:#1565c0;color:#fff}
.ss-b.alt{background:#eef4fb;color:#0d47a1}.ss-b.red{background:#fde8e8;color:#b91c1c}.ss-b.sm{padding:6px 10px;font-size:13px}.ss-b:disabled{opacity:.6}
.ss-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.ss-row .ss-b{flex:1}
.ss-msg{min-height:20px;font-size:13px;margin-top:8px}.ss-msg.err{color:#b91c1c}.ss-msg.ok{color:#15803d}
.ss-lnk{background:none;border:0;color:#1565c0;cursor:pointer;font:14px Sarabun,sans-serif;padding:0;margin-top:12px;text-decoration:underline}
.ss-me{background:#f5f9ff;border-radius:12px;padding:12px 14px;margin-bottom:6px}.ss-me b{font-size:16px}.ss-me small{display:block;color:#64748b}
.ss-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.ss-chip{font-size:12px;padding:2px 9px;border-radius:999px;background:#e3f2fd;color:#0d47a1}
.ss-menu{display:grid;gap:8px;margin-top:12px}.ss-menu .ss-b{justify-content:flex-start}
.ss-tabs{display:flex;gap:4px;border-bottom:1px solid #e2e8f0;margin-bottom:12px}.ss-tabs button{border:0;background:none;padding:8px 12px;font:600 14px Prompt,sans-serif;color:#64748b;cursor:pointer;border-bottom:3px solid transparent}
.ss-tabs button.on{color:#0d47a1;border-color:#1565c0}
.ss-tbl{width:100%;border-collapse:collapse;font-size:13.5px}.ss-tbl th,.ss-tbl td{padding:7px 6px;border-bottom:1px solid #eef2f7;text-align:left;vertical-align:top}
.ss-tbl th{color:#64748b;font-weight:600;background:#f8fafc;position:sticky;top:0}
.ss-tw{max-height:55vh;overflow:auto;border:1px solid #eef2f7;border-radius:10px}
.ss-tbl tr.off td{opacity:.45}.ss-tbl input[type=checkbox]{width:auto}
.ss-pc{display:flex;flex-wrap:wrap;gap:4px 10px}.ss-pc label{display:inline-flex;gap:4px;align-items:center;margin:0;font-size:12.5px;color:#334155}
.ss-hint{font-size:12.5px;color:#64748b;margin-top:6px}
@media(max-width:600px){#ssBtn .lbl{display:none}#ssBtn{padding:8px 10px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if (!window.__pwEye) { const pe = document.createElement('script'); pe.src = 'https://sawee-hosp.github.io/sawee-hosp/web/pw-eye.js'; document.head.appendChild(pe); }

  /* ---------------- ปุ่ม ---------------- */
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>';
  const btn = document.createElement('button'); btn.id = 'ssBtn'; btn.type = 'button';
  const mask = document.createElement('div'); mask.id = 'ssMask'; mask.innerHTML = '<div id="ssBox"></div>';
  const box = () => document.getElementById('ssBox');
  function mount() {
    const slot = document.querySelector('.sh-act') || document.querySelector('.sh-in');
    if (slot) slot.appendChild(btn); else { btn.classList.add('fix'); document.body.appendChild(btn); }
    document.body.appendChild(mask);
    mask.addEventListener('mousedown', e => { if (e.target === mask && !LOCK) close(); });
    paint();
  }
  function paint() {
    btn.classList.toggle('on', !!USER);
    btn.innerHTML = USER ? '<span class="dot"></span><span class="lbl">' + esc(first(USER.name || USER.username)) + '</span>' : ICON + '<span class="lbl">เจ้าหน้าที่</span>';
    btn.title = USER ? 'เข้าสู่ระบบแล้ว: ' + (USER.name || USER.username) : 'เจ้าหน้าที่';
  }
  const first = n => String(n).replace(/^(นาย|นางสาว|นาง|นพ\.|พญ\.|ทพ\.|ทพญ\.|ภก\.|ภญ\.|ดร\.)\s*/, '').split(/\s+/)[0];
  btn.onclick = () => USER ? menu() : login();

  /* ---------------- core ---------------- */
  async function api(o) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ token: TOK }, o)) }).then(r => r.json());
    if (r.relogin) { set(null); }
    return r;
  }
  function set(r) {
    if (r) { TOK = r.token; USER = r.user; LS('sawee_staff', JSON.stringify({ token: TOK, user: USER, exp: Date.now() + TTL })); }
    else { TOK = ''; USER = null; LS('sawee_staff', null); }
    paint(); subs.forEach(f => { try { f(USER); } catch (e) { console.error(e); } });
    window.dispatchEvent(new CustomEvent('sawee-staff', { detail: USER }));
  }
  const has = p => !!USER && (USER.role === 'super' || (USER.role === 'dept' && (p === 'dept' || p === 'feedback')) || String(USER.perms || '').split(',').indexOf(p) >= 0);
  function open() { mask.classList.add('on'); }
  function close() { mask.classList.remove('on'); box().classList.remove('wide'); }
  let LOCK = false;
  function view(title, html, wide, lock) {
    LOCK = !!lock;
    box().classList.toggle('wide', !!wide);
    box().innerHTML = '<h3>' + title + (lock ? '' : '<button class="x" type="button" aria-label="ปิด">✕</button></h3>') + (lock ? '</h3>' : '') + html;
    if (!lock) box().querySelector('.x').onclick = close;
    open();
  }
  const $ = id => document.getElementById(id);
  const msg = (id, t, ok) => { const m = $(id); if (m) { m.textContent = t || ''; m.className = 'ss-msg ' + (ok ? 'ok' : 'err'); } };
  async function busy(b, fn) { b.disabled = true; try { await fn(); } catch (e) { console.error(e); } b.disabled = false; }
  const pwErr = p => !p ? 'กรุณาตั้งรหัสผ่าน' : /[\u0E00-\u0E7F]/.test(p) ? 'รหัสผ่านห้ามมีตัวอักษรภาษาไทย (กรุณาเปลี่ยนแป้นพิมพ์เป็นภาษาอังกฤษ)' : '';
  const enter = (ids, fn) => ids.forEach(i => $(i).addEventListener('keydown', e => { if (e.key === 'Enter') fn(); }));

  /* ---------------- เข้าสู่ระบบ ---------------- */
  function login() {
    view('เข้าสู่ระบบ',
      '<label>อีเมล หรือชื่อผู้ใช้</label><input id="ssU" autocomplete="username">' +
      '<label>รหัสผ่าน</label><input id="ssP" type="password" autocomplete="current-password">' +
      '<div class="ss-row"><button class="ss-b" id="ssGo">เข้าสู่ระบบ</button></div><div class="ss-msg" id="ssM"></div>' +
      '<button class="ss-lnk" id="ssFg" type="button">ลืมรหัสผ่าน?</button>');
    $('ssU').focus(); $('ssFg').onclick = forgot;
    const go = () => busy($('ssGo'), async () => {
      msg('ssM', 'กำลังตรวจสอบ…', true);
      const r = await api({ action: 'login', username: $('ssU').value.trim(), password: $('ssP').value });
      if (!r.ok) return msg('ssM', r.err);
      if (r.setup) return joinForm(r.ticket, r.depts || [], r.username);
      set(r); close();
    });
    $('ssGo').onclick = go; enter(['ssU', 'ssP'], go);
  }

  /* ---------------- ลืมรหัสผ่าน: ส่งลิงก์ตั้งรหัสใหม่ทางอีเมล ---------------- */
  function forgot() {
    view('ลืมรหัสผ่าน',
      '<div class="ss-hint">กรอกอีเมลหรือชื่อผู้ใช้ ระบบจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปที่อีเมลที่ลงทะเบียนไว้ (ลิงก์ใช้ได้ 30 นาที)</div>' +
      '<label>อีเมล หรือชื่อผู้ใช้</label><input id="ssU" autocomplete="username">' +
      '<div class="ss-row"><button class="ss-b" id="ssGo">ส่งลิงก์ทางอีเมล</button><button class="ss-b alt" id="ssBk">กลับ</button></div><div class="ss-msg" id="ssM"></div>');
    $('ssU').focus(); $('ssBk').onclick = login;
    const go = () => busy($('ssGo'), async () => {
      const u = $('ssU').value.trim(); if (!u) return msg('ssM', 'กรุณากรอกอีเมลหรือชื่อผู้ใช้');
      msg('ssM', 'กำลังส่ง…', true);
      const r = await api({ action: 'resetReq', username: u, url: location.href.split('#')[0].replace(/[?&]sreset=[^&]*/, '') });
      if (!r.ok) return msg('ssM', r.err || 'ส่งไม่ได้');
      msg('ssM', 'ถ้าข้อมูลถูกต้อง ระบบส่งลิงก์ไปที่อีเมลแล้ว กรุณาเช็คกล่องจดหมาย (และโฟลเดอร์สแปม)', true);
    });
    $('ssGo').onclick = go; enter(['ssU'], go);
  }
  function resetForm(t) {
    view('ตั้งรหัสผ่านใหม่',
      '<label>รหัสผ่านใหม่ (ห้ามภาษาไทย)</label><input id="ssP1" type="password" autocomplete="new-password">' +
      '<label>ยืนยันรหัสผ่านใหม่</label><input id="ssP2" type="password" autocomplete="new-password">' +
      '<div class="ss-row"><button class="ss-b" id="ssGo">บันทึกรหัสผ่านใหม่</button></div><div class="ss-msg" id="ssM"></div>');
    $('ssP1').focus();
    const go = () => busy($('ssGo'), async () => {
      const a = $('ssP1').value, b = $('ssP2').value;
      if (pwErr(a)) return msg('ssM', pwErr(a));
      if (a !== b) return msg('ssM', 'รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      const r = await api({ action: 'resetDo', t, pw: a });
      if (!r.ok) return msg('ssM', r.err || 'ตั้งรหัสไม่ได้');
      history.replaceState(null, '', location.href.replace(/([?&])sreset=[^&#]*&?/, '$1').replace(/[?&](#|$)/, '$1'));
      msg('ssM', 'ตั้งรหัสผ่านใหม่แล้ว กรุณาเข้าสู่ระบบ', true); setTimeout(login, 1200);
    });
    $('ssGo').onclick = go; enter(['ssP1', 'ssP2'], go);
  }

  /* ---------------- ลงทะเบียน: 1) รหัส 2) ข้อมูล ---------------- */
  function joinCode() {
    view('ลงทะเบียนเจ้าหน้าที่',
      '<label>รหัสลงทะเบียน</label><input id="ssC" type="password" autocomplete="off">' +
      '<div class="ss-row"><button class="ss-b" id="ssGo">ถัดไป</button><button class="ss-b alt" id="ssBk">กลับ</button></div><div class="ss-msg" id="ssM"></div>');
    $('ssC').focus(); $('ssBk').onclick = login;
    const go = () => busy($('ssGo'), async () => {
      const r = await api({ action: 'joinCheck', code: $('ssC').value });
      if (!r.ok) return msg('ssM', r.err);
      joinForm(r.ticket, r.depts || []);
    });
    $('ssGo').onclick = go; enter(['ssC'], go);
  }
  function joinForm(ticket, depts, uname) {
    view('ตั้งค่าบัญชีก่อนใช้งาน',
      '<div class="ss-msg ok" style="margin:0 0 6px">เข้าใช้ครั้งแรก กรุณากรอกข้อมูลและตั้งรหัสผ่านใหม่ของท่านเอง</div>' +
      '<label>ชื่อ-นามสกุล *</label><input id="ssN" autocomplete="name" placeholder="เช่น นางสาวสวี ใจดี">' +
      '<label>อีเมล * (ใช้เข้าสู่ระบบ)</label><input id="ssE" type="email" autocomplete="email">' +
      '<label>หน่วยงาน</label><select id="ssD"><option value="">— เลือกหน่วยงาน —</option>' + depts.map(d => '<option value="' + esc(d.id) + '">' + esc(d.name) + '</option>').join('') + '</select>' +
      '<label>ตั้งรหัสผ่าน * (ห้ามภาษาไทย)</label><input id="ssP1" type="password" autocomplete="new-password">' +
      '<label>ยืนยันรหัสผ่าน *</label><input id="ssP2" type="password" autocomplete="new-password">' +
      '<div class="ss-row"><button class="ss-b" id="ssGo">บันทึกและเริ่มใช้งาน</button><button class="ss-b alt" id="ssCx">ยกเลิก</button></div><div class="ss-msg" id="ssM"></div>', false, true);
    $('ssN').focus();
    $('ssCx').onclick = () => { LOCK = false; close(); };
    $('ssGo').onclick = () => busy($('ssGo'), async () => {
      const n = $('ssN').value.trim(), e = $('ssE').value.trim(), p = $('ssP1').value;
      if (n.length < 4) return msg('ssM', 'กรุณากรอกชื่อ-นามสกุล');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return msg('ssM', 'กรุณากรอกอีเมลให้ถูกต้อง');
      if (pwErr(p)) return msg('ssM', pwErr(p));
      if (p !== $('ssP2').value) return msg('ssM', 'ยืนยันรหัสผ่านไม่ตรงกัน');
      msg('ssM', 'กำลังบันทึก…', true);
      const r = await api({ action: 'join', ticket, username: uname || '', name: n, email: e, dept: $('ssD').value, password: p });
      if (!r.ok) return msg('ssM', r.err);
      LOCK = false; set(r); menu('ตั้งค่าบัญชีเรียบร้อย ครั้งต่อไปเข้าด้วย ' + (r.user && r.user.username === (uname || '') ? 'ชื่อผู้ใช้ ' + uname + ' หรืออีเมล' : 'อีเมล') + ' และรหัสผ่านใหม่');
    });
  }

  /* ---------------- เมนูหลัง login ---------------- */
  function menu(note) {
    const perms = USER.role === 'super' ? ['ทุกระบบ'] : String(USER.perms || '').split(',').filter(Boolean).map(p => PN[p] || p);
    if (USER.role === 'dept') perms.push('หน้าหน่วยงาน');
    view('เจ้าหน้าที่',
      (note ? '<div class="ss-msg ok" style="margin:0 0 8px">' + esc(note) + '</div>' : '') +
      '<div class="ss-me"><b>' + esc(USER.name || USER.username) + '</b><small>' + esc(USER.email || USER.username) + ' · ' + esc(RN[USER.role] || USER.role) + '</small>' +
      '<div class="ss-chips">' + (perms.length ? perms.map(p => '<span class="ss-chip">' + esc(p) + '</span>').join('') : '<span class="ss-hint">ยังไม่มีสิทธิ์แก้ไข</span>') + '</div></div>' +
      '<div class="ss-menu">' +
      (USER.role === 'super' ? '<button class="ss-b alt" id="ssAd">👥 จัดการผู้ใช้ · รหัสลงทะเบียน · บันทึกการใช้งาน</button>' : '') +
      '<button class="ss-b alt" id="ssPf">✎ แก้ไขชื่อ / อีเมล</button>' +
      '<button class="ss-b alt" id="ssPw">🔑 เปลี่ยนรหัสผ่าน</button>' +
      '<button class="ss-b red" id="ssLo">ออกจากระบบ</button></div>');
    if ($('ssAd')) $('ssAd').onclick = () => admin('u');
    $('ssPf').onclick = profile; $('ssPw').onclick = pw;
    $('ssLo').onclick = () => { api({ action: 'logExt', act: 'logout' }).catch(() => {}); set(null); close(); };
  }
  function profile() {
    view('แก้ไขข้อมูล',
      '<label>ชื่อ-นามสกุล</label><input id="ssN" value="' + esc(USER.name || '') + '">' +
      '<label>อีเมล</label><input id="ssE" type="email" value="' + esc(USER.email || '') + '">' +
      '<div class="ss-row"><button class="ss-b" id="ssGo">บันทึก</button><button class="ss-b alt" id="ssBk">กลับ</button></div><div class="ss-msg" id="ssM"></div>');
    $('ssBk').onclick = () => menu();
    $('ssGo').onclick = () => busy($('ssGo'), async () => {
      const n = $('ssN').value.trim(), e = $('ssE').value.trim();
      if (n.length < 4) return msg('ssM', 'กรุณากรอกชื่อ-นามสกุล');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return msg('ssM', 'กรุณากรอกอีเมลให้ถูกต้อง');
      const r = await api({ action: 'profile', name: n, email: e });
      if (!r.ok) return msg('ssM', r.err);
      USER.name = n; USER.email = e; set({ token: TOK, user: USER }); menu('บันทึกแล้ว');
    });
  }
  function pw() {
    view('เปลี่ยนรหัสผ่าน',
      '<label>รหัสผ่านเดิม</label><input id="ssO" type="password" autocomplete="current-password">' +
      '<label>รหัสผ่านใหม่ (ห้ามภาษาไทย)</label><input id="ssP1" type="password" autocomplete="new-password">' +
      '<label>ยืนยันรหัสผ่านใหม่</label><input id="ssP2" type="password" autocomplete="new-password">' +
      '<div class="ss-row"><button class="ss-b" id="ssGo">บันทึก</button><button class="ss-b alt" id="ssBk">กลับ</button></div><div class="ss-msg" id="ssM"></div>');
    $('ssBk').onclick = () => menu();
    $('ssGo').onclick = () => busy($('ssGo'), async () => {
      if (pwErr($('ssP1').value)) return msg('ssM', pwErr($('ssP1').value));
      if ($('ssP1').value !== $('ssP2').value) return msg('ssM', 'ยืนยันรหัสผ่านไม่ตรงกัน');
      const r = await api({ action: 'password', old: $('ssO').value, pw: $('ssP1').value });
      if (!r.ok) return msg('ssM', r.err);
      menu('เปลี่ยนรหัสผ่านแล้ว');
    });
  }

  /* ---------------- ผู้ดูแลสูงสุด ---------------- */
  let AD = null;
  async function admin(tab) {
    view('จัดการระบบเจ้าหน้าที่', '<div class="ss-tabs"><button data-t="u">ผู้ใช้</button><button data-t="c">รหัสลงทะเบียน</button><button data-t="l">บันทึกการใช้งาน</button><button data-t="back">← กลับ</button></div><div id="ssA">กำลังโหลด…</div>', true);
    box().querySelectorAll('.ss-tabs button').forEach(b => { b.classList.toggle('on', b.dataset.t === tab); b.onclick = () => b.dataset.t === 'back' ? menu() : admin(b.dataset.t); });
    if (tab === 'l') return logs();
    const r = await api({ action: 'users' });
    if (!r.ok) { $('ssA').textContent = r.err || 'โหลดไม่สำเร็จ'; return; }
    AD = r;
    tab === 'c' ? code() : users();
  }
  function users() {
    const dn = {}; AD.depts.forEach(d => dn[d.id] = d.name);
    const L = AD.users.slice().sort((a, b) => String(b.created || '').localeCompare(String(a.created || '')));
    $('ssA').innerHTML = '<div class="ss-tw"><table class="ss-tbl"><thead><tr><th>ชื่อ / อีเมล</th><th>หน่วยงาน</th><th>ทีมคุณภาพ</th><th>ประเภท</th><th>สิทธิ์</th><th>ใช้งาน</th><th></th></tr></thead><tbody>' +
      L.map((u, i) => '<tr data-i="' + i + '" class="' + (u.active === 'no' ? 'off' : '') + '"><td><b>' + esc(u.name || u.username) + '</b><br><small>' + esc(u.email || u.username) + '</small><br><small style="color:#94a3b8">ล่าสุด ' + esc(u.last || '-') + '</small></td>' +
        '<td><select data-k="dept"><option value="">—</option>' + AD.depts.filter(d => d.kind !== 'team').map(d => '<option value="' + esc(d.id) + '"' + (d.id === u.dept ? ' selected' : '') + '>' + esc(d.name) + '</option>').join('') + '</select></td>' +
        '<td><div class="ss-pc">' + AD.depts.filter(d => d.kind === 'team').map(d => '<label title="' + esc(d.name) + '"><input type="checkbox" data-t="' + esc(d.id) + '"' + (String(u.teams || '').split(',').indexOf(d.id) >= 0 ? ' checked' : '') + '>' + esc(d.name.split(' ')[0]) + '</label>').join('') + '</div></td>' +
        '<td><select data-k="role">' + Object.keys(RN).map(k => '<option value="' + k + '"' + (k === u.role ? ' selected' : '') + '>' + RN[k] + '</option>').join('') + '</select></td>' +
        '<td><div class="ss-pc">' + AD.perms.map(p => '<label><input type="checkbox" data-p="' + p + '"' + (String(u.perms || '').split(',').indexOf(p) >= 0 ? ' checked' : '') + '>' + PN[p] + '</label>').join('') + '</div></td>' +
        '<td><input type="checkbox" data-k="active"' + (u.active === 'no' ? '' : ' checked') + '></td>' +
        '<td><button class="ss-b sm" data-sv>บันทึก</button><br><button class="ss-b sm alt" data-rp style="margin-top:4px">ตั้งรหัสใหม่</button></td></tr>').join('') +
      '</tbody></table></div><div class="ss-msg" id="ssM"></div><div class="ss-hint">ติ๊กทีมคุณภาพเพื่อให้แก้หน้าทีมนั้นได้ (ต้องมีสิทธิ์ "หน้าหน่วยงาน" ด้วย) · ผู้ดูแลสูงสุดมีสิทธิ์ทุกระบบโดยอัตโนมัติ · ยกเลิกช่อง "ใช้งาน" เพื่อปิดบัญชี (ไม่ลบประวัติ)</div>';
    $('ssA').querySelectorAll('tr[data-i]').forEach(tr => {
      const u = L[+tr.dataset.i];
      const save = (extra) => {
        const o = Object.assign({ username: u.username, name: u.name, email: u.email, dept: tr.querySelector('[data-k=dept]').value, role: tr.querySelector('[data-k=role]').value,
          active: tr.querySelector('[data-k=active]').checked ? 'yes' : 'no', perms: [...tr.querySelectorAll('[data-p]')].filter(c => c.checked).map(c => c.dataset.p).join(','), teams: [...tr.querySelectorAll('[data-t]')].filter(c => c.checked).map(c => c.dataset.t).join(',') }, extra || {});
        if (u.username === USER.username && (o.role !== 'super' || o.active === 'no')) return msg('ssM', 'เปลี่ยนสิทธิ์หรือปิดบัญชีของตัวเองไม่ได้');
        return api({ action: 'userSave', user: o }).then(r => { msg('ssM', r.ok ? 'บันทึก ' + (u.name || u.username) + ' แล้ว' : r.err, r.ok); if (r.ok) { Object.assign(u, o); delete u.password; tr.className = o.active === 'no' ? 'off' : ''; } });
      };
      tr.querySelector('[data-sv]').onclick = e => busy(e.target, () => save());
      tr.querySelector('[data-rp]').onclick = e => {
        const p = prompt('ตั้งรหัสผ่านใหม่ให้ ' + (u.name || u.username) + ' (ห้ามภาษาไทย)\nแจ้งรหัสนี้ให้เจ้าของบัญชีโดยตรง แล้วให้เปลี่ยนเองภายหลัง');
        if (p == null) return; if (pwErr(p)) return msg('ssM', pwErr(p));
        busy(e.target, () => save({ password: p }));
      };
    });
  }
  function code() {
    const jp = String(AD.joinPerms || '').split(',');
    $('ssA').innerHTML = '<div style="max-width:520px">' +
      '<label>รหัสลงทะเบียนใหม่ (ห้ามภาษาไทย)</label><div style="display:flex;gap:8px"><input id="ssC" autocomplete="off"><button class="ss-b alt" id="ssRnd" style="flex:none">สุ่ม</button></div>' +
      '<div class="ss-hint">เปลี่ยนแล้วรหัสเดิมใช้ลงทะเบียนไม่ได้ทันที (บัญชีที่ลงทะเบียนไปแล้วใช้งานได้ตามปกติ) · ระบบเก็บแบบเข้ารหัส จึงดูรหัสปัจจุบันย้อนหลังไม่ได้ ควรจดไว้</div>' +
      '<label style="margin-top:16px">สิทธิ์เริ่มต้นของผู้ลงทะเบียนใหม่</label><div class="ss-pc">' + AD.perms.map(p => '<label><input type="checkbox" data-p="' + p + '"' + (jp.indexOf(p) >= 0 ? ' checked' : '') + '>' + PN[p] + '</label>').join('') + '</div>' +
      '<div class="ss-hint">"หน้าหน่วยงาน" และ "เรื่องร้องเรียน" แก้ได้เฉพาะหน่วยงานที่ผู้ใช้เลือกตอนลงทะเบียน</div>' +
      '<div class="ss-row"><button class="ss-b" id="ssGo">บันทึก</button></div><div class="ss-msg" id="ssM"></div></div>';
    $('ssRnd').onclick = () => {
      const A = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', a = new Uint32Array(12); crypto.getRandomValues(a);
      $('ssC').value = [...a].map(n => A[n % A.length]).join('').replace(/(.{4})(?!$)/g, '$1-');
    };
    $('ssGo').onclick = () => busy($('ssGo'), async () => {
      const c = $('ssC').value.trim(), p = [...$('ssA').querySelectorAll('[data-p]')].filter(x => x.checked).map(x => x.dataset.p).join(',');
      if (c && c.length < 8) return msg('ssM', 'รหัสลงทะเบียนอย่างน้อย 8 ตัว');
      const r = await api({ action: 'codeSet', code: c, joinPerms: p });
      if (!r.ok) return msg('ssM', r.err);
      AD.joinPerms = p; msg('ssM', c ? 'บันทึกแล้ว — รหัสลงทะเบียนใหม่คือ ' + c : 'บันทึกสิทธิ์เริ่มต้นแล้ว', true);
    });
  }
  const AN = { login: 'เข้าสู่ระบบ', loginFail: 'เข้าสู่ระบบไม่สำเร็จ', logout: 'ออกจากระบบ', join: 'ลงทะเบียน', joinFail: 'รหัสลงทะเบียนผิด', codeSet: 'เปลี่ยนรหัสลงทะเบียน', joinPerms: 'เปลี่ยนสิทธิ์เริ่มต้น',
    userSave: 'แก้ไขผู้ใช้', password: 'เปลี่ยนรหัสผ่าน', profile: 'แก้ไขข้อมูลตัวเอง', cfgSave: 'ตั้งค่าระบบร้องเรียน', fbUpdate: 'อัปเดตเรื่องร้องเรียน',
    deptSave: 'แก้ข้อมูลหน่วยงาน', staffSave: 'แก้แผนผังบุคลากร', staffDel: 'ลบบุคลากร', docSave: 'บันทึกเอกสาร', docDel: 'ลบเอกสาร', upload: 'อัปโหลดไฟล์' };
  async function logs() {
    const r = await api({ action: 'logList' });
    if (!r.ok) { $('ssA').textContent = r.err || 'โหลดไม่สำเร็จ'; return; }
    const draw = () => {
      const q = ($('ssQ').value || '').toLowerCase();
      const L = r.items.filter(x => !q || [x.user, x.action, AN[x.action], x.target, x.detail].join(' ').toLowerCase().includes(q));
      $('ssLt').innerHTML = L.slice(0, 300).map(x => '<tr' + (/Fail/.test(x.action) ? ' style="color:#b91c1c"' : '') + '><td style="white-space:nowrap">' + esc(x.time) + '</td><td>' + esc(x.user) + '</td><td>' + esc(AN[x.action] || x.action) + '</td><td>' + esc(x.target) + '</td><td>' + esc(x.detail) + '</td></tr>').join('') || '<tr><td colspan="5">ไม่มีรายการ</td></tr>';
    };
    $('ssA').innerHTML = '<input id="ssQ" placeholder="ค้นหา ผู้ใช้ / การกระทำ / รายละเอียด" style="margin-bottom:8px"><div class="ss-tw"><table class="ss-tbl"><thead><tr><th>เวลา</th><th>ผู้ใช้</th><th>การกระทำ</th><th>เป้าหมาย</th><th>รายละเอียด</th></tr></thead><tbody id="ssLt"></tbody></table></div><div class="ss-hint">แสดง 500 รายการล่าสุด · รายการทั้งหมดอยู่ในชีต log</div>';
    $('ssQ').oninput = draw; draw();
  }

  /* ---------------- export ---------------- */
  window.SaweeStaff = {
    get user() { return USER; }, get token() { return TOK; }, has, api, open: () => USER ? menu() : login(),
    on(f) { subs.push(f); try { f(USER); } catch (e) { console.error(e); } },
    log(act, target, detail) { if (TOK) api({ action: 'logExt', act, target, detail }).catch(() => {}); }
  };
  if (/[?&]embed=1/.test(location.search)) return;
  const boot = () => { mount(); const t = new URLSearchParams(location.search).get('sreset'); if (t) resetForm(t); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  // ตรวจ token ยังใช้ได้ไหม (เช่นถูกปิดบัญชี/หมดอายุฝั่งเซิร์ฟเวอร์)
  if (TOK) api({ action: 'me' }).then(r => { if (r.ok && r.user) { USER = r.user; LS('sawee_staff', JSON.stringify({ token: TOK, user: USER, exp: JSON.parse(LS('sawee_staff') || '{}').exp || Date.now() + TTL })); paint(); } }).catch(() => {});
})();
