#!/usr/bin/env node
// 고친 기사를 지금 게재본으로 다시 측정해 docs/자국/중부매일-시트-일일/고친뒤-측정.json 에 적는다. 시트 도구가 이 결과를 읽어 기준을 충족한 기사를 「미충족」에서 뺀다(2026-12-29).
// node scripts/jb-remeasure-fixed.mjs <기사번호…>   또는  @번호목록.json
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; const f = 'docs/자국/중부매일-시트-일일/고친뒤-측정.json'; const 표 = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
const 번호 = process.argv.slice(2).flatMap((a) => (a.startsWith('@') ? JSON.parse(fs.readFileSync(a.slice(1), 'utf8')) : [a])).filter((x) => /^\d{7}$/.test(x)); let 탈 = 0;
for (const n of 번호) { try { const t = execFileSync(process.execPath, ['sim-detail.mjs', n], { cwd: 'C:/Users/User/Documents/GitHub/embed-tool', encoding: 'utf8', timeout: 180000 }); const m = /문장 (\d+) \| 0\.85이상 ([\d.]+)%/.exec(t); if (!m) throw new Error('결과 없음'); 표[n] = { 문장: +m[1], 비85: +m[2], 때: new Date().toLocaleString('sv-SE') }; console.log(n, m[2] + '%', +m[2] < 55 || +m[1] < 4 ? '충족' : '미충족'); fs.writeFileSync(f, JSON.stringify(표, null, 1)); } catch (e) { 탈++; console.log(n, '측정 실패', String(e.message).slice(0, 80)); } await new Promise((r) => setTimeout(r, 1200)); }
process.exit(탈 ? 1 : 0);
