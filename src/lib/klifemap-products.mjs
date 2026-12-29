/**
 * 백년지도 콘텐츠 상단에 내는 케이라이프맵 유료 상품.
 * 사장님 2026-12-29 「백년지도 콘텐트에도 케이라이프맵 상품입구도 눈에 잘 띄게 배치해」 — 08-07 의 「상품을 붙이지 않는다」 규칙은 이 지시로 바뀌었다.
 * 값은 klifemap/billing/pricing.json 과 같아야 한다. 대조: node scripts/check-100y-product-price.mjs
 */
export const 상품 = {
  child: { service: 'saju', 돌아갈곳: '/saju.html', 값: 2990, 이름: '우리 아이 사주 감정 받기', 설명: '타고난 성향과 적성, 10년 단위 대운, 연도별 운세까지 담은 사주 감정서입니다.' },
  saju: { service: 'saju', 돌아갈곳: '/saju.html', 값: 2990, 이름: '내 사주 감정 받기', 설명: '직업·재물·건강 등 분야별 해설과 10년 단위 대운, 연도별 운세를 담은 사주 감정서입니다.' },
  gunghap: { service: 'gunghap', 돌아갈곳: '/mingli-gunghap.html', 값: 4990, 이름: '두 사람 궁합 감정 받기', 설명: '두 사람의 사주와 대운 흐름을 비교해 종합 판정을 담은 궁합 감정서입니다.' },
  sungmyung: { service: 'sungmyung', 돌아갈곳: '/mingli-sungmyung.html', 값: 4990, 이름: '아기 이름 작명 감정 받기', 설명: '이름의 획수와 소리, 한자 뜻을 아이의 사주와 함께 분석합니다.' },
};
const 갈래 = (p) => String(p || '').replace(/\.html$/, '').replace(/^\/100y(?=\/|$)/, '').split('/').filter(Boolean)[0] || '';
/** 상품을 내지 않는 페이지 — 안내·계정 페이지. 사망·자살·질환 페이지에도 상품을 낸다 (사장님 2026-12-29 「넣어. 사주가 도움이 될 수도 있으니」) */
const 제외 = /^(|about|contact|privacy|terms|price|pay|login|account|my|404|column|all|search|refund|notice|admin)$/;
/** 질환·사망을 다루는 페이지에서는 건강 항목을 앞에 둔 설명을 쓴다 (사장님 2026-12-29 「사주로 약한 장부, 신약신강, 충, 형 등으로 뭘 주의해야 하는 지 알려줄 수 있잖아. 건강 빼지마」) */
const 민감 = /death|suicide|warning-signs|mental|cancer|cardiac|illness|disease|abuse|violence|accident|anomaly|dementia|covid|funeral|bereave/;
/** 자살·정신건강을 다루는 페이지에는 상품 앞에 상담전화를 함께 안내한다 */
const 상담필요 = /suicide|mental|warning-signs|substance|^death-/;
const 아이 = /^(school|report|elementary|kindergarten|nursery|afterschool|breakfast|pediatrics|region|rankings?|ranking-|class-size|coed|century-old|.*school.*|child|childcare|career|academy|kids|education|student)/;
export function 상품고르기(pathname) {
  const g = 갈래(pathname); if (제외.test(g)) return null;
  if (민감.test(g)) return { ...상품.saju, 설명: '오행으로 본 약한 장부와 신강·신약, 충·형을 바탕으로 건강에서 주의할 점과 시기를 살펴보는 사주 감정서입니다. 진단과 치료는 의료기관에서 받으세요.', 상담: 상담필요.test(g) };
  if (/marriage|remarriage|divorce|couple|wedding/.test(g)) return 상품.gunghap;
  if (/^births?-(by|sex)/.test(g)) return 상품.sungmyung;
  return 아이.test(g) ? 상품.child : 상품.saju;
}
export function 상품주소(s, pathname) {
  return 'https://klifemap.ai/checkout.html?service=' + s.service + '&' + encodeURIComponent('돌아갈곳') + '=' + encodeURIComponent(s.돌아갈곳) + '&from=100y&at=' + encodeURIComponent('top-' + 갈래(pathname));
}
