const { chromium } = require('playwright');
const U='/root/.claude/uploads/7f6cb6a3-e560-5dbc-a39d-1a232288adba/';
const OUT='/home/user/card-news/blog/screens/sgac-guide/';
// u:[x1,x2,y] 밑줄, b:[x,y,w,h] 박스, p:[x,y,text,'l'|'r'] 라벨(가운데 y, l=왼쪽 기준 x, r=오른쪽 기준 x)
const S = [
 { f:'754f1f02', crop:[270,0,1370,945],
   u:[[292,392,58],[292,372,165],[558,656,165],[292,542,330],[292,372,438],[960,1140,438],[292,542,550],[292,836,690],[298,467,808]],
   b:[],
   p:[[440,43,'확인 메일 받을 이메일','l'],[690,150,'국가 코드 +82 + 휴대폰 번호','l'],[580,315,'한국에서 출발하면 SOUTH KOREA, SEOUL','l'],[410,423,'관광은 관광/휴가','l'],[1190,423,'일/월/년 순서','l'],[600,535,'싱가포르 다음 목적지 (귀국이면 서울)','l'],[520,718,'대부분 아니오','l'],[490,793,'증상이 없으면 모두 아니오','l']] },
 { f:'4d4dcc0b', crop:[270,0,1370,700],
   u:[[298,378,58],[298,398,160],[960,1060,160],[298,458,328],[298,354,438]],
   b:[[1533,542,95,47]],
   p:[[640,86,'비행기면 상업 항공편','l'],[440,145,'항공사 선택','l'],[1100,145,'편명 숫자만 (SQ601 → 601)','l'],[810,360,'호텔이면 호텔 선택','l'],[420,423,'목록에서 호텔 선택','l'],[1415,566,'다 썼으면 다음','r']] },
 { f:'d6e42e24', crop:[260,150,1390,795],
   u:[[1392,1422,355],[292,358,575]],
   b:[[1555,480,58,24]],
   p:[[1440,340,'마지막 확인 단계','l'],[1540,492,'고칠 게 있으면 편집','r'],[480,636,'입력한 내용이 맞는지 꼼꼼히 확인','l']] },
 { f:'3c4b959c', crop:[260,0,1390,600],
   u:[[324,632,418]],
   b:[[297,392,18,18],[1533,449,95,47]],
   p:[[680,400,'동의 체크','l'],[1520,473,'마지막에 제출','r']] },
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
    await pg.screenshot({ path: `${OUT}${String(6+n++).padStart(2,'0')}.png`, clip: { x: cx, y: cy, width: cw, height: ch } });
  }
  await b.close();
})();
