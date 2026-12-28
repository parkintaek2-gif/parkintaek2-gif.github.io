#!/bin/sh
# app first - replication runs in background, never blocks startup
# ⛔ 변수·함수 이름은 반드시 «영문»으로 쓴다 — POSIX sh 는 한글 이름을 못 읽는다.
#    주석과 화면에 찍는 말만 한국어다.

DB=/data/beomjin.sqlite3
mkdir -p /data 2>/dev/null || true
if ! touch /data/.wtest 2>/dev/null; then
  DB=/tmp/data/beomjin.sqlite3
  mkdir -p /tmp/data
fi
rm -f /data/.wtest 2>/dev/null || true
export SAJU_DB_PATH="$DB"
echo "[boot] DB path: $DB"

cat > /tmp/ls.yml << EOF
dbs:
  - path: $DB
    replicas:
      - type: s3
        bucket: $R2_BUCKET
        path: klifemap-v2
        endpoint: $R2_ENDPOINT
        region: auto
        access-key-id: $R2_ACCESS_KEY_ID
        secret-access-key: $R2_SECRET_ACCESS_KEY
        force-path-style: true
        # 🔴🔴 [2026-09-20] 사장님 「Login expired...왜 그런거지?」 — 여기가 그 자리다.
        #   [무엇이었나] sync-interval 이 «없었다». 그래서 새 로그인이 R2 로 올라가는 것을
        #     사실상 snapshot-interval(10분)에 기대고 있었고, 컨테이너가 다시 뜨면
        #     직전 10분 안의 로그인이 복제본에 없어 사라졌다.
        #   [왜 볼륨으로 못 고치나] Cloudtype 은 «데이터베이스 서비스»에만 디스크를 준다.
        #     dockerfile 앱에는 영구 디스크를 붙이는 길이 없다(콘솔·문서 둘 다 확인, 09-20).
        #     그래서 R2 복제가 이 서비스의 유일한 그물이다 — 그물코를 촘촘히 한다.
        #   ⛔ 이 줄을 지우지 말 것. 지우면 그 10분 창이 그대로 돌아온다.
        sync-interval: 1s
        # 2026-12-30: 10m 이었다. 전체 스냅샷 약 125MB 를 하루 144개씩 7일 보관해 R2 가 126GB 까지 늘었다(무료 10GB). 변경분은 1초마다 따로 올라가고 시작할 때 이어서 복원한다.
        snapshot-interval: 1h
        # 🔴🔴 [2026-10-25] 24h 였다. 복원이 하룻밤 실패하면 **원본이 사라진다.**
        #   그날 새벽 스냅샷 하나가 깨져 복원이 실패하고 빈 장부로 떴다. 그때 되돌릴 수 있는
        #   시간이 24시간뿐이었다 — 아침에 알았으면 남은 것이 없었다. ⇒ 이레로 늘린다.
        retention: 168h
EOF

# ══════════════════════════════════════════════════════════════════════
# 🔴🔴🔴 [2026-10-25 새벽] **스냅샷 하나가 깨졌는데 빈 장부로 떴다.**
#
#   그날 부팅 로그 —
#     restoring snapshot generation=03a708dadd06a935 index=9
#     ERROR cannot restore snapshot: unexpected EOF
#     [boot] restore failed → no usable DB → sync: new generation
#   손님·결제·관리자가 통째로 안 보이는 사이트가 그대로 떴다. 로그인도 안 됐다.
#
#   [무엇이 잘못이었나] 복원을 **한 번만** 시도했다. 마지막 스냅샷이 깨지면 그걸로 끝이고,
#     바로 앞의 성한 스냅샷도, 다른 세대도 쳐다보지 않았다.
#     ⛔ 「복원 실패」는 「자료가 없다」가 아니다. R2 에는 그대로 있었다.
#
#   [어떻게 고치나] 후보를 **여럿** 두고 될 때까지 내려간다 —
#     ① 스냅샷 목록을 받아 «큰 것부터» 줄을 세운다(빈 장부는 작고 진짜 장부는 크다)
#     ② 하나씩 복원해 보고 **열어서 줄 수를 센다** — 열려야 복원이다
#     ③ 다 실패하면 그때만 빈 장부로 뜨고, 그 사실을 크게 적는다
#
#   ⛔ 「복원됐다」를 파일이 생긴 것으로 읽지 않는다. 결제·회원 줄이 있어야 복원이다.
#   ⛔ 성한 DB 가 이미 디스크에 있으면 손대지 않는다 — 2026-09-11 사고의 교훈 그대로다.
# ══════════════════════════════════════════════════════════════════════

