# [1.9-ANI] 日本獼猴：四腳走（quad）、坐著（sit）；臉和屁股紅色、灰褐色蓬毛、短尾巴
from lib import *
L=lin
def head(m,P,O,HD,neckb):   # O＝頭中心、HD＝臉朝下的角度；t 往臉、h 往頭頂
    HA=math.radians(HD);H=lambda t,h,x=0:(x,O[1]+t*math.sin(HA)+h*math.cos(HA),O[2]+t*math.cos(HA)-h*math.sin(HA));m.H=H;m.HA=HA;m.O=O
    m.joint('head',neckb,*H(-.045,-.030));m.joint('jaw','head',*H(.0,-.02))
    m.el(H(-.012,.012),(.066,.063,.070),'head',p=-HA,k=0.0 if not m.p else .035,mir=0,tag='skull')
    m.el(H(-.004,-.020,.052),(.028,.050,.040),'head',p=-HA,k=.03,tag='ruff')                    # 臉頰蓬毛
    m.el(H(.046,.026,.021),(.026,.010,.016),'head',p=-HA,k=.014,tag='brow')                    # 眉骨
    m.rc(H(.030,-.012),H(.076,-.026),.036,.0255,'head',sx=1.0,k=.022,mir=0,tag='muz')            # 口鼻（短）
    m.el(H(.077,-.042),(.020,.013,.018),'head',p=-HA,k=.012,mir=0,tag='chin')
    m.rc(H(.052,.016),H(.089,-.012),.0085,.0095,'head',k=.010,mir=0,tag='nose')
    m.el(H(.0535,.010,.0205),(.0145,.0105,.0075),'head',p=-HA,k=.008,op=1,tag='socket')
    m.el(H(.0975,-.0150,.0052),(.0032,.0030,.004),'head',p=-HA,k=.003,op=1,tag='nostril')
    m.eye=[(H(.0455,.0098,.0205)),.0098]
def furdisp(m,O,HA,sc=1.):
    def disp(P):
        x,y,z=P.T;q=np.c_[x*34,y*24+z*10,z*24-y*8];a=fbm(q,3)-.5;t=(z-O[2])*math.cos(HA)+(y-O[1])*math.sin(HA);face=smooth(.030,.048,t)*(np.linalg.norm(P*[1,1,1]-np.array(O),axis=1)<.11);return a*.017*(1-face)*smooth(.02,.09,y)*sc
    m.disp=disp;m.dn=.5
COL=dict(back='#756553',side='#877662',belly='#a39583',crown='#6b5c4a',leg='#6f6152',hand='#3d3129',face='#a24c42',fdk='#74322b',fl='#b5665a',butt='#a8564c',ruff='#a39480')
def paint(m,V,N,A,sit):
    C={k:L(v) for k,v in COL.items()};x,y,z=V.T;ax=np.abs(x);O=m.O;HA=m.HA;t=(z-O[2])*math.cos(HA)+(y-O[1])*math.sin(HA);h=-(z-O[2])*math.sin(HA)+(y-O[1])*math.cos(HA);r=np.linalg.norm(V-np.array(O),axis=1);hd=smooth(.115,.095,r)
    n=fbm(np.c_[x*34,y*24+z*10,z*24-y*8],3);n2=noise(V*[150,60,60])
    c=lerp(C['belly'],C['side'],smooth(-.65,-.05,N[:,1])[:,None]);c=lerp(c,C['back'],(smooth(.1,.8,N[:,1])*(0 if sit else 1)+(smooth(.1,-.7,N[:,2]) if sit else 0))[:,None])
    if sit:c=lerp(c,C['belly'],(smooth(.15,.75,N[:,2])*smooth(.07,.04,ax)*smooth(.08,.14,y)*(1-hd))[:,None])
    _,E=m.sdf(V,True);tg=m.tag;d=lambda *k:np.min([E[:,i] for i in range(len(tg)) if tg[i] in k],0);lg=smooth(.012,.0,d('fore','shank'))*smooth(.012,.03,d('trunk'));c=lerp(c,C['leg'],lg[:,None]*.8)
    hn=smooth(.008,.001,d('hand'));c=lerp(c,C['hand'],hn[:,None]);c=c*(.66+.66*n)[:,None]*(.9+.2*n2)[:,None]
    # 頭：頭頂深、臉頰淺，臉紅色裸皮
    c2=lerp(C['ruff'],C['crown'],smooth(-.03,.035,h)[:,None])*(.72+.56*n)[:,None];c=lerp(c,c2,hd[:,None])
    fe=np.hypot(ax/np.where(h>-.012,.0425,.0445),(h+.012)/np.where(h>-.012,.045,.070));fm=np.maximum(hd*smooth(1.06,.93,fe+.10*(n-.5))*smooth(.020,.032,t),hd*smooth(.052,.062,t)*smooth(.045,.036,ax)*smooth(-.066,-.056,h));f=lerp(C['face'],C['fl'],(smooth(.018,.004,ax)*smooth(-.02,.02,h)*.55+smooth(.03,.0,ax)*smooth(-.02,-.03,h)*.35)[:,None])
    es=np.hypot((ax-.0205)/.0165,(h-.0105)/.0115);f=lerp(f,C['fdk'],(smooth(1.15,.75,es)*.85)[:,None]);f=lerp(f,C['fdk']*.6,(smooth(.0035,.001,np.abs(h+.0335+.10*ax*ax/.03))*smooth(.030,.022,ax)*smooth(.055,.062,t))[:,None])
    nd=np.linalg.norm(np.c_[ax,y,z]-np.array(m.H(.0975,-.0150,.0055)),axis=1);f=lerp(f,L('#2a0f0c'),smooth(.0052,.0030,nd)[:,None]);f=lerp(f,C['fdk'],(smooth(.042,.050,fe*.045)*.35)[:,None]);c=lerp(c,f*(.92+.16*n2)[:,None],fm[:,None])
    bu=smooth(.010,.002,d('butt'))*(1-hd);c=lerp(c,C['butt'],bu[:,None]);m.skin=np.clip(fm+bu+hn*.7,0,1);return np.clip(c,0,1)
