// 대만 TWAC(twac.immigration.gov.tw) 모바일 캡처 + 빨간 표시 (annotate-sgac.js 스타일)
// 원본: screens/taiwan-NN.png, 표시본: screens/taiwan-guide/NN.png
// 예시 이메일(sample@example.com)만 입력하고 '인증 코드 보내기'는 누르지 않는다.
const { chromium, devices } = require('playwright');
const DIR = '/home/user/card-news/blog/screens/';
const OUT = DIR + 'taiwan-guide/';

const LIB = () => {
  if (window.__ann) return;
  const css = document.createElement('style');
  css.textContent = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1 'Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:99999;pointer-events:none;letter-spacing:-.3px}
  .ann-u{position:absolute;height:3px;background:#e1141e;z-index:99999}
  .ann-box{position:absolute;border:3px solid #e1141e;border-radius:10px;z-index:99999}`;
  document.head.appendChild(css);
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; };
  const add = (cls, st, txt) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const find = (txt, pick) => {
    const all = [...document.querySelectorAll('body *')].filter(e => vis(e) && e.innerText && e.innerText.trim().startsWith(txt));
    // 가장 안쪽(자식 중 같은 텍스트로 시작하는 것이 없는) 요소
    const inner = all.filter(e => ![...e.children].some(c => all.includes(c)));
    return pick === 'last' ? inner[inner.length - 1] : inner[0];
  };
  const under = el => { const rg = document.createRange(); rg.selectNodeContents(el); for (const r of rg.getClientRects()) if (r.width > 4) add('ann-u', { left: r.left + scrollX + 'px', top: r.bottom + scrollY + 1 + 'px', width: r.width + 'px' }); };
  const box = (el, pad = 5) => { const r = R(el); add('ann-box', { left: r.l - pad + 'px', top: r.t - pad + 'px', width: r.w + 2 * pad - 6 + 'px', height: r.h + 2 * pad - 6 + 'px' }); return r; };
  const pill = (txt, x, y, anc = 'l') => { const p = add('ann-p', {}, txt); const w = p.offsetWidth, h = p.offsetHeight; const L = anc === 'l' ? x : anc === 'r' ? x - w : x - w / 2; Object.assign(p.style, { left: L + 'px', top: y - h / 2 + 'px' }); return { t: y - h / 2, b: y + h / 2 }; };
  const T = el => { const rg = document.createRange(); rg.selectNodeContents(el); const rs = [...rg.getClientRects()].filter(r => r.width > 2); return { l: Math.min(...rs.map(r => r.left)) + scrollX, r: Math.max(...rs.map(r => r.right)) + scrollX, t: Math.min(...rs.map(r => r.top)) + scrollY, b: Math.max(...rs.map(r => r.bottom)) + scrollY, h: Math.max(...rs.map(r => r.bottom)) - Math.min(...rs.map(r => r.top)) }; };
  window.__ann = { R, T, find, under, box, pill, clear: () => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.remove()) };
};

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'ko-KR' });
  await ctx.addInitScript(() => { try { localStorage.setItem('myLanguage', 'Korean'); } catch (e) {} });
  const p = await ctx.newPage();
  const W = devices['iPhone 13'].viewport.width;
  const shot = async (n, top, bot) => {
    const clip = { x: 0, y: Math.max(0, top), width: W, height: bot - Math.max(0, top) };
    await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.style.visibility = 'hidden'));
    await p.screenshot({ path: `${DIR}taiwan-${n}.png`, fullPage: true, clip });
    await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.style.visibility = 'visible'));
    await p.screenshot({ path: `${OUT}${n}.png`, fullPage: true, clip });
    console.log('saved', n, clip.height);
  };

  // 01 홈 첫 화면
  await p.goto('https://twac.immigration.gov.tw/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(2000);
  await p.evaluate(LIB);
  let r = await p.evaluate(() => { const A = window.__ann;
    const lang = [...document.querySelectorAll('header *, nav *, body *')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 20 && r.top < 60 && r.width < 200 && e.innerText && e.innerText.trim() === '한국어'; }).filter(e => e.getBoundingClientRect().width > 50).sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0];
    const lr = A.box(lang, 4); A.pill('언어 선택 (한국어 있음)', lr.r, lr.b + 24, 'r');
    const free = A.find('무료 신청'); A.under(free); const fr = A.T(free); A.pill('수수료 없음', fr.r + 12, fr.t + fr.h / 2);
    const d7 = A.find('대만 입국 전 7일'); A.under(d7); const dr = A.T(d7); A.pill('도착 7일 전부터 제출 가능', dr.r - 4, dr.b + 18, 'r');
    const sub = A.find('입국신고서 제출하기').closest('a,button') || A.find('입국신고서 제출하기'); const sr = A.box(sub, 6); A.pill('여기를 눌러 시작', sr.r, sr.b + 22, 'r');
    return { b: sr.b + 44 }; });
  await shot('01', 0, r.b);

  // 02 홈 아래: 작성 순서, 제출 대상, 준비물
  await p.evaluate(() => window.__ann.clear());
  for (const t of ['신고서 제출 대상?', '무엇을 제출해야 하나요?']) { await p.getByText(t).first().click(); await p.waitForTimeout(800); }
  await p.evaluate(() => window.scrollTo(0, 0));
  r = await p.evaluate(() => { const A = window.__ann;
    const how = A.find('어떻게 쓰나요?'); const hr = A.R(how); A.under(how); A.pill('이메일 인증 → 입국자 정보 → 여행 정보 → 리뷰 → 확인', 10, hr.b + 22);
    const tgt = A.find('대만 거류증/ 거류 비자'); const card = tgt.closest('li') || tgt.parentElement; const cr = A.box(card, 4); A.pill('한국인 관광객은 여기에 해당', cr.r - 14, cr.b - 22, 'r');
    return { t: hr.t - 20, b: cr.b + 12 }; });
  await shot('02', r.t, r.b);

  // 03 Notice 작성 대상
  await p.goto('https://twac.immigration.gov.tw/notice', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  await p.evaluate(LIB);
  r = await p.evaluate(() => { const A = window.__ann;
    const h = A.find('온라인 입국신고서 작성 유의'); const hr = A.R(h);
    const leaves = t => [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 0 && e.innerText && e.innerText.trim().startsWith(t) && ![...e.children].some(c => c.innerText && c.innerText.trim().startsWith(t)); });
    const fo = leaves('외국인')[0]; A.under(fo); const fr = A.T(fo); A.pill('한국인 관광객은 외국인', fr.r + 12, fr.t + fr.h / 2);
    const req = leaves('작성 면제 대상자 외에는').filter(e => A.R(e).t > fr.t)[0];
    A.under(req); const rr = A.T(req); A.pill('거류증 없으면 작성 대상', rr.r, rr.b + 16, 'r');
    const xx = leaves('중국 본토인')[0]; const zr = A.R(xx);
    return { t: hr.t - 16, b: zr.t - 20 }; });
  await shot('03', r.t, r.b);

  // 04 작성 안내 + START
  await p.evaluate(() => window.__ann.clear());
  r = await p.evaluate(() => { const A = window.__ann;
    const h = A.find('작성 안내', 'last'); const hr = A.R(h);
    const en = A.find('영문 성명란에는'); A.under(en); const rg = document.createRange(); rg.selectNodeContents(en); const rs = [...rg.getClientRects()].filter(r => r.width > 2); const last = rs[rs.length - 1]; A.pill('알파벳·공백만', last.right + scrollX + 10, last.top + scrollY + last.height / 2);
    const ml = A.find('작성 완료 후 제출하면'); A.under(ml); const mr = A.T(ml); A.pill('제출하면 확인 메일이 온다', mr.r, mr.b + 16, 'r');
    const st = [...document.querySelectorAll('button,a')].find(e => e.innerText.trim() === 'START'); const sr = A.box(st, 5); A.pill('다 읽었으면 START', sr.l + sr.w / 2, sr.t - 24, 'c');
    return { t: hr.t - 16, b: sr.b + 70 }; });
  await shot('04', r.t, r.b);

  // 05 이메일 인증 (예시 이메일 입력, 버튼은 누르지 않음)
  await p.evaluate(() => window.__ann.clear());
  await p.getByText('START', { exact: true }).last().click();
  await p.waitForTimeout(2500);
  await p.locator('input').first().fill('sample@example.com');
  await p.waitForTimeout(800);
  await p.evaluate(LIB);
  r = await p.evaluate(() => { const A = window.__ann;

    const lab = A.find('이메일 주소'); A.under(lab); const lr = A.T(lab); A.pill('본인 이메일 주소', lr.r + 12, lr.t + lr.h / 2);
    const btn = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().height > 0).find(e => /인증|코드|이메일/.test(e.innerText));
    const br = A.box(btn, 5); A.pill('인증 코드 보내기 버튼 (코드는 5분 유효)', br.r, br.b + 24, 'r');
    const g = A.find('온라인 입국 신고서 제출 안내'); const gr = A.R(g);
    return { t: 0, b: gr.t - 10, btn: btn.innerText }; });
  console.log('email button text:', r.btn);
  await shot('05', r.t, r.b);
  await b.close();
})();
