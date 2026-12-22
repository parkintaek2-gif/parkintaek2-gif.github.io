#!/usr/bin/env node
/**
 * watch-jbnews-chat-manuscript.mjs — second watcher next to the mail watcher.
 * Since 2026-12-17 the Jungbu account writes its desked article only into its chats, so the mail watcher sees nothing.
 * This asks jb-acct-desk-chats.mjs for today's desked titles and writes an unseen one into the same NEW log the auto-register tool reads.
 * A read failure is logged as a failure, never as "0 manuscripts".
 */
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'docs', '고정업무-마커');
const seenFile = path.join(dir, '중부매일-대화원고-본것.json'); const newLog = path.join(dir, '중부매일-새원고.log');
const now = new Date(); const stamp = now.toLocaleString('ko-KR');
const r = spawnSync(process.execPath, [path.join(root, 'scripts', 'jb-acct-desk-chats.mjs')], { encoding: 'utf8', timeout: 240000, env: process.env });
let got = null; try { got = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch { got = null; }
if (!got || !got.ok) { console.log(stamp + ' ⚠ 대화 원고 목록을 읽지 못했다 — ' + String((got && got.why) || r.stderr || 'no output').slice(0, 120).replace(/\s+/g, ' ')); process.exit(0); }
let seen = []; try { seen = JSON.parse(fs.readFileSync(seenFile, 'utf8')); } catch { seen = []; }
const day = now.toLocaleDateString('sv-SE'); const week = '일월화수목금토'[now.getDay()];
const arrived = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 (${week}) 대화`;
let fresh = 0;
for (const a of got.titles) {
  const key = day + '|' + a.title; if (seen.includes(key)) continue;
  fs.appendFileSync(newLog, 'NEW ' + stamp + ' | ' + a.title + ' | 도착 ' + arrived + '\n', 'utf8'); seen.push(key); fresh += 1;
}
fs.writeFileSync(seenFile, JSON.stringify(seen.slice(-300), null, 1), 'utf8');
console.log(stamp + ' 대화 원고 ' + got.titles.length + '건 · 새것 ' + fresh + '건');
