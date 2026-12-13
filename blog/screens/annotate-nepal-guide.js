const { chromium } = require('playwright');
const fs = require('fs');
const U = '/tmp/claude-0/s/814628638377/scratchpad/userzip/';
const OUT = '/home/user/card-news/blog/screens/nepal-guide/';
// u:[x1,x2,y] 밑줄, b:[x,y,w,h] 박스, w:[x,y,w,h] 흰 박스(가림), p:[x,y,text,'l'|'r'|'c'] 라벨, crop:[x,y,w,h]
const S = [
 { f:'np-visa-01-services', crop:[40,140,1830,160], u:[], w:[],
   b:[[51,150,439,135],[960,150,439,135]],
   p:[[480,213,'도착비자 사전 신청','r'],[1390,213,'출발 전 ETA','r']] },
 { f:'np-visa-03-voa-step1-filled', crop:[1290,180,620,640], w:[],
   u:[[1318,1410,288],[1318,1578,374],[1318,1410,460],[1318,1388,546],[1321,1428,632]],
   b:[[1306,707,579,44]],
   p:[[1840,305,'English 그대로','r'],[1810,391,'South Korea','r'],[1810,477,'관광은 Tourist Visa','r'],[1830,563,'여권 번호','r'],[1870,621,'일/월/년 순서','r'],[1595,786,'입력했으면 PROCEED','c']] },
 { f:'np-visa-04-voa-step2-personal', crop:[0,64,1910,566],
   w:[[40,240,585,32]],
   u:[[44,110,152],[1271,1312,152],[47,155,238],[658,722,238],[1271,1403,238],[44,223,324],[658,688,324],[44,122,454],[658,729,454],[1274,1376,454]],
   b:[[1772,528,89,44]],
   p:[[620,168,'여권 영문 이름 그대로','r'],[1830,168,'성별','r'],[330,256,'생년월일 (일/월/년)','c'],[1200,254,'직업 (없으면 others)','r'],[1860,254,'한국 주소 (영문)','r'],[600,340,'010의 맨 앞 0은 빼고','r'],[1230,340,'이메일','r'],[590,470,'일반여권은 Ordinary','r'],[1230,470,'여권 번호','r'],[1700,415,'여권 만료일 (일/월/년)','c'],[1816,605,'다음 단계로','c']] },
 { f:'np-visa-05-voa-step3-staying', crop:[0,64,1910,712], w:[],
   u:[[40,102,234],[965,1054,234],[40,105,320],[656,775,320],[1273,1353,320],[44,124,466]],
   b:[[28,140,1849,57],[1757,674,112,44]],
   p:[[1860,169,'30일 선택 시 USD 50','r'],[890,250,'15·30·90일 중 선택','r'],[1830,250,'관광은 Tourism','r'],[595,336,'출발 공항','r'],[1200,336,'출발 국가','r'],[1860,336,'항공편명','r'],[930,482,'네팔 숙소 이름·주소','r'],[1860,482,'선택 입력','r'],[380,567,'해당 없으면 비워 둠','l'],[1813,750,'다음 단계로','c']] },
 { f:'np-tims-02-ntb-route-table', crop:[560,80,790,600], w:[], b:[],
   u:[[760,935,226],[577,1293,254]],
   p:[[577,180,'지정 노선은 가이드 동반 + 여행사 발급 TIMS 필수','l'],[1320,322,'이 노선들이 해당','r']] },
 { f:'np-acap-02-terms-payment', crop:[413,520,1080,337], w:[],
   u:[[472,1065,580],[472,1296,706],[472,876,727]],
   b:[[766,746,14,14],[724,786,200,50],[945,786,236,50]],
   p:[[1080,568,'외국인 NPR 3,000 (세금 포함)','l'],[890,725,'온라인 +2.9% / 체크포스트 발급은 2배','l'],[1130,753,'약관 동의 체크','l'],[714,811,'현장 현금 결제','r'],[1190,811,'카드 결제','l']] },
 { f:'np-acap-03-form-top', crop:[398,150,1110,790], w:[],
   u:[[426,507,342],[967,1047,342],[1238,1318,342],[426,617,428],[697,791,428],[877,931,428],[1057,1143,428],[1238,1281,428],[426,545,740]],
   b:[[418,525,130,31]],
   p:[[660,367,'이름','r'],[930,367,'없으면 비움','r'],[1200,367,'성','r'],[1455,367,'한국','r'],[660,453,'여권 번호','r'],[840,490,'생년월일','r'],[1478,490,'사진 1MB 이하','r'],[560,540,'일행은 최대 5명','l'],[930,681,'Trekking','r'],[1460,681,'ACAP 선택','r'],[645,728,'트레킹 코스 하나 선택','l']] },
 { f:'np-doi-03-recommendation-letter-required', crop:[0,360,1910,580], w:[],
   u:[[57,214,690],[977,1074,690]],
   b:[[28,385,1849,125],[45,764,895,55]],
   p:[[1870,398,'Manang Nar Phu 기준 최소 7일 요금','r'],[930,701,'받은 비자 번호','r'],[1850,701,'여권 번호','r'],[950,792,'추천서 첨부 필수 (없으면 진행 불가)','l']] },
];
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  let n = 1;
  for (const s of S) {
    const img = 'data:image/png;base64,' + fs.readFileSync(U + s.f + '.png').toString('base64');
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
    await pg.screenshot({ path: `${OUT}${String(n++).padStart(2,'0')}.png`, clip: { x: cx, y: cy, width: cw, height: ch } });
  }
  await b.close();
})();
