/* ===== [1.7-NAV] 新玩法 1「跟著日文導航開」（完整版）：導航只講日文，聽懂、照做——換對車道、在對的路口轉；轉錯會「リルート」（重新規劃），回到岔路前再聽一次，多算 45 秒 =====
   使用者 2026-12-22 核准設計（設計_日文導航.md）。路線：地方都市郊外 → 溫泉旅館，約 2.3 km（地名虛構）；導航句為日本車用導航常見說法（通用句，非任何品牌）；車道那句的句型根據車廠導航說明書的語音範例「右（左）側1車線を走行してください」（manual.toyota.jp 高速車線案内）。
   指示 7 個：信号を左方向（號誌路口左轉）、しばらく道なり（陷阱：路往右彎，直直的小路不是）、2つ目の信号を右方向（第 1 個號誌直走）、その先左方向（接著左轉）、
   右側の車線を走行してください（一方通行兩車道，左車道前面會分出去）、斜め左方向（Y 字路靠左）、目的地周辺。
   岔路：用 [1.7-FORK] 的分支畫成真的支路（碰撞＝畫面），開進錯的路（離開主線、過了判定點）→ 淡出 2 秒＋小地圖畫繞回的路 → 放回該路口前約 120 m、再唸一次。
   字幕三段：全開（日文＋中文＋箭頭卡＋導航畫面路線）、只有關鍵字（日文關鍵詞上色＋中文小標＋箭頭卡）、只有日文（只有日文字幕，沒有箭頭卡、沒有路線線條；拿 A 解鎖成就「聽得懂日文導航」）。
   暖身「聽音辨方向」：簡報頁裡 6 題，聽一句、點 ← ↑ → 或「車線」；沒有日文聲音時顯示日文字當讀題。
   語音：[1.7-FORK] 的 fkSayJa（speechSynthesis lang ja-JP；沒有日文聲音照樣字幕＋「ポーン」＋震動）。
   講評：聽懂率（第一次就做對的指示 ÷ 全部）、轉錯次數、リルート多花的時間、違規；每一句 ✓／✕、可以再聽一次；錯最嚴重的那句有中文解說＋重聽。
   A：轉錯 0、車線全對、違規 0；B：轉錯 ≤1；其他 C。完整版才能玩（App 未解鎖時鎖頭→解鎖頁；網頁版、測試頁全開）。 */
const NV={ui:{},lvl:'kw',err:0,warm:null,objs:null};
const NV_KEY='jnav17';
function nvLog(e,w){if(NV.err++<6){console.warn('[1.7-NAV]',w,e);try{__elog(e,'nav17 '+w);}catch(_){}}}
try{const v=localStorage.getItem('jdojo.nav17lv');if(v==='full'||v==='kw'||v==='ja')NV.lvl=v;}catch(e){}
/* ---------- 路線 ---------- */
const NV_R1=14/GQ90,NV_R4=12/GQ90,NV_RB=50/(Math.PI/6),NV_RY=60/(35*Math.PI/180);
const NV_X={j1:330,b2:600,j2:850,j3:1050,j4:1134,ow0:1146,lf:1460,ow1:1650,y6:1950,fin:2235};
// 車道分岔（一方通行，左車道往左分出去）：δ(s)＝分出去的距離
const NV_LF={s0:1440,k:Math.tan(15*Math.PI/180)/120,e:60};
function nvLfD(s){const t=s-NV_X.lf;if(t<=0)return 0;if(t<=NV_LF.e)return NV_LF.k*t*t;return NV_LF.k*NV_LF.e*NV_LF.e+2*NV_LF.k*NV_LF.e*(t-NV_LF.e);}
const NV_LFN=NV_X.lf+Math.sqrt(5.0/NV_LF.k),NV_LFG=NV_X.lf+Math.sqrt(3.0/NV_LF.k);   // 鼻端（分開 5 m）、導流帶起點（分開 3 m）
/* ---------- 錯路（分支）規格 ---------- */
function nvStub(id,X,R,ang,len,w,opt){return Object.assign({id,kind:'ray',X,xi:R,la:0,ang,w:w||7.7,len:len||46,cap:true,wall:'snow',wrong:true,commit:12,marks:nvStubMarks},opt||{});}
function nvBox(id,X,R){return{id,kind:'box',X,xi:R-3.85,la:0,ang:0,w:7.7,len:7.7,cap:false};}
const NV_FK=[
 nvBox('j1b',NV_X.j1,NV_R1),nvStub('j1s',NV_X.j1,NV_R1,0),nvStub('j1r',NV_X.j1,NV_R1,-Math.PI/2),
 nvStub('b2',NV_X.b2,0,0,58,6.2,{commit:0,outM:1.2,y:true}),
 nvStub('j2l',NV_X.j2,0,Math.PI/2),nvStub('j2r',NV_X.j2,0,-Math.PI/2),
 nvBox('j3b',NV_X.j3,NV_R1),nvStub('j3s',NV_X.j3,NV_R1,0),nvStub('j3l',NV_X.j3,NV_R1,Math.PI/2),
 nvBox('j4b',NV_X.j4,NV_R4),nvStub('j4s',NV_X.j4,NV_R4,0,40,6.4),nvStub('j4r',NV_X.j4,NV_R4,-Math.PI/2,40,6.4),
 {id:'lf',kind:'sd',s0:NV_LF.s0,s1:NV_X.lf+125,step:3,breaks:[NV_LFN-0.002,NV_LFN],drawIn:2.9,wall:'snow',cap:true,wrong:true,commit:0,outM:1.0,
  dIn:s=>s<NV_LFN?2.0:nvLfD(s)-0.35,dOut:s=>BANK+nvLfD(s),gore:{s0:NV_LFG,s1:NV_LFN,dA:()=>3.0,dB:s=>nvLfD(s),step:2.2,ang:0.55},marks:nvLfMarks},
 nvStub('y6',NV_X.y6,0,0,62,7.0,{commit:0,outM:1.2,y:true})];
/* ---------- 指示 ---------- */
// 轉錯放回路口前，重唸的句子（re／reBy；沒寫＝near）：要說「放回的位置」接下來該做的事，不是原本那一句
//   第 1 個號誌轉錯 → 放回第 1 個號誌前：還有兩個號誌，要說「2つ目」；第 2 個右轉後的左轉轉錯 → 放回時右轉已經做完，只剩左轉
const NV_RE2={jp:'この先、<em>2つ目の信号</em>を<em>右方向</em>です。',zh:'前方第 2 個紅綠燈右轉。',kw:['第 2 個紅綠燈','右轉']};
const NV_I=[
 {id:'i1',X:NV_X.j1,dec:NV_X.j1+20,dir:'L',sig:'j1',name:'本町三丁目',wrong:['j1s','j1r'],back:{d:210},
  far:{s:40,jp:'およそ<em>300メートル先</em>、<em>信号</em>を<em>左方向</em>です。',zh:'約 300 公尺後，在紅綠燈左轉。',kw:['300 m','紅綠燈','左轉']},
  near:{s:258,jp:'まもなく、<em>信号</em>を<em>左方向</em>です。',zh:'快到了：在紅綠燈左轉。',kw:['馬上','紅綠燈','左轉']},
  ex:'「左方向」＝左轉；「信号を」＝在有紅綠燈的那個路口。'},
 {id:'i2',re:'far',X:NV_X.b2,dec:NV_X.b2+52,dir:'S',wrong:['b2'],back:{d:480},
  far:{s:385,jp:'しばらく<em>道なり</em>です。',zh:'接下來順著路走（不用轉）。',kw:['順著路走','不用轉']},
  ex:'「道なり」＝順著道路走：路往右彎就跟著彎，岔出去直直的小路不是。'},
 {id:'i3',main:'far',reBy:{j2l:NV_RE2,j2r:NV_RE2},X:NV_X.j3,dec:NV_X.j3+22,dir:'R',sig:'j3',name:'市役所前',wrong:['j2l','j2r','j3s','j3l'],back:{d:930,j2l:730,j2r:730},
  far:{s:655,jp:'およそ<em>400メートル先</em>、<em>2つ目の信号</em>を<em>右方向</em>です。',zh:'約 400 公尺後，第 2 個紅綠燈右轉。',kw:['400 m','第 2 個紅綠燈','右轉']},
  near:{s:978,jp:'まもなく、<em>右方向</em>です。<em>その先</em>、<em>左方向</em>です。',zh:'快到了：右轉，接著左轉。',kw:['馬上右轉','接著左轉']},
  ex:'「2つ目の信号」＝第 2 個紅綠燈。第 1 個（中央一丁目）要直走。'},
 {id:'i4',re:{jp:'まもなく、<em>左方向</em>です。',zh:'快到了：左轉。',kw:['馬上','左轉']},X:NV_X.j4,dec:NV_X.j4+20,dir:'L',wrong:['j4s','j4r'],back:{d:1068},noFar:true,
  ex:'「その先」＝接著的下一個路口：右轉完約 70 公尺就要左轉。'},
 {id:'i5',X:NV_X.lf,dec:NV_X.lf+70,lane:'R',wrong:['lf'],back:{d:1330},
  far:{s:1195,jp:'この先、<em>右側の車線</em>を走行してください。',zh:'前方請走右車道。',kw:['右車道']},
  near:{s:1360,jp:'<em>右側の車線</em>を走行してください。',zh:'請走右車道。',kw:['右車道']},
  ex:'「右側の車線」＝右邊的車道。左車道前面會分出去（往港的路）。'},
 {id:'i6',X:NV_X.y6,dec:NV_X.y6+62,dir:'BL',name:'湯の川',wrong:['y6'],back:{d:1830},
  far:{s:1680,jp:'およそ<em>300メートル先</em>、<em>斜め左方向</em>です。',zh:'約 300 公尺後，往斜左邊（Y 字路靠左）。',kw:['300 m','斜左','Y 字路']},
  near:{s:1888,jp:'まもなく、<em>斜め左方向</em>です。',zh:'快到了：往斜左邊。',kw:['馬上','斜左']},
  ex:'「斜め左」＝Y 字路往左前方那條，不是直角左轉。'},
 {id:'i7',X:NV_X.fin,dest:true,
  far:{s:2115,jp:'まもなく、<em>目的地周辺</em>です。',zh:'快到目的地了。',kw:['目的地']},
  end:{s:2222,jp:'<em>目的地周辺</em>です。音声案内を終了します。',zh:'到了目的地附近。語音導航結束。',kw:['目的地']}}];
