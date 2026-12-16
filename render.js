// 사용법: node render.js posts/2026-12-12.json [출력폴더]
// JSON(카드 내용) → 1080x1350 JPEG 카드 이미지들
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const W = 1080, H = 1350;
const FONT_DIR = path.join(__dirname, 'fonts');

const THEMES = {
  winter: { bg1: '#0f2a4a', bg2: '#1f5f8b', accent: '#9fd8ff', card: '#ffffff', ink: '#13263d', sub: '#5b6b7f' },
  ocean:  { bg1: '#04404f', bg2: '#0a8a8a', accent: '#ffd166', card: '#ffffff', ink: '#0d2b33', sub: '#5a6e73' },
  sunset: { bg1: '#5b1e3d', bg2: '#e0673a', accent: '#ffd9a0', card: '#fffaf5', ink: '#3a1626', sub: '#7a6060' },
  forest: { bg1: '#163a2b', bg2: '#3f7d4f', accent: '#d8f0a8', card: '#ffffff', ink: '#16302a', sub: '#5e6f66' },
};

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const br = s => esc(s).replace(/\n/g, '<br>');

function fontFace() {
  const w = { Regular: 400, SemiBold: 600, Bold: 700, ExtraBold: 800, Black: 900 };
  return Object.entries(w).map(([n, v]) =>
    `@font-face{font-family:P;font-weight:${v};src:url("file://${FONT_DIR}/Pretendard-${n}.otf")}`).join('\n');
}

function shell(t, inner, page, total, handle) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${fontFace()}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;font-family:P,sans-serif;color:${t.ink};word-break:keep-all;
 background:linear-gradient(160deg,${t.bg1} 0%,${t.bg2} 100%);position:relative;overflow:hidden}
.deco{position:absolute;border-radius:50%;background:${t.accent};opacity:.12}
.foot{position:absolute;left:80px;right:80px;bottom:56px;display:flex;justify-content:space-between;
 color:rgba(255,255,255,.75);font-size:28px;font-weight:600;letter-spacing:.5px}
