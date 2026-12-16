// 중부매일 CMS에서 «고친 횟수»를 센다 — 한 기사를 세 번 고치면 3건. 사장님 2026-12-16 「한 건 아닌 여러간으로 세」
import fs from 'node:fs';
const d='docs/자국/', b=d+'중부매일-전면데스킹-20261208/';
const J=(f)=>{const j=JSON.parse(fs.readFileSync(f,'utf8'));return Array.isArray(j)?j:Object.entries(j).map(([k,v])=>({번호:k,...(v&&typeof v==='object'?v:{})}));};
const 됨=(f)=>J(f).filter(x=>x&&typeof x==='object'&&/^\d{7}$/.test(String(x.번호))&&(x.된것===true||x.ok===true)&&!x.건너뜀&&!x.dry&&!/^시험|^이미/.test(String(x.말||x.msg||''))).map(x=>[String(x.번호),f]);
const 줄=(f,re)=>fs.readFileSync(f,'utf8').split('\n').filter(l=>!l.startsWith('#')&&re.test(l)&&/\b(14[89]\d{4}|15[012]\d{4})\b/.test(l)).map(l=>[l.match(/\b(14[89]\d{4}|15[012]\d{4})\b/)[1],f]);
const 묶={
 '본문 다시 쓰기':['보도자료85','보도자료85-기호','보도자료85-정정','자체80','자체80-정정'].flatMap(x=>됨(b+'저장기록-'+x+'.json')).concat(됨(b+'저장기록.json')),
 '분류·기자명':fs.readdirSync(d).filter(f=>!/2월시험/.test(f)&&/분류변경-기록.*json$|스포츠분류-기록|보도자료분류-기록|선거기사-복귀-기록|참조분류로-옮긴기록|맞바꾼기록|일정[123]-.*일지|스포츠로-참조섹션-기록|기자와분류-일지|학술문화재-일지/.test(f)).flatMap(f=>됨(d+f)).concat(['election','press','psd0328'].flatMap(x=>됨('docs/jb-'+x+'-fix-log-20261127.json')),줄('docs/jb-sports-reclass-1209.log',/^✅/),됨(d+'jb-budongsan-done-20261215.json')),
 '참조섹션':됨(d+'중부매일-참조섹션-지운다-일지.json').concat(줄('docs/jb-ref-clean-20261213.log',/^OK/),줄('docs/jb-ref-clean-press-20261213.log',/^OK/)),
 '제목 기호':줄('docs/jb-제목-hellip-고친다.log',/🟢/),
 '운세':['예약기사-승인취소-일지','운세-예약으로옮긴다-일지-1차','운세-예약으로옮긴다-일지'].flatMap(x=>됨(d+'중부매일-'+x+'.json')).concat(줄(d+'중부매일-도움말링크-뺀다-기록.tsv',/\t뺐다/),줄(d+'중부매일-사진링크-뺀다-기록.tsv',/\t뺐다/),줄(d+'중부매일-운세-AI표기-기록.tsv',/\t넣었다/),줄('docs/중부매일-운세-S1N33-옮긴기록.tsv',/\t됐다/),줄('docs/중부매일-대표그림-바꾼기록.tsv',/\t됐다/),줄('docs/중부매일-도움말링크-기록.tsv',/\t맞췄다/),줄('docs/중부매일-본문사진-맞춘기록.tsv',/\t맞췄다/),줄('docs/중부매일-분류-바꾼기록.tsv',/\t됐다/),줄('docs/중부매일-분류와도움말-기록.tsv',/\t(됐다|바꿨다|고쳤다)/),줄('docs/중부매일-사진설명-지면기록.tsv',/\t(됐다|넣었다|들어갔다)/)),
};
let 회=0; const 사=new Set(), 별={};
for(const [k,a] of Object.entries(묶)){ 회+=a.length; const u=new Set(a.map(x=>x[0])); for(const [n] of a){사.add(n);별[n]=(별[n]||0)+1;} console.log(k,'횟수',a.length,'기사',u.size); if(process.argv.includes('--자세히')){const c={};for(const [,f] of a)c[f.split('/').pop()]=(c[f.split('/').pop()]||0)+1;console.log('  ',JSON.stringify(c));} }
const h={};for(const n in 별)h[별[n]]=(h[별[n]]||0)+1; console.log('합 횟수',회,'서로 다른 기사',사.size,'몇 번 고쳤나',h);
