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
   PHY161.off=true 可以回到原本行為（測試比較用）。 */
const PHY161={off:false,c0:.35,c1:.6,cMax:1.6,ck:{on:true,k:.8,kLvl:.6,max:.157,maxUp:.06,eyeUp:.1,tau:.55,p:0,net:0,n:0,act:false},err:0};
function phy161Log(e,w){try{if(PHY161.err++<3)console.warn('[1.6.1-PHY] '+w,e);}catch(_){}}
function phy161Drive(c,rev,u){const F=c.engF;
 if(PHY161.off)return rev?-F*(u<0.5?1:0):F*(u>-0.5?1:0);
 const dir=rev?-1:1;let Fd=dir*F;
 const back=-dir*u;   // >0＝往檔位反方向滑（m/s）
 if(back>0.02){const b=clamp(1-(c.brk||0)/0.1,0,1);if(b>0)Fd+=dir*VEH.m*Math.min(PHY161.cMax,PHY161.c0+PHY161.c1*back)*clamp(back/0.3,0,1)*b;}
 return Fd;}
{const _gl=gearLogic;gearLogic=function(dt,inp){try{const c=sim;if(!PHY161.off&&c.gear==='R'&&c.u>0.3)c.revMoved=false;}catch(e){phy161Log(e,'gear');}return _gl.apply(this,arguments);};}
/* ---------- 車內視角：俯仰隨坡度平滑微調 ----------
   使用者回報：車內視角上坡時前面的路看不太到（箱根：7% 直線接 3.5% 髮夾彎，前面的路比車身平面低，沉到引擎蓋／導航條後面）。
   做法：鏡頭淨俯仰角＝車身俯仰 ×(1−kLvl)＋前方路面修正，然後平滑（時間常數 0.55 秒）：
   ① 上坡稍微往下看、下坡稍微往上看（抵銷車身俯仰的 kLvl＝60%，像人的頭會自然保持水平一點）；
   ② 看前方 10 m／(14～30 m，隨車速) 兩個路面點：比車身平面低（坡頂、上坡接平緩的彎）就往下看、比較高（坡底）就往上看（k＝80%）；
   ③ 坡度一階一階變（箱根 7%↔3.5%）時車身俯仰會瞬間跳，鏡頭改成平滑跟上，不再一頓一頓；
   ④ 額外俯仰：往下最多 9°、往上最多 3.4°（下坡不要抬太多看到天空）；往下看時眼睛跟著抬高最多 10 cm（像人上坡時坐直往前探），引擎蓋擋住的範圍變小、前方路面露出更多。平地＝0（完全不變）；只動車內視角（追車視角、重播、教練示範截圖的 camHook 都不經過這裡）。 */
const _p161q=new THREE.Quaternion(),_p161x=new THREE.Vector3(1,0,0);
function phy161CkTarget(){const c=sim;const dpsi=wrapA(c.psi-c.roadH),th=Math.atan(L.grade(c.s)*Math.cos(dpsi));
 const dir=Math.cos(dpsi)>=0?1:-1,hE=1.25,eyeY=c.y+hE;let dl=0,w=0;
 for(const[D,wt] of [[10,.4],[clamp(14+Math.max(c.u,0)*.8,14,30),.6]]){const s2=clamp(c.s+dir*D,0,totalLen-1);if(Math.abs(s2-c.s)<4)continue;const p=posAt(s2,c.d),dist=Math.hypot(p.x-c.x,p.z-c.z);if(dist<4)continue;
  dl+=wt*(Math.atan2(p.y-eyeY,dist)-(th-Math.atan(hE/dist)));w+=wt;}
 if(w>0)dl/=w;dl=clamp(dl,-.2,.2);
 return{th,net:th*(1-PHY161.ck.kLvl)+PHY161.ck.k*dl};}
{const _uc=updateCamera;updateCamera=function(dt,attract){const K=PHY161.ck;try{
  if(K.on&&!PHY161.off&&VIEW.cockpit&&state==='run'&&car&&L&&!L.pad&&!(window.__dojo&&window.__dojo.camHook)&&!(typeof GR!=='undefined'&&GR.on)){
   const T=phy161CkTarget();if(!cam.init||K.n===0||!isFinite(K.net))K.net=T.net;else K.net+=(T.net-K.net)*(1-Math.exp(-Math.min(dt,.1)/K.tau));
   K.p=clamp(K.net-T.th,-K.max,K.maxUp);K.n++;K.act=true;}else{K.act=false;K.n=0;K.p=0;}}catch(e){K.act=false;K.p=0;phy161Log(e,'ck target');}
  return _uc.apply(this,arguments);};}
{const _cc=visCockpitCam;visCockpitCam=function(){const r=_cc.apply(this,arguments);try{const K=PHY161.ck;if(K.act&&K.p&&state==='run'){_p161q.setFromAxisAngle(_p161x,K.p);camera.quaternion.multiply(_p161q);if(K.p<0){camera.position.y+=K.eyeUp*clamp(-K.p/K.max,0,1);sky.position.copy(camera.position);}camera.updateMatrixWorld();}}catch(e){phy161Log(e,'ck cam');}return r;};}
/* ===== [1.6.1-PHY] end ===== */
