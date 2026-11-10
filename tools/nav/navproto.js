/* 導航原型（方案 A）：只在截圖頁面用 window.__ev 注入（在遊戲作用域裡執行），不改 index.html。
   - 用遊戲自己的道路資料畫：路線折線（posAt）、高速公路區段（lv.hw）、ETC（lv.etc／rules etc）、路口轉彎（GRU.spots）、
     交流道／IC 名稱（lv.signs 的 plate、lv.boards、本檔的地名表 NAVDB）、終點（finishS／parkS）、兩側地景（lv.land／urban／sea）。
   - 轉彎點、距離都直接用 sim.s 和關卡資料的 s 算，跟遊戲完全同步。
   - 中控螢幕：小尺寸 canvas 2D（標準 320×196、高畫質 480×280），每 200 ms 檢查一次，車子動了或字變了才重畫，再當貼圖上傳。
   - 高畫質儀表中間的小螢幕：箭頭＋距離改成真的下一個動作。
   - 直拿手機時中控螢幕在畫面外：加擋風玻璃抬頭顯示（HUD）只顯示箭頭、距離、名稱（標準／高畫質都有）。 */
(function(){
const NP=window.__NP={on:true,draws:0,ms:0,last:null,err:null,dy:.035,dx:-.012};
const EN=()=>!!(typeof I18N!=='undefined'&&I18N.on);
const tx=a=>a?(Array.isArray(a)?(EN()?a[1]:a[0]):a):'';
const JPF='"Hiragino Sans","Hiragino Kaku Gothic ProN","PingFang TC","Noto Sans CJK TC","Noto Sans CJK JP",sans-serif';
const NUMF='"Barlow Condensed","Arial Narrow",Arial,sans-serif';
/* ---------- 地名表（只用遊戲裡已有的地名；正式版每關一筆） ---------- */
// roads：[s0,s1,類型 exp（高速）／nat（國道）／gen（一般道）／ramp，[中,英],國道號碼]；pts：在 s 附近的動作補名稱 to＝往哪裡、at＝在哪裡
const NAVDB={
 okinawa:{dest:['本部・美ら海','Motobu / Churaumi'],
  roads:[[0,560,'gen',['那覇市内','Naha city']],[560,720,'ramp',['那覇 IC','Naha IC']],[720,2290,'exp',['沖縄自動車道','Okinawa Expwy']],[2290,2330,'ramp',['許田 IC','Kyoda IC']],
         [2330,2640,'nat',['国道58号','Route 58'],'58'],[2640,9e9,'nat',['国道449号','Route 449'],'449']],
  pts:[{s:420,to:['那覇 IC 方面','Naha IC'],at:['那覇市内','Naha city']},{s:560,to:['沖縄自動車道','Okinawa Expwy'],at:['那覇 IC','Naha IC']},{s:720,at:['那覇 IC','Naha IC']},
       {s:980,to:['沖縄自動車道 本線','Okinawa Expwy']},{s:2290,at:['許田 IC','Kyoda IC']},{s:2320,to:['国道58号 名護・本部方面','Rt 58 to Nago / Motobu'],at:['許田 IC','Kyoda IC']}],
  fac:[{s:2290,n:['許田 IC','Kyoda IC'],k:'IC'}]},
 karuizawa:{dest:['軽井沢 駐車場','Karuizawa parking'],
  roads:[[0,2200,'exp',['上信越道','Joshin-etsu Expwy']],[2200,2360,'ramp',['碓氷軽井沢 IC','Usui-Karuizawa IC']],[2360,9e9,'gen',['軽井沢方面','To Karuizawa']]],
  pts:[{s:2200,to:['軽井沢方面','Karuizawa'],at:['碓氷軽井沢 IC','Usui-Karuizawa IC']},{s:2920,at:['軽井沢 市街地','Karuizawa town'],to:['軽井沢 市街地','Karuizawa town']}],
  fac:[{s:2200,n:['碓氷軽井沢 IC','Usui-Karuizawa IC'],k:'IC'}]},
 hwy:{dest:['PA 駐車場','PA parking'],
  roads:[[0,330,'gen',['一般道','Local road']],[330,1500,'exp',['高速道路','Expressway']],[1500,9e9,'ramp',['PA','PA']]],
  pts:[{s:296,to:['本線','Main line']},{s:1500,to:['PA（休憩所）','PA (rest area)'],at:['PA','PA']}],fac:[{s:1500,n:['PA','PA'],k:'PA'}]}};
/* ---------- 每關一次：路線、動作、地景、側街（快取） ---------- */
const C={L:null};
function hwAt(lv,s){for(const r of lv.hw||[])if(s>=r[0]&&s<r[1])return true;return false;}
function roadAt(s){const D=C.db;if(D&&D.roads)for(const r of D.roads)if(s>=r[0]&&s<r[1])return r;const lv=L;
 const z=(lv.zones||[]).filter(o=>o.s<=s).pop();return[0,9e9,hwAt(lv,s)?'exp':'gen',z?[z.name,z.name]:['','']];}
function headAt(s){const a=posAt(Math.max(0,s-3),0),b=posAt(Math.min(totalLen,s+3),0);return Math.atan2(b.x-a.x,b.z-a.z);}
function turnAt(s){let d=headAt(s+30)-headAt(s-25);while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;}
function build(){const tb=performance.now();try{build0();}finally{NP.buildMs=+(performance.now()-tb).toFixed(1);}}
function build0(){const lv=L;C.L=L;C.db=NAVDB[lv.key]||null;const n=Math.floor(totalLen/4)+1;C.n=n;C.X=new Float32Array(n);C.Z=new Float32Array(n);C.T=new Uint8Array(n);
 for(let i=0;i<n;i++){const p=posAt(i*4,0);C.X[i]=p.x;C.Z[i]=p.z;const r=roadAt(i*4);C.T[i]=r[2]==='exp'?2:r[2]==='ramp'?3:r[2]==='nat'?1:0;}
 // 動作（maneuver）：路口轉彎、ETC、匯入、高速出入口、目的地
 const M=[],add=o=>{if(!M.some(m=>Math.abs(m.s-o.s)<15&&m.k===o.k))M.push(o);};
 for(const sp of GRU.spots||[]){if(sp.k==='rturn')add({s:sp.s,k:'right'});else if(sp.k==='lturn')add({s:sp.s,k:'left'});else if(sp.k==='exit')add({s:sp.s,k:turnAt(sp.s)>0?'left':'right'});}
 for(const e of lv.etc||[])add({s:e.s,k:'etc'});for(const r of lv.rules||[]){if(r.k==='etc')add({s:r.s,k:'etc'});if(r.k==='merge')add({s:r.s,k:'merge'});}
 if(lv.MERGE)add({s:lv.MERGE,k:'merge'});
 const fin=Math.min(lv.finishS||totalLen,totalLen,lv.slot?lv.slot.s:1e9,lv.parkS&&lv.finishS>=totalLen?lv.parkS:1e9);C.fin=fin;
 for(const r of lv.hw||[]){if(r[0]>20&&!M.some(m=>m.k==='merge'&&Math.abs(m.s-r[0])<150))add({s:r[0],k:'enter'});
  if(r[1]<fin-20){const sg=(lv.signs||[]).find(o=>/IC|出口/.test(o.plate||'')&&o.s<r[1]&&o.s>r[1]-300);const term=lv.key==='okinawa';add({s:sg?sg.s:r[1],k:term?'end':'exit',term});}}
 for(const x of lv.crossings||[])if(x<fin)add({s:x,k:'straight',sig:1});
 add({s:fin,k:'dest'});M.sort((a,b)=>a.s-b.s);
 for(const m of M){const p=C.db&&C.db.pts.find(o=>Math.abs(o.s-m.s)<60);if(p){m.to=p.to;m.at=p.at;}if(m.k==='dest')m.to=C.db?C.db.dest:['目的地','Destination'];
  if(!m.to&&m.k==='exit'){const sg=(lv.signs||[]).find(o=>/IC/.test(o.plate||'')&&Math.abs(o.s-m.s)<300);if(sg)m.at=m.to=[sg.plate,sg.plate];}}
 C.M=M;
 // 地景：每 16 m 一格，左右兩側（lv.land／urban／hw／海）
 const LD=[],R=rng(4242);for(let s=0;s<totalLen;s+=16)for(const sd of[1,-1]){let k;if(typeof lv.land==='function')k=lv.land(s,sd);
   else if((lv.urban||[]).some(u=>s>=u[0]&&s<u[1])||lv.town)k='urban';else k=(lv.season==='summer'||lv.g19)?'green':'snow';
   if(lv.key==='karuizawa'&&s>2700)k='urban';
   const a=posAt(s,sd*6),b=posAt(s,sd*260),c=posAt(s+17,sd*260),d=posAt(s+17,sd*6);LD.push({s,k,sd,P:[a.x,a.z,b.x,b.z,c.x,c.z,d.x,d.z]});}
 C.LD=LD;{const cnt={};for(const q of LD)cnt[q.k]=(cnt[q.k]||0)+1;C.bgK=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];if(C.bgK==='coast')C.bgK='green';}
 // 市區街廓（建物）與側街
 const B=[],S=[];for(const q of LD){if(q.k!=='urban')continue;for(let j=0;j<3;j++){const s0=q.s+R()*8,d0=14+j*30+R()*8,w=6+R()*8,l=8+R()*10,side=q.sd;
   const p1=posAt(s0,side*d0),p2=posAt(s0,side*(d0+l)),p3=posAt(s0+w,side*(d0+l)),p4=posAt(s0+w,side*d0);B.push([p1.x,p1.z,p2.x,p2.z,p3.x,p3.z,p4.x,p4.z]);}}
 for(const q of LD)if(q.k==='urban'&&q.s%96===0){const side=q.sd,p=posAt(q.s,0),e=posAt(q.s,side*140);S.push({x0:p.x,z0:p.z,x1:e.x,z1:e.z,w:1});}
 // 路口：轉彎、號誌路口、平交道 → 十字側街；高速出口 → 主線繼續往前；入口 → 主線往後
 const J=[];for(const sp of GRU.spots||[])if(/rturn|lturn|signal|stop|rail/.test(sp.k))J.push(sp.s);for(const x of lv.crossings||[])J.push(x);for(const e of (typeof G23!=='undefined'?G23.ev:[]))if(e.k==='signal')J.push(e.s);
 for(const s of J){const h=headAt(s-8),p=posAt(s,0),cx=Math.cos(h),cz=Math.sin(h);   // 垂直方向
  S.push({x0:p.x-cz*-150,z0:p.z+cx*-150,x1:p.x+cz*-150,z1:p.z-cx*-150,w:2});S.push({x0:p.x,z0:p.z,x1:p.x+Math.sin(h)*120,z1:p.z+Math.cos(h)*120,w:2});}
 C.EX=[];for(const m of M){if(m.k==='exit'){const h=headAt(m.s-10),p=posAt(m.s,-4);C.EX.push({x0:p.x,z0:p.z,h,len:700,curve:.0006});}
}
 C.rail=(lv.rules||[]).filter(r=>r.k==='rail').map(r=>r.s);
 C.S=S;C.B=B;C.cv={};}
/* ---------- 每 200 ms：目前狀態 ---------- */
function state0(){const s=sim.s,M=C.M,nx=M.find(m=>m.s>s+3)||M[M.length-1],dist=Math.max(0,nx.s-s);const road=roadAt(s);
 const lim=(typeof GRU!=='undefined'&&GRU.limit)||null,rem=Math.max(0,C.fin-s);
 const base={day:10*60+24,dusk:16*60+12,night:20*60+40,dawn:6*60+35}[(typeof TOD!=='undefined'&&TOD.key)||'day']||600,now=base+Math.floor((stats&&stats.t||0)/60);
 const v=road[2]==='exp'?80:road[2]==='nat'?50:35,eta=now+Math.max(1,Math.ceil(rem/1000/v*60));
 const fol=dist>2000&&nx.k!=='dest';return{s,nx,dist,road,lim,rem,now,eta,fol,exp:road[2]==='exp'};}
const hm=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
const fmtD=d=>d>=1000?[(d/1000).toFixed(d>=10000?0:1),'km']:[String(d>=300?Math.round(d/50)*50:Math.max(0,Math.round(d/10)*10)),'m'];
const KTXT={right:['右轉','Turn right'],left:['左轉','Turn left'],exit:['左側出口','Exit left'],end:['高速終點','End of expwy'],enter:['上高速公路','Enter expwy'],etc:['ETC 車道','ETC lane'],merge:['匯入主線','Merge right'],dest:['目的地','Destination'],straight:['直行','Go straight'],follow:['沿道路直行','Continue']};
/* ---------- 圖示 ---------- */
function arrow(g,pts,w,col,head){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke();
 if(head){const n=pts.length,x=pts[n-2],y=pts[n-1],px=pts[n-4],py=pts[n-3],a=Math.atan2(y-py,x-px),L2=w*1.55;g.fillStyle=col;g.beginPath();g.moveTo(x+Math.cos(a)*L2*.9,y+Math.sin(a)*L2*.9);
  g.lineTo(x+Math.cos(a+2.3)*L2,y+Math.sin(a+2.3)*L2);g.lineTo(x+Math.cos(a-2.3)*L2,y+Math.sin(a-2.3)*L2);g.closePath();g.fill();}}
function icon(g,k,x,y,s,P){const w=s*.15,c=P.ic,dim=P.icDim;g.save();g.translate(x,y);
 if(k==='right'||k==='left'){const f=k==='right'?1:-1;arrow(g,[0,s*.45,0,-s*.02],w,dim,false);arrow(g,[0,s*.45,0,0,f*s*.02,-s*.08,f*s*.12,-s*.13,f*s*.34,-s*.13],w,c,true);arrow(g,[0,0,0,-s*.42],w*.7,dim,false);}
 else if(k==='exit'){arrow(g,[s*.08,s*.45,s*.08,-s*.4],w,dim,true);arrow(g,[s*.08,s*.45,s*.08,s*.1,-s*.05,-s*.05,-s*.3,-s*.35],w,c,true);}
 else if(k==='merge'){arrow(g,[s*.15,s*.45,s*.15,-s*.4],w*.8,dim,false);arrow(g,[-s*.25,s*.45,-s*.25,s*.15,s*.12,-s*.15,s*.12,-s*.38],w,c,true);}
 else if(k==='enter'){arrow(g,[-s*.05,s*.45,-s*.05,s*.05,s*.2,-s*.2,s*.2,-s*.4],w,c,true);g.fillStyle=P.exp;rr(g,-s*.46,-s*.44,s*.36,s*.24,s*.05);g.fill();g.fillStyle='#fff';g.font='800 '+(s*.15|0)+'px '+NUMF;g.textAlign='center';g.textBaseline='middle';g.fillText('IC',-s*.28,-s*.32);}
 else if(k==='etc'){g.fillStyle=P.etc;rr(g,-s*.42,-s*.42,s*.84,s*.4,s*.07);g.fill();g.fillStyle='#fff';g.font='800 '+(s*.26|0)+'px '+NUMF;g.textAlign='center';g.textBaseline='middle';g.fillText('ETC',0,-s*.22);arrow(g,[0,s*.46,0,s*.16],w*.8,c,true);}
 else if(k==='dest'){g.strokeStyle=c;g.lineWidth=w*.5;g.beginPath();g.moveTo(-s*.25,s*.45);g.lineTo(-s*.25,-s*.42);g.stroke();const q=s*.13;for(let i=0;i<4;i++)for(let j=0;j<3;j++){g.fillStyle=(i+j)%2?'#111':'#fff';g.fillRect(-s*.25+i*q,-s*.42+j*q,q,q);}}
 else if(k==='end'){arrow(g,[0,s*.45,0,-s*.05],w,c,true);g.fillStyle=P.exp;rr(g,-s*.42,-s*.46,s*.84,s*.26,s*.05);g.fill();g.fillStyle='#fff';g.font='800 '+(s*.15|0)+'px '+JPF;g.textAlign='center';g.textBaseline='middle';g.fillText(EN()?'END':'終点',0,-s*.33);}
 else arrow(g,[0,s*.45,0,-s*.4],w,c,true);
 g.restore();}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function fit(g,t,maxW,px,wt,fam){let f=px;g.font=wt+' '+f+'px '+fam;while(f>8&&g.measureText(t).width>maxW){f-=1;g.font=wt+' '+f+'px '+fam;}return f;}
function shield(g,x,y,s,num,P){g.fillStyle=P.shield;g.beginPath();g.moveTo(x-s*.5,y-s*.45);g.lineTo(x+s*.5,y-s*.45);g.lineTo(x+s*.5,y+s*.1);g.quadraticCurveTo(x+s*.45,y+s*.4,x,y+s*.5);g.quadraticCurveTo(x-s*.45,y+s*.4,x-s*.5,y+s*.1);g.closePath();g.fill();
 g.strokeStyle='#fff';g.lineWidth=Math.max(1,s*.06);g.stroke();g.fillStyle='#fff';g.font='700 '+(s*.5|0)+'px '+NUMF;g.textAlign='center';g.textBaseline='middle';g.fillText(num,x,y);}
/* ---------- 配色：深色地圖；夜間更暗 ---------- */
const PAL={day:{bg:'#1f262f',urban:'#272e38',green:'#1e2c25',field:'#232d22',cut:'#242a21',grass:'#1f2b23',coast:'#123150',snow:'#2b323c',bld:'#343d4a',street:'#4d5662',gen:'#9aa3ae',nat:'#c9b27a',exp:'#2f9a68',ramp:'#2f9a68',route:'#3d8bff',routeHi:'#bcd6ff',done:'#5d6773',
  text:'#eef3f8',sub:'#9fb0c2',panel:'#0f161e',bar:'#0c1218',ic:'#ffffff',icDim:'#5b6876',etc:'#7d3fc8',shield:'#1f56b8',car:'#ff6a2b',hi:'#3d8bff',green:'#1e2c25',lane:'#2a3440'},
 night:{bg:'#0d1116',urban:'#12171e',green:'#0f1813',field:'#121810',cut:'#13170f',grass:'#0f1712',coast:'#0a1b2e',snow:'#151a21',bld:'#1b222c',street:'#2c333d',gen:'#5d6672',nat:'#8a7a52',exp:'#1f6e4b',ramp:'#1f6e4b',route:'#2f74e8',routeHi:'#8fb4ff',done:'#3a424c',
  text:'#d7dfe8',sub:'#7d8b99',panel:'#080c10',bar:'#06090c',ic:'#e8eef5',icDim:'#3d4752',etc:'#6a34ad',shield:'#1a4699',car:'#ff6a2b',hi:'#2f74e8',lane:'#1a222b'}};
const pal=()=>(typeof TOD!=='undefined'&&(TOD.key==='night'||TOD.key==='dusk'))?PAL.night:PAL.day;
/* ---------- 中控螢幕 ---------- */
function drawScreen(g,w,h,S){const P=pal(),t0=performance.now();g.save();g.fillStyle=P[C.bgK]||P.bg;g.fillRect(0,0,w,h);
 const pw=Math.round(w*.32),bh=Math.round(h*.14),mx0=pw,mw=w-pw,mh=h-bh,cx=mx0+mw*.5,cy=mh*.78;
 // 縮放：高速公路看遠一點、市區近一點（隨速度平滑）
 const want=S.exp?.42:S.road[2]==='nat'?.75:1.05;C.zoom=C.zoom?C.zoom+(want-C.zoom)*.25:want;const sc=C.zoom*(h/224),psi=sim.psi,cs=Math.cos(psi),sn=Math.sin(psi),X=sim.x,Z=sim.z;
 const PX=(x,z)=>{const dx=x-X,dz=z-Z;return[cx-(dx*cs-dz*sn)*sc,cy-(dx*sn+dz*cs)*sc];};
 g.save();g.beginPath();g.rect(mx0,0,mw,mh);g.clip();
 const s=sim.s,vis=(mh*1.1)/sc,s0=s-vis*.5,s1=s+vis*1.2;
 // 地景
 for(const q of C.LD){if(q.s<s0-260||q.s>s1+260)continue;const P2=q.P;g.fillStyle=P[q.k]||P.green;g.beginPath();for(let i=0;i<8;i+=2){const p=PX(P2[i],P2[i+1]);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);}g.closePath();g.fill();}
 g.fillStyle=P.bld;for(const b of C.B){const p0=PX(b[0],b[1]);if(p0[0]<mx0-60||p0[0]>w+60||p0[1]<-60||p0[1]>mh+60)continue;g.beginPath();g.moveTo(p0[0],p0[1]);for(let i=2;i<8;i+=2){const p=PX(b[i],b[i+1]);g.lineTo(p[0],p[1]);}g.closePath();g.fill();}
 // 側街、高速主線（出口後繼續、入口前）
 g.lineCap='round';for(const e of C.S){const a=PX(e.x0,e.z0),b=PX(e.x1,e.z1);g.strokeStyle=P.street;g.lineWidth=(e.w>1?7:4)*Math.min(1.2,sc*1.1);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
 for(const e of C.EX){let x=e.x0,z=e.z0,hh=e.h;g.strokeStyle=P.exp;g.lineWidth=Math.max(6,13*sc);g.beginPath();let p=PX(x,z);g.moveTo(p[0],p[1]);for(let d=0;d<e.len;d+=20){hh+=e.curve*20;x+=Math.sin(hh)*20;z+=Math.cos(hh)*20;p=PX(x,z);g.lineTo(p[0],p[1]);}g.stroke();}
 // 路線（整條道路：高速綠、國道黃、一般灰）→ 前方藍色導引線
 const i0=Math.max(0,Math.floor(s0/4)),i1=Math.min(C.n-1,Math.ceil(s1/4)),ic=Math.floor(s/4),iF=Math.min(C.n-1,Math.ceil(C.fin/4));
 const seg=(a,b,col,lw)=>{if(b<=a)return;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();let p=PX(C.X[a],C.Z[a]);g.moveTo(p[0],p[1]);for(let i=a+1;i<=b;i++){p=PX(C.X[i],C.Z[i]);g.lineTo(p[0],p[1]);}g.stroke();};
 const rw=Math.max(7,15*sc);{let a=i0;for(let i=i0+1;i<=i1;i++)if(i===i1||C.T[i]!==C.T[a]){const t=C.T[a];seg(a,i,t>=2?P.exp:t===1?P.nat:P.gen,t>=2?rw*1.15:rw);a=i;}}
 seg(Math.max(ic,i0),Math.min(iF,i1),P.route,rw*.62);g.globalAlpha=.55;seg(Math.max(ic,i0),Math.min(iF,i1),P.routeHi,rw*.14);g.globalAlpha=1;
 // 平交道
 for(const rs of C.rail){if(rs<s0||rs>s1)continue;const h2=headAt(rs),p=posAt(rs,0),a=PX(p.x-Math.cos(h2)*30,p.z+Math.sin(h2)*30),b=PX(p.x+Math.cos(h2)*30,p.z-Math.sin(h2)*30);g.setLineDash([5,5]);g.strokeStyle='#e6e6e6';g.lineWidth=4;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([]);}
 const nx0=S.nx,ban=nx0&&((S.dist<2000&&(nx0.k==='exit'||nx0.k==='end'))||(S.dist<700&&nx0.k==='etc')),banTxt=ban?tx(nx0.at||nx0.to):'';
 // 標記：ETC、IC、目的地、轉彎點
 const lab=(x,y,t,bg,fg,px)=>{g.font='700 '+px+'px '+JPF;const tw=g.measureText(t).width;rr(g,x-tw/2-px*.4,y-px*.75,tw+px*.8,px*1.5,px*.3);g.fillStyle=bg;g.fill();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+px*.03);};
 for(const m of C.M){if(m.s<s-20||m.s>s1)continue;const p=posAt(m.s,0),q=PX(p.x,p.z);if(q[1]<-20||q[1]>mh+20)continue;
  if(m.k==='etc'){g.strokeStyle=P.etc;g.lineWidth=Math.max(4,6*sc);const h2=headAt(m.s),a=PX(p.x-Math.cos(h2)*14,p.z+Math.sin(h2)*14),b=PX(p.x+Math.cos(h2)*14,p.z-Math.sin(h2)*14);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();if(!ban||q[1]>h*.2)lab(q[0]+h*.17,q[1],'ETC',P.etc,'#fff',h*.06|0);}
  else if(m.k==='dest'){g.fillStyle='#e8453c';g.beginPath();g.arc(q[0],q[1]-h*.05,h*.035,Math.PI,0);g.lineTo(q[0],q[1]);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(q[0],q[1]-h*.05,h*.013,0,7);g.fill();}
  else if(m.k==='right'||m.k==='left'||m.k==='straight'&&m===S.nx){g.fillStyle='#fff';g.beginPath();g.arc(q[0],q[1],Math.max(3,h*.018),0,7);g.fill();g.strokeStyle=P.route;g.lineWidth=2;g.stroke();}}
 for(const f of (C.db&&C.db.fac)||[]){if(f.s<s-50||f.s>s1+300||ban&&tx(f.n)===banTxt)continue;const p=posAt(f.s,-30),q=PX(p.x,p.z);const y=Math.max(h*.2,Math.min(mh-h*.05,q[1]));lab(Math.min(w-h*.25,Math.max(mx0+h*.3,q[0]-h*.18)),y,tx(f.n),P.exp,'#fff',h*.06|0);}
 // 路名（目前道路，畫在車子前方右側）
 {const r=S.road,ah=Math.min(C.fin,s+70/C.zoom),p=posAt(ah,0),q=PX(p.x,p.z),nm=tx(r[3]);if(nm&&q[1]>h*.12){if(r[2]==='nat'&&r[4]){shield(g,q[0]+h*.2,q[1],h*.1,r[4],P);}else lab(q[0]+(r[2]==='exp'?h*.25:h*.22),q[1],nm,r[2]==='exp'||r[2]==='ramp'?P.exp:'rgba(40,48,58,.92)','#fff',h*.055|0);}}
 // 自車箭頭（車頭朝上）
 g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.arc(cx,cy,h*.07,0,7);g.fill();
 g.fillStyle=P.car;g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,h*.011);const a=h*.05;g.beginPath();g.moveTo(cx,cy-a);g.lineTo(cx-a*.72,cy+a*.75);g.lineTo(cx,cy+a*.38);g.lineTo(cx+a*.72,cy+a*.75);g.closePath();g.fill();g.stroke();
 // 北方指標、比例尺、時刻
 {const nx=mx0+mw-h*.075,ny=h*.075;g.fillStyle='rgba(10,15,21,.75)';g.beginPath();g.arc(nx,ny,h*.05,0,7);g.fill();const r2=h*.038,an=-psi+Math.PI;g.fillStyle='#e8453c';g.beginPath();g.moveTo(nx+Math.sin(an)*r2,ny-Math.cos(an)*r2);g.lineTo(nx+Math.cos(an)*r2*.45,ny+Math.sin(an)*r2*.45);g.lineTo(nx-Math.cos(an)*r2*.45,ny-Math.sin(an)*r2*.45);g.closePath();g.fill();
  g.fillStyle='#fff';g.font='700 '+(h*.04|0)+'px '+NUMF;g.textAlign='center';g.textBaseline='middle';g.fillText('N',nx-Math.sin(an)*r2*.55,ny+Math.cos(an)*r2*.55);}
 {const m=S.exp?200:50,len=m*sc,x=mx0+mw-len-h*.04,y=mh-h*.035;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(x,y-4);g.lineTo(x,y);g.lineTo(x+len,y);g.lineTo(x+len,y-4);g.stroke();g.fillStyle=P.text;g.font='600 '+(h*.045|0)+'px '+NUMF;g.textAlign='center';g.textBaseline='bottom';g.fillText(m+' m',x+len/2,y-3);}
 if(S.lim){const r=h*.06,x=mx0+r+h*.03,y=mh-r-h*.03;g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#d8261c';g.lineWidth=r*.2;g.beginPath();g.arc(x,y,r*.86,0,7);g.stroke();g.fillStyle='#1d3f9e';g.font='700 '+(r*1.05|0)+'px '+NUMF;g.textAlign='center';g.textBaseline='middle';g.fillText(String(S.lim),x,y+r*.05);}
 // 上方看板：高速出口（綠色）、ETC（紫色）
 const nx=S.nx;if(nx&&S.dist<2000&&(nx.k==='exit'||nx.k==='end')){const bh2=h*.13;g.fillStyle='#1d7a4c';g.fillRect(mx0,0,mw,bh2);g.fillStyle='#fff';g.fillRect(mx0+h*.02,h*.02,h*.13,bh2-h*.04);g.fillStyle='#1d7a4c';g.font='800 '+(h*.05|0)+'px '+JPF;g.textAlign='center';g.textBaseline='middle';g.fillText(EN()?'EXIT':'出口',mx0+h*.085,bh2/2);
  g.fillStyle='#fff';g.textAlign='left';fit(g,tx(nx.at||nx.to),mw-h*.42,h*.065|0,'700',JPF);g.fillText(tx(nx.at||nx.to),mx0+h*.18,bh2/2);const d=fmtD(S.dist);g.textAlign='right';g.font='700 '+(h*.07|0)+'px '+NUMF;g.fillText(d[0]+' '+d[1],mx0+mw-h*.03,bh2/2);}
 else if(nx&&S.dist<700&&nx.k==='etc'){const bh2=h*.13;g.fillStyle=P.etc;g.fillRect(mx0,0,mw,bh2);g.fillStyle='#fff';g.font='800 '+(h*.06|0)+'px '+JPF;g.textAlign='left';g.textBaseline='middle';g.fillText(EN()?'ETC only  ≤20 km/h':'ETC 專用  20 km/h 以下',mx0+h*.04,bh2/2);}
 g.restore();
 // 左側導引面板
 g.fillStyle=P.panel;g.fillRect(0,0,pw,h-bh);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(pw-1,0,1,h-bh);
 const k=S.fol?'follow':nx.k,isz=pw*.56;icon(g,k==='follow'?'straight':k,pw/2,h*.235,isz,P);
 const d=fmtD(S.fol?S.dist:S.dist);g.fillStyle=P.text;g.textAlign='center';g.textBaseline='alphabetic';g.font='700 '+(h*.15|0)+'px '+NUMF;const dw=g.measureText(d[0]).width;g.font='600 '+(h*.07|0)+'px '+NUMF;const uw=g.measureText(d[1]).width;
 g.font='700 '+(h*.15|0)+'px '+NUMF;g.textAlign='left';g.fillText(d[0],pw/2-(dw+uw+3)/2,h*.5);g.font='600 '+(h*.07|0)+'px '+NUMF;g.fillText(d[1],pw/2-(dw+uw+3)/2+dw+3,h*.5);
 g.textAlign='center';g.fillStyle=P.sub;fit(g,tx(KTXT[k]),pw*.92,h*.06|0,'700',JPF);g.fillText(tx(KTXT[k]),pw/2,h*.585);
 const nm=tx(S.fol?(nx.at||nx.to):(nx.to||nx.at));if(nm){g.fillStyle=P.text;const f=fit(g,nm,pw*.92,h*.065|0,'700',JPF);if(f<h*.05&&nm.length>6){const sp=nm.indexOf(' ')>0?nm.indexOf(' '):Math.ceil(nm.length/2);g.font='700 '+(h*.055|0)+'px '+JPF;g.fillText(nm.slice(0,sp).trim(),pw/2,h*.665);g.fillText(nm.slice(sp).trim(),pw/2,h*.735);}else g.fillText(nm,pw/2,h*.67);}
 // 車道指示（接近時）
 if(!S.fol&&S.dist<800&&/right|left|exit|etc/.test(nx.k)){const L2=nx.k==='etc'?['etc','etcg','gen']:nx.k==='right'?['sl','r']:nx.k==='left'?['l','s']:['ex','s'],n=L2.length,lw=pw*.84/n,ly=h*.77,lh=h*.09;
  for(let i=0;i<n;i++){const x=pw*.08+i*lw,t=L2[i],on=t==='r'||t==='l'||t==='ex'||t==='etc';g.fillStyle=on?(t==='etc'?P.etc:P.hi):P.lane;g.fillRect(x+1,ly,lw-2,lh);g.fillStyle=on?'#fff':P.sub;g.strokeStyle=g.fillStyle;
   const mx=x+lw/2,my=ly+lh/2,a=lh*.32;
   if(t==='etc'||t==='etcg'||t==='gen'){g.font='800 '+(lh*(t==='etcg'?.3:.42)|0)+'px '+JPF;g.textAlign='center';g.textBaseline='middle';g.fillStyle=t==='gen'?'#7fd59f':'#fff';g.fillText(t==='etc'?'ETC':t==='etcg'?(EN()?'ETC/Gen':'ETC/一般'):(EN()?'Gen':'一般'),mx,my);}
   else if(t==='r')arrow(g,[mx-a*.4,my+a,mx-a*.4,my,mx+a*.5,my],lh*.1,g.fillStyle,true);else if(t==='l'||t==='ex')arrow(g,[mx+a*.4,my+a,mx+a*.4,my,mx-a*.5,my-a*(t==='ex'?.6:0)],lh*.1,g.fillStyle,true);
   else if(t==='sl'){arrow(g,[mx,my+a,mx,my-a],lh*.1,g.fillStyle,true);}else arrow(g,[mx,my+a,mx,my-a],lh*.1,g.fillStyle,true);}}
 // 下方資訊列：目前道路／剩餘距離・時間・到達時刻
 g.fillStyle=P.bar;g.fillRect(0,h-bh,w,bh);const by=h-bh/2;g.textBaseline='middle';
 {const r=S.road,nm=tx(r[3]);let x=h*.04;if(r[2]==='nat'&&r[4]){shield(g,x+bh*.36,by,bh*.62,r[4],P);x+=bh*.8;}else if(r[2]==='exp'||r[2]==='ramp'){g.fillStyle=P.exp;rr(g,x,by-bh*.28,bh*.56,bh*.56,bh*.1);g.fillStyle=P.exp;g.fill();g.fillStyle='#fff';g.font='800 '+(bh*.3|0)+'px '+NUMF;g.textAlign='center';g.fillText(EN()?'EX':'高',x+bh*.28,by);x+=bh*.7;}
  g.fillStyle=P.text;g.textAlign='left';fit(g,nm,w*.44-x,bh*.42|0,'700',JPF);g.fillText(nm,x,by);}
 {const rm=fmtD(S.rem),mins=S.eta-S.now;g.textAlign='right';g.fillStyle=P.text;g.font='700 '+(bh*.46|0)+'px '+NUMF;const t1=hm(S.eta);g.fillText(t1,w-h*.04,by);const w1=g.measureText(t1).width;
  g.fillStyle=P.sub;g.font='600 '+(bh*.32|0)+'px '+JPF;const t2=EN()?'ETA ':'抵達 ';g.fillText(t2,w-h*.04-w1-2,by);const w2=g.measureText(t2).width;
  g.fillStyle=P.text;g.font='700 '+(bh*.42|0)+'px '+NUMF;const t3=rm[0]+' '+rm[1]+' · '+mins+(EN()?' min':' 分');g.fillText(t3,w-h*.04-w1-w2-h*.05,by);}
 // 時刻（右上，地圖上）
 if(!(nx&&S.dist<2000&&(nx.k==='exit'||nx.k==='end'))&&!(nx&&S.dist<700&&nx.k==='etc')){g.fillStyle='rgba(10,15,21,.75)';rr(g,mx0+h*.03,h*.03,h*.2,h*.085,h*.02);g.fill();g.fillStyle=P.text;g.font='700 '+(h*.06|0)+'px '+NUMF;g.textAlign='center';g.textBaseline='middle';g.fillText(hm(S.now),mx0+h*.13,h*.075);}
 g.restore();NP.draws++;NP.ms+=performance.now()-t0;}
