// 튀르키예 외교부(mfa.gov.tr) 공식 비자 안내 페이지 모바일 캡처 + 빨간 표시 (annotate-sgac.js / annotate-turkmenistan.js 스타일)
// 원본: screens/turkey-NN.png, 표시본: screens/turkey-guide/NN.png
// 참고: e-Visa 사이트(www.evisa.gov.tr)는 이 작업 환경에서 외부 호스트로 넘어가며 열리지 않아 캡처하지 않음
const { chromium, devices } = require('playwright');
const DIR = '/home/user/card-news/blog/screens/';
const VI = 'https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa';
const PV = 'https://www.mfa.gov.tr/passport-validity-requirements-while-entering-turkey-in-accordance-with-law-on-foreigners-and-international-protection.en.mfa';
const GI = 'https://www.mfa.gov.tr/general-information-about-turkish-visas.en.mfa';
// [url, 시작 문구(위쪽 경계), 끝 문구(아래쪽 경계), [[밑줄 문구, 라벨], ...]]
const SHOTS = [
  [VI, 'Republic of Korea (South Korea)', 'Ordinary and official passport holders are exempted from visa for their travels up to 90 days', [
    ['Republic of Korea (South Korea)', ''],
    ['exempted from visa for their travels up to 90 days', '한국 일반여권은 90일까지 비자 면제'],
  ]],
  [GI, 'The length of stay provided by visa or visa exemption', 'Short Term Residence Permit', [
    ['cannot exceed 90 days within each 180 days', '180일 중 최대 90일'],
    ['two different passports', '여권 2개로 늘릴 수 없음'],
    ['Short Term Residence Permit', '90일 넘게 머물려면 단기 거주허가'],
  ]],
  [PV, 'As of 1 January 2015', 'totals to 150 days', [
    ['at least 60 days beyond', '체류 기간 + 60일 이상 남은 여권'],
    ['totals to 150 days', '90일 체류면 150일 이상'],
  ]],
  [PV, 'You are kindly advised to have a travel document', 'as from the date of your arrival in', [
    ['valid for at least 6 months', '권장: 입국일 기준 6개월 이상'],
  ]],
  [VI, 'The Electronic Visa (e-Visa) Application System', 'pay visa fee online', [
    ['www.evisa.gov.tr', '전자비자 공식 사이트 (한국인은 불필요)'],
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
          if (!label) continue;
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
    await p.screenshot({ path: `${DIR}turkey-guide/${NN}.png`, fullPage: true, clip });
    await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u').forEach(e => e.style.visibility = 'hidden'));
    await p.screenshot({ path: `${DIR}turkey-${NN}.png`, fullPage: true, clip });
    console.log(NN, url, Math.round(clip.height));
    n++;
  }
  await b.close();
})();
