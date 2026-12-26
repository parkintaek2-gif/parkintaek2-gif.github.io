#!/usr/bin/env node
// CMS 도구를 CMS에 로그인된 프로필(Profile 1)에서 실행한다. 프로필 창이 둘 열려 있으면 새 탭이 마지막에 쓴 창으로 열려, 로그인되지 않은 프로필에서 실패한다(2026-12-26 로또 등록).
// 사용: node scripts/jb-cms-run-in-main-profile.mjs scripts/중부매일-스포츠-등록.mjs --기사=… --번호=… --관련넣기
import { 프로필탭 } from './chrome-profile-page.mjs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const puppeteer = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 });
const p = await 프로필탭(b, 'Profile 1');
let 코드 = 1;
try {
  await p.goto('https://cms.jbnews.com/news/adminArticleList.html', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 3000));
  console.log('■ CMS 로그인 확인 — ' + (/^https:\/\/cms\.jbnews\.com/.test(p.url()) ? '성하다' : '🔴 풀려 있다 ' + p.url().slice(0, 60)));
  await p.bringToFront();
  코드 = await new Promise((r) => { const c = spawn('node', process.argv.slice(2), { stdio: 'inherit' }); c.on('exit', (x) => r(x ?? 1)); });
} finally { await p.close().catch(() => {}); b.disconnect(); }
process.exit(코드);
