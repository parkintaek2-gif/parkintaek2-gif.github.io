@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-shards.mjs 202602 1 edaily:018 asiae:277 mt:008 heraldbiz:016 sbs:055 > logs\naver-slow-f.log 2>&1
set "CP30_SET=extra54"
set "CP30_ONLY=fnnews,chosunbiz,ytn,munhwa,seoul,nocut,dailian,inews24,dt,etnews,kbs,mbn,jtbc,yonhapnewstv,channela,wowtv,sbsbiz,tvchosun,tf,zdnet,ddaily,ohmynews,pressian,joseilbo,mediatoday,sidae,bloter,koreaherald,koreajoongangdaily,kormedi,healthchosun,nongmin,womennews,dongascience,mkeconomy,hankyungbiz,economist,sisajournal,sisain,weeklychosun,weeklydonga,weeklykh,shindonga,joongangsunday,h21,thescoop,ladykh,san,journalist,newstapa,ildaro"
node scripts\naver-cp30-run.mjs 202609 4 >> logs\naver-slow-f.log 2>&1
node scripts\naver-cp30-run.mjs 202605 4 >> logs\naver-slow-f.log 2>&1
