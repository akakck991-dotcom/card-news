const { chromium } = require('playwright');
const U='/tmp/claude-0/s/814628638377/scratchpad/userzip/';
const OUT='/home/user/card-news/blog/screens/maldives-guide/';
// u:[x1,x2,y] 밑줄, b:[x,y,w,h] 박스, p:[x,y,text,'l'|'r'|'c'] 라벨, m:[x,y,w,h,color] 개인정보 가림
const S = [
 { f:'mv-imuga-01-landing', crop:[290,170,1000,480], m:[],
   u:[[313,817,333],[313,843,362]], b:[[313,424,175,46]],
   p:[[862,348,'도착 항공편 기준 96시간 이내, 무료','l'],[735,447,'처음 작성은 New Declaration','l']] },
 { f:'mv-imuga-02-email-verify', crop:[460,150,1000,680], m:[],
   u:[[725,818,545],[725,1083,567]], b:[[690,672,525,38],[690,728,525,38]],
   p:[[1275,267,'총 6단계','l'],[1098,556,'여권·항공편·숙소 준비','l'],[1215,648,'이메일 주소 입력','r'],[1215,800,'누르면 6자리 코드가 메일로 온다','r']] },
 { f:'mv-imuga-03-purpose', crop:[280,150,1170,760], m:[[895,231,166,24,'#162556']],
   u:[], b:[[498,494,291,76],[1347,848,86,40]],
   p:[[486,532,'관광은 Holiday','r'],[1335,868,'선택 후 Next','r']] },
 { f:'mv-imuga-04-personal', crop:[470,100,980,845], m:[[530,864,165,26,'#ffffff']],
   u:[[497,578,341],[964,1024,341],[964,1047,440],[497,614,580],[964,1104,580],[497,551,720],[964,1109,720],[964,1066,844]], b:[],
   p:[[1090,168,'여권 사진으로 자동 입력(선택)','l'],[590,331,'이름(영문)','l'],[1036,331,'성(영문)','l'],[1058,430,'생년월일 (년.월.일)','l'],
      [626,570,'여권 번호','l'],[1116,570,'여권 만료일','l'],[562,710,'국적','l'],[1120,710,'거주 국가','l'],[1078,834,'+82 선택 후 휴대폰 번호','l']] },
 { f:'mv-imuga-05-travel-top', crop:[470,300,980,645], m:[[895,131,166,24,'#162556']],
   u:[[522,709,500],[964,1047,500],[522,601,599],[522,616,764],[964,1190,764],[522,666,863]], b:[[523,641,860,78]],
   p:[[720,492,'출발 국가','l'],[1058,492,'도착 공항','l'],[1383,583,'오늘~3일 뒤만 선택 가능 (96시간)','r'],[628,756,'항공편 선택','l'],[1200,756,'예약번호(PNR)','l'],[678,855,'체류 일수','l']] },
 { f:'mv-imuga-06-travel-departure', crop:[470,170,980,620], m:[],
   u:[[522,631,275],[522,638,500],[964,1066,500],[522,780,591],[964,1140,591]], b:[[523,606,210,38],[1347,735,86,40]],
   p:[[642,267,'등록 숙소 목록에서 선택 (여러 곳이면 모두)','l'],[650,492,'출국 공항','l'],[1078,492,'출국 날짜','l'],[628,681,'귀국·다음 항공권 있으면 Yes','c'],[1173,681,'몰디브 다음 목적지','c'],[1335,755,'다음은 Health·Customs','r']] },
];
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1920, height: 945 }, deviceScaleFactor: 1 });
  let n = 1;
  for (const s of S) {
    const img = 'data:image/png;base64,' + require('fs').readFileSync(U + s.f + '.png').toString('base64');
    const els = [];
    for (const [x, y, w, h, c] of s.m) els.push(`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c}"></div>`);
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
