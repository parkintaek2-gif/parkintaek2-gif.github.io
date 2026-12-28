# 네이버 제출용 엑셀을 만든다: ND소프트 생성 파일을 읽어 네이버 공식 양식에 옮긴다. 실행: python -I -X utf8 scripts/build-naver-submit.py
# 바꾸는 것: ① 스포츠 기사를 종목명으로 ② 본문의 바이라인 제거(네이버 작성 가이드) ③ 큰따옴표 안에서 끊긴 문장 연결(같은 가이드) ④ 공동 바이라인의 이메일을 각 기자의 이메일로
import zipfile, re, json, collections, html
import xml.etree.ElementTree as ET
R='C:/Users/User/Documents/GitHub/dataeconomics/docs/'; ND=R+'자료/네이버-ND생성파일-20261228/'; TP=R+'자료/네이버-신청양식-20261228/'; OUT=R+'보고/네이버-제출파일-최종-20261228/'
n='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
def rd(p):
    z=zipfile.ZipFile(p); ss=[''.join(t.text or '' for t in s.iter(n+'t')) for s in ET.fromstring(z.read('xl/sharedStrings.xml'))]; o=[]
    for r in ET.fromstring(z.read('xl/worksheets/sheet1.xml')).iter(n+'row'):
        d={}
        for x in r:
            v=x.find(n+'v'); d[re.match('[A-Z]+',x.get('r'))[0]]=(ss[int(v.text)] if x.get('t')=='s' else v.text) if v is not None else ''.join(q.text or '' for q in x.iter(n+'t'))
        o.append(d)
    return o
def write(tpl,out,rows):
    """rows: 열 글자 -> 값. 첫 행(제목)은 양식 그대로 두고 2행부터 채운다. A열만 숫자, 나머지는 문자열. 서식은 일반."""
    zi=zipfile.ZipFile(tpl); sx=zi.read('xl/worksheets/sheet1.xml').decode('utf8'); st=zi.read('xl/sharedStrings.xml').decode('utf8')
    base=len(re.findall(r'<si[ >/]',st)); add=[]; idx={}
    def si(v):
        if v not in idx: idx[v]=base+len(add); add.append('<si><t xml:space="preserve">'+html.escape(re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]','',v),quote=False)+'</t></si>')
        return idx[v]
    head=re.search(r'<row [^>]*?r="1"[\s\S]*?</row>',sx)[0]; B=[]; cols=sorted({c for r in rows for c in r},key=lambda c:(len(c),c))
    for i,r in enumerate(rows,2):
        B.append(f'<row r="{i}">'+''.join((f'<c r="A{i}"><v>{int(r["A"])}</v></c>' if c=='A' else f'<c r="{c}{i}" t="s"><v>{si(r[c])}</v></c>') for c in cols if r.get(c) not in (None,''))+'</row>')
    sx=re.sub(r'<sheetData>[\s\S]*</sheetData>',lambda m:'<sheetData>'+head+''.join(B)+'</sheetData>',sx); sx=re.sub(r'<dimension ref="[^"]*"/>',f'<dimension ref="A1:{cols[-1]}{len(rows)+1}"/>',sx); sx=re.sub(r'<hyperlinks>[\s\S]*?</hyperlinks>','',sx)
    sx=re.sub(r'topLeftCell="[^"]*" ?','',sx); sx=re.sub(r'<selection [^>]*/>','<selection activeCell="A2" sqref="A2"/>',sx)
    st=st.replace('</sst>',''.join(add)+'</sst>'); st=re.sub(r' (?:count|uniqueCount)="\d+"','',st,count=2)
    zo=zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED)
    for i in zi.infolist(): zo.writestr(i.filename, sx if i.filename=='xl/worksheets/sheet1.xml' else st if i.filename=='xl/sharedStrings.xml' else zi.read(i.filename))
    zo.close()
머리=re.compile(r'[［\[]{1,2}[^［\[］\]\n]{0,60}(?:기자|매일 양정아|깆다)[^［\[］\]\n]{0,30}[］\]]\s*'); 꼬리=re.compile(r'\n+\s*(?:/ ?서성원 보령|정구철 / 충주|이희득/(?:서산|당진))\s*$')
def join(b,log):
    L=[x for x in re.split(r'\n+',b)]; o=[]; i=0
    def scan(s,op):
        for ch in s:
            if ch=='“': op=not op if op else True
            elif ch=='”': op=False
        return op
    while i<len(L):
        cur=L[i]
        if scan(cur,False):
            t=cur; ok=False
            for k in range(1,9):
                if i+k>=len(L) or L[i+k].startswith('“'): break
                t+=('' if L[i+k].startswith('”') else ' ')+L[i+k]
                if not scan(t,False): ok=True; break
            if ok: log['연결']+=k; o.append(t); i+=k+1; continue
            log['짝 없음']+=1
        o.append(cur); i+=1
    f=[]
    for x in o:  # 닫는 따옴표만 홀로 남은 줄은 앞 문장에 붙인다
        if f and re.match(r'”(?:\s|$|라고|고 |-)',x): f[-1]+=x; log['연결']+=1
        else: f.append(x)
    return '\n\n'.join(f)