const NV_DEC=NV_I.filter(i=>!i.dest);
const NV_DEST='こもれび旅館';
// 這關會聽到（簡報頁）
const NV_GLOSS=[['左方向／右方向','左轉／右轉'],['斜め左方向','斜前方往左（Y 字路口）'],['道なりです','順著路走，不用轉'],['右側の車線を走行してください','先換到右邊車道'],['2つ目の信号','第 2 個紅綠燈'],['目的地周辺です','快到了']];
/* ---------- 關卡 ---------- */
const NV17=Object.assign(g19Common(),{key:NV_KEY,name:'跟著日文導航開',tag:'情境玩法 · 市區',cardN:'',town:true,tod:'day',g19v:40,nav17:true,fk17Go:'出發',fk17Objs:()=>NV.objs?NV.objs.cars:[],rulesKeepLeft:true,rulesFirstS:10,
 rulesFirstSay:'這關導航只講日文：聽清楚再轉。日本靠左行駛',
 short:'導航只講日文：聽懂「左方向」「道なり」「2つ目の信号」「右側の車線」「斜め左」，照做；轉錯會重新規劃路線（リルート）。',
 segs:[{len:330},{len:14,r:NV_R1},{len:256},{len:50,r:-NV_RB},{len:400},{len:14,r:-NV_R1},{len:70},{len:12,r:NV_R4},{len:804},{len:60,r:NV_RY},{len:260}],
 surf:()=>'dry',startS:8,finishS:99999,grade:()=>0,
 rules:[{k:'limit',s:14,v:40},{k:'limit',s:NV_X.ow1+12,v:40}],
 scene:'地方都市的郊外開到溫泉旅館，約 2.3 公里（地名虛構）。租來的車導航只講日文：聽一句、照做。路口有紅綠燈、順著路彎的陷阱、Y 字路，還有一段一方通行的兩車道。轉錯不會失敗，導航會重新規劃路線，回到路口前再聽一次。白天、乾燥路面。',
 tips:['先聽方向：「左方向」左轉、「右方向」右轉、「斜め左」Y 字路往左前方。','「2つ目の信号」＝第 2 個紅綠燈：第 1 個要直走，邊開邊數。','「道なり」＝順著路走：路彎就跟著彎，直直岔出去的小路不是。','「右側の車線」＝先換到右邊的車道：左車道前面會分出去。','聽不清楚就點字幕條的「再聽一次」。'],
 goal:'A：轉錯 0、車線全對、違規 0；B：轉錯 1 次以內；其他 C。用「只有日文」拿 A 解鎖成就「聽得懂日文導航」。',
 tick(L0,st,c,dt){return nvTick(L0,st,c,dt);},evaluate(st){return nvEval(this,st);},
 fk17NoLamp:[NV_X.j1,NV_X.j3,NV_X.y6,NV_X.lf-40].map(x=>[x-130,x-30]),fk17:NV_FK,fk17Town:()=>nvTownSpots(),fk17Build(grp,lv){nvBuild(grp,lv);},fk17Keep:null});
NV17.lede=NV17.short;
try{USE[NV_KEY]=['油門','煞車','方向盤'];GTOPIC[NV_KEY]='日文導航';}catch(e){}
queueMicrotask(()=>queueMicrotask(()=>{try{fkRegLevel(NV17,1);}catch(e){nvLog(e,'reg');}}));
// 路口不放牆的區段（市區的人行道在路口壓平、房子讓開）
{const _rc=gameRulesCompile;gameRulesCompile=function(lv){const out=_rc(lv);try{if(lv&&lv.nav17){for(const z of[[NV_X.j1-3,NV_X.j1+14+10],[NV_X.j2-4.6,NV_X.j2+4.6],[NV_X.j3-3,NV_X.j3+14+10],[NV_X.j4-3,NV_X.j4+12+9],[NV_X.b2+6,NV_X.b2+56],[NV_X.y6+6,NV_X.y6+60],[NV_X.lf-2,NV_X.lf+68]])GX.r.push(z);GX.n=GX.r.length;}}catch(e){nvLog(e,'gx');}return out;};}
// 市區房子讓開支路：借用 gameTownBuild 的「止まれ」「右／左轉」支路讓位
function nvTownSpots(){return[{k:'stop',s:NV_X.j2-6,_nv:1},{k:'lturn',s:NV_X.j1,R:NV_R1,_nv:1},{k:'rturn',s:NV_X.j3,R:NV_R1,_nv:1},{k:'lturn',s:NV_X.j4,R:NV_R4,_nv:1},{k:'rturn',s:NV_X.b2,R:0,_nv:1},{k:'lturn',s:NV_X.y6,R:0,_nv:1}];}
// 靠左判定：一方通行（兩條車道同方向）和錯路裡不算
{const _rt=gameRulesTick;gameRulesTick=function(dt){const lv=L;if(lv&&lv.nav17){const s=sim.s,W=FK.where,skip=(s>NV_X.ow0-4&&s<NV_X.ow1)||(W&&W.b&&W.out);if(skip){const k=lv.rulesKeepLeft;lv.rulesKeepLeft=false;try{return _rt(dt);}finally{lv.rulesKeepLeft=k;}}}return _rt(dt);};}
/* ---------- 標線 ---------- */
function nvStubMarks(b,B){const y=B.y+0.006,sp=b.sp,o=b.o,f=b.f,l=b.l,u0=sp.y?18:5.5,u1=b.len-6;if(u1<=u0)return;
 const P=(la)=>[[o.x+f[0]*u0+l[0]*la,o.z+f[1]*u0+l[1]*la],[o.x+f[0]*u1+l[0]*la,o.z+f[1]*u1+l[1]*la]];
 fkStrip(B.Mk,P(0),0.075,-0.075,y,sp.w>7?[3,3]:[2,4]);if(sp.w>7){fkStrip(B.Mk,P(sp.w/2-0.85),0.06,-0.06,y);fkStrip(B.Mk,P(-sp.w/2+0.85),0.06,-0.06,y);}
 // 支路上的停止線（出來的那一側＝面向路口、左側車道）
 if(!sp.y){const a=[o.x+f[0]*(u0-0.2)+l[0]*0,o.z+f[1]*(u0-0.2)+l[1]*0],c=[o.x+f[0]*(u0-0.2)-l[0]*(sp.w/2-0.4),o.z+f[1]*(u0-0.2)-l[1]*(sp.w/2-0.4)];fkStrip(B.Mk,[a,c],0.22,-0.22,y);}
 // 人行道＋路緣（牆的位置＝路緣）
 for(const sg of[1,-1]){const E=[];for(let i=0;i<b.L.length;i++){const q=sg>0?b.L[i]:b.R[i];E.push(q);}const Ei=E.slice(sp.y?3:1);if(Ei.length<2)continue;
  nvCurb(B,b,Ei,sg);}
 // 盡頭的路緣
 const n=b.L.length-1;fkStrip(B.Cb,[b.L[n],b.R[n]],0,2.6,b.y+0.15,null,[0.66,0.64,0.6]);}
// 路緣石＋人行道：沿邊界每 1 m 一段，壓到主線或別條支路的那幾段不畫（不然路口中間會有一道路緣）
function nvCurb(B,b,E,sg){for(let i=0;i<E.length-1;i++){const a=E[i],c=E[i+1],L0=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(L0));if(L0<0.05)continue;const lx=(c[1]-a[1])/L0,lz=-(c[0]-a[0])/L0;
  const free=(x,z)=>{for(const q of FK.B)if(q!==b&&fkInB(q,x,z))return false;const l=fkLoc(x,z,b.kind==='sd'?(b.sp.s0+b.sp.s1)/2:b.X,200);return Math.abs(l.d)>BANK+0.02;};
  for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,p0=[a[0]+(c[0]-a[0])*t0,a[1]+(c[1]-a[1])*t0],p1=[a[0]+(c[0]-a[0])*t1,a[1]+(c[1]-a[1])*t1],mx=(p0[0]+p1[0])/2,mz=(p0[1]+p1[1])/2;
   if(!free(mx+lx*sg*0.1,mz+lz*sg*0.1))continue;fkStrip(B.Cb,[p0,p1],0,sg*0.22,b.y+0.16,null,[0.72,0.71,0.68]);
   for(const[o0,o1]of[[0.22,1.4],[1.4,2.6]])if(free(mx+lx*sg*o1,mz+lz*sg*o1))fkStrip(B.Cb,[p0,p1],sg*o0,sg*o1,b.y+0.15,null,[0.66,0.64,0.6]);}}}
