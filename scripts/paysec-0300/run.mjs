#!/usr/bin/env node
/* 2026-12-30 03시: 로그인·결제 보안 수정 반영 (사장님 승인 2026-12-29 「승인하마」 · 「결제/로그인 망가뜨리지마」).
   백업 간격 작업이 끝난 뒤 시작한다. 케이라이프맵을 먼저 반영하고 결제·로그인 점검을 모두 통과해야 서울마켓츠로 넘어간다.
   하나라도 이상하면 수정 커밋을 되돌려 다시 배포한다. 카드 승인·환불은 실행하지 않는다. */
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const D = 'C:/Users/User/Documents/GitHub/dataeconomics', K = 'C:/Users/User/Documents/GitHub/klifemap', 끝표 = D + '/docs/paysec-0300.끝.json', bash = 'C:/Program Files/Git/bin/bash.exe', 연습 = process.argv.includes('--연습');
const 말 = (t) => console.log(new Date().toLocaleString('sv-SE') + ' ' + t); if (fs.existsSync(끝표)) { 말('이미 실행했다'); process.exit(0); }
const 실 = (c, a, cwd = K, 분 = 25) => { const r = spawnSync(c, a, { cwd, encoding: 'utf8', timeout: 분 * 60000, windowsHide: true, maxBuffer: 5e7, env: { ...process.env, CLAUDE_SEAT: '5' } }); return { s: r.status, t: (r.stdout || '') + (r.stderr || '') }; };
const 쉼 = (ms) => new Promise((r) => setTimeout(r, ms)); const 끝줄 = (t, n = 3) => t.trim().split('\n').slice(-n).join(' / ').slice(0, 500); const 결과 = { 케이라이프맵: '시작 전', 서울마켓츠: '시작 전' };
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36' };
const 상태 = async (u, o = {}) => { try { const r = await fetch(u, { redirect: 'manual', ...o, headers: { ...UA, ...(o.headers || {}) } }); return { s: r.status, t: await r.text() }; } catch (e) { return { s: 0, t: e.message }; } };
const 화면들 = async (l) => { for (let k = 0; k < 6; k++) { const s = []; for (const u of l) s.push((await 상태(u)).s); if (s.every((x) => x === 200)) return true; 말('화면 응답 ' + s.join(' ')); await 쉼(20000); } return false; };
function 마침(제목, 줄) {
  fs.writeFileSync(끝표, JSON.stringify({ 때: new Date().toLocaleString('sv-SE'), ...결과 }, null, 1)); const f = D + '/docs/paysec-0300-메일.txt';
  fs.writeFileSync(f, ['사장님, 승인하신 로그인·결제 보안 수정 결과입니다.', '', ...줄, '', '카드 승인과 환불은 실행하지 않았습니다.', '', '5번 올림', ''].join('\n'));
  말(끝줄(실('node', ['--env-file=.env', 'scripts/send-mail.mjs', '--받는곳=parkintaek2@gmail.com', '--제목=' + 제목, '--글=' + f, '--흐르게', '--봤다', '--보낸다'], D).t, 4)); 말('끝');
}
const 담는다 = (곳) => { const 전 = 실('git', ['rev-parse', 'HEAD'], 곳).t.trim(); const r = 실('git', ['cherry-pick', 'paysec-1230'], 곳); const 후 = 실('git', ['rev-parse', 'HEAD'], 곳).t.trim(); if (r.s !== 0 || 전 === 후) { 말('담기 실패 ' + 끝줄(r.t)); 실('git', ['cherry-pick', '--abort'], 곳); return null; } return 후; };

/* 1. 백업 작업을 기다린다 */
if (!연습) { const 백업표 = D + '/docs/klm-backup-1h.끝.json'; for (let i = 0; i < 150 && !fs.existsSync(백업표); i++) await 쉼(30000);
  const b = fs.existsSync(백업표) ? JSON.parse(fs.readFileSync(백업표, 'utf8')) : null; 말('백업 작업 ' + JSON.stringify(b));
  if (!b || !b.화면 || b.되돌림 || b.결제 !== 0) { 마침('[5번] 로그인·결제 보안 수정을 반영하지 않았습니다', ['먼저 진행한 백업 작업이 정상으로 끝나지 않아 시작하지 않았습니다. 사이트에는 변경이 없습니다.']); process.exit(1); } await 쉼(60000); }
const 가지 = 실('git', ['branch', '--show-current']).t.trim(); if (가지 !== 'main' || 실('git', ['branch', '--show-current'], D).t.trim() !== 'main') { 마침('[5번] 로그인·결제 보안 수정을 반영하지 않았습니다', ['저장소 상태가 예상과 달라 시작하지 않았습니다.']); process.exit(1); }

