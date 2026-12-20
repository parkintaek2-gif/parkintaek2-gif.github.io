@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
set "CP30_SET=extra54"
set "CP30_ONLY=fnnews,ytn,seoul,nocut,dailian,inews24,dt,etnews,kbs,jtbc,yonhapnewstv,channela,wowtv,sbsbiz,tvchosun,tf,ddaily,ohmynews,pressian,joseilbo,mediatoday,sidae,koreaherald,koreajoongangdaily,kormedi,healthchosun,nongmin,womennews,dongascience,mkeconomy,hankyungbiz,economist,sisajournal,sisain,weeklychosun,weeklydonga,weeklykh,shindonga,joongangsunday,h21,thescoop,ladykh,san,journalist,newstapa,ildaro"
node scripts\naver-cp30-run.mjs 202609 6 > logs\naver-slow-i.log 2>&1
