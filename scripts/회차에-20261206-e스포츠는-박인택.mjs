#!/usr/bin/env node
/**
 * 회차에-20261206-e스포츠는-박인택.mjs — 중부매일 계정의 모든 회차 맨 앞에 「e스포츠 기자명은 박인택」 절을 얹는다.
 *
 * 🔴 사장님 2026-12-05 「운세를 자동생성 카테고리에 넣으면 … 내 이름으로 날씨, e스포츠기사가 나가도 상관없겠는데」
 *    사장님 2026-12-06 「기자명 원복 안했네」 · 「박인택 기자로 하는 게 당연하잖아. 어제 지시했잖아」
 *    12-01 머리절(e스포츠 포함 전부 이장희)이 남아 있어 12-06 e스포츠 원고가 이장희로 왔다.
 * ⚠ 이미 이장희 기자로 나간·바꾼 e스포츠 기사는 되돌리지 않는다(사장님 2026-12-05).
 *
 *   node scripts/회차에-20261206-e스포츠는-박인택.mjs            바꿀 것만 보인다
 *   node scripts/회차에-20261206-e스포츠는-박인택.mjs --적는다
 *   node scripts/회차에-20261206-e스포츠는-박인택.mjs --자가시험
 */
import { 프로필탭 } from './chrome-profile-page.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { 조직, 회차 } from './회차에-20261128-샘플과기자명을-넣는다.mjs';

export const 자국 = '[사장님 2026-12-06] e스포츠 기자명은 박인택 기자';
export const 끝표 = '<!-- ⬆ 여기까지가 2026-12-06 e스포츠 박인택 머리절이다 ⬇ -->';
export const 머리절 = [
  '# 🔴🔴 ' + 자국 + ' — 아래 어떤 글보다 먼저다',
  '',
  '사장님 2026-12-06 말씀: 「박인택 기자로 하는 게 당연하잖아. 어제 지시했잖아」',
  '- e스포츠 기사(오버워치·LoL·발로란트 등): 본문 맨 앞 [중부매일 박인택 기자]. 기자 메일 parkintaek0521@jbnews.com. 사장님께 보내는 알림의 기자명도 박인택 기자다.',
  '- e스포츠가 아닌 스포츠 기사: 아래 2026-12-01 절대로 이장희 기자 그대로다.',
  '- 날씨·로또·사장님이 특별히 지시하신 기사: 박인택 기자 그대로다.',
  '- 아래 2026-12-01 절의 「e스포츠 포함해 모든 스포츠 기사는 이장희」 중 e스포츠 부분은 이 절로 바뀌었다.',
  '',
  '## 사진은 연합뉴스 사진만 쓴다 — 협회·구단 사진은 된다 (사장님 2026-12-06)',
  '- 언론사 사진은 연합뉴스 사진만 쓴다. 뉴시스·뉴스1·뉴스핌·스포츠 전문지·해외 매체 사진은 쓰지 않는다.',
  '- 협회·연맹·구단이 낸 사진(KOVO·KBL·한국프로축구연맹·각 구단 등)은 써도 된다(사장님 2026-12-06 「협회, 구단 사진은 써도 된다고 했잖아」). 설명 끝 출처는 「/ KOVO」처럼 그 단체 이름으로 적는다.',
  '- 날씨 사진은 연합뉴스 사진만 쓰고, 지난 날씨 기사에 쓴 사진은 다시 쓰지 않는다.',
  '- e스포츠 사진은 게임사·대회 주최사 공식 사진을 쓴다(사장님 2026-12-06). LoL·발로란트는 라이엇 게임즈(LoL Esports 공식 사진), 오버워치는 블리자드 엔터테인먼트·OWCS 공식(ESL FACEIT Group) 사진이다. 오버워치는 라이엇이 아니라 블리자드 게임이다.',
  '- 7일 쓰는 OWCS 월드 파이널 결승(6일 광저우) 기사는 반드시 위 공식 사진으로 쓰고, 사진 주소와 출처(「/ 블리자드 엔터테인먼트」 또는 「/ ESL FACEIT Group」)를 적는다. 공식 사진을 못 찾으면 「사진 없음」으로 적고 다른 매체 사진을 쓰지 않는다.',
  '- 사진설명은 「▲ 12월 ○일 … / 연합뉴스」로 쓰고, 찍은 월·일을 적는다. 연합뉴스 사진 주소를 함께 적는다.',
  '- 연합뉴스·협회·구단에서 맞는 사진을 못 찾으면 다른 매체 사진으로 채우지 말고 「사진 없음」이라고 적는다.',
  '',
  끝표,
  '',
  '',
].join('\n');

export function 고치기(옛글) {
  if (typeof 옛글 !== 'string' || !옛글) return { 바뀌었나: false, 까닭: '빈 글', 글: 옛글 };
  const 머리 = '# 🔴🔴 ' + 자국;
  const i = 옛글.indexOf(머리);
  if (i < 0) return { 바뀌었나: true, 까닭: '맨 앞에 얹음', 글: 머리절 + 옛글 };
  const 끝 = 옛글.indexOf(끝표, i);
  if (i !== 0 || 끝 < 0) return { 바뀌었나: false, 까닭: '머리절 자리가 이상하다 — 손으로 본다', 글: 옛글 };
  const 새글 = 머리절 + 옛글.slice(끝 + 끝표.length).replace(/^\n+/, '');
  return 새글 === 옛글 ? { 바뀌었나: false, 까닭: '이미 있다', 글: 옛글 } : { 바뀌었나: true, 까닭: '바꿈', 글: 새글 };
}

