#!/usr/bin/env node
/** 중부매일-운세상자-도움말링크-뺀다.mjs — 기사 화면 운세 상자 아래 「도움말: KLifeMap.AI」 html 상자(PC 386 · 모바일 388)의 링크를 뺀다. 글자는 남긴다.
 *  사장님 2026-12-23 「둘 다 수정해」(네이버 정성평가 광고윤리 지적 대비). 고치기 전 원문은 docs/자국 에 남긴다.
 *  node scripts/중부매일-운세상자-도움말링크-뺀다.mjs [--바꾼다] */
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms)); const 바꾼다 = process.argv.includes('--바꾼다');
const 창 = 'const f=[...document.querySelectorAll("iframe")].find((x)=>/adminHtmlWriteForm/.test(x.src)); const d=f&&f.contentDocument;';
for (const b of [{ 화면: 'PCVIEW', 번호: '386' }, { 화면: 'MOBILEVIEW', 번호: '388' }]) {
  await 새탭에서('https://cms.jbnews.com/edit/adminSection.html?type=' + b.화면, async (c) => {
    c.듣기('Page.javascriptDialogOpening', (e) => { console.log('   창:', (e && (e.message || (e.params || {}).message)) || ''); c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await c.보내기('Page.enable', {}).catch(() => {});
    await 자리잡기(c, { 최대: 45000 }); await 쉰다(9000);
    console.log(b.화면, String(await 재기(c, `(()=>{const x=document.querySelector('button[data-idxno="${b.번호}"][data-mode="modify"][data-tp="html"]')||document.querySelector('button[data-idxno="${b.번호}"][data-mode="modify"]'); if(!x) return '단추 없음'; x.click(); return '눌렀다 '+x.dataset.tp;})()`, 20000)));
    await 쉰다(6000);
    const 글 = JSON.parse(String(await 재기(c, `(()=>{${창} if(!d) return JSON.stringify({탈:'창 없음 '+[...document.querySelectorAll("iframe")].map(x=>x.src).join(' ')}); const cm=d.querySelector('.CodeMirror'); return JSON.stringify({src:f.src,cm:cm&&cm.CodeMirror?cm.CodeMirror.getValue():null,칸:[...d.querySelectorAll('textarea,input:not([type=hidden])')].map(e=>[e.tagName,e.type,e.name,e.id,(e.type==='radio'||e.type==='checkbox')?e.checked:String(e.value).slice(0,3000)]),단추:[...d.querySelectorAll('button,input[type=submit]')].map(e=>(e.innerText||e.value||'').trim())})})()`, 20000)));
    console.log(JSON.stringify(글, null, 1).slice(0, 5000));
    if (!바꾼다 || 글.탈) return;
    const 원 = 글.cm ?? (글.칸.find((x) => x[0] === 'TEXTAREA' && /klifemap/.test(x[4])) || [])[4]; if (!원) { console.log('🔴 원문을 찾지 못함'); return; }
    fs.writeFileSync('docs/자국/중부매일-운세상자-도움말-원문-' + b.번호 + '-20261223.html', 원);
    const 새 = 원.replace(/<a class="klm-help"[^>]*>([\s\S]*?)<\/a>/, (m, 속) => '<span class="klm-help">' + 속.replace(/\s*<span class="klm-arrow">[^<]*<\/span>/, '') + '</span>');
    if (새 === 원 || /klifemap\.ai\/unse/.test(새)) { console.log('🔴 바뀌지 않음'); return; }
    console.log('   저장', String(await 재기(c, `(()=>{${창} const v=${JSON.stringify(새)}; const cm=d.querySelector('.CodeMirror'); if(cm&&cm.CodeMirror){cm.CodeMirror.setValue(v);cm.CodeMirror.save();} for(const t of d.querySelectorAll('textarea')) if(/klm-help/.test(t.value)) t.value=v; const ok=[...d.querySelectorAll('button,input[type=submit]')].find(x=>/^(확인|저장|수정)$/.test((x.innerText||x.value||'').trim())); if(!ok) return '단추 없음'; ok.click(); return '눌렀다 '+(ok.innerText||ok.value);})()`, 20000)));
    await 쉰다(7000);
  });
}
