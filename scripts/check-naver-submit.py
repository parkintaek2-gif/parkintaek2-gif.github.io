# 네이버 제출용 최종 엑셀 5개를 작성 가이드 조항대로 전수 검사한다. 실행: python -I -X utf8 scripts/check-naver-submit.py
import re,collections,zipfile
exec(open('scripts/build-naver-submit.py',encoding='utf8').read().split("if __name__=='__main__'")[0])
OK={'정치','경제','사회','생활/문화','야구(국내)','축구(국내)','해외축구','농구','배구','골프','e스포츠','스포츠일반','기타'}; SP=OK-{'정치','경제','사회','생활/문화','기타'}; A={}; L={(r['C'],r['D']) for r in rd(OUT+'상시기자리스트_중부매일.xlsx')[1:]}; U=set()
for m in(4,8,11):
    p=OUT+f'전체기사_2026년{m}월_중부매일.xlsx'; H,*R=rd(p); b=collections.Counter(); z=zipfile.ZipFile(p); x=z.read('xl/worksheets/sheet1.xml').decode()
    b['제목행']+=H!=rd(TP+'전체기사-제출양식.xlsx')[0]; b['함수']+='<f>' in x; b['서식']+=len(re.findall(r'<row r="(?!1")[^>]*>.*? s="',x)); b['하이퍼링크']+='<hyperlink' in x
    for k,r in enumerate(R,1):
        A[r['E']]=r; C=r['C']; Q=re.sub(r'“[^”]*”','Q',C); b['번호']+=int(r['A'])!=k; b['따옴표 짝']+=any(not 짝맞나(l) for l in C.split('\n')); b['한 줄 여러 문장']+=any(re.search(r'[가-힣]\. \S',re.sub(r'“[^”]*”','Q',l)) for l in C.split('\n')); b['빈칸']+=any(not r.get(c) for c in 'BCDEFGHIJKL'); b['공백']+=any(v!=v.strip() for v in r.values()); b['줄 공백']+=any(l!=l.strip() for l in C.split('\n')); b['시각']+=not re.fullmatch(rf'2026-{m:02d}-\d\d \d\d:\d\d:\d\d',r['D']); b['분류']+=r['F'] not in OK; b['YN']+=any(r[c] not in('Y','N') for c in 'GHIJ'); b['영상Y']+=r['I']=='Y'; b['통합Y']+=r['H']=='Y'
        b['바이라인 잔존']+=bool(re.search(r'[［\[]\s*중[^］\]]{0,25}기자|^/ ?편집자|조혁연 대기자\(',C,re.M)); b['단락제목 잔존']+=bool(re.search(r'^[#＃]|^▷(?:공연|전시)$|^<끝>$',C,re.M)); b['주소']+=not re.fullmatch(r'https://www\.jbnews\.com/news/articleView\.html\?idxno=\d+',r['E']); b['따옴표 시작']+=bool(re.search(r'^”(?!상민)',C,re.M))
        P=[(r[a],r.get(e)) for a,e in(('K','L'),('M','N'),('O','P')) if r.get(a)]
        if r['G']=='Y': U|=set(P); b['명단에 없음']+=any(q not in L for q in P); b['이메일 중복']+=len({e for _,e in P})<len(P)
        b['중부매일인데 Y']+=r['K']=='중부매일' and r['G']=='Y'
    c=collections.Counter(r['F'] for r in R); T=sum(v for k,v in c.items() if k!='기타'); f={k:c[k] for k in('정치','경제','사회','생활/문화')}; f['스포츠']=sum(c[k] for k in SP)
    print(m,'월',len(R),'건 위반',{k:v for k,v in b.items() if v} or '없음','| 평가대상',T,{k:f'{v/T*100:.1f}%' for k,v in f.items()},'사진Y',sum(r['J']=='Y' for r in R),'N',sum(r['G']=='N' for r in R))
D=rd(OUT+'기획심층탐사보도기사_중부매일.xlsx')[1:]; print('명단=실제',U==L,len(L),'심층',len(D),'일치',sum(1 for r in D if (a:=A[r['D']])['B']==r['B'] and a['D']==r['C'] and a['F']==r['E'] and all(a.get(x)==r.get(y) for x,y in zip('KLMN','FGHI'))))
