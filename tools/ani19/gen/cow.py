# [1.9-ANI] 牛：荷蘭乳牛（br=0）、赤牛（褐毛和種，br=1）；pose：stand 站（骨架可動）、lie 趴著反芻
from lib import *
HD=-38
def cow(br=0,pose='stand'):
    m=Model(['holstein','akaushi'][br]);b=float(br);X=lambda a,c:a+(c-a)*b    # 乳牛值、赤牛值
    if pose=='lie':return lying(m,br,X)
    # ---- 骨架 ----
    m.joint('root',None,0,1.12,-.50);m.joint('spine','root',0,1.15,-.22);m.joint('chest','spine',0,1.12,.22);m.joint('neck1','chest',0,1.13,.60);m.joint('neck2','neck1',0,1.16,.88)
    HO=(0,1.235,1.15);HA=math.radians(HD);H=lambda t,h,x=0:(x,HO[1]+t*math.sin(HA)+h*math.cos(HA),HO[2]+t*math.cos(HA)-h*math.sin(HA))
    m.joint('head','neck2',*H(.01,-.04));m.joint('jaw','head',*H(.08,-.10));m.joints('ear','head',*H(.045,.02,.10))
    m.joint('tail1','root',0,1.40,-.79);m.joint('tail2','tail1',0,1.10,-.865);m.joint('tail3','tail2',0,.80,-.87)
    fx,hx=X(.185,.20),X(.195,.205)
    for n,p,y,z in(('fa','chest',1.02,.62),('fb','fa',.82,.44),('fc','fb',.445,.475),('fd','fc',.165,.478)):m.joints(n,p,fx,y,z)
    for n,p,y,z in(('ha','root',1.14,-.55),('hb','ha',.86,-.36),('hc','hb',.56,-.685),('hd','hc',.17,-.672)):m.joints(n,p,hx,y,z)
    # ---- 軀幹（截面：z、背、腹底、最寬高度、半寬、上緣方圓、下緣方圓） ----
    T=[(-.835,X(1.30,1.27),1.12,1.22,.05,2,2),(-.80,X(1.385,1.36),1.02,1.24,.125,2,2),(-.73,X(1.435,1.41),.94,1.25,X(.19,.215),2.1,2),(-.60,X(1.445,1.43),.86,X(1.26,1.18),X(.235,.28),X(2.3,2.1),2),
       (-.42,X(1.435,1.43),X(.80,.76),X(1.24,1.12),X(.262,.305),X(2.5,2.2),2),(-.24,X(1.42,1.42),X(.735,.70),X(1.06,1.05),X(.292,.325),2.0,2.2),(-.05,X(1.405,1.41),X(.65,.645),.98,X(.345,.355),X(1.85,2.05),2.3),
       (.15,X(1.40,1.41),X(.625,.62),.95,X(.357,.362),X(1.75,2.0),2.3),(.34,X(1.42,1.425),X(.64,.61),.95,X(.315,.33),X(1.55,1.8),2.2),(.50,X(1.445,1.44),X(.665,.635),.98,X(.262,.285),X(1.45,1.7),2.1),
       (.63,X(1.41,1.42),X(.70,.665),1.0,X(.215,.24),1.6,2),(.75,X(1.30,1.32),X(.765,.72),1.0,X(.150,.18),1.8,2),(.84,X(1.18,1.20),X(.85,.80),1.0,.07,2,2)]
    m.lo((0,0,0),0,T,[(-.42,'root'),(-.22,'spine'),(.0,'spine'),(.34,'chest')],k=0,tag='trunk')
    m.el((0,1.415,-.70),(.05,.04,.13),'root',p=.12,k=.07,mir=0,tag='tailhead')
    m.el((X(.225,.22),X(1.375,1.34),-.365),(.045,.032,.065),'root',k=X(.12,.15),tag='hook');m.el((.135,1.285,-.80),(.05,.045,.045),'root',k=.07,tag='pin')
    if br==0:m.el((.40,1.255,-.17),(.10,.105,.14),'spine',k=.12,op=1,tag='flank')
    else:m.el((.43,1.24,-.17),(.10,.09,.13),'spine',k=.12,op=1,tag='flank')
    # 前胸、肉垂
    m.el((0,X(.80,.79),.69),(X(.10,.125),X(.13,.145),.14),'chest',k=.12,mir=0,tag='brisket')
    # 肩胛、上臂、三頭肌
    m.rc((X(.135,.155),1.30,.44),(X(.20,.215),1.00,.65),.085,.105,'chest',sx=.75,k=.12,tag='scap')
    m.rc((X(.195,.21),1.00,.645),(fx+.012,.83,.455),X(.108,.125),X(.085,.10),'fa',sx=.75,k=.10,tag='upperarm');m.el((X(.205,.23),.97,.45),(.06,.17,.125),'fa',p=.15,k=.10,tag='triceps')
    # 前腿
    m.rc((fx+.008,.80,.445),(fx,.475,.475),X(.080,.092),.046,'fb',sx=.82,k=.07,tag='forearm');m.el((fx,.445,.482),(.045,.062,.052),'fc',k=.04,tag='knee');m.rc((fx,.42,.475),(fx,.195,.476),.036,.034,'fc',sx=.9,k=.035,tag='cannonF')
    # 後腿：大腿、臀、小腿、跟腱、飛節
    m.rc((X(.15,.155),1.15,-.53),(X(.215,.225),.87,-.37),X(.185,.215),X(.12,.145),'ha',sx=.72,k=.13,tag='thigh');m.rc((X(.135,.15),1.20,-.715),(X(.185,.195),.86,-.60),X(.085,.12),X(.085,.115),'ha',sx=.8,k=.11,tag='ham')
    m.rc((hx+.02,.84,-.40),(hx,.58,-.655),X(.108,.128),.048,'hb',sx=.70,k=.08,tag='gaskin');m.rc((hx,.78,-.645),(hx,.60,-.735),.030,.021,'hb',k=.06,tag='achilles')
    m.el((hx,.55,-.690),(.040,.066,.056),'hc',p=-.25,k=.04,tag='hock');m.el((hx,.612,-.738),(.023,.032,.026),'hc',k=.035,tag='calc');m.rc((hx,.50,-.690),(hx,.20,-.675),.040,.034,'hc',sx=.86,k=.035,tag='cannonH')
    for x,z,bn in((fx,.476,'fd'),(hx,-.674,'hd')):
        m.el((x,.167,z),(.041,.042,.046),bn,k=.03,tag='fet');m.rc((x,.155,z+.004),(x,.09,z+.042),.034,.037,bn,k=.03,tag='past')
        for e in(-.0245,.0245):m.el((x+e,.028,z+.062),(.0235,.052,.066),bn,p=.30,k=.010,tag='hoof');m.el((x+e*1.05,.122,z-.040),(.012,.017,.013),bn,k=.012,tag='dew')
    # 乳房
    if br==0:
        m.el((.072,.70,-.50),(.115,.165,.20),'root',k=.07,tag='udder');m.el((.06,.72,-.33),(.10,.10,.14),'root',k=.09,tag='udder')
        for z in(-.40,-.57):m.rc((.075,.565,z),(.080,.495,z+.004),.017,.012,'root',k=.02,tag='teat')
    else:m.el((.05,.765,-.50),(.085,.09,.14),'root',k=.07,tag='udder')
    neckhead(m,br,X,H,HO,HA,0)
    m.H=H;m.fx,m.hx=fx,hx;return m
