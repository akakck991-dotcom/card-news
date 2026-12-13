const { chromium } = require('playwright');
const U='/tmp/claude-0/s/814628638377/scratchpad/userzip2/captures/';
const OUT='/home/user/card-news/blog/screens/malaysia-guide/';
// u:[x1,x2,y] 밑줄, b:[x,y,w,h] 박스, p:[x,y,text,'l'|'r'|'c'] 라벨
const S = [
 { f:'my-02-main-2026-12-14-035016.png', crop:[318,120,1270,600], u:[], b:[[890,646,125,38]],
   p:[[1032,665,'여기를 눌러 등록 시작','l']] },
 { f:'my-05-personal-section-2026-12-14-035535.png', crop:[334,300,1571,635],
   u:[[659,1466,412],[659,889,500],[1225,1455,456],[1225,1455,500],[1225,1455,544],[659,1376,588],[659,1376,632],[1225,1475,676],[399,948,834],[1225,1455,876],[1225,1455,920]],
   b:[[659,642,380,34]],
   p:[[1478,395,'여권과 똑같이 영문','l'],[762,483,'달력에서 선택','l'],[1468,461,'국적·출생 국가','l'],[1468,527,'여권 만료일 (달력 선택)','l'],[1390,593,'이메일 2번 똑같이','l'],
      [1030,659,'국적 고르면 자동','r'],[1488,659,'휴대폰 번호','l'],[960,822,'도착일은 제출일 포함 3일 이내','l'],[1468,859,'비행기면 AIR','l'],[1468,903,'출발한 나라','l']] },
 { f:'my-06-travel-section-2026-12-14-035542.png', crop:[334,165,1571,650],
   u:[[659,889,200],[659,1376,244],[659,1376,357],[659,889,401],[1225,1455,401],[659,789,445]],
   b:[[803,475,300,268],[872,773,74,29]],
   p:[[900,183,'항공편명','l'],[1390,227,'호텔이면 HOTEL/MOTEL','l'],[840,266,'영문·숫자만','l'],[1390,318,'숙소 영문 주소 (예약 확인서 복붙!)','l'],[900,384,'State 먼저 고르면','l'],[1468,384,'City 목록이 뜬다','l'],[800,428,'우편번호','l'],
      [1116,610,'퍼즐 조각을 밀어 맞추고','l'],[858,787,'마지막에 SUBMIT','r']] },
 { f:'my-07-check-registration-2026-12-14-040047.png', crop:[334,260,1238,650],
   u:[[865,1165,412],[865,1165,456]],
   b:[[865,466,150,34],[803,547,300,268],[872,865,74,29]],
   p:[[1176,395,'여권 번호','l'],[1176,439,'국적','l'],[1176,483,'등록 후 받은 PIN (꼭 보관!)','l'],[1116,680,'퍼즐 맞추고','l'],[958,880,'SUBMIT으로 조회','l']] },
];
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  let n = 1;
  for (const s of S) {
    const img = 'data:image/png;base64,' + require('fs').readFileSync(U + s.f).toString('base64');
    const els = [];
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
