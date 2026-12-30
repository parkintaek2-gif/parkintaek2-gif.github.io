import re
# builds the hand-over HTML of 「충청 변화지도」: front-page entrance, category block, seven sub pages, shared css/js. usage: python <this> <outdir>
import json,re,sys,math,html,glob,os
D='docs/보고/충청변화지도-20261224/'; OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True); J=lambda f:json.load(open(D+f,encoding='utf8'))
P,S,B,U=J('인구-32곳-202611.json'),J('생활통계-32곳-5년.json'),J('예산-2027년.json'),J('급식이용-초등-2026.json'); Y=2027; ASOF='2026년 11월'
for v in P.values(): v['y1']=(v['2026']/v['2025']-1)*100; v['y5']=(v['2026']/v['2021']-1)*100; v['n1']=v['2026']-v['2025']
SD={'충북':'충청북도','충남':'충청남도','대전':'대전광역시','세종':'세종특별자치시'}; e=html.escape
def full(n): return n if P[n]['시도']=='대전' else '세종시' if n=='세종' else n+('시' if n in '제천 충주 청주 당진 서산 아산 천안 보령 공주 논산 계룡'.split() else '군')
nm=lambda n:('대전 ' if P[n]['시도']=='대전' else '')+full(n)
z=lambda s:re.sub(r'^[+-](0(?:\.0+)?)(\D*)$',r'\1\2',s); pc=lambda v,k=2:z(f'{v:+.{k}f}%')
# ---------- articles
A={}
for f in glob.glob('docs/자국/중부매일-심사3개월-20261223/목록-*.json'):
    for x in json.load(open(f,encoding='utf8')): A[x['n']]=x
for f in glob.glob('docs/자국/중부매일-시트-일일/일일측정-2026-12-*.jsonl'):
    for l in open(f,encoding='utf8'):
        if l.strip(): x=json.loads(l); A[x['n']]=x
def find(k):
    if k in A: return A[k]
    m=[x for x in A.values() if k in x['t']]; assert len(m)==1,(k,[(x['n'],x['t']) for x in m]); return m[0]
url=lambda n:f'https://www.jbnews.com/news/articleView.html?idxno={n}'
def arts(*ks,h='관련 기사'):
    o=''.join(f'<li><a href="{url(x["n"])}"><span class="cbm-at">{e(x["t"])}</span><span class="cbm-am">{e(x.get("기자",""))}<i></i>{x["때"][:10].replace("-",".")}</span></a></li>' for x in map(find,ks)); return f'<section class="cbm-art"><h3>{h}</h3><ul>{o}</ul></section>'
# ---------- map from the Statistics Korea 2018 boundary file; districts of 청주 and 천안 are joined
T=J('행정구역경계-통계청2018.json'); tr=T['transform']; raw=[]
for a in T['arcs']:
    x=y=0; o=[]
    for dx,dy in a: x+=dx; y+=dy; o.append((x*tr['scale'][0]+tr['translate'][0],y*tr['scale'][1]+tr['translate'][1]))
    raw.append(o)
def region(p):
    n,c=p['name'],p['code'][:2]
    if c not in('25','29','33','34'): return
    k=n if c=='25' else '세종' if c=='29' else re.sub(r'(시|군).*$','',n); return k if k in P else None
G={}
for g in list(T['objects'].values())[0]['geometries']:
    k=region(g['properties'])
    if k: G.setdefault(k,[]).extend(g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']])
assert set(G)==set(P),set(P)-set(G)
def rings(polys):
    use=[a for poly in polys for r in poly for a in r]; pos=lambda a:a if a>=0 else ~a; cnt={}
    for a in use: cnt[pos(a)]=cnt.get(pos(a),0)+1
    seg=[a for a in use if cnt[pos(a)]==1]; out=[]; pts=lambda a:raw[a] if a>=0 else raw[~a][::-1]
    while seg:
        r=list(pts(seg.pop(0)))
        while r[0]!=r[-1]:
            i=next((i for i,a in enumerate(seg) if pts(a)[0]==r[-1]),None)
            if i is None: break
            r+=pts(seg.pop(i))[1:]
        out.append(r)
    return out
R={k:rings(v) for k,v in G.items()}; KX=math.cos(math.radians(36.5)); sz=lambda r:abs(sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(r,r[1:]+r[:1])))
R={k:[r for r in v if sz(r)>.0012 or r is max(v,key=sz)] for k,v in R.items()} # small far islands would shrink the whole map
al=[(x*KX,-y) for r in R.values() for q in r for x,y in q]
x0,x1,y0,y1=min(a[0] for a in al),max(a[0] for a in al),min(a[1] for a in al),max(a[1] for a in al); SC=1000/(x1-x0); H=round((y1-y0)*SC); xy=lambda p:((p[0]*KX-x0)*SC,(-p[1]-y0)*SC)
def area(r): return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2
def cen(r):
    A2=area(r) or 1; return [sum((a[i]+b[i])*(a[0]*b[1]-b[0]*a[1]) for a,b in zip(r,r[1:]+r[:1]))/(6*A2) for i in(0,1)]
PATH,CEN={},{}
for k,rs in R.items():
    q=[[xy(p) for p in r] for r in rs]; big=max(q,key=lambda r:abs(area(r))); q=[r for r in q if abs(area(r))>25 or r is big]
    PATH[k]=''.join('M'+'L'.join(f'{a:.0f} {b:.0f}' for a,b in r)+'Z' for r in q); CEN[k]=cen(big)
OFF={'계룡':(0,2),'증평':(0,2),'동구':(6,4),'중구':(-3,10),'서구':(-8,4),'대덕구':(6,-6),'유성구':(-4,-4),'태안':(-6,2),'음성':(-10,2),'제천':(-4,0),'당진':(0,6)}
lv=lambda v:'u3' if v>=3 else 'u2' if v>=1 else 'u1' if v>=0 else 'd1' if v>-.5 else 'd2' if v>-1.5 else 'd3'
def mapsvg(label=True,cls=''):
    o=''.join(f'<a href="region.html#{full(n)}" class="cbm-r {lv(P[n]["y1"])}" data-n="{nm(n)}" data-v="{pc(P[n]["y1"])}" data-p="{P[n]["2026"]:,}" aria-label="{nm(n)} 1년 인구 증감률 {pc(P[n]["y1"])}"><path d="{PATH[n]}"/></a>' for n in P)
    if label: o+=''.join(f'<text x="{CEN[n][0]+OFF.get(n,(0,0))[0]:.0f}" y="{CEN[n][1]+OFF.get(n,(0,0))[1]+6:.0f}" data-n="{nm(n)}" class="{"s" if P[n]["시도"]=="대전" or n in("계룡","증평") else ""} {lv(P[n]["y1"])}">{n[:-1] if P[n]["시도"]=="대전" and len(n)>2 else n}</text>' for n in P)
    return f'<svg class="cbm-map {cls}" viewBox="-8 -8 1016 {H+16}" role="img" aria-label="충청 32곳의 1년 인구 증감률 지도">{o}</svg>'