def lying(m,br,X):
    dy=X(-.605,-.59);J=m.joint;J('root',None,0,1.12+dy,-.50);J('spine','root',0,1.15+dy,-.22);J('chest','spine',0,1.12+dy,.22);J('neck1','chest',0,1.13+dy,.60);J('neck2','neck1',0,1.16+dy,.88)
    HO=(0,1.235+dy,1.15);HA=math.radians(HD);H=lambda t,h,x=0:(x,HO[1]+t*math.sin(HA)+h*math.cos(HA),HO[2]+t*math.cos(HA)-h*math.sin(HA));m.H=H
    J('head','neck2',*H(.01,-.04));J('jaw','head',*H(.08,-.10));m.joints('ear','head',*H(.045,.02,.10));J('tail1','root',0,1.38+dy,-.79);J('tail2','tail1',.10,.40,-.90);J('tail3','tail2',.22,.10,-.93)
    T=[(-.84,X(1.27,1.24)+dy,.35,.62,.06,2,2),(-.80,X(1.36,1.33)+dy,.16,.58,.17,2,2),(-.70,X(1.42,1.40)+dy,.03,.50,X(.27,.30),1.9,2.2),(-.56,X(1.43,1.41)+dy,-.02,.44,X(.35,.38),2,2.4),(-.38,X(1.425,1.41)+dy,-.03,.42,X(.375,.40),2.1,2.6),(-.18,X(1.41,1.40)+dy,-.03,.40,X(.395,.41),2,2.7),(.05,X(1.395,1.40)+dy,-.03,.37,X(.405,.415),1.9,2.7),
       (.30,X(1.41,1.415)+dy,-.02,.36,X(.36,.375),1.7,2.5),(.48,X(1.445,1.44)+dy,.0,.38,X(.29,.31),1.5,2.3),(.63,X(1.41,1.42)+dy,.04,.40,X(.23,.255),1.6,2),(.75,X(1.30,1.32)+dy,.11,.41,X(.16,.19),1.8,2),(.84,X(1.18,1.20)+dy,.20,.42,.08,2,2)]
    m.lo((0,0,0),0,T,[(-.42,'root'),(-.22,'spine'),(.0,'spine'),(.34,'chest')],k=0,tag='trunk')
    m.el((X(.225,.22),X(1.365,1.33)+dy,-.365),(.045,.032,.065),'root',k=X(.12,.15),tag='hook');m.el((.40,1.24+dy,-.15),(.08,.09,.13),'spine',k=.12,op=1,tag='flank');m.el((0,.20,.72),(X(.10,.14),X(.13,.16),.15),'chest',k=.12,mir=0,tag='brisket')
    m.rc((X(.135,.155),1.30+dy,.44),(X(.20,.215),1.00+dy,.65),.085,.105,'chest',sx=.75,k=.12,tag='scap');m.rc((X(.20,.215),.40,.645),(.245,.20,.44),X(.115,.13),.10,'chest',sx=.8,k=.10,tag='upperarm')
    # 前腳：小腿往前、腕關節彎到底，掌骨折回來收在胸口旁
    m.rc((.255,.15,.43),(.225,.075,.80),.085,.052,'chest',k=.07,tag='forearm');m.el((.222,.070,.825),(.050,.055,.058),'chest',k=.04,tag='knee');m.rc((.245,.050,.80),(.285,.040,.50),.040,.036,'chest',k=.03,tag='cannonF')
    for e in(-.022,.022):m.el((.292+e,.034,.42),(.024,.034,.066),'chest',k=.012,tag='hoofL')
    # 後腳：大腿鼓在身體旁邊、飛節貼地、蹄往前伸
    m.rc((.23,.50,-.52),(.38,.30,-.20),X(.20,.23),X(.13,.15),'root',sx=.8,k=.13,tag='thigh');m.rc((.38,.27,-.20),(.40,.09,-.62),X(.12,.13),.055,'root',sx=.8,k=.09,tag='gaskin');m.el((.40,.075,-.66),(.045,.052,.062),'root',k=.05,tag='hock');m.rc((.41,.052,-.62),(.455,.042,-.30),.042,.036,'root',k=.035,tag='cannonH')
    for e in(-.023,.023):m.el((.468+e,.034,-.21),(.025,.034,.068),'root',k=.012,tag='hoofL')
    if br==0:m.el((.16,.10,-.52),(.14,.12,.17),'root',k=.09,tag='udder')
    neckhead(m,br,X,H,HO,HA,dy);return m