/* ---------- 抬頭顯示（直拿時）：箭頭＋距離＋名稱 ---------- */
function drawHud(g,w,h,S){g.clearRect(0,0,w,h);const P={ic:'#e9fbff',icDim:'rgba(233,251,255,.35)',exp:'#2fae74',etc:'#8a4fd8'};
 const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(0,10,16,0)');gr.addColorStop(.15,'rgba(0,10,16,.38)');gr.addColorStop(.85,'rgba(0,10,16,.38)');gr.addColorStop(1,'rgba(0,10,16,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);
 const k=S.fol?'straight':S.nx.k;icon(g,k,h*.62,h*.5,h*.78,P);const d=fmtD(S.dist);g.fillStyle='#e9fbff';g.textBaseline='middle';g.textAlign='left';g.font='700 '+(h*.5|0)+'px '+NUMF;g.fillText(d[0],h*1.15,h*.45);
 const dw=g.measureText(d[0]).width;g.font='600 '+(h*.26|0)+'px '+NUMF;g.fillText(d[1],h*1.15+dw+4,h*.53);const uw=g.measureText(d[1]).width,x2=h*1.15+dw+uw+h*.35;
 g.fillStyle='rgba(233,251,255,.35)';g.fillRect(x2-h*.18,h*.25,2,h*.5);
 const nm=tx(S.fol?KTXT.follow:(S.nx.to||S.nx.at||KTXT[S.nx.k])),k2=tx(S.fol?KTXT.follow:KTXT[S.nx.k]);g.fillStyle='rgba(233,251,255,.95)';fit(g,nm,w-x2-h*.25,h*.25|0,'700',JPF);g.textAlign='left';g.fillText(nm,x2,h*.36);
 g.fillStyle='rgba(233,251,255,.7)';fit(g,k2,w-x2-h*.25,h*.2|0,'600',JPF);g.fillText(k2,x2,h*.68);}
