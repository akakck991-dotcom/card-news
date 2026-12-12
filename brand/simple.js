const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const F = path.join(__dirname,'..','fonts');
const page = (bg, svg) => `<!DOCTYPE html><html><head><style>@font-face{font-family:P;font-weight:900;src:url("file://${F}/Pretendard-Black.otf")}*{margin:0}body{width:1080px;height:1080px;background:${bg}}</style></head><body><svg width="1080" height="1080" viewBox="-540 -540 1080 1080">${svg}</svg></body></html>`;
const globe = c => `<g fill="none" stroke="${c}" stroke-width="30" stroke-linecap="round">
<circle r="280"/><ellipse rx="115" ry="280"/><line x1="-280" y1="0" x2="280" y2="0"/></g>`;
const d = {
  D: page('#0b2545', globe('#ffffff')),
  E: page('#ffffff', globe('#0b2545')),
  F: page('#0b2545', `<text x="0" y="120" text-anchor="middle" font-family="P" font-weight="900" font-size="360" fill="#ffffff" letter-spacing="-20">W</text><circle cx="190" cy="-190" r="34" fill="#ffd166"/>`),
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1080}});
for(const[k,h]of Object.entries(d)){const f=path.join(__dirname,`_${k}.html`);fs.writeFileSync(f,h);await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(__dirname,`profile_${k}.png`)});fs.unlinkSync(f);}
await b.close();})();
