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
# 네이버 작성 가이드: 본문에서 부제목·단락제목·바이라인을 뺀다. 기호로 시작하는 단락제목은 규칙으로, 기호 없는 부제목은 기사 번호로 정해 뺀다
단락={'1515371':'［KBL 프로농구］ 유기상','1515683':'［추천 키워드］','1515755':'［자료제공','1516386':'이틀 새 탑·정글','1516751':'1970~80년대 극장가','1517141':'이강인, 엘체전 시즌 3호골','1514949':'다태아 조제분유 지원사업 대상가정 최문석씨 인터뷰'}
def clean(i,b,rm):
    o=[]; L=[x.strip() for x in re.split(r'\n+',b) if x.strip()]; k=0
    while k<len(L):
        x=L[k]; why=None
        if i=='1502308' and x.startswith('# 놀이에서'): rm.append((i,'단락제목',' '.join(L[k:k+3]))); assert L[k+2].startswith('터 프로젝트’') and len(L[k+2])<12; k+=3; continue
        if x[0] in '#＃' or (x[0] in '◇■' and '▷' not in x and i!='1517236'): why='단락제목'
        elif re.fullmatch(r'/\s*(?:편집자|양정아|단양관광공사|대기자\(문학박사\))',x): why='바이라인'
        elif i in 단락 and x.startswith(단락[i]): why='부제목'
        if why: rm.append((i,why,x))
        elif o and re.match(r'’\s?[-=]|‘=',x): o[-1]+=x
        else: o.append(x)
        k+=1
    return '\n\n'.join(o)
# 2026-12-28 중부계정 검수에서 확정된 줄을 반영한다. 줄 번호는 clean() 까지 끝난 본문의 줄 순서다
import os
검=json.load(open(ND+'중부계정-검수목록.json',encoding='utf8')) if os.path.exists(ND+'중부계정-검수목록.json') else {}; 띄=json.load(open(ND+'끊긴줄-원문띄어쓰기.json',encoding='utf8')) if 검 else {}
빼={}; 앞뗌={}; 나눔={}; 잇기={}; 합침={}
for r in 검.get('본문에 남은 줄',[])[2:]:
    k=(r['C'],int(r['E']))
    if r['G'].startswith('문장 앞 바이라인'): 앞뗌[k]=r['F']
    elif r['G']=='단락제목으로 보이는 인용' or (r['H']=='확정' and not r['G'].startswith('「사진」') and not (r['C']=='1517236' and '▷' in r['F'])): 빼[k]=(r['G'],r['F'])
for r in 검.get('한 줄에 문장 둘 이상',[])[2:]: 나눔[(r['C'],int(r['E']))]=r['F']
for nm in('문장이 잘못 끊긴 곳','작은따옴표 안에서 끊긴 곳'):
    for r in 검.get(nm,[])[2:]:
        v=띄[r['C']+':'+r['E']]
        if nm.startswith('작은') and not r['G'].startswith('’') and re.search(r'[다요오까]\.$',r['F']): continue  # 가이드의 예외는 큰따옴표뿐이라 작은따옴표 안의 문장은 나눈 채로 둔다
        if v in('',' '): 잇기[(r['C'],int(r['E']))]=v
for r in 검.get('큰따옴표 안에서 나뉜 곳',[])[2:]:
    m=re.fullmatch(r'(\d+)~(\d+)',r['E'])
    if m: 합침[r['C']]=(int(m[1]),int(m[2]))
def 문장나눔(x):
    o='';q=False
    for k,ch in enumerate(x):
        if ch=='“': q=True
        elif ch=='”': q=False
        if ch==' ' and not q and k and x[k-1] in '.!?' and x[:k].count('‘')<=x[:k].count('’'): o+='\n'
        else: o+=ch
    return o.split('\n')