/* ---------- 高畫質儀表中間：真的下一個動作 ---------- */
function drawMid(g,w,h,S){const cx=w*.5,cw=w*.26;g.fillStyle='#0a0f15';g.fillRect(cx-cw*.48,h*.5,cw*.96,h*.2);const P={ic:'#4aa3ff',icDim:'#2b3a4a',exp:'#2f9a68',etc:'#7d3fc8'};
 icon(g,S.fol?'straight':S.nx.k,cx-cw*.3,h*.6,h*.2,P);const d=fmtD(S.dist);g.fillStyle='#e6edf4';g.font='700 '+(h*.1|0)+'px '+NUMF;g.textAlign='left';g.textBaseline='middle';g.fillText(d[0]+' '+d[1],cx-cw*.14,h*.565);
 const nm=tx(S.fol?KTXT.follow:(S.nx.to||S.nx.at||KTXT[S.nx.k]));g.fillStyle='#8fb0cc';fit(g,nm,cw*.62,h*.06|0,'600',JPF);g.fillText(nm,cx-cw*.14,h*.65);}
/* ---------- 掛勾 ---------- */
function mkTex(c){const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;}
const SCR={std:null,hq:null};
function ensureStd(){if(!V21K||!V21K.sc)return null;const m=V21K.sc.material;if(!SCR.std||m.map!==SCR.std.t){const c=document.createElement('canvas');c.width=320;c.height=196;const t=mkTex(c);m.map=t;m.needsUpdate=true;SCR.std={c,g:c.getContext('2d'),t,m};}return SCR.std;}
function ensureHq(){const K=typeof HQC!=='undefined'&&HQC.ck;if(!K||!K.sc)return null;if(!SCR.hq||SCR.hq.K!==K){const c=document.createElement('canvas');c.width=480;c.height=280;const t=mkTex(c);K.sc.material.map=t;K.sc.material.needsUpdate=true;K.nc=c;K.nctx=c.getContext('2d');K.ntex=t;SCR.hq={c,g:K.nctx,t,K,m:K.sc.material};
  if(!K.sc.userData.npRaised){K.sc.userData.npRaised=1;const bg=K.sc.geometry.clone();bg.computeBoundingBox();const ce=new THREE.Vector3();bg.boundingBox.getCenter(ce);bg.translate(-ce.x,-ce.y,-ce.z);bg.scale(1.06,1.12,1.06);bg.translate(ce.x,ce.y,ce.z-.003);
   const bz=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:0x0b0c0e,transparent:true,depthTest:true,depthWrite:true}));bz.renderOrder=K.sc.renderOrder-1;bz.frustumCulled=false;K.sc.parent.add(bz);K.sc.position.y=bz.position.y=NP.dy;K.sc.position.x=bz.position.x=NP.dx;K.bz=bz;}}return SCR.hq;}
