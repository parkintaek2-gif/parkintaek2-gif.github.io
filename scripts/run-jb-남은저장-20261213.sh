#!/bin/bash
cd /c/Users/User/Documents/GitHub/dataeconomics
export CDP_ROOT='http://[::1]:9222' CLAUDE_SEAT=5
D=docs/자국/중부매일-전면데스킹-20261208
mkdir -p $D/원문-앞판 && mv $D/원문/1510793.json $D/원문-앞판/1510793-1213.json 2>/dev/null
JB_DESK_TARGET=$D/대상-한건-1213.json node scripts/중부매일-전면데스킹-원문-받는다.mjs > $D/저장-남은것-1213.log 2>&1
JB_FOLDER=보도자료85 JB_SAVE_LOG=저장기록-보도자료85.json node scripts/중부매일-전면데스킹-저장한다.mjs 1510785 1510793 1511051 >> $D/저장-남은것-1213.log 2>&1
JB_FOLDER=자체80 JB_SAVE_LOG=저장기록-자체80.json node scripts/중부매일-전면데스킹-저장한다.mjs 1497352 >> $D/저장-남은것-1213.log 2>&1
echo 실행끝 >> $D/저장-남은것-1213.log