def neckhead(m,br,X,H,HO,HA,dy):
    NA=math.radians(5);m.lo((0,1.12+dy,.50),NA,[(-.10,.30,-.34,-.02,.17,1.8,1.8),(.05,X(.295,.305),X(-.375,-.43),-.03,X(.172,.20),1.7,1.6),(.19,X(.245,.265),X(-.335,-.40),-.03,X(.132,.165),1.7,1.45),(.34,X(.195,.22),X(-.265,-.33),-.01,X(.108,.138),1.9,1.45),(.48,X(.165,.19),X(-.21,-.25),0,X(.096,.118),2,1.7),(.60,.148,X(-.178,-.195),0,X(.092,.105),2,2),(.70,.105,-.13,0,.07,2,2),(.76,.05,-.07,0,.03,2,2)],[(.0,'chest'),(.17,'neck1'),(.32,'neck1'),(.46,'neck2'),(.56,'neck2'),(.70,'head')],k=.11,tag='neck')
    HL=[(-.055,.045,-.07,-.01,.045,2,2),(-.02,.082,-.13,.0,.085,2.4,2),(.04,.098,-.185,.02,X(.103,.112),2.8,2),(.11,.102,-.215,.035,X(.112,.122),3,1.8),(.165,.096,-.206,.03,X(.106,.115),2.8,1.7),(.205,.090,-.190,.02,X(.090,.100),2.6,1.7),(.25,.083,-.168,.008,X(.080,.090),2.4,1.7),(.32,.074,-.140,-.005,X(.074,.084),2.3,1.9),(.40,.064,-.122,-.015,X(.074,.084),2.4,2.1),(.46,.058,-.115,-.022,X(.084,.092),2.6,2.3),(.505,.046,-.105,-.027,X(.084,.09),2.7,2.4),(.535,.022,-.083,-.030,.066,2.5,2.2),(.552,-.008,-.055,-.032,.035,2,2)]
    m.lo(HO,HA,HL,'head',k=.055,tag='head')
    m.el(H(.12,-.095,.070),(.042,.105,.085),'head',p=-HA,k=.05,tag='cheek');m.el(H(.150,.042,.094),(.030,.036,.048),'head',p=-HA,k=.03,tag='brow')
    m.el(H(.525,-.012,.046),(.017,.020,.015),'head',p=-HA,y=.5,k=.012,op=1,tag='nostril')
    m.el(H(.156,.044,X(.104,.112)),(.021,.011,.030),'head',p=-HA,y=.25,k=.012,tag='lid')
    m.eye=[onskin(m,H(.163,.022),.0045),.0230];m.ear=[H(.040,.018,X(.088,.096)),dict(l=X(.200,.21),w=.058,dir=(1,-.14,-.22),up=(0,.25,1),cup=.030)]