const 진입점 = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (진입점 && process.argv.includes('--자가시험')) {
  let 탈 = 0;
  const 본다 = (이름, 참) => { console.log((참 ? '  OK   ' : '  FAIL ') + 이름); if (!참) 탈 += 1; };
  const 원래 = '# 🔴🔴 [사장님 2026-12-01] 스포츠 기자명 이장희 — 아래 어떤 글보다 먼저다\n본문\n<!-- ⬆ 여기까지가 2026-12-01 이장희·스포츠 샘플 머리절이다 ⬇ -->\n나머지\n';
  const a = 고치기(원래);
  본다('맨 앞에 얹는다', a.바뀌었나 && a.글.startsWith('# 🔴🔴 ' + 자국));
  본다('12-01 절과 나머지가 남는다', a.글.includes('[사장님 2026-12-01]') && a.글.includes('2026-12-01 이장희·스포츠 샘플 머리절') && a.글.includes('나머지'));
  본다('두 번 돌려도 그대로', !고치기(a.글).바뀌었나);
  본다('한 벌만 있다', a.글.split(자국).length - 1 === 1);
  본다('e스포츠 박인택·메일', 머리절.includes('[중부매일 박인택 기자]') && 머리절.includes('parkintaek0521@jbnews.com'));
  본다('다른 스포츠는 이장희 그대로', 머리절.includes('이장희 기자 그대로'));
  본다('사진은 연합뉴스만', 머리절.includes('연합뉴스 사진만 쓴다') && 머리절.includes('협회·연맹·구단'));
  본다('e스포츠 공식 사진', 머리절.includes('라이엇 게임즈') && 머리절.includes('블리자드'));
  본다('빈 글은 안 건드린다', !고치기('').바뀌었나);
  console.log(탈 ? '\nFAILED ' + 탈 : '\nall passed');
  process.exit(탈 ? 1 : 0);
}

if (진입점 && !process.argv.includes('--자가시험')) {
  const 적는다 = process.argv.includes('--적는다');
  const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
  const puppeteer = require('puppeteer-core');
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + (process.env.KLM_CHROME_PORT || '9222'), defaultViewport: null, protocolTimeout: 240000 });
  const page = await 프로필탭(b, 'Default');
  let 탈 = 0;
  try {
    await page.goto('https://claude.ai/scheduled-task/' + 회차[0][1], { waitUntil: 'domcontentloaded', timeout: 90000 });
    await new Promise((r) => setTimeout(r, 4000));
    for (const [시, trig] of 회차) {
      const 읽기 = () => page.evaluate(async (o, t) => {
        const res = await fetch('/api/organizations/' + o + '/cowork/scheduled_tasks/' + t, { headers: { accept: 'application/json' } });
        return { 상태: res.status, 글: await res.text() };
      }, 조직, trig);
      const 받은 = await 읽기();
      if (받은.상태 !== 200) { console.log('FAIL ' + 시 + ' 읽기 ' + 받은.상태); 탈 += 1; continue; }
      const 옛글 = JSON.parse(받은.글).trigger?.derived_state?.prompt;
      if (typeof 옛글 !== 'string' || !옛글) { console.log('FAIL ' + 시 + ' 프롬프트 없음'); 탈 += 1; continue; }
      const r = 고치기(옛글);
      if (!r.바뀌었나) { console.log('SAME ' + 시 + ' ' + r.까닭); continue; }
      if (!적는다) { console.log('PLAN ' + 시 + ' ' + 옛글.length + ' -> ' + r.글.length + ' ' + r.까닭); continue; }
      const 답 = await page.evaluate(async (o, t, prompt) => {
        const res = await fetch('/api/organizations/' + o + '/cowork/scheduled_tasks/' + t, {
          method: 'PATCH', headers: { accept: 'application/json', 'content-type': 'application/json' }, body: JSON.stringify({ prompt }),
        });
        return { 상태: res.status, 글: (await res.text()).slice(0, 300) };
      }, 조직, trig, r.글);
      if (답.상태 !== 200) { console.log('FAIL ' + 시 + ' 쓰기 ' + 답.상태); 탈 += 1; continue; }
      const t2 = JSON.parse((await 읽기()).글).trigger;
      const 모은글 = [
        t2.derived_state?.prompt,
        ...(t2.session_request?.events || []).map((e) => e?.payload?.internal_anthropic_catchall?.message?.content),
        ...(t2.job_config?.ccr?.events || []).map((e) => e?.data?.message?.content),
      ].map((x) => String(x || '')).filter(Boolean);
      const 든곳 = 모은글.filter((x) => x.includes(자국)).length;
      const 됐나 = 모은글.length > 0 && 든곳 === 모은글.length;
      console.log((됐나 ? 'OK   ' : 'FAIL ') + 시 + ' 다시 읽음 ' + 든곳 + '/' + 모은글.length);
      if (!됐나) 탈 += 1;
    }
  } finally { await page.close().catch(() => {}); b.disconnect(); }
  process.exit(탈 ? 1 : 0);
}
