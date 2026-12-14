// 홍콩·마카오 공식 페이지 모바일 캡처용 공통 함수 (iPhone 13, 빨간 밑줄 + 빨간 한글 라벨)
// 표시 스타일은 annotate-sgac.js 와 같게: 빨강 #e1141e, 밑줄 3px, 라벨 흰 글씨 둥근 상자, 강조 상자 3px
const fs = require('fs');
const { chromium, devices } = require('playwright');
const FONT = fs.readFileSync('/home/user/card-news/fonts/Pretendard-Bold.otf').toString('base64');

exports.open = async (locale = 'en-US') => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], locale });
  const p = await ctx.newPage();
  return { b, p };
};

exports.go = async (p, url, wait = 'networkidle') => {
  try { await p.goto(url, { waitUntil: wait, timeout: 60000 }); }
  catch (e) { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); }
  await p.waitForTimeout(2500);
};

// 스타일 주입 (한 번만)
exports.style = (p, fs = 13) => p.evaluate(([font, fs]) => {
  if (document.getElementById('annl')) return;
  const css = document.createElement('style'); css.id = 'annl';
  css.textContent = `@font-face{font-family:AnnK;src:url(data:font/otf;base64,${font})}
  ann-u{display:inline;text-decoration:underline !important;text-decoration-color:#e1141e !important;text-decoration-thickness:3px !important;text-underline-offset:4px !important}
  ann-l{display:inline-block;text-indent:0 !important;text-align:left !important;background:#e1141e;color:#fff !important;font:600 ${fs}px/1.25 AnnK,sans-serif !important;padding:5px 8px;border-radius:6px;margin:2px 0 2px 6px;white-space:normal;letter-spacing:-.2px;vertical-align:middle;text-decoration:none !important;text-transform:none !important}
  ann-l.b{display:table;margin:6px 0 4px 0}
  .ann-box{outline:3px solid #e1141e !important;outline-offset:3px;border-radius:6px}`;
  document.head.appendChild(css);
}, [FONT, fs]);

// 화면 안 글자(sub)를 찾아 밑줄을 긋고, 바로 뒤에 라벨(label)을 붙인다.
// opt.nth: 같은 글자가 여러 번이면 몇 번째(보이는 것 기준), opt.block: 라벨을 다음 줄에, opt.within: CSS 선택자 범위
exports.mark = (p, sub, label, opt = {}) => p.evaluate(([sub, label, opt]) => {
  const root = opt.within ? document.querySelector(opt.within) : document.body;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const hits = [];
  while (w.nextNode()) {
    const n = w.currentNode; const i = n.data.indexOf(sub);
    if (i < 0) continue;
    const el = n.parentElement; if (!el || el.closest('ann-l')) continue;
    const r = el.getBoundingClientRect(); if (r.height === 0 || getComputedStyle(el).visibility === 'hidden') continue;
    hits.push([n, i]);
  }
  const h = hits[opt.nth || 0]; if (!h) return 'NOTFOUND ' + sub;
  const [n, i] = h;
  const mid = n.splitText(i); mid.splitText(sub.length);
  const span = document.createElement('ann-u');
  mid.parentNode.replaceChild(span, mid); span.appendChild(mid);
  if (label) {
    const pl = document.createElement('ann-l'); if (opt.block) pl.className = 'b'; pl.textContent = label;
    if (opt.block) { const host = span.closest(opt.after || 'p,li,td,dd,h4') || span.parentElement; host.appendChild(pl); }
    else span.after(pl);
  }
  return 'ok';
}, [sub, label, opt]);

// 요소에 빨간 상자
exports.box = (p, sel, label, nth = 0) => p.evaluate(([sel, label, nth]) => {
  const e = [...document.querySelectorAll(sel)].filter(x => x.getBoundingClientRect().height > 0)[nth];
  if (!e) return 'NOTFOUND ' + sel;
  e.classList.add('ann-box');
  if (label) { const pl = document.createElement('ann-l'); pl.className = 'b'; pl.textContent = label; e.after(pl); }
  return 'ok';
}, [sel, label, nth]);

// 문서 좌표 구하기: 글자 sub 가 들어 있는 가장 작은 보이는 요소의 top/bottom
exports.pos = (p, sub, nth = 0, tag = '') => p.evaluate(([sub, nth, tag]) => {
  const els = [...document.querySelectorAll('body *')].filter(e => {
    const r = e.getBoundingClientRect(); if (r.height === 0) return false;
    return (e.innerText || '').includes(sub) && ![...e.children].some(c => (c.innerText || '').includes(sub) && c.getBoundingClientRect().height > 0);
  });
  const e = els[nth]; if (!e) return null;
  if (tag) e.setAttribute('data-ann' + tag, '1');
  const r = e.getBoundingClientRect(); return { t: r.top + scrollY, b: r.bottom + scrollY };
}, [sub, nth, tag]);

// 고정 머리글·위로가기 버튼 숨기고 영역 캡처
exports.shot = async (p, path, top, bottom, x = 0, w = 0) => {
  await p.evaluate(() => document.querySelectorAll('body *').forEach(e => {
    const s = getComputedStyle(e); if (s.position === 'fixed' || s.position === 'sticky') e.style.setProperty('display', 'none', 'important');
  }));
  const W = w || await p.evaluate(() => document.documentElement.scrollWidth);
  top = Math.max(0, Math.round(top)); const h = Math.round(bottom - top);
  await p.screenshot({ path, fullPage: true, clip: { x, y: top, width: W, height: h } });
  console.log('saved', path, h);
};

// 선택자 기준 문서 좌표
exports.posSel = (p, sel, nth = 0) => p.evaluate(([sel, nth]) => {
  const e = [...document.querySelectorAll(sel)].filter(x => x.getBoundingClientRect().height > 0)[nth];
  if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top + scrollY, b: r.bottom + scrollY };
}, [sel, nth]);
