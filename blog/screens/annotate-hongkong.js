// 홍콩 이민국·세관 공식 페이지 모바일 캡처 + 빨간 표시
// 원본: blog/screens/hongkong-NN.png, 표시본: blog/screens/hongkong-guide/NN.png
const L = require('./annotate-hkmo-lib.js');
const RAW = '/home/user/card-news/blog/screens/hongkong-';
const OUT = '/home/user/card-news/blog/screens/hongkong-guide/';

async function cap(p, n, topText, botText, marks, opt = {}) {
  if (process.env.ONLY && !process.env.ONLY.split(',').includes(n)) return;
  const Z = () => opt.bsel ? L.posSel(p, opt.bsel) : L.pos(p, botText, opt.bn || 0);
  const a = await L.pos(p, topText, opt.tn || 0), z = await Z();
  if (!a || !z) { console.log('POS FAIL', n, topText, !!a, botText, !!z); return; }
  console.log(n, JSON.stringify(a), JSON.stringify(z));
  await L.shot(p, `${RAW}${n}.png`, a.t - 14, z.b + 14);
  await L.style(p);
  for (const m of marks) { const r = m[0] === 'box' ? await L.box(p, m[1], m[2]) : await L.mark(p, m[0], m[1], m[2] || {}); if (r !== 'ok') console.log(n, r); }
  const a2 = await L.pos(p, topText, opt.tn || 0), z2 = await L.pos(p, botText, opt.bn || 0);
  const extra = opt.extra || 40;
  await L.shot(p, `${OUT}${n}.png`, a2.t - 14, z2.b + extra);
}

(async () => {
  const { b, p } = await L.open('en-US');
  // 01·02 비자 요건 페이지
  const VISA = 'https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html';
  await L.go(p, VISA);
  await p.getByText('Expand All').first().click(); await p.waitForTimeout(1500);
  await p.selectOption('#mobile-table-select-section', 'table-mt1-tr105'); await p.waitForTimeout(1500);
  await cap(p, '01', 'HKSAR visa requirements for the', 'Always require VISA, except', [
    ['box', '.customSelect', '국가 목록에서 KOREA (REPUBLIC OF) 선택'],
    ['90 Days', '한국 여권 무비자 최대 90일'],
  ], { extra: 20, bsel: 'tr.table-mt1-tr105' });
  await L.go(p, VISA);
  await p.getByText('Expand All').first().click(); await p.waitForTimeout(1500);
  await cap(p, '02', 'Unless Part I applies to you', 'Visitors are not allowed by law', [
    ['work, study, establish or join in any business', '취업·유학·사업은 무비자 불가', { block: true }],
    ['adequate funds', '체류 경비'],
    ['onward or return tickets', '귀국(또는 다음 목적지) 항공권', { block: true }],
    ['apply for a visa or entry permit before travelling', '90일 넘게 머물려면 출발 전 비자', { block: true }],
  ]);

  // 03·04·05 e-Channel / Smart Departure
  const ECH = 'https://www.immd.gov.hk/eng/services/echannel_visitors.html';
  await L.go(p, ECH);
  await p.selectOption('#section', 'sd'); await p.waitForTimeout(1200);
  await cap(p, '03', '"Smart Departure" for Departing Visitors', 'View a list of eligible travel documents', [
    ['without enrolment', '사전 등록 없이 출국 자동심사', { block: true }],
    ['Aged 7 or above', '만 7세 이상(키 1.1m 이상)'],
    ['valid electronic travel document compliant', '전자여권', { block: true }],
    ['View a list of eligible travel documents', '한국 여권 포함(목록 44번)', { block: true }],
  ], { tn: 1, extra: 70 });
  await L.go(p, ECH);
  await p.selectOption('#section', 'kor'); await p.waitForTimeout(1200);
  await cap(p, '04', 'e-Channel Service for Holders of the Republic of Korea Passport', 'Enrolment is free of charge', [
    ['Aged 17 or above', '만 17세 이상'],
    ['valid for at least 6 months', '여권 6개월 이상 남음', { block: true }],
    ['No adverse record', '홍콩 내 불리한 기록 없음', { block: true }],
    ['Enrolment is free of charge', '등록 무료', { block: true }],
  ], { tn: 1, extra: 70 });
  await L.go(p, ECH);
  await p.selectOption('#section', 'kor'); await p.waitForTimeout(1200);
  await cap(p, '05', 'The locations and opening hours of e-Channel', '10:00 a.m. – 6:00 p.m.', [
    ['Arrival North Hall(after arrival counters)', '공항 제1터미널 도착장(입국심사 후)', { block: true }],
    ['7:30 a.m. – 11:00 p.m.', '매일 오전 7:30~오후 11:00'],
  ], { extra: 30 });

  // 06~09 세관
  const C = 'https://www.customs.gov.hk/en/service-enforcement-information/passenger-clearance/';
  await L.go(p, C + 'red-green-channel-system/index.html');
  await cap(p, '06', 'Red Channel (Goods to Declare Channel)', 'a total value more than HKD120,000', [
    ['Passengers should proceed to this channel', '아래에 해당하면 빨간 통로(신고)', { block: true }],
    ['prohibited / controlled items', '금지·통제 물품', { nth: 0 }],
    ['exempted quantities', '면세 한도 초과 술·담배', { nth: 0 }],
    ['more than HKD120,000', '12만 홍콩달러 넘는 현금 등', { block: true }],
  ], { extra: 20 });
  await L.go(p, C + 'red-green-channel-system/index.html');
  await cap(p, '07', 'Green Channel (Nothing to Declare Channel)', 'with a total value of HKD120,000 or below', [
    ['Passengers should enter this channel', '신고할 게 없으면 초록 통로', { block: true }],
    ['HKD120,000 or below', '12만 홍콩달러 이하', { block: true }],
  ], { extra: 20 });
  await L.go(p, C + 'duty-free-concessions/index.html');
  await cap(p, '08', 'Quantities of Alcoholic Liquor and Tobacco', '25 grams of other manufactured tobacco', [
    ['1 litre of alcoholic liquor', '만 18세 이상, 알코올 30% 넘는 술 1리터', { block: true }],
    ['19 cigarettes', '궐련 19개비 (1갑 20개비면 초과)'],
    ['1 cigar or 25 grams of cigars', '시가 1개비 또는 25g'],
  ]);
  await L.go(p, 'https://www.customs.gov.hk/en/service-enforcement-information/trade-facilitation/ASP/index.html');
  await cap(p, '09', 'Importing an alternative smoking product', 'packaged as being suitable for use with an ASP device', [
    ['is prohibited', '홍콩 반입 금지'],
    ['carried by a person arriving at the Hong Kong International Airport in transit', '입국심사를 안 거치는 공항 환승객만 예외', { block: true }],
    ['electronic cigarettes, heated tobacco products, herbal cigarettes', '전자담배·가열담배·허브담배 모두 해당', { block: true }],
  ]);
  await b.close();
})();
