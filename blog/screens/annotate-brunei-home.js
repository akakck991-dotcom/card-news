// 브루나이 이민국(www.immigration.gov.bn) 첫 화면 E-ARRIVAL 안내 부분 캡처 + 한글 라벨
const { chromium } = require('playwright');
const OUT = '/home/user/card-news/blog/screens/brunei-01.png';
const KO = [
  ['Log masuk dan daftar', '공식 포털 www.imm.gov.bn 가입·로그인'],
  ['Daftar akaun', '가입할 때 OTP로 계정 활성화'],
  ['Selesai pendaftaran', '준비물: 여권, 항공편 정보, 숙소 정보'],
  ['Pengesahan Kad', '등록 끝나면 참조번호 발급'],
  ['Di pos kawalan', '입국 심사대에서 여권 제시'],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-US' });
  await p.goto('https://www.immigration.gov.bn/?lang=en', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(6000);
  const clip = await p.evaluate((KO) => {
    const css = document.createElement('style');
    css.textContent = `.ann-p{display:inline-block;background:#e1141e;color:#fff;font:700 14px/1.25 'Noto Sans CJK KR',sans-serif;padding:6px 10px;border-radius:6px;margin-top:6px;letter-spacing:-.3px}
      .ann-u{text-decoration:underline;text-decoration-color:#e1141e;text-decoration-thickness:3px;text-underline-offset:4px}`;
    document.head.appendChild(css);
    const leaf = t => [...document.querySelectorAll('p,span,h1,h2,h3,h4,div,a,li')].filter(e => e.getBoundingClientRect().height > 0 && (e.innerText || '').trim().startsWith(t)).sort((a, b) => a.innerText.length - b.innerText.length)[0];
    const head = [...document.querySelectorAll('h1,h2,h3,h4,p,span,div')].find(e => e.childElementCount === 0 && /^E-ARRIVAL$/i.test((e.innerText || '').trim()) && e.getBoundingClientRect().height > 0);
    // 섹션 안 아이콘 숨기기 (세로 길이 줄이기)
    let sec = head; for (let i = 0; i < 8 && sec.parentElement; i++) { sec = sec.parentElement; if (sec.matches('.et_pb_section')) break; }
    sec.querySelectorAll('.et_pb_main_blurb_image, .et_pb_image, img, .et-pb-icon').forEach(e => e.style.display = 'none');
    sec.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); const bg = getComputedStyle(e).backgroundColor; if (r.width > 0 && r.width < 140 && r.height < 140 && /rgb\(0, 0, 0/.test(bg)) e.style.display = 'none'; });
    sec.querySelectorAll('.et_pb_module').forEach(e => { e.style.marginBottom = '10px'; });
    let last = null;
    for (const [k, ko] of KO) {
      const el = leaf(k); if (!el) continue;
      el.classList.add('ann-u');
      const d = document.createElement('div'); d.style.textAlign = 'center'; d.innerHTML = `<span class="ann-p">${ko}</span>`;
      el.insertAdjacentElement('afterend', d); last = d;
    }
    const t = head.getBoundingClientRect().top + scrollY - 24;
    const bt = last.getBoundingClientRect().bottom + scrollY + 30;
    return { t, h: bt - t };
  }, KO);
  await p.screenshot({ path: OUT, fullPage: true, clip: { x: 0, y: clip.t, width: 430, height: clip.h } });
  console.log(clip);
  await b.close();
})();
