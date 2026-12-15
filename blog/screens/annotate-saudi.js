// 사우디아라비아 비자 가이드 캡처 + 빨간 표시 (annotate-sgac.js / annotate-uzbekistan.js와 같은 스타일)
// 원본: blog/screens/saudi-NN.png, 표시본: blog/screens/saudi-guide/NN.png
// 보안문자(캡차) 입력·계정 생성·결제 단계는 진행하지 않는다.
const { chromium, devices } = require('playwright');
const DIR = '/home/user/card-news/blog/screens/';
const C = 'saudi';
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
const fit = async (p, w = 390) => { const H = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: w, height: H }); await p.waitForTimeout(1500); };
// 이 환경에서 막힌 CDN 이미지(깨진 그림 아이콘)는 숨긴다
const hideBroken = p => p.addStyleTag({ content: 'img{visibility:hidden}' });

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'ko-KR' });
  const p = await ctx.newPage();

  // 01~02 사우디 관광부 eVisa 포털 첫 화면
  await p.goto('https://visa.visitsaudi.com/Login/ChangeCulture?culture=en-US', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await p.goto('https://visa.visitsaudi.com/', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(7000);
  await hideBroken(p); await p.waitForTimeout(1000);
  await shot(p, '01', [
    { t: 'Apply Now', l: '여기서 신청 시작', pos: 'below', box: true },
    { t: 'Fill the application', l: '신청서 작성 → 수수료 결제 → 이메일로 비자 수령', pos: 'above' },
  ], [40, 30]);
  await shot(p, '02', [
    { t: 'one-year, multiple entry visa' },
    { t: 'up to 90 days' },
    { t: 'and Umrah (excluding Hajj)' },
    { t: 'such as studying.', l: '1년 복수입국·최대 90일 체류, 움라 가능(하지 제외)', pos: 'below' },
  ], [60, 20]);
  await shot(p, '03', [
    { t: 'South Korea', box: true },
    { t: 'Asia', l: '아시아 목록에 SOUTH KOREA 포함', pos: 'right' },
  ], [30, 30]);

  // 04 계정 만들기 첫 화면 (여권 종류·국적 선택까지, 보안문자 입력 전에서 멈춤)
  await p.setViewportSize({ width: 390, height: 664 });
  await p.goto('https://visa.visitsaudi.com/Registration/Verify', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(7000);
  await p.selectOption('#PassportType', { label: 'Regular Passport' });
  await p.selectOption('#Nationality', { label: 'Korea , South' });
  await p.waitForTimeout(1500); await hideBroken(p); await p.waitForTimeout(800);
  await shot(p, '04', [
    { t: 'Passport Type', l: '일반 여권(Regular) 선택', pos: 'right' },
    { t: 'Country of Nationality', l: 'Korea , South 선택', pos: 'right' },
    { t: 'Next', l: '보안문자 입력 후 NEXT', pos: 'above', box: true },
  ], [40, 40]);

  // 05~07 사우디 외교부 KSA Visa 관광비자 안내
  await p.setViewportSize({ width: 390, height: 664 });
  await p.goto('https://ksavisa.sa/visa/tourism/details', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(9000);
  try { await p.getByText('Accept', { exact: true }).first().click({ timeout: 3000 }); await p.waitForTimeout(800); } catch (e) {}
  await fit(p);
  await shot(p, '05', [
    { t: 'Performing Umrah is permitted under this visa.' },
    { t: 'Haj pilgrimage while on this visa.', l: '관광비자로 움라는 가능, 하지(정기 성지순례)는 불가', pos: 'below' },
  ], [40, 2]);
  await shot(p, '06', [
    { t: 'Validity: 1 year', l: '복수입국 비자: 유효 1년', pos: 'right' },
    { t: 'Visa fee:' }, { t: 'Visa digital services fee:' }, { t: 'Insurance digital services fee:' }, { t: 'Insurance fees:' },
    { t: 'Based on selected provider', l: '비자 80달러 + 수수료 10.5달러×2 + 보험료', pos: 'below' },
  ], [60, 6]);

  // 07 국적별 신청 가능 비자 조회 (한국 선택)
  await p.setViewportSize({ width: 390, height: 664 });
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.getByText('Apply Now').first().click(); await p.waitForTimeout(3000);
  const inp = p.locator('mat-dialog-container [role=combobox] input').first(); await inp.click(); await inp.type('Korea', { delay: 80 }); await p.waitForTimeout(2000);
  await p.locator('.ng-option').filter({ hasText: /South/ }).first().click(); await p.waitForTimeout(1000);
  await p.click('#show-visas-button'); await p.waitForTimeout(8000);
  try { await p.getByText('Accept', { exact: true }).first().click({ timeout: 2000 }); } catch (e) {}
  await fit(p);
  await shot(p, '07', [
    { t: 'You are eligible for:', l: '한국 국적으로 조회한 결과', pos: 'right' },
  ], [40, 70]);
  await shot(p, '08', [
    { t: 'Electronic Visa (e-Visa)', l: '전자비자', pos: 'right', box: true },
    { t: 'delivered via email', l: '이메일로 발급', pos: 'below' },
  ], [90, 90]);
  await shot(p, '09', [
    { t: 'Visa on Arrival', l: '도착비자', pos: 'right', box: true },
    { t: 'self-service devices', l: '공항 키오스크 또는 입국심사대에서 신청', pos: 'below' },
  ], [90, 40]);
  await b.close();
})();
