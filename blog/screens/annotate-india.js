// 인도 e-Visa / e-Arrival 공식 사이트 작성 방법 캡처 (예시 정보만 입력, 캡차·제출·결제 안 함)
const { chromium } = require('playwright');
const OUT = '/home/user/card-news/blog/screens/';
const SHOW = (p, keys) => p.evaluate(g => document.querySelectorAll('[data-k]').forEach(e => e.style.visibility = g.includes(e.dataset.k) ? 'visible' : 'hidden'), keys);

// 브라우저 안에서 쓰는 주석 도구
const INSTALL = () => {
  if (window.__ann) return;
  const css = document.createElement('style');
  css.textContent = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1.25 'Noto Sans CJK KR',sans-serif;padding:5px 8px;border-radius:6px;white-space:nowrap;z-index:99999;letter-spacing:-.3px;box-shadow:0 1px 3px rgba(0,0,0,.25)}
  .ann-u{position:absolute;height:3px;background:#e1141e;z-index:99999}
  .ann-box{position:absolute;border:3px solid #e1141e;border-radius:8px;z-index:99999;pointer-events:none}`;
  document.head.appendChild(css);
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; };
  const add = (k, cls, st, txt) => { const d = document.createElement('div'); d.className = cls; d.dataset.k = k; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
  const visible = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const findLabel = (txt, root) => {
    const c = [...(root || document).querySelectorAll('label,td,th,p,span,div,b,strong,h1,h2,h3,h4,h5,h6')].filter(e => visible(e) && (e.innerText || '').trim().replace(/\s+/g, ' ').startsWith(txt));
    const d = c.filter(e => !c.some(o => o !== e && e.contains(o))); d.sort((a, b) => a.innerText.length - b.innerText.length); return d[0];
  };
  const ctrlAfter = el => [...document.querySelectorAll('input:not([type=hidden]),select,textarea,button,.react-select__control,[class*=-control]')].filter(visible).find(c => el.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING && !el.contains(c));
  window.__ann = {
    R, add, findLabel, ctrlAfter,
    // k: key, txt: label text on page, pill: 한글 설명, mode: in|below|right|after|box|none
    mark(k, txt, pill, mode, opt = {}) {
      const el = typeof txt === 'string' ? findLabel(txt, opt.root) : txt; if (!el) return null;
      const rg = document.createRange();
      const tn = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      if (tn && mode !== 'box') { const tx = tn.textContent; const a = tx.length - tx.trimStart().length; rg.setStart(tn, a); rg.setEnd(tn, tx.trimEnd().length); } else rg.selectNodeContents(el);
      const rects = [...rg.getClientRects()].filter(r => r.width > 4 && r.width < 400);
      const er = el.getBoundingClientRect(); if (mode !== 'box') for (const r of rects) { const rr = Math.min(r.right, er.right); add(k, 'ann-u', { left: r.left + scrollX + 'px', top: r.bottom + scrollY + 1 + 'px', width: Math.max(8, rr - r.left) + 'px' }); }
      const out = { t: R(el).t, b: R(el).b };
      if (mode === 'none') return out;
      if (mode === 'box') { const r = R(el); add(k, 'ann-box', { left: r.l - 5 + 'px', top: r.t - 5 + 'px', width: r.w + 4 + 'px', height: r.h + 4 + 'px' }); }
      const pl = add(k, 'ann-p', {}, pill); const pw = pl.offsetWidth, ph = pl.offsetHeight;
      const c = opt.ctrl ? document.querySelector(opt.ctrl) : ctrlAfter(el); const cr = c ? R(c) : R(el);
      let L, T;
      if (mode === 'in') { L = cr.r - pw - (opt.dx ?? (c && c.tagName === 'SELECT' ? 30 : 8)); T = cr.t + (cr.h - ph) / 2; }
      else if (mode === 'below') { L = Math.min(cr.r, document.documentElement.clientWidth - 6) - pw; T = cr.b + 5; }
      else if (mode === 'after') { L = cr.r + 6; T = cr.t + (cr.h - ph) / 2; }
      else if (mode === 'right') { const last = rects[rects.length - 1]; L = last.right + scrollX + 10; T = last.top + scrollY + (last.height - ph) / 2; }
      else if (mode === 'box') { const r = R(el); L = opt.L ?? (r.r - pw); T = opt.T ?? (r.b + 8); }
      if (opt.L != null && mode !== 'box') L = opt.L; if (opt.dy) T += opt.dy;
      L = Math.max(4, Math.min(L, document.documentElement.clientWidth - pw - 4));
      Object.assign(pl.style, { left: L + 'px', top: T + 'px' });
      out.b = Math.max(out.b, cr.b, T + ph); return out;
    },
  };
};

(async () => {
  const b = await chromium.launch();
  // ---------- 1) 공식 첫 화면 ----------
  {
    const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, hasTouch: true, locale: 'en-US' });
    const p = await ctx.newPage();
    await p.goto('https://indianvisaonline.gov.in/', { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(2500);
    await p.evaluate(INSTALL);
    const r = await p.evaluate(() => {
      const A = window.__ann;
      const ev = [...document.querySelectorAll('a,div')].filter(e => /For eVisa by Bureau of Immigration/.test(e.innerText || '')).sort((a, b) => a.innerText.length - b.innerText.length)[0];
      const vo = [...document.querySelectorAll('a,div')].filter(e => /Visa on Arrival for the nationals/.test(e.innerText || '')).sort((a, b) => a.innerText.length - b.innerText.length)[0];
      const box = (k, el, t) => { let x = el; while (x.parentElement && A.R(x).h < 150) x = x.parentElement; const r = A.R(x); A.add(k, 'ann-box', { left: r.l - 2 + 'px', top: r.t - 2 + 'px', width: r.w - 2 + 'px', height: r.h - 2 + 'px' }); const pl = A.add(k, 'ann-p', {}, t); Object.assign(pl.style, { left: r.r - pl.offsetWidth - 10 + 'px', top: r.b - pl.offsetHeight - 10 + 'px' }); return r; };
      const a = box('ev', ev, '전자비자(e-Visa) 신청은 여기');
      const c = box('vo', vo, '한국인 도착비자 안내 (지정 공항 6곳)');
      return { b: c.b + 16 };
    });
    await p.screenshot({ path: OUT + 'india-01.png', fullPage: true, clip: { x: 0, y: 0, width: 430, height: r.b } });
    await ctx.close();
  }
  // ---------- 2~4) e-Visa 신청 화면 ----------
  {
    const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, hasTouch: true, locale: 'en-US' });
    const p = await ctx.newPage();
    await p.goto('https://indianvisaonline.gov.in/evisa/tvoa.html', { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(1500);
    await p.evaluate(INSTALL);
    const t = await p.evaluate(() => {
      const A = window.__ann; const tile = s => [...document.querySelectorAll('a')].find(a => a.innerText.replace(/\s+/g, ' ').trim().startsWith(s));
      const one = (k, s, txt) => { const a = tile(s); const r = A.R(a); A.add(k, 'ann-box', { left: r.l - 4 + 'px', top: r.t - 4 + 'px', width: r.w + 2 + 'px', height: r.h + 2 + 'px' }); const pl = A.add(k, 'ann-p', {}, txt); Object.assign(pl.style, { left: r.l + 10 + 'px', top: r.t + 8 + 'px' }); return r; };
      const s = one('a', 'Sample e-Visa Application', '신청서 견본(PDF)');
      one('b', 'Apply here for e-visa', '새로 신청하기');
      one('c', 'Complete Partially', '저장해 둔 신청서 이어서 작성');
      one('d', 'Verify Payment', '결제 확인·미결제 건 결제');
      const e = one('e', 'Check your Visa Status', '승인(GRANTED) 여부 확인');
      return { t: s.t - 16, b: e.b + 14 };
    });
    await p.screenshot({ path: OUT + 'india-02.png', fullPage: true, clip: { x: 0, y: t.t, width: 430, height: t.b - t.t } });
    // 신청 시작 → 첫 질문 팝업
    await p.getByText('Apply here for e-visa').click(); await p.waitForLoadState('networkidle'); await p.waitForTimeout(2000);
    // 팝업이 화면보다 넓게 고정돼 있어 휴대폰 폭에 맞게만 조정 (내용은 그대로)
    await p.addStyleTag({ content: '.ui-dialog{width:418px!important;left:6px!important;max-width:418px!important}.ui-dialog .row{width:auto!important;margin:0!important}.ui-dialog [class*=col-]{width:auto!important;float:none!important;max-width:none!important;flex:none!important}.ui-dialog input[type=text],.ui-dialog select{width:100%!important;max-width:380px}' });
    await p.fill('#gate_passport', 'M00000000');
    await p.selectOption('#gate_nationality', { label: 'REPUBLIC OF KOREA' });
    await p.fill('#gate_name', 'HONG GILDONG');
    await p.click('#startQuestionsBtn'); await p.waitForTimeout(2000);
    await p.evaluate(INSTALL);
    const g = await p.evaluate(() => {
      const A = window.__ann;
      A.mark('g', 'Passport No', '여권 번호', 'in', { ctrl: '#gate_passport' });
      A.mark('g', 'Select Country/Region', '국적: REPUBLIC OF KOREA', 'in', { ctrl: '#gate_nationality', dx: 26 });
      A.mark('g', 'Name as in passport', '여권 영문 이름 (성 이름)', 'in', { ctrl: '#gate_name' });
      const no = [...document.querySelectorAll('input[name=q1]')].pop();
      const lab = no.closest('label') || no.parentElement; const r = A.R(lab);
      A.add('g', 'ann-box', { left: r.l - 6 + 'px', top: r.t - 5 + 'px', width: r.w + 8 + 'px', height: r.h + 6 + 'px' });
      const pl = A.add('g', 'ann-p', {}, '해당 없으면 No 선택'); Object.assign(pl.style, { left: r.r + 10 + 'px', top: r.t + (r.h - pl.offsetHeight) / 2 + 'px' });
      const m = A.R(document.querySelector('#gate_passport').closest('.ui-dialog'));
      return { t: Math.max(0, m.t - 8), b: m.b + 10 };
    });
    await p.screenshot({ path: OUT + 'india-03.png', fullPage: true, clip: { x: 0, y: g.t, width: 430, height: g.b - g.t } });
    await p.evaluate(() => document.querySelectorAll('[data-k]').forEach(e => e.remove()));
    // No 선택 → 본 신청 화면
    await p.locator('input[name=q1]').last().check(); await p.waitForTimeout(2000);
    await p.selectOption('#nationality_id', { label: 'REPUBLIC OF KOREA' }); await p.waitForTimeout(1500);
    await p.locator('.ui-dialog button:visible').filter({ hasText: 'Ok' }).first().click().catch(() => {}); await p.waitForTimeout(1000);
    await p.selectOption('#ppt_type_id', { value: '1' });
    const portSel = '#missioncode_id';
    await p.selectOption(portSel, { label: 'DELHI AIRPORT' }).catch(e => console.log('port', e.message.slice(0, 60)));
    const purp = await p.evaluate(() => { const s = document.querySelector('#visaPurposeDropdown'); const o = [...s.options].find(o => o.value === '251'); s.value = o.value; if (window.jQuery) jQuery(s).trigger('chosen:updated').trigger('change'); return o.text; });
    console.log('purpose:', purp);
    for (const [s, v] of [['#dob_id', '01/01/1990'], ['#email_id', 'sample@example.com'], ['#email_re_id', 'sample@example.com'], ['#jouryney_id', '20/01/2027']]) {
      await p.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; }, [s, v]);
    }
    await p.waitForTimeout(500);
    await p.evaluate(() => { document.querySelectorAll('.ui-datepicker,#ui-datepicker-div').forEach(e => e.style.display = 'none'); document.querySelectorAll('.ui-widget-overlay').forEach(e => e.remove()); });
    await p.evaluate(INSTALL);
    const f = await p.evaluate((portSel) => {
      const A = window.__ann;
      A.mark('f', 'Nationality/Re', '한국 선택', 'after', { ctrl: '#nationality_id' });
      A.mark('f', 'Passport', '일반여권(ORDINARY)', 'after', { ctrl: '#ppt_type_id' });
      A.mark('f', 'Port Of', '도착 공항', 'after', { ctrl: portSel });
      A.mark('f', 'Date of Birth', '생년월일 (일/월/년)', 'after', { ctrl: '#dob_id' });
      A.mark('f', 'Email ID', '이메일', 'after', { ctrl: '#email_id' });
      A.mark('f', 'Re-enter', '이메일 다시 입력', 'after', { ctrl: '#email_re_id' });
      const ch = document.querySelector('#visaPurposeDropdown_chosen, .chosen-container');
      const vi = A.mark('f', 'Visiting India', '방문 목적 선택', 'none'); { const cr = A.R(ch); const pl = A.add('f', 'ann-p', {}, '방문 목적·비자 종류 선택'); Object.assign(pl.style, { left: 430 - pl.offsetWidth - 4 + 'px', top: cr.b + 4 + 'px' }); }
      A.mark('f', 'Expected', '도착 예정일 (일/월/년)', 'after', { ctrl: '#jouryney_id' });
      A.mark('f', 'Please enter', '그림 글자 입력', 'after', { ctrl: '#captcha' });
      const cb = document.querySelector('#read_instructions_check'); const c = A.R(cb);
      A.add('f', 'ann-box', { left: c.l - 6 + 'px', top: c.t - 6 + 'px', width: c.w + 8 + 'px', height: c.h + 8 + 'px' });
      const btn = [...document.querySelectorAll('input[type=button],button')].find(x => (x.value || x.innerText).trim() === 'Continue' && x.offsetParent && x.id !== 'startQuestionsBtn');
      const br = A.R(btn); A.add('f', 'ann-box', { left: br.l - 5 + 'px', top: br.t - 5 + 'px', width: br.w + 4 + 'px', height: br.h + 4 + 'px' });
      const pl = A.add('f', 'ann-p', {}, '체크 후 Continue'); Object.assign(pl.style, { left: br.r + 10 + 'px', top: br.t + (br.h - pl.offsetHeight) / 2 + 'px' });
      const top = A.R(document.querySelector('#nationality_id')).t - 24;
      return { t: top, b: br.b + 16 };
    }, portSel);
    await p.screenshot({ path: OUT + 'india-04.png', fullPage: true, clip: { x: 0, y: f.t, width: 430, height: f.b - f.t } });
    await ctx.close();
  }
  // ---------- 5~7) e-Arrival 카드 ----------
  {
    const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'en-US' });
    const p = await ctx.newPage();
    await p.goto('https://indianvisaonline.gov.in/earrival/', { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(2500);
    const sels = p.locator('select');
    await p.fill('#name', 'HONG GILDONG');
    // 국적: 두 번째 select (첫 번째는 Quick Fill)
    const natOpts = await sels.nth(1).locator('option').allTextContents();
    const kr = natOpts.find(x => /KOREA.*SOUTH|SOUTH KOREA|REPUBLIC OF KOREA|^KOREA/i.test(x) && !/NORTH|DEMOCRATIC|DPR/i.test(x));
    console.log('KR option:', kr);
    if (kr) await sels.nth(1).selectOption({ label: kr });
    await p.fill('#passportNumber', 'M00000000');
    await sels.nth(2).selectOption({ label: 'TOURIST' }).catch(e => console.log('purpose', e.message.slice(0, 80)));
    // 도착일 (달력 입력칸)
    const dInput = p.locator('input[placeholder="Select Date"]');
    await dInput.click().catch(() => {}); await dInput.fill('20/01/2027').catch(() => {}); await p.keyboard.press('Enter').catch(() => {}); await p.waitForTimeout(500);
    await p.mouse.click(5, 5).catch(() => {});
    // 최근 6일 방문국
    const rs = p.locator('#react-select-2-input');
    await rs.click({ force: true }).catch(() => {}); await rs.fill('KOREA').catch(() => {}); await p.waitForTimeout(800);
    const opt = p.locator('[class*=option]').filter({ hasText: /KOREA/i }).filter({ hasNotText: /NORTH|DEMOCRATIC|DPR/i });
    if (await opt.count()) await opt.first().click(); else await p.keyboard.press('Escape');
    await p.fill('#indiaAddress', 'SAMPLE HOTEL, CONNAUGHT PLACE');
    const stOpts = await sels.nth(3).locator('option').allTextContents();
    const st = stOpts.find(x => /^DELHI/i.test(x.trim()) || /NCT OF DELHI/i.test(x));
    if (st) { await sels.nth(3).selectOption({ label: st }); await p.waitForTimeout(1500); }
    const dOpts = await sels.nth(4).locator('option').allTextContents();
    const dt = dOpts.find(x => /NEW DELHI/i.test(x)) || dOpts[1];
    if (dt) await sels.nth(4).selectOption({ label: dt }).catch(() => {});
    await p.fill('#email', 'sample@example.com');
    await p.fill('#countryCodeMbl', '82'); console.log('isd:', await p.inputValue('#countryCodeMbl')); await p.fill('#telephone', '1000000000');
    await p.waitForTimeout(800);
    await p.evaluate(INSTALL);
    const pos = await p.evaluate(() => {
      const A = window.__ann; const o = {};
      const qf = A.findLabel('Quick Fill From Existing Data');
      o.qf = A.mark('a', qf, '처음 작성이면 여기는 건너뜀', 'box', {});
      o.h = A.R(A.findLabel('Fill out the e-Arrival Card')).t - 14;
      o.n = A.mark('a', 'Full Name (as in passport)', '여권 영문 이름', 'in', { ctrl: '#name' });
      o.na = A.mark('a', 'Nationality/Region', '국적 선택', 'in', { root: A.findLabel('Fill out the e-Arrival Card').closest('form') || document });
      let root = document.querySelector('#name'); while (root.parentElement && !root.parentElement.contains(document.querySelector('#passportNumberSrch'))) root = root.parentElement;
      o.pp = A.mark('a', 'Passport Number', '여권 번호', 'in', { ctrl: '#passportNumber', root });
      o.pu = A.mark('a', 'Purpose', '방문 목적 (관광은 TOURIST)', 'in');
      o.ad = A.R(A.findLabel('Arrival Details')).t - 14;
      o.d = A.mark('b', 'Date of Arrival', '달력에서 인도 도착일 선택', 'in');
      o.c = A.mark('b', 'Countries Visited in Last 6 Days', '최근 6일 내 방문한 나라', 'below', { ctrl: '#react-select-2-input' }); { const ctl = document.querySelector('#react-select-2-input').closest('[class*=control]'); const pls = [...document.querySelectorAll('.ann-p[data-k=b]')]; const pl = pls[pls.length - 1]; const r = A.R(ctl); pl.style.top = r.b + 5 + 'px'; pl.style.left = r.r - pl.offsetWidth + 'px'; o.c.b = r.b + 5 + pl.offsetHeight; }
      o.ar = A.mark('b', 'Address in India', '인도 첫 숙소 주소', 'in', { ctrl: '#indiaAddress' });
      o.s = A.mark('b', 'State', '숙소가 있는 주', 'in');
      o.di = A.mark('b', 'District', '숙소가 있는 지역', 'in');
      o.cd = A.R(A.findLabel('Contact Details')).t - 14;
      o.e = A.mark('c', 'Email ID', '이메일', 'in', { ctrl: '#email' });
      o.ph = A.mark('c', 'Contact Number', '국가번호(82) + 휴대폰 번호', 'right');
      o.em = A.mark('c', 'Emergency Contact Number', '비상 연락처 (선택)', 'in', { ctrl: '#emrgncyCntct' });
      const am = [...document.querySelectorAll('button')].find(x => /Add Member/.test(x.innerText)); const ar = A.R(am);
      A.add('c', 'ann-box', { left: ar.l - 5 + 'px', top: ar.t - 5 + 'px', width: ar.w + 4 + 'px', height: ar.h + 4 + 'px' });
      const pa = A.add('c', 'ann-p', {}, '동행 가족 추가'); Object.assign(pa.style, { left: ar.r + 10 + 'px', top: ar.t + (ar.h - pa.offsetHeight) / 2 + 'px' });
      const caps = [...document.querySelectorAll('input[placeholder="Enter Captcha"]')]; const cp = A.R(caps[caps.length - 1]);
      const pc = A.add('c', 'ann-p', {}, '그림 글자 직접 입력'); Object.assign(pc.style, { left: cp.r - pc.offsetWidth - 8 + 'px', top: cp.t + (cp.h - pc.offsetHeight) / 2 + 'px' });
      const cbs = [...document.querySelectorAll('input[type=checkbox]')]; const cb = cbs[cbs.length - 1]; const dr = A.R(cb.closest('div') || cb);
      A.add('c', 'ann-box', { left: dr.l - 4 + 'px', top: dr.t - 4 + 'px', width: dr.w + 2 + 'px', height: dr.h + 2 + 'px' });
      const sb = [...document.querySelectorAll('button')].find(x => /Submit/.test(x.innerText)); const sr = A.R(sb);
      A.add('c', 'ann-box', { left: sr.l - 5 + 'px', top: sr.t - 5 + 'px', width: sr.w + 4 + 'px', height: sr.h + 4 + 'px' });
      const ps = A.add('c', 'ann-p', {}, '내용 확인·동의 체크 후 Submit'); Object.assign(ps.style, { left: sr.l - ps.offsetWidth - 10 + 'px', top: sr.t + (sr.h - ps.offsetHeight) / 2 + 'px' });
      o.end = sr.b + 16;
      return o;
    });
    console.log(JSON.stringify(pos));
    const shots = [
      ['a', 0, pos.pu.b + 18],
      ['b', pos.ad, pos.di.b + 18],
      ['c', pos.cd, pos.end],
    ];
    let n = 5;
    for (const [k, t, bt] of shots) { await SHOW(p, [k]); await p.screenshot({ path: `${OUT}india-0${n++}.png`, fullPage: true, clip: { x: 0, y: t, width: 430, height: bt - t } }); }
    await ctx.close();
  }
  await b.close();
})();
