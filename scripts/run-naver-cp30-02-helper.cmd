@echo off
chcp 65001 >nul
set "CP30_ONLY=busan,imaeil,daejonilbo,kookje,kyeonggi,kwnews,kado,ikbc,jibs,cjb,jmbc,dgmbc,sbs,mbc,bizwatch,edaily,mt"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-run.mjs 202602 3 > logs\naver-cp30-202602-helper.log 2>&1
