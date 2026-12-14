// 중국 국가이민관리국(NIA) 외국인 입국카드 모바일 사이트 캡처 + 빨간 표시
// 원본: blog/screens/china-NN.png, 표시본: blog/screens/china-guide/NN.png
// 예시 정보(HONG GILDONG, M00000000 등)만 입력, 제출 버튼은 누르지 않는다.
const { chromium, devices } = require('playwright');
const DIR = '/home/user/card-news/blog/screens/';
const SAMPLE = process.argv[2] || '/tmp/claude-0/s/814628638377/scratchpad/cn/blank.jpg';
const CSS = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:700 13px/1 'Noto Sans CJK KR','Pretendard',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:99999;letter-spacing:-.3px}
.ann-u{position:absolute;height:3px;background:#e1141e;z-index:99999}
.ann-box{position:absolute;box-sizing:border-box;border:3px solid #e1141e;border-radius:10px;z-index:99999;pointer-events:none}`;

async function annotate(p, ops) {
  await p.evaluate(({ ops, CSS }) => {
    const st = document.createElement('style'); st.id = 'annl'; st.textContent = CSS; document.head.appendChild(st);
    const R = e => { const r = e.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; };
    const add = (cls, s, txt) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, s); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
    const leaf = (txt, n = 0) => [...document.querySelectorAll('body *')].filter(e => [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim() === txt) && e.getBoundingClientRect().height > 0)[n];
    const pill = (txt, L, T, anchor) => { const d = add('ann-p', {}, txt); const w = d.offsetWidth, h = d.offsetHeight; d.style.left = (anchor === 'r' ? L - w : anchor === 'c' ? L - w / 2 : L) + 'px'; d.style.top = (T - h / 2) + 'px'; return d; };
    const W = document.documentElement.clientWidth;
    for (const o of ops) {
      if (o.t === 'u') { // 라벨 밑줄 + 같은 칸 오른쪽 아래(값 줄)에 설명
        const el = leaf(o.label, o.n || 0); if (!el) continue;
        const rg = document.createRange(); rg.selectNodeContents(el);
        for (const r of rg.getClientRects()) if (r.width > 4) add('ann-u', { left: r.left + scrollX + 'px', top: r.bottom + scrollY + 1 + 'px', width: r.width + 'px' });
        if (!o.txt) continue;
        const cell = el.closest('.van-cell') || el.parentElement;
        const cr = R(cell), er = R(el);
        if (o.pos === 'inline') pill(o.txt, er.r + 12, er.t + er.h / 2, 'l');
        else pill(o.txt, W - 16, cr.b - (o.dy || 24), 'r');
      } else if (o.t === 'box') {
        let el = o.sel ? document.querySelectorAll(o.sel)[o.n || 0] : leaf(o.label, o.n || 0);
        if (!el) continue; if (o.up) for (let i = 0; i < o.up; i++) el = el.parentElement;
        const r = R(el), pad = o.pad ?? 4;
        add('ann-box', { left: r.l - pad + 'px', top: r.t - pad + 'px', width: r.w + 2 * pad + 'px', height: r.h + 2 * pad + 'px' });
        if (o.txt) {
          if (o.pos === 'above') pill(o.txt, r.l + r.w / 2, r.t - pad - 18, 'c');
          else if (o.pos === 'inl') pill(o.txt, r.l + 18, r.t + r.h / 2, 'l');
          else if (o.pos === 'in') pill(o.txt, r.r - 14, r.t + r.h / 2, 'r');
          else pill(o.txt, r.r - 4, r.b + pad + 18, 'r');
        }
      } else if (o.t === 'pill') {
        const el = leaf(o.label, o.n || 0); if (!el) continue; const r = R(el);
        if (o.pos === 'below') pill(o.txt, Math.min(r.r, W - 8), r.b + 18, 'r'); else pill(o.txt, r.l - 10, r.t + r.h / 2, 'r');
      }
    }
    document.querySelectorAll('.ann-p').forEach(d => { if (d.style.left.endsWith('px') && d.dataset.c) {} });
  }, { ops, CSS });
}
async function shot(p, n, ops) {
  await p.waitForTimeout(600);
  // 이 작업 환경에서 app.nia.gov.cn 이 막혀 뜨는 'Network Error' 알림은 캡처에서 뺀다
  await p.evaluate(() => document.querySelectorAll('.van-toast, .van-overlay').forEach(e => e.remove()));
  await p.screenshot({ path: DIR + 'china-' + n + '.png' });
  await annotate(p, ops);
  await p.waitForTimeout(300);
  await p.screenshot({ path: DIR + 'china-guide/' + n + '.png' });
  await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box,#annl').forEach(e => e.remove()));
}
async function pick(p, inputLoc, opt) {
  await inputLoc.scrollIntoViewIfNeeded(); await inputLoc.click(); await p.waitForTimeout(1200);
  const pop = p.locator('.van-popup:visible').last();
  if (opt.search) { await pop.locator('input').first().fill(opt.search); await p.waitForTimeout(1200); }
  await pop.getByText(opt.text, { exact: true }).first().evaluate(e => e.click()); await p.waitForTimeout(700);
  await pop.getByText('확인', { exact: true }).first().click(); await p.waitForTimeout(800);
}
const inp = (p, label) => p.locator('.van-cell').filter({ has: p.locator('.van-field__label, .van-cell__title').getByText(label, { exact: true }) }).locator('input').first();

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'ko-KR' });
  const p = await ctx.newPage();
  await p.goto('https://s.nia.gov.cn/ArrivalCardFillingPhone/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1500);
  // 01 첫 화면
  await shot(p, '01', [
    { t: 'box', label: 'Language', txt: '언어 바꾸기', pad: 6 },
    { t: 'box', label: '입국 신고', up: 1, txt: '외국인 입국카드는 여기', pos: 'in', pad: 2 },
  ]);
  await p.getByText('입국 신고', { exact: true }).first().click(); await p.waitForTimeout(2500);
  // 02 신고 주의사항
  await shot(p, '02', [
    { t: 'u', label: '(3) 환승 제한 구역을 벗어나지 않고 24시간 이내 직접 환승하는 외국인;' },
    { t: 'box', sel: 'button.van-button', txt: '읽고 확인함 누르기', pos: 'above' },
  ]);
  await p.getByRole('button', { name: '확인함' }).click(); await p.waitForTimeout(3000);
  // 03 여권 업로드
  await shot(p, '03', [
    { t: 'u', label: '국제여행증명서(여권 등) 유형', txt: '일반 여권 그대로', dy: 30 },
    { t: 'box', label: '국제여행증명서(여권 등) 개인정보면 촬영', up: 1, txt: '눌러서 여권 사진면 촬영', pos: 'in', pad: 2 },
    { t: 'box', sel: 'button.van-button', txt: '촬영 후 다음', pos: 'above' },
  ]);
  await p.locator('input[type=file]').setInputFiles(SAMPLE); await p.waitForTimeout(5000);
  await p.getByRole('button', { name: '다음' }).click(); await p.waitForTimeout(4000);
  // 기본 정보 예시 입력
  await p.fill('input[placeholder^="영어 성"]', 'HONG');
  await p.fill('input[placeholder^="영어 이름"]', 'GILDONG');
  await pick(p, inp(p, '성별'), { text: '남성' });
  await pick(p, p.locator('input[placeholder=년]'), { text: '1990' });
  await pick(p, p.locator('input[placeholder=월]'), { text: '01' });
  await pick(p, p.locator('input[placeholder=일]'), { text: '01' });
  await pick(p, inp(p, '국가/지역'), { text: 'Republic of Korea(KOR)', search: 'Korea' });
  await p.fill('input[placeholder^="국제여행증명서(여권 등) 번호"]', 'M00000000');
  await p.fill('input[type=text][placeholder=입력하세요]', 'KE000');
  await p.evaluate(() => { document.activeElement && document.activeElement.blur(); scrollTo(0, 0); });
  // 04 기본 정보 위쪽
  await shot(p, '04', [
    { t: 'u', label: '영어 성', txt: '여권 영문 성' },
    { t: 'u', label: '영어 이름', txt: '여권 영문 이름' },
    { t: 'u', label: '성별', txt: '성별 선택' },
    { t: 'u', label: '생년월일', txt: '년·월·일 차례로', pos: 'inline' },
    { t: 'u', label: '국가/지역', txt: 'Korea 검색 후 선택', pos: 'inline' },
    { t: 'u', label: '국제여행증명서(여권 등) 번호', txt: '여권번호' },
  ]);
  // 05 기본 정보 아래쪽
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await p.waitForTimeout(500);
  await shot(p, '05', [
    { t: 'u', label: '국제여행증명서(여권 등) 번호' },
    { t: 'u', label: '입국 교통편', txt: '비행기면 항공기' },
    { t: 'u', label: '입국 항공편/열차편/선박편', txt: '항공편명 (예: KE000)' },
    { t: 'u', label: '입국 도시', txt: '도착 도시 선택' },
    { t: 'u', label: '입국 통상구', txt: '도착 공항 선택' },
    { t: 'box', sel: 'button.van-button', txt: '다 입력했으면 다음', pos: 'inl' },
  ]);
  await b.close();
})();