rm -f /tmp/.restored

# 장부가 열리고 «줄이 있는가» — 파일이 생긴 것과 자료가 있는 것은 다르다
db_is_usable() {
  [ -s "$1" ] || return 1
  node -e '
    const path = process.argv[1];
    try {
      const D = require("better-sqlite3")(path, { readonly: true });
      const n = (t) => { try { return D.prepare("SELECT COUNT(*) c FROM " + t).get().c; } catch (e) { return 0; } };
      const pay = n("payments"), usr = n("users"), cus = n("customers");
      console.log("[boot] 복원 확인 — 결제 " + pay + "줄 · 회원 " + usr + "줄 · 손님 " + cus + "줄");
      process.exit((pay + usr + cus) > 0 ? 0 : 1);
    } catch (e) { console.log("[boot] 복원 확인 실패 — " + e.message); process.exit(1); }
  ' "$1"
}

if [ -s "$DB" ] && db_is_usable "$DB"; then
  echo "[boot] 디스크에 쓸 만한 장부가 이미 있다 — 복원하지 않는다"
else
  rm -f "$DB" "$DB-wal" "$DB-shm"

  litestream snapshots -config /tmp/ls.yml "$DB" > /tmp/snaps.txt 2>&1
  echo "[boot] ── R2 스냅샷 목록 ──"
  cat /tmp/snaps.txt

  # litestream snapshots 는 «replica generation index size created» 로 찍는다.
  # 크기가 큰 것부터 줄을 세운다 — 빈 장부의 스냅샷이 맨 뒤로 간다.
  # 🔴 [2026-10-25] 여기서 한 번 헛돌았다 — 세대를 /^[0-9a-f]{16}$/ 로 찾았는데
  #   컨테이너의 awk 가 «{16}» 같은 구간 표현을 안 읽어 후보가 «0개»로 나왔다.
  #   ⛔ 구간 표현을 쓰지 않는다. 길이는 length() 로, 글자는 문자군으로 본다.
  awk 'NR > 1 {
      gen = ""; idx = ""; sz = 0;
      for (i = 1; i <= NF; i++) {
        if (gen == "" && length($i) == 16 && $i ~ /^[0-9a-f]+$/) { gen = $i; continue }
        if (gen != "" && $i ~ /^[0-9]+$/) {
          if (idx == "") { idx = $i } else if (sz == 0) { sz = $i + 0 }
        }
      }
      if (gen != "" && idx != "") printf "%d\t%s\t%s\n", sz, gen, idx
    }' /tmp/snaps.txt | sort -nr | head -8 > /tmp/cands.txt

  echo "[boot] ── 복원 후보 (큰 것부터) ──"
  cat /tmp/cands.txt

  while IFS="	" read -r sz gen idx; do
    [ -n "$gen" ] || continue
    echo "[boot] 복원을 시도한다 — 세대 $gen · 색인 $idx · 크기 $sz"
    rm -f "$DB" "$DB-wal" "$DB-shm"
    # 🔴 [2026-10-25] `-o "$DB"` «만» 주었더니 여덟 후보가 모두
    #   error="database path or replica URL required" 로 떨어졌다.
    #   litestream restore 는 **장부 경로를 자리 인수로** 받아야 한다 — -o 는 덤이다.
    #   ⛔ 「여덟 번 다 실패」를 「자료가 없다」로 읽지 않는다. 부르는 법이 틀렸던 것이다.
    if [ -n "$idx" ]; then
      litestream restore -config /tmp/ls.yml -generation "$gen" -index "$idx" "$DB" 2>&1
    else
      litestream restore -config /tmp/ls.yml -generation "$gen" "$DB" 2>&1
    fi
    if db_is_usable "$DB"; then
      echo "[boot] ✅ 복원 성공 — 세대 $gen · 색인 $idx"
      touch /tmp/.restored
      break
    fi
    echo "[boot] 🔴 이 후보는 못 쓴다 — 다음 것을 본다"
  done < /tmp/cands.txt

  if [ ! -f /tmp/.restored ]; then
    echo "[boot] 후보가 다 실패했다 — 기본 복원을 마지막으로 해 본다"
    rm -f "$DB" "$DB-wal" "$DB-shm"
    litestream restore -config /tmp/ls.yml -if-replica-exists "$DB" 2>&1
    if db_is_usable "$DB"; then touch /tmp/.restored; fi
  fi

  # 2026-12-28: 위 복원은 스냅샷(10분 간격) 시점까지만 되살린다. 그 뒤의 변경분(1초 간격 저장)까지 이어서 복원해 본다.
  #   새 복원본이 열리고, 결제·회원·손님·글 수와 마지막 수정 시각이 모두 스냅샷 복원본 이상일 때만 교체한다. 아니면 위의 것을 그대로 쓴다.
  if [ -f /tmp/.restored ]; then
    rm -f "$DB.next" "$DB.next-wal" "$DB.next-shm"
    timeout 120 litestream restore -config /tmp/ls.yml -o "$DB.next" "$DB" 2>&1 || echo "[boot] 변경분 복원 명령이 실패했다"
    if [ -s "$DB.next" ] && node -e '
      const O = (p) => { const D = require("better-sqlite3")(p); const q = (t) => { try { return D.prepare(t).get().c || 0; } catch (e) { return 0; } };
        const r = { ok: D.pragma("quick_check", { simple: true }) === "ok", n: ["payments", "users", "customers", "posts"].map((t) => q("SELECT COUNT(*) c FROM " + t)), at: String(q("SELECT MAX(updated_at) c FROM posts")) }; D.close(); return r; };
      try { const a = O(process.argv[1]), b = O(process.argv[2]); const good = b.ok && b.n.every((x, i) => x >= a.n[i]) && b.at >= a.at;
        console.log("[boot] 변경분 비교 — 스냅샷 " + a.n.join("/") + " " + a.at + " · 변경분 포함 " + b.n.join("/") + " " + b.at + " · " + (good ? "교체" : "유지")); process.exit(good ? 0 : 1);
      } catch (e) { console.log("[boot] 변경분 비교 실패 — " + e.message); process.exit(1); }
    ' "$DB" "$DB.next"; then
      rm -f "$DB" "$DB-wal" "$DB-shm" "$DB.next-wal" "$DB.next-shm"
      mv "$DB.next" "$DB"
      echo "[boot] ✅ 변경분까지 복원했다"
    else
      rm -f "$DB.next" "$DB.next-wal" "$DB.next-shm"
      echo "[boot] 스냅샷 복원본을 그대로 쓴다"
    fi
  fi

  if [ -f /tmp/.restored ]; then
    echo "[boot] ✅ 장부를 되살렸다"
  else
    echo "[boot] 🔴🔴🔴 장부를 못 되살렸다 — **빈 장부로 뜬다.**"
    echo "[boot] 🔴 손님 자료가 안 보이는 상태다. 사람이 봐야 한다."
    rm -f "$DB-wal" "$DB-shm"
  fi
fi

# 🔴 [2026-09-20] 복제를 «8초 뒤»에 시작하고 있었다. 그 8초 안에 들어온 손님의 로그인은
#   복제되지 않는다. ⇒ 기다림을 1초로 줄인다.
( sleep 1; echo "[boot] background replication start"; litestream replicate -config /tmp/ls.yml || echo "[boot] replication stopped - app unaffected" ) &

echo "[boot] starting app"
exec node server.js
