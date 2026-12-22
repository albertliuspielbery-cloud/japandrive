/* ===== [1.6.1-PHY] 坡道起步：後滑中踩油門會往前（R 檔往前滑時踩油門會往後）；後滑速度合理；車內視角隨坡度微調俯仰 =====
   使用者實機回報（1.6）：D 檔沒踩油門車會往後滑，這時踩油門車不會往前，一定要先踩煞車停住再踩油門才會動。
   原因：physStep 的驅動力寫成 D 檔 u>−0.5 才有、R 檔 u<0.5 才有——車往檔位反方向滑超過 0.5 m/s（1.8 km/h）油門就完全沒作用。
   改法（physStep 原處只改一行，改呼叫 phy161Drive）：
   ① 驅動力不再看滑行方向：油門一踩，引擎力照樣往檔位方向推，先抵銷後滑、再往前加速（真車也是這樣）。
   ② 自排變矩器的「反轉阻力」：車往檔位反方向滑、沒踩煞車時，加一個往檔位方向、隨滑速變大的力（最多 1.6 m/s²），
      像真的自排車在 D 檔停坡上：緩坡幾乎不動、7% 坡約 1 km/h 慢慢往後退，不會越滑越快。平地、往前開、停住時完全不變。
      這個力跟引擎力一樣走輪胎抓地力上限（冰雪上照樣會打滑）。
   ③ R 檔往前滑時踩 ↑：原本「倒車過、停住、按 ↑」會換回 D；車子往前滑（>1 km/h）時這時候的 ↑ 是要往後推，不算要換 D。
   觸控踏板、鍵盤、手把都走同一個 readInput → physStep，所以三種一致。
   ④ 交叉審查修正：反轉阻力在倒滑 2～4 m/s 之間淡出到 0，而且不超過驅動輪剩下的抓地（不會因為它判成空轉、亮 TRC）。
   PHY161.off=true 可以回到原本行為（測試比較用）。 */
