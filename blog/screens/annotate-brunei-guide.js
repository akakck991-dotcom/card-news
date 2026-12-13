// 브루나이 이민국 공식 'E-Arrival Card 가이드(PDF)'에 실린 포털 화면에 한글 라벨을 얹는다.
// (imm.gov.bn 포털은 계정 가입 + OTP 인증이 필요하고 이 서버에서 접속이 막혀 있어 직접 캡처 대신 공식 PDF 화면 사용)
// 좌표는 원본 이미지 픽셀 기준. mask: 샘플 개인정보 가림, u: 라벨 밑줄, box: 버튼 테두리, p: 빨간 한글 라벨
const { chromium } = require('playwright');
const fs = require('fs');
const SRC = '/home/user/card-news/blog/screens/brunei-src/';
const OUT = '/home/user/card-news/blog/screens/';
const S = [
 { out: 'brunei-02.png', img: 'img-000.png', crop: [300, 130, 1000, 700], items: [
   { box: [489, 566, 676, 610] }, { p: [330, 625, '처음이면 REGISTER NOW'] },
   { box: [681, 566, 809, 610] }, { p: [690, 625, '가입했으면 LOG IN'] },
 ]},
 { out: 'brunei-03.png', img: 'img-012.png', crop: [128, 100, 1170, 650], items: [
   { mask: [270, 392, 530, 422] }, { mask: [158, 482, 520, 545] },
   { u: [398, 899, 293] }, { p: [470, 302, '마약 밀반입은 사형 경고'] },
   { box: [1037, 301, 1143, 329] }, { p: [860, 340, '새 카드는 Create Travel Card'] },
   { u: [163, 274, 357] }, { p: [660, 440, '← 등록한 카드는 여기서 확인·수정'] },
 ]},
 { out: 'brunei-04.png', img: 'img-020.png', crop: [15, 250, 1330, 680], items: [
   { mask: [36, 368, 860, 390] }, { mask: [976, 368, 1080, 390] }, { mask: [1126, 368, 1190, 390] }, { mask: [1236, 368, 1290, 390] },
   { mask: [472, 432, 866, 452] }, { mask: [908, 432, 1270, 452] }, { mask: [36, 544, 432, 564] }, { mask: [472, 544, 866, 564] }, { mask: [908, 544, 1265, 564] },
   { u: [39, 206, 365] }, { p: [560, 358, '여권 영문 이름 그대로'] },
   { u: [903, 970, 377] }, { p: [985, 358, '생년월일 일/월/년'] },
   { u: [31, 49, 429] }, { p: [110, 455, '성별'] },
   { u: [475, 549, 429] }, { p: [740, 422, '출생지'] },
   { u: [911, 964, 429] }, { p: [1140, 422, '국적 선택'] },
   { u: [39, 103, 541] }, { p: [300, 534, '여권 번호'] },
   { u: [475, 543, 541] }, { p: [720, 534, '발급지'] },
   { u: [911, 966, 541] }, { p: [1070, 534, '여권 만료일'] },
   { p: [1040, 598, '해당 없으면 비움'] },
 ]},
 { out: 'brunei-05.png', img: 'img-010.png', crop: [205, 55, 1095, 690], items: [
   { mask: [222, 160, 600, 178] },
   { u: [225, 286, 160] }, { p: [400, 150, '한국 집 주소'] },
   { p: [880, 150, '직업'] },
   { u: [218, 299, 219] }, { p: [300, 228, '브루나이 첫 방문?'] },
   { u: [658, 772, 219] }, { p: [740, 228, '패키지 여행?'] },
   { u: [218, 445, 299] }, { p: [300, 308, '다른 여권으로 입국한 적?'] },
   { u: [658, 869, 299] }, { p: [740, 308, '입국 금지된 적?'] },
   { u: [218, 499, 379] }, { p: [300, 388, '최근 6일 아프리카·남미 방문?'] },
   { u: [225, 350, 465] }, { p: [300, 470, '체류 일수'] },
   { u: [518, 586, 465] }, { p: [560, 470, '방문 목적'] },
   { p: [400, 505, '숙소 종류 선택'] },
   { u: [665, 785, 523] }, { p: [800, 525, '숙소 주소'] },
   { u: [230, 339, 579] }, { p: [400, 625, '현금 신고 (Add Currency)'] },
 ]},
 { out: 'brunei-06.png', img: 'img-011.png', crop: [20, 170, 1340, 905], items: [
   { u: [45, 157, 283] }, { p: [600, 275, '브루나이 도착 예정일'] },
   { p: [1040, 336, '직전 출발 국가'] },
   { p: [200, 400, '항공편명'] },
   { p: [680, 400, '육로·배로 올 때만'] },
   { u: [45, 174, 614] }, { p: [600, 606, '브루나이 출국 예정일'] },
   { p: [1040, 667, '다음 목적지 국가'] },
   { p: [200, 731, '귀국 항공편명'] },
   { box: [1276, 862, 1336, 894] }, { p: [1060, 830, '다 쓰면 Create'] },
 ]},
];
(async () => {
  const b = await chromium.launch();
  for (const s of S) {
    const [x0, y0, x1, y1] = s.crop, W = x1 - x0, H = y1 - y0;
    const data = fs.readFileSync(SRC + s.img).toString('base64');
    let h = `<html><head><style>body{margin:0}#c{position:relative;width:${W}px;height:${H}px;overflow:hidden}
      #c img{position:absolute;left:${-x0}px;top:${-y0}px}
      .m{position:absolute;background:#e9e9ec;border-radius:3px}
      .u{position:absolute;height:3px;background:#e1141e}
      .b{position:absolute;border:4px solid #e1141e;border-radius:8px}
      .p{position:absolute;background:#e1141e;color:#fff;font:700 21px/1 'Noto Sans CJK KR',sans-serif;padding:7px 11px;border-radius:7px;white-space:nowrap;letter-spacing:-.4px}
      </style></head><body><div id="c"><img src="data:image/png;base64,${data}">`;
    for (const it of s.items) {
      if (it.mask) { const [a, c, d, e] = it.mask; h += `<div class="m" style="left:${a - x0}px;top:${c - y0}px;width:${d - a}px;height:${e - c}px"></div>`; }
      if (it.u) { const [a, d, y] = it.u; h += `<div class="u" style="left:${a - x0}px;top:${y - y0}px;width:${d - a}px"></div>`; }
      if (it.box) { const [a, c, d, e] = it.box; h += `<div class="b" style="left:${a - x0 - 6}px;top:${c - y0 - 6}px;width:${d - a + 4}px;height:${e - c + 4}px"></div>`; }
      if (it.p) { const [a, c, t] = it.p; h += `<div class="p" style="left:${a - x0}px;top:${c - y0}px">${t}</div>`; }
    }
    h += `</div></body></html>`;
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await p.setContent(h); await p.waitForTimeout(300);
    // 라벨이 오른쪽 밖으로 나가면 안쪽으로 당김
    await p.evaluate((W) => document.querySelectorAll('.p').forEach(e => { const r = e.getBoundingClientRect(); if (r.right > W - 6) e.style.left = (W - 6 - r.width) + 'px'; }), W);
    await p.screenshot({ path: OUT + s.out, clip: { x: 0, y: 0, width: W, height: H } });
    await p.close();
  }
  await b.close();
})();
