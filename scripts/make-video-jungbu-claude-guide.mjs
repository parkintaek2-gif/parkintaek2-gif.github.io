// 중부매일 기자용 안내 숏폼 — 클로드 프로젝트 지침을 새 지침으로 바꾸는 법. 쓰는 법: node 이파일 <작업폴더> <결과.mp4> [--그림만]
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync as X, spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
const [, , 폴더, 결과] = process.argv; const 그림만 = process.argv.includes('--그림만');
fs.mkdirSync(폴더, { recursive: true });
const FPS = 30;
// [음성, 자막, 종류]
const 장면 = [
  ['클로드 지침 바꾸기, 1분이면 끝납니다.', '클로드 지침 바꾸기\n<b>1분이면 끝!</b>'],
  ['먼저 카톡으로 받은 새 지침에서, 전체보기를 클릭합니다.', '카톡으로 받은\n<b>새 지침 열기</b>'],
  ['컨트롤 에이로 모두 선택하고, 컨트롤 씨로 복사합니다.', '<b>Ctrl+A</b> 모두 선택\n<b>Ctrl+C</b> 복사'],
  ['클로드를 열고, 왼쪽에서 프로젝트를 클릭합니다.', '클로드에서\n<b>프로젝트</b> 클릭'],
  ['중부매일로 시작하는 프로젝트를 클릭합니다.', '<b>중부매일 ~ 데스킹</b>\n프로젝트 클릭'],
  ['지침 오른쪽에 있는 편집을 클릭합니다.', '지침 오른쪽\n<b>편집</b> 클릭'],
  ['글 안쪽을 한 번 클릭하고, 컨트롤 에이를 누르면, 예전 지침이 모두 선택됩니다.', '글 안쪽 클릭 후\n<b>Ctrl+A</b> 모두 선택'],
  ['그대로 컨트롤 브이를 누르면, 새 지침으로 바뀝니다.', '<b>Ctrl+V</b> 붙여넣기\n새 지침으로 교체'],
  ['마지막으로 지침 저장을 꼭 클릭하세요. 저장해야 바뀝니다.', '<b>지침 저장</b>\n꼭 클릭!'],
  ['복사, 프로젝트, 중부매일, 편집, 붙여넣기, 저장. 이 순서만 기억하세요.', '이것만 기억하세요\n<b>복사부터 저장까지</b>'],
];
const 길이 = (f) => Number(X('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
let 시작 = 0; const 때 = [];
장면.forEach(([말], i) => {
  const t = path.join(폴더, `말${i}.txt`), m = path.join(폴더, `말${i}.mp3`);
  if (!fs.existsSync(m) || fs.readFileSync(t, 'utf8') !== 말) {
    fs.writeFileSync(t, 말); X('python', ['-m', 'edge_tts', '--voice', 'ko-KR-InJoonNeural', '--rate', '+12%', '-f', t, '--write-media', m + '.원본.mp3']);
    X('ffmpeg', ['-y', '-loglevel', 'error', '-i', m + '.원본.mp3', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', m]);
  }
  const d = 길이(m); 때.push({ s: 시작, d, 끝: 시작 + d + 0.5 }); 시작 += d + 0.5;
});
const 전체 = 시작 + 0.6; console.log('길이', 전체.toFixed(1), '초');
// 누름 시점: 장면 길이에 대한 비율 [장면, 비율, 클릭|키]
const 누름 = [[1, .86, 'c'], [2, .3, 'k'], [2, .78, 'k'], [3, .86, 'c'], [4, .86, 'c'], [5, .82, 'c'], [6, .22, 'c'], [6, .5, 'k'], [7, .4, 'k'], [8, .5, 'c']];
const html = fs.readFileSync(new URL('./make-video-jungbu-claude-guide.html', import.meta.url), 'utf8')
  .replace('/*자료*/', `const 때=${JSON.stringify(때)},자막=${JSON.stringify(장면.map((x) => x[1]))},전체=${전체},누름=${JSON.stringify(누름)};`);
const h = path.resolve(폴더, '화면.html'); fs.writeFileSync(h, html);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars'] });
try {
  const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
  p.on('pageerror', (e) => console.log('화면 오류', e.message));
  await p.goto('file:///' + h.replace(/\\/g, '/')); await p.evaluate(() => document.fonts.ready);
  if (그림만) {
    let k = 0; for (const [i, r] of [[0, .6], [1, .5], [1, .95], [2, .5], [3, .8], [4, .9], [5, .85], [6, .75], [7, .6], [8, .5], [8, .8], [9, .8]]) {
      await p.evaluate((t) => 그린다(t), 때[i].s + 때[i].d * r); await p.screenshot({ path: path.join(폴더, `본보기${String(k++).padStart(2, '0')}.png`) });
    }
  } else {
    const 입 = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-'];
    때.forEach((_, i) => 입.push('-i', path.join(폴더, `말${i}.mp3`)));
    입.push('-f', 'lavfi', '-i', 'sine=f=1500:d=0.035', '-f', 'lavfi', '-i', 'anoisesrc=d=0.05:c=brown:a=0.9');
    const n = 때.length; const 줄 = 때.map((x, i) => `[${i + 1}]aresample=48000,adelay=${Math.round(x.s * 1000 + 150)}:all=1[v${i}]`); const 이름 = 때.map((_, i) => `[v${i}]`);
    for (const [종, 번] of [['c', n + 1], ['k', n + 2]]) {
      const L = 누름.filter((x) => x[2] === 종); 줄.push(`[${번}]aresample=48000,volume=${종 === 'c' ? 0.5 : 1.6},afade=t=out:st=0.01:d=0.03,asplit=${L.length}${L.map((_, j) => `[${종}${j}]`).join('')}`);
      L.forEach(([i, r], j) => { 줄.push(`[${종}${j}]adelay=${Math.round((때[i].s + 때[i].d * r) * 1000)}:all=1[${종}o${j}]`); 이름.push(`[${종}o${j}]`); });
    }
    줄.push(`${이름.join('')}amix=inputs=${이름.length}:normalize=0,loudnorm=I=-15:TP=-1.5,apad[a]`);
    입.push('-filter_complex', 줄.join(';'), '-map', '0:v', '-map', '[a]', '-t', String(전체), '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', 결과);
    const f = spawn('ffmpeg', 입, { stdio: ['pipe', 'inherit', 'inherit'] }); const 끝 = new Promise((ok) => f.on('close', ok));
    for (let k = 0; k < 전체 * FPS; k++) {
      await p.evaluate((t) => 그린다(t), k / FPS); const 장 = await p.screenshot({ type: 'jpeg', quality: 93 });
      if (!f.stdin.write(장)) await new Promise((ok) => f.stdin.once('drain', ok));
    }
    f.stdin.end(); console.log('종료 코드', await 끝, 결과);
  }
} finally { await b.close(); }