/* 2. 케이라이프맵 */
const kc = 담는다(K); if (!kc) { 마침('[5번] 로그인·결제 보안 수정을 반영하지 않았습니다', ['수정 내용을 합치지 못했습니다. 사이트에는 변경이 없습니다.']); process.exit(1); }
const 시험 = 실('node', ['--test', '--test-force-exit', 'tests/payment-login-security.test.js', 'tests/reviews-events.test.js', 'tests/input-hardening.test.js']); const 방어벽 = 실('node', ['scripts/check-결제방어벽.mjs']); 말('시험 ' + 시험.s + ' · 방어벽 ' + 방어벽.s);
if (시험.s !== 0 || 방어벽.s !== 0) { 실('git', ['revert', '--no-edit', kc]); 마침('[5번] 로그인·결제 보안 수정을 반영하지 않았습니다', ['배포 직전 시험을 통과하지 못해 중단했습니다. 사이트에는 변경이 없습니다.']); process.exit(1); }
if (연습) { 말('연습 끝 — 배포하지 않고 되돌린다'); 실('git', ['reset', '--soft', kc + '~1']); process.exit(0); }
const 배포K = () => 끝줄(실(bash, [D + '/scripts/klm-backup-1h/deploy.sh']).t, 8);
const 점검K = async () => {
  if (!(await 화면들(['https://klifemap.ai/', 'https://klifemap.ai/saju.html', 'https://klifemap.ai/checkout.html', 'https://klifemap.ai/login.html', 'https://klifemap.ai/mingli-gunghap.html']))) return '화면이 열리지 않음';
  const h = (await 상태('https://klifemap.ai/checkout.html')).t; if (!h.includes('guestCodeBox')) return '새 버전이 아님'; const k = (/SAJU_API_KEY\s*=\s*['"]([^'"]+)['"]/.exec(h) || [])[1] || ''; const H = { 'content-type': 'application/json', 'x-api-key': k };
  const 나쁜 = await 상태('https://klifemap.ai/api/billing/checkout', { method: 'POST', headers: H, body: JSON.stringify({ items: [{ service: 'coupleLoverCoaching', kind: 'astro_topup', unlockKey: 5000 }], membershipTier: 'general', purchaseType: 'single' }) }); if (나쁜.s === 200) return '조작한 주문을 막지 못함';
  for (const [이름, c, a, cwd] of [['결제 70가지', 'node', ['--env-file=.env', 'scripts/check-결제-모든경우.mjs'], K], ['징검다리', 'node', ['scripts/check-세징검다리.mjs'], D]]) { let r; for (let i = 0; i < 2; i++) { r = 실(c, a, cwd); 말(이름 + ' ' + r.s + ' ' + 끝줄(r.t, 2)); if (r.s === 0) break; await 쉼(60000); } if (r.s !== 0) return 이름 + ' 점검 실패'; if (이름 === '징검다리' && !/로그인한 손님이 끝까지 가나】[\s\S]*✅ 주문이 만들어진다/.test(r.t)) return '로그인한 고객의 주문 확인 실패'; }
  return ''; };
말(배포K()); await 쉼(20000); const kx = await 점검K(); 말('케이라이프맵 점검 ' + (kx || '정상'));
if (kx) { 실('git', ['revert', '--no-edit', kc]); 말('되돌려 배포 ' + 배포K()); const 뒤 = await 화면들(['https://klifemap.ai/', 'https://klifemap.ai/checkout.html', 'https://klifemap.ai/login.html']); 결과.케이라이프맵 = '되돌림: ' + kx; 마침('[5번] 로그인·결제 보안 수정을 이전 버전으로 되돌렸습니다', ['케이라이프맵 점검에서 문제가 나와 바로 이전 버전으로 되돌렸습니다.', '원인: ' + kx, '되돌린 뒤 화면: ' + (뒤 ? '정상' : '확인 필요'), '서울마켓츠는 시작하지 않았습니다.']); process.exit(1); }
결과.케이라이프맵 = '반영 · 점검 정상';

/* 3. 서울마켓츠 */
const 배포D = () => 끝줄(실(bash, [D + '/scripts/paysec-0300/deploy-sm.sh'], D, 45).t, 5); const sc = 담는다(D); let sx = sc ? '' : '수정 내용을 합치지 못함';
if (sc) { 말(배포D()); await 쉼(420000); const J = { 'content-type': 'application/json' };
  const 점검 = async () => { if (!(await 화면들(['https://seoulmarkets.com/', 'https://seoulmarkets.com/pricing', 'https://seoulmarkets.com/data', 'https://100yearmap.com/']))) return '화면이 열리지 않음';
    const o = await 상태('https://seoulmarkets.com/api/pay/order', { method: 'POST', headers: J, body: JSON.stringify({ product: 'single', dataset: 'people' }) }); if (o.s !== 200 || !/"id":"/.test(o.t)) return '주문이 만들어지지 않음'; const id = /"id":"([^"]+)"/.exec(o.t)[1];
    const d = await 상태('https://seoulmarkets.com/api/download?product=single&dataset=people&order=' + id); if (d.s === 200) return '결제하지 않은 주문이 열림'; return ''; };
  sx = await 점검(); if (sx) { 말('다시 점검 ' + sx); await 쉼(120000); sx = await 점검(); } 말('서울마켓츠 점검 ' + (sx || '정상'));
  if (sx) { 실('git', ['revert', '--no-edit', sc], D); 말('되돌려 배포 ' + 배포D()); } }
결과.서울마켓츠 = sx ? '되돌림: ' + sx : '반영 · 점검 정상';
마침(sx ? '[5번] 케이라이프맵 보안 수정 완료, 서울마켓츠는 되돌렸습니다' : '[5번] 로그인·결제 보안 수정을 마쳤습니다', ['1. 케이라이프맵: 반영했습니다. 기기 5종과 언어 5종의 결제 화면 70가지, 로그인과 주문 생성이 모두 정상입니다.', sx ? '2. 서울마켓츠: 문제가 나와 이전 버전으로 되돌렸습니다. 원인: ' + sx : '2. 서울마켓츠: 반영했습니다. 주문 생성이 정상이고, 결제하지 않은 주문으로는 파일을 받을 수 없습니다.', '', '고객이 느끼는 변화', '- 결제한 적이 있는 비회원이 같은 이메일로 다시 결제할 때 이메일 인증번호를 한 번 입력합니다.', '- 후기는 결제 1건당 1번 쓸 수 있습니다.', '- 처음 결제하는 고객과 회원 로그인은 이전과 같습니다.']);
