# [1.9-ANI] 小動物：狐狸（キタキツネ／ホンドギツネ）、貓。同一個做法，數字各自給
from lib import *
L=lin
def beast(n,g):
    m=Model(n);J=m.joint;J('root',None,0,g['hip'][0]+.02,g['hip'][1]+.02);J('spine','root',0,g['hip'][0]+.03,g['hip'][1]*.35);J('chest','spine',0,g['sh'][0]+.03,g['sh'][1]-.08);na,nb=g['neck'];J('neck1','chest',0,na[0],na[1]);J('neck2','neck1',0,(na[0]+nb[0])/2+.01,(na[1]+nb[1])/2)
    HA=math.radians(g['HD']);HO=(0,nb[0],nb[1]);H=lambda t,h,x=0:(x,HO[1]+t*math.sin(HA)+h*math.cos(HA),HO[2]+t*math.cos(HA)-h*math.sin(HA));m.H=H;m.HA=HA
    J('head','neck2',*H(.0,-.008));J('jaw','head',*H(g['hl']*.25,-.02));m.joints('ear','head',*H(*g['ear'][0]));T=g['tail'];J('tail1','root',0,*T[1][:2]);J('tail2','tail1',0,*T[len(T)//2-1][:2]);J('tail3','tail2',0,*T[len(T)*3//4][:2])
    x=g['x']
    for k,p,q in(('fa','chest','sh'),('fb','fa','el'),('fc','fb','wr'),('fd','fc','fp')):m.joints(k,p,x,*g[q])
    for k,p,q in(('ha','root','hip'),('hb','ha','kn'),('hc','hb','hk'),('hd','hc','hp')):m.joints(k,p,x,*g[q])
    m.lo((0,0,0),0,g['trunk'],[(g['hip'][1],'root'),(g['hip'][1]*.4,'spine'),(.0,'spine'),(g['sh'][1]-.03,'chest')],k=0,tag='trunk')
    r=g['r'];P3=lambda q,dx=0:(x+dx,g[q][0],g[q][1])
    m.rc(P3('sh',-.004),P3('el'),r*2.1,r*1.55,'fa',sx=.7,k=r*2.2,tag='upperarm');m.rc(P3('el'),P3('wr'),r*1.45,r*.95,'fb',sx=.85,k=r*1.4,tag='leg');m.rc(P3('wr'),(x,g['fp'][0]+.006,g['fp'][1]-.006),r*.95,r*.92,'fc',k=r,tag='leg');m.el((x,r*.78,g['fp'][1]+r*.7),(r*1.12,r*.85,r*1.75),'fd',k=r*.6,tag='leg')
    m.rc(P3('hip',-.006),P3('kn'),r*3.6,r*2.4,'ha',sx=.72,k=r*2.6,tag='thigh');m.rc(P3('kn'),P3('hk'),r*2.0,r*.95,'hb',sx=.8,k=r*1.8,tag='shank');m.rc(P3('hk'),(x,g['hp'][0]+.006,g['hp'][1]-.006),r*.98,r*.88,'hc',k=r,tag='leg');m.el((x,r*.78,g['hp'][1]+r*.7),(r*1.10,r*.85,r*1.7),'hd',k=r*.6,tag='leg')
    m.rc((0,na[0],na[1]-.02),(0,nb[0]-.004,nb[1]-.008),g['nr'][0],g['nr'][1],'neck1',k=g['nr'][0]*.7,mir=0,tag='neck');m.lo(HO,HA,g['head'],'head',k=g['nr'][1]*.5,tag='head')
    for a in g.get('cheek',[]):m.el(H(*a[0]),a[1],'head',p=-HA,k=.014,tag='cheek')
    # 尾巴（狐狸蓬、貓細）
    for i in range(len(T)-1):m.rc((0,)+T[i][:2],(0,)+T[i+1][:2],T[i][2],T[i+1][2],'root' if i==0 else 'tail1' if i<len(T)//2-1 else 'tail2' if i<len(T)*3//4 else 'tail3',mir=0,k=.02,tag='tail%d'%i)
    m.eye=[onskin(m,H(*g['eye'][0]),g['eye'][1]*g.get('ei',.32)),g['eye'][1]]
    f=g['fz']
    def disp(P):
        x,y,z=P.T;a=fbm(np.c_[x*60,y*42+z*16,z*36-y*12],3)-.5;t=(z-HO[2])*math.cos(HA)+(y-HO[1])*math.sin(HA);return a*f*(1-smooth(.0,.03,t))*smooth(.06,.16,y)
    m.disp=disp;m.dn=.5;return m
def finish(m,g,colf,v,targets,nt,seed):
    P=Part();H=m.H;e,r=m.eye;d=g['ear']
    for sg in(1,-1):
        s='L' if sg>0 else 'R';mi=lambda p:(p[0]*sg,p[1],p[2]);fw=np.array([sg*.45,math.sin(m.HA)*.5+.1,.85]);fw/=np.linalg.norm(fw)
        def iris(u):a=u@fw;return L('#040302') if a>.86 else L(g['iris']) if a>.35 else L('#140c08')
        P.ball(mi(e),(r*.9,r,r),None,'head',12,8,gl=1.,imp=6.,cf=iris);P.ear(mi(H(*d[0])),mi(d[1]),mi(d[2]),d[3],d[4],d[5],L(d[6]),L(d[7]),'ear'+s,nu=4,nt=4,th=.0025,imp=14.,tri=1)
    O=np.array(H(0,0));loc=lambda V:((V[:,2]-O[2])*math.cos(m.HA)+(V[:,1]-O[1])*math.sin(m.HA),-(V[:,2]-O[2])*math.sin(m.HA)+(V[:,1]-O[1])*math.cos(m.HA))
    cf=lambda V,N,A:colf(m,V,N,*loc(V))
    def mat(V,N):t,h=loc(V);return (V[:,2]>O[2])*smooth(g['hl']*.93,g['hl']*.97,t)*smooth(-.016,-.010,h)*.8,np.c_[smooth(g['sh'][0]*.75,g['sh'][0]*.5,V[:,1]),np.zeros(len(V))]
    imp=lambda V:1.+1.3*smooth(O[2]-.01,O[2]+.03,V[:,2])+.3*smooth(.12,.05,V[:,1])
    D=assemble(m,P,v,g['lo'],g['hi'],cf,imp,mat,targets,g['sc'],.0026,soft=.008,colw=.05)
    if nt:D=tufts(D,m,nt,lambda V:smooth(.12,.18,V[:,1])*(1-smooth(-.02,.0,loc(V)[0])*(V[:,2]>O[2]-.05)),lambda Q:np.full(len(Q),.024),lambda Q:np.c_[Q[:,0]*0,-.4+Q[:,0]*0,-1+Q[:,0]*0],seed=seed,lift=.34,wd=.8,sc=.4)
    return D
def fox(v=.0045,targets=(2300,800,240)):
    g=dict(HD=-14,hl=.158,x=.050,r=.0125,nr=(.066,.052),fz=.014,sc=.42,iris='#7a4d18',lo=(-.16,-.02,-.72),hi=(.16,.62,.50),
      sh=(.300,.185),el=(.215,.120),wr=(.095,.148),fp=(.022,.158),hip=(.325,-.190),kn=(.222,-.108),hk=(.112,-.246),hp=(.022,-.222),neck=((.345,.185),(.452,.262)),
      trunk=[(-.275,.375,.30,.34,.015,2,2),(-.262,.400,.268,.335,.045,2,2),(-.215,.418,.245,.33,.072,2,2),(-.14,.418,.238,.325,.080,2,2),(-.04,.410,.222,.31,.083,2,2.1),(.06,.412,.202,.30,.084,1.9,2.1),(.14,.422,.198,.305,.080,1.8,2),(.20,.415,.222,.315,.066,1.9,2),(.235,.385,.262,.322,.040,2,2),(.25,.35,.30,.325,.012,2,2)],
      head=[(-.035,.020,-.022,0,.026,2,2),(-.012,.042,-.040,0,.047,2,2),(.018,.045,-.046,0,.052,2.1,2),(.045,.038,-.044,-.002,.046,2.1,2),(.068,.026,-.038,-.006,.033,2.2,2),(.095,.014,-.032,-.008,.0215,2.2,2),(.125,.008,-.027,-.009,.0165,2.2,2),(.148,.004,-.023,-.009,.0135,2.2,2),(.158,-.003,-.016,-.009,.006,2,2)],
      cheek=[((.012,-.020,.034),(.028,.026,.032))],eye=[(.050,.014),.0085],ear=[(-.008,.012,.026),(.32,.92,-.06),(.40,-.05,1),.100,.032,.004,'#1c1614','#d9cdbb'],
      tail=[(.385,-.235,.026),(.372,-.290,.034),(.335,-.365,.050),(.285,-.445,.060),(.235,-.525,.058),(.198,-.595,.044),(.178,-.645,.020)])
    m=beast('fox',g);T=np.array([t[:2] for t in g['tail']])
    OR,OD,WH,BK,GR=L('#9c5626'),L('#7a3f1c'),L('#ece4d6'),L('#1d1613'),L('#8d8175')
    def col(m,V,N,t,h):
        x,y,z=V.T;ax=np.abs(x);hd=smooth(-.02,.02,t)*(z>.24);n=fbm(np.c_[x*60,y*42+z*16,z*36-y*12],3)
        c=lerp(OR,OD,(smooth(.2,.9,N[:,1])*.6)[:,None]);c=lerp(c,WH,(smooth(-.25,-.8,N[:,1])*smooth(.36,.24,y)*smooth(.12,.18,y)*(z>-.24))[:,None]);c=lerp(c,WH,(smooth(.12,.20,z)*smooth(.40,.33,y)*smooth(.20,.26,y)*smooth(.055,.030,ax)*(1-hd)*(N[:,2]>-.2))[:,None])
        lg=smooth(.185,.120,y)*(z>-.30);c=lerp(c,BK,lg[:,None]);tz=smooth(-.255,-.30,z);c=lerp(c,lerp(OR,GR,.35),(tz*.6)[:,None]);c=lerp(c,WH,smooth(-.560,-.595,z-.25*(y-.21))[:,None])
        wm=hd*np.maximum(smooth(-.012,-.022,h+.10*np.maximum(0,.05-t)),smooth(.012,.020,ax)*smooth(.055,.075,t)*smooth(.012,.0,h)*.9);c=lerp(c,WH,wm[:,None]);ns=hd*smooth(.146,.152,t)*smooth(-.017,-.011,h);c=lerp(c,BK*.5,ns[:,None])
        e=np.linalg.norm(np.c_[ax,y,z]-np.array(m.eye[0]),axis=1);c=lerp(c,BK,(smooth(.0155,.0105,e)*.85)[:,None]);return np.clip(c*(.72+.56*n)[:,None],0,1)
    return finish(m,g,col,v,targets,120,3)
def cat(v=.0032,targets=(2100,700,220)):
    g=dict(HD=-6,hl=.076,x=.030,r=.0085,nr=(.036,.032),fz=.004,sc=.3,iris='#7c7a30',ei=.52,lo=(-.10,-.02,-.36),hi=(.10,.44,.28),
      sh=(.185,.110),el=(.130,.070),wr=(.055,.088),fp=(.014,.094),hip=(.198,-.115),kn=(.132,-.062),hk=(.066,-.142),hp=(.014,-.126),neck=((.215,.112),(.272,.158)),
      trunk=[(-.165,.225,.175,.20,.010,2,2),(-.155,.240,.158,.20,.030,2,2),(-.125,.250,.146,.198,.044,2,2),(-.07,.246,.136,.19,.049,2,2.1),(.0,.240,.124,.182,.050,2,2.1),(.06,.244,.118,.180,.048,1.9,2),(.10,.248,.122,.184,.043,1.8,2),(.13,.240,.140,.19,.032,2,2),(.148,.215,.165,.19,.010,2,2)],
      head=[(-.034,.016,-.020,0,.022,2,2),(-.016,.034,-.032,0,.037,2,2),(.008,.040,-.036,0,.044,2,2),(.030,.036,-.035,-.002,.041,2.1,2),(.048,.022,-.032,-.006,.032,2.2,2),(.062,.010,-.028,-.009,.022,2.2,2),(.072,.002,-.022,-.010,.013,2.2,2),(.077,-.004,-.016,-.010,.005,2,2)],
      cheek=[((.050,-.017,.011),(.013,.010,.012))],eye=[(.0455,.008),.0088],ear=[(-.004,.008,.021),(.34,.92,.02),(.22,-.05,1),.062,.026,.003,'#6b5138','#c79c8a'],
      tail=[(.232,-.140,.012),(.240,-.172,.0115),(.262,-.215,.0105),(.300,-.245,.0100),(.345,-.258,.0095),(.385,-.250,.0085),(.408,-.232,.0050)])
    m=beast('cat',g);B1,B2,WH,ST,PK=L('#8f7150'),L('#6d543a'),L('#e9e1d3'),L('#33261b'),L('#b87468')
    def col(m,V,N,t,h):
        x,y,z=V.T;ax=np.abs(x);hd=smooth(-.02,.01,t)*(z>.13);n=fbm(np.c_[x*90,y*60,z*60],3)
        c=lerp(B1,B2,(smooth(.2,.9,N[:,1])*.7)[:,None]);w=np.sin(z*150+6*fbm(np.c_[x*14,y*14,z*8],2)*2.4+y*24);c=lerp(c,ST,(smooth(.35,.85,w)*smooth(.13,.17,y)*(1-hd)*.75)[:,None]);c=lerp(c,ST,(smooth(.3,.8,np.sin(y*230+2*n))*smooth(.15,.12,y)*.45)[:,None])
        c=lerp(c,ST,(hd*smooth(.3,.8,np.sin(ax*330))*smooth(.012,.024,h)*smooth(.045,.02,t)*.7)[:,None])
        c=lerp(c,WH,(smooth(-.3,-.8,N[:,1])*smooth(.19,.15,y)*smooth(.06,.10,y)*(z<.15))[:,None]);c=lerp(c,WH,(smooth(.10,.13,z)*smooth(.225,.20,y)*smooth(.10,.13,y)*(1-hd)*(N[:,2]>0))[:,None]);c=lerp(c,WH,smooth(.030,.018,y)[:,None])
        c=lerp(c,WH,(hd*smooth(.044,.054,t)*smooth(.002,-.006,h))[:,None]);c=lerp(c,WH,(hd*smooth(-.016,-.024,h))[:,None]);c=lerp(c,PK,(hd*smooth(.068,.072,t)*smooth(-.010,-.004,h)*smooth(.010,.007,ax))[:,None])
        e=np.linalg.norm(np.c_[ax,y,z]-np.array(m.eye[0]),axis=1);c=lerp(c,ST,(smooth(.0135,.0100,e)*.8)[:,None]);tz=(z<-.16)*smooth(.24,.26,y);c=lerp(c,ST,(tz*smooth(.2,.7,np.sin(y*190))*.7+smooth(.385,.40,y)*(z<-.16)*.9)[:,None]);return np.clip(c*(.80+.40*n)[:,None],0,1)
    return finish(m,g,col,v,targets,0,4)
MODELS={'fox':('fox',fox),'cat':('cat',cat)}
if __name__=='__main__':
    import sys
    for k,f,s in(('fox',fox,1.),('cat',cat,.62)):
        D=f();print(k,len(D['V']),[len(q) for q in D['lods']],D['V'].min(0).round(3),D['V'].max(0).round(3));y=.27*s;c=[(90,4,4*s,(0,y,-.08*s),15),(38,8,4*s,(0,y,-.05*s),15),(150,10,4*s,(0,y,-.05*s),15)]
        hc=np.array(D['J']['head']);M=pose(D,k,[dict(nk=0,hd=0)]+[dict(ph=q/4,am=1,g=0) for q in(0,1)]+[dict(ph=q/4,am=1,g=2,S=1.35*s) for q in(1,3)])
        ims=[view(D,M[0],q) for q in c]+[view(D,M[0],(28,6,1.5*s,(0,hc[1],hc[2]+.04*s),13))]+[view(D,M[1],c[0]),view(D,M[2],c[0],1),view(D,M[3],c[0]),view(D,M[4],c[0])];sheet(ims,2).save(TMP+'/%s.png'%k)
