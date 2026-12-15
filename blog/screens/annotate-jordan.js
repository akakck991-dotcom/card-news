// 요르단 패스(jordanpass.jo, 요르단 관광유물부 공식) 모바일 캡처 + 빨간 표시
// 원본: screens/jordan-NN.png, 표시본: screens/jordan-guide/NN.png
// 예시 정보(HONG GILDONG 등)로 입력하고 'Proceed to payment'는 누르지 않는다.
const { chromium, devices } = require('playwright');
const { annotate, shoot } = require('./annotate-lib-me.js');
const DIR = '/home/user/card-news/blog/screens/';
const P = '#ctl00_ContentPlaceHolder1_';
const G = P + 'gvTicket_ctl02_';
let n = 1;
const so = async (p, id, v) => { await p.selectOption(id, v); await p.waitForTimeout(2000); await p.waitForLoadState('networkidle'); };
const snap = async (p, opt) => { const NN = String(n++).padStart(2, '0'); await shoot(p, await annotate(p, opt), `${DIR}jordan-guide/${NN}.png`, `${DIR}jordan-${NN}.png`); };
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  const p = await c.newPage();
  const hideCookie = async () => { await p.evaluate(() => { const st = document.createElement('style'); st.textContent = '[data-aos]{opacity:1!important;transform:none!important;transition:none!important}'; document.head.appendChild(st); for (const e of document.querySelectorAll('div,section')) { if (/Cookies and Data Protection/.test(e.innerText || '') && getComputedStyle(e).position === 'fixed') e.style.display = 'none'; } }); };
  // 01 패키지·가격
  await p.goto('https://www.jordanpass.jo/Contents/Prices.aspx', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1500); await hideCookie();
  await snap(p, { top: 'Jordan Wanderer', bottom: '70 JDs', marks: [
    { t: '1 day visit to Petra', label: '페트라 1일 입장', pos: 'inline' },
    { t: 'Free entry to over 40 attractions', label: '관광지 40여 곳 입장 포함' },
    { t: '70 JDs', label: '원더러 70JD', pos: 'inline' },
    { t: 'stay a minimum of two nights (3 days)', label: '도착 전 구매 + 최소 2박이면 비자 수수료 면제' },
  ] });
  // 02~06 구매 화면
  await p.goto('https://www.jordanpass.jo/BuyNow.aspx', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(1500); await hideCookie();
  await snap(p, { top: 'You will be granted', bottom: 'during the extension period.', marks: [
    { t: 'free electronic entry visa', label: '패스를 사면 전자 입국비자 무료' },
    { t: 'sent to your registered email address', label: '전자비자는 이메일로 발송' },
    { t: 'valid for three months from the date of purchase', label: '전자비자는 구매일부터 3개월' },
    { t: 'for an additional three months at no', label: '못 가면 만료 전 무료 3개월 연장 신청' },
  ] });
  // 예시 정보 입력
  await p.fill(P + 'txtName', 'HONG GILDONG');
  await p.fill(P + 'txtEmail', 'sample@example.com');
  await p.fill(P + 'txtEmail2', 'sample@example.com');
  await p.click('.iti__selected-flag'); await p.waitForTimeout(500);
  await p.click('li.iti__country[data-country-code="kr"]'); await p.waitForTimeout(300);
  await p.fill(P + 'txtMobile', '1000000000');
  await snap(p, { top: 'Buyer Information', bottom: 'Telephone', marks: [
    { sel: P + 'txtName', label: '이름 (여권 영문)' },
    { sel: P + 'txtEmail', label: '이메일 (패스·비자 수신)' },
    { sel: P + 'txtEmail2', label: '이메일 한 번 더' },
    { sel: '.iti', box: true, label: '+82 고르고 0 뺀 휴대폰 번호', pos: 'below' },
  ] });
  await so(p, P + 'lstBoxPurposeVisit', { label: 'Visit historical sites' }).catch(e => console.log('purpose', e.message));
  await so(p, P + 'ddlAccommodationType', { label: '3 Star Hotel' });
  await so(p, P + 'ddlCityStay', { label: 'Amman Governorate' });
  await p.fill(P + 'txtStayAddress', 'SAMPLE HOTEL, AMMAN');
  await so(p, P + 'ddlNightsJordan', '3');
  await p.waitForTimeout(800);
  await snap(p, { top: 'What is the main purpose of your visit?', bottom: 'How many nights are you spending in Jordan?', marks: [
    { t: 'What is the main purpose of your visit?', label: '방문 목적 (여러 개 선택 가능)' },
    { sel: P + 'ddlAccommodationType', label: '숙소 종류', right: 34 },
    { sel: P + 'ddlCityStay', label: '머무는 주(도시)', right: 34 },
    { sel: P + 'txtStayAddress', label: '숙소 이름·주소' },
    { sel: P + 'ddlNightsJordan', box: true, label: '요르단에서 묵는 밤 수', right: 34 },
  ] });
  await so(p, P + 'ddlAirline', { label: 'Other' });
  await so(p, P + 'ddlTravellingAs', { label: 'Single/solo' });
  await so(p, P + 'ddlMonthArrival', { label: '01-2027' });
  await so(p, P + 'ddlPassTypeId', { index: 1 }); await p.waitForTimeout(2500);
  await so(p, P + 'ddlTicketsNu', '1'); await p.waitForTimeout(3000); await hideCookie();
  await snap(p, { top: 'For air travelers, which airline did you use?', bottom: 'Number Of Tickets', marks: [
    { sel: P + 'ddlAirline', label: '항공사 (목록에 없으면 Other)', right: 34 },
    { sel: P + 'ddlTravellingAs', label: '여행 형태', right: 34 },
    { sel: P + 'ddlMonthArrival', label: '도착 예정 월', right: 34 },
    { t: 'valid for use within 3 months following date of purchase', label: '구매 후 3개월 안에 입국' },
    { sel: P + 'ddlPassTypeId', box: true, label: '패키지', right: 34 },
    { sel: P + 'ddlTicketsNu', box: true, label: '인원 수', right: 34 },
  ] });
  await snap(p, { top: 'Your Order', bottom: 'Total Payment', marks: [
    { t: 'Processing Fees', label: '수수료 별도', pos: 'inline' },
    { t: 'Total Payment', label: '최종 결제 금액', pos: 'inline' },
  ] });
  await p.fill(G + 'txtPassFullName', 'HONG GILDONG');
  await so(p, G + 'ddlGender', { label: 'Male' });
  await so(p, G + 'ddlCountryId', '104');
  await so(p, G + 'ddlResidency', '104');
  await p.fill(G + 'txtPassPassportNu', 'M00000000');
  await p.fill(G + 'txtPassBirthday', '1990-01-01');
  await p.fill(G + 'txtPassportExpiryDate', '2030-01-01');
  await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.waitForTimeout(800);
  await snap(p, { top: 'Ticket Holder Information', bottom: 'Ticket Holder Information', marks: [
    { t: 'must be exactly the same as reflected in your passport', label: '이름·국적은 여권과 똑같이' },
    { sel: G + 'txtPassFullName', label: '여권 영문 이름' },
    { sel: G + 'ddlGender', label: '성별', right: 34 },
    { sel: G + 'ddlCountryId', label: '국적 South Korea', right: 34 },
    { sel: G + 'ddlResidency', label: '거주 국가', right: 34 },
    { sel: G + 'txtPassPassportNu', label: '여권 번호' },
    { sel: G + 'txtPassBirthday', label: '생년월일', right: 40 },
    { sel: G + 'txtPassportExpiryDate', label: '여권 만료일', right: 40 },
    { sel: P + 'Button1', box: true, label: '여기서부터 결제 (예시는 여기까지)', pos: 'below' },
  ] });
  await b.close();
})();
