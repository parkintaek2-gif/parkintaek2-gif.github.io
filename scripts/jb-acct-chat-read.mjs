#!/usr/bin/env node
// 중부매일 계정의 대화 하나를 읽어 파일로 저장한다(읽기 전용). 사용: node scripts/jb-acct-chat-read.mjs <대화 id> <저장 파일> [기다릴 분]
// 답이 끝났거나(마지막 글이 계정 글이고 30초 동안 길이가 그대로) 기다릴 시간이 지나면 끝난다.
import { 프로필탭 } from './chrome-profile-page.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const puppeteer = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
const ORG = '953d4e54-f96e-4d6d-b33e-33311fbd09ad';
const [C, 파일, 분 = '0'] = process.argv.slice(2);
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 });
const page = await 프로필탭(b, 'Default');
try {
  await page.goto('https://claude.ai/recents', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 4000));
  const 읽기 = () => page.evaluate(async (o, c) => {
    const r = await fetch('/api/organizations/' + o + '/chat_conversations/' + c + '?tree=True&rendering_mode=messages');
    if (!r.ok) return { 상태: r.status, 글: [] };
    const j = await r.json();
    return { 이름: j.name, 글: (j.chat_messages || []).map((m) => ({ who: m.sender, at: m.created_at, text: (m.content || []).map((x) => x.text || '').join('\n') })) };
  }, ORG, C);
  const 끝 = Date.now() + Number(분) * 60000; let out = await 읽기(); let 앞 = -1;
  while (Date.now() < 끝) {
    const 계정글 = out.글.filter((m) => m.who !== 'human').map((m) => m.text).join('').length;
    if (계정글 > 300 && 계정글 === 앞 && /\[본문\]|\[제목\]/.test(JSON.stringify(out.글))) break;
    앞 = 계정글; await new Promise((r) => setTimeout(r, 30000)); out = await 읽기();
  }
  fs.writeFileSync(파일, JSON.stringify(out, null, 1));
  const 답 = out.글.filter((m) => m.who !== 'human');
  console.log('글 ' + out.글.length + '개 · 계정 글 ' + 답.length + '개');
  if (답.length) console.log(답[답.length - 1].text.slice(-4500));
} finally { await page.close().catch(() => {}); b.disconnect(); }
