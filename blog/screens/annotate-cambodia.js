// Cambodia e-Arrival (arrival.gov.kh) 작성 방법 캡처 + 빨간 한글 라벨
// 예시(가짜) 정보만 입력. 7단계(세관 신고)의 '내용 확인' 체크와 8단계(최종 확인·제출)는 진행하지 않는다.
const { chromium } = require('playwright');
const OUT = '/home/user/card-news/blog/screens/';
const FAKE = process.argv[2] || '/tmp/claude-0/s/814628638377/scratchpad/kh/'; // 가짜 이미지(fake_*.jpg) 폴더
const M = ['January','February','March','April','May','June','July','August','September','October','November','December'];

async function cl(p, loc) { await loc.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); const bb = await loc.boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); }
async function typ(p, fc, v) { const i = p.locator(`input[formcontrolname=${fc}]`).first(); await cl(p, i); await i.fill(v); await i.evaluate(e => e.blur()); await p.waitForTimeout(300); }
async function pick(p, fc, text, opt) {
  const i = p.locator(`input[formcontrolname=${fc}]`).first();
  await cl(p, i); await i.fill(''); if (text) await i.type(text, { delay: 60 });
  const re = new RegExp('^\\s*' + (opt || text)); const m = p.locator('.cdk-overlay-container mat-option').filter({ hasText: re });
  await m.first().waitFor({ timeout: 15000 }); await m.first().click(); await p.waitForTimeout(600);
}
async function sel(p, fc, opt) { const s = p.locator(`mat-select[formcontrolname=${fc}]`).first(); await cl(p, s); await p.waitForTimeout(800); await p.locator('mat-option').filter({ hasText: opt }).first().click(); await p.waitForTimeout(600); }
async function date(p, fc, y, m, d) { // 연도·월 이동이 필요한 달력
  const i = p.locator(`input[formcontrolname=${fc}]`).first();
  if (!(await p.locator('mat-calendar').count())) await cl(p, i); await p.waitForTimeout(800);
  const cal = p.locator('mat-calendar').last();
  await cal.locator('.mat-calendar-period-button').click(); await p.waitForTimeout(400);
  for (let k = 0; k < 6; k++) { const c = cal.locator(`button[aria-label="${y}"]`); if (await c.count()) { await c.click(); break; }
    const first = parseInt((await cal.locator('.mat-calendar-body-cell').first().getAttribute('aria-label')) || '0');
    await cal.locator(first > y ? '.mat-calendar-previous-button' : '.mat-calendar-next-button').click(); await p.waitForTimeout(300); }
  await p.waitForTimeout(300); await cal.locator(`button[aria-label="${M[m - 1]} ${y}"]`).click(); await p.waitForTimeout(300);
  await cal.locator(`button[aria-label="${M[m - 1]} ${d}, ${y}"]`).click(); await p.waitForTimeout(500);
}
async function day(p, fc, d) { // 이번 달 달력에서 날짜만 고르기
  const i = p.locator(`input[formcontrolname=${fc}]`).first();
  if (!(await p.locator('mat-calendar').count())) await cl(p, i); await p.waitForTimeout(1000);
  await p.evaluate(d => { const c = [...document.querySelectorAll('.cdk-overlay-container button')].filter(e => e.innerText.trim() === String(d) && e.getBoundingClientRect().height > 0); c[0].click(); }, d);
  await p.waitForTimeout(800); if (await p.locator('mat-calendar').count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
}
async function next(p) {
  await p.getByRole('button', { name: 'Next' }).first().click({ timeout: 120000 }); await p.waitForTimeout(3000);
  await p.waitForFunction(() => { const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim().startsWith('Next')); return b && !b.disabled; }, null, { timeout: 120000 }).catch(() => {});
  await p.waitForTimeout(2500); await p.evaluate(() => scrollTo(0, 0));
}

