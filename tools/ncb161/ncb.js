/* ===== [1.6.1-NCB] 1.6.1 新車：中型轎車（sed16）、大型四驅休旅 7 人座（suv16）、雙門跑車 2+2（cpe16）——一般租車，免費可選 =====
   星光工作室原創造型，不仿任何真實品牌車款，車上沒有標誌；車牌用遊戲原本的原創租車牌（わ）。原始碼 tools/ncb161/ncb.js，用 tools/ncb161/inject.py 放進來。
   ① 外觀：遊戲本身的參數化車殼（buildCarGen：側面斷面＋車頂斷面 loft、門縫、車窗、燈、後照鏡；高畫質加 hqParts 零件），和 [1.6-EMG] 同一套做法。
      造型全部集中在 ncbSpec(p)＋參數表 NCB_P（尺寸、輪廓、車窗分段、燈與格柵樣式），proto-161-car 的 LOD 系統整合時只要把 lod:1 帶進 ncbSpec 就好
      （buildCarGen 本來就看 S.lod 減少斷面）。跑車借 [1.3-CARS] 的 S.c13／S.sculpt 平滑位移（翼子板比引擎蓋高、後輪寬體）。
      碰撞框照模型實際的前後長度（carCorners 包一層，跟露營車同樣做法）；半寬＝模型最寬處（後照鏡除外，跟其他車一樣）。
   ② 物理（原點在重心下方，a、b＝到前後軸）：
      轎車 1,480 kg、130 kW 油電、前驅（可選電動四驅）、重心 0.52 m；休旅 2,180 kg、175 kW、常時四驅、重心 0.72 m（煞車距離、側傾照原本的 gripK 規則自然變長）；
      休旅底盤高（離地約 22 cm）：新雪的行駛阻力少約 3 成、卡在雪堆時輪子空轉挖深的速度減半。跑車 1,280 kg、160 kW、前置後驅、沒有四驅、重心 0.45 m。
   ③ 跑車沒有四驅：選了自動改兩驅、換回別台再還原（沿用 [1.5-CARS] 的 C15.was4 記號）；四驅鈕藏起來；行前說明換成跑車自己的後驅提醒（跟敞篷小跑車同一做法）。
   ④ 車內：高畫質 CK14_SPEC（儀表、方向盤、中控、排檔、A 柱、車頂前緣＋後照鏡＋行車記錄器都接在車頂內襯上）、標準畫質 F24 家族＋F24_CARX；
      跑車的標準畫質運動儀表中間寫 RWD。座位：休旅高、跑車低；跑車的眼睛位置往後移到車頂前緣後面（長車頭）。
   ⑤ 聲音：轎車油電（G24 hybrid）、休旅 V6、跑車四缸渦輪（hatch 家族、排氣大）。
   ⑥ 教練：出發時依車款、季節輪流提醒（轎車底盤低／車長；休旅車重煞車長／重心高／視線；跑車後驅甩尾／座位低／車寬）。
   效能：高畫質玩家車三角形數和現有車同級（量測見 tools/ncb161/perf.js）；網格數和一般車一樣。 */
