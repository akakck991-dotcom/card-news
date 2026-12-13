const { chromium } = require('playwright');
const OUT='/home/user/card-news/blog/screens/sgac-guide/';
// [라벨 시작 문구, 설명, 위치: input=입력칸 안 오른쪽 / sel=드롭다운 안 / inline=라벨 옆 / below=입력칸 아래 오른쪽 / none=밑줄만]
const N = [
 ['Date of Arrival','싱가포르 도착일 선택','inline+'],
 ['Full Name','여권 영문 이름 (이름 → 성 순서)','input'],
 ['Passport Number','여권 번호','input'],
 ['Date of Passport Expiry','여권 만료일 (일/월/년 순)','edge'],
 ['Sex as indicated','성별','inline'],
 ['Date of Birth','생년월일 (일/월/년 순)','edge'],
 ['Nationality/Citizenship','국적 (SOUTH KOREA)','sel'],
 ['Country/Place of Birth','출생 국가','sel'],
 ['Place of Residence','한국 내 거주 지역','sel'],
 ['Email Address','이메일 (확인 메일 수신)','input'],
 ['Country Code','','none'],
 ['Mobile Number','국가번호 +82 선택 후 휴대폰 번호','edge'],
 ['Last City/Port','직전 출발 도시 (예: 인천)','sel'],
 ['Purpose of Travel','방문 목적 (관광 등)','sel'],
 ['Date of Departure','싱가포르 출국 예정일','edge'],
 ['Next City','싱가포르 다음 목적지','sel'],
 ['Have you ever used','다른 이름 여권 사용 이력 (없으면 NO)','below'],
 ['Do you currently have','현재 발열·기침 등 증상 (없으면 NO)','below'],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, locale: 'en-US', isMobile:true, hasTouch:true });
  await p.goto('https://eservices.ica.gov.sg/sgarrivalcard/', { waitUntil: 'networkidle', timeout: 45000 });
  const lp = await p.evaluate(() => {
    const css = document.createElement('style'); css.id='annl';
    css.textContent = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1 'Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:9999}.ann-box{position:absolute;border:3px solid #e1141e;border-radius:10px;z-index:9999}`;
    document.head.appendChild(css);
    const R = e => { const r = e.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; };
    let CUR=''; const add = (cls, st, txt) => { const d = document.createElement('div'); d.className = cls; d.dataset.k = CUR; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
    const h = [...document.querySelectorAll('*')].find(e => e.childElementCount === 0 && (e.innerText||'').trim() === 'I am a Visitor');
    const btn = [...document.querySelectorAll('button, a')].filter(e => e.innerText.trim() === 'Fill in Manually').pop();
    const card = h.closest('div[class*=card]') || h.parentElement.parentElement;
    const hr = R(h), br = R(btn);
    const t1 = add('ann-p', {}, '관광객은 방문객(Visitor) 카드'); Object.assign(t1.style, { left: R(card).r - t1.offsetWidth - 14 + 'px', top: hr.t + (hr.h - t1.offsetHeight) / 2 + 'px' });
    add('ann-box', { left: br.l - 5 + 'px', top: br.t - 5 + 'px', width: br.w + 4 + 'px', height: br.h + 4 + 'px' });
    const t2 = add('ann-p', {}, '직접 입력 선택'); Object.assign(t2.style, { left: br.r - t2.offsetWidth + 'px', top: br.b + 8 + 'px' });
    const cr = R(card); return { t: Math.min(cr.t, hr.t) - 20, b: Math.max(cr.b, br.b + 40) + 12 };
  });
  await p.screenshot({ path: OUT + 'step-01.png', fullPage: true, clip: { x: 0, y: lp.t, width: 430, height: lp.b - lp.t } });
  await p.evaluate(() => { document.querySelectorAll('.ann-p,.ann-box,#annl').forEach(e => e.remove()); });
  await p.getByText('Fill in Manually').last().click(); await p.waitForTimeout(4000);
  const pos = await p.evaluate((N) => {
    const css = document.createElement('style');
    css.textContent = `.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1 'Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:9999;letter-spacing:-.3px}
      .ann-u{position:absolute;height:3px;background:#e1141e;z-index:9999}
      .ann-box{position:absolute;border:3px solid #e1141e;border-radius:10px;z-index:9999}`;
    document.head.appendChild(css);
    const R = e => { const r = e.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; };
    let CUR=''; const add = (cls, st, txt) => { const d = document.createElement('div'); d.className = cls; d.dataset.k = CUR; Object.assign(d.style, st); if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
    const vis = [...document.querySelectorAll('p.form-field-title, p')].filter(e => !e.classList.contains('sr-only') && e.getBoundingClientRect().height > 0);
    const out = {}; const box0 = el => { const bx = el.closest('.form-field-container') || el.parentElement.parentElement; return bx.querySelector('.form-field-interactive-zone') || bx; };
    for (const [k, txt, mode] of N) { CUR = k;
      const el = vis.find(e => e.innerText.trim().startsWith(k)); if (!el) { out[k] = null; continue; }
      // 밑줄: 텍스트 줄마다
      const rg = document.createRange(); rg.selectNodeContents(el);
      for (const r of rg.getClientRects()) if (r.width > 4) add('ann-u', { left: r.left + scrollX + 'px', top: r.bottom + scrollY + 1 + 'px', width: r.width + 'px' });
      out[k] = R(el).t; out[k+'_z'] = R(box0(el)).b;
      if (mode === 'none') continue;
      const box = el.closest('.form-field-container') || el.parentElement.parentElement;
      const zone = box.querySelector('.form-field-interactive-zone') || box;
      const pill = add('ann-p', {}, txt); const pw = pill.offsetWidth, ph = pill.offsetHeight;
      let L, T;
      const zr = R(zone), lr = R(el);
      if (mode.startsWith('inline')) { const tr = rg.getClientRects(); const last = tr[tr.length-1]; L = last.right + scrollX + (mode === 'inline+' ? 40 : 14); T = last.top + scrollY + (last.height - ph) / 2; }
      else if (mode === 'edge') { const ws = zone.querySelectorAll('.mat-mdc-text-field-wrapper'); const fr = R(ws[ws.length-1]); L = fr.r - pw; T = fr.b - ph / 2; }
      else if (mode === 'below') { L = zr.r - pw; T = zr.b + 6; }
      else { const f = zone.querySelector('mat-form-field, .mat-mdc-text-field-wrapper, button, input') || zone; const fr = R(f.closest('.mat-mdc-text-field-wrapper') || f); L = fr.r - pw - (mode === 'sel' ? 46 : 12); T = fr.t + (fr.h - ph) / 2; }
      Object.assign(pill.style, { left: L + 'px', top: T + 'px' }); out[k+'_b'] = T + ph;
    }
    CUR = 'next'; const nb = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Next');
    const nr = R(nb);
    add('ann-box', { left: nr.l - 5 + 'px', top: nr.t - 5 + 'px', width: nr.w + 4 + 'px', height: nr.h + 4 + 'px' });
    const pl = add('ann-p', {}, '다 입력했으면 Next');
    Object.assign(pl.style, { left: nr.l + 14 + 'px', top: nr.t + (nr.h - pl.offsetHeight) / 2 + 'px' });
    out.next = nr.b + 8; out.nextT = nr.t - 12; out.h1 = R(document.querySelector('h1')).t - 16;
    out.trip = R([...document.querySelectorAll('*')].find(e => e.childElementCount === 0 && e.innerText && e.innerText.trim() === 'Trip Information')).t - 16;
    return out;
  }, N);
  const steps = [['Date of Arrival'],['Full Name'],['Passport Number'],['Date of Passport Expiry'],['Sex as indicated'],['Date of Birth'],['Nationality/Citizenship'],['Country/Place of Birth'],['Place of Residence'],['Email Address'],['Country Code','Mobile Number'],['Last City/Port'],['Purpose of Travel'],['Date of Departure'],['Next City'],['Have you ever used'],['Do you currently have']];
  let n = 2;
  for (const g of steps) {
    const top = pos[g[0]] - 16;
    const bot = Math.max(...g.map(k => Math.max(pos[k+'_z'] || 0, pos[k+'_b'] || 0))) + 16;
    await p.evaluate(g => document.querySelectorAll('[data-k]').forEach(e => e.style.visibility = g.includes(e.dataset.k) ? 'visible' : 'hidden'), g);
    await p.screenshot({ path: `${OUT}step-${String(n++).padStart(2,'0')}.png`, fullPage: true, clip: { x: 0, y: top, width: 430, height: bot - top } });
  }
  await p.evaluate(() => document.querySelectorAll('[data-k]').forEach(e => e.style.visibility = e.dataset.k === 'next' ? 'visible' : 'hidden'));
  await p.screenshot({ path: `${OUT}step-${String(n++).padStart(2,'0')}.png`, fullPage: true, clip: { x: 0, y: pos.nextT, width: 430, height: pos.next - pos.nextT } });
  await b.close();
})();
