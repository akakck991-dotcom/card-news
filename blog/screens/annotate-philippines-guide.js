const { chromium } = require('playwright');
const U='/tmp/claude-0/s/814628638377/scratchpad/userzip2/captures/';
const OUT='/home/user/card-news/blog/screens/philippines-guide/';
// u:[x1,x2,y] 밑줄, b:[x,y,w,h] 박스, p:[x,y,text,'l'|'r'|'c'] 라벨
const S = [
 { f:'ph-06-korean-landing-2026-12-14-040118.png', crop:[0,0,1920,840], u:[],
   b:[[1726,27,82,20],[520,261,384,50],[597,209,230,44]],
   p:[[1812,82,'언어를 Korean으로 바꿀 수 있음','r'],[925,286,'여기를 눌러 로그인·계정 만들기','l'],[580,231,'등록은 완전 무료','r'],[525,445,'eGovPH 앱으로도 가능','r']] },
 { f:'ph-02-signin-2026-12-14-035609.png', crop:[100,140,1060,590], u:[],
   b:[[232,216,496,140],[232,464,496,60],[232,572,496,60],[330,640,300,65]],
   p:[[745,286,'계정이 있으면 여기로 로그인','l'],[745,494,'eGovPH는 필리핀 번호 기준','l'],[745,602,'처음이면 Create an account','l'],[645,673,'보안 확인 \'성공\'이 뜨면 진행','l']] },
 { f:'ph-05-egovph-login-2026-12-14-035912.png', crop:[340,240,1160,470], u:[],
   b:[[745,467,430,48],[1110,437,68,20]],
   p:[[730,491,'필리핀 번호(+63) 입력이 기본','r'],[1195,447,'이메일로 하려면 Use email','l']] },
 { f:'ph-03-create-account-email-2026-12-14-035631.png', crop:[100,280,1060,320], u:[],
   b:[[232,340,496,68],[232,415,496,60]],
   p:[[745,374,'자주 쓰는 이메일 입력','l'],[745,445,'Continue를 누르면 인증 코드 발송','l']] },
 { f:'ph-04-otp-wall-2026-12-14-035644.png', crop:[100,190,1060,420], u:[],
   b:[[232,304,496,90],[232,458,496,50],[232,516,496,60]],
   p:[[745,349,'메일로 온 6자리 숫자','l'],[745,483,'코드 도착까지 3분쯤 걸릴 수 있음','l'],[745,546,'입력 후 Continue','l']] },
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