const NCB={err:0,msg:null,said:{},tipN:{},keys:['sed16','suv16','cpe16']};
function ncbLog(e,w){if(NCB.err++<4){NCB.msg=(NCB.msg||[]).concat(w+': '+String(e&&e.message||e).slice(0,120));try{__elog(e,'ncb161 '+w);}catch(_){}}}
(function(){
const {ss,cl}=CM;

/* ---------- 造型輔助：照 buildCarGen 的側面輪廓算車身表面 x（跟 [1.5-CARS] 的 sxAt 一樣） ---------- */
const rnd_=(d,L,D)=>{if(d>=L)return 0;const q=1-d/L;return D*(1-Math.sqrt(1-q*q));};
function sxAt(S,z,y){const hs=S.H0-rnd_(z-S.ZR,S.cR[0],S.cR[1])-rnd_(S.ZF-z,S.cF[0],S.cF[1]),yb=S.belt(z);
 const t=[[yb-.008,S.sh[0]],[yb-.035,S.sh[1]],...S.SIDE.filter(s=>s[0]<yb-.04)];let f=t[t.length-1][1];
 if(y>=t[0][0])f=t[0][1];else for(let i=0;i<t.length-1;i++)if(y>=t[i+1][0]){const k=(y-t[i+1][0])/(t[i][0]-t[i+1][0]);f=lerp(t[i+1][1],t[i][1],k);break;}return f*hs;}
// 兩側的平貼面板，poly=[[z,y],…] 凸多邊形
function sidePanel(buf,S,poly,col,off){for(const s of[1,-1]){const P=poly.map(([z,y])=>[s*(sxAt(S,z,y)+off),y,z]);for(let i=1;i<P.length-1;i++)buf.tri(P[0],P[i],P[i+1],col,[s,0,0]);}}

/* ---------- 共用細節：燈、格柵、進氣口、護板、尾燈、排氣管、尾翼（樣式全部由參數表的 st 決定） ---------- */
function ncbDetails(c,st){const {C,body,glassB,lampB,headB,ribbon,patch,K,sym,onEnd,faceZ,S}=c;const D2=CM.lin(0x141518),D3=CM.lin(0x2a2d31),GR=CM.lin(0x0f1012);
 // 頭燈：燈殼（黑）＋燈芯（白，夜間發光的那一層）；日行燈細線
 const h=st.hl;ribbon(body,1,h[0],h[1],onEnd(h[2],h[3]),.003,C.BLK);ribbon(headB,1,h[0]+(h[1]-h[0])*.22,h[1]-(h[1]-h[0])*.22,onEnd(h[2]+.02,h[3]-.02),.007,C.WHT);
 if(st.drl)ribbon(headB,1,st.drl[0],st.drl[1],onEnd(st.drl[2],st.drl[3]),.008,C.WHT);
 // 格柵：上寬下窄的梯形（暗色底）＋橫條
 if(st.gr){const g=st.gr,wF=y=>lerp(g.w0,g.w1,(y-g.y0)/(g.y1-g.y0));patch(body,1,...sym(wF),g.y0,g.y1,.004,GR,4);
  if(g.mesh){// 細網格：深色凹底上交錯排列的小橫片（像真的網狀護罩），外框亮銀
   const NR=7;for(let i=0;i<NR;i++){const ya=lerp(g.y0,g.y1,(i+.25)/NR),yb=ya+(g.y1-g.y0)/NR*.5,w=wF((ya+yb)/2)-.035,cw=.062,o=i%2?cw/2:0;
    for(let x=-w+o;x<w-cw*.5;x+=cw)patch(body,1,K(x),K(Math.min(w,x+cw*.62)),ya,yb,.007,D3,1);}}
  else for(let i=0;i<g.n;i++){const y=lerp(g.y0,g.y1,(i+.7)/(g.n+.4));patch(body,1,...sym(q=>wF(q)-.03),y,y+g.bh,.009,g.bar==='sil'?C.SIL:D3,1);}
  if(g.frame)for(const s of[1,-1])patch(body,1,y=>s*(wF(y)-.025),y=>s*wF(y),g.y0,g.y1,.01,g.frame==='sil'?C.SIL:C.BLK,2);}
 // 下進氣口、兩側導風口、銀色護板（休旅）
 if(st.low){const q=st.low;patch(body,1,...sym(y=>lerp(q[0],q[1],(y-q[2])/(q[3]-q[2]))),q[2],q[3],.004,C.DARK,2);if(q[4])patch(body,1,...sym(y=>lerp(q[0],q[1],(y-q[2])/(q[3]-q[2]))-.03),q[2]+.02,q[3]-.02,.007,GR,2);}
 if(st.vent)for(const s of[1,-1])patch(body,1,K(s*st.vent[0]),K(s*st.vent[1]),st.vent[2],st.vent[3],.006,GR,2);
 if(st.skidF)patch(body,1,K(-st.skidF[0]),K(st.skidF[0]),st.skidF[1],st.skidF[2],.008,C.SIL,1);
 // 尾燈＋（可選）連成一條的燈條
 const t=st.tl;ribbon(body,-1,t[0],t[1],onEnd(t[2],t[3]),.003,C.BLK);ribbon(lampB,-1,t[0]+(t[1]-t[0])*.18,t[1]-(t[1]-t[0])*.18,onEnd(t[2]+.02,t[3]-.02),.007,C.WHT);
 if(st.tbar){const b=st.tbar;patch(body,-1,K(-b[0]),K(b[0]),b[1],b[2],.004,C.BLK,1);patch(lampB,-1,K(-b[0]+.02),K(b[0]-.02),b[1]+.008,b[2]-.008,.007,C.WHT,1);}
 // 下保桿、反光片、車牌凹槽
 CARX.rear(c,...st.rear);
 if(st.skidR)patch(body,-1,K(-st.skidR[0]),K(st.skidR[0]),st.skidR[1],st.skidR[2],.008,C.SIL,1);
 if(st.diff){patch(body,-1,K(-st.diff[0]),K(st.diff[0]),st.diff[1],st.diff[2],.009,GR,1);for(let x=-st.diff[0]+.12;x<st.diff[0]-.08;x+=.16)patch(body,-1,K(x),K(x+.012),st.diff[1],st.diff[2],.012,D3,1);}
 // 排氣管：左右各 n 支（只凸出 1 cm，在碰撞框內）
 if(st.exh){const[x0,y,r,n]=st.exh;for(const s of[1,-1])for(let i=0;i<n;i++)body.geo(CM.T(new THREE.CylinderGeometry(r,r,.07,14),s*(x0+i*r*2.3),y,faceZ(y,-1)+.01,Math.PI/2,0,0),C.CHR);}
 // 尾翼：trunk＝行李廂蓋小擾流（轎車）、duck＝鴨尾（跑車）、roof＝車頂尾翼（休旅）
 if(st.spoil==='trunk'){const z=S.ZR+.04,y=S.belt(z)+.012;body.geo(CM.box([0,y,z+.12],[0,y+.012,z],1.1,.016),C.PAINT);}
 else if(st.spoil==='duck'){const z=S.ZR+.05,y=S.belt(z)+.006;body.geo(CM.box([0,y,z+.16],[0,y+.03,z-.005],1.3,.022),C.PAINT);}
 else if(st.spoil==='roof')CARX.spoiler(c,S.zRr+.03,S.zRr-.1,1.32);
 if(st.rails)CARX.rails(c,...st.rails);
 // 側面：深色門檻條（轎車）、前葉子板導風口（跑車）
 if(st.sill)sidePanel(body,S,[[st.sill[0],st.sill[2]],[st.sill[1],st.sill[2]],[st.sill[1],st.sill[3]],[st.sill[0],st.sill[3]]],D2,.003);
 if(st.fvent)sidePanel(body,S,st.fvent,GR,.003);
 if(st.hmsl){const z=S.zRr-.02,y=c.crY(0,z)+.004;const hm=new THREE.BoxGeometry(.34,.014,.01);hm.translate(0,y,z-.02);lampB.geo(hm,C.WHT);}
}

/* ---------- 參數表 → buildCarGen 規格（造型全部在這裡；lod 由呼叫端帶進來） ---------- */
function ncbSpec(p,lod){const S=Object.assign({},p.base,{lod:lod||0});
 const B=p.belt;S.belt=z=>z>B.zw?B.yw-B.dropF*Math.pow((z-B.zw)/(S.ZF-B.zw),B.pF):B.yw+B.riseR*ss(B.r0,B.r1,z)-(B.tuck||0)*ss(S.ZR+.25,S.ZR,z);
 const sl=p.sill;S.sill=z=>sl[0]+sl[1]*ss(S.ZR+.3,S.ZR,z)+sl[2]*ss(S.ZF-.3,S.ZF,z);
 const W=p.warp;S.warp=(y,z)=>{let d=0;if(z>W.zf){const t=ss(W.zf,S.ZF,z);d-=t*(W.nose*Math.pow(cl((y-W.yn)/W.hn,0,1),1.4)+W.chin*cl((W.yc-y)/.12,0,1));}
  if(z<W.zr){const t=ss(W.zr,S.ZR,z);d+=t*(W.tail*cl((W.yt-y)/.25,0,1)+W.top*cl((y-W.yd)/.2,0,1));}return d;};
 S.yRoof=CARX.roof(...p.roof);const X=p.xr;S.xr=z=>X[0]-X[1]*ss(X[2],X[3],z)+X[4]*ss(X[5],X[6],z);
 S.cladY=p.clad?CARX.arch(S.axF,S.axR,S.rW,S.arR,p.clad[0],p.clad[1]):()=>0;
 if(p.sculpt){const k=p.sculpt;S.c13=1;S.sculpt=(x,y,z,o)=>{o[0]=o[1]=o[2]=0;const ax=Math.abs(x)/S.H0;
  if(z>k.hz){const yb=S.belt(z),ty=ss(yb-.07,yb-.012,y),vx=1-ss(.3,.74,ax),tz=ss(k.hz,k.hz+.35,z)*(1-ss(S.ZF-.3,S.ZF-.02,z)*.6);o[1]=-k.hood*vx*ty*tz;}
  const d=z-S.axR,L=k.hl,g=Math.abs(d)<L?k.haunch*Math.pow(Math.cos(Math.PI*d/(2*L)),2)*ss(.2,.38,y)*(1-ss(S.belt(z)-.1,S.belt(z)-.02,y)):0;if(g)o[0]=x*g;};}
 S.details=c=>ncbDetails(c,p.st);return S;}

const NCB_P={
 /* 中型轎車 sed16：4.82 × 1.86 × 1.45 m、軸距 2.85 m、三廂 5 人座（前 0.88 m、後 1.09 m 外懸）：低引擎蓋、弧形車頂＋長後擋風玻璃順到短行李廂（約 0.6 m）、清楚的腰線、網狀水箱護罩 */
 sed16:{base:{wid:1.86,ht:1.45,ZF:2.03,ZR:-2.79,axF:1.15,axR:-1.70,rW:.343,arR:.41,trk:.795,tw:.225,H0:.915,
   cF:[.55,.26],cR:[.52,.24],sh:[.93,.96],top:[.4,.72,.86],xbF:.87,yF:.2,SIDE:[[.88,.975],[.8,1],[.77,.99],[.62,.997],[.46,.985],[.33,.958]],
   cladCol:'PAINT',cy:.56,darkF:.22,darkR:.27,doorZ:[.99,-.1,-1.22],rail:null,zx:[-2.5,-2.3,1.55,1.75],zRf:.08,zRr:-.78,
   gz:[-2.18,-2.15,-2.1,-2.02,-1.9,-1.75,-1.58,-1.4,-1.2,-1.0,-.78,-.4,-.1,.08,.25,.42,.6,.76,.9,1.02],
   bands:[[-.14,-.05,'b'],[-1.08,.96,'g']],wsW:.885,blW:.885,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'CHR',
   mir:.86,mirY:-.01,plF:.38,plR:.53,tailY:.89,tailX:.72,hoodZ:1.5,hoodTilt:.08},
  belt:{zw:1.0,yw:.94,dropF:.16,pF:1.8,riseR:.095,r0:.6,r1:-2.3,tuck:.035},sill:[.25,.05,.04],
  warp:{zf:1.6,nose:.13,yn:.55,hn:.25,chin:.06,yc:.32,zr:-2.5,tail:.09,yt:.55,top:.07,yd:.88},
  roof:[1.02,.96,.08,1.4,-.78,1.385,-2.18,1.045,1.5,1.55,.028],xr:[.66,.1,-1.0,-2.18,.02,.3,1.0],
  st:{hl:[.62,.7,.36,.36],drl:[.6,.612,.46,.32],gr:{y0:.4,y1:.565,w0:.33,w1:.41,mesh:1,frame:'sil'},low:[.6,.64,.24,.35,1],
   tl:[.85,.95,.3,.26],tbar:[.48,.885,.902],rear:[.72,.24,.36,.38,.45,.62],diff:null,exh:[.5,.27,.028,1],spoil:null}},
 /* 大型四驅休旅 suv16：4.95 × 1.93 × 1.89 m（含車頂行李架）、軸距 2.85 m、7 人座、離地約 22 cm */
 suv16:{base:{wid:1.96,ht:1.89,ZF:2.32,ZR:-2.63,axF:1.37,axR:-1.48,rW:.366,arR:.445,trk:.83,tw:.245,H0:.965,
   cF:[.46,.2],cR:[.28,.12],sh:[.94,.968],top:[.44,.77,.89],xbF:.89,yF:.37,SIDE:[[1.04,.985],[.93,1],[.79,.998],[.69,.985]],
   cladCol:'DARK',cy:.86,darkF:.42,darkR:.46,doorZ:[1.22,.04,-1.0],rail:null,zx:[-2.4,-2.2,1.95,2.1],zRf:.42,zRr:-2.3,
   gz:[-2.56,-2.535,-2.5,-2.44,-2.38,-2.3,-1.9,-1.4,-.9,-.4,0,.42,.6,.8,1.0,1.15,1.25],
   bands:[[-.06,.06,'b'],[-1.08,-1.0,'b'],[-2.26,1.2,'g']],wsW:.885,blW:.885,aCol:'BLK',cCol:'PAINT',roofCol:'PAINT',beltCol:'BLK',
   mir:1.12,mirY:0,plF:.52,plR:.84,tailY:1.07,tailX:.82,hoodZ:1.8,hoodTilt:.08},
  belt:{zw:1.25,yw:1.135,dropF:.11,pF:1.3,riseR:.03,r0:.5,r1:-2.2},sill:[.44,.04,.04],
  warp:{zf:1.9,nose:.13,yn:.78,hn:.3,chin:.06,yc:.5,zr:-2.38,tail:.04,yt:.62,top:.03,yd:1.02},
  roof:[1.25,1.15,.42,1.785,-2.3,1.77,-2.56,1.18,1.4,2.6,.008],xr:[.77,.05,-2.0,-2.56,.02,.6,1.25],clad:[.6,.11],
  st:{hl:[.9,.97,.5,.3],drl:[.86,.875,.56,.26],gr:{y0:.6,y1:.86,w0:.44,w1:.5,n:4,bh:.022,bar:'dark',frame:'blk'},low:[.6,.66,.36,.5,1],skidF:[.4,.4,.46],
   tl:[.93,1.1,.52,.18],tbar:null,rear:[.82,.5,.6,.62,.72,.9],skidR:[.5,.45,.5],exh:[.55,.36,.032,1],spoil:'roof',rails:[.62,.25,-2.05,.06],hmsl:0}},
 /* 雙門跑車 cpe16：4.38 × 1.84 × 1.31 m、軸距 2.58 m、2+2 座硬頂、前置後驅；後輪上方寬體 */
 cpe16:{base:{wid:1.84,ht:1.31,ZF:2.13,ZR:-2.25,axF:1.21,axR:-1.37,rW:.325,arR:.385,trk:.785,tw:.235,H0:.885,
   cF:[.6,.3],cR:[.38,.18],sh:[.92,.95],top:[.4,.72,.86],xbF:.86,yF:.16,SIDE:[[.74,.99],[.62,1],[.5,.99],[.37,.97]],
   cladCol:'PAINT',cy:.34,darkF:.2,darkR:.24,doorZ:[.52,-.76],rail:null,zx:[-2.0,-1.8,1.7,1.9],zRf:-.3,zRr:-.78,
   gz:[-1.98,-1.95,-1.89,-1.79,-1.64,-1.45,-1.2,-.98,-.78,-.55,-.3,-.12,.05,.22,.38,.55],
   bands:[[-.86,-.78,'b'],[-1.45,.5,'g']],wsW:.89,blW:.82,aCol:'BLK',cCol:'PAINT',roofCol:'BLK',beltCol:'BLK',
   mir:.32,mirY:.0,plF:.3,plR:.5,tailY:.8,tailX:.72,hoodZ:1.15,hoodTilt:.14},
  belt:{zw:.55,yw:.845,dropF:.21,pF:1.3,riseR:.05,r0:-.6,r1:-1.6,tuck:.025},sill:[.21,.04,.04],
  warp:{zf:1.45,nose:.21,yn:.38,hn:.28,chin:.05,yc:.24,zr:-1.98,tail:.06,yt:.5,top:.03,yd:.74},
  roof:[.55,.85,-.3,1.285,-.78,1.265,-1.98,.9,1.3,1.3,.006],xr:[.6,.12,-.85,-1.98,.02,-.2,.55],
  sculpt:{hz:.55,hood:.03,hl:.68,haunch:.034},
  st:{hl:[.6,.66,.48,.36],drl:[.585,.596,.5,.32],gr:null,low:[.6,.52,.17,.36,1],
   tl:[.72,.79,.5,.22],tbar:[.5,.735,.75],rear:[.68,.2,.3,.33,.4,.58],diff:[.5,.18,.26],exh:[.36,.2,.035,2],spoil:'duck',fvent:[[.84,.44],[.62,.44],[.62,.5],[.84,.55]]}}};
const SPECS={};for(const k in NCB_P)SPECS[k]=ncbSpec(NCB_P[k]);
for(const k in SPECS)CAR_SPECS[k]=SPECS[k];
// 低細節版（給小車 LOD 系統：CAR_SPECS[k+'lo']，同 [1.6.1-NCK]）；buildCarGen 看 S.lod 減少斷面
const SPECS_LO={};for(const k in NCB_P){SPECS_LO[k+'lo']=ncbSpec(NCB_P[k],1);if(!CAR_SPECS[k+'lo'])CAR_SPECS[k+'lo']=SPECS_LO[k+'lo'];}
// 碰撞框：照模型實際的前後長度（車頭、車尾＋車牌／保桿約 2 cm）；buildCarGen 的 dims 只給前後端，carCorners 原本把外懸平均分
const NCB_BOX={};for(const k in SPECS)NCB_BOX[k]=[SPECS[k].ZF+.025,-SPECS[k].ZR+.025];
{const _cc=carCorners;carCorners=function(){const r=_cc.apply(this,arguments);const b=NCB_BOX[VEH.type];if(b&&car&&car.userData.type===VEH.type){r[0]=b[0];r[1]=b[1];}return r;};}
// 低車身：carBake 的輪拱暗化會把低矮引擎蓋中間也壓暗（同 [1.5-CARS] 的修正），朝上的面只套整體的上下明暗
{const _bk=carBake;carBake=function(P,type){if(!SPECS[type]&&!SPECS_LO[type])return _bk.apply(this,arguments);const ca=P.body.attributes.color,o=ca.array.slice();const r=_bk.apply(this,arguments);
 const pa=P.body.attributes.position,na=P.body.attributes.normal;for(let i=0;i<pa.count;i++){if(na.getY(i)<.5)continue;const k=Math.max(lerp(.6,1,ss(.12,.85,pa.getY(i))),.16);ca.setXYZ(i,o[i*3]*k,o[i*3+1]*k,o[i*3+2]*k);}
 ca.needsUpdate=true;return r;};}
// 透過玻璃看到的座椅剪影：[前排 z, 第二排 z, 第三排 z, 頭枕 y, 頭枕 x, 後方深色玻璃 z]
Object.assign(CAR_INT,{sed16:[-.36,-1.2,-99,1.13,.38,-1.06],suv16:[-.2,-1.05,-1.85,1.47,.4,-1.1],cpe16:[-.64,-1.38,-99,1.03,.37,-.9]});
Object.assign(HQ_STYLE,{sed16:'n16sed',suv16:'n16suv',cpe16:'n16cpe'});
/* 高畫質輪胎與輪框（玩家車）：原本所有車共用「雪胎大塊胎紋＋輪框樣式」的貼圖；這三台用自己的樣式——
   輪框：轎車 5 組雙輻（車削亮面＋鐵灰凹槽）、休旅 6 粗輻、跑車 10 輻 Y 字（石墨色＋亮邊）；胎面：一般公路胎（4 條直溝＋細斜紋刀槽，沒有大塊雪胎花紋），胎側只寫尺寸與 M+S（沒有品牌）。
   照原本 hqWheelDraw 先畫一次（胎側底色、凸起的字帶），再把輪框、胎面、胎側字蓋過去；顏色圖與凹凸圖（bump）都走這裡。 */
const NCB_RIM={n16sed:{base:'multi',size:'225/45R18'},n16suv:{base:'spoke',size:'265/60R18'},n16cpe:{base:'multi',size:'245/40R18'}};
{const _wd=hqWheelDraw;hqWheelDraw=function(g,style,bump){const N=NCB_RIM[style];_wd.call(this,g,N?N.base:style,bump);if(!N)return;try{ncbRimDraw(g,style,bump,N);}catch(e){ncbLog(e,'rim');}};}
function ncbRimDraw(g,style,bump,N){const C=(col,b)=>bump?b:col;g.save();g.translate(256,256);
 const ring=(r,col,b)=>{g.fillStyle=C(col,b);g.beginPath();g.arc(0,0,r,0,7);g.fill();};
 const poly=(pts,col,b)=>{g.fillStyle=C(col,b);g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
 ring(252,'#9ea5ac','#bbb');ring(242,'#d7dce1','#fff');ring(230,'#121417','#222');   // 外緣亮邊＋深色桶身
 if(style==='n16sed'){ring(226,'#2d3237','#333');
  for(let k=0;k<5;k++){g.save();g.rotate(k/5*Math.PI*2);
   for(const o of[-.15,.15]){g.save();g.rotate(o);poly([[-15,-58],[15,-58],[12,-226],[-12,-226]],'#4a5056','#888');poly([[-9,-62],[9,-62],[7,-224],[-7,-224]],'#e4e8ec','#fff');g.restore();}
   g.restore();}
  ring(66,'#3a3f45','#999');ring(56,'#c9ced3','#eee');ring(40,'#8c9298','#ccc');}
 else if(style==='n16suv'){ring(226,'#1a1d20','#222');
  for(let k=0;k<6;k++){g.save();g.rotate(k/6*Math.PI*2);poly([[-26,-60],[26,-60],[32,-224],[-32,-224]],'#7b8188','#aaa');poly([[-19,-66],[19,-66],[24,-220],[-24,-220]],'#c3c8cd','#fff');
   g.fillStyle=C('#5a6067','#999');g.fillRect(-2,-210,4,140);g.restore();}
  ring(78,'#6b7177','#aaa');ring(66,'#b9bec3','#eee');}
 else{ring(226,'#16181b','#222');
  for(let k=0;k<10;k++){g.save();g.rotate(k/10*Math.PI*2);poly([[-10,-60],[10,-60],[7,-150],[-7,-150]],'#3d4247','#777');
   for(const o of[-1,1])poly([[o*2,-150],[o*5,-150],[o*16,-226],[o*6,-226]],'#3d4247','#777');poly([[-3,-64],[3,-64],[2,-148],[-2,-148]],'#8a9198','#ddd');g.restore();}
  g.strokeStyle=C('#c8cdd2','#fff');g.lineWidth=5;g.beginPath();g.arc(0,0,228,0,7);g.stroke();ring(58,'#2b2f33','#777');ring(46,'#4a4f55','#aaa');}
 ring(26,'#2b2f33','#555');for(let k=0;k<5;k++){const a=k/5*Math.PI*2+.6;g.fillStyle=C('#d8dce0','#fff');g.beginPath();g.arc(Math.cos(a)*40,Math.sin(a)*40,6,0,7);g.fill();}
 g.fillStyle=C('#14161a','#222');g.beginPath();g.arc(0,0,13,0,7);g.fill();g.restore();
 // 胎面：一般公路胎（u＝圓周、v＝橫向），4 條直溝、溝之間細斜刀槽、胎肩短橫溝
 g.fillStyle=C('#2c2e31','#d0d0d0');g.fillRect(512,0,512,256);g.fillStyle=C('#0e0f11','#202020');
 const gr=style==='n16suv'?[40,98,158,216]:[48,104,152,208],gw=style==='n16suv'?13:10;for(const y of gr)g.fillRect(512,y-gw/2,512,gw);
 g.strokeStyle=C('#18191b','#5a5a5a');g.lineWidth=2;
 for(let x=512;x<1030;x+=style==='n16suv'?18:14){for(let i=0;i<gr.length-1;i++){g.beginPath();g.moveTo(x,gr[i]+gw/2);g.lineTo(x+8,gr[i+1]-gw/2);g.stroke();}}
 for(let x=512;x<1030;x+=style==='n16suv'?22:28){g.fillRect(x,0,style==='n16suv'?7:5,gr[0]-gw);g.fillRect(x+10,gr[3]+gw,style==='n16suv'?7:5,256-gr[3]-gw);}
 // 胎側字：蓋掉原本的雪胎字樣，只寫尺寸與 M+S
 g.fillStyle=C('#26282b','#808080');g.fillRect(512,350,512,56);g.fillStyle=C('#3b3e42','#d0d0d0');g.font='700 30px "Barlow Condensed",Arial,sans-serif';g.textBaseline='middle';
 for(let x=530;x<1024;x+=256)g.fillText(N.size+'  M+S',x,378);}
Object.assign(F24_CARFAM,{sed16:'hybrid',suv16:'suv',cpe16:'hybrid'});
Object.assign(GAERO,{sed16:.40,suv16:.66,cpe16:.40});
// 標準畫質的車內（v24 家族）：轎車黑＋暖木色飾條、休旅深灰、跑車黑＋夕陽橘飾條與運動雙錶
// door／door2 也是 v24 車內 A 柱的顏色（高畫質時跟 CK14 的 A 柱疊在一起看得到），用深色才不會在柱子旁邊多一條亮邊
Object.assign(F24_CARX,{sed16:{meter:'digital',theme:'amber',wheel:{sp:3,r:.18,t:.021,silver:1},screen:'mid',
  c:{top:'#1e2023',top2:'#1a1c1f',face:'#2a2c30',low:'#1c1d20',trim:'#8a6a4a',door:'#25272b',door2:'#34363a',head:'#8a867e',arm:'#3b3d42',sil:'#c9ced4'}},
 suv16:{meter:'binnacle',theme:'amber',wheel:{sp:3,r:.188,t:.024,silver:1},screen:'float',
  c:{top:'#2a2b2e',top2:'#242528',face:'#3a3c40',low:'#202124',trim:'#9aa0a6',door:'#2b2c30',door2:'#3a3c40',head:'#6a6862',arm:'#3e4044',sil:'#b8bcc2'}},
 cpe16:{meter:'sport',theme:'orange',wheel:{sp:3,r:.172,t:.027,sport:1},screen:'small',
  c:{top:'#141517',top2:'#111214',face:'#1c1d20',low:'#141517',trim:'#d4561c',door:'#1d1e21',door2:'#26272a',head:'#1c1d1f',arm:'#2a2b2e',sil:'#b8bcc2'}}});

/* ---------- 車色：三台各 3 種專屬色＋5 種基本色（主色：轎車海軍藍、休旅橄欖綠、跑車夕陽橘） ---------- */
const COL=[{k:'n16_navy',n:'深海軍藍',hex:0x1f2d44,css:'#1f2d44',flop:.5,pearl:0x020a18,coat:.92},
 {k:'n16_bronze',n:'暖銅灰',hex:0x7a6a58,css:'#7a6a58',flop:.6,pearl:0x1a1208,coat:.85},
 {k:'n16_wine',n:'酒紅',hex:0x5a1a24,css:'#5a1a24',flop:.5,pearl:0x180208,coat:.9},
 {k:'n16_olive',n:'橄欖綠',hex:0x4d5440,css:'#4d5440',flop:.62,pearl:0x080a02,coat:.75},
 {k:'n16_sand',n:'沙丘米',hex:0xb9a588,css:'#b9a588',flop:.7,pearl:0x1a140a,coat:.78},
 {k:'n16_steel',n:'鋼鐵藍灰',hex:0x4a5866,css:'#4a5866',flop:.58,pearl:0x040a12,coat:.85},
 {k:'n16_orange',n:'夕陽橘',hex:0xd4561c,css:'#d4561c',flop:.55,pearl:0x200602,coat:.95},
 {k:'n16_teal',n:'湖光青',hex:0x1f6f78,css:'#1f6f78',flop:.55,pearl:0x021216,coat:.92},
 {k:'n16_violet',n:'暮紫',hex:0x3c2a52,css:'#3c2a52',flop:.5,pearl:0x0a0414,coat:.92}];
for(const c of COL)if(!CAR_COLORS.some(x=>x.k===c.k))CAR_COLORS.push(c);
const PAL={sed16:['n16_navy','n16_bronze','n16_wine','pearl','silver','black','gray','blue'],suv16:['n16_olive','n16_sand','n16_steel','pearl','silver','black','gray','khaki'],
 cpe16:['n16_orange','n16_teal','n16_violet','red','pearl','silver','black','mustard']};
const OWN=COL.map(c=>c.k);
function ncbBtn(box,cls,k){const c=CAR_COLORS.find(x=>x.k===k);const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.dataset.v=k;b.title=i18nT(c.n);
 if(cls==='ux-sw'){b.className='ux-sw';b.setAttribute('aria-label',i18nT(c.n));b.innerHTML='<span class="ux-dot"></span>';b.firstChild.style.background=c.css;}
 else{b.innerHTML='<span class="dot"></span><span></span>';b.children[0].style.background=c.css;b.children[1].textContent=c.n;}box.appendChild(b);}
// 設定頁的車色列、選車視窗的色票：補上專屬色的按鈕；開這三台時只顯示自己的 8 色、開別台時藏起專屬色
function ncbColSync(){const p=PAL[settings.car];
 const box=document.querySelector('.csw');if(box){for(const k of OWN)if(!box.querySelector('[data-v="'+k+'"]'))ncbBtn(box,'',k);
  box.querySelectorAll('button').forEach(b=>{const v=b.dataset.v;if(p)b.hidden=!p.includes(v);else if(OWN.includes(v))b.hidden=true;b.setAttribute('aria-checked',String(v===settings.carColor));});}
 const bar=$('uxPickBar');if(bar){const sw=bar.querySelector('.ux-sw')&&bar.querySelector('.ux-sw').parentNode;if(sw)for(const k of OWN)if(!bar.querySelector('.ux-sw[data-v="'+k+'"]'))ncbBtn(sw,'ux-sw',k);
  bar.querySelectorAll('.ux-sw').forEach(b=>{const v=b.dataset.v;if(p)b.hidden=!p.includes(v);else if(OWN.includes(v))b.hidden=true;b.setAttribute('aria-checked',String(v===settings.carColor));});}}

/* ---------- 選車資料 ---------- */
const G16={
 sed16:{n:'中型轎車',seats:5,lay:'ff',d:'前驅／電動四驅',m:1480,Iz:2700,a:1.15,b:1.70,h:.52,Fmax:5200,P:130000,grp:[2],
  note:'5 人座油電三廂轎車：重心低、過彎穩，行李廂大小一般；商務、兩人旅行常租。底盤低，深雪和路邊雪堆容易卡。'},
 suv16:{n:'大型四驅休旅（7 人座）',seats:7,lay:'awd',d:'常時四驅',m:2180,Iz:4200,a:1.37,b:1.48,h:.72,Fmax:7600,P:175000,grp:[5,'h'],
  note:'7 人座常時四驅休旅：底盤高，深雪比較不容易卡，北海道冬天很適合；但車重約 2.2 噸、重心高，煞車距離長，彎道和下坡要提早減速。'},
 cpe16:{n:'雙門跑車（2+2）',seats:4,lay:'fr',d:'後驅（沒有四驅）',m:1280,Iz:1850,a:1.21,b:1.37,h:.45,Fmax:5600,P:160000,grp:[2],
  note:'硬頂 2+2 座後驅跑車：比敞篷小跑車更有力、更寬，重心很低；雨天和雪地油門稍大，車尾就會甩出去。'}};
for(const k in G16){const g=G16[k];GCARS[k]=g;CARS[k]={m:g.m,Iz:g.Iz,a:g.a,b:g.b,h:g.h,Fmax:g.Fmax,P:g.P};CAR_DESC[k]=g.n+'：'+g.note;TMASS[k]=g.m;}
// 車款順序：轎車接在油電轎車後面、跑車接在敞篷小跑車後面、大型休旅接在常時四驅休旅後面
for(const[k,after]of[['sed16','prius'],['cpe16','rs15'],['suv16','forester']]){if(GCAR_ORDER.includes(k))continue;const i=GCAR_ORDER.indexOf(after);GCAR_ORDER.splice(i<0?GCAR_ORDER.length:i+1,0,k);}
// 開機時已經建好的車款格補上卡片（選車視窗是之後才建，會照 GCAR_ORDER 自己建）
function ncbCards(){for(const grid of document.querySelectorAll('.gm-cgrid'))for(const k of NCB.keys){if(grid.querySelector('.gm-car[data-v="'+k+'"]'))continue;const G=GCARS[k],b=gameEl('button','gm-car',null,null);b.type='button';b.dataset.v=k;b.setAttribute('role','radio');
  b.innerHTML=gameCarImgTag('gm-cimg')+'<b></b><span class="gm-cmeta"></span><span class="gm-cnote"></span>';b.querySelector('b').textContent=G.n;b.querySelector('.gm-cmeta').textContent=G.seats+' 人座 · '+G.d;b.querySelector('.gm-cnote').textContent=G.note;
  const im=b.querySelector('img');if(im){const u=gameCarImg(k);if(u)im.src=u;}b.addEventListener('click',()=>gameSelectCar(k));
  const f=grid.parentNode&&grid.parentNode.querySelector('.gm-cfilt [aria-pressed="true"]'),fv=f&&f.dataset.f;if(fv&&fv!=='all')b.hidden=!G.grp.map(String).includes(fv);
  const prev=GCAR_ORDER[GCAR_ORDER.indexOf(k)-1],pc=prev&&grid.querySelector('.gm-car[data-v="'+prev+'"]');if(pc)pc.after(b);else grid.appendChild(b);}
 ncbImgs();}
function ncbImgs(){for(const im of document.querySelectorAll('.gm-car img')){if(im.getAttribute('src'))continue;const b=im.closest('.gm-car'),u=b&&gameCarImg(b.dataset.v);if(u)im.src=u;}}

/* ---------- 驅動：跑車沒有四驅（選了自動改兩驅；換回別台時由 [1.5-CARS] 照 C15.was4 還原四驅） ---------- */
const NO4={cpe16:1};
function ncbDriveFix(){if(!NO4[settings.car])return false;if(settings.drive!=='4wd')return false;settings.drive='ff';C15.was4=true;try{localStorage.setItem('snowdojo.c15was4','1');}catch(e){}persist();
 try{gameCarsSync();}catch(e){}try{gameDriveLabel();}catch(e){}if(state==='brief')try{gameBriefFrNote();}catch(e){ncbLog(e,'drive brief');}return true;}
// 跑車：[1.5-CARS] 的 c15DriveFix 不認得這台，C15.was4 為真時會把四驅還原回來 → 包在外面時先把記號藏起來
function ncbNo4Wrap(k,fn){if(!NO4[k])return fn();const w=C15.was4;C15.was4=false;try{return fn();}finally{C15.was4=C15.was4||w;}}
{const _ds=gameDriveSplit;gameDriveSplit=function(fourWD,kmh){return _ds(NO4[VEH.type]?false:fourWD,kmh);};}
function ncbDriveBtns(){if(!NO4[settings.car])return;document.querySelectorAll('[data-set="drive"] [data-v="4wd"],.u26-onoff[data-k="drive"] [data-v="4wd"]').forEach(b=>{if(!b.hidden)b.hidden=true;});}
const CPE_DRV='這台只有後驅（沒有四驅）：馬力大，雪地、雨天起步和彎中油門要很輕，車尾容易甩出去。';
const SUV_DRV='這台是常時四驅（低速、起步時前後扭力平均分配）：深雪起步、爬坡穩，但車重，煞車距離比小車長。';
{const _dl=gameDriveLabel;gameDriveLabel=function(){_dl.apply(this,arguments);try{ncbDriveBtns();const seg=document.querySelector('[data-set="drive"]'),p=seg&&seg.parentNode.querySelector('p');
  if(p&&settings.car==='cpe16')p.textContent=CPE_DRV;else if(p&&settings.car==='suv16')p.textContent=SUV_DRV;}catch(e){ncbLog(e,'drive label');}};}
{const _ps=u26PickSync;u26PickSync=function(){const r=_ps.apply(this,arguments);try{ncbDriveBtns();}catch(e){}return r;};}
// 行前說明的後驅提醒：原本是 10 人座廂型車的句子，跑車換成自己的（[1.5-CARS] 先把它自己的換回原句，這裡再換）
const CPE_NOTE='你選的是後驅的雙門跑車（沒有四驅）：馬力大，雪地、雨天起步和彎中油門要很輕，車尾容易甩出去。';
function ncbBriefNote(){const n=$('brNote');if(!n)return;const t=gameTxt(n);let u=t.split(CPE_NOTE).join(GFR_NOTE);if(VEH.type==='cpe16')u=u.split(GFR_NOTE).join(CPE_NOTE);if(u!==t)n.textContent=u;}
{const _ob=openBrief;openBrief=function(i){const r=_ob.apply(this,arguments);try{ncbBriefNote();}catch(e){ncbLog(e,'brief');}return r;};}
{const _bf=gameBriefFrNote;gameBriefFrNote=function(){try{const n=$('brNote');if(n){const t=gameTxt(n),u=t.split(CPE_NOTE).join(GFR_NOTE);if(u!==t)n.textContent=u;}}catch(e){ncbLog(e,'brief fr');}
  _bf.apply(this,arguments);try{ncbBriefNote();}catch(e){ncbLog(e,'brief fr2');}};}

/* ---------- 選車 ---------- */
// 車色記憶：從一般車換到這三台前記住原本的顏色（snowdojo.ncbcol），從這三台換回一般車時還原（那台能用的話）
function ncbBasePal(k){try{const f=window.__dojo&&window.__dojo.c13Pal;if(f)return f(k);}catch(e){}return['pearl','silver','black','gray','red','blue','mustard','khaki'];}
{const _s=gameSelectCar;gameSelectCar=function(k){const col=settings.carColor,prev=settings.car;
  if(PAL[k]&&!PAL[prev]&&!NCB.noMem){try{localStorage.setItem('snowdojo.ncbcol',col);}catch(e){}}
  const r=ncbNo4Wrap(k,()=>_s.apply(this,arguments));
  try{if(settings.car!==k)return r;ncbDriveFix();const p=PAL[k];
   if(p){const want=p.includes(col)?col:p[0];if(settings.carColor!==want){settings.carColor=want;persist();try{setPlayerPaint();}catch(e){}}}
   else if(PAL[prev]&&OWN.includes(col)){let c0=null;try{c0=localStorage.getItem('snowdojo.ncbcol');}catch(e){}   // 從專屬色換回一般車：[1.3] 會先改成紅色，這裡還原原本的顏色
    const ok=window.__dojo&&window.__dojo.c15&&window.__dojo.c15.C15_PAL&&window.__dojo.c15.C15_PAL[k]?window.__dojo.c15.C15_PAL[k]:ncbBasePal(k);
    if(c0&&ok.includes(c0)&&settings.carColor!==c0){settings.carColor=c0;persist();try{setPlayerPaint();}catch(e){}}}
   ncbColSync();try{uxPickSync();}catch(e){}try{gameDriveLabel();}catch(e){}}catch(e){ncbLog(e,'select');}return r;};}
{const _pc=gameCarPickClose;gameCarPickClose=function(){NCB.noMem=1;try{return _pc.apply(this,arguments);}finally{NCB.noMem=0;}};}
{const _us=uxPickSync;uxPickSync=function(){const r=_us.apply(this,arguments);try{ncbColSync();}catch(e){}return r;};}
{const _cs=gameCarsSync;gameCarsSync=function(){try{ncbCards();}catch(e){ncbLog(e,'cards');}const r=_cs.apply(this,arguments);try{ncbColSync();ncbDriveBtns();}catch(e){ncbLog(e,'sync');}return r;};}

/* ---------- 物理：休旅底盤高（新雪阻力小、卡在雪堆時挖得慢） ---------- */
{const _ph=physStep;physStep=function(dt,inp){if(VEH.type!=='suv16')return _ph.apply(this,arguments);
  const F=SURF.fresh,rr0=F.rr,c=sim,dig0=c.dig||0;F.rr=rr0*.7;let r;try{r=_ph.apply(this,arguments);}finally{F.rr=rr0;}
  if(c.dig>dig0)c.dig=dig0+(c.dig-dig0)*.5;return r;};}

/* ---------- 車內：眼睛位置（跑車長車頭：往後移到車頂前緣後面） ---------- */
const EYEZ={cpe16:-.42};
{const _cc=visCockpitCam;visCockpitCam=function(){_cc.apply(this,arguments);try{const dz=car&&EYEZ[car.userData.type];if(!dz)return;
 _ve.set(0,0,dz);car.userData.body.getWorldQuaternion(_vq);_ve.applyQuaternion(_vq);camera.position.add(_ve);camera.updateMatrixWorld();sky.position.copy(camera.position);}catch(e){ncbLog(e,'eye');}};}
/* 高畫質車內（[1.4-CABIN] CK14_SPEC）：鏡頭空間（眼睛＝原點），車子中線 x＝-.37。
   車頂前緣（tY/tZ）＝後照鏡支架與行車記錄器的根部：三台都照自己的擋風玻璃角度放，鏡子掛在車頂內襯上。 */
Object.assign(CK14_SPEC,{
 // 中型轎車：黑色儀表板＋暖木色飾條、寬螢幕、3 輻方向盤、旋鈕排檔
 sed16:{gB:-.23,gZ:-1.15,tY:.26,tZ:-.38,pR:.38,pL:-1.12,pw:.085,qw:0,dY:-.245,dZ:-.68,face:-.57,fZ:-.6,lip:.03,
  meter:'tft',wheel:{sp:3,r:.18,t:.021,pad:'round',sil:1},wb:[-.38,-.5,-.37],scr:{k:'wide',w:.3,h:.11},shift:'console',eye:0,
  c:{top:'#1e2023',top2:'#1a1c1f',face:'#2a2c30',trim:'#8a6a4a',low:'#1c1d20',pil:'#2b2c2f',head:'#8a867e',door:'#25272b',door2:'#c9c2b6',arm:'#3b3d42',acc:'#e8c088',st:'#c9c2b6'},
  mt:{top:1,face:1,low:0,pil:5},ex:['wood','stitch','ambient'],theme:'amber'},
 // 大型四驅休旅：高坐姿、粗厚的儀表板、遮罩數位儀表、懸浮螢幕、方型方向盤
 suv16:{gB:-.33,gZ:-1.08,tY:.37,tZ:-.48,pR:.4,pL:-1.14,pw:.1,qw:.16,dY:-.33,dZ:-.7,face:-.66,fZ:-.6,lip:.05,chunky:1,
  meter:'tfthood',wheel:{sp:3,r:.188,t:.024,pad:'square',sil:1},wb:[-.41,-.5,-.42],scr:{k:'float',w:.26,h:.15},shift:'console',eye:-.06,
  c:{top:'#2a2b2e',top2:'#242528',face:'#3a3c40',trim:'#9aa0a6',low:'#202124',pil:'#2e2f33',head:'#6a6862',door:'#2b2c30',door2:'#6b5a48',arm:'#3e4044',acc:'#f0a040',st:'#b08a5a'},
  mt:{top:1,face:1,low:0,pil:5},ex:['stitch','tray'],theme:'amber'},
 // 雙門跑車：低坐姿、黑色內裝＋夕陽橘縫線、轉速＋車速雙錶、平底方向盤、圓形出風口
 cpe16:{gB:-.21,gZ:-.95,tY:.21,tZ:-.36,pR:.35,pL:-1.08,pw:.08,qw:0,dY:-.22,dZ:-.62,face:-.52,fZ:-.56,lip:.03,chunky:1,
  meter:'sport',wheel:{sp:3,r:.172,t:.027,pad:'round',dcut:1,acc:'#d4561c'},wb:[-.37,-.47,-.34],scr:{k:'inDash',w:.19,h:.1},shift:'console',eye:.06,
  c:{top:'#141517',top2:'#111214',face:'#1c1d20',trim:'#3a3c40',low:'#141517',pil:'#18191b',head:'#1c1d1f',door:'#1d1e21',door2:'#a8361c',arm:'#2a2b2e',acc:'#ff7a3a',st:'#d4561c'},
  mt:{top:1,face:1,low:0,pil:5},ex:['stitch','roundvent'],theme:'orange'}});
// 標準畫質運動儀表中間寫 AWD：跑車改成 RWD（同 [1.5-CARS] 的小跑車）
{const _m=f24Meter;f24Meter=function(g,w,h,gear,kmh,st){const r=_m.apply(this,arguments);try{if(st==='sport'&&car&&car.userData.type==='cpe16'){g.fillStyle='#0e1013';g.fillRect(w*.44,h*.58,w*.12,h*.16);
   g.fillStyle='#ffb070';g.font='600 '+Math.round(h*.08)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('RWD',w*.5,h*.66);}}catch(e){ncbLog(e,'meter');}return r;};}

/* ---------- 聲音 ---------- */
Object.assign(G24_CARSND,{sed16:'hybrid',suv16:'v6',cpe16:'hatch'});
G24_CARX.sed16=Object.assign({},G24_CARX.prius,{pitch:.9,sub:.36,ins:.55,exh:1.05,evP:.78});                       // 油電：比油電轎車低沉、隔音好
G24_CARX.suv16=Object.assign({},G24_CARX.alphard,{pitch:.9,sub:.5,exh:1.35,ins:.65,drive:.06,lump:.02});           // V6：比大型保母車粗一點
G24_CARX.cpe16=Object.assign({},G24_CARX.rs15||G24_CARX.fit,{pitch:.92,sub:.38,exh:1.6,bright:1.2,max:7200,ins:.22,drive:.34,gs:4000,sw:1});   // 四缸渦輪：排氣大、有渦輪哨音
Object.assign(G24_VOX,{sed16:G24_VOX.prius,suv16:G24_VOX.alphard||G24_VOX.noah,cpe16:G24_VOX.rs15||G24_VOX.yaris});

/* ---------- 出發：驅動、教練提醒 ---------- */
function ncbWinter(){try{const s=L&&L.season;if(s&&s!=='all')return s==='winter';return !(L&&L.g19&&settings.season&&settings.season!=='winter');}catch(e){return true;}}
const TIPS={sed16:['轎車底盤低：深雪、路邊雪堆、停車場的積雪不要硬開進去，容易卡住刮底','車身長約 4.8 m：停車格、窄路轉彎時前後多留空間','重心低、過彎穩，但雪地煞車距離一樣長：車距拉開'],
 suv16:['車重約 2.2 噸：煞車距離比小車長，下坡和彎道前提早減速','常時四驅起步、爬坡穩，不代表煞得住：冰上一樣會滑','座位高、看得遠，但車頭前方近處和車尾看不到：起步、倒車多確認','重心高：彎道和緊急閃避不要猛打方向盤'],
 cpe16:['馬力大：濕路、彎中油門踩深，車尾會滑出','車身寬、後窗小：換車道轉頭確認，窄路會車慢慢過','座位很低：跟大車要拉開車距，才看得到前方和紅綠燈']};
const CPE_WIN='後驅跑車：雪地起步、彎中油門要非常輕，車尾容易甩出去';
{const _sr=startRun;startRun=function(){try{ncbDriveFix();}catch(e){ncbLog(e,'start pre');}
  const r=ncbNo4Wrap(settings.car,()=>_sr.apply(this,arguments));
  try{const lv=LEVELS[levelIdx],k=VEH.type;NCB.said={};
   if(state==='run'&&!tut&&lv&&!lv.quiz&&TIPS[k]){let tip,kind='info';
    if(k==='cpe16'&&ncbWinter()){tip=CPE_WIN;kind='warn';}else{const T=TIPS[k];tip=T[(NCB.tipN[k]=(NCB.tipN[k]||0)+1)%T.length];}
    NCB.lastTip=tip;coach(tip,kind,3.4,2);}}catch(e){ncbLog(e,'start');}
  return r;};}

/* ---------- 開機時：存檔裡的新車／新車色（原本的檢查在這段之前，那時還不認得） ---------- */
try{const s0=JSON.parse(localStorage.getItem('snowdojo.settings')||'null');if(s0){let ch=false;
  if(G16[s0.car]&&settings.car!==s0.car){settings.car=s0.car;ch=true;}
  const p=PAL[settings.car];if(p){const want=p.includes(s0.carColor)?s0.carColor:p.includes(settings.carColor)?settings.carColor:p[0];if(settings.carColor!==want){settings.carColor=want;ch=true;}}
  if(NO4[settings.car]&&settings.drive==='4wd'){settings.drive='ff';C15.was4=true;ch=true;}
  if(ch){applyCar(settings.car);try{ensurePlayerCar();}catch(e){}try{setPlayerPaint();}catch(e){}}}}catch(e){ncbLog(e,'restore');}
try{ncbCards();gameCarsSync();}catch(e){ncbLog(e,'init');}
queueMicrotask(()=>{try{ncbImgs();}catch(e){ncbLog(e,'imgs');}});
try{if(window.__dojo)window.__dojo.ncb161={NCB,NCB_P,ncbSpec,SPECS,G16,PAL,NCB_BOX,CPE_NOTE,CPE_DRV,SUV_DRV,CPE_WIN,TIPS,ncbWinter};}catch(e){}
})();
