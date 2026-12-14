// Mongolia e-Visa (evisa.mn) 모바일 캡처 + 빨간 한글 라벨 (annotate-sgac.js 스타일)
// 예시(가짜) 정보만 입력. 1단계 Next(=saveStep1 → 확인 메일 발송)는 누르지 않는다. 결제·제출 없음.
// 원본: blog/screens/mongolia-NN.png / 표시본: blog/screens/mongolia-guide/NN.png
const { chromium, devices } = require('playwright');
const RAW = '/home/user/card-news/blog/screens/mongolia-';
const OUT = '/home/user/card-news/blog/screens/mongolia-guide/';
const CSS = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1.25 'Pretendard','Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:99999;letter-spacing:-.3px}
.ann-u{position:absolute;height:3px;background:#e1141e;z-index:99999}
.ann-box{position:absolute;border:3px solid #e1141e;border-radius:10px;z-index:99999}`;
const FONT = `@font-face{font-family:'Pretendard';src:url('file:///home/user/card-news/fonts/Pretendard-Bold.otf')}`;

async function inject(p) {
  await p.addStyleTag({ content: CSS });
  await p.evaluate(() => {
    window.R = e => { const r = e.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; };
    window.add = (cls, st, txt) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
    window.box = (el, pad = 5) => { const r = R(el); add('ann-box', { left: r.l - pad + 'px', top: r.t - pad + 'px', width: r.w + pad * 2 - 6 + 'px', height: r.h + pad * 2 - 6 + 'px' }); return r; };
    window.pill = (txt, L, T, anchor = 'l') => { const d = add('ann-p', {}, txt); const w = d.offsetWidth; d.style.left = (anchor === 'r' ? L - w : L) + 'px'; d.style.top = T + 'px'; return { w, h: d.offsetHeight }; };
    window.under = el => { const rg = document.createRange(); rg.selectNodeContents(el); for (const r of rg.getClientRects()) if (r.width > 4) add('ann-u', { left: r.left + scrollX + 'px', top: r.bottom + scrollY + 1 + 'px', width: r.width + 'px' }); };
    window.clear = () => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.remove());
    window.leaf = (txt, root = document) => [...root.querySelectorAll('*')].filter(e => e.offsetParent !== null && (e.innerText || '').trim().startsWith(txt)).sort((a, b) => a.innerText.length - b.innerText.length)[0];
  });
}
async function shot(p, name, top, bot) {
  const o = { fullPage: true, clip: { x: 0, y: Math.max(0, top), width: 390, height: bot - Math.max(0, top) } };
  await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.style.visibility = 'hidden'));
  await p.screenshot({ ...o, path: RAW + name + '.png' });
  await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.style.visibility = 'visible'));
  await p.screenshot({ ...o, path: OUT + name + '.png' });
}

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'] });
  const p = await c.newPage();
  // 01 첫 화면
  await p.goto('https://evisa.mn/en', { waitUntil: 'networkidle', timeout: 60000 });
  await p.addStyleTag({ content: FONT }); await inject(p);
  const r1 = await p.evaluate(() => {
    const ap = [...document.querySelectorAll('a')].find(a => a.innerText.trim().toUpperCase() === 'APPLY NOW');
    const a = box(ap); pill('↑ e-비자 신청은 APPLY NOW', a.l + 4, a.b + 70);
    const st = leaf('In 3 Steps'); const s = R(st);
    pill('신청 → 결제 → 비자 수령 3단계', 195 - 105, s.t - 34);
    const rv = leaf('3. Receive'); return { b: R(rv).b + 24 };
  });
  await shot(p, '01', 0, r1.b);
  // 02~03 신청서 1단계 (예시 정보, Next 누르지 않음)
  await p.goto('https://evisa.mn/en/apply', { waitUntil: 'networkidle', timeout: 60000 });
  await p.addStyleTag({ content: FONT }); await inject(p);
  const kr = await p.evaluate(() => [...document.querySelectorAll('#applicantCountryId option')].find(o => o.text.trim() === 'Republic of Korea').value);
  await p.selectOption('#applicantCountryId', kr); await p.waitForTimeout(2000);
  await p.selectOption('#applicantPassTypeId', { label: 'Ordinary' }); await p.waitForTimeout(2000);
  await p.selectOption('#applicantTypeId', { label: 'SPORT OR CULTURAL EVENTS' }); await p.waitForTimeout(1500);
  await p.fill('#email', 'sample@example.com');
  await p.evaluate(() => document.activeElement && document.activeElement.blur());
  const r3 = await p.evaluate(() => {
    const steps = [['Document type', '① 여권 종류·국적·목적'], ['Personal information', '② 개인 정보'], ['Purpose & Duration', '③ 방문 목적·기간'], ['Data confirmation', '④ 입력 내용 확인']];
    const tabs = [...document.querySelectorAll('.steps a, .steps li, [role=tab]')].filter(e => e.offsetParent);
    let top = 1e9, bot = 0;
    for (const [k, t] of steps) { const e = tabs.find(x => x.innerText.trim().startsWith(k)) || leaf(k); const r = R(e); top = Math.min(top, r.t); bot = Math.max(bot, r.b); const lab = [...e.querySelectorAll('*')].find(x => x.childElementCount === 0 && x.innerText.trim().startsWith(k)) || e; under(lab); pill(t, 382, r.t + (r.h - 26) / 2, 'r'); }
    return { t: top - 12, b: bot + 12 };
  });
  await shot(p, '02', r3.t, r3.b);
  await p.evaluate(() => clear());
  const r4 = await p.evaluate(() => {
    const fld = (id) => { const s = document.getElementById(id); const w = s.nextElementSibling && s.nextElementSibling.classList.contains('select2') ? s.nextElementSibling : s; return w.offsetParent ? w : s; };
    const rows = [['applicantCountryId', 'Nationality', '국적: Republic of Korea'], ['applicantPassTypeId', 'Type of Passport', '일반 여권 Ordinary'], ['applicantTypeId', 'Applying for', '한국은 이 목적 하나뿐'], ['email', 'Email Address', '이메일 (확인 메일이 온다)']];
    let top = 1e9;
    for (const [id, k, t] of rows) { const lab = document.querySelector('label[for="' + id + '"]') || leaf(k); under(lab); const r = R(fld(id)); const lr = R(lab); top = Math.min(top, lr.t); pill(t, r.r, lr.t + (lr.h - 26) / 2, 'r'); }
    const nx = [...document.querySelectorAll('a[href="#next"]')].find(a => a.offsetParent); const n = box(nx);
    pill('예시는 여기까지, Next부터는 이메일 확인 단계', n.r + 2, n.b + 12, 'r');
    const pt = leaf('Part 1'); return { t: Math.min(top, R(pt).t) - 16, b: n.b + 56 };
  });
  await shot(p, '03', r4.t, r4.b);
  await b.close();
})();
