@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-after.mjs fnnews,chosunbiz,ytn,munhwa,seoul,nocut,dailian,inews24,dt,etnews,kbs,mbn,jtbc,yonhapnewstv,channela,wowtv,sbsbiz,tvchosun,tf,zdnet,ddaily,ohmynews,pressian,joseilbo,mediatoday,sidae,bloter,koreaherald,koreajoongangdaily,kormedi,healthchosun,nongmin,womennews,dongascience,mkeconomy,hankyungbiz,economist,sisajournal,sisain,weeklychosun,weeklydonga,weeklykh,shindonga,joongangsunday,h21,thescoop,ladykh,san,journalist,newstapa,ildaro > logs\naver-after.out 2>&1
