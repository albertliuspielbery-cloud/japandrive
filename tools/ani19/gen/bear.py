# [1.9-ANI] 熊：棕熊（ヒグマ，k=0）、亞洲黑熊（ツキノワグマ，k=1；做成一樣大再縮 .715）
from lib import *
HD=-20
def bear(k=0):
    m=Model(['higuma','tsuki'][k]);J=m.joint;X=lambda a,b:b if k else a
    J('root',None,0,.78,-.46);J('spine','root',0,.78,-.18);J('chest','spine',0,.78,.18);J('neck1','chest',0,.82,.48);J('neck2','neck1',0,.85,.62)
    HO=(0,X(.885,.875),.705);HA=math.radians(HD);H=lambda t,h,x=0:(x,HO[1]+t*math.sin(HA)+h*math.cos(HA),HO[2]+t*math.cos(HA)-h*math.sin(HA))
    J('head','neck2',*H(.0,-.02));J('jaw','head',*H(.10,-.09));m.joints('ear','head',*H(.02,.10,.09))
    fx,hx=.185,.185
    for n,p,y,z in(('fa','chest',.78,.43),('fb','fa',.555,.27),('fc','fb',.155,.335),('fd','fc',.045,.44)):m.joints(n,p,fx,y,z)
    for n,p,y,z in(('ha','root',.80,-.50),('hb','ha',.50,-.335),('hc','hb',.150,-.620),('hd','hc',.045,-.430)):m.joints(n,p,hx,y,z)
    T=[(-.835,.84,.60,.73,.05,2,2),(-.785,.955,.52,.73,.18,2,2),(-.66,X(1.02,1.0),.46,.72,.265,2.1,2.1),(-.48,X(1.045,1.03),.435,.70,X(.305,.29),2.1,2.2),(-.28,X(1.03,1.035),X(.415,.43),.69,X(.322,.30),2.1,2.3),(-.08,X(1.02,1.035),X(.405,.425),.69,X(.328,.305),2.0,2.3),
       (.10,X(1.06,1.045),X(.415,.43),.70,X(.325,.305),1.9,2.3),(.23,X(1.125,1.06),.44,.72,X(.308,.29),1.75,2.2),(.34,X(1.15,1.055),.47,.75,X(.285,.268),1.75,2.1),(.45,X(1.12,1.03),.51,.77,.250,1.85,2.1),(.56,X(1.045,.995),.565,.79,.205,2,2),(.65,X(.965,.95),.63,.80,.14,2,2),(.71,.88,.70,.79,.05,2,2)]
    m.lo((0,0,0),0,T,[(-.38,'root'),(-.16,'spine'),(.0,'spine'),(.28,'chest')],k=0,tag='trunk')
    m.rc((.17,1.0,.27),(.21,.72,.40),.12,.135,'chest',sx=.75,k=.14,tag='scap');m.rc((.205,.74,.40),(.195,.57,.29),.130,.115,'fa',sx=.78,k=.10,tag='upperarm')
    m.rc((.195,.56,.285),(fx,.20,.330),.112,.080,'fb',sx=.86,k=.08,tag='forearm');m.el((.19,.46,.23),(.075,.14,.07),'fb',k=.08,tag='armfur');m.rc((fx,.19,.330),(fx,.085,.365),.080,.070,'fc',sx=.95,k=.04,tag='wrist');m.el((fx,.052,.425),(.082,.054,.098),'fc',k=.045,tag='paw')
    m.rc((.165,.80,-.50),(.205,.53,-.36),.215,.155,'ha',sx=.78,k=.14,tag='thigh');m.rc((.13,.84,-.66),(.18,.52,-.56),.12,.11,'ha',sx=.9,k=.12,tag='ham')
    m.rc((.205,.51,-.37),(hx,.19,-.585),.135,.078,'hb',sx=.80,k=.10,tag='shank');m.el((hx,.075,-.620),(.066,.072,.075),'hc',k=.05,tag='heel');m.rc((hx,.058,-.60),(hx,.050,-.46),.062,.056,'hc',sx=1.15,k=.04,tag='foot');m.el((hx,.052,-.430),(.080,.056,.075),'hd',k=.04,tag='foot')
    for z,bn,w in((.505,'fd',.030),(-.375,'hd',.029)):
        for i in range(5):e=(i-2)*w;m.el(((fx if z>0 else hx)+e,.036,z-abs(i-2)**2*.006),(.0195,.036,.036),bn,k=.016,tag='toe')
    m.el((0,.93,-.835),(.035,.045,.04),'root',k=.05,mir=0,tag='tail')
    # 脖子、頭：頸毛厚、頭寬、額頭到鼻樑有一段下凹；耳朵小而圓
    m.lo((0,.84,.44),math.radians(6),[(-.10,.25,-.27,-.01,.22,2,2),(.04,X(.215,.19),-.235,-.01,.205,2,2),(.14,X(.175,.165),-.205,-.01,X(.185,.182),2,2),(.24,.150,-.180,-.01,X(.168,.172),2,2),(.33,.10,-.13,-.01,.11,2,2)],[(.02,'chest'),(.10,'neck1'),(.16,'neck1'),(.23,'neck2'),(.33,'head')],k=.12,tag='neck')
    m.lo(HO,HA,[(-.07,.06,-.08,-.01,.075,2,2),(-.03,.115,-.140,-.01,.138,2.2,2),(.03,X(.140,.126),-.168,-.01,X(.168,.152),2.2,2),(.085,X(.140,.126),-.172,-.015,X(.162,.146),2.2,1.9),(.135,X(.122,.110),-.160,-.022,X(.134,.124),2.2,1.9),(.175,X(.090,.088),-.146,-.030,X(.104,.094),2.2,2),(.22,X(.064,.068),-.132,-.034,X(.081,.072),2.3,2),(.27,X(.055,.055),-.122,-.035,X(.070,.061),2.4,2.1),(.31,X(.050,.047),-.112,-.034,X(.062,.054),2.5,2.2),(.342,.037,-.094,-.032,X(.051,.045),2.4,2.1),(.360,.010,-.066,-.030,.024,2,2)],'head',k=.05,tag='head')
    m.el(H(.050,-.075,X(.112,.098)),(.060,.085,.085),'head',p=-HA,k=.05,tag='cheek');m.el(H(.120,.060,.066),(.028,.020,.036),'head',p=-HA,k=.03,tag='brow')
    er=X(1.,1.32);ea=H(-.006,X(.134,.130),X(.126,.128));m.el(ea,(.052*er,.053*er,.027),'ear',p=-.10,y=.35,z=-.42,k=.022,tag='ear');eb=(ea[0]+.004,ea[1]+.004,ea[2]+.031);m.el(eb,(.031*er,.034*er,.017),'ear',p=-.10,y=.35,z=-.42,k=.010,op=1,tag='earhole');m.earc=ea
    m.el(H(.349,-.002,.018),(.0085,.0095,.010),'head',p=-HA,y=.4,k=.005,op=1,tag='nostril')
    m.eye=[onskin(m,H(.142,.046),.0050),.0155]
    # 毛：一撮一撮往後往下，頸、背、腿後面長，臉短
    def disp(P):
        x,y,z=P.T;q=np.c_[x*13,y*9+z*5,z*8-y*3];a=fbm(q,3)-.5;b=noise(np.c_[x*34,y*20+z*13,z*20-y*8])-.5;fc=smooth(.80,.66,z)+.0;lw=smooth(.10,.26,y);return (a*.034+b*.012)*(.15+.85*np.clip(fc,0,1))*(.25+.75*lw)
    m.disp=disp;m.dn=.45;m.H=H;return m
