const { chromium } = require('playwright');
const path = require('path');
const F = path.join(__dirname, '..', 'fonts');
const font = `@font-face{font-family:P;font-weight:900;src:url("file://${F}/Pretendard-Black.otf")}
@font-face{font-family:P;font-weight:700;src:url("file://${F}/Pretendard-Bold.otf")}`;
const wrap = (bg, inner) => `<!DOCTYPE html><html><head><style>${font}
*{margin:0;padding:0}body{width:1080px;height:1080px;background:${bg};display:flex;align-items:center;justify-content:center;font-family:P}
</style></head><body>${inner}</body></html>`;
// 지구본 (위경선) + 비행기 궤도
const globe = (c, w) => `
<circle cx="0" cy="0" r="300" fill="none" stroke="${c}" stroke-width="${w}"/>
<ellipse cx="0" cy="0" rx="130" ry="300" fill="none" stroke="${c}" stroke-width="${w*0.75}"/>
<line x1="0" y1="-300" x2="0" y2="300" stroke="${c}" stroke-width="${w*0.75}"/>
<path d="M-283,-100 Q0,-70 283,-100" fill="none" stroke="${c}" stroke-width="${w*0.75}"/>
<line x1="-300" y1="0" x2="300" y2="0" stroke="${c}" stroke-width="${w*0.75}"/>
<path d="M-283,100 Q0,130 283,100" fill="none" stroke="${c}" stroke-width="${w*0.75}"/>`;
const plane = (c) => `<path d="M0,-22 L10,-6 L44,6 L44,14 L10,8 L8,32 L18,40 L18,46 L0,41 L-18,46 L-18,40 L-8,32 L-10,8 L-44,14 L-44,6 L-10,-6 Z" fill="${c}"/>`;
const designs = {
  // A: 남색 배경 + 흰 지구본 + 노란 궤도와 비행기
  A: wrap('linear-gradient(150deg,#0b2545,#13406b)', `<svg width="1080" height="1080" viewBox="-540 -540 1080 1080">
    ${globe('#ffffff', 26)}
    <ellipse cx="0" cy="0" rx="430" ry="150" fill="none" stroke="#ffd166" stroke-width="18" stroke-dasharray="40 26" transform="rotate(-24)"/>
    <g transform="rotate(-24) translate(392,-62) rotate(110) scale(2.2)">${plane('#ffd166')}</g></svg>`),
  // B: WT 모노그램 + 궤도
  B: wrap('linear-gradient(150deg,#0e7c86,#0b3c5d)', `<div style="position:relative;width:1080px;height:1080px;display:flex;align-items:center;justify-content:center">
    <svg style="position:absolute;inset:0" width="1080" height="1080" viewBox="-540 -540 1080 1080">
      <ellipse cx="0" cy="0" rx="420" ry="170" fill="none" stroke="#ffffff" stroke-opacity=".9" stroke-width="16" transform="rotate(-20)"/>
      <g transform="rotate(-20) translate(378,-74) rotate(112) scale(2)">${plane('#ffd166')}</g></svg>
    <span style="position:relative;color:#fff;font-weight:900;font-size:420px;letter-spacing:-30px;line-height:1">WT</span></div>`),
  // C: 흰 배경 + 남색 지구본 + 아래 작은 글자
  C: wrap('#f6f1e7', `<svg width="1080" height="1080" viewBox="-540 -540 1080 1080">
    <g transform="translate(0,-60) scale(.82)">${globe('#0b2545', 30)}
    <ellipse cx="0" cy="0" rx="430" ry="150" fill="none" stroke="#e76f51" stroke-width="20" transform="rotate(-24)"/>
    <g transform="rotate(-24) translate(392,-62) rotate(110) scale(2.4)">${plane('#e76f51')}</g></g>
    <text x="0" y="330" text-anchor="middle" font-family="P" font-weight="900" font-size="66" letter-spacing="4" fill="#0b2545">WORLD TRAVELER</text></svg>`),
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  for (const [k, html] of Object.entries(designs)) {
    const f = path.join(__dirname, `_${k}.html`); require('fs').writeFileSync(f, html); await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, `profile_${k}.png`) }); require('fs').unlinkSync(f);
  }
  await b.close();
})();