const PHY161={off:false,c0:.35,c1:.6,cMax:1.6,vFade0:2,vFade1:4,gripK:.8,ck:{on:true,k:.8,kLvl:.6,max:.157,maxUp:.06,eyeUp:.15,tau:.55,p:0,net:0,n:0,act:false,grpEye:false,app:false,dy:0,q0:null,qP:null},err:0};
function phy161Log(e,w){try{if(PHY161.err++<3)console.warn('[1.6.1-PHY] '+w,e);}catch(_){}}
// 反轉阻力（[1.6.1-PHY] 交叉審查修正）：倒滑 2～4 m/s 之間淡出到 0（撞牆彈回、甩尾轉圈時倒退很快，不是停坡慢慢退，不該有這個力）；
// 而且不超過驅動輪剩下的抓地（摩擦圓扣掉側向力，×0.8，比 TRC 門檻 0.92、空轉門檻 0.98 都低）→ 冰上也不會因為這個力被判成輪子空轉、亮 TRC。
// capF／capR：physStep 這一步的前／後軸抓地上限（physStep 原處那一行多傳兩個參數）。
function phy161Drive(c,rev,u,capF,capR){const F=c.engF;PHY161.cr=0;
 if(PHY161.off)return rev?-F*(u<0.5?1:0):F*(u>-0.5?1:0);
 const dir=rev?-1:1;let Fd=dir*F;
 const back=-dir*u;   // >0＝往檔位反方向滑（m/s）
 if(back>0.02&&back<PHY161.vFade1){const b=clamp(1-(c.brk||0)/0.1,0,1);
  if(b>0){let cr=VEH.m*Math.min(PHY161.cMax,PHY161.c0+PHY161.c1*back)*clamp(back/0.3,0,1)*b*clamp((PHY161.vFade1-back)/(PHY161.vFade1-PHY161.vFade0),0,1);
   if(cr>0&&capF!=null){const kmh=Math.abs(u)*KMH,w4=settings.drive==='4wd';let fd=w4?(kmh<30?.6:.85):1;if(VEH.layout&&VEH.layout!=='ff')fd=gameDriveSplit(w4,kmh)[0];
    const K=PHY161.gripK,aF=K*Math.sqrt(Math.max(0,capF*capF-(c.FyF||0)**2)),aR=K*Math.sqrt(Math.max(0,(capR||0)**2-(c.FyR||0)**2));
    if(fd>.02)cr=Math.min(cr,aF/fd-Math.abs(F));if(fd<.98)cr=Math.min(cr,aR/(1-fd)-Math.abs(F));}
   if(cr>0){Fd+=dir*cr;PHY161.cr=cr;}}}   // PHY161.cr：這一步加了多少反轉阻力（N，測試用）
 return Fd;}
{const _gl=gearLogic;gearLogic=function(dt,inp){try{const c=sim;if(!PHY161.off&&c.gear==='R'&&c.u>0.3)c.revMoved=false;}catch(e){phy161Log(e,'gear');}return _gl.apply(this,arguments);};}
/* ---------- 車內視角：俯仰隨坡度平滑微調 ----------
   使用者回報：車內視角上坡時前面的路看不太到（箱根：7% 直線接 3.5% 髮夾彎，前面的路比車身平面低，沉到引擎蓋／導航條後面）。
   做法：鏡頭淨俯仰角＝車身俯仰 ×(1−kLvl)＋前方路面修正，然後平滑（時間常數 0.55 秒）：
   ① 上坡稍微往下看、下坡稍微往上看（抵銷車身俯仰的 kLvl＝60%，像人的頭會自然保持水平一點）；
   ② 看前方 10 m／(14～30 m，隨車速) 兩個路面點：比車身平面低（坡頂、上坡接平緩的彎）就往下看、比較高（坡底）就往上看（k＝80%）；
   ③ 坡度一階一階變（箱根 7%↔3.5%）時車身俯仰會瞬間跳，鏡頭改成平滑跟上，不再一頓一頓；
   ④ 額外俯仰：往下最多 9°、往上最多 3.4°（下坡不要抬太多看到天空）；往下看時眼睛跟著抬高最多 15 cm（像人上坡時坐直往前探；交叉審查後由 10 提到 15，因為車內群組不再跟著轉），引擎蓋、儀表板、導航條擋住的範圍變小、前方路面露出更多。平地＝0（完全不變）；只動車內視角（追車視角、重播、教練示範截圖的 camHook 都不經過這裡）。 */
const _p161q=new THREE.Quaternion(),_p161x=new THREE.Vector3(1,0,0),_p161D=new THREE.Quaternion(),_p161L=new THREE.Quaternion();
PHY161.ck.q0=new THREE.Quaternion();PHY161.ck.qP=new THREE.Quaternion();
const _p161T={th:0,net:0},_p161W=[.4,.6];   // 每幀重用（不新建陣列／物件）
function phy161CkTarget(){const c=sim;const dpsi=wrapA(c.psi-c.roadH),th=Math.atan(L.grade(c.s)*Math.cos(dpsi));
 const dir=Math.cos(dpsi)>=0?1:-1,hE=1.25,eyeY=c.y+hE;let dl=0,w=0;
 for(let j=0;j<2;j++){const D=j===0?10:clamp(14+Math.max(c.u,0)*.8,14,30),wt=_p161W[j];const s2=clamp(c.s+dir*D,0,totalLen-1);if(Math.abs(s2-c.s)<4)continue;const p=posAt(s2,c.d),dist=Math.hypot(p.x-c.x,p.z-c.z);if(dist<4)continue;
  dl+=wt*(Math.atan2(p.y-eyeY,dist)-(th-Math.atan(hE/dist)));w+=wt;}
 if(w>0)dl/=w;dl=clamp(dl,-.2,.2);
 _p161T.th=th;_p161T.net=th*(1-PHY161.ck.kLvl)+PHY161.ck.k*dl;return _p161T;}
{const _uc=updateCamera;updateCamera=function(dt,attract){const K=PHY161.ck;K.app=false;try{
  if(K.on&&!PHY161.off&&VIEW.cockpit&&state==='run'&&car&&L&&!L.pad&&!(window.__dojo&&window.__dojo.camHook)&&!(typeof GR!=='undefined'&&GR.on)){
   const T=phy161CkTarget();if(!cam.init||K.n===0||!isFinite(K.net))K.net=T.net;else K.net+=(T.net-K.net)*(1-Math.exp(-Math.min(dt,.1)/K.tau));
   K.p=clamp(K.net-T.th,-K.max,K.maxUp);K.n++;K.act=true;}else{K.act=false;K.n=0;K.p=0;}}catch(e){K.act=false;K.p=0;phy161Log(e,'ck target');}
  return _uc.apply(this,arguments);};}