if __name__=='__main__':
    종목={x[0]:x[2] for x in json.load(open(ND+'기사별분류.json',encoding='utf8'))}; W={m:rd(ND+f'전체기사_26{m}.xlsx')[1:] for m in('04','08','11')}; nz=lambda s:re.sub(r'\s+','',s)
    PC=[('K','L'),('M','N'),('O','P'),('Q','R'),('S','T')]; c=collections.defaultdict(collections.Counter)
    for m in W:
        for r in W[m]:
            for a,e in PC:
                if r.get(a): c[r[a].split(' ')[0]][r[e]]+=1
    own={k:v.most_common(1)[0][0] for k,v in c.items()}; 상시={}; 고침=[]; 뗌=collections.Counter()
    for m in W:
        rows=[]; log=collections.Counter()
        for k,r in enumerate(W[m],1):
            i=re.search(r'idxno=(\d+)',r['E'])[1]; q={x:r.get(x,'') for x in 'BCDEFGHIJ'}; q['A']=k
            if r['F']=='스포츠일반': q['F']=종목[i]
            elif i in 종목: assert 종목[i]==r['F'],i
            b=머리.sub(lambda g:(뗌.update([g[0].strip()]),'')[1],r['C']); b=꼬리.sub(lambda g:(뗌.update([g[0].strip()]),'')[1],b); s=join(b,log).strip(); assert nz(s)==nz(b) and s,i; q['C']=s
            P=[]
            for a,e in PC:
                if r.get(a):
                    nm=r[a].split(' ')[0]; em=r[e] if nm in('조혁연','김성식','중부매일') or r['G']=='N' else own[nm]
                    if em!=r[e]: 고침.append((i,r[a],r[e],em))
                    old=next((x for x in P if x[0].split(' ')[0]==nm and x[1]==em),None)
                    if old: old[0]=max(old[0],r[a],key=len); continue
                    P.append([r[a],em])
            for (a,e),(x,y) in zip(PC,P): q[a]=x; q[e]=y
            if r['G']=='Y':
                for x,y in P: 상시.setdefault((x.split(' ')[0],x,y),0); 상시[(x.split(' ')[0],x,y)]+=1
            rows.append(q)
        write(TP+'전체기사-제출양식.xlsx',OUT+f'전체기사_2026년{int(m)}월_중부매일.xlsx',rows); print(m,len(rows),dict(log),dict(collections.Counter(r['F'] for r in rows)))
    S=sorted(상시); write(TP+'상시기자리스트-양식.xlsx',OUT+'상시기자리스트_중부매일.xlsx',[{'A':k,'B':a,'C':b,'D':e} for k,(a,b,e) in enumerate(S,1)]); print('상시',len(S),'행',len({a for a,_,_ in S}),'명')
    print('뗀 바이라인',sum(뗌.values()),[x for x in 뗌.most_common(400) if not re.fullmatch(r'［중부매일 \S+ (?:수습)?기자 ?］',x[0])]); print('이메일 고침',len(고침)); [print('  ',x) for x in 고침]
    D=rd(ND+'심층보도기사.xlsx')[1:]; T=[]
    for k,r in enumerate(D,1):
        i=re.search(r'idxno=(\d+)',r['D'])[1]; q={x:v for x,v in r.items() if v and x<='O' and len(x)==1}; q['A']=k
        if r['E']=='스포츠일반': q['E']=종목[i]
        for a,e in(('F','G'),('H','I'),('J','K')):
            if r.get(a): q[e]=own[r[a].split(' ')[0]] if r[a].split(' ')[0] not in('조혁연','김성식') else r[e]
        T.append(q)
    write(TP+'기획심층탐사보도기사-제출양식.xlsx',OUT+'기획심층탐사보도기사_중부매일.xlsx',T); print('심층',len(T),dict(collections.Counter(q['E'] for q in T)),[(q['F'],q.get('H'),q['G'],q.get('I')) for q in T if q.get('H')])
