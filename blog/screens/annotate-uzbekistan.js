// 우즈베키스탄 비자 가이드 캡처 + 빨간 표시 (annotate-sgac.js와 같은 스타일)
// 원본: blog/screens/uzbekistan-NN.png, 표시본: blog/screens/uzbekistan-guide/NN.png
const { chromium, devices } = require('playwright');
const DIR = '/home/user/card-news/blog/screens/';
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
  await p.screenshot({ path: `${DIR}uzbekistan-guide/${n}.png`, fullPage: true, clip });
  await clean(p);
  await p.screenshot({ path: `${DIR}uzbekistan-${n}.png`, fullPage: true, clip });
  console.log(n, 'ok', Math.round(top), Math.round(h));
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'ko-KR' });
  const p = await ctx.newPage();

  // 01 E-mehmon 첫 화면 (영어)
  await p.goto('https://emehmon.uz/lang/en', { waitUntil: 'networkidle', timeout: 60000 });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(2500);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: '*{animation:none!important;transition:none!important} [class*=aos],[data-aos]{opacity:1!important;transform:none!important}' });
  // 배경이 fixed라 전체 화면 캡처에서 아래쪽이 하얗게 비는 문제: 창 높이를 문서 높이로 늘려서 찍는다
  const H = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: 390, height: H }); await p.waitForTimeout(1500);
  await shot(p, '01', [
    { t: 'For Legal Entities', nth: 1, l: '호텔·호스텔 등 숙박업소 직원 로그인', pos: 'below' },
    { t: 'For Individuals', l: '개인 집 숙박 등록 (집주인용)', pos: 'below' },
    { t: 'Online registration of individuals in their own apartments for up to 30 days.' },
  ], [30, 90]);

  // 02~04 우즈베키스탄 외교부 비자 안내
  await p.setViewportSize({ width: 390, height: 664 });
  await p.goto('https://gov.uz/en/mfa/pages/o-zbekiston-respublikasi-vizasi', { waitUntil: 'networkidle', timeout: 90000 });
  await p.waitForTimeout(2000);
  await shot(p, '02', [
    { t: '44. Republic of Korea', l: '한국: 30일까지 무비자', pos: 'below', box: true },
    { t: '43. Republic of Cyprus' },
  ].slice(0, 1), [260, 30]);
  await shot(p, '03', [
    { t: 'The 30-day and 60-day visa-free regime applies from the moment of crossing the state border', l: '국경을 넘은 순간부터 30일 계산', pos: 'below' },
    { t: 'the foreign citizen must submit the documents required for the issuance of one of the categories of entry visas', l: '30일 넘게 머물려면 비자 필요', pos: 'below' },
  ], [30, 20]);
  await shot(p, '04', [
    { t: 'f) E-visa:', l: '전자비자 수수료: 단수 20·더블 35·복수 50달러', pos: 'above' },
  ], [30, 190]);

  // 05 세관 위원회 입국 세관 규정
  await p.goto('https://customs.uz/en/page/%D1%9Ezbekiston-respublikasi-hududiga-kirib-kelayotgan-zhismoniy-shahslar-uchun-bozhhona-qoidalari', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(7000);
  { const H2 = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: 390, height: H2 }); await p.waitForTimeout(2000); }
  await shot(p, '05', [
    { t: 'up to 2,000 US dollars', l: '항공 입국 면세 2,000달러', pos: 'below' },
    { t: 'tobacco products of various types - up to 10 boxes', l: '술 2리터·담배 10갑', pos: 'below' },
    { t: 'unmanned aerial vehicles', l: '드론 반입 금지', pos: 'below' },
  ], [40, 20]);
  await shot(p, '06', [
    { t: 'carried out without restrictions', l: '현금 반입은 제한 없음', pos: 'below' },
    { t: 'exceeding the equivalent of 100,000,000 (one hundred million) UZS', l: '1억 숨 넘으면 세관 신고서 작성', pos: 'below' },
  ], [30, 20]);
  await b.close();
})();