# 원문의 큰따옴표 방향이 잘못돼 문장이 과하게 합쳐진 기사: 방향과 관계없이 짝을 세어 따옴표 밖에서만 나눈다(2026-12-28 눈으로 확인한 기사만)
따옴표오류={'1501871','1501897','1501998','1502002','1502075','1508878','1509300','1515044','1515113','1515154','1516207'}
def 재나눔(x):
    o='';q=False
    for k,ch in enumerate(x):
        if ch in '“”': q=not q
        if ch==' ' and not q and re.search(r'(?:[가-힣)”“][.!?])$',x[:k]) and x[:k].count('‘')<=x[:k].count('’'): o+='\n\n'
        else: o+=ch
    return o
def patch(i,b,rm,cnt):
    L=[x for x in b.split('\n\n')]; o=[]; k=1; 이음=None; a,z=합침.get(i,(0,0))
    for k,x in enumerate(L,1):
        if (i,k) in 빼:
            g,f=빼[(i,k)]; assert x.startswith(f[:30]),(i,k,x,f); rm.append((i,g,x)); cnt['뺀 줄']+=1; continue
        if (i,k) in 앞뗌:
            assert x.startswith(앞뗌[(i,k)][:20]),(i,k,x); y=re.sub(r'^[［\[]?\s*중부매일[^］\]}\n]{0,40}?(?:기자\s*[］\]}]?|성지연］|［?］)\s*','',x); y=re.sub(r'^［중부매일］\s*','',y); assert y!=x and 4<len(x)-len(y)<45,(i,x[:60],y[:40]); rm.append((i,'바이라인',x[:len(x)-len(y)])); cnt['앞 바이라인']+=1; x=y
        P=[x]
        if (i,k) in 나눔 and not a<=k<=z: P=문장나눔(x); cnt['문장 나눔']+=len(P)-1
        if 이음 is not None: o[-1]+=이음+P[0]; P=P[1:]
        o+=P; 이음=잇기.get((i,k))
        if a<=k<z: 이음=이음 if 이음 is not None else ('' if k<len(L) and L[k][:1] in '”' else ' ')
        if 이음 is not None: cnt['이음']+=1
    return '\n\n'.join(재나눔(x) if i in 따옴표오류 else x for x in o)
# 2026-12-28 제미나이 검수: 큰따옴표가 어긋나면 여러 문장이 한 문장으로 묶인다. 엑셀에서만 따옴표를 바로잡는다(낱말은 바꾸지 않는다)
따옴표={'1501670':[('재편하겠다는 파격적인','재편하겠다”는 파격적인')],'1501927':[('관심과 응원을 당부','관심과 응원”을 당부')],'1502046':[('후퇴시켰다고 강도','후퇴시켰다”고 강도')],'1502233':[('에도 3백자를','“에도 3백자를'),('실시하겠다“밝혔다','실시하겠다”밝혔다')],
'1502401':[('기념 산행’이라고','기념 산행”이라고')],'1502699':[('이를 위해 선거 후','이를 위해 “선거 후')],'1502821':[('배우는 것.\n\n그것이 바로 인간이 된다는 뜻이다.','배우는 것. 그것이 바로 인간이 된다는 뜻이다.”')],'1502911':[('공천 과정에 대해 감정이','공천 과정에 대해 “감정이')],'1502920':[('‘공사 착공','“공사 착공')],
'1503184':[('함께 하기로 했다“고','함께 하기로 했다고')],'1503207':[('이라며 앞으로도','이라며 “앞으로도')],'1503263':[('안 된다고 말했다','안 된다”고 말했다')],'1508750':[('주민“ 여론','주민 여론')],'1508819':[('의원은 가장 기본적인','의원은 “가장 기본적인')],'1508832':[('꼽힌다.”','꼽힌다.')],'1508932':[('며 군민과 함께하는','며 “군민과 함께하는')],
'1508957':[('자연스럽게 ‘티쿤','자연스럽게 “‘티쿤'),('살겠다“고','살겠다”고')],'1509107':[('며 상승세를 이어가겠다“','며 “상승세를 이어가겠다”')],'1509212':[('한다“”고','한다”고')],'1509558':[('告白.”-','告白.’-')],'1509572':[('국장은 학자금대출','국장은 “학자금대출')],'1509825':[('만들어가겠다고 강조','만들어가겠다”고 강조')],'1509845':[('““이미','“이미')],
'1514946':[('김 실장은 충무시설은 국가 사무','김 실장은 “충무시설은 국가 사무')],'1515571':[('노력하고 있다는 입장','노력하고 있다”는 입장')],'1515597':[('그러면서 인사혁신처','그러면서 “인사혁신처')],'1515724':[('생태길 관찰“을','생태길 관찰’을')],'1515785':[('통해 여려운','통해 “여려운'),('배분했다“고','배분했다”고')],'1516181':[('“”현장애서','“현장애서')],'1516235':[('며 경찰은 철저히','며 “경찰은 철저히')],'1516752':[('강화해야겠다“”고','강화해야겠다”고')],
'1514853':[('“군민을 중심에 두고','‘군민을 중심에 두고'),('세운 것”이라고','세운 것’이라고')]}
def 짝맞나(x):
    d=0
    for c in x:
        if c=='“':
            if d: return False
            d=1
        elif c=='”':
            if not d: return False
            d=0
    return d==0
