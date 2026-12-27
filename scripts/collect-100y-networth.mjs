/**
 * collect-100y-networth.mjs — 가구주 연령별 순자산 평균·중앙값과 분위 경계값 (가계금융복지조사)
 * 2026-12-28: 「40대 순자산 중위값」 검색이 많은데 페이지에는 평균만 있었고 2025년 수치에 머물러 있었다.
 * 표  101/DT_1HDAAA06(연령별) · DT_1HDAAA21(분위 경계값) · DT_1HDAAD03(10분위 점유율)
 * 쓰는 법  node --env-file=.env scripts/collect-100y-networth.mjs
 */
import fs from 'node:fs';
import { 오늘 } from './_kst.mjs';
const K = process.env.KOSIS_API_KEY; if (!K) throw new Error('KOSIS_API_KEY 없음');
const 받기 = async (t, l, n) => { const j = await (await fetch(`https://kosis.kr/openapi/Param/statisticsParameterData.do?method=getList&apiKey=${K}&itmId=ALL${l}&format=json&jsonVD=Y&orgId=101&tblId=${t}&prdSe=Y&newEstPrdCnt=${n}`)).json(); if (!Array.isArray(j)) throw new Error(t + ' ' + JSON.stringify(j).slice(0, 120)); return j; };
const 연령 = ['29세 이하', '30~39세', '40~49세', '50~59세', '60세 이상'];
const 날 = await 받기('DT_1HDAAA06', '&objL1=ALL&objL2=ALL&objL3=ALL', 10);
const 해들 = [...new Set(날.map((x) => x.PRD_DE))].sort(), 해 = 해들.at(-1);
const 표 = new Map(날.filter((x) => x.C1_NM === '전체').map((x) => [[x.PRD_DE, x.C2_NM, x.C3_NM, x.ITM_NM].join('|'), Number(x.DT)]));
const v = (y, a, k, i = '전가구 평균') => { const n = 표.get([y, a, k, i].join('|')); return Number.isFinite(n) ? Math.round(n) : null; };
const 줄 = (y, a) => ({ 가구주연령: a, 자산_만원: v(y, a, '자산'), 부채_만원: v(y, a, '부채'), 순자산_만원: v(y, a, '순자산액'), 중앙값_만원: v(y, a, '순자산액', '보유가구 중앙값') });
const 나이별 = 연령.map((a) => 줄(해, a)), 전체 = 줄(해, '전체'), 고령65 = 줄(해, '65세 이상');
for (const r of [...나이별, 전체]) if (Object.values(r).some((x) => x == null)) throw new Error('빈 값 ' + JSON.stringify(r));
for (const r of 나이별) if (Math.abs(r.자산_만원 - r.부채_만원 - r.순자산_만원) > 2) throw new Error('자산 − 부채 ≠ 순자산 ' + JSON.stringify(r));
const 분 = await 받기('DT_1HDAAA21', '&objL1=ALL', 1); const 경계 = Object.fromEntries([10, 20, 30, 40, 50, 60, 70, 80, 90].map((p) => [p, Math.round(Number(분.find((x) => x.C1_NM === 'P' + p && x.ITM_NM === '순자산')?.DT))]));
const 십 = await 받기('DT_1HDAAD03', '&objL1=ALL', 1); const 십분위 = Array.from({ length: 10 }, (_, i) => { const g = (t) => Number(십.find((x) => x.C1_NM === `순자산 ${i + 1}분위` && x.ITM_NM === t)?.DT); return { 분위: i + 1, 평균_만원: Math.round(g('평균 순자산')), 점유율: g('점유율') }; });
if (분[0].PRD_DE !== 해 || 십[0].PRD_DE !== 해) throw new Error('표마다 연도가 다르다');
if (Object.values(경계).some((x) => !x) || 십분위.some((r) => !Number.isFinite(r.점유율)) || Math.abs(경계[50] - 전체.중앙값_만원) > 20) throw new Error('분위 값 검산 불일치');
const 흐름 = 해들.map((y) => ({ 해: y, ...Object.fromEntries(['전체', ...연령].map((a) => [a, v(y, a, '순자산액', '보유가구 중앙값')])) })).filter((r) => r.전체 != null);
fs.writeFileSync('src/data/100yearmap/networth-lifecycle.json', JSON.stringify({
  이름: '가구주 연령별 순자산 평균과 중앙값 — 가계금융복지조사',
  출처: { 이름: '국가데이터처·한국은행·금융감독원 「가계금융복지조사」', 표: 'KOSIS 101/DT_1HDAAA06 · DT_1HDAAA21 · DT_1HDAAD03', 기준연도: 해, 받은때: 오늘(), 이용허락범위: 'KOSIS 통계정보 활용약관 제8조 — 상업적 활용 가능', 정의: '순자산 = 자산(금융자산+실물자산) − 부채. 가구주 연령 기준이며 자산과 부채는 3월 말 기준입니다.', 단위: '만원' },
  나이별, 전체, 고령65, 경계, 십분위, 흐름,
  이자료가못가르는것: ['가구 단위 통계이며 개인별 순자산이 아닙니다.', '나이는 가구주의 나이입니다.', '연령대별 상위 10% 경계값은 이 통계표에 없습니다. 분위 경계값은 전체 가구를 기준으로 합니다.', '표본조사 결과이므로 실제 값과 차이가 있을 수 있습니다.'],
}, null, 1));
console.log(해, 전체, 경계, 나이별.map((r) => `${r.가구주연령} 평균 ${r.순자산_만원} 중앙 ${r.중앙값_만원}`), 흐름.length + '개 연도');
