// 카타르 내무부(MOI) 공식 사이트 모바일 캡처 + 빨간 표시 (annotate-sgac.js 스타일, 엔진: annotate-gulf-lib.js)
// 원본: screens/qatar-NN.png, 표시본: screens/qatar-guide/NN.png
const { run } = require('./annotate-gulf-lib.js');
const PORTAL = 'https://portal.moi.gov.qa/qatarvisas/';
const OA = 'https://portal.moi.gov.qa/wps/portal/MOIInternet/departmentcommittees/ganationalborderexpatriateaffairs/!ut/p/a1/zZPJbtswEIafJQcdWY4WW1RvjBt4bRxDBmLpYowkymZgUQo1zfb0oY301tQJkEN44vJxlp8_ec43PDf4oHdIujV4OK7z4fY6AeknS5gvR8mVm8r5ejm5CVIZ8Fue87w01NGeZ49lc9AF04aUNYoYWg96ZJXq0FKjDJVt02gipTzYKaMsHrBqtNE92VPGtjZvmTU9F62tlO3RVOqpQ7IaSWFdo7a9B0kYQyjQZzEMBYtUIFgSRyHDuqxFNCjd8fBYWlfqimcfojc8c71OpYgmPvhzMQEBMl3P1pfLUQDgn5Mic_fjd4FVxNNPFnQmoP_VAeNPB5yd08Rpqu_u73PpTNI6WzwR33w3l5ws7NqYTX5NIUxhPl4MQ_fyi9-jYLQCEIM34H_WOAHwzpDAU7TblTwKtju0xelnZdIUodjx3KpaWWV__LFue0_U_fTAg8fCKdQTBB78C963_VHLvxDvmkaEzwwLAeGge3hZ1OmUjW9FLy8uXgFF2JtB/dl5/d5/L0lHSkovd0RNQUhrQUVnQSEhLzRKU0UvZW5fVVM!/';
const L90 = 'https://portal.moi.gov.qa/wps/portal/MOIInternet/departmentcommittees/ganationalborderexpatriateaffairs/!ut/p/z1/rVPLUuMwEPwWDj5qZ_xILHMTgSKJA4FyeFgXSrZlR1QsG1kQsl-_4rG3JWGr0Ekz6u6q7moBh3vgWryoRljVabFxc87HD5cJMj9ZYrqcJGfuytLVcnoVZCyAW8hPIL_t0rVp4O4dPWM0mvrop3SKFFm2mq9OlpMA0Qe-X-yDj18cht_j7wHw_fK548df8q8jyIAD70tVQZ6EMYZU-CTGMSWRDChJ4igkoi5rGo1K9zw-JOj_tGD834LzQ5m6BqjHpyfOgJedtvLVwv22bDeqIMqNRktLhPFwEKSSvTC2ldqWXdsqa6X0sJFaGrERVau0Gqx5b1ZX68-GKbsrOlNJMwhdyddeWKOElaKuhTKDh98ycfdm2tmYT09nGGaYni_GoWve4mISTK4R6egTsK-ah8rhkmo2XfHxKZguQtoAN7KWRppfz8at19b2xx56uC1cNIPFwMN_gdfd8BbiXxBkUj_cZNC3eqcUEQXFcNS__F7U2YzwYhdu2dEfHb8JkQ!!/?1dmy&urile=wcm%3apath%3a%2Fwcmlib-internet-ar%2Fsa-departmentcommittee%2Fgeneraladministrationofnationalitybordersandexpatriateaffairs%2Fc05d27ca-7dab-470f-9ad0-12ca2d34d9d1';
const SHOTS = [
  [PORTAL, 'On-arrival Visas', 'insurance for the vehicle', [
    ['at least three months', '여권 유효기간 3개월 이상'],
    ['confirmed return ticket', '귀국(또는 다음 목적지) 항공권'],
    ['compulsory health insurance', '건강보험 의무'],
  ]],
  [OA, 'On Arrival Visas', '90-days', [
    ['Free on-Arrival Tourist Visa for 90 Days Non-extendable', '한국은 이 항목 (90일 무료, 연장 불가)'],
  ]],
  [L90, 'Free On-arrival Tourist Visa for 90 Days', 'Turkey', [
    ['South Korea', '한국 포함'],
  ]],
  [L90, 'Conditions and Requirements', 'accredited', [
    ['at least three months', '여권 3개월 이상'],
    ['confirmed return ticket', '귀국 항공권 확정'],
    ['Hotel reservation', '호텔 예약 또는 체류 주소'],
    ['Health insurance', '인정 보험사 건강보험'],
  ]],
];
run(SHOTS, 'qatar', { wait: 8000 });
