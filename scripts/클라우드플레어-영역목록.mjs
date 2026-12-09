// Cloudflare 계정의 도메인(영역) 목록과 상태를 대시보드 세션으로 읽는다(읽기만).
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-영역목록.mjs
import puppeteer from 'puppeteer-core';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
try {
  await p.goto('https://dash.cloudflare.com/', { waitUntil: 'networkidle2', timeout: 60000 }); await 쉰다(4000);
  const r = await p.evaluate(async () => {
    const 받 = await fetch('/api/v4/zones?per_page=50', { credentials: 'include', headers: { 'x-cross-site-security': 'dash' } });
    const j = await 받.json().catch(() => ({}));
    return { 상태: 받.status, 성공: j.success, 오류: j.errors, 영역: (j.result || []).map((z) => ({ 이름: z.name, 상태: z.status, 요금제: z.plan && z.plan.name, 네임서버: z.name_servers, 원래네임서버: z.original_name_servers, 만든날: z.created_on })) };
  });
  console.log(JSON.stringify(r, null, 1));
} finally { await p.close(); b.disconnect(); }
