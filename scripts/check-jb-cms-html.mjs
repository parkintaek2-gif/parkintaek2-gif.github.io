#!/usr/bin/env node
// 중부매일 CMS 「html소스추가」에 넣기 전에 파일의 보안을 검사한다. 사장님 2026-12-30 「작업할 때 보안 문제 없게 잘 해야 함」
// 사용  node scripts/check-jb-cms-html.mjs <파일...>   하나라도 걸리면 CMS에 넣지 않는다(종료 코드 1)
import fs from 'node:fs';
import { 재기 } from './순한글-금지어.mjs';
export function 검사(h) {
  const 탈 = [], 있다 = (식, 말) => { const m = h.match(식); if (m) 탈.push(말 + ' 「' + m[0].slice(0, 60).replace(/\s+/g, ' ') + '」'); };
  for (const m of h.matchAll(/(?:src|href|action|srcset|poster)\s*=\s*["']?\s*((?:https?:)?\/\/[^"'\s>]+)/gi)) { const 곳 = new URL(m[1].startsWith('//') ? 'https:' + m[1] : m[1]).hostname; if (!/(^|\.)jbnews\.com$/.test(곳)) 탈.push('외부 주소 ' + 곳); }
  있다(/url\(\s*["']?(?:https?:)?\/\//i, 'CSS 외부 주소'); 있다(/@import/i, 'CSS @import'); 있다(/http:\/\/(?!www\.w3\.org)/i, '암호화되지 않은 http 주소');
  있다(/<(iframe|object|embed|form|base|meta)\b/i, '넣지 않는 태그'); 있다(/<input[^>]*type=["']?(password|file|hidden)/i, '입력 칸'); 있다(/<[^>]*\son[a-z]+\s*=/i, '태그 안의 실행 코드'); 있다(/javascript:/i, 'javascript: 주소');
  있다(/<script[^>]*\bsrc\s*=/i, '외부 스크립트 파일'); 있다(/\beval\s*\(|new Function\s*\(|document\.write|insertAdjacentHTML|outerHTML\s*=/, '위험한 실행 코드');
  for (const m of h.matchAll(/innerHTML\s*=\s*([^;]+);/g)) if (!/^'[^']*'$/.test(m[1].trim())) 탈.push('값을 섞은 innerHTML 「' + m[1].slice(0, 40) + '」');
  있다(/document\.cookie|localStorage|sessionStorage|XMLHttpRequest|\bfetch\s*\(|sendBeacon|WebSocket|postMessage/, '방문자 정보·외부 통신 코드');
  있다(/(api[_-]?key|secret|token|password|passwd)\s*[:=]/i, '비밀 값으로 보이는 글자'); 있다(/[a-z0-9._%+-]+@(?!jbnews\.com)[a-z0-9.-]+\.[a-z]{2,}/i, '이메일 주소');
  if ((h.match(/<script\b/gi) || []).length !== (h.match(/<\/script>/gi) || []).length || (h.match(/<div\b/gi) || []).length !== (h.match(/<\/div>/gi) || []).length) 탈.push('닫히지 않은 태그');
  /* 2026-12-30 사장님 「전형적으로 어색한 문장 삭제」「순한글 금지」: 화면 글자에 이 표현이 있으면 넣지 않는다. 기사 제목(articleView 링크)과 인용문은 원문이므로 보지 않는다. */
  const 글 = h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<a [^>]*articleView[\s\S]*?<\/a>/g, '').replace(/“[^”]*”/g, '').replace(/<[^>]+>/g, ' ');
  for (const w of ['꼭 좋은 것은', '좋은 것은 아닙니다', '파고든', '살림', '챙길', '지나온', '뜻하지 않습니다', '뜻입니다', '적었습니다', '골랐습니다', '실었습니다', '더했습니다', '묶음', '덜 줄어든', '얼마나 다른']) if (글.includes(w)) 탈.push('순한글·어색한 문장 「' + w + '」');
  const 잰 = 재기(글.replace(/관문(역|도시)/g, '')); for (const x of (Array.isArray(잰) ? 잰 : 잰.걸린것 || 잰.찾음 || 잰.걸림 || [])) 탈.push('순한글 「' + (x.말 || x) + '」');
  return [...new Set(탈)];
}
if (process.argv.includes('--자체검사')) {
  const 나쁨 = ['<script src="https://a.com/x.js"></script>', '<a onclick="x()">', '<iframe></iframe>', '<script>e.innerHTML = a + b;</script>', '<script>fetch("/x")</script>', '<img src="//cdn.b.net/a.png">', '<div>'];
  const ok = 나쁨.every((x) => 검사(x).length) && !검사('<div><a href="/news/1">가</a><script>p.innerHTML = \'<b></b>\';</script></div>').length; console.log(ok ? 'all passed' : 'FAILED'); process.exit(ok ? 0 : 1);
}
let 걸림 = 0; for (const f of process.argv.slice(2)) { const h = fs.readFileSync(f, 'utf8'), r = 검사(h); if (r.length) 걸림 = 1; console.log((r.length ? '걸림 ' : '통과 ') + f.split('/').pop() + ' ' + (Buffer.byteLength(h) / 1024).toFixed(1) + 'KB' + (r.length ? ' · ' + r.join(' · ') : '')); }
process.exit(걸림);
