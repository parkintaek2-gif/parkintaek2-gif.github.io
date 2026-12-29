#!/usr/bin/env node
// check-100y-product-price.mjs — 백년지도에 표시한 케이라이프맵 상품 값이 판매 가격표와 같은지, 갈래별 상품 선택이 맞는지 확인한다.
import fs from 'node:fs'; import { 상품, 상품고르기 } from '../src/lib/klifemap-products.mjs';
const P = JSON.parse(fs.readFileSync('C:/Users/User/Documents/GitHub/klifemap/billing/pricing.json', 'utf8')).services; let bad = 0;
for (const [k, s] of Object.entries(상품)) if (P[s.service].general !== s.값) { bad += 1; console.log('🔴 값이 다르다', k, s.값, P[s.service].general); }
for (const [p, k] of [['/100y/report/area/x.html', 'child'], ['/100y/school/1.html', 'child'], ['/100y/age/40.html', 'saju'], ['/100y/marriage-age.html', 'gunghap'], ['/100y/births-by-month-2026.html', 'sungmyung'], ['/100y/university/1.html', 'saju'], ['/100y/nps-birth-credit.html', 'saju'], ['/100y/index.html', null], ['/100y/about.html', null]]) if (상품고르기(p.replace('/index.html', '/')) !== (k ? 상품[k] : null)) { bad += 1; console.log('🔴 상품 선택', p, k); }
for (const g of ['cancer-death-by-age', 'suicide-death-by-age', 'student-warning-signs']) { const s = 상품고르기('/100y/' + g + '.html'); if (!s || s.service !== 'saju' || !/건강/.test(s.설명) || (g !== 'cancer-death-by-age' && !s.상담)) { bad += 1; console.log('🔴 질환·사망 페이지', g); } }
console.log(bad ? '실패 ' + bad : '✅ 값과 선택이 모두 맞다'); process.exit(bad ? 1 : 0);