LEG='<div class="cbm-leg"><span>1년 인구 감소</span><i class="d3"></i><i class="d2"></i><i class="d1"></i><i class="u1"></i><i class="u2"></i><i class="u3"></i><span>증가</span></div>'
JS=lambda base:'<script>\n'+open('scripts/cbmap-src.js',encoding='utf8').read().strip().replace("'__BASE__'","'"+base+"'")+'\n</script>'
# ---------- shared pieces
MENU=[('issues.html','충청 쟁점','찬반과 여러 입장'),('together.html','함께 사는 충청','노동·노인·장애·아동·이주'),('series.html','기획·연재','이어서 파고든 보도'),('life.html','생활정보','신청·축제·일자리'),('budget.html',f'{Y}년 예산','우리 지역 살림'),('population.html','인구','1년과 5년의 변화'),('education.html','교육','학급·방과후·급식'),('care.html','의료와 돌봄','의사·병상·어린이집'),('living.html','생활환경','문화시설·빈집·청년')]
opt=''.join(f'<optgroup label="{SD[s]}">'+''.join(f'<option value="{full(n)}">{full(n)}</option>' for n in sorted(P,key=full) if P[n]['시도'].startswith(s))+'</optgroup>' for s in SD)
pick='<label class="cbm-pick"><span>우리 지역 찾기</span><select data-cbm-region><option value="">시·군·구 선택</option>'+opt+'</select></label>'
def nav(cur): return '<nav class="cbm-nav" aria-label="충청 변화지도 메뉴"><ul>'+''.join(f'<li><a href="{f}"{" class=on aria-current=page" if f==cur else ""}>{t}</a></li>' for f,t,_ in MENU)+'</ul></nav>'
def doc(f,title,desc,body,src):
    h=f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)} | 충청 변화지도 - 중부매일</title>