// 鏡頭：加俯仰＋往下看時眼睛抬高（最多 15 cm）。記下加之前的姿態（q0）、加之後（qP）、抬高量（dy），給下面車內群組用
{const _cc=visCockpitCam;visCockpitCam=function(){const r=_cc.apply(this,arguments);const K=PHY161.ck;K.app=false;try{if(K.act&&K.p&&state==='run'){K.q0.copy(camera.quaternion);_p161q.setFromAxisAngle(_p161x,K.p);camera.quaternion.multiply(_p161q);K.qP.copy(camera.quaternion);
  K.dy=K.p<0?K.eyeUp*clamp(-K.p/K.max,0,1):0;if(K.dy){camera.position.y+=K.dy;sky.position.copy(camera.position);}camera.updateMatrixWorld();K.app=true;}}catch(e){phy161Log(e,'ck cam');}return r;};}
/* ---------- 車內群組（VCK.grp：基本車內、F24、CK14、未來車、導航條、門鏡座…）不跟著額外俯仰（交叉審查修正） ----------
   原本 visCockpitUpdate 每幀把 VCK.grp 照抄鏡頭姿態 → 車內內裝跟著鏡頭轉、車外引擎蓋／門鏡不轉 → 坡上內外錯位（2 m 外引擎蓋差約 20 cm）。
   改成物理一致：只有「頭」低下去、抬高，車內內裝跟車身固定（跟環顧 LOOK 的做法一樣：dashboard stays with the car）。
   做法：最外層包 visCockpitUpdate，呼叫裡面之前先把鏡頭暫時轉回「沒有額外俯仰」（只拿掉 PHY 加的那一段，環顧、晃動等其他人加的保留），
   眼睛抬高也暫時扣掉（grpEye=false；true＝車內群組跟著眼睛抬高），LOOK.baseQ 同理；裡面每一層（基本、環顧、F24、高畫質、[1.6.1-MIR] 鏡座…）
   看到的都是車身固定的姿態，不管段落合併順序；呼叫完再把鏡頭加回去（用反運算，不覆蓋裡面別人對鏡頭的修改）。 */
{const _vu=visCockpitUpdate;visCockpitUpdate=function(dt,P,wk){const K=PHY161.ck;
  if(!K.app||state!=='run'||!VIEW.cockpit||!car)return _vu.apply(this,arguments);
  let lk=false,dy=0;try{_p161D.copy(K.qP).invert().premultiply(K.q0);camera.quaternion.premultiply(_p161D);
   if(typeof LOOK!=='undefined'&&LOOK.applied&&LOOK.baseQ){LOOK.baseQ.premultiply(_p161D);lk=true;}
   if(!K.grpEye&&K.dy){dy=K.dy;camera.position.y-=dy;}camera.updateMatrixWorld();}catch(e){phy161Log(e,'ck grp');}
  try{return _vu.apply(this,arguments);}
  finally{try{_p161L.copy(_p161D).invert();camera.quaternion.premultiply(_p161L);if(lk)LOOK.baseQ.premultiply(_p161L);if(dy)camera.position.y+=dy;camera.updateMatrixWorld();}catch(e){phy161Log(e,'ck grp restore');}}};}
/* ===== [1.6.1-PHY] end ===== */
