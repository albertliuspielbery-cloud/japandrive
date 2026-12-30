# 1.9 整合：各段落照規定順序排好、每段只留一份（跑完各組的 inject.py 之後跑這支）
#   python3 tools/m19/order19.py        重排並寫回 index.html
#   python3 tools/m19/order19.py check  只檢查，不寫
import os,re,sys
D=os.path.dirname(os.path.abspath(__file__));IDX=os.path.join(D,'..','..','index.html')
ORDER=['START','AMB','RATE','TRIP','GND','BLD','REF','SURF','ANI','RAIL','ASO','DEMO','TIPS']   # 全部在 [1.8.1-FLICK] 前面
K='/* ===== [1.8.1-FLICK] '
def main(chk):
    s=open(IDX,encoding='utf8').read();tags=re.findall(r'/\* ===== \[1\.9-([A-Z]+)\](?! end)',s);ends=re.findall(r'/\* ===== \[1\.9-([A-Z]+)\] end ===== \*/',s)
    assert tags==ends,('開頭和結尾對不上',tags,ends);assert len(set(tags))==len(tags),('有段落重複',tags);assert not set(tags)-set(ORDER),('不認得的段落',set(tags)-set(ORDER))
    want=[t for t in ORDER if t in tags]
    if chk:assert tags==want,('順序不對',tags,want);print('ok 1.9 順序',tags);return
    blk={};o=s
    for t in tags:
        a=o.index('/* ===== [1.9-%s]'%t);e='/* ===== [1.9-%s] end ===== */'%t;b=o.index(e)+len(e);b+=o[b:b+1]=='\n';blk[t]=o[a:b].rstrip('\n')+'\n';o=o[:a]+o[b:]
    i=o.index(K);assert not o.startswith(K+'end',i);o=o[:i]+''.join(blk[t] for t in want)+o[i:]
    open(IDX,'w',encoding='utf8').write(o);print('ok 1.9 順序',want,len(o))
main(sys.argv[1:]==['check'])