function nvLfMarks(b,B){const y=B.y+0.006,P=(s0,s1,f,st)=>{const o=[];for(let s=s0;s<=s1+1e-6;s+=st||3){const q=Math.min(s,s1),p=posAt(q,f(q));o.push([p.x,p.z]);}return o;};
 // 分出去的路：外側線、內側線（鼻端之後）
 fkStrip(B.Mk,P(NV_X.lf,NV_X.lf+118,s=>3.0+nvLfD(s)),0.075,-0.075,y);fkStrip(B.Mk,P(NV_LFN,NV_X.lf+118,s=>nvLfD(s)+0.1),0.075,-0.075,y);
 // 路緣＋人行道（左＝外側）
 const E=P(NV_X.lf+2,NV_X.lf+125,s=>BANK+nvLfD(s));nvCurb(B,b,E,1);
 // 分隔島（主線左路緣和分出去的路之間，鼻端之後）：路緣＋草
 const I0=P(NV_LFN,NV_X.lf+124,()=>BANK),I1=P(NV_LFN,NV_X.lf+124,s=>nvLfD(s)-0.35);
 fkStrip(B.Cb,I0,0,0.22,b.y+0.16,null,[0.72,0.71,0.68]);fkStrip(B.Cb,I1,0,-0.22,b.y+0.16,null,[0.72,0.71,0.68]);
 for(let s=NV_LFN+0.5;s<NV_X.lf+123;s+=2){const a=BANK+0.22,c=nvLfD(s)-0.35-0.22;if(c<=a+0.05)continue;const p0=posAt(s,a),p1=posAt(s,c),p2=posAt(s+2,Math.max(a+0.05,nvLfD(s+2)-0.57)),p3=posAt(s+2,a);fkQuadF(B.Cb,[p0.x,p0.z],[p1.x,p1.z],[p2.x,p2.z],[p3.x,p3.z],b.y+0.17,[0.36,0.5,0.27]);}}
/* ---------- 世界：號誌、斑馬線、停止線、支路房子、一方通行、車道箭頭、案内標識、旅館 ---------- */
const NV_SIG={};   // j1/j2/j3 → {mats:[g,y,r], st}
function nvBuild(grp,lv){const M=FK.M,Mk=fkBuf(),Cb=fkBuf(),Hs=[];const y0=pts[0].y;
 const jc=(X,R)=>{const h=fkH(X),B=posAt(X,0);return{h,B,c:gAt(B,h,R,0)};};
 // 斑馬線＋停止線（主線上，路口前）
 const zebra=(s1)=>{for(let d=-2.9;d<2.9;d+=0.9){const a=posAt(s1,d),b=posAt(s1,d+0.45),c=posAt(s1+3.2,d+0.45),e=posAt(s1+3.2,d);fkQuadF(Mk,[a.x,a.z],[b.x,b.z],[c.x,c.z],[e.x,e.z],a.y+0.045);}};
 const stopL=(s)=>{const a=posAt(s,0.1),b=posAt(s,2.95),c=posAt(s+0.45,2.95),e=posAt(s+0.45,0.1);fkQuadF(Mk,[a.x,a.z],[b.x,b.z],[c.x,c.z],[e.x,e.z],a.y+0.046);};
 for(const[X,R]of[[NV_X.j1,NV_R1],[NV_X.j3,NV_R1]]){zebra(X-4.6);stopL(X-6.2);}
 zebra(NV_X.j2-7.2);stopL(NV_X.j2-8.6);
 // 號誌（日本式橫式三燈：左綠、中黃、右紅）：路口遠端左角的柱子＋懸臂
 const sig=(k,X,R)=>{const J=jc(X,R),f=gFwd(J.h),l=gLeft(J.h),c=J.c;const px=c.x+f[0]*(3.85+1.6)+l[0]*(3.85+1.3),pz=c.z+f[1]*(3.85+1.6)+l[1]*(3.85+1.3);
  const G=[0.62,0.64,0.66];fkBox(Cb,px,pz,J.B.y,J.B.y+6.2,J.h,0.12,0.12,G);const armL=6.4;fkBox(Cb,px-l[0]*armL/2,pz-l[1]*armL/2,J.B.y+5.54,J.B.y+5.66,J.h,0.06,armL/2,G);
  const hx=px-l[0]*(armL-1.2),hz=pz-l[1]*(armL-1.2);fkBox(Cb,hx,hz,J.B.y+4.92,J.B.y+5.54,J.h,0.14,0.88,[0.3,0.32,0.34]);fkBox(Cb,hx-f[0]*0.08,hz-f[1]*0.08,J.B.y+5.54,J.B.y+5.62,J.h,0.26,0.97,G);
  const mats=[0x1d6e47,0x7a5a14,0x7a1a14].map(cc=>new THREE.MeshBasicMaterial({color:cc}));const ON=[0x3cf0a0,0xffc21a,0xff3b2e],OFF=[0x16402c,0x4a3a10,0x4a1310];
  const lm3=[];[-0.56,0,0.56].forEach((o,i)=>{const lm=new THREE.Mesh(new THREE.CircleGeometry(0.225,20),mats[i]);lm.position.set(hx-f[0]*0.15-l[0]*o*-1,J.B.y+5.23,hz-f[1]*0.15-l[1]*o*-1);lm.rotation.y=J.h+Math.PI;grp.add(lm);lm3.push(lm);});
  NV_SIG[k]={mats,ON,OFF,lm:lm3,st:'',stop:X-(k==='j2'?8.6:6.2)};};
 sig('j1',NV_X.j1,NV_R1);sig('j2',NV_X.j2,0);sig('j3',NV_X.j3,NV_R1);
 // 支路兩側的房子（牆在路緣，房子在人行道後面 ＝ 碰不到也不會被撞穿）
 for(const b of FK.B){const sp=b.sp;if(sp.kind!=='ray'||!sp.wrong)continue;const R2=rng(4000+b.id.charCodeAt(0)*31+b.id.length*7),o=b.o,f=b.f,l=b.l,hw=sp.w/2;
  for(const sg of[1,-1])for(let u=(sp.y?24:12);u<b.len-6;u+=9+R2()*3){const w=7+R2()*2,dp=7+R2()*3,ht=5+R2()*3,la=sg*(hw+2.6+0.6+dp/2);
   Hs.push({x:o.x+f[0]*(u+w/2)+l[0]*la,z:o.z+f[1]*(u+w/2)+l[1]*la,h:b.h,w,dp,ht,c:[0.86,0.82,0.74,0.78,0.79,0.8,0.93,0.92,0.89][Math.floor(R2()*3)*3]});}
  // 盡頭：橫在路口的一排房子
  const ue=b.len+2.6+0.6+4.5;Hs.push({x:o.x+f[0]*ue,z:o.z+f[1]*ue,h:b.h+Math.PI/2,w:sp.w+6,dp:9,ht:6.5,c:0.9});}
 if(Hs.length){const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0xffffff,map:gameFacadeTex()}),Hs.length),rf=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0x7e8a94}),Hs.length);
  const Mx=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),V=new THREE.Vector3(),C=new THREE.Color();
  Hs.forEach((q,k)=>{E.set(0,q.h,0);Q.setFromEuler(E);V.set(q.x,y0+q.ht/2,q.z);S.set(q.dp,q.ht,q.w);Mx.compose(V,Q,S);im.setMatrixAt(k,Mx);const cc=typeof q.c==='number'?q.c:q.c;im.setColorAt(k,C.setScalar(cc));V.set(q.x,y0+q.ht+0.15,q.z);S.set(q.dp+0.6,0.32,q.w+0.6);Mx.compose(V,Q,S);rf.setMatrixAt(k,Mx);});
  im.userData.fk17=rf.userData.fk17=1;grp.add(im,rf);}
 // 一方通行：標誌（入口兩側）、車道箭頭、分岔前的實線
 try{gSignPost(grp,posAt(NV_X.ow0+10,4.55),fkH(NV_X.ow0+10),'oneway',1.1,2.9);gSignPost(grp,posAt(NV_X.ow0+220,4.55),fkH(NV_X.ow0+220),'oneway',1.1,2.9);}catch(e){nvLog(e,'oneway');}
 const arrow=(s,d,kind)=>{const t=nvArrowTex(kind),p=posAt(s,d),m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,4.6),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:0.92,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.rotation.order='YXZ';m.rotation.y=p.h+Math.PI;m.rotation.x=-Math.PI/2;m.position.set(p.x,p.y+0.05,p.z);m.renderOrder=3;grp.add(m);};
 for(const s of[NV_X.lf-90,NV_X.lf-40]){arrow(s,LANE,'bl');arrow(s,-LANE,'up');}
 {const a=[],st=NV_X.lf-80;for(let s=st;s<=NV_X.lf+2;s+=3){const p=posAt(s,0);a.push([p.x,p.z]);}fkStrip(Mk,a,0.075,-0.075,posAt(st,0).y+0.047);}
 // 主線左車道過了分岔：斜紋（導流帶延伸到島）
 {const e=NV_X.lf+70;for(let s=NV_X.lf+3;s<e;s+=2.4){const d1=Math.min(2.85,nvLfD(s)-0.2,0.2+(e-s)*0.06);if(d1<0.6)continue;const p0=posAt(s,0.2),p1=posAt(s+1.8,d1),p2=posAt(s+2.25,d1),p3=posAt(s+0.45,0.2);fkQuadF(Mk,[p0.x,p0.z],[p1.x,p1.z],[p2.x,p2.z],[p3.x,p3.z],p0.y+0.046);}
  const bd=[];for(let s=NV_X.lf+2;s<=e;s+=2){const p=posAt(s,Math.min(2.95,0.2+(e-s)*0.06));bd.push([p.x,p.z]);}fkStrip(Mk,bd,0.07,-0.07,posAt(e,0).y+0.047);}
 // 分岔前的門架：車道方向（左車道 ← 港、右車道 ↑ 温泉）
 try{fkGantry(grp,NV_X.lf-70,5.4,-5.0,5.9,nvLaneSignTex(),5.6,1.6,0,Cb);}catch(e){nvLog(e,'gantry');}
 // 案内標識（藍底）：路口前約 80 m 左側
 for(const[X,k]of[[NV_X.j1,'j1'],[NV_X.j3,'j3'],[NV_X.y6,'y6']])try{const s1=12+32*Math.floor((X-55-12)/32)-3;fkBoard(grp,nvGuideTex(k,Math.round((X-s1)/10)*10),s1,5.8,2.6,1.9,2.3,{B:Cb});}catch(e){nvLog(e,'guide');}
 // 目的地：旅館（左側，和風：深色瓦屋頂）＋招牌
 {const p=posAt(NV_X.fin+6,16),h=fkH(NV_X.fin);const Bd=fkBuf();fkBox(Bd,p.x,p.z,p.y,p.y+6.5,h,10,7,[0.86,0.82,0.72]);fkBox(Bd,p.x,p.z,p.y+6.5,p.y+7.3,h,11,8,[0.25,0.27,0.3]);
  fkBox(Bd,p.x,p.z,p.y+7.3,p.y+8.3,h,8,5,[0.22,0.24,0.27]);const g=new THREE.Mesh(fkGeo(Bd,true),M.vc);g.userData.fk17=1;grp.add(g);
  fkBoard(grp,fkBoardTex('nv_ryokan',512,180,(gg,w,hh)=>{gg.fillStyle='#3a2a1c';gg.fillRect(0,0,w,hh);gg.strokeStyle='#d8c39a';gg.lineWidth=6;gg.strokeRect(8,8,w-16,hh-16);fkTxt(gg,'温泉旅館　'+NV_DEST,w/2,hh/2,64,w*0.9,'#f3e6c8');}),NV_X.fin-4,5.0,2.8,1.0,1.6,{B:Cb});}
 const add=(B,m,vc,ord)=>{if(!B.I.length)return;const me=new THREE.Mesh(fkGeo(B,vc),m);me.userData.fk17=1;if(ord)me.renderOrder=ord;grp.add(me);};
 add(Mk,M.mark,false,2);add(Cb,M.vc,true,0);}
