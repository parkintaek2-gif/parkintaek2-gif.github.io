#!/usr/bin/env node
/**
 * run.mjs — 2026-12-30 03:00 케이라이프맵 R2 백업 간격 10분 → 1시간(사장님께 2026-12-28 보고).
 * 수정 적용 → 커밋 → 배포 → 배포 직전 기록이 남았는지 확인 → 결제 점검. 사이트가 열리지 않거나 자료가 줄면 이전 방식으로 되돌려 다시 배포한다.
 */
import fs from 'node:fs'; import { spawnSync, spawn } from 'node:child_process';
const D = 'C:/Users/User/Documents/GitHub/dataeconomics', K = 'C:/Users/User/Documents/GitHub/klifemap', 끝표 = D + '/docs/klm-backup-1h.끝.json', bash = 'C:/Program Files/Git/bin/bash.exe';
const 말 = (t) => console.log(new Date().toLocaleString('sv-SE') + ' ' + t); if (fs.existsSync(끝표)) { 말('이미 실행했다'); process.exit(0); }
const 실 = (c, a, o = {}) => { const r = spawnSync(c, a, { cwd: K, encoding: 'utf8', timeout: 900000, windowsHide: true, ...o }); return { s: r.status, t: (r.stdout || '') + (r.stderr || '') }; };
const git = (...a) => 실('git', a); const 임시 = D + '/docs/klm-0300-marker.json'; const 배포 = () => new Promise((r) => { const p = spawn(bash, [D + '/scripts/klm-backup-1h/deploy.sh'], { windowsHide: true, env: { ...process.env, CLAUDE_SEAT: '5' } }); let t = ''; p.stdout.on('data', (x) => t += x); p.stderr.on('data', (x) => t += x); p.on('close', () => r(t)); });
const 글수 = () => Number((/posts (\d+)/.exec(실('node', ['tools/admin-posts.mjs', 'list', 'internal-restore-check']).t) || [])[1] || 0); const 번호 = () => (/^(\d+) \|/m.exec(실('node', ['tools/admin-posts.mjs', 'list', 'internal-restore-check']).t) || [])[1];
const 표시 = (s) => { fs.writeFileSync(임시, JSON.stringify({ slug: 'internal-restore-check', content: '시각 ' + s })); return 실('node', ['tools/admin-post-update.mjs', 임시]).s === 0; };
const 읽 = () => (/시각 (\d+)/.exec(실('node', ['tools/admin-posts.mjs', 'show', 번호()]).t) || [])[1]; const 도장 = async () => { try { return (await (await fetch('https://klifemap.ai/deploy-stamp.txt?' + Date.now())).text()).split('\n')[0].trim(); } catch { return ''; } };
const 정상 = async () => { for (const u of ['/', '/saju.html', '/checkout.html', '/login.html']) { try { if ((await fetch('https://klifemap.ai' + u)).status !== 200) return false; } catch { return false; } } return true; };
const 기준 = 글수(), 전도장 = await 도장(); 말('글 ' + 기준 + ' · 도장 ' + 전도장); if (!기준) { 말('관리자 읽기 실패 — 시작하지 않는다'); process.exit(1); }
if (git('status', '--short', 'docker-entrypoint.sh').t.trim()) { 말('시작 절차 파일이 이미 수정돼 있다 — 중단'); process.exit(1); }
fs.copyFileSync(D + '/scripts/klm-backup-1h/docker-entrypoint.next.sh', K + '/docker-entrypoint.sh'); git('add', 'docker-entrypoint.sh'); const c = git('commit', '-m', 'R2 전체 백업 간격을 10분에서 1시간으로 변경\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01RvxMt62vuncvJpne526RmK', '--', 'docker-entrypoint.sh'); 말('커밋 ' + c.s); const 내커밋 = git('rev-parse', 'HEAD').t.trim(); if (c.s) { git('checkout', 'HEAD', '--', 'docker-entrypoint.sh'); 말(c.t.slice(-400)); process.exit(1); }
let 끝남 = false, 글 = '', 마지막 = 0, 새것 = false; const 일 = 배포().then((t) => { 끝남 = true; 글 = t; });
while (!끝남) { if (!새것) { const s = Date.now(); const d = await 도장(); if (d && d !== 전도장) { 새것 = true; 말('새 서버 확인'); break; } if (표시(s)) 마지막 = s; } await new Promise((r) => setTimeout(r, 3000)); } await 일; 말(글.split('\n').slice(-9).join(' / '));
await new Promise((r) => setTimeout(r, 15000)); const 남은 = Number(읽() || 0), 후 = 글수(), ok = await 정상(); 말(`배포 직전 기록 ${마지막} · 남은 기록 ${남은} · 차이 ${Math.round((마지막 - 남은) / 1000)}초 · 글 ${후} · 화면 ${ok}`);
let 되돌림 = false; if (!ok || 후 < 기준 || (새것 && 마지막 - 남은 > 180000)) { 되돌림 = true; 말('이상 — 이전 방식으로 되돌린다'); git('revert', '--no-edit', 내커밋); 말((await 배포()).split('\n').slice(-7).join(' / ')); }
const 결제 = 실('node', ['--env-file=.env', 'scripts/check-결제-모든경우.mjs']); 말('결제 점검 종료 코드 ' + 결제.s + ' · ' + 결제.t.trim().split('\n').slice(-3).join(' / '));
fs.writeFileSync(끝표, JSON.stringify({ 도장: await 도장(), 변경됨: 새것, 유실초: Math.round((마지막 - 남은) / 1000), 글전: 기준, 글후: 후, 화면: ok, 되돌림, 결제: 결제.s }, null, 1)); 말('끝');
