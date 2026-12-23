#!/usr/bin/env node
// jb-desk-ask.mjs — sends one free-form question to the jbnews desk project (not a desking request) and saves the answer.
// usage: node scripts/jb-desk-ask.mjs <question.txt> <answer.md> <conversation name>
import fs from 'node:fs';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { 프로필탭 } from './chrome-profile-page.mjs';
import { 조직, 데스킹프로젝트, 한마디보내기, 스트림에서답뽑기, 되걸며 } from './desk-jbnews-article.mjs';
const puppeteer = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
const [q, out, name] = process.argv.slice(2);
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 1800000 });
const page = await 프로필탭(b, 'Default');
try {
  await page.goto('https://claude.ai/project/' + 데스킹프로젝트, { waitUntil: 'domcontentloaded', timeout: 90000 }); await new Promise((r) => setTimeout(r, 7000));
  const id = randomUUID();
  const made = await page.evaluate(async (o, p, id, name) => { const r = await fetch('/api/organizations/' + o + '/chat_conversations', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uuid: id, name, project_uuid: p }) }); return { s: r.status, t: (await r.text()).slice(0, 200) }; }, 조직, 데스킹프로젝트, id, name);
  console.log('made', made.s, id); if (made.s >= 300) throw new Error(made.t);
  const r = await 되걸며(() => 한마디보내기(page, id, fs.readFileSync(q, 'utf8')));
  if (!r.됐나) throw new Error('send ' + r.상태 + ' ' + r.글);
  const a = 스트림에서답뽑기(r.스트림); fs.writeFileSync(out, a, 'utf8'); console.log('answer', a.length);
} finally { await page.close().catch(() => {}); b.disconnect(); }
