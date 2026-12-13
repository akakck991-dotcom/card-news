// 블로거가 직접 찍은 인도 e-Visa·e-Arrival 공식 화면 + 공식 Sample e-Visa Application PDF에 빨간 표시
const { chromium } = require('playwright');
const fs = require('fs');
const U = '/tmp/claude-0/s/814628638377/scratchpad/userzip/';
const OUT = '/home/user/card-news/blog/screens/india-guide/';
// u:[x1,x2,y] 밑줄, b:[x,y,w,h] 박스, p:[x,y,text,'l'|'r'|'c'] 라벨(가운데 y)
// fs: 라벨 글자 크기(원본 픽셀 기준), dsf: 확대 배율, W/H: 원본 크기
const S = [
 // 01 e-Visa 포털 메뉴
 { f: 'in-evisa-01-portal.png', W: 1920, H: 945, fs: 20, dsf: 1, crop: [178, 250, 1400, 625],
   u: [], b: [[189, 305, 365, 32], [514, 781, 171, 88], [690, 781, 171, 88], [867, 781, 171, 88], [1219, 781, 171, 88]],
   p: [[565, 321, '신청 전에 안내문부터 확인', 'l'], [599, 766, '새로 신청', 'c'], [775, 766, '저장한 신청서 이어서', 'c'], [952, 766, '결제 확인', 'c'], [1304, 766, '승인 여부 확인', 'c']] },
 // 02 Sample 2쪽: 신청인·여권 정보
 { f: 'in-evisa-sampleform-p2.png', W: 1105, H: 1430, fs: 10, dsf: 2.5, crop: [236, 795, 640, 545],
   u: [[300, 440, 912], [243, 448, 940], [338, 440, 1017], [337, 440, 1048], [289, 440, 1103], [369, 440, 1146], [380, 440, 1193], [243, 440, 1215]],
   b: [[555, 856, 82, 10], [464, 1320, 77, 18]],
   p: [[658, 861, '임시 신청번호 꼭 메모', 'l'], [658, 897, '성·이름 모두 여권과 똑같이', 'l'], [658, 935, '이름 바꾼 적 있으면 체크', 'l'], [658, 1012, '해당 없으면 NA', 'l'], [658, 1043, '눈에 띄는 신체 특징', 'l'], [658, 1090, '출생으로 받은 국적이면 BY BIRTH', 'l'],
       [658, 1141, '여권 번호', 'l'], [658, 1180, '발급일·만료일 일/월/년 순서', 'l'], [658, 1210, '다른 여권 없으면 No', 'l'], [547, 1329, '다 썼으면 Save and Continue', 'l']] },
 // 03 Sample 3쪽: 주소·가족
 { f: 'in-evisa-sampleform-p3.png', W: 1105, H: 1430, fs: 10, dsf: 2.5, crop: [203, 360, 702, 575],
   u: [[352, 428, 404], [389, 428, 509], [314, 428, 541], [396, 472, 637], [396, 472, 738], [316, 428, 854]],
   b: [[455, 912, 85, 19]],
   p: [[672, 398, '현재 주소 (한 줄 35자 이내)', 'l'], [672, 455, '시·도 / 우편번호', 'l'], [672, 497, '연락처 하나는 꼭 입력', 'l'], [672, 535, '주소가 같으면 체크', 'l'], [672, 645, '아버지 이름·국적·출생지', 'l'], [672, 746, '어머니 이름·국적·출생지', 'l'], [672, 848, '결혼 여부', 'l'], [672, 872, '파키스탄 관련 질문, 해당 없으면 No', 'l'], [546, 921, 'Save and Continue', 'l']] },
 // 04 Sample 4쪽: 방문 정보
 { f: 'in-evisa-sampleform-p4.png', W: 1105, H: 1430, fs: 10, dsf: 2.5, crop: [189, 360, 733, 650],
   u: [[337, 423, 412], [222, 423, 459], [289, 423, 524], [269, 423, 556], [196, 510, 717], [283, 423, 770], [197, 540, 816], [314, 423, 860], [298, 423, 923]],
   b: [[452, 987, 88, 19]],
   p: [[678, 410, '방문할 도시 (예: DELHI, AGRA)', 'l'], [678, 453, '호텔·여행사 예약 여부', 'l'], [678, 519, '인도에서 나갈 공항', 'l'], [678, 556, '첫 방문이면 No', 'l'], [678, 712, '체류 거절 이력', 'l'], [678, 769, '최근 10년 방문국', 'l'], [678, 813, '최근 3년 남아시아 방문 여부', 'l'], [678, 860, '인도 내 연락처 (이름·주소·전화)', 'l'], [678, 922, '한국 비상 연락처', 'l'], [546, 997, 'Save and Continue', 'l']] },
 // 05 Sample 5쪽 위: 추가 질문
 { f: 'in-evisa-sampleform-p5.png', W: 1105, H: 1430, fs: 10, dsf: 2.5, crop: [245, 265, 617, 385],
   u: [], b: [[527, 343, 52, 215], [282, 585, 10, 10], [467, 627, 73, 19]],
   p: [[585, 450, '해당 없으면 모두 No', 'l'], [282, 576, '사실대로 썼다는 확인 체크', 'l'], [546, 637, 'Save and Continue', 'l']] },
 // 06 Sample 5쪽 아래: 사진 업로드
 { f: 'in-evisa-sampleform-p5.png', W: 1105, H: 1430, fs: 10, dsf: 2.5, crop: [236, 832, 636, 210],
   u: [[258, 400, 1001], [258, 400, 1011]], b: [[452, 853, 47, 14], [511, 879, 58, 19]],
   p: [[505, 860, '얼굴 사진 고르기', 'l'], [575, 889, 'Upload Photo', 'l'], [410, 1001, 'JPEG, 10KB~1MB, 최소 350x350픽셀', 'l']] },
 // 07 Sample 6쪽: 여권 PDF 업로드
 { f: 'in-evisa-sampleform-p6.png', W: 1105, H: 1430, fs: 10, dsf: 2.5, crop: [248, 285, 610, 325],
   u: [[279, 320, 465], [279, 346, 479], [279, 339, 493]], b: [[492, 366, 46, 15], [623, 363, 52, 16], [431, 561, 8, 9], [534, 579, 38, 23]],
   p: [[515, 395, '여권 사진면 PDF', 'c'], [649, 395, 'Upload Document', 'c'], [355, 479, 'PDF, 10KB~300KB', 'l'], [578, 591, '체크 후 Confirm', 'l']] },
 // 08 Sample 8쪽: 결제
 { f: 'in-evisa-sampleform-p8.png', W: 1105, H: 1430, fs: 10, dsf: 2.5, crop: [237, 330, 633, 410],
   u: [[427, 576, 366]], b: [[529, 678, 26, 11], [508, 700, 43, 21], [554, 700, 44, 21]],
   p: [[582, 360, '신청번호 꼭 메모', 'l'], [520, 683, '서약 Yes', 'r'], [503, 710, '바로 결제', 'r'], [603, 710, '나중에 결제', 'l']] },
 // 09 e-Arrival 입력 화면
 { f: 'in-earrival-02-filled-top.png', W: 1920, H: 945, fs: 19, dsf: 1, crop: [600, 240, 1080, 640],
   u: [[619, 796, 300], [1149, 1273, 300], [620, 736, 381], [1149, 1202, 381], [619, 820, 517], [913, 1126, 517], [619, 728, 631], [1148, 1181, 631], [1412, 1460, 631], [619, 674, 745], [971, 1083, 745], [1324, 1512, 745]],
   b: [[636, 826, 190, 45]],
   p: [[1125, 324, '여권과 똑같이 영문', 'r'], [1622, 324, '국적', 'r'], [1125, 405, '여권 번호', 'r'], [1404, 405, '관광은 TOURIST', 'l'], [875, 498, '달력에서 날짜 선택', 'r'], [1655, 498, '최근 6일 동안 있었던 나라', 'r'], [1125, 655, '첫 숙소 영문 주소', 'r'], [1390, 612, '주', 'r'], [1655, 612, '지역', 'r'], [950, 769, '이메일', 'r'], [1300, 715, '국가번호 82 + 휴대폰', 'r'], [1655, 715, '비상 연락처 (선택)', 'r'], [840, 848, '일행이 있으면 추가', 'l']] },
 // 10 e-Arrival 제출 직전
 { f: 'in-earrival-03-submit-before.png', W: 1920, H: 945, fs: 19, dsf: 1, crop: [600, 590, 1080, 270],
   u: [[619, 672, 694]], b: [[1160, 692, 20, 19], [1539, 789, 122, 51]],
   p: [[775, 722, '그림 글자 입력', 'r'], [1655, 650, '서약 확인 체크', 'r'], [1525, 815, '마지막에 Submit (제출)', 'r']] },
];
(async () => {
  const b = await chromium.launch();
  let n = 1;
  for (const s of S) {
    const pg = await b.newPage({ viewport: { width: s.W, height: s.H }, deviceScaleFactor: s.dsf });
    const img = 'data:image/png;base64,' + fs.readFileSync(U + s.f).toString('base64');
    const k = s.fs / 22, els = [];
    for (const [x1, x2, y] of s.u) els.push(`<div style="position:absolute;left:${x1}px;top:${y}px;width:${x2 - x1}px;height:${Math.max(2, 4 * k)}px;background:#e1141e"></div>`);
    for (const [x, y, w, h] of s.b) els.push(`<div style="position:absolute;left:${x - 6 * k}px;top:${y - 6 * k}px;width:${w + 12 * k}px;height:${h + 12 * k}px;border:${Math.max(2, 4 * k)}px solid #e1141e;border-radius:${12 * k}px;box-sizing:border-box"></div>`);
    for (const [x, y, t, a] of s.p) {
      const tr = a === 'r' ? 'translate(-100%,-50%)' : a === 'c' ? 'translate(-50%,-50%)' : 'translateY(-50%)';
      els.push(`<div style="position:absolute;left:${x}px;top:${y}px;transform:${tr};background:#e1141e;color:#fff;font:700 ${s.fs}px/1 'Noto Sans CJK KR',sans-serif;padding:${7 * k}px ${12 * k}px;border-radius:${8 * k}px;white-space:nowrap;letter-spacing:-.3px">${t}</div>`);
    }
    await pg.setContent(`<html><body style="margin:0"><div style="position:relative;width:${s.W}px;height:${s.H}px;background:url(${img}) 0 0/${s.W}px ${s.H}px">${els.join('')}</div></body></html>`);
    const [cx, cy, cw, ch] = s.crop;
    await pg.screenshot({ path: `${OUT}${String(n++).padStart(2, '0')}.png`, clip: { x: cx, y: cy, width: cw, height: ch } });
    await pg.close();
  }
  await b.close();
})();
