# ساخت نقشه SVG از GeoJSON استان‌های ایران (geoBoundaries ADM1، مجوز CC BY 4.0)
# ساده‌سازی بدون شکاف: مختصات روی شبکه‌ی ثابت گرد می‌شوند تا مرز مشترک استان‌ها یکسان بماند.
import json, math, os
G=json.load(open(os.path.join(os.path.dirname(__file__),'source','geoBoundaries-IRN-ADM1_simplified.geojson'),encoding='utf-8'))
FA={"tehran":"تهران","khuzestan":"خوزستان","sistan-baluchestan":"سیستان و بلوچستان","kerman":"کرمان","gilan":"گیلان","east-azerbaijan":"آذربایجان شرقی","west-azerbaijan":"آذربایجان غربی","ardabil":"اردبیل","zanjan":"زنجان","kurdistan":"کردستان","kermanshah":"کرمانشاه","ilam":"ایلام","lorestan":"لرستان","hamadan":"همدان","markazi":"مرکزی","qazvin":"قزوین","alborz":"البرز","mazandaran":"مازندران","golestan":"گلستان","north-khorasan":"خراسان شمالی","razavi-khorasan":"خراسان رضوی","south-khorasan":"خراسان جنوبی","semnan":"سمنان","qom":"قم","isfahan":"اصفهان","yazd":"یزد","chaharmahal":"چهارمحال و بختیاری","kohgiluyeh":"کهگیلویه و بویراحمد","fars":"فارس","bushehr":"بوشهر","hormozgan":"هرمزگان"}
EN={"Sistan and Baluchestan":"sistan-baluchestan","Chaharmahal and Bakhtiari":"chaharmahal","Kohgiluyeh and Boyer-Ahmad":"kohgiluyeh","Razavi Khorasan":"razavi-khorasan"}
def pid(n):
    n=n.strip(); return EN.get(n) or n.lower().replace(' ','-')
allp=[c for f in G['features'] for poly in (f['geometry']['coordinates'] if f['geometry']['type']=='MultiPolygon' else [f['geometry']['coordinates']]) for r in poly for c in r]
lo0=min(c[0] for c in allp); lo1=max(c[0] for c in allp); la0=min(c[1] for c in allp); la1=max(c[1] for c in allp)
k=math.cos(math.radians((la0+la1)/2)); S=min(660/((lo1-lo0)*k),600/(la1-la0))
GR=1.6; sn=lambda v:round(v/GR)*GR
pj=lambda c:(sn((c[0]-lo0)*k*S+20),sn((la1-c[1])*S+20))
area=lambda r:abs(sum(r[i][0]*r[(i+1)%len(r)][1]-r[(i+1)%len(r)][0]*r[i][1] for i in range(len(r))))/2
prov={}
for f in G['features']:
    i=pid(f['properties']['shapeName']); geo=f['geometry']
    for poly in (geo['coordinates'] if geo['type']=='MultiPolygon' else [geo['coordinates']]):
        for ri,ring in enumerate(poly):
            r=[]
            for c in ring[:-1]:
                p=pj(c)
                if not r or r[-1]!=p: r.append(p)
            if len(r)>2 and r[0]==r[-1]: r.pop()
            if len(r)>=3 and area(r)>(6 if ri==0 else 12): prov.setdefault(i,[]).append(r)
miss=[i for i in FA if i not in prov]; extra=[i for i in prov if i not in FA]
print('missing',miss,'extra',extra)
fm=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
out=[]
for i in FA:
    d=''.join('M'+'L'.join(f'{fm(x)},{fm(y)}' for x,y in r)+'Z' for r in prov.get(i,[]))
    out.append(f'<path class="iran-province" data-id="{i}" data-name="{FA[i]}" fill-rule="evenodd" d="{d}"/>')
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 640" role="img" aria-label="نقشه تعاملی استان‌های ایران"><g id="iran-provinces">'+''.join(out)+'</g></svg>'
open(os.path.join(os.path.dirname(__file__),'..','assets','svg','iran-map.svg'),'w',encoding='utf-8').write(svg)
print(len(prov),'provinces',sum(len(r) for v in prov.values() for r in v),'rings',sum(len(x) for v in prov.values() for r in v for x in [r]),'pts',len(svg)//1024,'KB')
print('scale bbox w,h', (lo1-lo0)*k*S, (la1-la0)*S)
