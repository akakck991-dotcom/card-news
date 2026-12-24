// 블로그 대표사진(정사각형 1440x1440) 만들기
// 사용법: node cover.js <spec.json> [출력.jpg]
// 필요한 것: Node + playwright (chromium). 폰트는 같은 폴더 fonts/ 의 Pretendard.
//
// spec.json 예시 (여행기 시리즈형)
// {
//   "photo": "my-photo.jpg",          // spec.json 기준 상대경로 또는 절대경로
//   "focus_y": 20,                     // 0=사진 맨 위, 50=가운데, 100=맨 아래 (세로사진을 정사각형으로 자를 때 어디를 남길지)
//   "focus_x": 50,                     // 가로사진일 때 좌우 위치 (기본 50)
//   "title": "*키르기스스탄 여행 1편*\n비슈케크에서 카라콜 가는법\n카라콜 숙소 추천",
//   "title_size": 84,                  // 기본 84. 한 줄이 두 줄로 쪼개지면 줄인다
//   "title_pos": "top",                // top(기본) | bottom
//   "kicker": "중국 여행 뉴스",         // 선택: 제목 위 노란 태그 (뉴스형)
//   "badge": "한국인 최장 30일 체류",   // 선택: 제목 아래 작은 줄 (뉴스형)
//   "brand": "세계일주 호소인"          // 선택: 오른쪽 위 흰색 굵은 워터마크
// }
// *별표로 감싼 부분*은 노란색으로 강조된다. \n 은 줄바꿈.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const W = 1080, H = 1080, SCALE = 4 / 3;
const FONT_DIR = path.join(__dirname, 'fonts');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function html(c, photoUrl) {
  const top = (c.title_pos || 'top') === 'top';
  const fonts = [['Bold', 700], ['ExtraBold', 800], ['Black', 900]]
    .map(([n, w]) => `@font-face{font-family:P;font-weight:${w};src:url("file://${FONT_DIR}/Pretendard-${n}.otf")}`).join('\n');
  const title = esc(c.title).replace(/\n/g, '<br>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${fonts}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;font-family:P,sans-serif;color:#fff;word-break:keep-all;position:relative;overflow:hidden;background:#222}
.bg{position:absolute;inset:0;background:url("${photoUrl}") ${c.focus_x ?? 50}% ${c.focus_y ?? 50}%/cover no-repeat}
.tg{position:absolute;inset:0;background:linear-gradient(${top ? '0deg' : '180deg'},rgba(0,0,0,0) 30%,rgba(0,0,0,.25) 55%,rgba(0,0,0,.78) 100%)}
.tc{position:absolute;left:64px;right:64px;${top ? 'top:72px' : 'bottom:72px'};text-shadow:0 1px 8px rgba(0,0,0,.35)}
.k{display:inline-block;font-size:34px;font-weight:800;color:#111;background:#ffd84d;padding:8px 20px;border-radius:8px;margin-bottom:22px;letter-spacing:-.5px;text-shadow:none}
h1{font-size:${c.title_size || 84}px;font-weight:900;line-height:1.16;letter-spacing:-3px}
h1 em{font-style:normal;color:#ffd84d}
.b{margin-top:22px;font-size:30px;font-weight:700;opacity:.9}
.bm{position:absolute;right:40px;top:30px;font-size:36px;font-weight:800;text-shadow:0 2px 10px rgba(0,0,0,.65),0 0 3px rgba(0,0,0,.5)}
</style></head><body><div class="bg"></div><div class="tg"></div>
<div class="tc">${c.kicker ? `<div class="k">${esc(c.kicker)}</div>` : ''}<h1 id="t">${title}</h1>${c.badge ? `<div class="b">${esc(c.badge)}</div>` : ''}</div>
${c.brand ? `<div class="bm">${esc(c.brand)}</div>` : ''}
</body></html>`;
}

async function main() {
  const spec = process.argv[2];
  if (!spec) { console.error('usage: node cover.js <spec.json> [out.jpg]'); process.exit(1); }
  const c = JSON.parse(fs.readFileSync(spec, 'utf8'));
  const photo = path.resolve(path.dirname(path.resolve(spec)), c.photo);
  const out = path.resolve(process.argv[3] || spec.replace(/\.json$/, '') + '-cover.jpg');
  const tmp = out.replace(/\.jpg$/, '.html');
  fs.writeFileSync(tmp, html(c, 'file://' + photo));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
  await page.goto('file://' + tmp);
  await page.evaluate(() => document.fonts.ready);
  // 줄 수 검사: 의도한 줄 수(\n+1)보다 많으면 자동 줄바꿈이 생긴 것
  const lines = await page.evaluate(() => {
    const h = document.getElementById('t');
    return Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight));
  });
  const want = String(c.title).split('\n').length;
  await page.screenshot({ path: out, type: 'jpeg', quality: 95 });
  await browser.close();
  fs.unlinkSync(tmp);
  console.log(out);
  if (lines > want) console.warn(`WARN: 제목이 ${want}줄이 아니라 ${lines}줄로 쪼개짐 → title_size를 줄이거나 줄을 나눠라`);
}
main().catch(e => { console.error(e); process.exit(1); });
