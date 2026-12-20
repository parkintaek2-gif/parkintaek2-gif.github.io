// 언론사 자체 사이트의 전체기사 목록에서 한 달치 기사·바이라인을 받는 수집기들의 공통 부분.
// 출력: <폴더>/site_<tag>_<YYYYMM>.tsv — 기사고유번호 \t 날짜시각 \t 제목 \t 기자이름(쉼표) \t 메일 \t 바이라인 원문 \t 섹션
// 규칙: 요청 사이 0.35초 이상 쉰다 · 한 사이트에 한 줄로만 요청한다 · 403·429 가 나오면 그 사이트는 멈춘다.
import fs from 'fs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class 차단됨 extends Error {}

export function 인자(tag) {
  const [ym, dirArg] = process.argv.slice(2);
  if (!/^\d{6}$/.test(ym || '')) { console.error(`사용: node scripts/site-allnews-${tag}.mjs <YYYYMM> [폴더]`); process.exit(2); }
  const dir = dirArg || `C:/Users/User/naver-cp30/${ym}`;
  fs.mkdirSync(dir, { recursive: true });
  const y = Number(ym.slice(0, 4)), m = Number(ym.slice(4));
  const 끝날 = new Date(y, m, 0).getDate();
  const 날짜들 = Array.from({ length: 끝날 }, (_, i) => `${y}-${String(m).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`);
  return { ym, dir, y, m, 끝날, 날짜들, out: `${dir}/site_${tag}_${ym}.tsv`, log: `${dir}/sitelog_${tag}.txt` };
}

let 마지막 = 0;
export async function get(url, { referer, method = 'GET', body, 간격 = 350 } = {}) {
  for (let i = 0; i < 4; i++) {
    const 기다림 = 마지막 + 간격 - Date.now();
    if (기다림 > 0) await sleep(기다림);
    마지막 = Date.now();
    try {
      const headers = { 'User-Agent': UA, 'Accept-Language': 'ko-KR,ko;q=0.9' };
      if (referer) headers.Referer = referer;
      if (body) headers['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8';
      const r = await fetch(url, { method, headers, body, signal: AbortSignal.timeout(30000) });
      if (r.status === 403 || r.status === 429) throw new 차단됨(`${r.status} ${url}`);
      if (r.ok) {
        const buf = Buffer.from(await r.arrayBuffer());
        try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return new TextDecoder('euc-kr').decode(buf); }
      }
    } catch (e) { if (e instanceof 차단됨) throw e; }
    await sleep(2000 * (i + 1));
  }
  return null;
}

const 엔티티 = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
export const 풀다 = (s) => String(s ?? '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => 엔티티[n.toLowerCase()] ?? m)
  .replace(/\s+/g, ' ').trim();

const 직함 = /\s*(수습|인턴|선임|전문|객원|편집|논설)?\s*(기자|특파원|위원|앵커|PD|에디터|통신원|대기자|주필|국장|부장|차장|팀장)\s*$/;
// 바이라인 원문에서 사람 이름만 고른다. 「김무연 기자」→ 김무연, 「김무연·이근홍 기자」→ 김무연,이근홍
export function 이름들(byline) {
  const set = new Set();
  for (let part of String(byline || '').split(/[,·ㆍ/|]|\s+및\s+/)) {
    part = part.replace(/\([^)]*\)/g, ' ').replace(/[A-Za-z0-9._-]+@[A-Za-z0-9.-]+/g, ' ').trim();
    let 앞 = '';
    while (앞 !== part) { 앞 = part; part = part.replace(직함, '').trim(); }
    const 낱말 = part.split(/\s+/).filter(Boolean);
    const 이름 = 낱말[낱말.length - 1] || '';
    if (/^[가-힣]{2,4}$/.test(이름)) set.add(이름);
  }
  return [...set];
}
export const 메일들 = (s) => [...new Set([...String(s || '').matchAll(/[A-Za-z0-9._-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g)].map((m) => m[0]))];

// 이미 받은 번호를 기억해 겹쳐 적지 않는다. 다시 돌리면 이어서 받는다.
export function 적는곳(out) {
  const 본 = new Set(fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\n').map((l) => l.split('\t')[0]).filter(Boolean) : []);
  return {
    본,
    적다({ id, 시각, 제목, 바이라인 = '', 섹션 = '', 이름, 메일 }) {
      if (!id || 본.has(String(id))) return false;
      본.add(String(id));
      const 칸 = [id, 시각, 풀다(제목), (이름 ?? 이름들(바이라인)).join(','), (메일 ?? 메일들(바이라인)).join(','), 풀다(바이라인), 풀다(섹션)];
      fs.appendFileSync(out, 칸.map((x) => String(x ?? '').replace(/[\t\r\n]+/g, ' ')).join('\t') + '\n');
      return true;
    },
  };
}

export async function 돌리다(tag, a, 일) {
  const 기록 = (s) => { console.log(s); fs.appendFileSync(a.log, s + '\n'); };
  try {
    const n = await 일(기록);
    기록(`끝 ${tag} ${n}`);
  } catch (e) {
    if (e instanceof 차단됨) { 기록(`멈춤 ${tag} 차단 ${e.message}`); process.exitCode = 3; } else { 기록(`멈춤 ${tag} 오류 ${e.message}`); process.exitCode = 1; }
  }
}