let HUD=null;function ensureHud(){if(HUD)return HUD;const c=document.createElement('canvas');c.width=420;c.height=96;const t=mkTex(c);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.0457),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,opacity:.95}));
 m.position.set(0,-.115,-.75);m.rotation.x=-.05;m.renderOrder=400;m.frustumCulled=false;VCK.grp.add(m);HUD={c,g:c.getContext('2d'),t,m};return HUD;}
NP.frame=function(force){if(!window.__navProto||!L||!pts.length||!VIEW.cockpit||state!=='run'&&!force)return;if(C.L!==L||C.tl!==totalLen){build();C.tl=totalLen;}
 const now=performance.now();if(!force&&now-(NP.t||0)<200)return;NP.t=now;const S=state0();NP.last=S;
 const hq=typeof hqOn==='function'&&hqOn(),T=hq?ensureHq():ensureStd();
 const key=(S.nx&&S.nx.k)+'|'+fmtD(S.dist).join('')+'|'+(pal()===PAL.night)+'|'+EN();
 if(T&&(force||Math.abs(sim.x-(NP.x||1e9))>.6||Math.abs(sim.z-(NP.z||1e9))>.6||Math.abs(sim.psi-(NP.p||1e9))>.012||key!==NP.key||T!==NP.T)){NP.x=sim.x;NP.z=sim.z;NP.p=sim.psi;NP.T=T;drawScreen(T.g,T.c.width,T.c.height,S);T.t.needsUpdate=true;}
 const night=pal()===PAL.night;if(T)T.m.color.setScalar(night?.78:.95);
 const port=innerHeight>innerWidth,H=ensureHud();H.m.visible=port;if(port&&(force||key!==NP.hkey)){NP.hkey=key;drawHud(H.g,H.c.width,H.c.height,S);H.t.needsUpdate=true;}
 if(hq&&HQC.ck&&key!==NP.ckey){NP.ckey=key;HQC.ck.kmh=-1;HQC.ck.last=0;}NP.key=key;};
