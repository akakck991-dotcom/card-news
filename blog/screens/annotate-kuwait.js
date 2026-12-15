// 쿠웨이트 비자 가이드 캡처 + 빨간 표시 (annotate-sgac.js / annotate-uzbekistan.js와 같은 스타일)
// 원본: blog/screens/kuwait-NN.png, 표시본: blog/screens/kuwait-guide/NN.png
// 회원가입은 예시 이메일만 넣고 인증코드 요청(Send Verification Code)은 누르지 않는다.
const { chromium, devices } = require('playwright');
const DIR = '/home/user/card-news/blog/screens/';
const C = 'kuwait';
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
  const clip = { x: 0, y: top, width: 390, height: h };
  await p.screenshot({ path: `${DIR}${C}-guide/${n}.png`, fullPage: true, clip });
  await clean(p);
  await p.screenshot({ path: `${DIR}${C}-${n}.png`, fullPage: true, clip });
  console.log(n, 'ok', Math.round(top), Math.round(h));
}
const tidy = async p => {
  for (const t of ['Close', 'Agree']) { try { await p.getByRole('button', { name: t, exact: true }).first().click({ timeout: 2500 }); await p.waitForTimeout(600); } catch (e) {} }
};
const faq = async (p, q) => { const el = p.getByText(q).first(); await el.scrollIntoViewIfNeeded(); await el.click(); await p.waitForTimeout(1500); };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'ko-KR' });
  const p = await ctx.newPage();
  await p.goto('https://kuwaitvisa.moi.gov.kw/', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(10000);
  await tidy(p);

  // 01 첫 화면
  await shot(p, '01', [
    { t: 'Create your account', l: '계정 만들기 → 프로필 → 신청서 제출 → 진행 확인', pos: 'below' },
    { t: 'Apply Now', l: '여기서 신청 시작', pos: 'right', box: true },
  ], [60, 30]);

  // 02 국적 선택: 한국
  const sel = p.getByText('Select Nationality').first(); await sel.scrollIntoViewIfNeeded(); await sel.click(); await p.waitForTimeout(1500);
  await p.keyboard.type('Korea'); await p.waitForTimeout(1500);
  await p.locator('.ng-option').filter({ hasText: /South korea/i }).first().click(); await p.waitForTimeout(2500);
  await shot(p, '02', [
    { t: 'South korea', l: '국적에서 South korea 선택', pos: 'right' },
    { t: 'You are eligible for visa on arrival and online e-visa.', l: '한국: 도착비자·전자비자 모두 가능', pos: 'below' },
  ], [60, 30]);

  // 03 단수 관광비자 안내
  await shot(p, '03', [
    { t: 'Entry permit validity:' }, { t: '30 days from the date of issuance' },
    { t: 'No more than 90 days from the date of entry' },
    { t: 'expiration of the visit period', l: '단수: 발급 후 30일 안에 입국, 입국일부터 최대 90일', pos: 'below' },
  ], [90, 20]);

  // 04 복수 관광비자 안내
  await p.getByText('Multiple Visit', { exact: true }).first().click(); await p.waitForTimeout(2000);
  await shot(p, '04', [
    { t: 'Multiple Visit', box: true },
    { t: 'No more than 30 days from the date of entry' },
    { t: 'Multiple entries' },
    { t: 'expiration of the visit period', l: '복수 관광비자: 여러 번 입국, 1회 최대 30일', pos: 'below' },
  ], [40, 20]);

  // 05 FAQ: 도착비자 대상국
  await faq(p, 'Can I apply for a visa upon arrival');
  await shot(p, '05', [
    { t: 'Can I apply for a visa upon arrival in Kuwait?' },
    { t: 'South Korea', box: true },
    { t: 'Macao, Russia', l: '도착비자 대상국에 한국(South Korea) 포함', pos: 'below' },
  ], [30, 20]);

  // 06 FAQ: 준비 서류
  await faq(p, 'What documents are required');
  await shot(p, '06', [
    { t: 'at least 6 months of validity' },
    { t: 'round-trip flight ticket' },
    { t: 'Hotel booking or proof of accommodation' },
    { t: 'required based on the visa type', l: '여권 6개월 이상·왕복 항공권·숙소 증빙', pos: 'below' },
  ], [60, 20]);

  // 07 FAQ: 수수료
  await faq(p, 'What are the fees for');
  await shot(p, '07', [
    { t: 'The applicable fees will be displayed when you complete the online application form', l: '수수료는 신청서 작성 후 화면에 표시', pos: 'below' },
  ], [90, 30]);

  // 08 회원가입 첫 화면 (예시 이메일, 인증코드 요청 전에서 멈춤)
  await p.setViewportSize({ width: 390, height: 664 });
  await p.goto('https://kuwaitvisa.moi.gov.kw/sign-up', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(8000);
  await tidy(p);
  await p.fill('input[type=email]', 'sample@example.com'); await p.waitForTimeout(800);
  await shot(p, '08', [
    { t: 'Tourist', l: '관광(Tourist) 선택', pos: 'below', box: true },
    { t: 'Send Verification Code', l: '이메일 인증코드를 받아 계정 생성', pos: 'below', box: true },
  ], [80, 40]);
  await b.close();
})();
