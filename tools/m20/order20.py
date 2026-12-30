# 1.9.2 整合：2.0 的段落照規定順序排好、每段一份，放在 [1.8.1-FLICK] 前面（跑完各組 inject.py 之後跑）
#   python3 tools/m20/order20.py        重排並寫回
#   python3 tools/m20/order20.py check  只檢查
import os,re,sys
D=os.path.dirname(os.path.abspath(__file__));IDX=os.path.join(D,'..','..','index.html')
ORDER=['RULE','ETC','SPEED','LOAD']   # LOAD 要包在最外層
K='/* ===== [1.8.1-FLICK] '
def main(chk):
    s=open(IDX,encoding='utf8').read();tags=re.findall(r'/\* ===== \[2\.0-([A-Z]+)\](?! end)',s);ends=re.findall(r'/\* ===== \[2\.0-([A-Z]+)\] end ===== \*/',s)
    assert tags==ends,('開頭和結尾對不上',tags,ends);assert len(set(tags))==len(tags),('有段落重複',tags);assert not set(tags)-set(ORDER),('不認得',set(tags)-set(ORDER))
    want=[t for t in ORDER if t in tags]
    if chk:assert tags==want,('順序不對',tags,want);print('ok 2.0 順序',tags);return
    blk={};o=s
    for t in tags:
        a=o.index('/* ===== [2.0-%s]'%t);e='/* ===== [2.0-%s] end ===== */'%t;b=o.index(e)+len(e);b+=o[b:b+1]=='\n';blk[t]=o[a:b].rstrip('\n')+'\n';o=o[:a]+o[b:]
    i=o.index(K);assert not o.startswith(K+'end',i);o=o[:i]+''.join(blk[t] for t in want)+o[i:]
    open(IDX,'w',encoding='utf8').write(o);print('ok 2.0 順序',want,len(o))
main(sys.argv[1:]==['check'])
