# 충청 변화지도를 ND CMS 「html소스추가」에 넣을 파일로 만든다 (2026-12-30, 서버에 파일을 올리지 않는 방식)
# 사용: python scripts/build-cbmap-cms.py   원본: docs/보고/충청변화지도-html   결과: docs/보고/충청변화지도-CMS용
import re,os,json,gzip,sys,html
sys.stdout.reconfigure(encoding='utf-8')
S='docs/보고/충청변화지도-html/'; O='docs/보고/충청변화지도-CMS용/'; os.makedirs(O,exist_ok=True); LIM=60000
R=lambda f:open(S+f,encoding='utf-8').read(); TOP=['issues','together','series','life','budget','population','education','care','living']
LIST='/news/articleList.html?sc_section_code=S1N32&amp;view_type=sm'
# ---- 지도 경로 단순화: 이웃한 시·군과 경계가 벌어지지 않게 모두 같은 규칙(점 간격)으로 줄인다
def rdp(p,eps):
    if len(p)<3: return p
    (x1,y1),(x2,y2)=p[0],p[-1]; L=((x2-x1)**2+(y2-y1)**2)**.5 or 1e-9; m,k=0,0
    for i in range(1,len(p)-1):
        d=abs((x2-x1)*(y1-p[i][1])-(x1-p[i][0])*(y2-y1))/L if L>1e-6 else ((p[i][0]-x1)**2+(p[i][1]-y1)**2)**.5
        if d>m: m,k=d,i
    return rdp(p[:k+1],eps)[:-1]+rdp(p[k:],eps) if m>eps else [p[0],p[-1]]
def shrink(svg):
    rings=[]; raw=re.findall(r' d="([^"]+)"',svg); cnt={}
    P=[[[tuple(map(int,q.split())) for q in r.split('L')] for r in d.strip('Z').replace('Z','').split('M') if r] for d in raw]
    for d in P:
        for r in d:
            for q in set(r): cnt[q]=cnt.get(q,0)+1
    # 세 곳 이상이 만나는 점은 고정점으로 남긴다. 같은 구간은 방향과 무관하게 같은 결과가 나온다
    memo={}
    def seg(a):
        k=tuple(a); r=tuple(reversed(a))
        if r<k: return list(reversed(seg(list(r))))
        if k not in memo: memo[k]=rdp(a,1.6)
        return memo[k]
    own={}
    for i,d in enumerate(P):
        for r in d:
            for q in r: own.setdefault(q,set()).add(i)
    out=[]
    for i,d in enumerate(P):
        s=''
        for r in d:
            r=r[:-1] if r[0]==r[-1] else r; n=len(r); fx=[j for j in range(n) if own[r[j]]!=own[r[j-1]] or own[r[j]]!=own[r[(j+1)%n]] and len(own[r[j]])>1 or len(own[r[j]])>2]
            if len(fx)<2: far=max(range(n),key=lambda j:(r[j][0]-r[0][0])**2+(r[j][1]-r[0][1])**2); fx=sorted({0,far}|set(fx))
            q=[]
            for a,b in zip(fx,fx[1:]+[fx[0]+n]): q+=seg([r[j%n] for j in range(a,b+1)])[:-1]
            if len(q)<3: q=r
            x,y=q[0]; s+=f'M{x} {y}l'; 
            t=''
            for u,v in q[1:]: t+=(' ' if t and u-x>=0 else '')+f'{u-x}'+(' ' if v-y>=0 else '')+f'{v-y}'; x,y=u,v
            s+=t+'z'
        out.append(s)
    it=iter(out); return re.sub(r' d="[^"]+"',lambda m:f' d="{next(it)}"',svg)
def link(h,mobile=False):
    h=h.replace('https://www.jbnews.com/news/','/news/').replace('https://www.jbnews.com/','/'); 
    h=re.sub(r'href="(?:/cbmap/)?region\.html#([^"]+)"',lambda m:f'href="{{B}}#cbm-{m[1]}"',h); h=re.sub(r'href="(?:/cbmap/)?region\.html"','href="{B}#cbm-map"',h)
    return re.sub(r'href="(?:/cbmap/)?('+'|'.join(TOP)+r')\.html(?:#[^"]*)?"',lambda m:f'href="{{B}}#cbm-{m[1]}"',h)