def build(k=0,v=.0105,targets=(2700,1000,280)):
    m=bear(k);H=m.H;P=Part();HA=math.radians(HD);X=lambda a,b:b if k else a;L=lin
    BACK,SIDE,BEL,LEG,TIP,FACE,MUZ,NOSE=[L(c) for c in X(('#4e3726','#453021','#392819','#33231a','#8d6a44','#573c24','#6a4e35','#0f0c0b'),('#2c2928','#262322','#1f1c1b','#211e1d','#565150','#2c2826','#6a5947','#0c0a0a'))]
    def loc(V):x,y,z=V.T;O=H(0,0);return (z-O[2])*math.cos(HA)+(y-O[1])*math.sin(HA),-(z-O[2])*math.sin(HA)+(y-O[1])*math.cos(HA)
    def col(V,N,A):
        x,y,z=V.T;ax=np.abs(x);t,h=loc(V);hd=smooth(-.05,.05,t)*(z>.62);n=fbm(np.c_[x*13,y*9+z*5,z*8-y*3],3);n2=noise(np.c_[x*34,y*20+z*13,z*20-y*8])
        c=lerp(BEL,SIDE,smooth(.45,.75,y)[:,None]);c=lerp(c,BACK,smooth(.75,1.0,y)[:,None]);c=lerp(c,LEG,smooth(.55,.30,y)[:,None])
        g=np.clip((n-.42)*2.6,0,1)*(.35+.65*n2)*smooth(.55,.95,y)*(.45+.55*smooth(-.1,.4,z));c=lerp(c,TIP,(g*X(.62,.35))[:,None])
        c=lerp(c,FACE,(hd*smooth(.02,.10,t)*.8)[:,None]);mz=hd*smooth(X(.150,.175),X(.215,.225),t+.02*(h<-.05));c=lerp(c,MUZ,(mz*X(.75,.95))[:,None]);c=lerp(c,c*.55,(hd*smooth(.30,.345,t)*smooth(.0,.03,h))[:,None]*.6)
        e=np.linalg.norm(np.c_[ax,y,z]-np.array(m.eye[0]),axis=1);c=lerp(c,L('#0d0a09'),(smooth(.026,.017,e)*.85)[:,None])
        ns=hd*smooth(.322,.336,t)*smooth(-.054,-.042,h);c=lerp(c,NOSE,ns[:,None]);mo=hd*smooth(.007,.002,np.abs(h+.066-.05*(t-.31)))*smooth(.22,.26,t);c=c*(1-.7*mo)[:,None]
        ec=np.linalg.norm(np.c_[ax,y,z]-(np.array(m.earc)+[.004,.004,.022]),axis=1);c=lerp(c,X(L('#2a1c13'),L('#1a1615')),(smooth(.040,.024,ec)*.8)[:,None])
        if k:   # 胸前白色月牙：喉嚨下方的弧，兩端往上
            u=ax/.215;yc=.655+.17*u**1.7;mm=smooth(.044,.030,np.abs(y-yc-.012*(n-.5)*4)*(1+.5*u))*smooth(1.02,.86,u)*smooth(.36,.44,z)*smooth(-.15,.1,N[:,2])*(1-hd*(h>-.185));c=lerp(c,L('#e9e2d2'),mm[:,None])
        return np.clip(c*(.72+.56*n)[:,None],0,1)
    def imp(V):
        x,y,z=V.T;t,h=loc(V);r=1.05+1.15*smooth(.68,.78,z)+.8*smooth(.95,1.02,z)+1.2*smooth(.98,1.02,y)*smooth(.66,.72,z)+.55*smooth(.25,.10,y)
        if k:u=np.abs(x)/.215;r+=1.6*smooth(.07,.03,np.abs(y-.655-.17*np.minimum(u,1.1)**1.7))*smooth(.36,.44,z)*(z<.72)
        return r
    def mat(V,N):
        x,y,z=V.T;t,h=loc(V);g=(z>.62)*smooth(.324,.338,t)*smooth(-.054,-.042,h)*.85;return g,np.c_[smooth(.62,.45,y),np.zeros(len(V))]
    for sg in(1,-1):
        e,r=m.eye;P.ball((e[0]*sg,e[1],e[2]),(r*.8,r,r),L('#0c0806'),'head',9,6,gl=1.,imp=5.);s='L' if sg>0 else 'R'
        cl=X(L('#a8977a'),L('#4a423a'))
        for i in range(5):
            q=(i-2)*.030;z0=.523-abs(i-2)**2*.006;P.tube([(sg*(.185+q),.040,z0),(sg*(.185+q),.032,z0+.030),(sg*(.185+q),.008,z0+.062)],[.0100,.0085,.0025],[cl*.7,cl,cl],{'fd'+s:1.},5,gl=.4,imp=2.2)
            z0=-.355-abs(i-2)**2*.006;P.tube([(sg*(.185+q),.034,z0),(sg*(.185+q),.026,z0+.018),(sg*(.185+q),.010,z0+.032)],[.0085,.0070,.0020],[cl*.7,cl,cl],{'hd'+s:1.},5,gl=.4,imp=1.4)
    D=assemble(m,P,v,(-.5,-.05,-.95),(.5,1.35,1.2),col,imp,mat,targets,.9,.007,soft=.03,colw=.06 if k else .02)
    fl=lambda Q:np.c_[Q[:,0]*0,-.55-.5*smooth(.6,.3,Q[:,1]),-.8*smooth(.25,.5,Q[:,1])+.0*Q[:,2]]
    D=tufts(D,m,230,lambda V:smooth(.12,.25,V[:,1])*smooth(.80,.70,V[:,2])*(.6+.8*smooth(.8,1.0,V[:,1])+.8*smooth(.5,.42,V[:,1])),lambda Q:np.full(len(Q),.046),fl,seed=5+k,lift=.36,wd=.8)
    return scaled(D,.715) if k else D
MODELS={'higuma':('bear',lambda:build(0)),'tsuki':('bear',lambda:build(1))}
if __name__=='__main__':
    import sys
    k=int(sys.argv[1]);v=float(sys.argv[2]) if len(sys.argv)>2 else .012;D=build(k,v);print(len(D['V']),[len(f) for f in D['lods']],D['V'].min(0).round(2),D['V'].max(0).round(2))
    s=.715 if k else 1;ds=9*s;y=.62*s;c=[(90,4,ds,(0,y,.12*s),14),(38,8,ds,(0,y,.1*s),14),(0,5,ds,(0,y,0),13),(150,10,ds,(0,y,0),14)]
    M=pose(D,'bear',[dict(nk=.05,hd=.05)]+[dict(nk=.05,hd=.05,ph=q/4,am=1,g=0,S=1.71*s) for q in range(4)])
    ims=[view(D,M[0],q) for q in c]+[view(D,M[0],(55,5,3.6*s,(0,.90*s,.82*s),13)),view(D,M[0],(8,6,3.6*s,(0,.88*s,.82*s),13))]+[view(D,M[1+q],c[0],0 if q<2 else 1) for q in range(4)];sheet(ims,2).save(TMP+'/bear%d.png'%k)
