# 比較兩個 perf_all.js 結果（draw calls 每個取樣點的差）
import json,sys,os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work','hq2_shots','perf')
a=json.load(open(os.path.join(P,sys.argv[1]+'.json')));b=json.load(open(os.path.join(P,sys.argv[2]+'.json')))
for k in a:
  if k not in b:continue
  x=a[k]['calls'];y=b[k]['calls'];d=[j-i for i,j in zip(x,y)]
  print(k.ljust(10),'avg',a[k]['callsAvg'],b[k]['callsAvg'],'diff',d,'tris',a[k]['trisAvg'],b[k]['trisAvg'])
