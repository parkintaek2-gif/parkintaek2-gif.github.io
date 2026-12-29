#!/usr/bin/env node
// Neudata 메시지함과 상품 심사 상태를 매일 읽어, 지난번과 달라진 것이 있으면 사장님께 메일로 알린다(사장님 2026-12-29). 읽기만 한다. 답장이나 수정은 하지 않는다.
// 사용: node --env-file=.env scripts/neudata-daily.mjs [--보낸다]
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { 프로필탭 } from './chrome-profile-page.mjs';
const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); process.chdir(뿌리);
const 상태길 = 'docs/고정업무-마커/neudata-상태.json', 로그 = 'docs/neudata-daily.log'; const 때 = () => new Date().toLocaleString('sv-SE');
const 적는다 = (s) => { fs.appendFileSync(로그, 때() + ' ' + s + '\n'); console.log(s); }; const 쉼 = (ms) => new Promise((r) => setTimeout(r, ms));
const p = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
const 보낸다 = (제목, 줄) => { const f = 'docs/고정업무-마커/neudata-메일.txt'; fs.writeFileSync(f, ['사장님, Neudata에 새 소식이 있어 알려 드립니다.', '', ...줄, '', '5번 올림', ''].join('\n')); if (!process.argv.includes('--보낸다')) { console.log(제목 + '\n' + 줄.join('\n')); return; } execFileSync(process.execPath, ['--env-file=.env', 'scripts/send-mail.mjs', '--받는곳=parkintaek2@gmail.com', '--제목=' + 제목, '--글=' + f, '--흐르게', '--봤다', '--보낸다'], { env: { ...process.env, CLAUDE_SEAT: '5' }, stdio: 'inherit' }); };
let b, t;
try {
  b = await p.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 }); t = await 프로필탭(b, 'Profile 1');
  const 연다 = async (u) => { for (let i = 0; i < 3; i += 1) { await t.goto(u, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {}); await 쉼(9000); if (!/sign_in/.test(t.url())) return true; await 쉼(4000); } return false; };
  if (!await 연다('https://www.neudata.co/chat/conversations')) throw new Error('로그인이 필요한 화면이 나왔다');
  const 대화 = await t.evaluate(() => [...document.querySelectorAll('a[href*="conversations?id="]')].map((a) => ({ id: a.href.split('id=')[1], 글: a.innerText.trim().split('\n').map((x) => x.trim()).filter(Boolean) })));
  if (!await 연다('https://www.neudata.co/listings')) throw new Error('상품 목록을 열지 못했다');
  const 상품 = await t.evaluate(() => Object.fromEntries([...document.querySelectorAll('a[href*="/listings/"]')].map((a) => a.innerText.trim().split('\n').map((x) => x.trim()).filter(Boolean)).filter((x) => x.length >= 2).map((x) => [x[0], x.at(-1)])));
  if (!Object.keys(상품).length) throw new Error('상품이 0건으로 읽혔다');
  const 옛 = fs.existsSync(상태길) ? JSON.parse(fs.readFileSync(상태길, 'utf8')) : null; const 한글 = { Published: '공개', 'Pending review': '심사 중' }; const 줄 = [];
  const 지금 = { 대화: Object.fromEntries(대화.map((x) => [x.id, x.글.filter((y) => !/^\d+$/.test(y)).at(-1)])), 읽지않음: 대화.filter((x) => /^\d+$/.test(x.글[0])).map((x) => x.id), 상품 };
  if (옛) { for (const [id, 제목] of Object.entries(지금.대화)) if (!옛.대화[id]) 줄.push('- 새 메시지: ' + 제목); else if (지금.읽지않음.includes(id) && !(옛.읽지않음 || []).includes(id)) 줄.push('- 기존 대화에 새 답: ' + 제목); for (const [k, v] of Object.entries(상품)) if (옛.상품[k] !== v) 줄.push(`- 상품 상태: ${k} (${한글[옛.상품[k]] || 옛.상품[k] || '없음'} → ${한글[v] || v})`); }
  fs.writeFileSync(상태길, JSON.stringify(지금, null, 1)); 적는다(`대화 ${대화.length}건, 상품 ${JSON.stringify(상품)}, 바뀐 것 ${줄.length}건`);
  if (줄.length) 보낸다('[서울마켓츠] Neudata 새 소식', 줄);
} catch (e) { 적는다('실패: ' + e.message); process.exitCode = 1; } finally { if (t) await t.close().catch(() => {}); if (b) b.disconnect(); }