function nvArrowTex(k){return fkBoardTex('nv_ar_'+k,128,384,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f2f4f5';if(k==='up'){g.fillRect(w/2-14,h*0.35,28,h*0.62);g.beginPath();g.moveTo(w/2,4);g.lineTo(w-8,h*0.38);g.lineTo(8,h*0.38);g.closePath();g.fill();}
 else{g.fillRect(w/2+4,h*0.45,28,h*0.52);g.save();g.translate(w/2+6,h*0.5);g.rotate(-0.42);g.fillRect(-14,-h*0.32,28,h*0.34);g.beginPath();g.moveTo(0,-h*0.46);g.lineTo(44,-h*0.26);g.lineTo(-44,-h*0.26);g.closePath();g.fill();g.restore();}});}
function nvLaneSignTex(){return fkBoardTex('nv_lane',640,180,(g,w,h)=>{g.fillStyle='#1f5fb8';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#fff';g.fillRect(w/2-2,14,4,h-28);
 fkTxt(g,'港',w*0.18,h*0.42,64,w*0.25);fkTxt(g,'Port',w*0.18,h*0.78,30,w*0.25,'#fff','center','600');g.save();g.translate(w*0.38,h*0.5);g.rotate(-0.6);g.fillRect(-7,-6,14,46);g.beginPath();g.moveTo(-22,-4);g.lineTo(0,-32);g.lineTo(22,-4);g.closePath();g.fill();g.restore();
 fkTxt(g,'温泉',w*0.72,h*0.42,64,w*0.3);fkTxt(g,'Onsen',w*0.72,h*0.78,30,w*0.3,'#fff','center','600');g.fillRect(w*0.9-7,h*0.28,14,h*0.6);g.beginPath();g.moveTo(w*0.9-22,h*0.32);g.lineTo(w*0.9,h*0.08);g.lineTo(w*0.9+22,h*0.32);g.closePath();g.fill();});}
const NV_GD={j1:{S:['市街','Downtown'],L:['温泉','Onsen'],R:['駅','Station']},j3:{S:['港','Port'],L:['市役所','City Hall'],R:['温泉','Onsen']},y6:{S:['港','Port'],L:['温泉','Onsen'],R:['工業団地','Ind. Park']}};
function nvGuideTex(k,dist){const D=NV_GD[k];return fkBoardTex('nv_gd_'+k,512,384,(g,w,h)=>{try{if(typeof tnDrawGuide==='function'&&k!=='y6'){tnDrawGuide(g,0,0,{S:D.S,L:D.L,Rt:D.R},dist);return;}}catch(e){}
 g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#0f4c9c';g.fillRect(8,8,w-16,h-16);g.fillStyle='#fff';g.fillRect(w/2-15,h*0.45,30,h*0.45);g.save();g.translate(w/2,h*0.45);g.rotate(-0.6);g.fillRect(-15,-130,30,130);g.beginPath();g.moveTo(-34,-120);g.lineTo(0,-160);g.lineTo(34,-120);g.closePath();g.fill();g.restore();
 g.save();g.translate(w/2,h*0.45);g.fillRect(-15,-150,30,150);g.beginPath();g.moveTo(-34,-140);g.lineTo(0,-180);g.lineTo(34,-140);g.closePath();g.fill();g.restore();
 fkTxt(g,D.L[0],w*0.2,h*0.3,46,w*0.3);fkTxt(g,D.L[1],w*0.2,h*0.42,22,w*0.3,'#fff','center','600');fkTxt(g,D.S[0],w*0.75,h*0.22,46,w*0.4);fkTxt(g,D.S[1],w*0.75,h*0.34,22,w*0.4,'#fff','center','600');});}
// 亮著的燈交給 [1.4.1-SIG] 畫光點（遠看也看得出顏色）
{const _ss=sigScan;sigScan=function(){const r=_ss.apply(this,arguments);try{if(L&&L.nav17&&world)for(const k in NV_SIG){const S=NV_SIG[k];(S.lm||[]).forEach((m,i)=>{let o=m;while(o&&o!==world)o=o.parent;if(!o)return;m.updateMatrixWorld(true);const e=m.matrixWorld.elements;SIG.reg.push({m,k:'gyr'[i],r:.225,own:true,p:new THREE.Vector3(e[12],e[13],e[14]),n:new THREE.Vector3(0,0,1).transformDirection(m.matrixWorld)});});}}catch(e){nvLog(e,'sig');}return r;};}
/* ---------- 號誌控制：j2（第 1 個號誌）紅燈，停好 1.5 秒後轉綠；其他綠燈 ---------- */
function nvSigSet(k,st){const S=NV_SIG[k];if(!S||S.st===st)return;S.st=st;const i={G:0,Y:1,R:2}[st];S.mats.forEach((m,j)=>m.color.setHex(j===i?S.ON[j]:S.OFF[j]));}
function nvSigTick(st,c,dt){const N=st.nv;for(const k of['j1','j2','j3']){const S=NV_SIG[k];if(!S)continue;const ss=N.sig[k]||(N.sig[k]={ph:k==='j2'?'R':'G',t:0,stopT:0,viol:false});
  const fb=c.s+gameFront();if(ss.ph==='R'){if(fb>S.stop-12&&fb<S.stop+0.4&&c.speed*KMH<1){ss.stopT+=dt;if(ss.stopT>1.6){ss.ph='G';if(!guide.demo)coach(N.lvl==='ja'?'綠燈了':'綠燈了：這是第 1 個紅綠燈，直走','info',2.6,3);}}if(fb>S.stop-90&&!ss.said){ss.said=1;if(!guide.demo)coach('前方紅燈：停在停止線前','warn',2.2,3);}}
  if(!ss.viol&&fb>S.stop+0.5&&fb<S.stop+6&&ss.ph==='R'){ss.viol=true;gameViol('nv_red','闖紅燈','紅燈要停！停在停止線前，等綠燈再走');ss.ph='G';}
  nvSigSet(k,ss.ph);}}
/* ---------- 對向車（兩條長直線各一台） ---------- */
function nvPool(){if(NV.objs)return NV.objs;const O={cars:[]};gameNoRand(()=>{const ty=['sienta','yaris'],co=[0xb9bec4,0x2a4f8f];for(let i=0;i<2;i++){const o=newCar(co[i],false,ty[i]);o.visible=false;o.rotation.order='YXZ';scene.add(o);O.cars.push(o);}});return NV.objs=O;}
function nvHideAll(){if(NV.objs)for(const o of NV.objs.cars)o.visible=false;}
function nvOncTick(st,c,dt){const N=st.nv,O=nvPool();for(const[i,s0,s1]of[[0,420,560],[1,NV_X.ow1+40,NV_X.y6-60]]){const k='onc'+i;if(!N[k]&&c.s>s0&&c.s<s0+60){N[k]={s:Math.min(s1,c.s+230),v:-38/KMH};}
  const q=N[k],o=O.cars[i];if(!q||q.off){o.visible=false;continue;}q.s+=q.v*dt;if(q.s<c.s-40||q.s<s0-120){q.off=1;o.visible=false;continue;}
  const p=posAt(q.s,-LANE);o.visible=true;o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.h+Math.PI,0);const w=o.userData.wheels;if(w)for(const wh of w)if(wh.children[0])wh.children[0].rotation.x+=Math.abs(q.v)/0.33*dt;
  if(!st.pend&&gameNpcHit(o,o.userData.dims.len/2,o.userData.dims.wid/2,p.x,p.z,p.h+Math.PI)){c.hitVn=Math.max(c.hitVn,Math.abs(c.u-q.v));c.hitKind='car';c.hitX=(c.x+p.x)/2;c.hitZ=(c.z+p.z)/2;c.hitY=c.y+0.6;pendFail('和對向車擦撞',['聽導航時眼睛還是要看路：靠左、看清楚對向再轉。']);return;}}}