.dots{display:flex;gap:10px;align-items:center}.dots i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.35)}
.dots i.on{background:${t.accent};width:28px;border-radius:5px}
</style></head><body>
<div class="deco" style="width:620px;height:620px;right:-220px;top:-200px"></div>
<div class="deco" style="width:380px;height:380px;left:-160px;bottom:120px"></div>
${inner}
<div class="foot"><span>${esc(handle)}</span><span class="dots">${Array.from({ length: total }, (_, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('')}</span></div>
</body></html>`;
}

function cover(t, c) {
  return `<style>
.cv{position:absolute;left:80px;right:80px;top:0;bottom:160px;display:flex;flex-direction:column;justify-content:center;color:#fff}
.tag{display:inline-block;align-self:flex-start;background:${t.accent};color:${t.bg1};font-weight:800;font-size:34px;padding:12px 26px;border-radius:40px;margin-bottom:44px}
.tt{font-size:104px;font-weight:900;line-height:1.18;letter-spacing:-3px}
.tt em{font-style:normal;color:${t.accent}}
.st{margin-top:44px;font-size:40px;font-weight:600;line-height:1.5;color:rgba(255,255,255,.85)}
.sw{margin-top:70px;font-size:30px;font-weight:700;color:rgba(255,255,255,.7)}
</style><div class="cv">
<span class="tag">${esc(c.tag)}</span>
<div class="tt">${br(c.title).replace(/\*(.+?)\*/g, '<em>$1</em>')}</div>
<div class="st">${br(c.subtitle)}</div>
<div class="sw">옆으로 넘겨보세요 →</div></div>`;
}

function item(t, c) {
  return `<style>
.top{position:absolute;left:80px;right:80px;top:90px;color:#fff;display:flex;align-items:flex-end;gap:28px}
.no{font-size:150px;font-weight:900;line-height:.85;color:${t.accent};letter-spacing:-6px}
.loc{font-size:34px;font-weight:700;opacity:.85;margin-bottom:6px}
.nm{font-size:66px;font-weight:900;letter-spacing:-2px;line-height:1.1}
.bx{position:absolute;left:60px;right:60px;top:380px;bottom:150px;background:${t.card};border-radius:44px;padding:64px 64px;display:flex;flex-direction:column}
.hl{font-size:44px;font-weight:800;line-height:1.4;letter-spacing:-1px;margin-bottom:40px}
.pt{list-style:none;display:flex;flex-direction:column;gap:26px}
.pt li{font-size:36px;font-weight:500;line-height:1.5;color:${t.ink};padding-left:40px;position:relative}
.pt li:before{content:"";position:absolute;left:0;top:20px;width:16px;height:16px;border-radius:50%;background:${t.bg2}}
.tip{margin-top:auto;background:${t.bg1}0d;border:3px solid ${t.bg2}33;border-radius:26px;padding:30px 36px;font-size:32px;line-height:1.5;font-weight:600;color:${t.sub}}
.tip b{color:${t.bg2};font-weight:900;margin-right:12px}
</style>
<div class="top"><div class="no">${esc(c.no)}</div><div><div class="loc">${esc(c.location)}</div><div class="nm">${esc(c.name)}</div></div></div>
<div class="bx"><div class="hl">${br(c.headline)}</div>
<ul class="pt">${(c.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
${c.tip ? `<div class="tip"><b>TIP</b>${esc(c.tip)}</div>` : ''}</div>`;
}

function outro(t, c, handle) {
  return `<style>
.ot{position:absolute;left:80px;right:80px;top:0;bottom:160px;display:flex;flex-direction:column;justify-content:center;color:#fff}
.ot h2{font-size:84px;font-weight:900;line-height:1.25;letter-spacing:-2px}
.ot p{margin-top:40px;font-size:40px;line-height:1.55;font-weight:600;color:rgba(255,255,255,.85)}
.btns{margin-top:80px;display:flex;gap:24px}
.btns span{background:${t.accent};color:${t.bg1};font-size:36px;font-weight:800;padding:22px 40px;border-radius:50px}
.btns span.o{background:transparent;color:#fff;border:3px solid rgba(255,255,255,.6)}
</style><div class="ot"><h2>${br(c.title)}</h2><p>${br(c.text)}</p>
<div class="btns"><span>저장하기</span><span class="o">팔로우 ${esc(handle)}</span></div></div>`;
}

// ---------- 사진형(풀 블리드) 스타일 ----------
function photoShell(c, inner, page, total, handle, baseDir) {
  const src = c.photo ? 'file://' + path.resolve(baseDir, c.photo) : '';
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${fontFace()}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;font-family:P,sans-serif;color:#fff;word-break:keep-all;position:relative;overflow:hidden;background:#222}
.bg{position:absolute;inset:0;background:url("${src}") center/cover no-repeat}
.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.28) 0%,rgba(0,0,0,0) 16%,rgba(0,0,0,0) 56%,rgba(0,0,0,.62) 100%)}
.hd{position:absolute;left:72px;right:72px;top:64px;display:flex;justify-content:space-between;align-items:center;font-size:30px;font-weight:700;text-shadow:0 2px 10px rgba(0,0,0,.4)}
.pg{background:rgba(0,0,0,.35);padding:8px 22px;border-radius:30px;font-size:28px}
.cr{position:absolute;right:72px;bottom:40px;font-size:20px;opacity:.7}
.ts{text-shadow:0 1px 8px rgba(0,0,0,.35)}
</style></head><body><div class="bg"></div><div class="sh"></div>
<div class="hd"><span>${esc(handle)}</span>${page > 0 && page < total - 1 ? `<span class="pg">${page} / ${total - 2}</span>` : ''}</div>
${inner}
${c.credit ? `<div class="cr">${esc(c.credit)}</div>` : ''}
</body></html>`;
}

function photoCover(c) {
  return `<style>
.pc{position:absolute;left:72px;right:72px;bottom:110px}
.pc .k{font-size:38px;font-weight:700;margin-bottom:22px;opacity:.95}
.pc h1{font-size:112px;font-weight:900;line-height:1.15;letter-spacing:-3px}
.pc h1 em{font-style:normal;color:#ffe08a}
.pc p{margin-top:30px;font-size:38px;font-weight:600;line-height:1.5;opacity:.92}
</style><div class="pc ts"><div class="k">${esc(c.tag)}</div>
<h1>${br(c.title).replace(/\*(.+?)\*/g, '<em>$1</em>')}</h1><p>${br(c.subtitle)}</p></div>`;
}

function photoItem(c) {
  return `<style>
.pi{position:absolute;left:72px;right:72px;bottom:100px}
.pi .lc{display:inline-block;font-size:32px;font-weight:700;background:rgba(255,255,255,.2);border:2px solid rgba(255,255,255,.5);padding:8px 24px;border-radius:30px;margin-bottom:24px}
.pi h2{font-size:96px;font-weight:900;line-height:1.1;letter-spacing:-3px}
.pi .hl{margin-top:24px;font-size:42px;font-weight:700;line-height:1.4}
.pi .ds{margin-top:18px;font-size:33px;font-weight:500;line-height:1.55;opacity:.9}
</style><div class="pi ts"><span class="lc">${esc(c.location)}</span>
<h2>${esc(c.name)}</h2><div class="hl">${br(c.headline)}</div>
</div>`;
}

function photoOutro(c, handle) {
  return `<style>
.po{position:absolute;left:72px;right:72px;bottom:120px}
.po h2{font-size:84px;font-weight:900;line-height:1.25;letter-spacing:-2px}
.po p{margin-top:30px;font-size:38px;line-height:1.55;font-weight:600;opacity:.92}
.po .b{margin-top:50px;display:inline-block;background:#fff;color:#111;font-size:34px;font-weight:800;padding:20px 38px;border-radius:50px}
</style><div class="po ts"><h2>${br(c.title)}</h2><p>${br(c.text)}</p><span class="b">저장하고 여행 갈 때 꺼내보기</span></div>`;
}

// layout: "trend" — 작은 워드마크 + 큰 한 줄 제목 (요즘 여행 계정 스타일)
const TREND_CSS = `<style>.hd{display:none}
.sh{background:linear-gradient(180deg,rgba(0,0,0,0) 42%,rgba(0,0,0,.70) 100%)!important}
.tr{position:absolute;left:72px;right:72px;bottom:150px}
.tr .wm{font-size:38px;font-weight:600;letter-spacing:-.5px;opacity:.95;margin-bottom:22px}
.tr h1{font-size:84px;font-weight:800;line-height:1.24;letter-spacing:-2.5px}
.tr .lc{font-size:36px;font-weight:600;letter-spacing:-.5px;opacity:.95;margin-bottom:20px}
.tr h2{font-size:76px;font-weight:800;line-height:1.26;letter-spacing:-2.5px}
.tr p{margin-top:28px;font-size:36px;font-weight:600;line-height:1.5;opacity:.9}
</style>`;
function trendCover(c) {
  return `${TREND_CSS}<div class="tr ts"><div class="wm">World Traveler</div><h1>${br(c.title).replace(/\*(.+?)\*/g, '$1')}</h1></div>`;
}
function trendItem(c) {
  return `${TREND_CSS}<div class="tr ts"><div class="lc">${esc(c.name)} · ${esc(c.location)}</div><h2>${br(c.headline)}</h2></div>`;
}
function trendOutro(c) {
  return `${TREND_CSS}<div class="tr ts"><div class="wm">World Traveler</div><h2>${br(c.title)}</h2>${c.text ? `<p>${br(c.text)}</p>` : ''}</div>`;
}

// 정보형 구간 카드 (사진 없이 단색 배경): rows=[{band, routes, before, after, diff}], label_before, label_after
function trendBand(c, page, total) {
  const rows = (c.rows || []).map(r => `<div class="blk">
<div class="rg">대권거리 <b>${esc(r.band)}</b></div>
<div class="rt">${br(r.routes)}</div>
<div class="pr"><span class="old">${esc(c.label_before)} ${esc(r.before)}</span><span class="ar">→</span><span class="nl">${esc(c.label_after)}</span><span class="new">${esc(r.after)}</span></div>
<div class="df">${esc(r.diff)}</div></div>`).join('');
  return `${TREND_CSS}<style>body{background:#eef2f8;color:#13263d}.bg,.sh{display:none}
.bd{position:absolute;left:64px;right:64px;top:72px;bottom:72px;display:flex;flex-direction:column;gap:28px}
.bd .top{display:flex;justify-content:space-between;font-size:28px;font-weight:700;color:#5b6b7f}
.blk{flex:1;display:flex;flex-direction:column;justify-content:center;background:#fff;border-radius:36px;padding:40px 48px;box-shadow:0 6px 24px rgba(19,38,61,.08)}
.rg{font-size:30px;font-weight:700;color:#2f6fdc}
.rg b{font-size:64px;font-weight:800;color:#13263d;letter-spacing:-1.5px;margin-left:12px}
.rt{margin-top:18px;font-size:30px;font-weight:500;line-height:1.55;color:#3d4c60}
.pr{margin-top:30px;display:flex;align-items:baseline;gap:16px}
.old{font-size:34px;font-weight:600;color:#9aa6b5;text-decoration:line-through}
.ar{font-size:34px;color:#9aa6b5}
.nl{font-size:36px;font-weight:700;color:#13263d;margin-left:6px}
.new{font-size:80px;font-weight:900;letter-spacing:-2px;color:#2f6fdc}
.df{margin-top:8px;font-size:34px;font-weight:800;color:#e0453a}
</style><div class="bd"><div class="top"><span>World Traveler</span><span>${page} / ${total - 2}</span></div>${rows}</div>`;
}

async function main() {
  const src = process.argv[2];
  if (!src) { console.error('usage: node render.js <post.json> [outdir]'); process.exit(1); }
  const post = JSON.parse(fs.readFileSync(src, 'utf8'));
  const out = path.resolve(process.argv[3] || path.join(path.dirname(src), path.basename(src, '.json')));
  fs.mkdirSync(out, { recursive: true });
  const t = THEMES[post.theme] || THEMES.winter;
  const handle = post.handle || '';
  const total = post.cards.length;
  const browser = await chromium.launch();
  const SCALE = post.style === 'photo' ? 4 / 3 : 1; // 사진형은 1440x1800 출력
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
  const files = [];
  for (let i = 0; i < total; i++) {
    const c = post.cards[i];
    let html;
    if (post.style === 'photo') {
      const inner = post.layout === 'trend'
        ? (c.type === 'cover' ? trendCover(c) : c.type === 'outro' ? trendOutro(c) : c.type === 'band' ? trendBand(c, i, total) : trendItem(c))
        : (c.type === 'cover' ? photoCover(c) : c.type === 'outro' ? photoOutro(c, handle) : photoItem(c));
      html = photoShell(c, inner, i, total, handle, path.dirname(path.resolve(src)));
    } else {
      const inner = c.type === 'cover' ? cover(t, c) : c.type === 'outro' ? outro(t, c, handle) : item(t, c);
      html = shell(t, inner, i, total, handle);
    }
    const f = path.join(out, `${String(i + 1).padStart(2, '0')}.html`);
    fs.writeFileSync(f, html);
    await page.goto('file://' + f);
    await page.evaluate(() => document.fonts.ready);
    const img = path.join(out, `${String(i + 1).padStart(2, '0')}.jpg`);
    const png = img.replace(/\.jpg$/, '.png');
    await page.screenshot({ path: png, type: 'png' });
    require('child_process').execFileSync('python3', ['-c',
      "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=95,subsampling=0,optimize=True)",
      png, img]);
    fs.unlinkSync(png);
    fs.unlinkSync(f);
    files.push(img);
  }
  await browser.close();
  console.log(files.join('\n'));
}
main().catch(e => { console.error(e); process.exit(1); });
