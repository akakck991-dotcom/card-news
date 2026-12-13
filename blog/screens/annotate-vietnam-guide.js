const { chromium } = require('playwright');
const U='/tmp/claude-0/s/814628638377/scratchpad/userzip2/captures/';
const OUT='/home/user/card-news/blog/screens/vietnam-guide/';
// u:[x1,x2,y] 밑줄, b:[x,y,w,h] 박스, w:[x,y,w,h] 흰 박스(가리기), p:[x,y,text,'l'|'r'|'c']
const S = [
 { f:'vn-01-home-2026-12-14-033955.png', crop:[190,0,1540,940], u:[], b:[[763,541,184,58]],
   p:[[975,570,'여기를 눌러 신청 시작','l'],[958,770,'작성 → 결제 → 결과 확인 순서','c']] },
 { f:'vn-02-instructions-2026-12-14-034003.png', crop:[540,20,1060,905], u:[[619,1319,206],[619,946,546]], b:[[967,851,172,44]],
   p:[[1325,160,'모든 정보는 영어로 정확하게','r'],[1110,620,'지정된 공항·국경으로만 출입국','l'],[1155,873,'끝까지 내려 동의 체크 → Next','l']] },
 { f:'vn-06-images-uploaded.png', crop:[190,325,1540,620], u:[[647,922,414]], b:[],
   p:[[460,347,'사진 규격: 4×6cm·JPG·2MB 미만·흰 배경','l'],[450,560,'AI 가상 인물 예시','c'],[1211,560,'가상 여권 예시','c'],[450,825,'정면 증명사진','c'],[1470,640,'여권 사진면 1장','l'],[1470,690,'하단 두 줄까지 선명하게','l']] },
 { f:'vn-07-personal-info-filled.png', crop:[190,300,1540,645],
   u:[[206,567,693],[587,948,693],[968,1329,693],[206,567,799],[968,1329,799],[206,567,905],[587,948,905]], b:[[206,341,1504,58]],
   p:[[1355,370,'하단 두 줄 인식 안 되면 다시 업로드','l'],[206,716,'여권과 똑같이 영문','l'],[587,716,'이름 (영문)','l'],[968,716,'일/월/년 순서','l'],[206,822,'Korea (South) 선택','l'],[968,822,'결과 받을 이메일','l'],[206,926,'종교 없으면 None','l'],[587,926,'출생지 (영문)','l']] },
 { f:'vn-08-validity-passport-filled.png', crop:[190,100,1540,745],
   u:[[587,840,486],[968,1710,493],[206,567,687],[587,948,687],[968,1710,687],[206,567,793],[587,948,793]], b:[],
   p:[[1570,240,'해당 없으면 모두 No','r'],[587,428,'단수/복수 선택 (복수는 50달러)','l'],[1390,436,'비자 유효 시작일·종료일','l'],[206,712,'여권 번호','l'],[587,712,'발급기관 (영문)','l'],[968,712,'일반 여권은 Ordinary','l'],[206,818,'발급일 (일/월/년)','l'],[587,818,'만료일 (일/월/년)','l']] },
 { f:'vn-09-trip-info.png', crop:[190,330,1540,400],
   u:[[206,567,490],[587,948,490],[968,1329,490],[1349,1710,490],[206,567,596],[587,948,596],[968,1329,596],[1349,1710,596],[206,567,702]], b:[[588,667,14,14]],
   p:[[206,514,'관광은 Tourist','l'],[587,514,'입국 예정일','l'],[968,514,'자동 계산됨','l'],[1349,514,'선택 입력','l'],[206,620,'숙소 영문 주소','l'],[587,620,'성·시 먼저 선택','l'],[968,620,'그다음 동·읍 선택','l'],[1349,620,'입국 공항 (목록에서 선택)','l'],[410,648,'출국 공항','l'],[1310,686,'임시거주 신고 약정 체크','l']] },
 { f:'vn-10-expenses-insurance-declare.png', crop:[190,370,1540,365],
   u:[[206,567,492],[587,948,492],[968,1710,492],[206,948,578],[968,1710,578]], b:[[206,604,16,16],[967,674,172,44]], w:[[1088,462,250,24]],
   p:[[560,474,'예상 경비 (USD)','r'],[915,474,'가입했으면 Yes','r'],[1680,474,'보험 이름 입력','r'],[915,560,'본인 부담은 Personal','r'],[1680,560,'결제수단 선택','r'],[1030,640,'허위면 거절·수수료 환불 없음 동의','l'],[1155,696,'검토 화면으로','l']] },
 { f:'vn-12-review-personal-requested.png', crop:[190,100,1540,720],
   u:[[582,660,148],[582,660,189],[582,677,271],[1344,1438,148],[1344,1441,312]], b:[[929,476,18,18]],
   p:[[1700,438,'이름·생년월일·여권번호를 여권과 대조','r'],[960,486,'연필 아이콘으로 바로 수정','l'],[1700,733,'14세 미만 동반 자녀는 아래에 추가','r']] },
 { f:'vn-14-review-security-code-next.png', crop:[190,400,1540,250], u:[], b:[[206,508,402,32],[967,588,172,44]],
   p:[[655,522,'그림 속 숫자를 그대로 입력','l'],[1155,610,'누르면 결제 단계로 넘어감','l']] },
];
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  let n = 1;
  for (const s of S) {
    const img = 'data:image/png;base64,' + require('fs').readFileSync(U + s.f).toString('base64');
    const els = [];
    for (const [x, y, w, h] of (s.w || [])) els.push(`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#fff"></div>`);
    for (const [x1, x2, y] of s.u) els.push(`<div style="position:absolute;left:${x1}px;top:${y}px;width:${x2-x1}px;height:4px;background:#e1141e"></div>`);
    for (const [x, y, w, h] of s.b) els.push(`<div style="position:absolute;left:${x-6}px;top:${y-6}px;width:${w+12}px;height:${h+12}px;border:4px solid #e1141e;border-radius:12px;box-sizing:border-box"></div>`);
    for (const [x, y, t, a] of s.p) {
      const tr = a === 'r' ? 'translate(-100%,-50%)' : a === 'c' ? 'translate(-50%,-50%)' : 'translateY(-50%)';
      els.push(`<div style="position:absolute;left:${x}px;top:${y}px;transform:${tr};background:#e1141e;color:#fff;font:700 22px/1 'Noto Sans CJK KR',sans-serif;padding:7px 12px;border-radius:8px;white-space:nowrap;letter-spacing:-.3px">${t}</div>`);
    }
    await pg.setContent(`<html><body style="margin:0"><div style="position:relative;width:1920px;height:945px;background:url(${img})">${els.join('')}</div></body></html>`);
    const [cx, cy, cw, ch] = s.crop;
    await pg.screenshot({ path: `${OUT}0${n++}.png`, clip: { x: cx, y: cy, width: cw, height: ch } });
  }
  await b.close();
})();