/* ---------- 狀態、唸、判定 ---------- */
function nvStInit(){const r={};for(const i of NV_I)r[i.id]={said:{},ok:null,wrong:0,lane:null,t:null};return{lvl:NV.lvl,ii:0,res:r,wrong:0,penT:0,sig:{},last:null,heard:{},done:false,endSaid:false,log:[]};}
function nvText(seg,lvl){if(!seg)return null;const jp=lvl==='ja'?seg.jp.replace(/<\/?em>/g,''):seg.jp;return{jp,raw:seg.jp.replace(/<[^>]+>/g,''),zh:lvl==='full'?seg.zh:'',kw:lvl==='ja'?[]:seg.kw,tag:lvl==='ja'?'導航語音（日文）':lvl==='kw'?'導航語音（日文）・只有關鍵字':'導航語音（日文）・字幕全開'};}
function nvSay(st,I,which,force){const N=st.nv,R=N.res[I.id],seg=I[which];if(!seg)return;if(R.said[which]&&!force)return;R.said[which]=(R.said[which]||0)+1;if(guide.quiet)return;
 const T=nvText(seg,N.lvl),est=fkSayJa(T.raw);fkSub(Object.assign({sec:Math.max(6,est+2.5)},T));N.last={id:I.id,which};N.heard[I.id+'.'+which]=1;}
function nvTick(lv,st,c,dt){if(guide.quiet||FK.frz)return null;if(!st.nv){st.nv=nvStInit();nvUiSync(st);}const N=st.nv;if(N.done)return{done:true};
 const W=fkWhere();nvSigTick(st,c,dt);if(st.pend||state!=='run')return null;nvOncTick(st,c,dt);if(st.pend)return null;
 // 唸
 for(const I of NV_I){const R=N.res[I.id];if(R.ok!=null&&!I.dest)continue;if(I.far&&c.s>=I.far.s&&c.s<I.far.s+200)nvSay(st,I,'far');if(I.near&&c.s>=I.near.s&&c.s<I.near.s+120)nvSay(st,I,'near');if(I.end&&c.s>=I.end.s)nvSay(st,I,'end');}
 // 錯路：在錯的分支裡、離開主線、過了判定距離 → リルート
 if(W.b&&W.b.sp.wrong&&W.out&&Math.abs(c.d)>BANK+(W.b.sp.outM||0)&&W.u>=(W.b.sp.commit||0)){const I=NV_DEC.find(x=>x.wrong.includes(W.b.id));if(I){nvReroute(st,I,W.b.id);return null;}}
 // 車線（右側の車線）：分岔前 30 m 的位置
 {const I=NV_I[4],R=N.res[I.id];if(R.lane==null&&c.s>=NV_X.lf-30){R.lane=c.d<-0.3;if(!R.lane&&!guide.demo&&N.lvl!=='ja')coach('還在左車道：左車道前面會分出去（往港）。導航說「右側の車線」＝右邊車道','warn',3.6,4);}}
 if(W.gore&&!N.gore){N.gore=1;if(!guide.demo)coach('壓到導流帶了：最後一刻硬切很危險，下次提早換車道','warn',3,4);}
 // 通過判定點（在主線上）→ 這一句結算
 for(const I of NV_DEC){const R=N.res[I.id];if(R.ok!=null)continue;if(c.s>I.dec&&Math.abs(c.d)<BANK+0.5){R.ok=R.wrong===0&&(I.lane?R.lane===true:true);R.t=stats.t;nvUiSync(st);}}
 // 目的地
 if(c.s>=NV_X.fin&&!N.done){N.done=true;return{done:true};}
 nvHud(st,c);return null;}
function nvReSeg(I,bid){const q=(I.reBy&&I.reBy[bid])||I.re||'near';return typeof q==='string'?I[q]:q;}
// 放回之後：起點在放回位置之前（含）的句子都算唸過（不然下一幀又把「約 300 公尺後」接著唸出來）；重唸的就是 near 那句時，near 也算唸過
function nvMarkSaid(N,I,back,seg){for(const J of NV_I){const r=N.res[J.id];if(J===I)r.said={};if(r.ok!=null&&J!==I)continue;for(const w of['far','near'])if(J[w]&&(J[w].s<=back||(J===I&&J[w]===seg)))r.said[w]=1;}if(I.id==='i4')N.res.i3.said={far:1,near:1};}
function nvSaySeg(st,I,seg){const N=st.nv;if(!seg||guide.quiet)return;const T=nvText(seg,N.lvl),est=fkSayJa(T.raw);fkSub(Object.assign({sec:Math.max(6,est+2.5)},T));N.last={id:I.id};}
function nvReroute(st,I,bid){const N=st.nv,R=N.res[I.id];R.wrong++;N.wrong++;N.penT+=45;N.log.push({id:I.id,b:bid,t:stats.t});if(I.id==='i5')R.lane=false;
 const back=(I.back&&I.back[bid])||I.back.d;try{gameRecEv('warn','轉錯路口，重新規劃');}catch(e){}
 fkReroute({t:'ルートを外れました',s:'新しいルートを探索します',note:i18nT('轉錯了：回到路口前再聽一次（多算 45 秒）'),sec:2.2,draw:(g,w,h)=>nvMap(g,w,h,I,bid),
  back:{s:back,d:LANE,u:25/KMH},onPlace:()=>{nvMarkSaid(N,I,back,nvReSeg(I,bid));nvSigReset(st,I);},
  done:()=>{if(state!=='run')return;nvSaySeg(st,I,nvReSeg(I,bid));nvUiSync(st);}});
 nvUiSync(st);}
function nvSigReset(st,I){const N=st.nv;if(I.id==='i3'&&N.sig.j2&&I.back)N.sig.j2.ph=N.sig.j2.ph;}
// 繞回小地圖：路口附近的路（主線＋支路）、正確的路（藍）、你開錯的那條（紅虛線）
function nvMap(g,w,h,I,bid){g.fillStyle='#e8edf3';g.fillRect(0,0,w,h);const X=I.X,h0=fkH(Math.max(0,X-30)),c0=posAt(X,0),cs=Math.cos(h0),sn=Math.sin(h0),sc=1.15;
 const T=(x,z)=>{const dx=x-c0.x,dz=z-c0.z,fx=dx*Math.sin(h0)+dz*Math.cos(h0),lx=dx*cs-dz*sn;return[w/2-lx*sc,h*0.62-fx*sc];};void sn;
 g.lineCap='round';g.lineJoin='round';
 // 街區底
 g.fillStyle='#d6dde6';for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){g.fillRect(w/2+i*86-34,h*0.5+j*86-34,68,68);}
 // 支路
 g.strokeStyle='#a9b3bf';g.lineWidth=12;for(const b of FK.B){if(b.kind==='box'||Math.abs((b.smin+b.smax)/2-X)>140)continue;g.beginPath();b.C.forEach((p,i)=>{const q=T(p[0],p[1]);if(i)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1]);});g.stroke();}
 // 主線
 g.strokeStyle='#a9b3bf';g.beginPath();for(let s=Math.max(0,X-150);s<=Math.min(totalLen,X+150);s+=4){const p=posAt(s,0),q=T(p.x,p.z);if(s===Math.max(0,X-150))g.moveTo(q[0],q[1]);else g.lineTo(q[0],q[1]);}g.stroke();
 // 錯的路（紅虛線）
 const bb=FK.B.find(b=>b.id===bid);if(bb){g.strokeStyle='#e0302a';g.lineWidth=5;g.setLineDash([10,8]);g.beginPath();bb.C.forEach((p,i)=>{const q=T(p[0],p[1]);if(i)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1]);});g.stroke();g.setLineDash([]);
  const e=bb.C[Math.min(bb.C.length-1,4)],q=T(e[0],e[1]);g.fillStyle='#e0302a';g.beginPath();g.arc(q[0],q[1],9,0,7);g.fill();}
 // 正確的路（藍）
 g.strokeStyle='#1f6fe0';g.lineWidth=7;g.beginPath();for(let s=Math.max(0,X-120);s<=Math.min(totalLen,X+120);s+=3){const p=posAt(s,0),q=T(p.x,p.z);if(s===Math.max(0,X-120))g.moveTo(q[0],q[1]);else g.lineTo(q[0],q[1]);}g.stroke();
 const bp=posAt(I.back[bid]||I.back.d,0),q=T(bp.x,bp.z);g.fillStyle='#1f6fe0';g.beginPath();g.arc(q[0],q[1],8,0,7);g.fill();}
/* ---------- HUD：日本車用轉向卡、轉錯／聽懂小計 ---------- */
function nvUiInit(){if(NV.ui.card)return;const hud=$('hud');
 const c=gameEl('div','nv-card fk-stk',null,hud);c.dataset.ord=1;c.id='nvCard';c.hidden=true;c.setAttribute('aria-hidden','true');c.innerHTML='<div class="nv-ab"><svg viewBox="0 0 48 48" width="44" height="44"><path class="nv-a" d="" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path class="nv-h" d="" fill="#fff"/></svg><b class="nv-d"></b></div><div class="nv-tx"><b class="nv-n" data-noi18n lang="ja"></b><small class="nv-nn"></small><div class="nv-ln"></div></div>';NV.ui.card=c;
 const k=gameEl('div','nv-cnt',null,hud);k.id='nvCnt';k.hidden=true;k.innerHTML='<span class="nv-w"></span><span class="nv-ok"></span>';NV.ui.cnt=k;
 const st=document.createElement('style');st.textContent='.nv-card{position:fixed;z-index:30;left:12px;top:176px;width:min(250px,calc(100vw - 150px));box-sizing:border-box;display:flex;gap:10px;align-items:stretch;border-radius:14px;background:rgba(14,40,88,.9);border:1.5px solid rgba(160,195,255,.7);color:#fff;padding:7px;pointer-events:none;box-shadow:0 3px 12px rgba(0,0,0,.3)}.nv-card[hidden]{display:none}'+
  '.nv-ab{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:74px;border-radius:10px;background:#1c56b8;padding:4px 6px}.nv-d{font:700 19px/1 "Barlow Condensed","Noto Sans TC",sans-serif;margin-top:2px}.nv-tx{flex:1;display:flex;flex-direction:column;justify-content:center;min-width:0}.nv-n{font-size:17px}.nv-nn{font-size:11px;opacity:.75}.nv-ln{display:flex;gap:5px;margin-top:4px}.nv-ln:empty{display:none}.nv-ln span{display:grid;place-items:center;width:38px;height:28px;border-radius:7px;background:rgba(255,255,255,.18);font-size:17px;font-weight:800}.nv-ln span.on{background:#fff;color:#123}'+
  '.nv-cnt{position:fixed;z-index:30;right:12px;top:120px;display:flex;flex-direction:column;gap:5px;pointer-events:none}.nv-cnt[hidden]{display:none}.nv-cnt span{font:700 13px/1 "Noto Sans TC",sans-serif;color:#fff;background:rgba(20,110,70,.88);border:1px solid rgba(160,240,190,.7);border-radius:9px;padding:5px 9px;text-align:center}.nv-cnt .nv-w.bad{background:rgba(160,50,40,.88);border-color:rgba(255,160,150,.7)}'+
  '@media (orientation:landscape){.nv-card{top:64px;left:auto;right:12px;width:330px}.nv-cnt{top:150px}}';document.head.appendChild(st);}