// ---- 표시 그리기 (items: [종류, 대상, 한글 설명]) ----
// 종류: fc=입력칸(formcontrolname) / text=문구(앞부분 일치) / btn=버튼 문구 / box=문구를 빨간 상자로
async function annotate(p, items) {
  return p.evaluate((items) => {
    document.querySelectorAll('.ann').forEach(e => e.remove());
    if (!document.getElementById('annl')) { const css = document.createElement('style'); css.id = 'annl';
      css.textContent = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1 'Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:9999;letter-spacing:-.3px}
      .ann-u{position:absolute;height:3px;background:#e1141e;z-index:9999}.ann-box{position:absolute;border:3px solid #e1141e;border-radius:10px;z-index:9999}`;
      document.head.appendChild(css); }
    const R = e => { const r = e.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; };
    const add = (cls, st, txt) => { const d = document.createElement('div'); d.className = 'ann ' + cls; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
    const under = el => { let last = null; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n);
        for (const r of rg.getClientRects()) if (r.width > 4) { add('ann-u', { left: r.left + scrollX + 'px', top: r.bottom + scrollY + 1 + 'px', width: r.width + 'px' }); last = r; } }
      return last; };
    const leaf = (txt, root = document) => [...root.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().height > 0 && !e.closest('.ann') && (e.innerText || '').trim().startsWith(txt))
      .sort((a, b) => a.innerText.length - b.innerText.length)[0];
    const W = document.documentElement.clientWidth;
    for (const [kind, key, ko] of items) {
      if (kind === 'fc') {
        const inp = document.querySelector(`[formcontrolname=${key}]`); if (!inp) continue;
        const ff = inp.closest('mat-form-field'); const lab = ff.querySelector('mat-label, label'); if (lab) under(lab);
        const box = R(ff.querySelector('.mdc-text-field') || ff); const pill = add('ann-p', {}, ko);
        Object.assign(pill.style, { left: box.r - pill.offsetWidth - 14 + 'px', top: box.t - pill.offsetHeight / 2 + 'px' });
      } else if (kind === 'text') {
        const el = leaf(key); if (!el) continue; const last = under(el); if (!ko) continue; const pill = add('ann-p', {}, ko);
        let L = last.right + scrollX + 10, T = last.top + scrollY + (last.height - pill.offsetHeight) / 2;
        if (L + pill.offsetWidth > W - 8) { L = W - pill.offsetWidth - 14; T = last.bottom + scrollY + 8; }
        Object.assign(pill.style, { left: L + 'px', top: T + 'px' });
      } else if (kind === 'no') { // key번째 'No' 선택지에 상자 + 오른쪽 설명
        const nos = [...document.querySelectorAll('mat-radio-button, mat-checkbox')].filter(e => e.innerText.trim() === 'No' && e.getBoundingClientRect().height > 0);
        const el = nos[key]; if (!el) continue; const r = R(el);
        { const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n);
            for (const q of rg.getClientRects()) { r.r = Math.max(r.r, q.right + scrollX + 4); r.l = Math.min(r.l, q.left + scrollX); } } r.w = r.r - r.l; }
        add('ann-box', { left: r.l - 5 + 'px', top: r.t - 5 + 'px', width: r.w + 4 + 'px', height: r.h + 4 + 'px' });
        const pill = add('ann-p', {}, ko); Object.assign(pill.style, { left: Math.min(r.r + 8, W - pill.offsetWidth - 6) + 'px', top: r.t + (r.h - pill.offsetHeight) / 2 + 'px' });
      } else if (kind === 'btn' || kind === 'box') {
        let el = kind === 'btn' ? [...document.querySelectorAll('button')].find(b => b.innerText.trim().startsWith(key) && b.getBoundingClientRect().height > 0) : leaf(key);
        if (!el) continue; const r = R(el);
        add('ann-box', { left: r.l - 5 + 'px', top: r.t - 5 + 'px', width: r.w + 4 + 'px', height: r.h + 4 + 'px' });
        if (!ko) continue; const pill = add('ann-p', {}, ko);
        let L = r.r - pill.offsetWidth, T = r.b + 8; if (L < 8) L = 8;
        Object.assign(pill.style, { left: L + 'px', top: T + 'px' });
      }
    }
  }, items);
}
async function shot(p, name, anchorJs, offset = 140) { // anchor를 화면 위쪽(고정 헤더 아래)에 오게 한 뒤 휴대폰 한 화면 캡처
  await p.evaluate(([js, off]) => { const el = eval(js); if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY - off); else scrollTo(0, 0); }, [anchorJs, offset]);
  await p.waitForTimeout(600); await p.screenshot({ path: OUT + name }); await p.evaluate(() => document.querySelectorAll('.ann').forEach(e => e.remove()));
  console.log('saved', name);
}
const byFc = fc => `document.querySelector('[formcontrolname=${fc}]').closest('mat-form-field')`;
const byText = t => `[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().height>0&&(e.innerText||'').trim().startsWith(${JSON.stringify(t)})).sort((a,b)=>a.innerText.length-b.innerText.length)[0]`;

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-US' });
  await c.addInitScript(() => { try { localStorage.setItem('eArrivalLanguage', 'en'); localStorage.setItem('auxswot_ecosystem_language', '"en"'); } catch (e) {} });
  const p = await c.newPage();
  await p.goto('https://arrival.gov.kh/', { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  await p.getByText('Submit e-Arrival').first().waitFor({ timeout: 90000 }); await p.waitForTimeout(2000);

  // 01 첫 화면
  await annotate(p, [['text', 'All travelers can submit', ''], ['box', 'Submit e-Arrival', '눌러서 신고서 작성 시작']]);
  await shot(p, 'cambodia-01.png', 'null');

  await p.getByText('Submit e-Arrival').first().click(); await p.waitForTimeout(2500);
  await p.getByText('Sign in as Guest').click();
  await p.waitForSelector('text=Personal Information', { timeout: 120000 }); await p.waitForTimeout(2500);

  // 1단계 Profile (예시 정보)
  const f = p.locator('input[type=file]');
  await f.nth(0).setInputFiles(FAKE + 'fake_portrait.jpg'); await p.waitForTimeout(2000);
  await typ(p, 'passportNumber', 'M00000000'); await date(p, 'passportExpiry', 2035, 1, 1);
  await typ(p, 'surname', 'HONG'); await typ(p, 'givenName', 'GILDONG');
  await pick(p, 'gender', '', 'Male'); await date(p, 'dateOfBirth', 1990, 1, 1);
  await pick(p, 'birthCountry', 'Kor', 'Republic of Korea'); await pick(p, 'nationality', 'Korean', 'South Korean');
  await pick(p, 'occupationOption', '', 'Company employee');
  await f.nth(1).setInputFiles(FAKE + 'fake_passport.jpg'); await p.waitForTimeout(3000);
  await pick(p, 'phoneCountryCode', 'Korea', 'South Korea'); await typ(p, 'phoneNumber', '1000000000'); await typ(p, 'email', 'sample@example.com');
  await p.evaluate(() => scrollTo(0, 0));
  await annotate(p, [['text', 'Photo Portrait', '얼굴 사진 업로드'], ['fc', 'passportNumber', '여권 번호'], ['fc', 'passportExpiry', '여권 만료일'],
    ['fc', 'surname', '성 (영문)'], ['fc', 'givenName', '이름 (영문)']]);
  await shot(p, 'cambodia-02.png', 'null');
  await annotate(p, [['fc', 'gender', '성별'], ['fc', 'dateOfBirth', '생년월일'], ['fc', 'birthCountry', '출생 국가'], ['fc', 'nationality', '국적 South Korean'],
    ['fc', 'occupationOption', '직업'], ['text', 'Passport photo', '여권 사진면 업로드']]);
  await shot(p, 'cambodia-03.png', byFc('gender'));
  await annotate(p, [['fc', 'phoneCountryCode', '국가번호 +82'], ['fc', 'phoneNumber', '휴대폰 번호'], ['fc', 'email', '이메일']]);
  await shot(p, 'cambodia-04.png', byText('Contact information'));
  await next(p);

  // 2단계 체류 기간
  await day(p, 'dateOfArrival', 18); await day(p, 'dateCambodiaDeparture', 25);
  await next(p);
  // 3단계 이동 수단
  await pick(p, 'portOfEntry', 'Techo', 'Techo'); await pick(p, 'travelPurposeOption', '', 'Holiday'); await typ(p, 'flightNumber', 'KE000');
  await f.nth(2).setInputFiles(FAKE + 'fake_ticket.jpg'); await p.waitForTimeout(2500);
  await annotate(p, [['fc', 'portOfEntry', '도착 공항'], ['fc', 'travelPurposeOption', '관광은 Holiday'], ['fc', 'modeOfTravel', '비행기는 AIR'],
    ['fc', 'flightNumber', '항공편명'], ['text', 'Flight Ticket Documents', '항공권 첨부']]);
  await shot(p, 'cambodia-05.png', byFc('portOfEntry'));
  await next(p);
  // 4단계 숙소
  await sel(p, 'accommodationType', 'Hotel'); await typ(p, 'hotelName', 'SAMPLE HOTEL'); await typ(p, 'hotelNumber', '010000000');
  await pick(p, 'province', 'Siem', 'Siem Reap'); await typ(p, 'homeNo', 'No. 0, Sample Street');
  await f.nth(3).setInputFiles(FAKE + 'fake_hotel.jpg'); await p.waitForTimeout(2500);
  await annotate(p, [['fc', 'accommodationType', '숙소 종류'], ['fc', 'hotelName', '호텔 이름'], ['fc', 'hotelNumber', '호텔 전화번호'],
    ['fc', 'province', '지역(주)'], ['fc', 'homeNo', '숙소 주소'], ['text', 'Hotel Reservation Document', '예약 확인서 첨부']]);
  await shot(p, 'cambodia-06.png', byFc('accommodationType'));
  await next(p);
  // 5단계 출발·다음 목적지
  await pick(p, 'lastCity', 'Seoul', 'Seoul'); await p.getByRole('checkbox', { name: /Same as last/ }).check({ force: true }); await p.waitForTimeout(800);
  await next(p);
  // 6단계 건강 정보
  const rn = p.getByRole('radio', { name: 'No' }); for (let k = 0; k < await rn.count(); k++) { await rn.nth(k).check({ force: true }); await p.waitForTimeout(300); }
  await annotate(p, [['text', 'Have you been vaccinated', ''], ['text', 'Do you currently have', ''], ['text', 'Have you visited the Middle East', ''],
    ['no', 0, '접종 안 했으면 No'], ['no', 1, '증상 없으면 No'], ['no', 2, '방문 안 했으면 No']]);
  await shot(p, 'cambodia-07.png', byText('Health Information'));
  await next(p);
  // 7단계 세관 신고 (Yes/No만 표시, 내용 확인 체크·최종 제출은 하지 않음)
  await annotate(p, [['text', 'Goods not to declare', '면세 한도 확인'], ['text', 'Are you carrying foreign currency', '미화 1만 달러 초과 외화'], ['text', 'Have good to declare', '신고할 물품']]);
  await shot(p, 'cambodia-08.png', byText('Goods not to declare'));
  await b.close();
})();