mini=lambda h:re.sub(r'>\s*\n\s*<','><',re.sub(r'<!--[\s\S]*?-->','',h)).strip()
def minmap(h): return re.sub(r'<svg class="cbm-map[\s\S]*?</svg>',lambda m:shrink(m[0]),h)
css=R('cbmap.css'); css=re.sub(r'/\*[\s\S]*?\*/','',css); css=re.sub(r'\s*([{};,>])\s*',r'\1',css); css=re.sub(r':\s+',':',css); css=re.sub(r'\s+',' ',css).replace(';}','}').strip()
css+='.cbm-view .cbm-page{max-width:none;margin:0;padding:0}.cbm-view .cbm-nav{overflow:visible}.cbm-view .cbm-nav ul{display:flex!important;flex-wrap:wrap!important;width:auto!important;min-width:0!important}.cbm-view .cbm-nav a{padding-left:14px!important;padding-right:14px!important}.cbm-back{display:inline-block;margin:0 0 14px;padding:8px 14px;border:1px solid #ccc;border-radius:4px;font-size:15px;color:#222;background:#fff;text-decoration:none}.cbm-cat [data-cbm-main][hidden],.cbm-view[hidden]{display:none}'
css=css.replace('html.cbm','.cbm')
js=open('scripts/cbmap-src.js',encoding='utf-8').read()
js=re.sub(r"  var regs = document\.querySelectorAll[\s\S]*?\n  }\n(?=\}\)\(\);)",'',js); assert 'data-cbm-reg]' not in js
js=js.replace("  var base = '__BASE__';\n",'').replace("location.href = base + 'region.html#' + encodeURIComponent(s.value);","location.href = L + '#cbm-' + encodeURIComponent(s.value);")
i=js.index("  var each ="); core=js[i:js.rindex('})();')].replace('/* 충청 변화지도 - 중부매일 */','')
core=re.sub(r'\n\s+','\n',core)
BASE="var L='"+LIST.replace('&amp;','&')+"';\n"
# 2026-12-30 사장님 「좌우」 여백: 휴대전화에서 PC용 화면을 열면 화면 폭(1180)과 본문 폭이 같아 여백이 0이다. 폭을 1260으로 넓혀 좌우 40씩 남긴다
WIDE="var vp=document.querySelector('meta[name=viewport]');if(vp&&/^width=1180$/.test(vp.content))vp.content='width=1260';\n"
home_js="<script>(function(){"+BASE+WIDE+core+"})();</script>"
# 목록 상자: 충청 카테고리(1차 섹션 S1N32)에서만 연다. 주소의 # 뒤 값은 미리 만든 이름과 같을 때만 쓴다
cat_js="<script>(function(){"+BASE+WIDE+"""var box=document.querySelector('.cbm-cat');if(!box||new URLSearchParams(location.search).get('sc_section_code')!=='S1N32')return;box.style.display='';
function run(){"""+core+"""}
var main=box.querySelector('[data-cbm-main]'),view=box.querySelector('.cbm-view');
function part(k){var hit=null;Array.prototype.forEach.call(document.querySelectorAll('template[data-cbm-k]'),function(t){if(t.getAttribute('data-cbm-k')===k)hit=t;});return hit;}
var first=true;
function open(e){var k='';try{k=decodeURIComponent(location.hash.replace(/^#cbm-/,''));}catch(x){}
if(location.hash&&!/^#cbm-/.test(location.hash))return;
var t=/^#cbm-/.test(location.hash)&&k!=='map'?part(k):null;view.textContent='';
if(t){view.appendChild(document.importNode(t.content,true));run();}
main.hidden=!!t;view.hidden=!t;if(/^#cbm-/.test(location.hash))window.scrollTo(0,Math.max(0,box.getBoundingClientRect().top+window.pageYOffset-120));}
function start(){run();open();window.addEventListener('hashchange',open);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();</script>"""
B0=lambda h,b:h.replace('{B}',b)
# ---- 첫 화면
def strip(h): return re.sub(r'<script[\s\S]*?</script>','',h)
open_=lambda f:minmap(link(strip(R(f))))
W=lambda f,h:(open(O+f,'w',encoding='utf-8',newline='\n').write(h),print(f'{f:28}{len(h.encode())/1024:7.1f}KB  gz {len(gzip.compress(h.encode()))/1024:5.1f}KB',' ⚠ 60KB 넘음' if len(h.encode())>LIM else ''))
st='<style>'+css+'</style>'
W('1-PC첫화면.html',st+B0(mini(open_('include-home.html')),LIST)+home_js)
W('2-모바일첫화면.html',st+B0(mini(open_('include-home-mobile.html')),LIST)+home_js)
c=mini(open_('include-category.html')); a=c.index('<div class="cbm-cb">'); c=c[:a]+'<div data-cbm-main>'+c[a:]; assert c.endswith('</div></div>') or c.endswith('</div>'); c=c[:-6]+'</div><div class="cbm-view" hidden></div></div>'
c=c.replace('<div class="cbm cbm-cat">','<div class="cbm cbm-cat" id="cbm-top" style="display:none">',1)
W('3-충청목록-1.html',st+B0(c,'')+'\x00JS\x00')
# ---- 주제와 지역
parts=[]
back='<a class="cbm-back" href="#cbm-map">변화지도로 돌아가기</a>'
for t in TOP:
    h=R(t+'.html'); a=h.index('<div class="cbm cbm-page">')+len('<div class="cbm cbm-page">'); b=h.index('<!-- 충청 변화지도 본문 끝') if '<!-- 충청 변화지도 본문 끝' in h else h.index('<script'); b=h.rindex('</div>',0,b)
    x=re.sub(r'<p class="cbm-crumb">[\s\S]*?</p>','',strip(h[a:b])); x=re.sub(r'<label class="cbm-pick">[\s\S]*?</label>','',x)
    x=re.sub(r'<div class="cbm-mb">[\s\S]*?</p></div>','',x) if 'cbm-map' in x else x; assert 'cbm-map' not in x,t
    x=x.replace('class="cbm-2 m"','class="cbm-1"'); parts.append((t,'<div class="cbm-page">'+back+mini(B0(link(x),''))+'</div>'))
