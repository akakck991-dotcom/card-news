// 공통 엔진: SHOTS = [url, 위쪽 문구|[문구,n번째], 아래쪽 문구, [[밑줄 문구, 라벨], ...], 박스표시 문구?]
async function run(SHOTS, prefix, opts = {}) {
  const { chromium, devices } = require('playwright');
  const DIR = '/home/user/card-news/blog/screens/';
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  const p = await c.newPage();
  // 이 작업 환경에서 막힌 외부 추적·위젯 호스트는 바로 끊어 로딩 지연을 막는다
  const OK = opts.hosts || ['u.ae', 'portal.moi.gov.qa'];
  await c.route('**/*', async r => { const h = new URL(r.request().url()).hostname; if (!OK.some(o => h === o || h.endsWith('.' + o))) return r.abort();
    // 브라우저 직접 연결이 멈추는 사이트(u.ae)는 Node 쪽에서 받아 넘긴다
    if (opts.viaNode) {
      const u = r.request().url();
      const out = await new Promise(res => require('child_process').execFile('curl', ['-sL', '-m', '40', '-A', 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)', '-D', '-', u], { encoding: 'buffer', maxBuffer: 1 << 26 }, (e, so) => res(e ? null : so)));
      if (!out) return r.abort();
      // 헤더/본문 분리 (리다이렉트면 마지막 헤더 블록 사용)
      let buf = out, head = '';
      while (true) { const i = buf.indexOf('\r\n\r\n'); if (i < 0 || !/^HTTP\//.test(buf.slice(0, 5).toString())) break; head = buf.slice(0, i).toString(); buf = buf.slice(i + 4); }
      const st = +(head.match(/^HTTP\/[\d.]+ (\d+)/) || [0, 200])[1];
      const ct = (head.match(/content-type:\s*([^\r\n]+)/i) || [0, 'application/octet-stream'])[1];
      return r.fulfill({ status: st, contentType: ct, body: buf });
    }
    return r.continue(); });
  let n = 1;
  for (const s of SHOTS) {
    const [url, topTxt, botTxt, marks, boxTxt] = s;
    if (p.url() !== url) { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(opts.wait || 6000); }
    if (opts.prep) await p.evaluate(opts.prep);
    const box = await p.evaluate(({ topTxt, botTxt, marks, boxTxt }) => {
      document.querySelectorAll('.ann-p,.ann-u,.ann-box,#annl').forEach(e => e.remove());
      const css = document.createElement('style'); css.id = 'annl';
      css.textContent = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1 'Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:99999;letter-spacing:-.3px}.ann-u{position:absolute;height:3px;background:#e1141e;z-index:99999}.ann-box{position:absolute;border:3px solid #e1141e;border-radius:8px;z-index:99999}`;
      document.head.appendChild(css);
      const add = (cls, st, txt) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
      const find = (phrase, after = -1e9, nth = 1) => {
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'));
        let nd, k = 0;
        while ((nd = w.nextNode())) {
          const m = re.exec(nd.textContent); if (!m) continue;
          const r = document.createRange(); r.setStart(nd, m.index); r.setEnd(nd, m.index + m[0].length);
          const rr = r.getBoundingClientRect();
          if (rr.height === 0 || rr.width === 0 || rr.top + scrollY < after) continue;
          if (++k < nth) continue;
          return r;
        }
        return null;
      };
      const [tp, tn] = Array.isArray(topTxt) ? topTxt : [topTxt, 1];
      const top = find(tp, -1e9, tn); if (!top) return { err: 'top ' + tp };
      const tTop = top.getBoundingClientRect().top + scrollY;
      const bot = find(botTxt, tTop); if (!bot) return { err: 'bot ' + botTxt };
      let maxB = bot.getBoundingClientRect().bottom + scrollY;
      const W = document.documentElement.clientWidth; const miss = [];
      for (const [ph, label] of marks) {
        const r = find(ph, tTop - 5); if (!r) { miss.push(ph); continue; }
        const rects = [...r.getClientRects()].filter(x => x.width > 3);
        for (const x of rects) add('ann-u', { left: x.left + scrollX + 'px', top: x.bottom + scrollY + 1 + 'px', width: x.width + 'px' });
        if (!label) continue;
        const last = rects[rects.length - 1];
        const pill = add('ann-p', {}, label);
        const pw = pill.offsetWidth, ph2 = pill.offsetHeight;
        let L = Math.min(last.right + scrollX - pw, W - pw - 8); L = Math.max(8, L);
        const T = last.bottom + scrollY + 7;
        Object.assign(pill.style, { left: L + 'px', top: T + 'px' });
        maxB = Math.max(maxB, T + ph2);
      }
      if (boxTxt) { const r = find(boxTxt, tTop - 5); if (r) { let el = r.startContainer.parentElement; const x = el.getBoundingClientRect();
        add('ann-box', { left: x.left + scrollX - 6 + 'px', top: x.top + scrollY - 5 + 'px', width: x.width + 8 + 'px', height: x.height + 6 + 'px' }); } else miss.push(boxTxt); }
      return { t: Math.max(0, tTop - 30), b: maxB + 16, miss };
    }, { topTxt, botTxt, marks, boxTxt });
    if (box.err) { console.log('ERR', n, box.err); n++; continue; }
    const NN = String(n).padStart(2, '0');
    const clip = { x: 0, y: box.t, width: 390, height: Math.min(box.b - box.t, 1800) };
    await p.screenshot({ path: `${DIR}${prefix}-guide/${NN}.png`, fullPage: true, clip });
    await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.style.visibility = 'hidden'));
    await p.screenshot({ path: `${DIR}${prefix}-${NN}.png`, fullPage: true, clip });
    console.log(NN, Math.round(clip.height), 'miss:', box.miss.join(' / '));
    n++;
  }
  await b.close();
}
module.exports = { run };
