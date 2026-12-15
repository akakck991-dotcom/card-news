// 이집트 내무부 e-Visa 포털(visa2egypt.gov.eg) 모바일 캡처 + 빨간 표시 (annotate-sgac.js / annotate-turkmenistan.js 스타일)
// 원본: screens/egypt-NN.png, 표시본: screens/egypt-guide/NN.png
// 회원가입 화면은 예시 정보만 입력하고 SIGN UP(계정 생성) 버튼은 누르지 않음
const { chromium, devices } = require('playwright');
const DIR = '/home/user/card-news/blog/screens/';
const B = 'https://www.visa2egypt.gov.eg/eVisa/';
const CSS = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1 'Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:9999;letter-spacing:-.3px}.ann-u{position:absolute;height:3px;background:#e1141e;z-index:9999}.ann-box{position:absolute;border:3px solid #e1141e;border-radius:10px;z-index:9999}`;
// [페이지, 열 FAQ 항목, 시작 문구, 끝 문구, [[밑줄 문구, 라벨], ...]]
const SHOTS = [
  ['Home', null, 'Fill in the application form and pay', 'at least 7 days before your departure', [
    ['pay using Visa card, MasterCard', ''],
    ['at least 7 days before your departure', '출발 최소 7일 전까지 신청'],
  ]],
  ['HowDoIApply', null, 'Create an account', 'Logon Egypt e-Visa Portal', [
    ['Create an account', '1) 계정 만들기'],
    ['Confirm your account registration', '2) 이메일로 가입 확인'],
    ['Logon Egypt e-Visa Portal', '3) 로그인'],
  ]],
  ['HowDoIApply', null, 'Pay using a Visa card', 'Present your printed e-Visa', [
    ['Pay using a Visa card', '7) 카드 결제'],
    ['download and print the e-Visa', '8) 승인 메일 후 다운로드·인쇄'],
    ['Present your printed e-Visa', '9) 입국심사 때 인쇄본 제시'],
  ]],
  ['FAQ', 'Who requires a visa?', 'Who requires a visa to enter', 'Korea (South)', [
    ['generally must first obtain an e-Visa', ''],
    ['Korea (South)', '한국도 e-Visa 신청 가능 국가'],
  ]],
  ['FAQ', 'Types of visa and fees', 'Types of visa and fees', '65$', [
    ['Single entry visa (Tourism)', ''],
    ['30$', ''],
    ['Multiple entries visa (Tourism)', ''],
    ['65$', '관광비자 단수 30달러 · 복수 65달러'],
  ]],
  ['FAQ', 'Requirements', 'Entry requirements', 'Hotel bookings', [
    ['Passport valid for at least 6 months', '입국일 기준 6개월 이상 남은 여권'],
    ['e-Visa printout', 'e-Visa 인쇄본'],
    ['Hotel bookings', '관광이면 호텔 예약 정보'],
  ]],
];
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  const p = await c.newPage();
  let n = 1;
  const save = async (clip) => {
    const NN = String(n).padStart(2, '0');
    await p.screenshot({ path: `${DIR}egypt-guide/${NN}.png`, fullPage: true, clip });
    await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.style.visibility = 'hidden'));
    await p.screenshot({ path: `${DIR}egypt-${NN}.png`, fullPage: true, clip });
    console.log(NN, Math.round(clip.height)); n++;
  };
  for (const [pg, faq, topTxt, botTxt, marks] of SHOTS) {
    await p.goto(B + pg, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(2500);
    if (faq) { await p.getByText(faq, { exact: true }).first().click(); await p.waitForTimeout(1500); }
    const box = await p.evaluate(({ topTxt, botTxt, marks, CSS }) => {
      const css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
      const add = (cls, st, txt) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
      const find = (phrase, after = 0) => {
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let nd;
        const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'));
        while ((nd = w.nextNode())) {
          const m = re.exec(nd.textContent); if (!m) continue;
          const r = document.createRange(); r.setStart(nd, m.index); r.setEnd(nd, m.index + m[0].length);
          const rr = r.getBoundingClientRect(); if (rr.height === 0 || rr.top + scrollY < after) continue;
          return r;
        } return null;
      };
      const tTop = find(topTxt).getBoundingClientRect().top + scrollY;
      const tBot = find(botTxt, tTop).getBoundingClientRect().bottom + scrollY;
      const W = document.documentElement.clientWidth; let maxB = tBot;
      for (const [ph, label] of marks) {
        const r = find(ph, tTop - 5); if (!r) { console.log('miss', ph); continue; }
        const rects = [...r.getClientRects()].filter(x => x.width > 3);
        for (const x of rects) add('ann-u', { left: x.left + scrollX + 'px', top: x.bottom + scrollY + 1 + 'px', width: x.width + 'px' });
        if (!label) continue;
        const last = rects[rects.length - 1]; const pill = add('ann-p', {}, label);
        const pw = pill.offsetWidth, ph2 = pill.offsetHeight;
        const L = Math.max(8, Math.min(last.right + scrollX - pw, W - pw - 8));
        const T = last.bottom + scrollY + 7;
        Object.assign(pill.style, { left: L + 'px', top: T + 'px' }); maxB = Math.max(maxB, T + ph2);
      }
      return { t: tTop - 50, b: Math.max(maxB, tBot + 30) + 16 };
    }, { topTxt, botTxt, marks, CSS });
    await save({ x: 0, y: box.t, width: 390, height: box.b - box.t });
  }
  // 회원가입 화면: 예시 정보 입력 (SIGN UP 버튼은 누르지 않음)
  await p.goto(B + 'SignUp', { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(2500);
  const F = [['firstname', 'GILDONG', '이름 (여권 영문)'], ['surname', 'HONG', '성 (여권 영문)'], ['emailAddress', 'sample@example.com', '이메일'], ['confirmemail', 'sample@example.com', '이메일 한 번 더'], ['password', 'Sample!2026x', '비밀번호'], ['confirmpassword', 'Sample!2026x', '비밀번호 한 번 더']];
  for (const [id, v] of F) await p.fill(`[id="signup_frm:${id}"]`, v);
  const pos = await p.evaluate(({ F, CSS }) => {
    const css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
    const R = e => { const r = e.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; };
    const add = (cls, st, txt) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
    const out = {};
    for (const [id, , label] of F) {
      const inp = document.getElementById('signup_frm:' + id); const ir = R(inp);
      const lab = inp.parentElement.querySelector('label') || inp.closest('div').previousElementSibling;
      const rg = document.createRange(); const labs = [...document.querySelectorAll('label')].filter(l => R(l).b <= ir.t + 2 && R(l).b > ir.t - 60);
      if (labs.length) { const lr = R(labs[labs.length - 1]); rg.selectNodeContents(labs[labs.length - 1]); for (const x of rg.getClientRects()) if (x.width > 3) add('ann-u', { left: x.left + scrollX + 'px', top: x.bottom + scrollY + 1 + 'px', width: x.width + 'px' }); out[id + '_t'] = lr.t; }
      const pill = add('ann-p', {}, label);
      Object.assign(pill.style, { left: ir.r - pill.offsetWidth - 10 + 'px', top: ir.t + (ir.h - pill.offsetHeight) / 2 + 'px' });
      out[id + '_b'] = ir.b;
    }
    const btn = document.getElementById('signup_frm:j_idt133'); const br = R(btn);
    add('ann-box', { left: br.l - 5 + 'px', top: br.t - 5 + 'px', width: br.w + 4 + 'px', height: br.h + 4 + 'px' });
    const pl = add('ann-p', {}, '누르면 계정 생성 → 이메일 인증 (예시에서는 누르지 않음)');
    Object.assign(pl.style, { left: Math.max(8, br.r - pl.offsetWidth) + 'px', top: br.b + 8 + 'px' });
    out.btnT = br.t; out.btnB = br.b + 8 + pl.offsetHeight;
    return out;
  }, { F, CSS });
  await save({ x: 0, y: pos.firstname_t - 70, width: 390, height: pos.confirmemail_b + 16 - (pos.firstname_t - 70) });
  await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.style.visibility = 'visible'));
  await save({ x: 0, y: pos.password_t - 30, width: 390, height: pos.btnB + 16 - (pos.password_t - 30) });
  await b.close();
})();