try{v23Nav=function(){};}catch(e){}
try{hqCkNav=function(){};}catch(e){}
try{const _cl=hqCkCluster;hqCkCluster=function(g,w,h,o){const r=_cl.apply(this,arguments);try{if(window.__navProto&&NP.last)drawMid(g,w,h,NP.last);}catch(e){NP.err=String(e.stack);}return r;};}catch(e){}
try{const _hu=hqCockpitUpdate;hqCockpitUpdate=function(){const r=_hu.apply(this,arguments);try{if(SCR.hq&&window.__navProto)SCR.hq.m.color.setScalar(pal()===PAL.night?.78:.95);}catch(e){}return r;};}catch(e){}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{NP.frame();}catch(e){if(!NP.err){NP.err=String(e.stack);console.error(e);}}return r;};}
NP.dbg=()=>{const S=NP.last;return S?{nx:S.nx&&{k:S.nx.k,s:S.nx.s,to:tx(S.nx.to)},dist:Math.round(S.dist),road:tx(S.road[3]),rem:Math.round(S.rem),err:NP.err,buildMs:NP.buildMs,draws:NP.draws,avgMs:+(NP.ms/Math.max(1,NP.draws)).toFixed(2),M:C.M&&C.M.map(m=>m.k+'@'+Math.round(m.s)).join(' ')}:{err:NP.err};};
NP.snap=()=>{const o={};try{NP.frame(true);}catch(e){NP.err=String(e.stack);}const hq=typeof hqOn==='function'&&hqOn();const T=hq?SCR.hq:SCR.std;if(T)o.screen=T.c.toDataURL();if(HUD){drawHud(HUD.g,HUD.c.width,HUD.c.height,NP.last);o.hud=HUD.c.toDataURL();}
 if(hq&&HQC.ck&&HQC.ck.ct)o.cluster=HQC.ck.ct.toDataURL();
 // 另畫一張大尺寸（2 倍）給特寫
 const big=document.createElement('canvas');big.width=960;big.height=560;drawScreen(big.getContext('2d'),960,560,NP.last);o.big=big.toDataURL();return o;};
NP.bench=n=>{const out={};for(const [nm,W,H] of [['std',320,196],['hq',480,280]]){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const t=mkTex(c);
  drawScreen(g,W,H,NP.last);let t0=performance.now();for(let i=0;i<n;i++){NP.x=null;drawScreen(g,W,H,NP.last);}const dms=(performance.now()-t0)/n;
  t0=performance.now();for(let i=0;i<Math.min(n,20);i++){t.needsUpdate=true;renderer.initTexture(t);}const ums=(performance.now()-t0)/Math.min(n,20);t.dispose();
  out[nm]={drawMs:+dms.toFixed(2),uploadMs:+ums.toFixed(2),texKB:Math.round(W*H*4/1024)};}
 // 舊的 v23Nav 畫一次（標準畫質 256×160）做對照
 return out;};
return 'navproto ok';})()
