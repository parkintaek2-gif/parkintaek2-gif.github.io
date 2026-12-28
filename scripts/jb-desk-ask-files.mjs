#!/usr/bin/env node
// 중부계정 데스킹 프로젝트에 파일을 첨부해 질문을 보낸다(화면에서 첨부·입력·전송). 사용: node scripts/jb-desk-ask-files.mjs <질문.txt> <첨부 폴더>
// 답은 대화 주소를 적어 두고 --읽기 <대화 주소> <저장 파일> 로 읽는다. 연 탭만 닫는다.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { 조직, 데스킹프로젝트 } from './desk-jbnews-article.mjs';
const puppeteer = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core'); const 쉼 = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 300000 }); const g = await b.newPage();
try {
  await g.goto('https://claude.ai/projects', { waitUntil: 'domcontentloaded', timeout: 90000 }); await 쉼(6000); // 북마크 주소를 먼저 연다(2026-12-27 확인된 방법)
  if (process.argv[2] === '--읽기') {
    const 주소 = process.argv[3]; await g.goto(주소, { waitUntil: 'domcontentloaded', timeout: 90000 }); await 쉼(6000); const id = 주소.split('/').pop();
    const j = await g.evaluate(async (o, id) => { const r = await fetch(`/api/organizations/${o}/chat_conversations/${id}?tree=True&rendering_mode=messages&render_all_tools=true`); return { s: r.status, j: r.ok ? await r.json() : null }; }, 조직, id);
    if (!j.j) throw new Error('읽기 HTTP ' + j.s); const M = j.j.chat_messages; const 답 = M.filter((m) => m.sender === 'assistant'); const 글 = 답.map((m) => (m.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n\n')).join('\n\n----\n\n');
    const 끝 = 답.at(-1); fs.writeFileSync(process.argv[4], 글, 'utf8'); console.log('답 글자 수', 글.length, '메시지', M.length, '종료 상태', 끝?.stop_reason || '없음', '마지막 갱신', j.j.updated_at, '첨부', (M[0]?.files || M[0]?.files_v2 || []).length + (M[0]?.attachments || []).length);
  } else {
    const 글 = fs.readFileSync(process.argv[2], 'utf8'); const 파일 = fs.readdirSync(process.argv[3]).map((f) => path.resolve(process.argv[3], f));
    await g.goto('https://claude.ai/project/' + 데스킹프로젝트, { waitUntil: 'domcontentloaded', timeout: 90000 }); await 쉼(9000); console.log('화면', g.url(), await g.title());
    const 입력 = await g.$('input[type=file]'); if (!입력) throw new Error('첨부 칸이 없다'); await 입력.uploadFile(...파일); await 쉼(25000);
    const 칸 = await g.$('div[contenteditable="true"]'); if (!칸) throw new Error('입력 칸이 없다'); await 칸.click(); await g.evaluate((t) => { const d = new DataTransfer(); d.setData('text/plain', t); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, 글); await 쉼(4000);
    await g.screenshot({ path: process.argv[4] || 'ask.png' });
    const s = await g.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => /send message|메시지 보내기|보내기|전송/i.test(e.getAttribute('aria-label') || '')); return x ? { 있음: true, 막힘: x.disabled } : { 있음: false }; }); console.log('전송 단추', JSON.stringify(s), '입력', await g.evaluate(() => document.querySelector('div[contenteditable="true"]').innerText.length));
    if (process.argv.includes('--보낸다') && s.있음 && !s.막힘) { await g.evaluate(() => [...document.querySelectorAll('button')].find((e) => /send message|메시지 보내기|보내기|전송/i.test(e.getAttribute('aria-label') || '')).click()); for (let k = 0; k < 30 && !/\/chat\//.test(g.url()); k++) await 쉼(2000); console.log('대화 주소', g.url()); await 쉼(60000); await g.screenshot({ path: process.argv[4] || 'ask.png' }); }
  }
} finally { await g.close().catch(() => {}); b.disconnect(); }