def common(m,P,sit,lo,hi,v,targets):
    H=m.H;e,r=m.eye
    for sg in(1,-1):
        fw=np.array([sg*.16,math.sin(m.HA)+.05,math.cos(m.HA)]);fw/=np.linalg.norm(fw)
        def iris(u):a=u@fw;return L('#050302') if a>.88 else L('#6b4218') if a>.45 else L('#1c0f0a')
        P.ball((e[0]*sg,e[1],e[2]),(r*.95,r*.92,r*.9),None,'head',12,9,gl=1.,imp=7.,rot=rotm(math.pi/2+m.HA*-1+.05),cf=None if 0 else (lambda u,R=rotm(math.pi/2+m.HA*-1+.05):iris(R@u)))
        s='L' if sg>0 else 'R';P.ear((H(-.012,.002,.060)[0]*sg,)+H(-.012,.002,.060)[1:],(sg*.80,.42,-.25),(sg*.35,-.1,1),.030,.0165,.007,L('#8a6a5a'),L('#b27a68'),'head',nu=4,nt=4,pw=.9,root=.8,th=.003,imp=1.6)
    def imp(V):r=np.linalg.norm(V-np.array(m.O),axis=1);t=(V[:,2]-m.O[2])*math.cos(m.HA)+(V[:,1]-m.O[1])*math.sin(m.HA);return 1.+.6*smooth(.12,.10,r)+1.7*smooth(.10,.085,r)*smooth(.018,.035,t)+.25*smooth(.05,.02,V[:,1])
    cf=lambda V,N,A:paint(m,V,N,A,sit)
    def mat(V,N):return m.skin*.30,np.c_[smooth(.30,.20,V[:,1])*(0 if sit else 1)+(.8 if sit else 0),np.zeros(len(V))]
    D=assemble(m,P,v,lo,hi,cf,imp,mat,targets,.35,.0028,soft=.009,colw=.05)
    fl=(lambda Q:np.c_[Q[:,0]*0,-np.ones(len(Q)),-.35*np.ones(len(Q))]) if sit else (lambda Q:np.c_[Q[:,0]*0,-.7-.5*smooth(.3,.15,Q[:,1]),-.8*smooth(.12,.3,Q[:,1])])
    O=np.array(m.O);mk=lambda Q:smooth(.05,.10,Q[:,1])*(1-smooth(.02,.03,(Q[:,2]-O[2])*math.cos(m.HA)+(Q[:,1]-O[1])*math.sin(m.HA))*(np.linalg.norm(Q-O,axis=1)<.12))*(1+1.5*(np.linalg.norm(Q-O,axis=1)<.10))
    return tufts(D,m,200,mk,lambda Q:np.full(len(Q),.024),fl,seed=11,lift=.34,wd=.8,sc=.4)
