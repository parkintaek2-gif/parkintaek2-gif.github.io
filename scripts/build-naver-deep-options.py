# 심층보도 제출 양식 2안을 만든다(최종 폴더의 파일은 바꾸지 않는다). 실행: python -I -X utf8 scripts/build-naver-deep-options.py
# 1안: 대현지하상가(1517177)를 빼고 달천 29(1516973)를 넣음 / 2안: 현재 24편 그대로. 새 행은 최종 전체기사 파일에서 그대로 가져온다.
import re,collections,shutil,os,zipfile
exec(open('scripts/build-naver-submit.py',encoding='utf8').read().split("if __name__=='__main__'")[0])
W=R+'보고/네이버-심층보도-제출양식-2안-20261229/'; os.makedirs(W,exist_ok=True); F='기획심층탐사보도기사_중부매일.xlsx'; T0=TP+'기획심층탐사보도기사-제출양식.xlsx'
A={}
for m in(4,8,11):
    for r in rd(OUT+f'전체기사_2026년{m}월_중부매일.xlsx')[1:]: A[re.search(r'idxno=(\d+)',r['E'])[1]]=r
num=lambda r:re.search(r'idxno=(\d+)',r['D'])[1]
cur=[{k:v for k,v in r.items() if v} for r in rd(OUT+F)[1:]]; a=A['1516973']
new={'B':a['B'],'C':a['D'],'D':a['E'],'E':a['F'],'F':a['K'],'G':a['L']}
one=[dict(r) for r in cur if num(r)!='1517177']+[new]; one.sort(key=lambda r:r['C'])
for k,r in enumerate(one,1): r['A']=k
write(T0,W+'1안_'+F,one); shutil.copyfile(OUT+F,W+'2안_'+F)
OK={'정치','경제','사회','생활/문화','야구(국내)','축구(국내)','해외축구','농구','배구','골프','e스포츠','스포츠일반'}; L={(r['C'],r['D']) for r in rd(OUT+'상시기자리스트_중부매일.xlsx')[1:]}
for nm in('1안_','2안_'):
    H,*D=rd(W+nm+F); D=[{k:v for k,v in r.items() if v} for r in D]; x=zipfile.ZipFile(W+nm+F).read('xl/worksheets/sheet1.xml').decode(); bad=collections.Counter()
    bad['제목행']+=H!=rd(T0)[0]; bad['편수']+=len(D)!=24; bad['중복']+=len({r['D'] for r in D})!=len(D); bad['함수']+='<f>' in x; bad['링크']+='<hyperlink' in x; bad['시간순']+=[r['C'] for r in D]!=sorted(r['C'] for r in D)
    for k,r in enumerate(D,1):
        q=A[num(r)]; bad['번호']+=int(r['A'])!=k; bad['카테고리']+=r['E'] not in OK; bad['월']+=not re.fullmatch(r'2026-(04|08|11)-\d\d \d\d:\d\d:\d\d',r['C']); bad['공백']+=any(str(v)!=str(v).strip() for v in r.values())
        bad['전체기사와 불일치']+=not(q['B']==r['B'] and q['D']==r['C'] and q['E']==r['D'] and q['F']==r['E'] and all(q.get(s)==r.get(t) for s,t in zip('KLMN','FGHI')))
        bad['상시 명단에 없음']+=any((r[s],r.get(t)) not in L for s,t in(('F','G'),('H','I')) if r.get(s) and q['G']=='Y')
    c=collections.Counter(r['E'] if r['E'] in('정치','경제','사회','생활/문화') else '스포츠' for r in D)
    print(nm,len(D),'건','위반',{k:v for k,v in bad.items() if v} or '없음',dict(c),dict(collections.Counter(r['C'][5:7] for r in D)),'시트',re.findall(r'<sheet [^>]*name="([^"]*)"',zipfile.ZipFile(W+nm+F).read('xl/workbook.xml').decode()))
print([v for v in new.values()])
print(' / '.join(re.sub(r'\s+',' ',str(v)) for v in [*zipfile.ZipFile(T0).namelist()] if 'sheet' in v))
s=' '.join(''.join(re.findall(r'<t[^>]*>([^<]*)</t>',q)) for q in re.findall(r'<si>[\s\S]*?</si>',zipfile.ZipFile(T0).read('xl/sharedStrings.xml').decode())); print(s[:2500])
