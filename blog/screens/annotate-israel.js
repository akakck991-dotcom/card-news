// 이스라엘 ETA-IL(israel-entry.piba.gov.il, 이스라엘 인구이민청 공식) 모바일 캡처 + 빨간 표시
// 원본: screens/israel-NN.png, 표시본: screens/israel-guide/NN.png
// 예시 정보(sample@example.com)만 입력하고 'Verify Your Email'(인증코드 발송)은 누르지 않는다.
const { chromium, devices } = require('playwright');
const { annotate, shoot } = require('./annotate-lib-me.js');
const DIR = '/home/user/card-news/blog/screens/';
const H = 'https://israel-entry.piba.gov.il/';
let n = 1;
const snap = async (p, opt) => { await p.addStyleTag({ content: 'header,.MuiAppBar-root{position:relative!important}' }); await p.evaluate(() => scrollTo(0, 0)); const NN = String(n++).padStart(2, '0'); await shoot(p, await annotate(p, opt), `${DIR}israel-guide/${NN}.png`, `${DIR}israel-${NN}.png`); };
const go = async (p, url) => { await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(2500); };
const wait = async (p) => { await p.waitForTimeout(2500); };
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  const p = await c.newPage();
  // 01 첫 화면
  await go(p, H);
  await snap(p, { top: 'Welcome!', bottom: 'Apply for an ETA-IL', marks: [
    { t: 'As of January 1st, 2025', label: '2025년 1월 1일부터 사전 승인 필수' },
    { t: 'Apply for an ETA-IL', label: '신청은 여기서', pos: 'inline' },
  ] });
  // 02 유효기간·체류·비용
  await go(p, H + 'learn-about');
  await snap(p, { top: 'Validity', bottom: 'whichever comes first.', marks: [
    { t: 'Years', label: '최대 2년 유효', pos: 'inline' },
    { t: 'Days', label: '1회 최대 90일', pos: 'inline' },
    { t: 'NIS', label: '신청비 25셰켈', pos: 'inline' },
    { t: 'You cannot get a refund after you apply', label: '신청 후 환불 불가' },
    { t: 'until your current passport expires', label: '여권 만료일이 더 빠르면 그날까지' },
  ] });
  // 03~06 자격 확인
  await go(p, H + 'form/#/EligibilityNational?lang=en-US');
  await p.locator('#nationality').click(); await p.waitForTimeout(800);
  await p.getByText('South Korea', { exact: true }).click(); await p.waitForTimeout(1000);
  await snap(p, { top: 'What is your nationality?', bottom: 'According to the citizenship', marks: [
    { sel: '#nationality', box: true, label: '국적 South Korea', right: 40 },
  ] });
  await p.getByRole('button', { name: 'Next' }).click(); await wait(p);
  await p.locator('#travelDocumentType').click(); await p.waitForTimeout(800);
  await p.getByRole('option', { name: 'Regular passport (national)' }).click(); await p.waitForTimeout(800);
  await p.locator('button[name=isBiometricPassport]', { hasText: 'Yes' }).click(); await p.waitForTimeout(800);
  await p.evaluate(() => { const e = [...document.querySelectorAll('button[name=isBiometricPassport]')].find(x => x.innerText.trim() === 'Yes'); if (e) e.id = 'ann-yes'; });
  await snap(p, { top: 'Passport Type', bottom: 'Is your passport biometric?', marks: [
    { sel: '#travelDocumentType', box: true, label: '일반 여권', right: 40 },
    { t: 'Is your passport biometric?', label: '전자여권이면 Yes', pos: 'inline' },
    { sel: '#ann-yes', box: true },
  ] });
  await p.getByRole('button', { name: 'Next' }).click(); await wait(p);
  await p.locator('#mainPurpose').click(); await p.waitForTimeout(800);
  await p.getByRole('option', { name: 'Visit (Tourism)' }).click(); await p.waitForTimeout(800);
  await snap(p, { top: 'What’s the main purpose of your visit?', bottom: 'What’s the main purpose of your visit?', marks: [
    { sel: '#mainPurpose', box: true, label: '관광이면 Visit (Tourism)', right: 40 },
  ] });
  await p.getByRole('button', { name: 'Next' }).click(); await p.getByText(/Based on your answers/).waitFor({ timeout: 30000 }); await wait(p);
  await snap(p, { top: 'Based on your answers', bottom: 'Apply for an ETA-IL', marks: [
    { t: 'you can apply for an ETA-IL', label: '한국 여권은 ETA-IL 신청 대상' },
    { t: 'NIS', label: '신청비 25셰켈', pos: 'inline' },
  ] });
  // 07 신청 단계 안내
  await go(p, H + 'apply-for-an-eta-il-1');
  await p.getByText('Get started', { exact: true }).click(); await wait(p);
  await snap(p, { top: 'Start your application', bottom: 'at least 72 hours before your departure', marks: [
    { t: 'Please answer all questions in English.', label: '모든 칸은 영어로' },
    { t: 'Verify email address', label: '① 이메일 인증', pos: 'inline' },
    { t: 'Provide travel information', label: '② 여행 정보', pos: 'inline' },
    { t: 'Enter passport details', label: '③ 여권 정보', pos: 'inline' },
    { t: 'Add personal details', label: '④ 인적 사항', pos: 'inline' },
    { t: 'Pay the 25 NIS application fee.', label: '⑤ 확인 후 결제' },
    { t: 'at least 72 hours before your departure', label: '출발 72시간 전까지 권장' },
  ] });
  // 08 신청 대상 선택 (약관 체크 후)
  await p.click('#apply-btn'); await wait(p);
  await p.check('#confirmDisclaimer'); await p.waitForTimeout(800);
  await p.getByRole('button', { name: 'Continue' }).click(); await wait(p);
  await p.getByText('My self', { exact: true }).click(); await p.waitForTimeout(800);
  await snap(p, { top: 'Who are you applying for?', bottom: 'Someone else', marks: [
    { t: 'My self', label: '본인 신청', pos: 'inline' },
    { t: 'Someone else', label: '자녀 등 대신 신청', pos: 'inline' },
    { t: 'If the applicant is under 18', label: '18세 미만은 성인이 대신 작성' },
  ] });
  // 09 이메일 입력 (인증코드 요청 버튼은 누르지 않음)
  await p.getByRole('button', { name: 'Verify your email' }).click(); await wait(p);
  await p.fill('#EmailAddress', 'sample@example.com');
  await p.fill('#ConfirmEmail', 'sample@example.com');
  await p.evaluate(() => { const e = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Verify Your Email'); if (e) e.id = 'ann-verify'; document.activeElement && document.activeElement.blur(); });
  await p.waitForTimeout(800);
  await snap(p, { top: 'Email Address Verification', bottom: 'Confirm Email Address', marks: [
    { t: 'We will send your application number', label: '신청번호·결과가 이 메일로 온다' },
    { sel: '#EmailAddress', label: '이메일', right: 14 },
    { sel: '#ConfirmEmail', label: '이메일 한 번 더', right: 14 },
    { sel: '#ann-verify', box: true, label: '누르면 인증코드 발송 (예시는 여기까지)', pos: 'below' },
  ] });
  await b.close();
})();
