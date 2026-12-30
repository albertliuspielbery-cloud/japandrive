# [2.0-SPEED] 動到舊段落的地方（只有這些；都是「同樣的程式切成可以中途停的小段」或一行接法，畫出來一樣）。跑一次就好，重跑不會重複改。
#   ① r19Bake 開頭一行：SP20.on 時改用 sp20Bake
#   ② 四張大貼圖（s2Tex0、bldS2Tex、v25Tex、bldV25Tex）：改成 function*，每畫完一格 yield 一次；原本的名字還在，一次跑完
import os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
def body(s,a,b):
    i=s.index(a);return i,s.index(b,i)
def gen(s,name,args,end,pat,sync,inner=None):
    if 'function* '+name+'G(' in s:return s,False
    a='function '+name+'('+args+'){';assert s.count(a)==1,name;i,j=body(s,a,end);f=s[i:j];n0=f.count('yield;')
    f=f.replace(a,'function* '+name+'G('+args+'){',1);f=re.sub(pat,lambda m:m.group(1)+'yield;'+m.group(2),f,flags=re.M)
    if inner:f=inner(f)
    return s[:i]+f+'// [2.0-SPEED] 可以分段畫（選單閒的時候先畫）；直接呼叫＝把剩下的一次畫完\n'+sync+'\n'+s[j:],f.count('yield;')-n0
def go(p):
    s=o=open(p,encoding='utf8').read();log=[]
    a='function r19Bake(){const t0=performance.now(),R=REF19'
    if a in s:s=s.replace(a,'function r19Bake(){if(SP20.on)return sp20Bake();const t0=performance.now(),R=REF19');log.append('r19Bake')
    if 'function s2Tex0(){const JP' in s:s,n=gen(s,'s2Tex0','','/* ---------- 材質：雙面',r'^( )((?:at|clr)\()','function s2Tex0(){sp20Run("s2",s2Tex0G);}');log.append('s2Tex0 %s'%n)
    if 'function bldS2Tex(){' in s and 'function* bldS2TexG' not in s:s,n=gen(s,'bldS2Tex','','const bS2R=',r'^( )(at\()','function bldS2Tex(){sp20Run("bs2",bldS2TexG);}');log.append('bldS2Tex %s'%n)
    if 'function bldV25Tex(t){' in s and 'function* bldV25TexG' not in s:s,n=gen(s,'bldV25Tex','t','function bldBump()',r'^( {1,2})(at\()','function bldV25Tex(t){sp20Run("bv25",()=>bldV25TexG(t));}');s=s.replace('function* bldV25TexG(t){if(!t||t.bld)return;t.bld=1;','function* bldV25TexG(t){if(!t||t.bld)return;').replace(' t.d.needsUpdate=t.e.needsUpdate=true;}\n// [2.0-SPEED]',' t.bld=1;t.d.needsUpdate=t.e.needsUpdate=true;}\n// [2.0-SPEED]');log.append('bldV25Tex %s（做完才記 t.bld）'%n)
    if 'function v25Tex(){if(V25_TEX)' in s and 'function* v25TexG' not in s:
        def inner(f):
            assert f.count('const mk=(N,mode)=>{')==1;f=f.replace('const mk=(N,mode)=>{','const mk=function*(N,mode){')
            assert f.count("V25_TEX={d:mk(1024,'d'),e:mk(512,'e')};")==1;return f.replace("V25_TEX={d:mk(1024,'d'),e:mk(512,'e')};","{const d=yield* mk(1024,'d'),e=yield* mk(512,'e');V25_TEX={d,e};}")
        s,n=gen(s,'v25Tex','','function v25Mat()',r'^( {2,3})(cell\()','function v25Tex(){return V25_TEX||sp20Run("v25",v25TexG);}',inner);log.append('v25Tex %s'%n)
    if s!=o:open(p,'w',encoding='utf8').write(s)
    print(p,log)
for p in['index.html','tools/ref19/ref.js','tools/bld19/bld.js','tools/street2/street2.js']:go(os.path.join(R,p))
