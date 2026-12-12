const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const F = path.join(__dirname,'..','fonts');
const page = (bg, svg) => `<!DOCTYPE html><html><head><style>@font-face{font-family:P;font-weight:800;src:url("file://${F}/Pretendard-ExtraBold.otf")}@font-face{font-family:P;font-weight:600;src:url("file://${F}/Pretendard-SemiBold.otf")}*{margin:0}body{width:1080px;height:1080px;background:${bg}}</style></head><body><svg width="1080" height="1080" viewBox="-540 -540 1080 1080">${svg}</svg></body></html>`;
const t = (txt,y,size,c,w=800,ls=0) => `<text x="0" y="${y}" text-anchor="middle" font-family="P" font-weight="${w}" font-size="${size}" fill="${c}" letter-spacing="${ls}">${txt}</text>`;
const d = {
  J: page('#0b2545', t('World',-20,190,'#ffffff') + t('Traveler',170,190,'#ffffff')),
  K: page('#ffffff', t('World',-20,190,'#0b2545') + t('Traveler',170,190,'#0b2545')),
  L: page('#0b2545', t('world traveler',45,130,'#ffffff',600,-2)),
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1080}});
for(const[k,h]of Object.entries(d)){const f=path.join(__dirname,`_${k}.html`);fs.writeFileSync(f,h);await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(__dirname,`profile_${k}.png`)});fs.unlinkSync(f);}
await b.close();})();
