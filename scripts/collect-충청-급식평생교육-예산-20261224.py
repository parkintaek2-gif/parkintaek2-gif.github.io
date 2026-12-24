# school meal and lifelong learning budgets of Chungcheong cities and counties, by project, from the local finance portal (lofin365). usage: python <this> <out.json> [yyyymmdd]
import urllib.request,urllib.parse,json,sys,time
day=sys.argv[2] if len(sys.argv)>2 else '20261130'; out=[]
def g(**p):
    u='https://www.lofin365.go.kr/lf/hub/QWGJK?'+urllib.parse.urlencode(dict(Type='json',fyr=day[:4],exe_ymd=day,**p)); time.sleep(.6)
    return json.loads(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read().decode('utf8'))
for sido in ('3000000','3600000','4300000','4400000'):
    for w in ('급식','평생교육','평생학습'):
        i=1; n=0
        while True:
            j=g(wa_laf_cd=sido,dbiz_nm=w,pIndex=i,pSize=100)
            if 'QWGJK' not in j: print(sido,w,j['RESULT'][0]['CODE']); break
            tot=j['QWGJK'][0]['head'][0]['list_total_count']; r=j['QWGJK'][1]['row']; out+=[dict(x,찾은말=w) for x in r]; n+=len(r); i+=1
            if n>=tot or not r: print(sido,w,tot,n); break
json.dump(out,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False)
