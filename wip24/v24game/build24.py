# v24（遊戲）：base = v24base/index.html，輸出 v24game/index.html；[GAME] v24 區塊在 g24.js
s=open('../v24base/index.html').read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt,(old[:90],s.count(old))
    s=s.replace(old,new)
rep("const GAME_VERSION='23';","const GAME_VERSION='24';")
blk=open('g24.js').read()
rep("/* ================= menu wiring ================= */",blk+"\n/* ================= menu wiring ================= */")
open('index.html','w').write(s)
print('ok',len(s))
