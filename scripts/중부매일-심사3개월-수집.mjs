#!/usr/bin/env node
/** 중부매일-심사3개월-수집.mjs — 네이버 심사 대상 월(2026년 4·8·11월)의 전체 기사 목록과 수정 이력을 CMS에서 «읽기만» 한다.
 *  사장님 2026-12-23 「수정횟수, 자체기사비율, 1인당 적정 생산량 등 정량평가를 먼저 한 뒤에」. 이어받기가 된다.
 *  node scripts/중부매일-심사3개월-수집.mjs 목록 | 이력 */
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 알린다 as 바이라인규칙 } from './lib/jb-byline-rule.mjs'; 바이라인규칙();
const 방 = 'docs/자국/중부매일-심사3개월-20261223/'; const 할것 = process.argv[2];
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 월들 = [['04', 30], ['08', 31], ['11', 30]];
await 새탭에서('https://cms.jbnews.com/news/adminArticleList.html', async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(3000);
  if (할것 === '목록') {
    for (const [m, 끝] of 월들) {
      const 것 = new Map(); let 전체 = null;
      for (let p = 1; p < 200; p += 1) {
        const r = JSON.parse(String(await 재기(c, `(async()=>{const u='/news/articleList.html?page=${p}&sc_section_code=&sc_area=A&sc_sdate=2026-${m}-01&sc_edate=2026-${m}-${끝}&sc_word=&sc_order_by=E&view_type=sm'; const r=await fetch(u,{credentials:'include'}); if(!r.ok) return JSON.stringify({탈:r.status}); const d=new DOMParser().parseFromString(await r.text(),'text/html'); const t=(d.body.textContent.match(/전체\\s*([\\d,]+)\\s*건/)||[])[1];
          return JSON.stringify({전체:t?Number(t.replace(/,/g,'')):null, 줄:[...d.querySelectorAll('.view-cont')].filter(x=>x.querySelector('.byline')).map(x=>{const a=x.querySelector('.titles a'); const e=[...x.querySelectorAll('.byline > em')].map(y=>y.textContent.trim()); return {n:(a.getAttribute('href').match(/idxno=(\\d+)/)||[])[1],t:a.textContent.trim(),분류:e[0],기자:e[1],때:e[2],표:[...x.querySelectorAll('.label')].map(y=>y.textContent.trim()),em:e.length}})})})()`, 40000)));
        if (r.탈) { console.log('멈춤', m, p, r.탈); process.exitCode = 1; return; }
        전체 = r.전체 ?? 전체; const 앞 = 것.size; for (const x of r.줄) 것.set(x.n, x);
        if (!r.줄.length || 것.size === 앞 || 것.size >= 전체) break;
        await 쉰다(1000);
      }
      fs.writeFileSync(방 + '목록-' + m + '.json', JSON.stringify([...것.values()], null, 0));
      console.log(m + '월 목록 ' + 것.size + ' / 전체 ' + 전체);
    }
  }
  if (할것 === '이력') {
    const 파일 = 방 + '이력.jsonl'; const 된 = new Set(fs.existsSync(파일) ? fs.readFileSync(파일, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).n) : []);
    const 남 = 월들.flatMap(([m]) => JSON.parse(fs.readFileSync(방 + '목록-' + m + '.json', 'utf8')).map((x) => x.n)).filter((n) => !된.has(n));
    console.log('이력 남은 것', 남.length); let 연속 = 0;
    for (let i = 0; i < 남.length; i += 10) {
      const 묶 = 남.slice(i, i + 10);
      const r = JSON.parse(String(await 재기(c, `(async()=>{const o=[]; for(const n of ${JSON.stringify(묶)}){ const r=await fetch('/news/articleLogList.ajax.php',{method:'POST',credentials:'include',headers:{'content-type':'application/x-www-form-urlencoded','x-requested-with':'XMLHttpRequest'},body:'idxno='+n}); if(!r.ok) return JSON.stringify({탈:r.status,o}); const d=new DOMParser().parseFromString(await r.text(),'text/html'); o.push({n,줄:[...d.querySelectorAll('li')].filter(l=>l.querySelector('header')).map(l=>[l.querySelector('header strong').textContent.trim(),(l.querySelector('.logs-content-title strong')||{textContent:''}).textContent.trim(),(l.textContent.match(/20\\d\\d-\\d\\d-\\d\\d \\d\\d:\\d\\d:\\d\\d/)||[''])[0]])}); await new Promise(x=>setTimeout(x,900)); } return JSON.stringify({o})})()`, 90000)));
      for (const x of r.o) fs.appendFileSync(파일, JSON.stringify(x) + '\n');
      if (r.탈) { 연속 += 1; console.log(new Date().toLocaleTimeString('sv'), '서버 응답', r.탈, i, '· 3분 쉰다', 연속); if (연속 >= 4 || r.탈 === 403) { process.exitCode = 1; return; } await 쉰다(180000); i -= 10; const 새 = new Set(fs.readFileSync(파일, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).n)); while (남[i + 10] && 새.has(남[i + 10])) i += 1; continue; }
      연속 = 0;
      if (i % 500 === 0) console.log(new Date().toLocaleTimeString('sv'), i, '/', 남.length);
    }
    console.log('끝');
  }
});
