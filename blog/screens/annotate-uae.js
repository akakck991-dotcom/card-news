// UAE 공식 정부 포털(u.ae) 모바일 캡처 + 빨간 표시 (annotate-sgac.js 스타일, 엔진: annotate-gulf-lib.js)
// 원본: screens/uae-NN.png, 표시본: screens/uae-guide/NN.png
const { run } = require('./annotate-gulf-lib.js');
const ENTRY = 'https://u.ae/en/information-and-services/visa-and-emirates-id/Visa-information/do-you-need-an-entry-permit-or-a-visa-to-enter-the-uae';
const CUS = 'https://u.ae/en/information-and-services/visiting-and-exploring-the-uae/Tourist-services-and-information/Customs-clearance';
const SHOTS = [
  [ENTRY, 'Citizens of several countries can get a visa on arrival', 'embassy', [
    ['Passports must be valid for at least 6 months', '여권 유효기간: 입국일 기준 6개월 이상'],
    ['may vary from time to time', '대상 국가는 바뀔 수 있음'],
  ]],
  [CUS, 'Passengers travelling out of or entering the UAE', 'App Store', [
    ['AED 60,000', '6만 디르함 넘는 현금은 신고'],
    ['Afseh app', 'Afseh 앱·웹으로 신고'],
  ]],
  [CUS, 'A total number of 200 cigarettes', 'Customs duty will be levied', [
    ['200 cigarettes', '담배 200개비까지 면세'],
    ['not exceeding 4 litres', '주류 4리터(또는 맥주 2박스)'],
  ]],
  [CUS, 'Banned items include', 'gambling tools and machines', [
    ['controlled/recreational drugs and narcotic substances', '마약류 반입 금지'],
  ]],
  [CUS, 'Medicines, drugs, and medical equipment', 'Ministry of Health and Prevention', [
    ['Ministry of Health and Prevention', '의약품은 보건부 규제 품목'],
  ]],
  [CUS, 'Cosmetics and personal care products', 'New vehicle tyres', [
    ['Ministry of Industry and Advanced Technology', '전자담배도 제한 품목'],
  ], 'eCigarettes and electronic hookah'],
];
run(SHOTS, 'uae', { viaNode: true, wait: 8000 });