def hand(m,x,z0,z1,bone,w,toe):   # 手掌／腳掌＋手指
    m.rc((x,.016,z0),(x,.0145,z1),w*.80,w,bone,sx=1.25,k=.012,tag='hand')
    for i in range(4):e=(i-1.5)*w*.62;m.rc((x+e*1.2,.0125,z1+w*.5),(x+e*1.45,.0085,z1+w*.5+toe),.0070,.0058,bone,k=.006,tag='hand')
    m.rc((x-w*.9*np.sign(x),.012,z0+w*.6),(x-w*1.7*np.sign(x),.009,z0+w*1.6),.0068,.0055,bone,k=.006,tag='hand')
def quad(v=.0042,targets=(2700,950,260)):
    m=Model('macaque');P=Part();J=m.joint;J('root',None,0,.375,-.17);J('spine','root',0,.385,-.06);J('chest','spine',0,.370,.07);J('neck1','chest',0,.385,.135);J('neck2','neck1',0,.400,.165)
    T=[(-.280,.395,.325,.36,.02,2,2),(-.266,.432,.288,.355,.066,2,2),(-.225,.464,.252,.35,.098,2,2),(-.165,.480,.242,.352,.113,2,2.1),(-.09,.482,.238,.35,.117,2,2.2),(-.01,.477,.236,.345,.117,2,2.2),(.06,.478,.242,.345,.112,1.9,2.1),(.115,.480,.258,.350,.101,1.9,2),(.155,.462,.292,.360,.076,2,2),(.185,.44,.32,.37,.045,2,2),(.20,.41,.35,.375,.015,2,2)]
    m.lo((0,0,0),0,T,[(-.13,'root'),(-.05,'spine'),(.0,'spine'),(.09,'chest')],k=0,tag='trunk')
    m.rc((0,.392,.125),(0,.428,.205),.074,.064,'neck1',k=.05,mir=0,tag='neck')
    fx,hx=.072,.078
    for n,p,y,z in(('fa','chest',.375,.125),('fb','fa',.235,.085),('fc','fb',.050,.122),('fd','fc',.018,.160)):m.joints(n,p,fx,y,z)
    for n,p,y,z in(('ha','root',.370,-.175),('hb','ha',.225,-.105),('hc','hb',.055,-.205),('hd','hc',.018,-.125)):m.joints(n,p,hx,y,z)
    m.rc((.060,.390,.105),(.070,.330,.130),.040,.042,'chest',sx=.8,k=.04,tag='trunk');m.rc((.074,.350,.120),(.074,.245,.088),.046,.036,'fa',sx=.85,k=.035,tag='fore');m.rc((.074,.232,.086),(fx,.070,.120),.036,.0205,'fb',sx=.9,k=.022,tag='fore');m.el((fx,.040,.128),(.016,.022,.018),'fc',k=.014,tag='hand')
    m.rc((.066,.365,-.170),(.082,.245,-.115),.066,.046,'ha',sx=.80,k=.045,tag='shank');m.rc((.084,.225,-.108),(hx,.085,-.190),.046,.0235,'hb',sx=.85,k=.03,tag='shank');m.el((hx,.045,-.205),(.017,.026,.021),'hc',k=.016,tag='hand')
    hand(m,fx,.128,.158,'fd',.0175,.026);hand(m,hx,-.200,-.125,'hd',.0165,.026)
    m.el((.024,.365,-.262),(.019,.026,.015),'root',k=.012,tag='butt');J('tail1','root',0,.420,-.245);m.rc((0,.425,-.245),(0,.415,-.300),.021,.017,'root',mir=0,k=.02,tag='trunk');m.rc((0,.415,-.300),(0,.385,-.325),.0165,.010,'tail1',mir=0,k=.012,tag='trunk')
    head(m,P,(0,.468,.242),-16,'neck2');furdisp(m,m.O,m.HA);return common(m,P,False,(-.17,-.02,-.36),(.17,.60,.40),v,targets)