function nvUiSync(st){nvUiInit();const N=st&&st.nv,on=!!(N&&L&&L.nav17&&state==='run');NV.ui.cnt.hidden=!on;if(!on){NV.ui.card.hidden=true;return;}
 const done=NV_DEC.filter(i=>N.res[i.id].ok!=null),ok=done.filter(i=>N.res[i.id].ok).length;const w=NV.ui.cnt.querySelector('.nv-w');w.textContent='轉錯 '+N.wrong;w.classList.toggle('bad',N.wrong>0);NV.ui.cnt.querySelector('.nv-ok').textContent='聽懂 '+ok+'/'+NV_DEC.length;
 try{const cand=[...document.querySelectorAll('#hud *')].filter(x=>x.offsetParent&&/^(R|D|B)$/.test((x.textContent||'').trim()));let bt=0;for(const x of cand){const rc=x.getBoundingClientRect();if(rc.top<innerHeight*.4&&rc.left>innerWidth*.45)bt=Math.max(bt,rc.bottom);}if(bt)NV.ui.cnt.style.top=(bt+8)+'px';}catch(e){}}
const NV_AR={L:['M30 42 V22 H12','M14 12 L2 22 L14 32 Z'],R:['M18 42 V22 H36','M34 12 L46 22 L34 32 Z'],S:['M24 44 V12','M12 16 L24 2 L36 16 Z'],BL:['M28 44 V28 L14 14','M8 22 L8 6 L24 6 Z'],G:['M24 44 V12','M12 16 L24 2 L36 16 Z']};
function nvHud(st,c){const N=st.nv,e=NV.ui.card;if(!e)return;if(N.lvl==='ja'||FK.frz){if(!e.hidden)e.hidden=true;return;}
 let I=null;for(const x of NV_I){if(x.dest){if(c.s>x.X-400){I=x;}break;}const R=N.res[x.id];if(R.ok==null&&c.s<x.dec){I=x;break;}}
 if(!I||I.X-c.s>420||(!I.dest&&!N.res[I.id].said.far&&!N.res[I.id].said.near&&!(I.noFar&&N.res.i3.said.near))){if(!e.hidden)e.hidden=true;return;}
 const dist=Math.max(0,I.X-c.s),key=I.id+'|'+Math.round(dist/10);if(key!==N.hk){N.hk=key;const dir=I.dest?'G':I.lane?'S':I.dir,ar=NV_AR[dir]||NV_AR.S;e.querySelector('.nv-a').setAttribute('d',ar[0]);e.querySelector('.nv-h').setAttribute('d',ar[1]);
  e.querySelector('.nv-d').textContent=dist<15?'':(dist>=1000?(dist/1000).toFixed(1)+'km':(Math.round(dist/10)*10)+'m');
  e.querySelector('.nv-n').textContent=I.dest?NV_DEST:(I.name||(I.lane?'車線':'　'));e.querySelector('.nv-nn').textContent=I.dest?'目的地':I.lane?'右側の車線':'';
  const ln=e.querySelector('.nv-ln');ln.textContent='';if(I.lane||(c.s>NV_X.ow0&&c.s<NV_X.lf)){for(const k of['↖','↑']){const sp=gameEl('span',k==='↑'?'on':'',null,ln);sp.textContent=k;}}}
 if(e.hidden)e.hidden=false;}
function nvUiHide(){if(NV.ui.card)NV.ui.card.hidden=true;if(NV.ui.cnt)NV.ui.cnt.hidden=true;}
{const _sh=show;show=function(id){const r=_sh.apply(this,arguments);if(id!=='hud')nvUiHide();else if(L&&L.nav17)nvUiSync(L._st);return r;};}
{const _sr=startRun;startRun=function(){const lv=LEVELS[levelIdx];nvUiHide();nvHideAll();const r=_sr.apply(this,arguments);if(lv&&lv.nav17){try{trafficHide();}catch(e){}nvPool();for(const k in NV_SIG)nvSigSet(k,k==='j2'?'R':'G');nvUiSync(lv._st);}return r;};}
{const _om=openMenu;openMenu=function(){nvUiHide();nvHideAll();return _om.apply(this,arguments);};}
// 車內導航畫面：字幕全開＝照指示畫路線與下一個動作；其他難度＝不畫（不然看畫面就知道）
{const _nc=n1Cache;n1Cache=function(){const lv=L;if(lv&&lv.nav17){const st=lv._st,lvl=st&&st.nv?st.nv.lvl:NV.lvl;if(lvl!=='full')return null;}return _nc();};}
{const _nb=n1Build0;n1Build0=function(lv,C){const r=_nb(lv,C);try{if(lv&&lv.nav17){C.M=NV_I.map(i=>({s:i.X,k:i.dest?'dest':i.lane?'straight':i.dir==='L'||i.dir==='BL'?'left':i.dir==='R'?'right':'straight',to:i.dest?[NV_DEST,'Ryokan']:i.name?[i.name,i.name]:null}));C.M.sort((a,b)=>a.s-b.s);}}catch(e){nvLog(e,'n1');}return r;};}
/* ---------- 簡報頁：字幕難度、預覽、暖身、這關會聽到 ---------- */
const NV_WQ=[['左方向です','←'],['右方向です','→'],['道なりです','↑'],['斜め左方向です','←'],['右側の車線を走行してください','車線'],['まもなく、左方向です','←'],['この先、直進です','↑'],['2つ目の信号を右方向です','→']];
function nvBrief(lv){let el=$('nvBrief');if(!lv||!lv.nav17){if(el)el.hidden=true;return;}
 if(!el){el=document.createElement('section');el.className='panel nv-brief';el.id='nvBrief';const sc=$('brScene');sc.parentNode.insertBefore(el,sc.nextSibling);
  const st=document.createElement('style');st.textContent='.nv-brief .seg{margin:6px 0}.nv-pv{margin-top:8px;border-radius:12px;padding:9px 12px;background:rgba(10,16,26,.55);border:1px solid rgba(255,255,255,.15)}.nv-pv .fk-sj{font-size:16px}.nv-pv small{font-size:11.5px;opacity:.7}.nv-pv .fk-kw span{font-size:12px}'+
   '.nv-wu{margin-top:10px;border-radius:12px;padding:9px 12px;border:1px solid rgba(255,255,255,.16)}.nv-wu h3{font-size:14px;margin:0}.nv-wr{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.nv-wr button{flex:1;min-width:52px;font:700 18px/1 inherit;padding:10px 0;border-radius:10px}.nv-wr .nv-sp{flex:0 0 46px;border-radius:50%;background:#ffd200;color:#111}.nv-wq{font-size:15px;margin-top:6px;min-height:1.4em}.nv-wq.ok{color:#5fe39a}.nv-wq.ng{color:#ff9a8a}'+
   '.nv-gl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin-top:6px;font-size:13.5px}.nv-gl b{font-weight:700}.nv-gl span{opacity:.78}.nv-goal{margin-top:10px;border-radius:12px;padding:8px 12px;background:rgba(255,200,0,.1);border:1px solid rgba(255,200,0,.45);font-size:13px}.nv-vo{font-size:12.5px;opacity:.8;margin-top:6px}';document.head.appendChild(st);}
 el.hidden=false;fkSubEl();const vs=fkJaState();   // fkSubEl：字幕的樣式（關鍵字上色、小標）預覽也要用
 el.innerHTML='<h2>字幕難度</h2><div class="seg" id="nvLvl"><button data-v="full">字幕全開</button><button data-v="kw">只有關鍵字</button><button data-v="ja">只有日文</button></div><div class="nv-pv" id="nvPv"></div>'+
  '<p class="nv-vo">'+(vs==='none'?'這台裝置沒有語音合成：看字幕＋聽提示音「ポーン」一樣能玩。':'語音：用裝置內建的日文語音（要先打開「聲音」）。沒有日文聲音時看字幕＋提示音照樣能玩。')+'</p><p class="nv-vo">路線上的地名都是虛構的。</p>'+
  '<div class="nv-wu"><h3>暖身：聽音辨方向（6 題，可以跳過）</h3><div class="nv-wq" id="nvWq" aria-live="polite"></div><div class="nv-wr"><button type="button" class="btn nv-sp" id="nvWp" aria-label="播放">🔊</button><button type="button" class="btn" data-a="←">←</button><button type="button" class="btn" data-a="↑">↑</button><button type="button" class="btn" data-a="→">→</button><button type="button" class="btn" data-a="車線">車線</button></div></div>'+
  '<h2 style="margin-top:12px">這關會聽到</h2><div class="nv-gl">'+NV_GLOSS.map(g=>'<b data-noi18n lang="ja">'+g[0]+'</b><span>'+g[1]+'</span>').join('')+'</div>'+
  '<div class="nv-goal">目標：轉錯 0、車線全對＝A。用「只有日文」拿 A，解鎖成就「聽得懂日文導航」。</div>';
 const seg=$('nvLvl'),sync=()=>{seg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===NV.lvl)));const T=nvText(NV_I[0].far,NV.lvl);
  $('nvPv').innerHTML='<small>預覽：'+(NV.lvl==='full'?'字幕全開':NV.lvl==='kw'?'只有關鍵字':'只有日文')+'</small><div class="fk-sj" data-noi18n lang="ja">'+T.jp+'</div>'+(T.zh?'<div class="fk-sz"></div>':'')+'<div class="fk-kw"></div>';
  const z=$('nvPv').querySelector('.fk-sz');if(z)z.textContent=T.zh;const kw=$('nvPv').querySelector('.fk-kw');for(const k of T.kw)gameEl('span','',null,kw).textContent=k;};
 seg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;NV.lvl=b.dataset.v;try{localStorage.setItem('jdojo.nav17lv',NV.lvl);}catch(_){}sync();gameSfx('tap');});sync();
 nvWarmReset();el.querySelector('.nv-wr').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.id==='nvWp'){nvWarmPlay();return;}nvWarmAns(b.dataset.a);});}