def 따옴표고침(i,b,cnt):
    for f,t in 따옴표.get(i,[]): assert b.count(f)==1,(i,f,b.count(f)); b=b.replace(f,t); cnt['따옴표 보완']+=1
    o=[]
    for x in b.split('\n\n'):
        손댐=i in 따옴표
        if not 짝맞나(x):
            assert sum(c in '“”' for c in x)%2==0,(i,x); q=False; y=''
            for c in x:
                if c in '“”': q=not q; y+='“' if q else '”'
                else: y+=c
            x=y; 손댐=True; cnt['따옴표 방향']+=1; assert 짝맞나(x)
        z=재나눔(x) if 손댐 else x
        if i not in {'1502788','1509044','1509935','1510101'}:  # 작품·행사 이름과 괄호 안의 마침표는 문장 끝이 아니다
            y='';q=False
            for k,c in enumerate(z):
                if c in '“”': q=c=='“'
                y+='\n\n' if c==' ' and not q and re.search(r'[가-힣]\.$',z[:k]) else c
            z=y
        cnt['추가 나눔']+=z.count('\n\n'); o.append(z)
    return '\n\n'.join(o)
# 2026-12-28 2차 검수. ND 추출기가 본문의 이메일을 기자 이메일로 보고 그 앞까지 지운 문장을 홈페이지 원문으로 되살린다
복원={'1501643':'참여를 희망하는 경우 이메일(heepass@korea.kr) 또는 우편·방문(보은군 보은읍 군청길 38, 보은군청 행정운영과)으로 신청할 수 있다.',
'1509488':'신청은 참여 신청서와 사업자등록증 사본 등 구비서류를 갖춰 보령시청 미래전략실TF를 방문하거나 전자우편(ehsgml114@korea.kr)으로 접수하면 된다.',
'1509963':'참가를 원하는 희망자는 영동군청 홈페이지에서 서식을 받아 작성한 뒤 이메일(official@lightgarden.co.kr)로 제출하면 되며 자세한 사항은 영동군 산림녹지과로 문의하면 된다.',
'1510485':'공단 홈페이지에서 신청양식을 내려받아 작성한 뒤 이메일(sjsj@djsiseol.or.kr)로 제출하면 된다.',
'1515947':'주민과 이해관계인은 미래전략실을 방문하거나 전자우편(leeth236@korea.kr)으로 의견서를 내면 된다.',
'1509004':'응모 희망자는 제천문화관광재단 누리집에서 지원서 등 제출서류를 내려받아 작성한 뒤 오는 17일 오후 6시까지 이메일(jujk25896@jccf.or.kr)로 제출하면 된다.',
'1515058':'서울·수도권 업계 관계자는 6일과 7일 서울과 대전을 오가는 왕복 셔틀버스를 탈 수 있으며, 이용 방법은 해외 전시자 구역 방문, 비즈니스 상담과 함께 아시아와인트로피 아시아 디렉터(vinfriends1@gmail.com)에게 문의하면 된다.',
'1516585':'11월 27일 오후 6시까지 이메일(gonirider@korea.kr)로 신청하면 된다.'}
# 마침표가 문장 끝이 아닌 곳에서 끊긴 줄: (앞줄 끝, 뒷줄 시작, 사이 글자)
붙임={'1501816':[('배방읍(장재.','세교.',''),('세교.','휴대리)',''),('선문대 법.','경찰학과','')],'1501859':[('\n\n1.','우리는',' ')]*4,'1502308':[('‘놀.','이.',''),('이.','터 프로젝트’','')],'1503025':[('보령시의회 전.','현직의원들','')],'1509405':[('시장과 시.','도의원','')],
'1510287':[('전공 학.','부생들이',''),('‘아우성’의 선.','후배가','')],'1510342':[('이들 국.','지도가','')],'1510479':[('시리즈 Ⅱ.','춤추는 팬더',' '),('Sentiments: 가.','을.',''),('가.을.','감.',''),('을.감.','성.‘','')],'1514848':[('\n\n一.','밥에는',' '),('\n\n二.','식사시에는',' ')],'1514949':[('협약’을 맺고','다태아 조제분유',' ')],
'1515566':[('리.','펄스가 미국',''),('리.','펄스는 기존',''),('리.','펄스는 이 과정','')],'1515959':[('BEAUTY와 FOOD.','A, FOOD.',''),('FOOD.A, FOOD.','B 등','')],'1516460':[('','’\n\n','')],'1516503':[('걸쳐 설.','추석명절을','')]}
고칠글={'1501968':[('밝혀내야 한다고 주장. 이에','밝혀내야 한다”고 주장.\n\n이에'),('예비후보들은 ”법을','예비후보들은 “법을'),('엄단해 달라‘며','엄단해 달라”며')],'1509680':[('⚠️［실명·직책 확인 필요］ ','')],'1509872':[('⚠️충청','충청')],'1516501':[('(⚠)','')],'1516548':[('\n\n. 이어','\n\n이어')],'1509214':[('크다.\n\n.','크다.')],'1510339':[('말했다.\n\n.','말했다.')],'1509517':[('진행한다.\n\n다.\n\n','진행한다.\n\n')]}
def 마무리(i,b,rm,cnt):
    if i in 복원:
        L=b.split('\n\n'); w=re.sub(r'\W','',복원[i]); nn=[re.sub(r'\W','',l) for l in L]; H=[k for k,x in enumerate(nn) if 5<len(x)<len(w) and any(w.startswith(x[:c]) and w.endswith(x[c:]) for c in range(len(x)+1))]; assert len(H)==1,(i,H); L[H[0]]=복원[i]; b='\n\n'.join(L); cnt['문장 복원']+=1
    for x,y,z in 붙임.get(i,[]):
        f=x+'\n\n'+y; assert f in b,(i,x,y); b=b.replace(f,x+z+y,1); cnt['끊긴 줄 연결']+=1
    for f,t in 고칠글.get(i,[]): assert b.count(f)==1,(i,f,b.count(f)); b=b.replace(f,t); cnt['2차 수정']+=1
    o=[]
    for l in b.split('\n\n'):
        why='데스킹 메모' if l.startswith('⚠') else '단락제목' if (i in('1516610','1516515') and l.startswith('▷') and len(l)<45) or (i=='1502163' and l.startswith('◇')) else '연락처' if i=='1517218' and l.startswith('(연락처') else '잘못 들어간 글자' if i=='1515338' and l=='리드를 끝까지 지키며 .' else None
        if why: rm.append((i,why,l)); cnt['2차 뺀 줄']+=1
        else: o.append(l)
    return '\n\n'.join(o).replace('\u200b','').strip()
