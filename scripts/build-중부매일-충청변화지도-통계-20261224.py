# turns raw regional tables from the national statistics portal into one file of 32 Chungcheong cities and counties. usage: python <this> <raw.json> <out.json>
import json,re,sys
K=json.load(open(sys.argv[1],encoding='utf8')); P=json.load(open('docs/보고/충청변화지도-20261224/인구-32곳-202611.json',encoding='utf8')); OUT=json.load(open('docs/보고/충청변화지도-20261224/생활통계-32곳.json',encoding='utf8'))
CB='제천 단양 충주 음성 진천 괴산 증평 청주 보은 옥천 영동'.split(); CN='당진 서산 태안 아산 천안 예산 홍성 보령 청양 공주 서천 부여 논산 계룡 금산'.split(); DJ=['유성구','대덕구','서구','중구','동구']
want={'학급당학생수':r'초등','사설학원수':'천명당','초등학생수':'학생수','합계출산율':r'^합계출산율','문화기반시설':'십만명당','보육시설':'천명당','병상수':'천명당','의사수':'천명당','미충족의료율':'미충족','고령인구비율':'비율','노인여가시설':'천명당','빈집비율':'비율','청년순이동률':'순이동률','재정자립도':'개편후'}
def key(c,n):
    if n[:-1] in CB+CN and n[-1] in '시군': return n[:-1]
    if n.startswith('세종'): return '세종'
    if n in DJ and (c.startswith('25') or c.startswith('006')) : return n
R={}
for n,w in want.items():
    ys=sorted({r['PRD_DE'] for r in K[n]}); v={y:{} for y in ys}
    for r in K[n]:
        if not re.search(w,r['ITM_NM']): continue
        if n=='청년순이동률' and r.get('C2_NM')!='청년순이동률(19~34세)': continue
        k=key(r['C1'],r['C1_NM'])
        if k and re.match(r'^-?[\d.]+$',str(r['DT'] or '')): v[r['PRD_DE']].setdefault(k,float(r['DT']))
    R[n]=v; print(n,{y:len(v[y]) for y in ys},'옥천',[v[y].get('옥천') for y in ys],'유성구',[v[y].get('유성구') for y in ys],'세종',[v[y].get('세종') for y in ys],'빠짐',[a for a in P if a not in v[ys[-1]]])
for n in ('방과후학교 참여율(초등)','급식 조리인력 1명당 학생(초등)'): R[n]={'2026':OUT[n]['값']}
json.dump(R,open(sys.argv[2],'w',encoding='utf8'),ensure_ascii=False,indent=0)
