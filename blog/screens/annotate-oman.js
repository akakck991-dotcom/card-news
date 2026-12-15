// 오만 비자 가이드 캡처 + 빨간 표시 (annotate-sgac.js / annotate-uzbekistan.js와 같은 스타일)
// 원본: blog/screens/oman-NN.png, 표시본: blog/screens/oman-guide/NN.png
// 회원가입 화면은 예시 정보(HONG GILDONG 등)만 넣고 보안문자 입력·Register 버튼은 누르지 않는다.
const { chromium, devices } = require('playwright');
const DIR = '/home/user/card-news/blog/screens/';
const C = 'oman';
const CSS = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1.25 'Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:99999;letter-spacing:-.3px}
.ann-u{position:absolute;height:3px;background:#e1141e;z-index:99999}
.ann-box{position:absolute;border:3px solid #e1141e;border-radius:10px;z-index:99999}`;

// 페이지 안에서 쓰는 도우미: 문구를 찾아 밑줄/박스 + 한글 라벨
async function annotate(p, marks) {
  return p.evaluate(({ marks, CSS }) => {
    if (!document.getElementById('annl')) { const s = document.createElement('style'); s.id = 'annl'; s.textContent = CSS; document.head.appendChild(s); }
    const add = (cls, st, txt) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
    const W = document.documentElement.clientWidth;
    const find = (t, nth = 0) => { const re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '[\\s\\u00a0]+')); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (n.parentElement.closest('script,style')) continue; const m = re.exec(n.data); if (m && n.parentElement.getClientRects().length && nth-- <= 0) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); return r; } } return null; };
    let top = 1e9, bot = 0; const miss = [];
    for (const m of marks) {
      const rg = find(m.t, m.nth || 0); if (!rg) { miss.push(m.t); continue; }
      const rs = [...rg.getClientRects()].filter(r => r.width > 3);
      let L = 1e9, T = 1e9, R = 0, B = 0;
      for (const r of rs) { L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom); }
      L += scrollX; R += scrollX; T += scrollY; B += scrollY;
      if (m.box) add('ann-box', { left: L - 6 + 'px', top: T - 5 + 'px', width: R - L + 6 + 'px', height: B - T + 4 + 'px' });
      else for (const r of rs) add('ann-u', { left: r.left + scrollX + 'px', top: r.bottom + scrollY + 1 + 'px', width: r.width + 'px' });
      top = Math.min(top, T); bot = Math.max(bot, B + (m.box ? 6 : 4));
      if (m.l) {
        const pl = add('ann-p', {}, m.l); const pw = pl.offsetWidth, ph = pl.offsetHeight;
        let x, y;
        if (m.pos === 'right') { x = Math.min(R + 10, W - pw - 6); y = (T + B - ph) / 2; }
        else if (m.pos === 'above') { x = Math.max(6, Math.min(L, W - pw - 6)); y = T - ph - 8; }
        else { const last = rs[rs.length - 1]; x = Math.max(6, Math.min(last.right + scrollX - pw, W - pw - 6)); y = B + 8; }
        Object.assign(pl.style, { left: x + 'px', top: y + 'px' });
        top = Math.min(top, y); bot = Math.max(bot, y + ph);
      }
    }
    return { top, bot, miss };
  }, { marks, CSS });
}
const clean = p => p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.remove()));
async function shot(p, n, marks, pad = [40, 24], minH = 0) {
  const r = await annotate(p, marks);
  if (r.miss.length) console.log(n, 'missing:', r.miss);
  const top = Math.max(0, r.top - pad[0]); const h = Math.max(minH, r.bot + pad[1] - top);
  const vw = p.viewportSize().width; const clip = { x: 0, y: top, width: vw, height: h };
  await p.screenshot({ path: `${DIR}${C}-guide/${n}.png`, fullPage: true, clip });
  await clean(p);
  await p.screenshot({ path: `${DIR}${C}-${n}.png`, fullPage: true, clip });
  console.log(n, 'ok', Math.round(top), Math.round(h));
}
const fit = async (p, w = 390) => { const H = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: w, height: H }); await p.waitForTimeout(1500); };
const P = '#_evisaregister_WAR_Evisaregisterportlet_';

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'ko-KR' });
  const p = await ctx.newPage();

  // 01~02 오만 왕립경찰(ROP) 무비자 입국 국가 목록
  await p.goto('https://www.rop.gov.om/english/VisaExempt.aspx', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(7000);
  await p.getByText('List No. (1)').first().click(); await p.waitForTimeout(2500);
  await shot(p, '01', [
    { t: 'List No. (1): Countries that can be entered without a tourist visa', l: '관광비자 없이 입국할 수 있는 나라 목록', pos: 'below' },
  ], [120, 20]);
  await shot(p, '02', [
    { t: 'Other Countries and Regions', l: '아시아 등 기타 국가 목록에 South Korea 포함', pos: 'above' },
    { t: 'South Korea', box: true },
  ], [20, 20]);

  // 03 eVisa 포털 첫 화면
  await p.goto('https://evisa.rop.gov.om/en/home', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(8000);
  await shot(p, '03', [
    { t: 'Apply for Tourist Visa', l: '무비자 기간보다 길게 머물 때 관광비자 신청', pos: 'below', box: true },
  ], [40, 30]);

  // 04~07 비자 종류·FAQ 페이지는 표가 휴대폰 폭(390)보다 넓어 글자가 잘리므로 폭 600으로 찍는다
  await p.setViewportSize({ width: 600, height: 900 });
  // 04 비자 종류 (방문 비자, 스폰서 없음)
  await p.goto('https://evisa.rop.gov.om/en/types-of-visa', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(7000);
  await p.check('input[name=visaType][value="4"]'); await p.click('input[value="View"]'); await p.waitForTimeout(7000);
  // 표를 감싼 상자가 폭 300으로 고정돼 설명 칸이 잘려 보이므로 글자가 다 보이게 상자 폭만 풀어 준다(내용은 그대로)
  await p.addStyleTag({ content: '.viewVisaType, div:has(> .viewVisaType), .viewVisaType form{width:auto!important;overflow:visible!important}' }); await p.waitForTimeout(800);
  await shot(p, '04', [
    { t: 'Tourist Visit Visa', box: true },
    { t: 'Tourism', nth: 4, l: '10일·14일·1개월', pos: 'right' },
    { t: 'ten (10) days, fourteen (14) days or one month' },
  ], [70, 60]);
  await shot(p, '05', [
    { t: 'Visit Visa Multi-Entry 1 year', box: true },
    { t: 'Tourism', nth: 0, l: '1회 최대 1개월', pos: 'right' },
    { t: 'does not exceed one month' },
  ], [100, 20]);

  // 06 FAQ: 여권 유효기간, 처리 기간
  await p.goto('https://evisa.rop.gov.om/en/frequently-asked-questions', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(6000);
  await shot(p, '06', [
    { t: 'at least 4 days in advance' },
    { t: 'Application.', nth: 0, l: '처리 기간이 달라질 수 있어 최소 4일 전에 신청 권장', pos: 'below' },
  ], [130, 20]);
  await shot(p, '07', [
    { t: 'A normal passport should be at least 6 month valid prior to entering Oman.', l: '여권 유효기간 6개월 이상', pos: 'below' },
  ], [60, 20]);

  // 08~09 eVisa 회원가입 화면 (예시 정보)
  await p.setViewportSize({ width: 390, height: 664 });
  await p.goto('https://evisa.rop.gov.om/en/apply-for-a-visa', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(8000);
  await p.fill(P + 'reg_emailAddress', 'sample@example.com');
  await p.fill(P + 'reg_conf_emailAddress', 'sample@example.com');
  await p.fill(P + 'reg_firstName', 'GILDONG');
  await p.fill(P + 'reg_familyName', 'HONG');
  await p.fill(P + 'reg_password', 'Sample@0000');
  await p.fill(P + 'reg_confirm_password', 'Sample@0000');
  await p.fill(P + 'reg_mobileno', '+821000000000');
  await p.evaluate(() => { const d = document.getElementById('dob'); d.removeAttribute('readonly'); d.value = '01-01-1990'; });
  await p.selectOption(P + 'gender', '1');
  await p.selectOption(P + 'country', 'KOR');
  await p.waitForTimeout(1000);
  await shot(p, '08', [
    { t: 'Email Address', l: '이메일 (로그인 아이디가 됨)', pos: 'right' },
    { t: 'Given Name(s)', l: '여권 영문 이름', pos: 'right' },
    { t: 'Family Name', l: '여권 영문 성', pos: 'right' },
    { t: 'Password', l: '대·소문자·숫자·기호 섞기', pos: 'right' },
  ], [40, 60]);
  await shot(p, '09', [
    { t: 'Mobile Number', l: '+82 국가번호부터', pos: 'right' },
    { t: 'Date of Birth', l: '일-월-연 순서', pos: 'right' },
    { t: 'Nationality', l: 'KOREA, REPUBLIC OF (SOUTH)', pos: 'right' },
    { t: 'Text Verification', l: '보안문자 입력 후 Register (여기까지만)', pos: 'below' },
  ], [40, 30]);
  await b.close();
})();