function nvWarmReset(){const R=rng(Math.floor(performance.now())%997+1),q=NV_WQ.slice();for(let i=q.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[q[i],q[j]]=[q[j],q[i]];}NV.warm={q:q.slice(0,6),i:0,ok:0,played:false};nvWarmShow();}
function nvWarmShow(msg,cls){const W=NV.warm,el=$('nvWq');if(!el||!W)return;el.className='nv-wq'+(cls?' '+cls:'');
 if(W.i>=W.q.length){el.textContent=i18nT('暖身完成：{0}／6 題答對',{0:W.ok});return;}
 if(msg){el.textContent=msg;return;}const showJa=NV.lvl!=='ja'||fkJaState()==='none';el.innerHTML='<span>第 '+(W.i+1)+'／6 題：按 🔊 聽一句，再點方向</span>'+(W.played&&showJa?'　<b data-noi18n lang="ja">'+W.q[W.i][0]+'</b>':'');}
function nvWarmPlay(){const W=NV.warm;if(!W||W.i>=W.q.length){nvWarmReset();return;}W.played=true;try{initAudio();}catch(e){}fkSayJa(W.q[W.i][0]);nvWarmShow();}
function nvWarmAns(a){const W=NV.warm;if(!W||W.i>=W.q.length)return;if(!W.played){nvWarmShow(i18nT('先按 🔊 聽一句'));return;}const q=W.q[W.i],ok=a===q[1];if(ok)W.ok++;W.i++;W.played=false;
 nvWarmShow((ok?'✓ ':'✕ ')+i18nT(ok?'對！':'答案是 {0}',{0:q[1]})+'　'+q[0],ok?'ok':'ng');gameSfx(ok?'star':'tap');if(W.i<W.q.length)setTimeout(()=>{if(NV.warm===W)nvWarmShow();},1400);}
{const _ob=openBrief;openBrief=function(i){nvHideAll();const r=_ob.apply(this,arguments);try{nvBrief(LEVELS[i]);}catch(e){nvLog(e,'brief');}return r;};}
/* ---------- 講評 ---------- */
function nvEval(lv,st){const N=st.nv||nvStInit(),nv=(GRU.v||[]).length,dec=NV_DEC.map(i=>({i,r:N.res[i.id]})),ok=dec.filter(x=>x.r.ok).length,n=dec.length,laneOk=N.res.i5.lane===true;
 const grade=(N.wrong===0&&laneOk&&nv===0)?'A':N.wrong<=1?'B':'C';const pct=Math.round(ok/n*100);
 const lines=[];if(N.wrong)lines.push('轉錯 '+N.wrong+' 次，リルート多花 '+N.penT+' 秒。');if(!laneOk)lines.push('「右側の車線」那一句沒有換到右車道。');for(const v of GRU.v||[])lines.push('違規：'+v.txt+'。');
 lines.push(N.lvl==='ja'?(grade==='A'?'只有日文也全部聽懂了！':'下一步：同一關再用「只有日文」拿 A。'):'下一步：同一關換「只有日文」拿 A → 成就「聽得懂日文導航」。');
 if(grade==='A'&&N.lvl==='ja'){try{const k='jdojo.ach17',a=JSON.parse(localStorage.getItem(k)||'[]');if(!a.includes('nav'))a.push('nav');localStorage.setItem(k,JSON.stringify(a));}catch(e){}st.nvAch=true;}
 st.nvRes={dec:dec.map(x=>({id:x.i.id,ok:!!x.r.ok,wrong:x.r.wrong,lane:x.r.lane})),lvl:N.lvl,first:(N.log[0]||{}).id||(laneOk?null:'i5'),grade};
 return{grade,title:i18nT('聽懂率 {0}／{1}',{0:ok,1:n}),stats:[['聽懂率',pct+'%'],['轉錯',N.wrong+' 次'],['リルート','+'+N.penT+' 秒'],['違規',String(nv)]],lines};}
const NV_LVN={full:'字幕全開',kw:'只有關鍵字',ja:'只有日文'};
{const _fi=finish;finish=function(res){const r=_fi.apply(this,arguments);try{const lv=LEVELS[levelIdx];let el=$('nvRes');if(!(lv&&lv.nav17&&lv._st&&lv._st.nvRes&&res.grade!=='X')){if(el)el.hidden=true;const b=$('nvJa');if(b)b.hidden=true;return r;}
  const R=lv._st.nvRes;if(!el){el=document.createElement('section');el.className='panel nv-res';el.id='nvRes';const ul=$('rsLines');ul.parentNode.insertBefore(el,ul);
   const st=document.createElement('style');st.textContent='.nv-res .nv-top{border-radius:12px;padding:10px 12px;background:rgba(200,50,40,.14);border:1.5px solid rgba(255,110,100,.6);margin-bottom:10px}.nv-res .nv-top h3{font-size:13px;margin:0;color:#ff8a7a}.nv-res .nv-top .nv-tj{font-size:17px;font-weight:800;margin:4px 0}.nv-res .nv-top p{font-size:13.5px;margin:4px 0}'+
    '.nv-res ul{list-style:none;padding:0;margin:0}.nv-res li{display:flex;align-items:center;gap:8px;padding:7px 2px;border-bottom:1px solid rgba(255,255,255,.08)}.nv-res li i{font-style:normal;font-weight:800;width:16px}.nv-res li.ok i{color:#46d07f}.nv-res li.ng i{color:#ff7a6a}.nv-res li div{flex:1;min-width:0}.nv-res li b{display:block;font-size:14px}.nv-res li small{display:block;font-size:12px;opacity:.72}.nv-res .nv-ply{flex:0 0 auto;font-size:15px;padding:6px 10px;border-radius:999px}.nv-res .nv-ach{margin-top:8px;border-radius:12px;padding:8px 12px;background:rgba(40,160,90,.16);border:1px solid rgba(80,200,130,.55);font-size:13.5px}';document.head.appendChild(st);}
  el.hidden=false;const segOf=I=>(I.main?I[I.main]:null)||I.near||I.far||(I.id==='i4'?NV_I[2].near:null)||I.end;let h='<h2>'+i18nT('每一句（{0}）',{0:i18nT(NV_LVN[R.lvl]||'')})+'</h2>';
  if(R.first){const I=NV_I.find(x=>x.id===R.first),sg=segOf(I);h='<div class="nv-top"><h3>● 這次最重要的一個問題</h3><div class="nv-tj" data-noi18n lang="ja">'+sg.jp.replace(/<\/?em>/g,'')+'</div><p>'+I.ex+'</p><button type="button" class="btn nv-ply" data-p="'+I.id+'">🔊 再聽一次</button></div>'+h;}
  h+='<ul>';for(const I of NV_I){const d=R.dec.find(x=>x.id===I.id),sg=segOf(I);if(!sg)continue;const ok=I.dest?true:!!(d&&d.ok);h+='<li class="'+(ok?'ok':'ng')+'"><i>'+(ok?'✓':'✕')+'</i><div><b data-noi18n lang="ja">'+sg.jp.replace(/<\/?em>/g,'')+'</b><small>'+sg.zh+'</small></div><button type="button" class="btn nv-ply" data-p="'+I.id+'" aria-label="再聽一次">🔊</button></li>';}
  h+='</ul>'+(lv._st.nvAch?'<div class="nv-ach">成就解鎖：「聽得懂日文導航」</div>':'');el.innerHTML=h;
  el.querySelectorAll('.nv-ply').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const I=NV_I.find(x=>x.id===b.dataset.p),sg=segOf(I);if(sg)fkSayJa(sg.jp.replace(/<[^>]+>/g,''));}));
  // 換只有日文
  let jb=$('nvJa');if(!jb){jb=document.createElement('button');jb.type='button';jb.className='btn';jb.id='nvJa';jb.textContent='改成只有日文';jb.addEventListener('click',()=>{NV.lvl='ja';try{localStorage.setItem('jdojo.nav17lv','ja');}catch(_){}const b=$('rsRetry');if(b)b.click();});const rb=$('rsRetry');if(rb&&rb.parentNode)rb.parentNode.insertBefore(jb,rb.nextSibling);}
  jb.hidden=R.lvl==='ja';fkResKeep(el,res);}catch(e){nvLog(e,'res');}return r;};}