if __name__=='__main__':
    종목={x[0]:x[2] for x in json.load(open(ND+'기사별분류.json',encoding='utf8'))}; W={m:rd(ND+f'전체기사_26{m}.xlsx')[1:] for m in('04','08','11')}; nz=lambda s:re.sub(r'\s+','',s)
    PC=[('K','L'),('M','N'),('O','P'),('Q','R'),('S','T')]; c=collections.defaultdict(collections.Counter)
    for m in W:
        for r in W[m]:
            for a,e in PC:
                if r.get(a): c[r[a].split(' ')[0]][r[e]]+=1
    own={k:v.most_common(1)[0][0] for k,v in c.items()}; 상시={}; 고침=[]; 뺌=[]; 반영=collections.Counter(); 기고={'1515254','1516848'}; 사진Y={r['C'] for r in 검.get('사진 기사 여부',[])[2:] if r['F']=='Y'}; 뗌=collections.Counter()
    for m in W:
        rows=[]; log=collections.Counter()
        for k,r in enumerate(W[m],1):
            i=re.search(r'idxno=(\d+)',r['E'])[1]; q={x:r.get(x,'') for x in 'BCDEFGHIJ'}; q['A']=k
            if r['F']=='스포츠일반': q['F']=종목[i]
            elif i in 종목: assert 종목[i]==r['F'],i
            b=머리.sub(lambda g:(뗌.update([g[0].strip()]),'')[1],r['C']); b=꼬리.sub(lambda g:(뗌.update([g[0].strip()]),'')[1],b); s=join(b,log).strip(); assert nz(s)==nz(b) and s,i; n0=len(뺌); t=clean(i,s,뺌); assert t and collections.Counter(nz(t))+collections.Counter(nz(''.join(x[2] for x in 뺌[n0:])))==collections.Counter(nz(s)),i; n1=len(뺌); u=patch(i,t,뺌,반영); assert u and collections.Counter(nz(u))+collections.Counter(nz(''.join(x[2] for x in 뺌[n1:])))==collections.Counter(nz(t)),i; q['C']=v=따옴표고침(i,u,반영); 뺀=lambda t:re.sub(r'[“”‘’]','',nz(t)); assert 뺀(v)==뺀(u),i; q['C']=마무리(i,v,뺌,반영); q['B']=q['B'].replace('\u200b','').strip(); assert q['C'] and all(짝맞나(l) for l in q['C'].split('\n\n')),i
            if i in 사진Y: q['J']='Y'; 반영['사진 Y']+=1
            if i in 기고: q.update(G='N'); r=dict(r,G='N',K='중부매일',L='jbnews3011@jbnews.com'); 반영['외부 기고']+=1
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
    open(OUT+'본문에서-뺀-줄.txt','w',encoding='utf8').write('\n'.join('\t'.join(x) for x in 뺌)); print('뺀 줄',collections.Counter(x[1] for x in 뺌),'기사',len({x[0] for x in 뺌}))
    print('검수 반영',dict(반영))
    print('뗀 바이라인',sum(뗌.values()),[x for x in 뗌.most_common(400) if not re.fullmatch(r'［중부매일 \S+ (?:수습)?기자 ?］',x[0])]); print('이메일 고침',len(고침)); [print('  ',x) for x in 고침]
    D=rd(ND+'심층보도기사.xlsx')[1:]; T=[]
    for k,r in enumerate(D,1):
        i=re.search(r'idxno=(\d+)',r['D'])[1]; q={x:v for x,v in r.items() if v and x<='O' and len(x)==1}; q['A']=k
        if r['E']=='스포츠일반': q['E']=종목[i]
        for a,e in(('F','G'),('H','I'),('J','K')):
            if r.get(a): q[e]=own[r[a].split(' ')[0]] if r[a].split(' ')[0] not in('조혁연','김성식') else r[e]
        T.append(q)
    write(TP+'기획심층탐사보도기사-제출양식.xlsx',OUT+'기획심층탐사보도기사_중부매일.xlsx',T); print('심층',len(T),dict(collections.Counter(q['E'] for q in T)),[(q['F'],q.get('H'),q['G'],q.get('I')) for q in T if q.get('H')])
