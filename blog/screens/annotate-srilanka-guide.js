// 스리랑카 ETA 작성법 이미지 (블로거가 직접 찍은 eta.gov.lk 캡처 + 빨간 표시)
const { chromium } = require('playwright');
const U = '/tmp/claude-0/s/814628638377/scratchpad/userzip/';
const OUT = '/home/user/card-news/blog/screens/srilanka-guide/';
// u:[x1,x2,y] 밑줄, b:[x,y,w,h] 박스, p:[x,y,text,'l'|'r'|'c'] 라벨, w:[x,y,w,h,text] 흰 박스(개인정보 가림 + 예시 값), fs: 라벨 글자 크기
const S = [
  { f: 'lk-eta-01-notice.png', crop: [561, 100, 798, 705], fs: 20,
    u: [[709, 1227, 612], [590, 1314, 777], [590, 1259, 796]],
    b: [[1055, 244, 256, 22]],
    p: [[1314, 131, '2026.5.25부터 관광 ETA 무료 · 30일', 'r'], [1306, 255, '한국 포함', 'r'], [1314, 525, '무료여도 입국 전 ETA 신청은 필수', 'r']] },
  { f: 'lk-eta-06-terms.png', crop: [552, 120, 800, 825], fs: 20,
    u: [[717, 1332, 440], [572, 1332, 461], [572, 740, 481], [592, 834, 837], [592, 962, 865], [592, 814, 893], [572, 1332, 926]],
    b: [],
    p: [[1332, 512, '한국 포함 40개국 관광 ETA 무료', 'r'], [980, 845, '여권번호·국적·생년월일은 정확히', 'l'], [1332, 897, '틀리면 도착 때 비자 비용을 다시 냄', 'r']] },
  { f: 'lk-eta-07-visa-type.png', crop: [448, 100, 1024, 300], fs: 18,
    u: [[587, 648, 149]],
    b: [[583, 157, 116, 18]],
    p: [[712, 162, '관광은 개인 신청', 'l'], [1050, 370, '작성 → 검토 → 결제 → 확인서 순서', 'c']] },
  { f: 'lk-eta-09-personal.png', crop: [752, 108, 600, 538], fs: 15,
    u: [[764, 881, 279], [764, 865, 309], [764, 792, 339], [764, 829, 369], [764, 878, 399], [764, 805, 429], [764, 820, 459], [764, 895, 489], [764, 820, 519], [764, 854, 549], [764, 900, 579], [764, 873, 609], [764, 875, 639]],
    b: [[820, 118, 92, 32]],
    p: [[1200, 271, '여권 영문 성', 'r'], [1200, 301, '여권 영문 이름', 'r'], [1064, 331, '남성 MR / 여성 MS', 'l'], [1003, 361, '달력 선택 (월-일-연도)', 'l'], [1003, 391, '생년월일 한 번 더', 'l'],
      [1064, 421, '성별', 'l'], [1064, 451, 'KOREA [Republic of (South)]', 'l'], [1064, 481, '출생 국가', 'l'], [1200, 511, '직업 (선택)', 'r'], [1200, 535, '여권 번호', 'r'], [1200, 565, '여권 번호 한 번 더', 'r'], [1003, 601, '여권 발급일', 'l'], [1003, 631, '여권 만료일', 'l']] },
  { f: 'lk-eta-10-travel.png', crop: [752, 268, 680, 630], fs: 15,
    w: [[906, 557, 298, 14, '1 SAMPLE-RO'], [906, 587, 298, 14, ''], [906, 677, 298, 14, '00000'], [906, 875, 298, 14, '00821012345678']],
    u: [[764, 812, 340], [764, 868, 360], [764, 871, 390], [764, 845, 420], [764, 856, 450], [764, 830, 480], [764, 876, 510], [764, 842, 572], [764, 787, 632], [764, 791, 662], [764, 857, 722], [764, 870, 779], [764, 842, 834], [764, 888, 862], [764, 861, 890]],
    b: [],
    p: [[1064, 319, '최근 14일 머문 나라', 'l'], [1064, 352, '30일 선택', 'l'], [1003, 382, '도착 예정일 (달력)', 'l'], [1064, 412, '관광은 Sightseeing or Holidaying', 'l'], [1200, 442, '출발 공항 (예: INCHEON)', 'r'], [1200, 472, '항공사 (선택)', 'r'], [1200, 502, '항공편명', 'r'],
      [1200, 564, '한국 집 주소 (영문)', 'r'], [1200, 624, '도시', 'r'], [1200, 654, '시·도', 'r'], [1064, 714, '거주 국가', 'l'], [1145, 752, '숙소 주소 (예약 확인서 복붙!)', 'l'], [1200, 826, '승인 메일 받을 이메일', 'r'], [1200, 854, '이메일 한 번 더', 'r'], [1200, 882, '0082부터 숫자만', 'r']] },
  { f: 'lk-eta-11-declaration.png', crop: [752, 680, 588, 245], fs: 15,
    u: [[764, 1024, 738], [764, 1175, 768], [764, 1016, 798]],
    b: [[1266, 722, 36, 76], [764, 835, 290, 16], [1225, 886, 38, 18]],
    p: [[1300, 699, '해당 없으면 모두 No', 'r'], [1062, 843, '내용 다시 확인 후 체크', 'l'], [1216, 895, '다음: 검토 화면', 'r']] },
];
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 2 });
  let n = 1;
  for (const s of S) {
    const img = 'data:image/png;base64,' + require('fs').readFileSync(U + s.f).toString('base64');
    const els = [];
    for (const [x, y, w, h, t] of (s.w || [])) els.push(`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#eefafd;border:1px solid #7fb9cf;box-sizing:border-box;font:11px/12px Arial,sans-serif;color:#555;padding-left:2px">${t}</div>`);
    for (const [x1, x2, y] of s.u) els.push(`<div style="position:absolute;left:${x1}px;top:${y}px;width:${x2 - x1}px;height:3px;background:#e1141e"></div>`);
    for (const [x, y, w, h] of s.b) els.push(`<div style="position:absolute;left:${x - 5}px;top:${y - 5}px;width:${w + 10}px;height:${h + 10}px;border:3px solid #e1141e;border-radius:8px;box-sizing:border-box"></div>`);
    for (const [x, y, t, a] of s.p) {
      const tr = a === 'r' ? 'translate(-100%,-50%)' : a === 'c' ? 'translate(-50%,-50%)' : 'translateY(-50%)';
      els.push(`<div style="position:absolute;left:${x}px;top:${y}px;transform:${tr};background:#e1141e;color:#fff;font:700 ${s.fs}px/1 'Noto Sans CJK KR',sans-serif;padding:5px 9px;border-radius:7px;white-space:nowrap;letter-spacing:-.3px">${t}</div>`);
    }
    await pg.setContent(`<html><body style="margin:0"><div style="position:relative;width:1920px;height:945px;background:url(${img})">${els.join('')}</div></body></html>`);
    const [cx, cy, cw, ch] = s.crop;
    await pg.screenshot({ path: `${OUT}0${n++}.png`, clip: { x: cx, y: cy, width: cw, height: ch } });
  }
  await b.close();
})();