// 重來時用目前選的難度
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);try{const lv=LEVELS[levelIdx];if(lv&&lv.nav17&&lv._st)lv._st.nv=null;}catch(e){}return r;};}
/* ---------- 英文 ---------- */
try{Object.assign(I18N_EN,{
 '跟著日文導航開':'Follow Japanese satnav','情境玩法 · 市區':'Situations · Town','日文導航':'Japanese satnav',
 '導航只講日文：聽懂「左方向」「道なり」「2つ目の信号」「右側の車線」「斜め左」，照做；轉錯會重新規劃路線（リルート）。':'The satnav only speaks Japanese: understand “左方向”, “道なり”, “2つ目の信号”, “右側の車線” and “斜め左”, and follow them. Take a wrong turn and it re-routes (リルート).',
 '這關導航只講日文：聽清楚再轉。日本靠左行駛':'The satnav only speaks Japanese here: listen before you turn. Keep left in Japan',
 '地方都市的郊外開到溫泉旅館，約 2.3 公里（地名虛構）。租來的車導航只講日文：聽一句、照做。路口有紅綠燈、順著路彎的陷阱、Y 字路，還有一段一方通行的兩車道。轉錯不會失敗，導航會重新規劃路線，回到路口前再聽一次。白天、乾燥路面。':'From the edge of a country town to a hot-spring inn, about 2.3 km (fictional names). The rental car’s satnav only speaks Japanese: hear a line, follow it. There are traffic lights, a bend that tempts you straight on, a Y-junction and a two-lane one-way street. A wrong turn doesn’t fail the run: the satnav re-routes and puts you back before the junction to hear it again. Daytime, dry road.',
 '先聽方向：「左方向」左轉、「右方向」右轉、「斜め左」Y 字路往左前方。':'Listen for the direction first: “左方向” left, “右方向” right, “斜め左” bear left at a Y-junction.',
 '「2つ目の信号」＝第 2 個紅綠燈：第 1 個要直走，邊開邊數。':'“2つ目の信号” = the 2nd traffic light: go straight at the first one and keep count.',
 '「道なり」＝順著路走：路彎就跟著彎，直直岔出去的小路不是。':'“道なり” = follow the road: when it bends, bend with it; the side road going straight on is not it.',
 '「右側の車線」＝先換到右邊的車道：左車道前面會分出去。':'“右側の車線” = move to the right lane: the left lane splits off ahead.',
 '聽不清楚就點字幕條的「再聽一次」。':'If you didn’t catch it, tap “Play again” on the subtitle bar.',
 'A：轉錯 0、車線全對、違規 0；B：轉錯 1 次以內；其他 C。用「只有日文」拿 A 解鎖成就「聽得懂日文導航」。':'A: no wrong turns, every lane right, no violations; B: at most one wrong turn; otherwise C. Get an A on “Japanese only” to unlock “I understand Japanese satnav”.',
 '用「只有日文」拿 A 解鎖成就「聽得懂日文導航」。':'Get an A on “Japanese only” to unlock “I understand Japanese satnav”.',
 '約 300 公尺後，在紅綠燈左轉。':'In about 300 m, turn left at the traffic light.','快到了：在紅綠燈左轉。':'Coming up: turn left at the lights.','300 m':'300 m','紅綠燈':'Lights','左轉':'Left','右轉':'Right','馬上':'Now',
 '接下來順著路走（不用轉）。':'Follow the road for a while (no turn).','順著路走':'Follow road','不用轉':'No turn',
 '約 400 公尺後，第 2 個紅綠燈右轉。':'In about 400 m, turn right at the 2nd traffic light.','400 m':'400 m','第 2 個紅綠燈':'2nd light',
 '快到了：右轉，接著左轉。':'Coming up: turn right, then left.','馬上右轉':'Right now','接著左轉':'Then left',
 '前方請走右車道。':'Use the right lane ahead.','右車道':'Right lane','請走右車道。':'Keep to the right lane.',
 '約 300 公尺後，往斜左邊（Y 字路靠左）。':'In about 300 m, bear left (left fork at the Y).','斜左':'Bear left','Y 字路':'Y-junction','快到了：往斜左邊。':'Coming up: bear left.',
 '快到目的地了。':'Almost at your destination.','目的地':'Destination','到了目的地附近。語音導航結束。':'You have arrived near your destination. Guidance ends.',
 '「左方向」＝左轉；「信号を」＝在有紅綠燈的那個路口。':'“左方向” = turn left; “信号を” = at the junction with the traffic light.',
 '「道なり」＝順著道路走：路往右彎就跟著彎，岔出去直直的小路不是。':'“道なり” = follow the road: it bends right, so bend with it; the straight side road is not it.',
 '「2つ目の信号」＝第 2 個紅綠燈。第 1 個（中央一丁目）要直走。':'“2つ目の信号” = the 2nd traffic light. Go straight at the first one (Chūō 1-chōme).',
 '「その先」＝接著的下一個路口：右轉完約 70 公尺就要左轉。':'“その先” = the next junction straight after: about 70 m after the right turn, turn left.',
 '「右側の車線」＝右邊的車道。左車道前面會分出去（往港的路）。':'“右側の車線” = the right-hand lane. The left lane splits off ahead (towards the port).',
 '「斜め左」＝Y 字路往左前方那條，不是直角左轉。':'“斜め左” = the road ahead-left at a Y-junction, not a right-angle left turn.',
 '左方向／右方向':'左方向／右方向','左轉／右轉':'Left / right','斜前方往左（Y 字路口）':'Bear left (Y-junction)','順著路走，不用轉':'Follow the road, no turn','先換到右邊車道':'Move to the right lane','第 2 個紅綠燈':'The 2nd traffic light','快到了':'Almost there',
 '綠燈了':'Green light','前方第 2 個紅綠燈右轉。':'Turn right at the 2nd traffic light ahead.','快到了：左轉。':'Coming up: turn left.','綠燈了：這是第 1 個紅綠燈，直走':'Green: this is the 1st traffic light, go straight','前方紅燈：停在停止線前':'Red light ahead: stop at the line','闖紅燈':'Ran a red light','紅燈要停！停在停止線前，等綠燈再走':'Red means stop! Wait at the line for green',
 '和對向車擦撞':'Sideswiped an oncoming car','聽導航時眼睛還是要看路：靠左、看清楚對向再轉。':'Keep your eyes on the road while listening: keep left and check oncoming traffic before turning.',
 '還在左車道：左車道前面會分出去（往港）。導航說「右側の車線」＝右邊車道':'Still in the left lane: it splits off ahead (to the port). The satnav said “右側の車線” = right lane',
 '壓到導流帶了：最後一刻硬切很危險，下次提早換車道':'You crossed the hatched area: last-second cuts are dangerous. Change lanes earlier next time',
 '轉錯了：回到路口前再聽一次（多算 45 秒）':'Wrong turn: back before the junction to hear it again (+45 s)',
 '轉錯 {0}':'Wrong turns {0}','聽懂 {0}/{1}':'Understood {0}/{1}','車線':'Lane','右側の車線':'Right lane',
 '轉錯路口，重新規劃':'Wrong turn, re-routed','字幕難度':'Subtitles','字幕全開':'Full','只有關鍵字':'Keywords only','只有日文':'Japanese only','預覽：{0}':'Preview: {0}',
 '這台裝置沒有語音合成：看字幕＋聽提示音「ポーン」一樣能玩。':'This device has no speech synthesis: you can still play with subtitles and the “pōn” chime.',
 '語音：用裝置內建的日文語音（要先打開「聲音」）。沒有日文聲音時看字幕＋提示音照樣能玩。':'Voice: uses your device’s built-in Japanese voice (turn Sound on first). Without a Japanese voice you can still play with subtitles and the chime.',
 '暖身：聽音辨方向（6 題，可以跳過）':'Warm-up: which way? (6 questions, optional)','播放':'Play','第 {0}／6 題：按 🔊 聽一句，再點方向':'Question {0}/6: tap 🔊 to listen, then pick a direction',
 '暖身完成：{0}／6 題答對':'Warm-up done: {0}/6 correct','先按 🔊 聽一句':'Tap 🔊 to listen first','對！':'Correct!','答案是 {0}':'The answer is {0}',
 '這關會聽到':'You’ll hear','目標：轉錯 0、車線全對＝A。用「只有日文」拿 A，解鎖成就「聽得懂日文導航」。':'Goal: no wrong turns and every lane right = A. Get an A on “Japanese only” to unlock “I understand Japanese satnav”.',
 '出發':'Go',
 '轉錯 {0} 次，リルート多花 {1} 秒。':'{0} wrong turns; re-routing cost {1} s.','「右側の車線」那一句沒有換到右車道。':'You didn’t move to the right lane for “右側の車線”.',
 '只有日文也全部聽懂了！':'You understood everything in Japanese only!','下一步：同一關再用「只有日文」拿 A。':'Next: get an A on this level with “Japanese only”.',
 '下一步：同一關換「只有日文」拿 A → 成就「聽得懂日文導航」。':'Next: switch to “Japanese only” and get an A → achievement “I understand Japanese satnav”.',
 '聽懂率 {0}／{1}':'Understood {0}/{1}','聽懂率':'Understood','轉錯':'Wrong turns','{0} 次':'{0}','+{0} 秒':'+{0} s',
 '每一句（{0}）':'Every line ({0})','● 這次最重要的一個問題':'● The one thing to fix','🔊 再聽一次':'🔊 Play again','再聽一次':'Play again',
 '成就解鎖：「聽得懂日文導航」':'Achievement unlocked: “I understand Japanese satnav”','改成只有日文':'Switch to Japanese only','路線上的地名都是虛構的。':'All place names on this route are fictional.',
 '導航語音（日文）':'Satnav voice (Japanese)','導航語音（日文）・只有關鍵字':'Satnav voice (Japanese) · keywords','導航語音（日文）・字幕全開':'Satnav voice (Japanese) · full subtitles',
 '港':'Port','温泉':'Onsen'});}catch(e){}
try{Object.assign(window.__dojo,{nav17:{NV,NV17,NV_I,NV_X,NV_FK,NV_SIG,nvTick,nvEval,nvReroute,nvText,nvWarmReset,nvWarmAns,nvWarmPlay,nvLfD,NV_LFN}});}catch(e){}
/* ===== [1.7-NAV] end ===== */