<meta name="description" content="{e(desc)}">
<link rel="stylesheet" href="cbmap.css">
</head>
<body>
<!-- 충청 변화지도 본문 시작 -->
<div class="cbm cbm-page">
<p class="cbm-crumb"><a href="https://www.jbnews.com/news/articleList.html?sc_section_code=S1N32&amp;view_type=sm">충청</a> <i>›</i> 충청 변화지도 <i>›</i> <b>{e(title)}</b></p>
<div class="cbm-head"><div><h2>{e(title)}</h2><p>{e(desc)}</p></div>{pick}</div>
{nav(f)}
<p class="cbm-up"><b>자료 갱신</b> {UPD}{" · <b>기준</b> "+BASE[f][0] if f in BASE else ""}</p>
{body}
<div class="cbm-srcb"><h3>출처와 기준</h3><p class="cbm-src">{src if "자료 갱신" in src else src+" "+UP}</p>{"<ul>"+"".join(f"<li><b>{a}</b> {b}</li>" for a,b in BASE[f][1])+"</ul>" if f in BASE and BASE[f][1] else ""}<p class="cbm-log"><b>갱신 기록</b> {" / ".join(d+": "+t for d,t in LOG)}</p></div>
</div>
{JS("")}
<!-- 충청 변화지도 본문 끝 -->
</body>
</html>
'''
    open(f'{OUT}/{f}','w',encoding='utf8').write(h)
UPD='2026년 12월 30일'; UP=f'자료 갱신 {UPD}.'
LOG=[('2026년 12월 30일','충청 쟁점의 KTX세종역 항목에 국가철도망 계획 최종 반영 소식을 더했습니다.'),('2026년 12월 25일','인구(2026년 11월), 2027년 예산, 교육·의료·생활 통계, 생활정보와 쟁점을 정리했습니다.')]
BASE={}
def cur(k): y=max(S[k]); return S[k][y],y
def bars(t,v,unit,yr,d=1,sign=False,note='',hi='높은 3곳',lo='낮은 3곳'):
    assert len(v)==32; o=sorted(v,key=lambda n:-v[n]); m=max(abs(x) for x in v.values()); f=lambda x:(z(f'{x:+.{d}f}') if sign else f'{x:,.{d}f}')+unit
    li=lambda n,c:f'<li><a href="region.html#{full(n)}"><span>{nm(n)}</span><em><i class="{"b" if sign and v[n]<0 else c}" style="width:{max(3,abs(v[n])/m*100):.0f}%"></i></em><b>{f(v[n])}</b></a></li>'
    return f'<section class="cbm-card"><h3>{t}<small>{yr}</small></h3><p class="cbm-hl">{hi}</p><ol>{"".join(li(n,"a") for n in o[:3])}</ol><p class="cbm-hl">{lo}</p><ol>{"".join(li(n,"b") for n in o[-3:])}</ol>{f"<p class=cbm-note>{note}</p>" if note else ""}</section>'
def table(cols,rows,cap): return f'<div class="cbm-tw"><table class="cbm-t" data-cbm-sort><caption>{cap}</caption><thead><tr>'+''.join(f'<th scope="col"><button type="button">{c}</button></th>' for c in cols)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td data-s="{s}">{t}</td>' for t,s in r)+'</tr>' for r in rows)+'</tbody></table></div>'
rl=lambda n:(f'<a href="region.html#{full(n)}">{nm(n)}</a>',nm(n))
def stats(keys,sortk): 
    ns=sorted(P,key=lambda n:-keys[sortk][1][n]); return table(['지역']+[k[0] for k in keys],[[rl(n)]+[((z(f'{k[1][n]:+.{k[3]}f}') if k[4] else f'{k[1][n]:,.{k[3]}f}')+k[2],k[1][n]) for k in keys] for n in ns],'충청 32곳 전체 표. 항목 이름을 누르면 순서가 바뀝니다.')
# ---------- issues, follow-ups
import sys; sys.path.insert(0,'scripts'); from cbmap_issues import ISSUES,AFTER,REPLY,FIX
QA=json.load(open('docs/보고/충청변화지도-20261224/쟁점-기사.json',encoding='utf8'))
ln=lambda n,t=None:f'<a href="https://www.jbnews.com/news/articleView.html?idxno={n}">{t or e(QA[n]["t"])}</a>'
KD={'a':'찬성·추진','b':'반대','c':'조건·다른 의견','n':'기관 설명'}
def stance(x): return f'<li class="k-{x[0]}"><em>{KD[x[0]]}</em><b>{e(x[1])}</b><p>{e(x[2])}</p>{ln(x[3],QA[x[3]]["d"]+" 기사")}</li>'
def issue(i):
    ns=list(dict.fromkeys([i['nn']]+[x[3] for x in i['s']]+[x[2] for x in i['h']])); al=''.join(f'<li>{ln(n)}<small>{e(QA[n]["a"])} 기자 · {QA[n]["d"]}</small></li>' for n in sorted(ns,key=lambda n:QA[n]['d'],reverse=True))
    return f'<section class="cbm-issue" id="{i["id"]}"><p class="cbm-ir">{e(i["r"])}</p><h3>{e(i["t"])}</h3><p class="cbm-iq">{e(i["q"])}</p><p class="cbm-now"><b>지금 상황</b>{e(i["now"])}</p><ul class="cbm-st">{"".join(map(stance,i["s"]))}</ul><h4>지나온 과정</h4><ol class="cbm-ho">'+''.join(f'<li><time>{d}</time>{ln(n,e(t))}</li>' for d,t,n in i['h'])+f'</ol><details><summary>관련 기사 {len(ns)}건</summary><ul class="cbm-al">{al}</ul></details>'+(f'<p class="cbm-op"><b>사설·칼럼</b>{" ".join(ln(n) for n in i["op"])}</p>' if i['op'] else '')+'</section>'
_who=lambda i,k:', '.join(e(x[1]) for x in i['s'] if x[0]==k) or '-'
ISUM='<div class="cbm-tw"><table class="cbm-t cbm-sum"><caption>쟁점별 입장 요약</caption><thead><tr><th scope="col">쟁점</th><th scope="col">찬성·추진</th><th scope="col">반대</th><th scope="col">조건·다른 의견</th><th scope="col">관련 기사</th></tr></thead><tbody>'+''.join(f'<tr><th scope="row"><a href="#{i["id"]}">{e(i["t"])}</a></th><td>{_who(i,"a")}</td><td>{_who(i,"b")}</td><td>{_who(i,"c")}</td><td>{len(set([i["nn"]]+[x[3] for x in i["s"]]+[x[2] for x in i["h"]]))}건</td></tr>' for i in ISSUES)+'</tbody></table></div>'
BASE['issues.html']=('중부매일 보도',[])
doc('issues.html','충청 쟁점',f'충청의 의견이 나뉘는 {len(ISSUES)}가지 현안을 찬성과 반대, 조건을 붙인 의견까지 나란히 정리했습니다.',ISUM+'<ul class="cbm-toc">'+''.join(f'<li><a href="#{i["id"]}">{e(i["t"])}</a></li>' for i in ISSUES)+'</ul>'+''.join(map(issue,ISSUES)),f'입장은 중부매일 기사에 실린 내용을 요약했습니다. 날짜는 일이 있었던 날이거나 보도한 날입니다. 사설과 칼럼은 의견이므로 따로 표시했습니다. {UP}')
FSUM='<div class="cbm-tw"><table class="cbm-t cbm-sum"><caption>문제 제기와 당사자 답변 요약</caption><thead><tr><th scope="col">사안</th><th scope="col">문제를 제기한 쪽</th><th scope="col">답변한 쪽</th><th scope="col">답변 보도일</th></tr></thead><tbody>'+''.join(f'<tr><th scope="row">{e(x["t"])}</th><td>{e(x["f"])}</td><td>{e(x["o"])}</td><td>{ln(x["on"],QA[x["on"]]["d"])}</td></tr>' for x in REPLY)+'</tbody></table></div>'
FUP='<h3 class="cbm-h3">답변과 반박</h3>'+FSUM+'<ul class="cbm-rp">'+''.join(f'<li><h4>{e(x["t"])}</h4><div><p><b>{e(x["f"])}</b>{e(x["ft"])} {ln(x["fn"],"기사")}</p><p class="o"><b>{e(x["o"])}</b>{e(x["ot"])} {ln(x["on"],"기사")}</p></div></li>' for x in REPLY)+'</ul><h3 class="cbm-h3">보도 뒤에 달라진 일</h3><ul class="cbm-rp">'+''.join(f'<li><h4>{e(x["t"])}</h4><div><p><b>보도</b>{e(x["b"])} {ln(x["l"][0][1],"기사")}</p><p class="o"><b>그 뒤</b>{e(x["a"])} {ln(x["l"][1][1],"기사")}</p></div></li>' for x in AFTER)+'</ul><h3 class="cbm-h3">2026년에 바로잡은 기록</h3><ul class="cbm-rp">'+''.join(f'<li><h4>{d}</h4><div><p><b>{e(t)}</b>{e(w)}</p><p class="o"><b>조치</b>{e(a)}{" "+ln(n,"반론보도") if n else ""}</p></div></li>' for d,t,w,a,n in FIX)+'</ul>'
FUPN=f'「그 뒤」는 보도한 다음에 있었던 일입니다. 보도 외에 다른 이유가 함께 작용했을 수 있습니다. {UP}'
# ---------- together (약자·소수자 보도), series (기획·연재): 심사 대상 3개월 기사 목록에서 연결만 한다
LQ={}
for _m in ('04','08','11'):
    for _x in json.load(open(f'docs/자국/중부매일-심사3개월-20261223/목록-{_m}.json',encoding='utf8')): LQ[_x['n']]={'t':_x['t'],'d':_x['때'][:10].replace('-','.'),'a':_x['기자'].replace(' 수습기자','').replace(' 기자','')}
TQ={x['n']:x for x in J('당사자발언-36건.json')}
def tq(n):
    x=TQ.get(n) or {}; return (f'<blockquote class="cbm-q">“{e(x["quote"])}”<cite>{e(x["who"])}</cite></blockquote>' if x.get('quote') else '')+(f'<p class="cbm-af"><b>이후 경과</b>{e(x["after"])}</p>' if x.get('after') else '')
def al(ns):
    for n in ns: assert n in LQ, n
    return '<ul class="cbm-al">'+''.join(f'<li><a href="https://www.jbnews.com/news/articleView.html?idxno={n}">{e(LQ[n]["t"])}</a><small>{e(LQ[n]["a"])} 기자 · {LQ[n]["d"]}</small>{tq(n)}</li>' for n in sorted(ns,key=lambda n:LQ[n]['d'],reverse=True))+'</ul>'
def grp(L): return '<ul class="cbm-toc">'+''.join(f'<li><a href="#g{i}">{e(t)}</a></li>' for i,(t,_,_) in enumerate(L))+'</ul>'+''.join(f'<section class="cbm-grp" id="g{i}"><h3>{e(t)}<small>{len(ns)}건</small></h3><p>{e(d)}</p>{al(ns)}</section>' for i,(t,d,ns) in enumerate(L))
TG=[('일하는 사람','기간제 근로자, 환경미화원, 청소노동자, 예술단 단원 등 일터에서 생긴 문제를 다룬 보도입니다.',['1516129','1516358','1515335','1516207','1515701','1516824','1515696','1509194','1508811','1516901','1517031','1517159','1515140','1501951','1517269']),
('노인','노인 일자리와 임금, 디지털 기기 이용, 노인을 노린 사기를 다룬 보도입니다.',['1510542','1510224','1509012','1516647','1515599','1514935']),
('장애인','평생교육, 이동권, 장애아동 보호 대책을 다룬 보도입니다.',['1501648','1501975','1509095','1516125','1517162','1516781']),
('아동·청소년','아동학대 사건과 대응, 은둔 청소년의 자립을 다룬 보도입니다.',['1502745','1509119','1509178','1509493','1516766','1516082']),
('이주민','외국인 계절근로자, 다문화가정 지원, 유학생의 지역 정착을 다룬 보도입니다.',['1517055','1515036','1509702'])]
_tn=sum(len(x[2]) for x in TG)
BASE['together.html']=('중부매일 보도 (2026년 4월·8월·11월)',[])
doc('together.html','함께 사는 충청',f'노동자, 노인, 장애인, 아동·청소년, 이주민의 처지에서 쓴 중부매일 보도 {_tn}건을 모았습니다.',f'<div class="cbm-kpi"><div><small>모은 보도</small><b>{_tn}건</b><span>5개 분야</span></div><div><small>당사자 발언이 실린 보도</small><b>{sum(1 for x in TQ.values() if x.get("quote"))}건</b><span>기사에 실린 발언을 그대로 옮겼습니다</span></div><div><small>이후 경과가 확인된 보도</small><b>{sum(1 for x in TQ.values() if x.get("after"))}건</b><span>기사에 적힌 조치와 결과</span></div></div>'+grp(TG),'2026년 4월, 8월, 11월에 보도한 기사 가운데 골랐습니다. 발언과 이후 경과는 해당 기사 본문에 실린 내용입니다.')
def ser(pat): return [n for n,x in LQ.items() if re.search(pat,x['t'])]
SR=[('충북도립교향악단 긴급점검','예술감독의 갑질 의혹을 세 차례에 걸쳐 점검했습니다.',ser(r'^\[긴급점검\] 충북도립교향악단')),
('단양국유림관리소 기간제 근로자','계약 기간이 남은 기간제 근로자의 조기 종료 문제를 다뤘습니다.',ser(r'단양국유림관리소 기간제 조기 종료')),
('오창 지식산업센터 건립 논란','중복 투자 논란과 주민 의견을 다뤘습니다.',ser(r'오창 지식산업센터 건립 논란')),
('마을 이장 제도','일부 이장의 권한 남용과 자치단체의 대응을 다뤘습니다.',ser(r'절대 권력자’ 이장님')),
('청주시 조직개편','정원 증원과 조직 신설 내용을 정리했습니다.',ser(r'청주시 조직개편 새판 짠다')),
('충북 지방금고','자치단체 금고의 역할과 차기 금고 경쟁을 다뤘습니다.',ser(r'^\[충북 지방금고 현주소\]')),
('저출생 위기 극복','충북의 저출생 대응 사업을 차례로 소개했습니다.',ser(r'^\[지역사회가 함께 극복하는 저출생위기\]')),
('달천, 50주간의 생태기록','창간 36주년 특별기획으로 달천의 생태를 기록했습니다.',ser(r'달천, 50주간의 생태기록')),
('사연이 있는 고건축 기행','충청의 옛 건축물과 그에 얽힌 역사를 소개했습니다.',ser(r'^\[사연이 있는 고건축 기행\]'))]
for _t,_d,_n in SR: assert len(_n)>=2,(_t,_n)
BASE['series.html']=('중부매일 보도 (2026년 4월·8월·11월)',[])
doc('series.html','기획·연재',f'한 번의 보도로 끝내지 않고 이어서 파고든 기획과 연재 {len(SR)}묶음, {sum(len(x[2]) for x in SR)}건입니다.',grp(SR),'2026년 4월, 8월, 11월에 보도한 회차만 실었습니다. 그 밖의 달에 실린 회차는 빠져 있습니다.')
# ---------- life
I=[('에너지바우처','부여','충남','복지','기초생활수급 세대 가운데 노인·영유아·장애인·임산부 등이 있는 세대','1인 세대 29만 5천200원, 4인 이상 세대 70만 1천300원(1년)','12월 31일까지. 다만 연말에 2~3일간 접수를 중단하므로 미리 신청','읍·면 행정복지센터, 복지로. 에너지바우처 통합 상담센터 1600-3190','2026-12-31','1518662'),
('노인일자리 참여자 모집','논산','충남','일자리','일하기를 원하는 논산 어르신(모집 인원 4천983명)','공익활동 등 노인일자리 참여','12월 28일까지','논산시 100세행복과','2026-12-28','1517768'),
('새해농업인 실용교육','보령','충남','교육','보령 농업인 3천 명','벼·고추, 쪽파, 취나물 등 8개 과정','12월 31일까지 신청, 2027년 1월 5~25일 교육','농업기술센터 041-930-7671','2026-12-31','1517845'),
('대천겨울바다사랑축제','보령','충남','축제·문화','누구나','불꽃쇼, 특별공연, 어린이 행사 등 21개 프로그램','12월 24~27일. 경관 조명은 2027년 1월 10일까지','보령머드테마파크·머드광장','2026-12-27','1518509'),
('오월드 겨울축제 레드매직','대전','대전','축제·문화','누구나','12월 할인 입장료 어른 1만 원, 자유이용권 2만 원','12월 31일까지. 축제 행사는 주말과 공휴일에 운영','대전 오월드 홈페이지','2026-12-31','1518093'),
('농어촌 기본소득','괴산','충북','복지','괴산군민','1인당 월 20만 원을 지역사랑상품권으로 지급','2027년 1월부터 신청','괴산군청','2027-12-31','1518668'),
('농어촌 기본소득','서천','충남','복지','신청일 전 30일 이상 서천에 주소를 두고 사는 주민','1인당 월 16만 원을 서천사랑상품권으로 지급','2027년 1월 신청, 2월 첫 지급','서천군청','2027-12-31','1518061'),
('농어촌 기본소득','금산','충남','복지','금산에 주민등록을 두고 사는 주민','1인당 월 15만 원을 금산사랑상품권으로 지급','2027년 1월 신청, 2월부터 지급','금산군청','2027-12-31','1518503'),
('대상포진 무료 예방접종','음성','충북','건강','1967년 12월 31일 이전에 태어난 음성군민','생백신 1회 무료. 이미 접종한 사람은 제외','2027년 1월 1일부터','지정 위탁의료기관, 신분증 지참','2027-12-31','1518053'),
('청년·여성 소상공인 대출','진천','충북','소상공인','진천군에 사업자등록을 한 소상공인 가운데 대표가 만 19~39세이거나 여성인 경우','최대 5천만 원, 이자 연 3% 이내 지원, 최장 5년','2027년 1월 18일부터','진천군 경제과','2027-12-31','1518302'),
('소상공인 특례보증','음성','충북','소상공인','음성군 소상공인','보증을 받아 최대 5천만 원 대출, 이자 연 3% 지원','2027년 1월 초 공고','충북신용보증재단, 보증드림 앱','2027-12-31','1518276'),
('제천 시티패스','제천','충북','축제·문화','다른 지역에서 온 관광객','관광지 2곳 이상 방문하면 제천화폐 2만 원','2026년 12월 23일~2027년 1월 30일','의림지, 배론성지 관광안내소 등 10곳','2027-01-30','1518773'),
('영동곶감축제','영동','충북','축제·문화','누구나','공연, 곶감 판매장, 빙어 잡기, 구워 먹기 체험','2027년 1월 22~24일','영동천 하상주차장','2027-01-24','1518741'),
('고3 저녁 급식비','대전','대전','교육','학교 저녁 급식을 신청한 대전의 고등학교 3학년','소득과 관계없이 한 끼 3천200원 지원','2027학년도부터','재학 중인 학교','2027-12-31','1518446')]
KW=['일자리','소상공인','복지','건강','교육','축제·문화']
def info(x):
    a=find(x[9]); t,g,s,k,who,what,when,ask,end=x[:9]; return f'<li class="cbm-i" data-s="{s}" data-k="{k}" data-end="{end}"><p class="cbm-tag"><b>{k}</b>{g}</p><h3>{t}</h3><dl><dt>대상</dt><dd>{who}</dd><dt>혜택</dt><dd>{what}</dd><dt>기간</dt><dd class="on">{when}</dd><dt>{"장소" if t.endswith("축제") else "배부처" if "시티패스" in t else "신청·문의"}</dt><dd>{ask}</dd></dl><a class="cbm-ia" href="{url(a["n"])}"><small>관련 기사</small>{e(a["t"])}</a></li>'
I.sort(key=lambda x:x[8]); chip=lambda g,vs:f'<div class="cbm-chips" data-cbm-filter="{g}"><button type="button" class="on" data-v="">전체</button>'+''.join(f'<button type="button" data-v="{v}">{v}</button>' for v in vs)+'</div>'
bi=[('괴산',20,'2027년 시작'),('단양',17,'2027년 시작'),('영동',16,'2027년 시작'),('서천',16,'2027년 시작'),('금산',15,'2027년 시작')]
BASE['life.html']=('기사가 나간 날',[])
doc('life.html','생활정보','지금 신청하거나 곧 이용할 수 있는 충청의 생활정보를 중부매일 기사와 함께 모았습니다.',chip('s',[s for s in SD if any(x[2]==s for x in I)])+chip('k',[k for k in KW if any(x[3]==k for x in I)])+f'<ul class="cbm-is">{"".join(map(info,I))}</ul><p class="cbm-empty" hidden>조건에 맞는 정보가 없습니다.</p><section class="cbm-box"><h3>{Y}년 새로 시작하는 농어촌 기본소득, 군마다 얼마나 다른가</h3><ul class="cbm-bi">'+''.join(f'<li><span>{full(a)}</span><em><i style="width:{b*5}%"></i></em><b>월 {b}만 원</b></li>' for a,b,c in bi)+f'</ul><p class="cbm-note">{Y}년에 새로 시작하는 5개 군의 주민 1인당 지급액입니다. 옥천군과 보은군, 청양군은 이미 시행하고 있습니다.</p></section>'+arts('1518668','1517603','1518503','1518061','1517752'),'기간과 금액은 기사가 나간 날을 기준으로 적었습니다. 신청 전에 해당 기관에 확인하십시오. 마감이 지난 정보는 자동으로 숨깁니다.')
# ---------- budget
won=lambda v:(f'{v//10000}조 {v%10000:,}억 원' if v%10000 else f'{v//10000}조 원') if v>=10000 else f'{v:,}억 원'
sg=sorted([n for n in B if P[n]['시도']!='대전' and n!='세종'],key=lambda n:-B[n]['1인당만원']); dj=sorted([n for n in B if P[n]['시도']=='대전'],key=lambda n:-B[n]['1인당만원'])+['세종']
br=lambda ns:[[rl(n),(won(B[n]['2027억'])+('<sup>*</sup>' if B[n]['상태']=='제출' else ''),B[n]['2027억']),(f'{B[n]["1인당만원"]:,}만 원',B[n]['1인당만원'])] for n in ns]
BASE['budget.html']=(f'{Y}년 본예산, 인구 {ASOF}',[('예산',f'각 시·군·구의 {Y}년 본예산 총액. 의회 의결 28곳, 의회 제출 3곳'),('주민 1인당 예산',f'예산을 행정안전부 주민등록 인구({ASOF})로 나눈 값')])
doc('budget.html',f'{Y}년 예산',f'충청 시·군·구의 {Y}년 예산과 주민 1인당 금액을 비교합니다.',f'<div class="cbm-kpi"><div><small>예산이 가장 큰 곳</small><b>청주시</b><span>{won(B["청주"]["2027억"])}</span></div><div><small>주민 1인당 예산이 가장 많은 군</small><b>{full(sg[0])}</b><span>{B[sg[0]]["1인당만원"]:,}만 원</span></div><div><small>대전 초등학교 급식 지원 단가</small><b>한 끼 4,107원</b><span>2026년보다 534원 인상</span></div></div><div class="cbm-2"><div><h3 class="cbm-h">시·군</h3>'+table(['지역',f'{Y}년 예산','주민 1인당'],br(sg),'항목 이름을 누르면 순서가 바뀝니다.')+'</div><div><h3 class="cbm-h">대전 자치구와 세종시</h3>'+table(['지역',f'{Y}년 예산','주민 1인당'],br(dj),'시·군과 맡은 일이 달라 따로 비교합니다.')+f'<section class="cbm-box"><h3>청주시 예산이 크게 늘어난 이유</h3><p>청주시의 {Y}년 예산은 2026년 본예산보다 약 59% 많습니다. SK하이닉스가 내는 지방소득세가 크게 늘었기 때문입니다.</p></section>'+arts('1516301','1518674','1518261','1518508','1516817','1518446')+'</div></div>',f'* 표시는 의회에 제출한 금액이고, 나머지는 의회가 의결한 금액입니다. 홍성군과 청양군은 기금을 뺀 금액이고, 대전 동구는 금액이 확인되면 추가합니다. 예산은 각 시·군·구가 발표한 2027년 본예산 총액이며 언론 보도로 확인했습니다. 인구는 행정안전부 주민등록 인구({ASOF}) 기준입니다.')
# ---------- population
r1=sorted(P,key=lambda n:-P[n]['y1']); rn=sorted(P,key=lambda n:-P[n]['n1']); up=sum(v['y1']>0 for v in P.values()); k4=lambda l,n,v,c='':f'<div class="{c}"><small>{l}</small><b>{nm(n)}</b><span>{v}</span></div>'
f2=lambda n:f'{pc(P[n]["y1"])} ({P[n]["n1"]:+,}명)'
BASE['population.html']=(f'행정안전부 주민등록 인구 {ASOF}',[('인구',f'행정안전부 주민등록 인구, {ASOF}'),('1년·5년 증감','2025년 11월, 2021년 11월과 비교'),('지도 경계','통계청 행정구역 경계')])
doc('population.html','인구',f'충청 32곳 가운데 1년 사이 인구가 늘어난 곳은 {up}곳입니다.',f'<div class="cbm-kpi k4">{k4("인구 증가율 1위",r1[0],f2(r1[0]))}{k4("증가 인원 1위",rn[0],f2(rn[0]))}{k4("인구 감소율 1위",r1[-1],f2(r1[-1]),"dn")}{k4("감소 인원 1위",rn[-1],f2(rn[-1]),"dn")}</div><div class="cbm-2 m"><div class="cbm-mb">{mapsvg()}{LEG}<p class="cbm-tip" aria-live="polite">지도에서 지역을 누르면 자세한 내용이 열립니다.</p></div><div>'+table(['지역','인구','1년 증감률','1년 증감 인원','5년 증감률'],[[rl(n),(f'{P[n]["2026"]:,}',P[n]['2026']),(f'<b class="{"up" if P[n]["y1"]>0 else "dn"}">{pc(P[n]["y1"])}</b>',P[n]['y1']),(f'{P[n]["n1"]:+,}',P[n]['n1']),(pc(P[n]['y5']),P[n]['y5'])] for n in r1],'항목 이름을 누르면 순서가 바뀝니다.')+'</div></div>'+arts('1518832','1517752','청주시, 신규 아파트 입주 발맞춰'),f'행정안전부 주민등록 인구, {ASOF} 기준. 1년 전은 2025년 11월, 5년 전은 2021년 11월입니다. 지도 경계는 통계청 자료입니다.')
# ---------- education, care, living
el={n:(S['초등학생수']['2026'][n]/S['초등학생수']['2021'][n]-1)*100 for n in P}; AS,CK='방과후학교 참여율(초등)','급식 조리인력 1명당 학생(초등)'; g=lambda k:cur(k)[0]; NB='수치가 높다고 꼭 좋은 것은 아닙니다. '
BASE['education.html']=('2026년',[('학급당 학생 수, 초등학생 수',f'국가통계포털, {cur("학급당학생수")[1]}년. 5년 변화는 2021년과 비교'),('방과후학교 참여율, 급식 조리인력, 급식 먹는 초등학생','학교알리미 공시, 2026년. 학교별 수치를 지역별로 합산')])
doc('education.html','교육',f'초등학생 수는 5년 사이 32곳 가운데 {sum(x<0 for x in el.values())}곳에서 줄었습니다.','<div class="cbm-cs">'+bars('학급당 학생 수(초등)',g('학급당학생수'),'명','2026년')+bars('초등학생 수 5년 변화',el,'%','2021~2026년',1,True,'','늘었거나 덜 줄어든 3곳','많이 줄어든 3곳')+bars('방과후학교 참여율(초등)',g(AS),'%','2026년')+bars('급식 조리인력 1명당 학생(초등)',g(CK),'명','2026년')+'</div>'+stats([('학급당 학생',g('학급당학생수'),'명',1,0),('초등학생 5년 변화',el,'%',1,1),('방과후학교 참여율',g(AS),'%',1,0),('조리인력 1명당 학생',g(CK),'명',1,0),('급식 먹는 초등학생',U,'명',0,0)],0)+arts('1518446','충북 초등생 2만2천명 여름방학','1516583'),NB+'학급과 학생 수는 국가통계포털, 방과후학교와 급식은 학교알리미 공시를 지역별로 합쳐 계산했습니다.')
BASE['care.html']=('2025년',[('의사, 병상',f'국가통계포털, {cur("의사수")[1]}년. 인구 1천 명당'),('어린이집',f'국가통계포털, {cur("보육시설")[1]}년. 0~5세 1천 명당'),('병원에 못 간 사람 비율',f'국가통계포털, {cur("미충족의료율")[1]}년. 표본조사')])
doc('care.html','의료와 돌봄','의사와 병상, 어린이집이 지역마다 얼마나 다른지 비교합니다.','<div class="cbm-cs">'+bars('인구 1천 명당 의사',g('의사수'),'명','2025년')+bars('인구 1천 명당 병상',g('병상수'),'개','2025년',1,False,'요양병원 병상이 많은 지역은 수치가 높게 나올 수 있습니다.')+bars('0~5세 1천 명당 어린이집',g('보육시설'),'곳','2025년',1,False,'아이가 적은 지역은 수치가 높게 나올 수 있습니다.')+bars('병원에 못 간 사람 비율',g('미충족의료율'),'%','2025년',1,False,'최근 1년 동안 병원에 가야 했지만 못 간 적이 있는 사람')+'</div>'+stats([('1천 명당 의사',g('의사수'),'명',1,0),('1천 명당 병상',g('병상수'),'개',1,0),('0~5세 1천 명당 어린이집',g('보육시설'),'곳',1,0),('병원에 못 간 사람 비율',g('미충족의료율'),'%',1,0)],0)+arts('단양군보건의료원 개원 2년','1518259','1518372'),NB+'국가통계포털 시·군·구 통계입니다. 병원에 못 간 사람 비율은 표본조사라 오차가 있습니다.')
BASE['living.html']=('2024~2025년',[('문화시설',f'국가통계포털, {cur("문화기반시설")[1]}년. 인구 10만 명당'),('빈집 비율',f'국가통계포털, {cur("빈집비율")[1]}년'),('청년 순이동률',f'국가통계포털, {cur("청년순이동률")[1]}년. 19~34세'),('65세 이상 인구 비율',f'국가통계포털, {cur("고령인구비율")[1]}년')])
doc('living.html','생활환경','문화시설과 빈집, 청년의 이동을 지역별로 비교합니다.','<div class="cbm-cs">'+bars('인구 10만 명당 문화시설',g('문화기반시설'),'곳','2024년',1,False,'인구가 적은 지역은 수치가 높게 나올 수 있습니다.')+bars('빈집 비율',g('빈집비율'),'%','2025년',1,False,'조사일에 비어 있던 집의 비율입니다. 입주를 앞둔 새 아파트도 포함합니다.')+bars('청년 순이동률(19~34세)',g('청년순이동률'),'%','2025년',1,True,'0보다 크면 들어온 청년이 나간 청년보다 많다는 뜻입니다.')+bars('65세 이상 인구 비율',g('고령인구비율'),'%','2025년')+'</div>'+stats([('10만 명당 문화시설',g('문화기반시설'),'곳',1,0),('빈집 비율',g('빈집비율'),'%',1,0),('청년 순이동률',g('청년순이동률'),'%',1,1),('65세 이상',g('고령인구비율'),'%',1,0)],0)+arts('1518283','아산시, 서부권 도서관·교육센터','1518243'),NB+'국가통계포털 시·군·구 통계입니다. 문화시설은 도서관, 박물관, 미술관, 문예회관 등입니다.')
# ---------- region
RA={}
exr=re.compile(r'쪽방촌|딥페이크|입건|행방|혼획|지지 선언|음주운전|삭감|예비후보|후보|화재|사고|부고|재판|기소|숨진|살해|파업|송치|사설|칼럼|e스포츠|당선|프로배구|프로농구|V리그|KBL|성추행|성폭행|혐의|의혹|부음|\[인사|\[행감|행정사무감사|흉기|실종|행방불명|수색|태업|깎여|불법|해광호|낙선|현수막|고발|압수|체육회장|검거|징역|선고|갈등|반발|폭행|학대|사망')
want=re.compile('인구|기본소득|예산|일자리|소상공인|학교|돌봄|의료원|보건소|축제|도서관|주택|아파트|귀농|청년|경로당|체육센터|국비')
for n in P:
    q=(full(n) if n in('예산','세종') or P[n]['시도']=='대전' else n); c=[x for x in A.values() if q in x['t'] and want.search(x['t']) and not exr.search(x['t']) and not(n in('서구','중구','동구') and '대전' not in x['t'])]
    if n=='예산': c=[x for x in c if '예산군' in x['t']]
    c=sorted(c,key=lambda x:(x.get('분류')!='보도자료',x['때']),reverse=True)[:4]
    if len(c)<3: c+=[x for x in sorted(A.values(),key=lambda x:x['때'],reverse=True) if q in x['t'] and x not in c and not exr.search(x['t']) and not re.search('공천|시장 |군수|구청장|의원|여야|특검|피해|스포츠|선수|감독|연승|경찰|구속|음주',x['t']) and x.get('분류') not in('인사','결혼','부고','포토뉴스','외부칼럼','내부칼럼') and not(n in('서구','중구','동구') and '대전' not in x['t']) and not(n=='예산' and '예산군' not in x['t'])][:3-len(c)]
    RA[n]=[x['n'] for x in c]
open(OUT+'/../충청변화지도-20261224/지역별-관련기사.txt','w',encoding='utf8').write('\n'.join(n+' | '+' / '.join(A[i]['t'][:46] for i in RA[n]) for n in P))
print('기사 없는 지역',[n for n in P if not RA[n]],{n:len(v) for n,v in RA.items() if len(v)<3})
def rank(v,n): return 1+sum(x>v[n] for x in v.values())
def rrow(t,k,u,d=1,s=False):
    v,y=cur(k); a=min(S[k]); f=lambda x:(z(f'{x:+.{d}f}') if s else f'{x:,.{d}f}')+u; return f'<tr><th scope="row">{t}</th><td><b>{f(v[n])}</b> <small>{y}년</small></td><td>{f(S[k][a][n])+f" <small>{a}년</small>" if a!=y else "-"}</td><td>{rank(v,n)}위</td></tr>'
TOT={'청주':('외국인을 포함한 총인구는 2026년 8월 말 89만 명을 넘었습니다(내국인 86만 215명, 외국인 2만 9,870명, 청주시 집계).','1511476'),'천안':('외국인을 포함한 총인구는 2026년 8월 24일 71만 54명입니다(천안시 집계).','1510267')}
GN={'청주':'내국인만 집계한 주민등록 인구입니다. 중부매일이 보도한 89만 명은 외국인 2만 9,870명을 더한 총인구(2026년 8월 말, 청주시 집계)입니다.','천안':'내국인만 집계한 주민등록 인구입니다. 중부매일이 보도한 71만 명은 외국인을 더한 총인구(2026년 8월 24일, 천안시 집계)입니다.'}
def med(v): a=sorted(v.values()); return (a[15]+a[16])/2
def expl(n):
    o=[]; r1=rank({k:x['y5'] for k,x in P.items()},n); y5=P[n]['y5']; d=P[n]['2026']-P[n]['2021']
    o.append(f'{nm(n)}의 주민등록 인구는 2021년 {P[n]["2021"]:,}명에서 {ASOF} {P[n]["2026"]:,}명으로 {abs(d):,}명 {"늘었습니다" if d>=0 else "줄었습니다"}. 5년 증감률은 32곳 가운데 {r1}위입니다.')
    b,by=cur('합계출산율'); a,ay=cur('고령인구비율'); mb,ma=med(b),med(a)
    o.append(f'합계출산율은 {b[n]:.2f}명으로 32곳 중앙값 {mb:.2f}명보다 {"높고" if b[n]>=mb else "낮고"}, 65세 이상 비율은 {a[n]:.1f}%로 중앙값 {ma:.1f}%보다 {"높습니다" if a[n]>=ma else "낮습니다"}.')
    m,my=cur('의사수'); c=g('청년순이동률'); mm=med(m)
    o.append(f'인구 1천 명당 의사는 {m[n]:.1f}명으로 중앙값 {mm:.1f}명보다 {"많습니다" if m[n]>=mm else "적습니다"}. 청년 인구는 {"들어온 사람이 더 많았습니다" if c[n]>0 else "나간 사람이 더 많았습니다" if c[n]<0 else "들어온 사람과 나간 사람이 같았습니다"}(순이동률 {z(f"{c[n]:+.1f}")}%).')
    if n in TOT: o.insert(1,TOT[n][0]+f' <a href="https://www.jbnews.com/news/articleView.html?idxno={TOT[n][1]}">관련 기사</a>')
    return '<div class="cbm-ex"><h3 class="cbm-h">한눈에 보기</h3>'+''.join(f'<p>{x}</p>' for x in o)+'<p class="cbm-exn">주민등록 인구는 내국인만 집계한 수치여서, 외국인을 포함한 총인구보다 적습니다.</p></div>'
def chart(n):
    ys=['2021','2025','2026']; v=[P[n][y] for y in ys]; lo=min(v)*0.97; hi=max(v); W,H=300,150
    bar=''.join(f'<rect x="{30+i*90}" y="{20+(H-50)*(1-(x-lo)/(hi-lo)):.1f}" width="56" height="{(H-50)*(x-lo)/(hi-lo)+2:.1f}" rx="3" class="{"b1" if i==2 else "b0"}"/><text x="{58+i*90}" y="{14+(H-50)*(1-(x-lo)/(hi-lo)):.1f}" text-anchor="middle">{x/10000:.1f}만</text><text x="{58+i*90}" y="{H-8}" text-anchor="middle">{y}년</text>' for i,(y,x) in enumerate(zip(ys,v)))
    a=f'<figure class="cbm-fg"><figcaption>주민등록 인구 추이 <span>차이가 보이도록 막대 아랫부분을 생략했습니다</span></figcaption><svg viewBox="0 0 {W} {H}" role="img" aria-label="{nm(n)} 인구 추이. 2021년 {v[0]:,}명, 2025년 {v[1]:,}명, 2026년 {v[2]:,}명">{bar}</svg><p class="cbm-fgn">{GN.get(n,"내국인만 집계한 주민등록 인구입니다. 외국인을 포함한 총인구는 이보다 많습니다.")}</p></figure>'
    K=[('합계출산율','합계출산율','명',2),('65세 이상','고령인구비율','%',1),('1천 명당 의사','의사수','명',1),('빈집 비율','빈집비율','%',1)]; row=''
    for i,(t,k,u,dd) in enumerate(K):
        d=g(k); mx=max(d.values()); y=18+i*33
        row+=f'<text x="0" y="{y+4}">{t}</text><rect x="92" y="{y-7}" width="{150*d[n]/mx:.1f}" height="9" rx="2" class="b1"/><text x="{96+150*d[n]/mx:.1f}" y="{y+2}">{d[n]:.{dd}f}{u}</text><rect x="92" y="{y+4}" width="{150*med(d)/mx:.1f}" height="9" rx="2" class="b0"/><text x="{96+150*med(d)/mx:.1f}" y="{y+13}">{med(d):.{dd}f}{u}</text>'
    b=f'<figure class="cbm-fg"><figcaption>32곳 중앙값과 비교 <span><i class="b1"></i>{full(n)} <i class="b0"></i>중앙값</span></figcaption><svg viewBox="0 0 {W} {H}" role="img" aria-label="{nm(n)}와 충청 32곳 중앙값의 합계출산율, 65세 이상 비율, 의사 수, 빈집 비율 비교">{row}</svg></figure>'
    return '<div class="cbm-fgs">'+a+b+'</div>'
sec=''
for n in sorted(P,key=full):
    li=[x for x in I if x[1]==n or (x[1]=='대전' and P[n]['시도']=='대전')]
    sec+=f'<section class="cbm-reg" id="{full(n)}" data-cbm-reg><h2>{nm(n)}</h2><div class="cbm-kpi"><div class="{"" if P[n]["y1"]>=0 else "dn"}"><small>주민등록 인구(내국인)</small><b>{P[n]["2026"]:,}명</b><span>1년 {pc(P[n]["y1"])} · 5년 {pc(P[n]["y5"])}</span></div>'+(f'<div><small>{Y}년 예산{"(제출액)" if B[n]["상태"]=="제출" else ""}</small><b>{won(B[n]["2027억"])}</b><span>주민 1인당 {B[n]["1인당만원"]:,}만 원</span></div>' if n in B else '')+f'<div><small>청년 순이동률</small><b>{z(f"{g("청년순이동률")[n]:+.1f}")}%</b><span>32곳 중 {rank(g("청년순이동률"),n)}위</span></div></div>'+expl(n)+chart(n)+(f'<h3 class="cbm-h">생활정보</h3><ul class="cbm-is">{"".join(map(info,li))}</ul>' if li else '')+'<div class="cbm-2"><div><h3 class="cbm-h">지역 지표</h3><div class="cbm-tw"><table class="cbm-t"><thead><tr><th scope="col">항목</th><th scope="col">최근</th><th scope="col">이전</th><th scope="col">32곳 중</th></tr></thead><tbody>'+rrow('합계출산율','합계출산율','명',2)+rrow('학급당 학생(초등)','학급당학생수','명')+rrow('방과후학교 참여율(초등)',AS,'%')+rrow('인구 1천 명당 의사','의사수','명')+rrow('인구 1천 명당 병상','병상수','개')+rrow('병원에 못 간 사람','미충족의료율','%')+rrow('10만 명당 문화시설','문화기반시설','곳')+rrow('빈집 비율','빈집비율','%')+rrow('65세 이상','고령인구비율','%')+'</tbody></table></div></div><div>'+(arts(*RA[n]) if RA[n] else '')+'</div></div></section>'
BASE['region.html']=(f'인구 {ASOF}, 지표 2024~2026년',[('인구',f'행정안전부 주민등록 인구, {ASOF}'),('예산',f'{Y}년 본예산'),('교육·의료·생활 지표','국가통계포털과 학교알리미. 연도는 각 분야 페이지에 표시')])
doc('region.html','우리 지역','시·군·구를 고르면 생활정보와 예산, 지역 지표, 관련 기사를 한눈에 볼 수 있습니다.',f'<div class="cbm-rmap" data-cbm-rmap><p class="cbm-rt">지도에서 지역을 누르거나 위에서 시·군·구를 고르십시오.</p>{mapsvg()}{LEG}</div>'+sec,NB+f'순위는 수치가 큰 순서입니다. 인구는 행정안전부({ASOF}), 지표는 국가통계포털과 학교알리미 자료입니다.')
# ---------- the two blocks
def top(v): return max(v,key=lambda n:v[n])
ro=[('1년 인구 증가율 1위',r1[0],pc(P[r1[0]]['y1']),'population.html'),('1년 증가 인원 1위',rn[0],f'{P[rn[0]]["n1"]:+,}명','population.html'),(f'{Y}년 주민 1인당 예산 1위',sg[0],f'{B[sg[0]]["1인당만원"]:,}만 원','budget.html'),('초등학생 5년 증가율 1위',top(el),pc(el[top(el)],1),'education.html'),('초등 방과후학교 참여율 1위',top(g(AS)),f'{max(g(AS).values()):.1f}%','education.html'),('인구 1천 명당 의사 1위',top(g('의사수')),f'{max(g("의사수").values()):.1f}명','care.html'),('청년 순이동률 1위',top(g('청년순이동률')),f'{max(g("청년순이동률").values()):+.1f}%','living.html'),('인구 10만 명당 문화시설 1위',top(g('문화기반시설')),f'{max(g("문화기반시설").values()):.1f}곳','living.html')]
for a,n,v,f in ro: print('돌림',a,nm(n),v)
roll='<div class="cbm-roll" data-cbm-roll><ul>'+''.join(f'<li{" class=on" if i==0 else ""} data-n="{nm(n)}"><a href="{f}"><small>{a}</small><b>{nm(n)}</b><em>{v}</em></a></li>' for i,(a,n,v,f) in enumerate(ro))+'</ul><button type="button" aria-label="자동 넘김 멈춤"></button></div>'
soon=[x for x in I if x[9] in('1518662','1518302','1518741')]
near=''.join(f'<li data-end="{x[8]}"><a href="life.html"><b>{x[1]} {x[0].replace(x[1],"").strip()}</b><span>{"12월 31일까지(연말 접수 중단)" if x[1]=="부여" else x[6].split(".")[0]}</span></a></li>' for x in soon)
home=f'''<!-- 첫 화면 「지역소식」 제목 아래: 충청 변화지도 입구 (폭 1180px) 시작 -->
<div class="cbm cbm-home">
<a class="cbm-hl-a" href="population.html"><small>충청 변화지도</small><strong>우리 지역은<br>얼마나 변했나</strong><span>충청 32곳의 인구와 {Y}년 예산, 생활정보를 <br>기사와 함께 비교합니다</span></a>
<div class="cbm-hm">{mapsvg(True,"dark")}<p class="cbm-cap">지도 색은 1년 인구 증감률입니다. 주황색은 증가, 회색은 감소입니다. <span class="cbm-asof">행정안전부 {ASOF} 기준 · 자료 갱신 {UPD}</span></p></div>
<div class="cbm-hr">{roll}{pick}<ul>{"".join(f'<li><a href="{f}">{t}</a></li>' for f,t,_ in MENU)}</ul></div>
</div>
<!-- 충청 변화지도 입구 끝 -->'''
mob=f'''<!-- 모바일 첫 화면 「중부매일TV」 위: 충청 변화지도 (지도만) 시작 -->
<div class="cbm cbm-mob">
<h2><a href="population.html">충청 변화지도</a></h2>
{mapsvg(True,"dark")}
<p class="cbm-cap">지도 색은 1년 인구 증감률입니다. 주황색은 증가, 회색은 감소입니다. <span class="cbm-asof">행정안전부 {ASOF} 기준 · 자료 갱신 {UPD}</span></p>
</div>
<!-- 모바일 충청 변화지도 끝 -->'''
cat=f'''<!-- 충청 카테고리 기사 목록 위: 충청 변화지도 영역 (폭 840px, 정치 카테고리의 list-top 자리) 시작 -->
<div class="cbm cbm-cat">
<div class="cbm-ch"><div><h2>충청 변화지도</h2><p>충청 32곳의 변화와 생활정보를 기사와 함께 봅니다</p></div>{pick}</div>
<div class="cbm-cb"><div class="cbm-cm">{mapsvg()}{roll}{LEG}<p class="cbm-asof2">행정안전부 {ASOF} 기준 · 자료 갱신 {UPD}</p></div>
<div class="cbm-cr"><ul class="cbm-menu">{"".join(f'<li><a href="{f}"><b>{t}</b><span>{d}</span></a></li>' for f,t,d in MENU)}</ul><div class="cbm-near"><h3>지금 챙길 생활정보</h3><ul>{near}</ul></div></div></div>
</div>
<!-- 충청 변화지도 영역 끝 -->'''
wrap=lambda b,w,t:f'<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>{t}</title>\n<link rel="stylesheet" href="cbmap.css">\n<style>body{{margin:0;font-family:"Noto Sans KR","Malgun Gothic",sans-serif}}main{{max-width:{w}px;margin:24px auto;padding:0 16px;box-sizing:content-box}}</style>\n</head>\n<body>\n<main>\n{b}\n</main>\n{JS("")}\n</body>\n</html>\n'
inc=lambda b:re.sub(r'href="((?:issues|together|series|life|budget|population|education|care|living|region)\.html)',r'href="/cbmap/\1',b)
open(OUT+'/include-home.html','w',encoding='utf8').write(inc(home).replace('<!-- 충청 변화지도 입구 끝 -->',JS('/cbmap/')+'\n<!-- 충청 변화지도 입구 끝 -->')+'\n'); open(OUT+'/include-category.html','w',encoding='utf8').write(inc(cat).replace('<!-- 충청 변화지도 영역 끝 -->',JS('/cbmap/')+'\n<!-- 충청 변화지도 영역 끝 -->')+'\n')
fup=f'''<!-- 「정정 및 반론 보도」 기사 목록 위: 반론·후속보도 시작 -->
<div class="cbm cbm-fup">
<h2>반론·후속보도</h2>
<p class="cbm-fd">비판이나 의혹이 제기된 쪽의 답변과 보도 뒤에 달라진 일, 바로잡은 기록을 모았습니다.</p>
<div class="cbm-how"><h3>반론이나 정정을 요청하는 방법</h3><p>중부매일 윤리강령은 「독자에게 반론 등 의견 개진의 기회를 주며 이를 기사에 반영하도록 노력한다」(제6조)고 정하고 있습니다. 보도와 관련한 반론과 정정 요청은 고충처리인이 접수합니다.</p><ul><li><a href="https://www.jbnews.com/com/complaint-1.html">고충처리인 안내</a><span>전화 070-7204-0632, 우편, 팩스, 이메일</span></li><li><a href="https://www.jbnews.com/com/bp.html">불편신고</a><span>온라인 접수</span></li><li><a href="https://www.jbnews.com/com/com-7.html">윤리강령</a><span>반론권과 정정 원칙</span></li></ul></div>
{FUP}
<p class="cbm-src">{FUPN}</p>
</div>
<!-- 반론·후속보도 끝 -->'''
art='''<!-- 기사 화면 본문 아래: 충청 변화지도 연결 시작 -->
<div style="margin:24px 0;padding:16px 18px;border:1px solid #e5e5e5;border-left:4px solid #e8730c;border-radius:6px;font-size:15px;line-height:1.6">
<strong style="display:block;font-size:16px;margin-bottom:4px">충청 변화지도</strong>
<span style="color:#555">우리 지역의 인구, 예산, 교육, 의료 지표와 관련 기사를 지도에서 볼 수 있습니다.</span>
<div style="margin-top:8px"><a href="/cbmap/region.html" style="color:#b85300;text-decoration:underline;margin-right:14px">우리 지역 보기</a><a href="/cbmap/issues.html" style="color:#b85300;text-decoration:underline;margin-right:14px">충청 쟁점</a><a href="/cbmap/together.html" style="color:#b85300;text-decoration:underline;margin-right:14px">함께 사는 충청</a><a href="/cbmap/series.html" style="color:#b85300;text-decoration:underline">기획·연재</a></div>
</div>
<!-- 충청 변화지도 연결 끝 -->'''
open(OUT+'/include-article.html','w',encoding='utf8').write(art+'\n')
open(OUT+'/include-followup.html','w',encoding='utf8').write(inc(fup)+'\n'); open(OUT+'/preview-followup.html','w',encoding='utf8').write(wrap(fup,840,'정정 및 반론 보도 상단'))
open(OUT+'/include-home-mobile.html','w',encoding='utf8').write(inc(mob)+'\n'); open(OUT+'/preview-home-mobile.html','w',encoding='utf8').write(wrap(mob,390,'모바일 첫 화면 지도'))
open(OUT+'/preview-home.html','w',encoding='utf8').write(wrap(home,1180,'첫 화면 지역소식 입구')); open(OUT+'/preview-category.html','w',encoding='utf8').write(wrap(cat,840,'충청 카테고리 상단 영역'))
import shutil; shutil.copy('scripts/cbmap-src.css',OUT+'/cbmap.css')
print('map',H,sum(map(len,PATH.values())),'files',sorted(os.listdir(OUT)))
