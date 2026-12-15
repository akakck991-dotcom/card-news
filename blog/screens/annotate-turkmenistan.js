// 투르크메니스탄 국가이민청(migration.gov.tm) 공식 안내 페이지 모바일 캡처 + 빨간 표시 (annotate-sgac.js 스타일)
// 원본: screens/turkmenistan-NN.png, 표시본: screens/turkmenistan-guide/NN.png
const { chromium, devices } = require('playwright');
const DIR = '/home/user/card-news/blog/screens/';
const EV = 'https://migration.gov.tm/pages/e-visa%20system';
// [url, 시작 문구(위쪽 경계), 끝 문구(아래쪽 경계), [[밑줄 문구, 라벨], ...]]
const SHOTS = [
  [EV, 'Elektron wizanyň görnüşleri', 'Bir gezeklik elektron wiza onuň', [
    ['Syýahatçylyk elektron wizasy (e-TU)', '관광 목적은 e-TU'],
    ['bir aýa çenli', '체류는 최대 1개월'],
    ['uzaldylmaýar', '연장 불가'],
  ], 'Elektron wizanyň Türkmenistanda bolmaga'],
  [EV, 'Elektron wizany resmileşdirmegiň tertibi', 'Aýratyn ýagdaýlarda', [
    ['kabul edýän tarap', '현지 초청(접수) 측이 신청'],
    ['evisa.migration.gov.tm', '전자비자 신청 사이트'],
    ['7 iş gününiň dowamynda', '일반 심사 7영업일'],
    ['3 iş gününiň dowamynda', '긴급 3영업일'],
  ]],
  [EV, 'Konsullyk ýygymlary', 'elektron wizanyň hereket ediş möhletiniň tamamlanýan', [
    ['40 ABŞ dollary', '1회 입국 40달러'],
    ['60 ABŞ dollary', '2회 입국 60달러'],
    ['yzyna gaýtarylmaýar', '거절돼도 환불 없음'],
    ['azyndan alty aý', '비자 만료 후 6개월 이상 남은 여권'],
  ]],
  ['https://migration.gov.tm/pages/wiza-toleg', 'WIZA TÖLEGLERI', 'soňraky her aý üçin - 40', [
    ['10 gije – gündize çenli - 20 amerikan dollary', '10일까지 20달러'],
    ['1 aýa çenli - 40 amerikan dollary', '1개월까지 40달러'],
  ]],
  ['https://migration.gov.tm/pages/wiza-toleg', 'HALKARA HOWA MENZILINDE', 'boşadylýar', [
    ['50 amerikan dollary', '공항에서 받으면 50달러 추가'],
    ['7 ýaşa çenli', '7세 미만 면제'],
  ]],
  ['https://migration.gov.tm/pages/yatlatmalar', 'Ýatlatmalar', 'töleýärler', [
    ['3 (üç) iş gününiň dowamynda', '입국 후 3영업일 안에 체류 등록'],
    ['10 amerikan dollary', '입국 때 등록비 10달러'],
  ]],
];
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  const p = await c.newPage();
  let n = 1;
  for (const s of SHOTS) {
    let [url, topTxt, botTxt, marks, , topTxt2, marks2] = s;
    await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(1500);
    const box = await p.evaluate(({ topTxt, botTxt, marks, topTxt2, marks2 }) => {
      document.querySelectorAll('.ann-p,.ann-u,#annl').forEach(e => e.remove());
      const css = document.createElement('style'); css.id = 'annl';
      css.textContent = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1 'Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:9999;letter-spacing:-.3px}.ann-u{position:absolute;height:3px;background:#e1141e;z-index:9999}`;
      document.head.appendChild(css);
      const add = (cls, st, txt) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
      const norm = t => t.replace(/\s+/g, ' ');
      // 텍스트 노드에서 문구 찾기 → Range
      const find = (phrase, after = 0) => {
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let nd;
        while ((nd = w.nextNode())) {
          const t = nd.textContent;
          const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'));
          const m = re.exec(t); if (!m) continue;
          const r = document.createRange();
          r.setStart(nd, m.index); r.setEnd(nd, m.index + m[0].length);
          const rr = r.getBoundingClientRect();
          if (rr.height === 0 || rr.top + scrollY < after) continue;
          return r;
        }
        return null;
      };
      const top = find(topTxt); const tTop = top.getBoundingClientRect().top + scrollY;
      const bot = find(botTxt, tTop); const tBot = bot.getBoundingClientRect().bottom + scrollY;
      const W = document.documentElement.clientWidth;
      let maxB = tBot;
      const doMarks = (ms, from) => {
        for (const [ph, label] of ms) {
          const r = find(ph, from - 5); if (!r) { console.log('miss', ph); continue; }
          const rects = [...r.getClientRects()].filter(x => x.width > 3);
          for (const x of rects) add('ann-u', { left: x.left + scrollX + 'px', top: x.bottom + scrollY + 1 + 'px', width: x.width + 'px' });
          const last = rects[rects.length - 1];
          const pill = add('ann-p', {}, label);
          const pw = pill.offsetWidth, ph2 = pill.offsetHeight;
          let L = Math.min(last.right + scrollX - pw, W - pw - 8); L = Math.max(8, L);
          const T = last.bottom + scrollY + 7;
          Object.assign(pill.style, { left: L + 'px', top: T + 'px' });
          maxB = Math.max(maxB, T + ph2);
        }
      };
      doMarks(marks, tTop);
      let t2 = tTop;
      if (topTxt2) { const r2 = find(topTxt2); t2 = r2.getBoundingClientRect().top + scrollY; doMarks(marks2, t2); }
      return { t: Math.min(tTop, t2) - 40, b: maxB + 16 };
    }, { topTxt, botTxt, marks, topTxt2, marks2 });
    const NN = String(n).padStart(2, '0');
    const clip = { x: 0, y: box.t, width: 390, height: box.b - box.t };
    await p.screenshot({ path: `${DIR}turkmenistan-guide/${NN}.png`, fullPage: true, clip });
    await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u').forEach(e => e.style.visibility = 'hidden'));
    await p.screenshot({ path: `${DIR}turkmenistan-${NN}.png`, fullPage: true, clip });
    console.log(NN, url, Math.round(clip.height));
    n++;
  }
  await b.close();
})();