def sit(v=.0042,targets=(2700,950,260)):
    m=Model('macaqueS');P=Part();J=m.joint;J('root',None,0,.10,-.06);J('spine','root',0,.20,-.055);J('chest','spine',0,.31,-.02);J('neck1','chest',0,.385,.020);J('neck2','neck1',0,.405,.035)
    # 身體直立、有點駝背；截面沿著往上的軸（角度 80°）
    A=math.radians(83);T=[(-.012,.030,-.030,0,.028,2,2),(.012,.070,-.066,0,.066,2,2),(.045,.100,-.096,0,.096,2,2),(.085,.112,-.108,0,.109,2.1,2.1),(.14,.110,-.108,0,.110,2.1,2.1),(.22,.100,-.092,0,.104,2,2),(.29,.090,-.075,.0,.098,2,2),(.34,.074,-.062,0,.082,2,2),(.385,.045,-.045,0,.052,2,2),(.41,.015,-.015,0,.018,2,2)]
    m.lo((0,.008,-.075),A,T,[(.05,'root'),(.17,'spine'),(.30,'chest')],k=0,tag='trunk');m.rc((0,.350,-.015),(0,.415,.028),.066,.060,'neck1',k=.05,mir=0,tag='neck')
    # 後腳：大腿往前上、膝蓋在身體兩側，小腿往下，腳掌平放
    for a,b,ra,rb,k,t in(((.062,.075,-.035),(.112,.185,.060),.056,.042,.04,'shank'),((.112,.185,.062),(.090,.050,.075),.036,.0215,.02,'shank')):m.rc(a,b,ra,rb,'root',sx=.9,k=k,tag=t)
    m.el((.088,.028,.078),(.018,.024,.020),'root',k=.014,tag='hand');hand(m,.086,.085,.150,'root',.0165,.026)
    # 前手：手肘往下往外，前臂搭在膝蓋上，手垂在前面
    for a,b,ra,rb,k in(((.082,.330,-.020),(.120,.225,.000),.040,.031,.035),((.120,.222,.002),(.098,.212,.115),.029,.0180,.02)):m.rc(a,b,ra,rb,'chest',k=k,tag='fore')
    m.rc((.096,.210,.120),(.080,.196,.145),.0145,.0150,'chest',k=.012,tag='hand')
    for i in range(4):e=(i-1.5)*.0095;m.rc((.078+e,.190,.150),(.074+e*1.1,.160,.158),.0066,.0054,'chest',k=.006,tag='hand')
    m.el((.028,.010,-.135),(.022,.018,.022),'root',k=.012,tag='butt');J('tail1','root',0,.05,-.16);m.rc((0,.055,-.155),(0,.035,-.205),.018,.010,'root',mir=0,k=.02,tag='trunk')
    head(m,P,(0,.452,.070),-14,'neck2');furdisp(m,m.O,m.HA);return common(m,P,True,(-.19,-.02,-.24),(.19,.60,.26),v,targets)
MODELS={'macaque':('monkey',quad),'macaqueS':('monkey',sit)}
if __name__=='__main__':
    import sys
    v=float(sys.argv[1]) if len(sys.argv)>1 else .005;D=quad(v);S=sit(v)
    for d in(D,S):print(len(d['V']),[len(f) for f in d['lods']],d['V'].min(0).round(3),d['V'].max(0).round(3))
    c=[(90,4,4,(0,.28,.02),13),(38,8,4,(0,.28,.0),13),(0,5,4,(0,.28,0),11),(150,10,4,(0,.28,0),13)]
    M=pose(D,'monkey',[dict(nk=-.10,hd=.05)]+[dict(ph=q/4,am=1,g=0) for q in range(4)]);Ms=pose(S,'monkey',[dict(lie=1),dict(lie=1,lk=.6)])
    ims=[view(D,M[0],q) for q in c]+[view(S,Ms[0],(q[0],q[1],q[2],(0,.27,.0),11)) for q in c]+[view(D,M[0],(35,5,1.5,(0,.46,.24),12)),view(D,M[0],(4,5,1.5,(0,.46,.24),12)),view(S,Ms[1],(38,5,1.5,(0,.44,.06),13)),view(S,Ms[0],(4,5,1.5,(0,.44,.06),13))]+[view(D,M[1+q],c[0],0 if q<2 else 1) for q in range(4)];sheet(ims,2).save(TMP+'/monkey.png')
