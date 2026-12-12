const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const F = path.join(__dirname,'..','fonts');
const page = (bg, svg) => `<!DOCTYPE html><html><head><style>@font-face{font-family:P;font-weight:900;src:url("file://${F}/Pretendard-Black.otf")}@font-face{font-family:P;font-weight:800;src:url("file://${F}/Pretendard-ExtraBold.otf")}*{margin:0}body{width:1080px;height:1080px;background:${bg}}</style></head><body><svg width="1080" height="1080" viewBox="-540 -540 1080 1080">${svg}</svg></body></html>`;
const globe = (c,s,y) => `<g transform="translate(0,${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="30" stroke-linecap="round"><circle r="280"/><ellipse rx="115" ry="280"/><line x1="-280" y1="0" x2="280" y2="0"/></g>`;
const t = (txt,y,size,c,ls=0,w=900) => `<text x="0" y="${y}" text-anchor="middle" font-family="P" font-weight="${w}" font-size="${size}" fill="${c}" letter-spacing="${ls}">${txt}</text>`;
const d = {
  G: page('#0b2545', globe('#ffffff',.5,-170) + t('WORLD',95,136,'#ffffff',6) + t('TRAVELER',240,136,'#ffffff',6)),
  H: page('#0b2545', t('World',-10,210,'#ffffff',-6) + t('Traveler',190,210,'#ffd166',-6)),
  I: page('#0b2545', globe('#ffffff',.36,-250) + t('월드',60,180,'#ffffff',-4) + t('트래블러',240,180,'#ffffff',-4)),
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1080}});
for(const[k,h]of Object.entries(d)){const f=path.join(__dirname,`_${k}.html`);fs.writeFileSync(f,h);await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(__dirname,`profile_${k}.png`)});fs.unlinkSync(f);}
await b.close();})();