PINK,DARK=lin('#c9958a'),lin('#2a211d')
def build(br=0,v=.012,targets=(3000,1000,280),pose='stand'):
    m=cow(br,pose);H=m.H;P=Part();b=float(br)
    # 顏色：赤牛＝紅褐、背和頸深一點、腿內側和肚子淺、鼻子和眼圈粉色；乳牛＝白底（黑塊由著色器依每頭的種子畫，偏向值放在 M[1]）
    RED,RDK,RLT=lin('#764a31'),lin('#50301f'),lin('#9a7553');WH,WS=lin('#ebe6dc'),lin('#cfc4b2')
    ly=pose=='lie';X_=0
    def hoofm(V):
        if not ly:return smooth(.088,.072,V[:,1])
        ax=np.abs(V[:,0]);f=lambda c,r:smooth(1.12,.96,np.linalg.norm((np.c_[ax,V[:,1],V[:,2]]-c)/r,axis=1));return np.maximum(f((.292,.034,.42),(.055,.045,.070)),f((.468,.034,-.21),(.056,.045,.072)))
    def col(V,N,A):
        x,y,z=V.T;Y=y;y=y+X_*(z<1.0)*0+(np.maximum(y,0)*.62+.52 if ly else 0)*1. if ly else y;n=fbm(V*5.,3);f=fbm(V*[30,30,9],2)
        if br:
            c=lerp(RED,RDK,(smooth(1.0,1.42,y)*.55+smooth(.45,.9,z)*.35*smooth(.6,1.1,y))[:,None]);c=lerp(c,RLT,(smooth(.88,.62,y)*.55*smooth(-.75,-.1,N[:,1]*-1-.0)+smooth(.0,-.9,N[:,1])*.45)[:,None]);c=c*(.84+.32*n+.10*(f-.5))[:,None]
        else:
            c=lerp(WH,WS,np.clip(smooth(.9,.3,y)*.35+smooth(.2,-.8,N[:,1])*.45+(n-.5)*.5,0,1)[:,None])*(.95+.1*f)[:,None]
            ud=smooth(.80,.66,y)*smooth(-.18,-.30,z)*smooth(-.80,-.72,z)*smooth(.19,.155,np.abs(x));c=lerp(c,lin('#dba798'),ud[:,None]*.85)
        t=(V[:,2]-H(0,0)[2])*math.cos(HA)+(V[:,1]-H(0,0)[1])*math.sin(HA);h=-(V[:,2]-H(0,0)[2])*math.sin(HA)+(V[:,1]-H(0,0)[1])*math.cos(HA);hd=(z>1.08)*1.
        muz=hd*smooth(.445,.475,t+.018*np.sign(h)*0)*smooth(.075,.045,h+0*t);nose=hd*smooth(.480,.50,t)*smooth(-.085,-.055,h)
        if br:c=lerp(c,lin('#cf9a86'),(muz*.55)[:,None]);c=lerp(c,lin('#d59c8c'),nose[:,None]);ey=np.linalg.norm(np.c_[np.abs(x),y,z]-np.array(m.eye[0]),axis=1);c=lerp(c,lin('#c48a70'),(smooth(.052,.028,ey)*.7)[:,None])
        else:c=lerp(c,lin('#b9aea6'),(muz*.45)[:,None]);c=lerp(c,lin('#54433f'),(nose*.82)[:,None])
        nd=np.linalg.norm(np.c_[np.abs(x),y,z]-np.array(H(.527,-.010,.046)),axis=1);c=c*lerp(1,.18,smooth(.026,.012,nd))[:,None]   # 鼻孔
        mo=hd*smooth(.012,.003,np.abs(h+.078+.10*(t-.5)))*smooth(.36,.42,t)*(np.abs(x)>.02);c=c*(1-.6*mo)[:,None]                                # 嘴線
        ho=hoofm(V);c=lerp(c,lin('#3a302a') if br else lin('#4b4036'),ho[:,None]);return np.clip(c,0,1)
    HA=math.radians(HD)
    def imp(V):
        x,y,z=V.T;return 1.25+1.0*smooth(1.0,1.15,z)+1.1*smooth(1.40,1.52,z)+.45*smooth(.62,.45,y)+.2*smooth(.2,.08,y)
    def mat(V,N):   # G 光澤；M0 毛流往下的程度（腿、臉）；M1 乳牛黑塊的偏向（-1 一定白 … +1 一定黑，存成 0～1）
        x,y,z=V.T;t=(z-H(0,0)[2])*math.cos(HA)+(y-H(0,0)[1])*math.sin(HA);h=-(z-H(0,0)[2])*math.sin(HA)+(y-H(0,0)[1])*math.cos(HA)
        g=(z>1.08)*smooth(.480,.505,t)*.75+hoofm(V)*.35;leg=smooth(.80,.55,y)*(not ly)
        bi=-1.0*smooth(.72,.50,y)-.35*smooth(.35,.25,np.abs(x))*smooth(.85,.7,y);he=smooth(1.0,1.16,z);bl=smooth(.050,.030,np.abs(x)+.05*(fbm(V*9.,2)-.5))*smooth(-.02,.05,h)*(z>1.08)*smooth(.00,.05,t)
        bi=bi*(1-he)+he*(.75-2.6*bl-1.2*smooth(.40,.47,t));bi-=1.2*smooth(-.70,-.80,z)*smooth(1.0,.8,y);return g,np.c_[leg,np.clip(bi*.5+.5,0,1)]
    for s_,sg in(('L',1),('R',-1)):
        mi=lambda p:(p[0]*sg,p[1],p[2]);e,r=m.eye;q=np.array(mi(e))
        P.ball(q,(r*.8,r,r),lin('#0f0907'),'head',12,8,gl=1.,imp=5.)
        # 眼瞼：上下各一道薄薄的皮
        d=m.ear[1];co=(lin('#664029') if br else lin('#1b1817'));ci=(lin('#c58f78') if br else lin('#8d6f68'));P.ear(mi(m.ear[0]),mi(d['dir']),mi(d['up']),d['l'],d['w'],d['cup'],co,ci,'ear'+s_,mat=None) if 0 else P.ear(mi(m.ear[0]),mi(d['dir']),mi(d['up']),d['l'],d['w'],d['cup'],co,ci,'ear'+s_)
    # 尾巴：細長、末端一叢毛
    tc=lin('#664029') if br else WH;tk=lin('#3f2719') if br else lin('#e2dccf');T0=[(0,1.405,-.765),(0,1.365,-.835),(0,1.22,-.868),(0,1.05,-.872),(0,.88,-.868),(0,.76,-.868),(0,.66,-.872),(0,.54,-.875),(0,.44,-.872),(0,.39,-.868)];R0=[.030,.028,.022,.0185,.016,.018,.034,.040,.026,.004]
    if ly:T0=[(0,.79,-.765),(0,.75,-.835),(.02,.60,-.89),(.06,.44,-.92),(.11,.30,-.95),(.15,.20,-.98),(.20,.12,-1.0),(.27,.06,-1.0),(.34,.04,-.98),(.38,.03,-.96)]
    TB=[{'root':.6,'tail1':.4},{'tail1':1.},{'tail1':.8,'tail2':.2},{'tail1':.3,'tail2':.7},{'tail2':.8,'tail3':.2},{'tail2':.3,'tail3':.7}]+[{'tail3':1.}]*4
    P.tube(T0,R0,[tc]*6+[tk]*4,TB,8,imp=1.3,mat=(1,.0))
    return assemble(m,P,v,(-.56,-.05,-1.0),(.56,1.75,1.72),col,imp,mat,targets,1.)
