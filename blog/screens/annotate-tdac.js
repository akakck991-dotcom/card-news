const { chromium } = require('playwright');
const U='/root/.claude/uploads/7f6cb6a3-e560-5dbc-a39d-1a232288adba/';
const OUT='/home/user/card-news/blog/screens/tdac-guide/';
// u:[x1,x2,y] 밑줄, b:[x,y,w,h] 박스, p:[x,y,text,'l'|'r'] 라벨(가운데 y, l=왼쪽 기준 x, r=오른쪽 기준 x)
const S = [
 { f:'54e8b8d8', crop:[150,60,1620,520], u:[], b:[[177,354,620,72],[810,268,300,65]],
   p:[[487,452,'여기를 눌러 입국카드 작성 시작','c'],[1120,300,'보안 확인에 \'성공\'이 뜨면 진행','l'],[1433,452,'제출한 카드 수정은 여기','c']] },
 { f:'cffc803b', crop:[360,55,1500,830],
   u:[[633,730,350],[1388,1469,350],[630,730,408],[1374,1469,408],[562,730,466],[635,730,584],[674,730,644],[501,730,704],[652,730,762],[1384,1469,584],[1405,1469,644],[1298,1469,704]],
   b:[[1748,788,90,36]],
   p:[[565,284,'여권 사진으로 자동 입력 (선택)','l'],[1092,338,'성 (영문)','r'],[1830,338,'이름 (영문)','r'],[1092,397,'없으면 비워 둠','r'],[1830,397,'여권 번호','r'],[1058,455,'한국 국적','r'],
      [620,573,'년/월/일 순서','r'],[662,633,'성별','r'],[484,693,'거주 국가','r'],[1110,751,'국가번호 82 + 휴대폰 번호','l'],[1830,573,'직업 (영문)','r'],[1830,632,'무비자면 비워 둠','r'],[1795,693,'거주 도시','r'],[1738,806,'다음 단계로','r']] },
 { f:'bf937ab9', crop:[360,55,1500,880],
   u:[[747,853,350],[573,853,408],[723,853,466],[742,853,524],[714,853,584],[694,853,642],[377,547,692]],
   b:[],
   p:[[1110,339,'입국 날짜','l'],[1235,397,'출발 국가','l'],[1250,455,'여행 목적 (관광은 HOLIDAY)','l'],[1360,513,'비행기면 AIR','l'],[1250,573,'COMMERCIAL FLIGHT 선택','l'],[1235,631,'항공편명 (예: KE651)','l'],[560,680,'출국 정보는 선택 입력','l']] },
 { f:'940185bf', crop:[360,235,1500,665],
   u:[[586,853,393],[789,853,451],[793,853,683],[406,675,270]],
   b:[[1748,788,90,36]],
   p:[[805,323,'환승만 하고 태국에 안 머물면 체크','l'],[1250,382,'숙소 종류 (호텔 등)','l'],[1235,440,'숙소가 있는 지역','l'],[1235,498,'세부 지역·우편번호는 선택','l'],[1825,700,'숙소 영문 주소 (예약 확인서 복붙!)','r'],[1738,806,'다음 단계로','r']] },
 { f:'a58ffe9a', crop:[360,70,1520,570],
   u:[[379,1106,358]],
   b:[[1607,507,163,36],[1786,507,83,36]],
   p:[[1120,346,'입국 전 2주 동안 머문 나라','l'],[1770,572,'일행이 있으면 추가','r'],[1869,612,'다 썼으면 Preview','r']] },
 { f:'e80024ca', crop:[0,55,1920,890],
   u:[[84,364,142]],
   b:[],
   p:[[380,128,'입력한 내용이 맞는지 마지막으로 확인','l']] },
 { f:'11afaba3', crop:[0,622,1920,323],
   u:[[199,641,800]],
   b:[[33,833,20,20],[1804,879,78,37],[1709,702,73,36]],
   p:[[1115,786,'TDAC를 받을 이메일','l'],[470,842,'약관 동의 체크','l'],[1790,897,'마지막에 Submit (제출)','r'],[1698,720,'고칠 게 있으면 Edit','r']] },
];
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  let n = 1;
  for (const s of S) {
    const img = 'data:image/png;base64,' + require('fs').readFileSync(U + s.f + '-image.png').toString('base64');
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