h=R('region.html')
seg=re.split(r'<section class="cbm-reg" id="([^"]+)" data-cbm-reg>',h[:h.index('<div class="cbm-srcb">')]); regs=[(n,x[:x.rindex('</section>')]) for n,x in zip(seg[1::2],seg[2::2])]; print('지역',len(regs)); assert len(regs)==32
SRC=re.search(r'<p class="cbm-src">([\s\S]*?)</p>',h)[1]
for n,x in regs:
    x=re.sub(r'<div class="cbm-fgs">[\s\S]*?</figure></div>','',x); assert '<svg' not in x and '관련 기사' in x and x.count('<div')==x.count('</div>'),n
    parts.append((n,'<div class="cbm-page"><div class="cbm-reg on">'+back+mini(B0(link(x),''))+'<p class="cbm-src">'+SRC+'</p></div></div>'))
no=re.search(r'<div class="cbm-src[\s\S]*?</div>|<p class="cbm-src[\s\S]*?</p>',h); print('지역 자료 안내',bool(no))
box,k=[],2; cur=''
def flush():
    global cur,k
    if cur: W(f'3-충청목록-{k}.html',cur); k+=1; cur=''
for n,x in parts:
    # template 안의 # 만 있는 자리 번호 링크는 같은 화면 안에서 움직인다
    t=f'<template data-cbm-k="{n}">{x}</template>'
    if len((cur+t).encode())>LIM-500: flush()
    cur+=t
flush()
f=O+'3-충청목록-1.html'; h=open(f,encoding='utf-8').read().replace('\x00JS\x00',''); W('3-충청목록-1.html',h+cat_js)
print('상자 수',k-1,'전체 gz',round(sum(len(gzip.compress(open(O+x,'rb').read())) for x in os.listdir(O) if x.startswith('3-'))/1024,1),'KB')
W('4-PC기사화면-좌우간격.html','<script>(function(){'+WIDE.replace('\n','')+'})();</script>')