def patch(seed,th=.50):   # 預覽用的乳牛黑塊（跟著色器同一個想法）
    o=np.random.RandomState(seed).rand(3)*40;BK=lin('#191614')
    def f(R,n,c,bias):
        q=np.c_[R[:,2]*2.0+R[:,0]*1.3,R[:,1]*2.2+R[:,0]*1.1,R[:,0]*1.4]+o;w=fbm(q*2.7+5,2)-.5;v=fbm(q+w[:,None]*.35,2)+(bias*2-1)*.55;return lerp(c,BK*(.8+.4*fbm(R*30.,1))[:,None],smooth(th-.012,th+.012,v)[:,None])
    return f
def shots(D,cams,lod=0,pat=None,W=560,H=480):
    F=D['lods'][lod];ims=[]
    for cam in cams:
        C=D['C'];r=None
        if pat is not None:
            # 把偏向值塞進顏色後面一起內插：用 rest 欄位帶
            rest=np.c_[D['V'],D['M'][:,1]];r=rest;fn=lambda R,n,c:pat(R[:,:3],n,c,R[:,3])
        ims.append(render(D['V'],F,D['N'],C,cam,W,H,2,ao=D['A'],gloss=D['G'],pat=fn if pat is not None else None,rest=r))
    return ims
STAND=dict(nk=-.40,hd=.38);GRAZE=dict(nk=1.30,hd=-.52,cp=.06,dy=-.025,el=-.25,er=-.25)
WALK=lambda ph:dict(nk=-.15,hd=.25,ph=ph,am=1,g=0)
CAMS=[(90,4,9,(0,.78,.25),15),(38,8,9,(0,.78,.2),15),(0,6,9,(0,.78,0),13),(150,10,9,(0,.78,.0),13)]
if __name__=='__main__':
    import sys
    br=int(sys.argv[1]);v=float(sys.argv[2]) if len(sys.argv)>2 else .012;ps=sys.argv[3] if len(sys.argv)>3 else 'stand';D=build(br,v,pose=ps);print(len(D['V']),[len(f) for f in D['lods']],D['V'].min(0).round(2),D['V'].max(0).round(2));pt=None if br else patch(3)
    if ps=='lie':M=pose(D,'cow',[dict(nk=-.62,hd=.62,lie=1)]);ims=[view(D,M[0],(c[0],c[1],c[2],(0,.5,.2),14),0,pt) for c in CAMS]+[view(D,M[0],CAMS[0],1,pt),view(D,M[0],CAMS[1],2,pt)]
    else:M=pose(D,'cow',[STAND,GRAZE]+[WALK(k/4) for k in range(4)]);ims=[view(D,M[0],c,0,pt) for c in CAMS]+[view(D,M[0],(60,5,4,(0,1.38,1.25),13),0,pt),view(D,M[0],(6,8,4,(0,1.35,1.25),13),0,pt),view(D,M[1],CAMS[0],0,pt),view(D,M[1],(50,8,9,(0,.7,.3),15),0,pt)]+[view(D,M[2+k],CAMS[0],0 if k<2 else 1,pt) for k in range(4)]
    sheet(ims,2).save(TMP+'/cow%d%s.png'%(br,ps[0]))
