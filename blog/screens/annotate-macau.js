// 마카오 치안경찰국(FSM)·마카오 세관 공식 페이지 모바일 캡처 + 빨간 표시
// 원본: blog/screens/macau-NN.png, 표시본: blog/screens/macau-guide/NN.png
const L = require('./annotate-hkmo-lib.js');
const RAW = '/home/user/card-news/blog/screens/macau-';
const OUT = '/home/user/card-news/blog/screens/macau-guide/';

async function cap(p, n, topText, botText, marks, opt = {}) {
  if (process.env.ONLY && !process.env.ONLY.split(',').includes(n)) return;
  const a = await L.pos(p, topText, opt.tn || 0, 'top'), z = await L.pos(p, botText, opt.bn || 0, 'bot');
  if (!a || !z) { console.log('POS FAIL', n, topText, !!a, botText, !!z); return; }
  console.log(n, JSON.stringify(a), JSON.stringify(z));
  const X = opt.x || 0, W = opt.w || 0;
  await L.shot(p, `${RAW}${n}.png`, a.t - 14, z.b + 14, X, W);
  await L.style(p, opt.fs || 13);
  for (const m of marks) { const r = await L.mark(p, m[0], m[1], m[2] || {}); if (r !== 'ok') console.log(n, r); }
  const a2 = await L.posSel(p, '[data-anntop]'), z2 = await L.posSel(p, '[data-annbot]');
  await L.shot(p, `${OUT}${n}.png`, a2.t - 14, z2.b + (opt.extra || 50), X, W);
}

(async () => {
  const { b, p } = await L.open('en-US');
  const F = 'https://www.fsm.gov.mo/psp/eng/';
  const FSM = { x: 168, w: 794, fs: 17, extra: 60 };
  await L.go(p, F + 'psp_top7_sm_1_6.html', 'domcontentloaded');
  await cap(p, '01', 'At which ports in Macao are the traditional two-gate', 'Airport Checkpoint.', [
    ['Zhuhai-Macao Bridge', '강주아오대교'],
    ['Outer Harbour Ferry Terminal', '외항 페리터미널'],
    ['Taipa Ferry Terminal', '타이파 페리터미널'],
    ['Airport Checkpoint', '공항'],
  ], { ...FSM, extra: 12 });
  await L.go(p, F + 'psp_top7_sm_1_6.html', 'domcontentloaded');
  await cap(p, '02', 'Holding an Australian, Korean', 'French, Spanish, Swiss or Belgian passport', [
    ['Korean', '한국 여권 포함'],
    ['Relevant passport valid for over 90 days', '여권 유효기간 90일 넘게 남아야 등록', { block: true }],
  ], { ...FSM, extra: 10 });
  await L.go(p, F + 'psp_top7_sm_1_5.html', 'domcontentloaded');
  await cap(p, '03', 'What are the registration locations', 'Border Gate Checkpoint (Departure Office', [
    ['Hong Kong-Zhuhai-Macao Bridge Checkpoint', '강주아오대교 입경장', { block: true }],
    ['Outer Harbour Ferry Terminal Checkpoint (Arrival Hall)', '외항 페리터미널 도착장', { block: true }],
    ['Taipa Ferry Terminal Checkpoint (Arrival Hall)', '타이파 페리터미널 도착장', { block: true }],
    ['Airport Checkpoint (Arrival Hall)', '공항 도착장', { block: true }],
  ], FSM);
  await L.go(p, F + 'psp_top7_sm_21_7.html', 'domcontentloaded');
  await cap(p, '04', 'After completing the registration for the automated passenger', 'depends on the record filing progress', [
    ['15 minutes after completing the registration', '등록 15분 뒤부터 자동출입국 통로 이용', { block: true }],
  ], { ...FSM, tn: 0 });

  // 세관 (중국어 번체 페이지)
  const C = 'https://www.customs.gov.mo/cn/';
  await L.go(p, C + 'notice_passengers_item3.html', 'domcontentloaded');
  await p.waitForTimeout(3000);
  await cap(p, '05', '入境旅客可攜帶不超過', '一公升酒精濃度', [
    ['無須申報', '이 수량 안이면 신고 필요 없음'],
    ['每人每日可攜帶下列數量物品', '1인 1일 기준'],
    ['19枝香煙', '궐련 19개비'],
    ['1枝雪茄', '시가 1개비(3g 미만)'],
    ['25克煙葉', '담뱃잎 25g'],
    ['一公升酒精濃度', '알코올 30% 넘는 술 1리터'],
  ], { bn: 0, extra: 20 });
  await L.go(p, C + 'notice_passengers_item1.html', 'domcontentloaded');
  await p.waitForTimeout(3000);
  await cap(p, '06', '二、所有入境澳門人士如攜帶的現金', '三、所有入境澳門人士如沒有攜帶', [
    ['澳門元十二萬元', '현금 등 12만 파타카 이상이면'],
    ['紅色通道', '빨간 통로에서 신고', { nth: 1 }],
    ['綠色通道', '해당 없으면 초록 통로', { block: true }],
  ], { extra: 30 });
  await b.close();
})();
