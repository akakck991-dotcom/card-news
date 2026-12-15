// 중동 편 공용 표시 함수 (annotate-sgac.js / annotate-turkmenistan.js 스타일: 빨간 밑줄 + 빨간 한글 라벨 + 빨간 테두리)
// mark: { t: '밑줄 칠 문구', label: '한글 라벨', sel: '라벨을 붙일 입력칸 CSS(선택)', box: true(입력칸/버튼 테두리), nth: 같은 문구 n번째 }
async function annotate(p, { top, bottom, marks, pad = 16 }) {
  return await p.evaluate(({ top, bottom, marks, pad }) => {
    document.querySelectorAll('.ann-p,.ann-u,.ann-box,#annl').forEach(e => e.remove());
    const css = document.createElement('style'); css.id = 'annl';
    css.textContent = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1 'Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:99999;letter-spacing:-.3px}.ann-u{position:absolute;height:3px;background:#e1141e;z-index:99999}.ann-box{position:absolute;border:3px solid #e1141e;border-radius:10px;z-index:99999;pointer-events:none}`;
    document.head.appendChild(css);
    const add = (cls, st, txt) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
    const R = r => ({ l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height });
    const W = document.documentElement.clientWidth;
    const find = (phrase, after = -1e9, nth = 0) => {
      const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'));
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let nd, k = 0;
      while ((nd = w.nextNode())) {
        if (nd.parentElement.closest('.ann-p,script,style,option')) continue;
        const m = re.exec(nd.textContent); if (!m) continue;
        const r = document.createRange(); r.setStart(nd, m.index); r.setEnd(nd, m.index + m[0].length);
        const rr = r.getBoundingClientRect(); if (rr.height === 0 || rr.top + scrollY < after) continue;
        if (k++ < nth) continue; return r;
      }
      return null;
    };
    const tr = find(top); if (!tr) return { err: 'top ' + top };
    const T0 = R(tr.getBoundingClientRect()).t;
    const br = find(bottom, T0); if (!br) return { err: 'bottom ' + bottom };
    let maxB = R(br.getBoundingClientRect()).b, minT = T0; const miss = [];
    for (const m of marks) {
      let anchor = null;
      if (m.t) {
        const r = find(m.t, T0 - 5, m.nth || 0); if (!r) { miss.push(m.t); continue; }
        const rects = [...r.getClientRects()].filter(x => x.width > 3);
        if (!m.noline) for (const x of rects) add('ann-u', { left: x.left + scrollX + 'px', top: x.bottom + scrollY + 1 + 'px', width: x.width + 'px' });
        anchor = R(rects[rects.length - 1]);
      }
      let ctl = null;
      if (m.sel) { const e = document.querySelector(m.sel); if (e) ctl = R(e.getBoundingClientRect()); else miss.push(m.sel); }
      if (ctl && m.box) { add('ann-box', { left: ctl.l - 5 + 'px', top: ctl.t - 5 + 'px', width: ctl.w + 4 + 'px', height: ctl.h + 4 + 'px' }); minT = Math.min(minT, ctl.t - 8); maxB = Math.max(maxB, ctl.b + 8); }
      if (!m.label) continue;
      const pill = add('ann-p', {}, m.label); const pw = pill.offsetWidth, ph = pill.offsetHeight;
      let L, TT;
      if (ctl && m.pos === 'below') { L = ctl.r - pw; TT = ctl.b + 8; }
      else if (ctl) { L = ctl.r - pw - (m.right || 12); TT = ctl.t + (ctl.h - ph) / 2; }
      else if (m.pos === 'inline') { L = anchor.r + 10; TT = anchor.t + (anchor.h - ph) / 2; }
      else { L = anchor.r - pw; TT = anchor.b + 7; }
      L = Math.max(8, Math.min(L, W - pw - 8));
      Object.assign(pill.style, { left: L + 'px', top: TT + 'px' });
      maxB = Math.max(maxB, TT + ph);
    }
    return { t: Math.max(0, minT - pad - 24), b: maxB + pad, miss };
  }, { top, bottom, marks, pad });
}
async function shoot(p, box, guidePath, rawPath, width = 390) {
  if (box.err) throw new Error(box.err);
  if (box.miss && box.miss.length) console.log('  miss:', box.miss.join(' / '));
  const clip = { x: 0, y: box.t, width, height: box.b - box.t };
  await p.screenshot({ path: guidePath, fullPage: true, clip });
  await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e => e.style.visibility = 'hidden'));
  await p.screenshot({ path: rawPath, fullPage: true, clip });
  await p.evaluate(() => document.querySelectorAll('.ann-p,.ann-u,.ann-box,#annl').forEach(e => e.remove()));
  console.log(guidePath, Math.round(clip.height));
}
module.exports = { annotate, shoot };
