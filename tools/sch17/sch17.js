/* ===== [1.7-SCH] 新玩法「通學路（スクールゾーン）」：平日放學時段 15:10，小學附近沒有中央線的住宅區窄路（免費） =====
   使用者 2026-12-22 核准設計（/home/claude/out17/des/設計_通學路.md、3_通學路_*.png）。
   規則（真實）：沒有中央線的生活道路 2026-09-01 起法定速限 30（原本 60），有標誌照標誌；入口「ゾーン30」；斑馬線有人一定要停（道交法 38 條）；
     小朋友旁邊要慢行（71 條）；「車両通行止め 14-16」現在（15:10）不能進＝通行禁止違反（普通車反則金 7,000 円、2 點）；「歩行者専用 7-9 土・日・休日を除く」現在可以進。
   路線約 1.1 km：直路 → 左轉（カーブミラー）→ 直路（ハンプ、會車、狹さく、學校門口斑馬線＋導護志工）→ 左轉（歩行者専用 7-9）→ 直路（高齡者、車両通行止め的巷子、ハンプ）。
   危險 9 個（每次位置小幅隨機）：每個有「預兆」和「發生」兩個時間點。預兆後 1.5 秒內鬆油門／輕踩煞車、發生時時速 20 以下＝預判（綠）；
     沒預判但停得住、沒急煞＝及時（黃）；急煞或擦身而過＝太晚（紅）；撞到＝失敗。小孩衝出的觸發距離 16 m（時速 30：反應 0.75 秒＋煞車約 11～12 m，停得住）。
   危險預知分數 100＝預兆反應 60＋安全距離 20（經過行人 1.5 m 以上或時速 10 以下）＋速度 20（超過 30 的時間）。A＝80 分以上、0 碰撞、0 違規。
   看標誌小題（玩法 1 的錯路走廊還沒做）：開到標誌前畫面停格問「現在可以開進去嗎？」，答完繼續；停格時物理狀態完全不動（runFrame 整個跳過）。
   人：1.6.1 人形（kid 黃帽書包、elder、worker），新增 guard 導護志工（工作人員的反光背心＋安全帽，拿掉指揮棒，手上另外拿黃旗「横断中」）。
   車：遊戲本身的車模型（newCar）；腳踏車＋騎士接 [1.4-MOVE] 的 instanced 腳踏車（代理）。
   全部狀態放在 lv._st.sch（純資料，可 JSON）：教練示範、從中途練習、重播都能還原；畫面每幀照狀態擺（重播時照重播紀錄）。
   不改原本函式：buildWorld／startRun／coachPolicy／runFrame／visFrame／finish／pplBuild／mvBkGather 等全部包一層。 */
const SCH={err:0,dn:new Map(),px:new Map(),obj:null,ui:null,rings:new Map(),frz:null,mir:[],stat:{},wallOn:false,lastT:0,tex:{}};
const SCH_KEY='school17';
function schIs(lv){return !!(lv&&lv.key===SCH_KEY);}
function schLog(e,w){if(SCH.err++<6){console.warn('[1.7-SCH]',w,e);try{__elog(e,'sch17 '+w);}catch(_){}}}
const SCH_EN={};const SE=(zh,en)=>{SCH_EN[zh]=en;i18n17('SCH',zh,en);return zh;};   // 直接登記到 I18N_EN（關卡在 microtask 裡才建，字串也要找得到）
function schI18nReset(){try{if(typeof I18N!=='undefined'&&I18N){I18N.pats=null;if(I18N.memo)I18N.memo.clear();}}catch(e){}}
/* ---------- 路線：s 座標（固定的）；危險的位置在 startRun 依種子小幅隨機（存在 st.sch.L） ---------- */
const SCH_C1=300,SCH_C1L=11,SCH_C2=691,SCH_C2L=11;           // 兩個左轉角（半徑 7 m）
const SCH_XW=575,SCH_XWSTOP=571.5,SCH_NAR=[526,540],SCH_HUMP=[425,930],SCH_SIDE=884,SCH_FIN=1078,SCH_Q1=650,SCH_Q2=858;
const SCH_BELT=2.3;                                           // 路側帶白線內緣；綠色路肩 2.42～3.0
function schSegs(){return[{len:SCH_C1},{len:SCH_C1L,r:SCH_C1L/GQ90},{len:SCH_C2-SCH_C1-SCH_C1L},{len:SCH_C2L,r:SCH_C2L/GQ90},{len:SCH_FIN+60-SCH_C2-SCH_C2L}];}
function schLayout(seed){const R=rng(seed|0),j=a=>(R()-.5)*2*a;
 return{h1:Math.round(96+j(6)),h2:Math.round(186+j(5)),van:256,a1:Math.round(232+j(5)),h4:Math.round(372+j(6)),h6:Math.round(478+j(6)),
  a2:Math.round(742+j(6)),h8:Math.round(800+j(6)),a3:Math.round(992+j(6)),side:R()<.5?1:-1};}
/* ---------- 關卡定義（g19 一般駕駛關的街景：town、夏天配色；tick／evaluate 自己的） ---------- */
function schLevel(){const lv=Object.assign(g19Common(),{key:SCH_KEY,name:SE('通學路（スクールゾーン）','School Zone (スクールゾーン)'),tag:SE('基礎 · 通學路','Basics · School zone'),cardN:'',town:true,tod:'day',g19v:30,
  rulesKeepLeft:true,season:'all',startS:8,startD:.9,finishS:SCH_FIN,timeLimit:0,surf:()=>'dry',grade:()=>0,sch17:true,
  short:SE('平日 15:10 放學時段，速限 30 的住宅區窄路：小學生成群走、球滾出來、轉角腳踏車、導護志工舉旗、高齡者過馬路。看到「預兆」就先放慢。','Weekday 15:10, after school: a 30 km/h residential lane with groups of kids, a ball rolling out, a bike at a blind corner, a crossing guard with a flag and an elderly person crossing. Slow down as soon as you see the warning signs.'),
  segs:schSegs(),
  rules:[{k:'lturn',s:SCH_C1},{k:'lturn',s:SCH_C2}],
  signs:[],
  scene:SE('平日下午 3 點 10 分，小學剛放學。這是沒有中央線的住宅區生活道路（寬約 6 m），入口有「ゾーン30」：速限 30。兩側綠色的路肩（グリーンベルト）是給行人走的。路上有成群的小學生、停著的車、轉角的カーブミラー、減速丘（ハンプ）、學校門口有導護志工舉旗的斑馬線，還有限時段禁止通行的標誌。乾燥路面、夏季胎。','A weekday at 3:10 pm, just after school lets out. A residential lane with no center line (about 6 m wide); the entrance says ゾーン30: limit 30. The green strips on both sides (グリーンベルト) are for pedestrians. Expect groups of schoolkids, parked cars, curve mirrors at the corners, speed humps (ハンプ), a crossing guard with a flag at the school crosswalk, and time-restricted no-entry signs. Dry road, summer tires.'),
  tips:[SE('沒有中央線的生活道路：2026 年 9 月 1 日起法定速限 30（原本 60），有標誌照標誌。','Roads with no center line: since 1 Sep 2026 the default limit is 30 km/h (was 60); follow any posted sign.'),
   SE('看到「預兆」就先鬆油門：球滾出來＝後面一定有小孩；停著的車後面、小朋友成群、轉角都要準備停。','Ease off at the first warning sign: a ball rolling out means a child is right behind it; be ready to stop near parked cars, groups of kids and corners.'),
   SE('小朋友旁邊要慢行或停下（71 條）。這一關的目標：1.5 m 以上或時速 10 以下。綠色路肩是行人的，車輪不要壓上去。','Next to children you must slow down or stop (Art. 71). The goal here: 1.5 m or more, or 10 km/h or less. The green strip is for pedestrians, keep your wheels off it.'),
   SE('旗子舉起來＝有小朋友要過，停在停止線前（有人要過就一定要停：38 條）。等小朋友全部走完再走。','Flag up = children are about to cross: stop at the stop line (you must stop whenever someone is crossing: Art. 38). Go once every child has crossed.'),
   SE('時段限制標誌要看下面的時間：「7-9」是早上 7～9 點、「14-16」是下午 2～4 點不能進。','Read the times under time-restricted signs: 7-9 means 7 to 9 am, 14-16 means 2 to 4 pm, no entry.')],
  goal:(SE('讓小朋友全部安全到家。','Get every child home safely.'),SE('危險預知分數 80 以上、0 碰撞、0 違規是 A；60 以上是 B；撞到人、或時速 8 以上撞到車就失敗（輕輕擦到最高 B）。','A hazard-prediction score of 80+ with no collisions and no violations is an A; 60+ is a B; hitting a person, or a car at 8 km/h or more, fails (a light scrape caps you at B).'),SE('讓小朋友全部安全到家。危險預知分數 80 以上、0 碰撞、0 違規是 A；60 以上是 B；撞到人、或時速 8 以上撞到車就失敗（輕輕擦到最高 B）。','Get every child home safely. A hazard-prediction score of 80+ with no collisions and no violations is an A; 60+ is a B; hitting a person, or a car at 8 km/h or more, fails (a light scrape caps you at B).')),   // 結果頁「想拿 A：」只留第一句後面的部分
  tick(L0,st,c,dt){return schTick(L0,st,c,dt);},evaluate(st){return schEval(this,st);}});
 lv.lede=lv.short;return lv;}
queueMicrotask(()=>{try{if(LEVELS.some(l=>l.key===SCH_KEY))return;const lv=schLevel();
 const ki=LEVELS.findIndex(l=>l.key==='rain');LEVELS.splice(ki>=0?ki+1:LEVELS.length,0,lv);
 G19_GROUP[SCH_KEY]='basic';if(!G19_ORDER.basic.includes(SCH_KEY))G19_ORDER.basic.push(SCH_KEY);if(GGROUP_ORDER.basic&&!GGROUP_ORDER.basic.includes(SCH_KEY))GGROUP_ORDER.basic.push(SCH_KEY);
 IAP_FREE.add(SCH_KEY);USE[SCH_KEY]=['油門','煞車','方向盤'];GTOPIC[SCH_KEY]=SE('通學路','School zone');schI18nReset();}catch(e){schLog(e,'level');}});

/* ---------- 導護志工 guard：工作人員的人形（反光背心＋安全帽）拿掉紅色指揮棒；黃旗另外掛在代理上（會舉起／放下） ---------- */
PPL_TYPES.add('guard');V23_HUMS.add('guard');V23_ANIM_SPEC.guard={stride:1.5,amp:.45};
{const _b=pplBuild;pplBuild=function(v,sea,q){if(v!=='guard')return _b.apply(this,arguments);const G=_b.call(this,'worker',sea,q);try{return schStripBaton(G);}catch(e){schLog(e,'guard');return G;}};}
function schStripBaton(G){const P=G.attributes.position,C=G.attributes.color,n=P.count,keep=[];const red=new THREE.Color('#ff4022').convertSRGBToLinear(),gr=new THREE.Color('#2a2b2e').convertSRGBToLinear();
 const near=(i,c)=>Math.abs(C.getX(i)-c.r)<.02&&Math.abs(C.getY(i)-c.g)<.02&&Math.abs(C.getZ(i)-c.b)<.02;
 for(let t=0;t<n;t+=3){let drop=true;for(let k=0;k<3;k++){const i=t+k,x=P.getX(i),y=P.getY(i);if(!(x<-.1&&y>.55&&y<1.0&&(near(i,red)||near(i,gr)))){drop=false;break;}}if(!drop)keep.push(t);}
 if(keep.length*3===n)return G;const g=new THREE.BufferGeometry();
 for(const k in G.attributes){const A=G.attributes[k],w=A.itemSize,src=A.array,dst=new src.constructor(keep.length*3*w);let o=0;for(const t of keep){for(let j=0;j<3*w;j++)dst[o++]=src[t*w+j];}g.setAttribute(k,new THREE.BufferAttribute(dst,w,A.normalized));}
 g.computeBoundingSphere();g.userData=Object.assign({},G.userData);G.dispose();return g;}
try{if(typeof PERF2_V23!=='undefined')for(const k of['worker','guard'])if(!PERF2_V23.includes(k))PERF2_V23.push(k);}catch(e){}   // 閒置時先建好（不在開車中第一次出現才建）
{const _pg=pplGather;pplGather=function(out){const r=_pg.apply(this,arguments);try{for(const a of out)if(a.type==='guard'){a.c1=0x2b3a55;a.c2=0x2b3a55;a.skirt=false;}}catch(e){}return r;};}

try{if(typeof TN_DEST!=='undefined')TN_DEST[SCH_KEY]={300:{S:['そらまめ台','Soramamedai'],T:['小学校','School'],O:['公園','Park']},691:{S:['駅','Station'],T:['住宅街','Homes'],O:['商店街','Shops']}};}catch(e){}   // 路口方向牌的地名（虛構）
try{if(typeof N1NAV_DB!=='undefined')N1NAV_DB[SCH_KEY]={dest:['そらまめ台','Soramamedai'],roads:[[0,9e9,'gen',['生活道路','Residential road']]]};}catch(e){}
/* ---------- 共用小工具 ---------- */
const SCH_M={};function schMat(k,o){if(SCH_M[k])return SCH_M[k];const m=o();m.userData.shared=true;return SCH_M[k]=m;}
function schQuad(Z,s0,s1,d0,d1,y,step){step=step||2;if(d1<d0){const t=d0;d0=d1;d1=t;}   // 三角形一律朝上（d 由小到大）
 for(let s=s0;s<s1-1e-6;s+=step){const e=Math.min(s1,s+step),a=posAt(s,d0),b=posAt(s,d1),c=posAt(e,d0),f=posAt(e,d1);for(const q of[a,c,b,b,c,f])Z.push(q.x,q.y+y,q.z);}}
function schMesh(Z,mat,parent,ro){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Z,3));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);if(ro)m.renderOrder=ro;(parent||world).add(m);return m;}
function schFace(s,ds,dd){const p=posAt(clamp(s,0,totalLen-1),0),fx=Math.sin(p.h),fz=Math.cos(p.h),lx=Math.cos(p.h),lz=-Math.sin(p.h);return Math.atan2(fx*ds+lx*dd,fz*ds+lz*dd);}   // 沿路面（s 往前、d 往左）走的方向 → 世界航向
function schRoadTex(t,col,fs){const k='rt|'+t+'|'+(col||'');if(SCH.tex[k])return SCH.tex[k];const tx=canvasTex(512,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle=col||'#f4f4f4';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(w/2,h/2);g.scale(1,1.7);g.font='900 '+(fs||78)+'px '+GSIGN_FONT;let f=fs||78;while(g.measureText(t).width>w-20&&f>30){f-=4;g.font='900 '+f+'px '+GSIGN_FONT;}g.fillText(t,0,0);g.restore();});return SCH.tex[k]=tx;}
function schText(grp,tex,s,d,w,l,op){const p=posAt(s,d),m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:op||.92,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}));
 m.rotation.order='YXZ';m.rotation.y=p.h+Math.PI;m.rotation.x=-Math.PI/2;m.position.set(p.x,p.y+.06,p.z);m.renderOrder=4;grp.add(m);return m;}
// 標誌（看板）：一支柱子＋畫布貼圖（正面朝來車）
function schSign(grp,s,d,key,cvF,w,h,y,face){const p=posAt(s,d),hd=p.h+Math.PI+(face||0);const post=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,y+h*.5,8),MAT.pole);post.position.set(p.x,p.y+(y+h*.5)/2,p.z);grp.add(post);
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),schMat('sign|'+key,()=>{const cv=cvF(),tx=canvasTex(cv.width,cv.height,g=>g.drawImage(cv,0,0));return new THREE.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.3,side:THREE.DoubleSide});}));
 pl.position.set(p.x-Math.sin(hd)*.04,p.y+y,p.z-Math.cos(hd)*.04);pl.rotation.y=hd;grp.add(pl);return pl;}
function schCv(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;}
function schPlate(g,x,y,w,h,lines,fs){g.fillStyle='#fafafa';g.fillRect(x,y,w,h);g.strokeStyle='#1d3d8f';g.lineWidth=6;g.strokeRect(x+3,y+3,w-6,h-6);g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';
 lines.forEach((t,i)=>{let f=fs||44;g.font='800 '+f+'px '+GSIGN_FONT;while(g.measureText(t).width>w-24&&f>16){f-=2;g.font='800 '+f+'px '+GSIGN_FONT;}g.fillText(t,x+w/2,y+h*(i+.5)/lines.length+2);});}
// 標誌畫布：遊戲的號誌圖（gameSignCanvas）＋下面的補助標誌
function schSignCv(sym,plates){const S=256,ph=plates?plates.length*70+10:0;return schCv(S,S+ph,(g)=>{g.drawImage(gameSignCanvas(sym,S),0,0);if(plates)plates.forEach((p,i)=>schPlate(g,28,S+4+i*70,200,64,[p],40));});}
function schZoneCv(){return schCv(256,400,(g)=>{g.drawImage(gameSignCanvas('limit30',256),0,0);g.fillStyle='#1d58b8';g.fillRect(14,262,228,128);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 54px '+GSIGN_FONT;g.fillText('ゾーン',128,300);g.font='900 60px '+GSIGN_FONT;g.fillText('30',128,356);});}
function schKidsCv(){return schCv(256,330,(g)=>{g.save();g.translate(128,128);g.rotate(Math.PI/4);g.fillStyle='#111';g.fillRect(-86,-86,172,172);g.fillStyle='#ffd100';g.fillRect(-78,-78,156,156);g.restore();
 g.fillStyle='#111';const kid=(x,y,s)=>{g.beginPath();g.arc(x,y-34*s,9*s,0,7);g.fill();g.fillRect(x-8*s,y-24*s,16*s,26*s);g.lineWidth=6*s;g.strokeStyle='#111';g.lineCap='round';g.beginPath();g.moveTo(x-4*s,y);g.lineTo(x-10*s,y+22*s);g.moveTo(x+4*s,y);g.lineTo(x+10*s,y+22*s);g.stroke();};kid(104,140,1.15);kid(150,146,.95);
 schPlate(g,28,262,200,62,['通学路'],40);});}
function schHumpCv(){return schCv(256,330,(g)=>{g.save();g.translate(128,128);g.rotate(Math.PI/4);g.fillStyle='#111';g.fillRect(-86,-86,172,172);g.fillStyle='#ffd100';g.fillRect(-78,-78,156,156);g.restore();g.fillStyle='#111';
 g.beginPath();g.moveTo(52,160);g.lineTo(204,160);g.lineTo(204,150);g.quadraticCurveTo(128,92,52,150);g.closePath();g.fill();schPlate(g,28,262,200,62,['ハンプあり'],36);});}
function schSchoolCv(){return schCv(512,160,(g,w,h)=>{g.fillStyle='#f3efe4';g.fillRect(0,0,w,h);g.strokeStyle='#6b5a42';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);g.fillStyle='#2a2620';g.textAlign='center';g.textBaseline='middle';g.font='800 60px '+GSIGN_FONT;g.fillText('そらまめ台小学校',w/2,h/2+4);});}
function schBlockTex(){if(SCH.tex.block)return SCH.tex.block;const t=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#b9b3a7';g.fillRect(0,0,w,h);g.strokeStyle='#9c968a';g.lineWidth=3;for(let r=0;r<4;r++){const y=r*h/4;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();const o=r%2?w/4:0;for(let x=o;x<=w;x+=w/2){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+h/4);g.stroke();}}g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,h*.88,w,h*.12);});t.wrapS=t.wrapT=THREE.RepeatWrapping;return SCH.tex.block=t;}
function schFlagTex(){if(SCH.tex.flag)return SCH.tex.flag;return SCH.tex.flag=canvasTex(256,192,(g,w,h)=>{g.fillStyle='#ffd21a';g.fillRect(0,0,w,h);g.fillStyle='#1b1b1b';g.textAlign='center';g.textBaseline='middle';g.font='900 64px '+GSIGN_FONT;g.fillText('横断中',w/2,h/2+4);});}
// 號誌圖（data URL，給停格小題的卡片用）
const SCH_IMG={};function schImg(k){if(SCH_IMG[k])return SCH_IMG[k];const cv=k==='walk'?schSignCv('j_walk',['土・日・休日を除く']):schSignCv('novehicle',['14-16']);return SCH_IMG[k]=cv.toDataURL();}

/* ---------- 世界：路面標線、綠色路肩、標誌、カーブミラー、學校、巷子、狹さく、ハンプ；路邊停車、對向車、球、旗子 ---------- */
function schBuild(lv){const grp=new THREE.Group();grp.userData.g8=true;grp.userData.sch=1;world.add(grp);const O=SCH.obj={grp,mir:[],cars:{},stat:{}};
 // 1) 原本的車道線（中央虛線、外側線）拿掉：沒有中央線的路；改畫路側帶白線＋綠色路肩
 const rm=[];for(const o of world.children)if(o.isMesh&&o.material===MAT.mark)rm.push(o);for(const o of rm){world.remove(o);if(o.geometry)o.geometry.dispose();}O.stat.rmMark=rm.length;
 const W=schMat('white',()=>new THREE.MeshLambertMaterial({color:0xeef0f2,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));
 const GN=schMat('green',()=>new THREE.MeshLambertMaterial({color:0x3f9a5a,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));
 const gaps=[[SCH_C1-6,SCH_C1+SCH_C1L+6],[SCH_C2-6,SCH_C2+SCH_C2L+6],[SCH_XW-1,SCH_XW+5],[SCH_SIDE-4,SCH_SIDE+12]];const inGap=(s,sd)=>gaps.some((g,i)=>s>g[0]&&s<g[1]&&(i!==3||sd<0));
 const Zw=[],Zg=[];for(const sd of[1,-1])for(let s=14;s<SCH_FIN+40;s+=2){if(inGap(s+1,sd))continue;schQuad(Zw,s,s+2,sd*SCH_BELT,sd*(SCH_BELT+.12),.036,2);schQuad(Zg,s,s+2,sd*(SCH_BELT+.12),sd*3.02,.034,2);}
 O.white=schMesh(Zw,W,grp,3);O.green=schMesh(Zg,GN,grp,2);
 // 2) 路面字：ゾーン30（入口）、スクールゾーン（綠底）、斑馬線前的「◇」、止まれ線
 const zt=schRoadTex('ゾーン','#f4f4f4'),zn=schRoadTex('30','#f4f4f4',150);schText(grp,zt,34,0,2.4,3.2);schText(grp,zn,40,0,2.4,3.4);
 {const Z=[];for(let k=0;k<48;k++){const a=k/48*Math.PI*2,b=(k+1)/48*Math.PI*2,c0=posAt(40,0);const P=(r,an)=>{const p=posAt(40+Math.cos(an)*r,Math.sin(an)*r);return p;};const a0=P(1.55,a),a1=P(1.7,a),b0=P(1.55,b),b1=P(1.7,b);for(const q of[a0,b0,a1,a1,b0,b1])Z.push(q.x,q.y+.058,q.z);}schMesh(Z,W,grp,4);}
 {const tx=schRoadTex('スクールゾーン','#f4f4f4');const Z=[];schQuad(Z,58,70,-1.6,1.6,.05,12);schMesh(Z,schMat('szg',()=>new THREE.MeshLambertMaterial({color:0x2f7a48,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6})),grp,3);schText(grp,tx,64,0,3.0,10.5);}
 for(const ds of[48,28])for(const d of[1.1,-1.1]){const Z=[],c=SCH_XW-ds;const pt=(a,b)=>{const p=posAt(c+a,d+b);return[p.x,p.y+.055,p.z];};const T=[[-2.2,0],[0,.55],[2.2,0],[0,-.55]],I=[[-1.75,0],[0,.4],[1.75,0],[0,-.4]];
  for(let k=0;k<4;k++){const a=T[k],b=T[(k+1)%4],a2=I[k],b2=I[(k+1)%4];for(const q of[a,b,a2,a2,b,b2])Z.push(...pt(q[0],q[1]));}schMesh(Z,W,grp,4);}
 {const Z=[];schQuad(Z,SCH_XWSTOP-.45,SCH_XWSTOP,0,SCH_BELT,.05,1);for(let d=-2.7;d<2.8;d+=.9)schQuad(Z,SCH_XW,SCH_XW+4,d,d+.45,.052,4);schMesh(Z,W,grp,4);}
 // 3) ハンプ：路面隆起的白色三角形＋一點點高度（車身會「咚」一下；物理不改）
 const HM=schMat('hump',()=>new THREE.MeshLambertMaterial({color:0x6a6e74,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
 for(const hs of SCH_HUMP){const Z=[];for(let k=0;k<6;k++){const s0=hs-1.5+k*.5,s1=s0+.5,y0=.04+Math.sin(k/6*Math.PI)*.07,y1=.04+Math.sin((k+1)/6*Math.PI)*.07;const a=posAt(s0,-SCH_BELT),b=posAt(s0,SCH_BELT),c=posAt(s1,-SCH_BELT),e=posAt(s1,SCH_BELT);
   for(const[q,y]of[[a,y0],[c,y1],[b,y0],[b,y0],[c,y1],[e,y1]])Z.push(q.x,q.y+y,q.z);}schMesh(Z,HM,grp,3);
  const Zt=[];for(let d=-1.9;d<2.0;d+=1.0){for(const off of[-7,-3]){const a=posAt(hs+off-1.1,d),b=posAt(hs+off+1.1,d-.42),c=posAt(hs+off+1.1,d+.42);Zt.push(a.x,a.y+.06,a.z,b.x,b.y+.06,b.z,c.x,c.y+.06,c.z);}}schMesh(Zt,W,grp,4);
  schSign(grp,hs-38,4.3,'hump',schHumpCv,.86,1.1,2.25);}
 // 4) 標誌：ゾーン30（兩側）、通学路、横断歩道、歩行者専用 7-9（第二個轉角後）、車両通行止め 14-16（巷子口）
 schSign(grp,28,4.3,'zone',schZoneCv,.8,1.25,2.3);schSign(grp,30,-4.3,'zone',schZoneCv,.8,1.25,2.3,Math.PI);
 schSign(grp,74,4.3,'kids',schKidsCv,.86,1.1,2.25);schSign(grp,SCH_XW-60,4.3,'kids',schKidsCv,.86,1.1,2.25);
 for(const sd of[1,-1])schSign(grp,SCH_XW-.6,sd*4.3,'xwalk',()=>gameSignCanvas('xwalk',256),.8,.8,2.55,sd<0?Math.PI:0);
 O.walkSign=schSign(grp,SCH_C2-3,3.98,'walk',()=>schSignCv('j_walk',['土・日・休日を除く']),.8,1.2,2.25,.45);   // 左轉進去那條路的路口（轉角前、ブロック塀前面，面向來車略朝左）
 O.sideSign=schSign(grp,SCH_SIDE-1.5,-4.4,'nov',()=>schSignCv('novehicle',['14-16']),.8,1.05,2.3,-Math.PI/4);
 // 5) 右側的巷子（車両通行止め 14-16）：路口柏油、巷子路面、巷子裡的白線（開不進去：路邊照舊有牆，只是看得到）
 {const asph=schMat('asph',()=>new THREE.MeshLambertMaterial({color:0x5f646a}));const B=posAt(SCH_SIDE+4,0),h=B.h;const S=gAt(B,h,0,-(4.2+20));const m=gPlane(S.x,S.z,B.y+.045,h+Math.PI/2,40,6.4,asph);grp.add(m);
  const Z=[];for(let la=6;la<40;la+=4){const a=gAt(B,h,-3.2,-la),b=gAt(B,h,-3.0,-la),c=gAt(B,h,-3.2,-la-2),e=gAt(B,h,-3.0,-la-2);for(const q of[a,c,b,b,c,e])Z.push(q.x,B.y+.05,q.z);const a2=gAt(B,h,3.0,-la),b2=gAt(B,h,3.2,-la),c2=gAt(B,h,3.0,-la-2),e2=gAt(B,h,3.2,-la-2);for(const q of[a2,c2,b2,b2,c2,e2])Z.push(q.x,B.y+.05,q.z);}schMesh(Z,W,grp,4);
  // 巷子口的牆（路邊照舊是牆，車開不進去）＝看得到的低矮柵欄（紅白），碰撞就是原本的路邊牆
  const bar=new THREE.Mesh(new THREE.BoxGeometry(.1,.8,6.0),schMat('rw',()=>new THREE.MeshLambertMaterial({map:gameStripeTex()})));const bp=gAt(B,h,0,-4.15);bar.position.set(bp.x,B.y+.55,bp.z);bar.rotation.y=h;grp.add(bar);
  for(const x of[-3,3]){const po=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.0,8),MAT.pole);const pp=gAt(B,h,x,-4.15);po.position.set(pp.x,B.y+.5,pp.z);grp.add(po);}}
 // 6) 學校：門柱、校名牌、圍籬（右側，斑馬線過去）
 {const conc=schMat('conc',()=>new THREE.MeshLambertMaterial({color:0xc9c6bd})),fen=schMat('fence',()=>new THREE.MeshLambertMaterial({color:0x5d7f66}));
  for(const s of[SCH_XW+6.5,SCH_XW+13.5]){const p=posAt(s,-5.0),m=new THREE.Mesh(new THREE.BoxGeometry(.6,1.9,.6),conc);m.position.set(p.x,p.y+.95,p.z);m.rotation.y=p.h;grp.add(m);}
  {const p=posAt(SCH_XW+6.5,-4.68),pl=new THREE.Mesh(new THREE.PlaneGeometry(.5,1.5),schMat('school',()=>{const cv=schSchoolCv();return new THREE.MeshBasicMaterial({map:canvasTex(cv.width,cv.height,g=>g.drawImage(cv,0,0))});}));pl.position.set(p.x,p.y+1.1,p.z);pl.rotation.y=p.h+Math.PI/2;
   const g2=pl.geometry,uv=g2.attributes.uv;for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,v,1-u);}grp.add(pl);}
  for(const[a,b]of[[SCH_XW+14,SCH_XW+80],[SCH_XW-40,SCH_XW+6]]){const Z=[];for(let s=a;s<b;s+=1){const p=posAt(s,-5.2),q=posAt(s+1,-5.2);Z.push(p.x,p.y,p.z,q.x,q.y,q.z,p.x,p.y+1.6,p.z,p.x,p.y+1.6,p.z,q.x,q.y,q.z,q.x,q.y+1.6,q.z);}const m=schMesh(Z,fen,grp);m.material.side=THREE.DoubleSide;}}
 // 7) 狹さく（左側路肩上的花台＋紅白反光柱）：碰撞＝花台的面（lv.gameWall 包一層，見下面）
 {const box=schMat('plant',()=>new THREE.MeshLambertMaterial({color:0xb9b4aa})),bush=schMat('bush',()=>new THREE.MeshLambertMaterial({color:0x3f6f34}));
  const p0=posAt((SCH_NAR[0]+SCH_NAR[1])/2,2.55),L0=SCH_NAR[1]-SCH_NAR[0];const b=new THREE.Mesh(new THREE.BoxGeometry(1.3,.6,L0),box);b.position.set(p0.x,p0.y+.3,p0.z);b.rotation.y=p0.h;grp.add(b);
  const bu=new THREE.Mesh(new THREE.BoxGeometry(1.1,.45,L0-.3),bush);bu.position.set(p0.x,p0.y+.78,p0.z);bu.rotation.y=p0.h;grp.add(bu);
  for(const s of[SCH_NAR[0]-.2,SCH_NAR[1]+.2]){const p=posAt(s,1.95),po=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.9,8),schMat('rwpost',()=>new THREE.MeshLambertMaterial({map:gameStripeTex()})));po.position.set(p.x,p.y+.45,p.z);grp.add(po);}
  const Zw=[];for(let s=SCH_NAR[0]-14;s<SCH_NAR[0];s+=1){const k=(s-(SCH_NAR[0]-14))/14,d=SCH_BELT-k*.45;schQuad(Zw,s,s+1,d,d+.15,.058,1);}schMesh(Zw,W,grp,4);}
 // 8) カーブミラー（兩個轉角：轉角對面，面向來車；橘色柱子）
 for(const[cs,cl]of[[SCH_C1,SCH_C1L],[SCH_C2,SCH_C2L]]){const B=posAt(cs,0),h=B.h,R=cl/GQ90,Mp=gAt(B,h,R+5.0,-4.4);const g=new THREE.Group();g.position.set(Mp.x,B.y,Mp.z);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,2.75,8),schMat('mpole',()=>new THREE.MeshLambertMaterial({color:0xe8742a})));pole.position.y=1.37;g.add(pole);
  const head=new THREE.Group();head.position.y=2.75;g.add(head);const rim=new THREE.Mesh(new THREE.TorusGeometry(.4,.05,6,24),schMat('mrim',()=>new THREE.MeshLambertMaterial({color:0xe8742a})));head.add(rim);
  const back=new THREE.Mesh(new THREE.CircleGeometry(.4,24),schMat('mback',()=>new THREE.MeshLambertMaterial({color:0xd8641e})));back.rotation.y=Math.PI;back.position.z=-.02;head.add(back);
  const mi=O.mir.length,mk=SCH.mirCv||(SCH.mirCv=[]);if(!mk[mi]){const cv=document.createElement('canvas');cv.width=cv.height=128;const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;const mat=new THREE.MeshBasicMaterial({map:tx});mat.userData.shared=true;mk[mi]={cv,tx,mat};}
  const{cv,tx}=mk[mi],face=new THREE.Mesh(new THREE.CircleGeometry(.38,24),mk[mi].mat);face.position.z=.01;head.add(face);
  // 面向：來車方向（−前方）和左邊巷子（左）的中間，略往下
  const yaw=h+Math.PI-Math.PI/4.2;head.rotation.set(.1,0,0);g.rotation.y=yaw;grp.add(g);O.mir.push({g,head,face,cv,tx,cs,cl,R,B,h,last:null,draw:-9});}
 // 8b) 轉角內側的ブロック塀（高 1.8 m）：看不到的轉角（只能看カーブミラー）；在路邊牆（3.85）外面，車開不到
 {const bw=schMat('block',()=>new THREE.MeshLambertMaterial({map:schBlockTex()})),cap=schMat('blockcap',()=>new THREE.MeshLambertMaterial({color:0x8f8a80}));
  for(const[cs,cl]of[[SCH_C1,SCH_C1L],[SCH_C2,SCH_C2L]]){const Z=[],U=[],C=[];const d=4.35,H=1.8,t=.07;let u0=0;
   const seg=(sa,sb)=>{for(let x=sa;x<sb-1e-6;x+=1){const e=Math.min(sb,x+1),a0=posAt(x,d-t),a1=posAt(e,d-t),b0=posAt(x,d+t),b1=posAt(e,d+t),ul=Math.hypot(a1.x-a0.x,a1.z-a0.z);
     for(const[q0,q1,f]of[[a0,a1,1],[b1,b0,1]]){const v=[[q0,0],[q1,0],[q0,H],[q0,H],[q1,0],[q1,H]];const uu=f?[u0,u0+ul,u0,u0,u0+ul,u0+ul]:[];v.forEach(([q,y],k)=>{Z.push(q.x,q.y+y,q.z);U.push(uu[k]/1.6,y/1.8);});}
     for(const q of[a0,a1,b0,b0,a1,b1])C.push(q.x,q.y+H+.03,q.z);u0+=ul;}};
   seg(cs-30,cs+cl+26);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Z,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();
   const m=new THREE.Mesh(g,bw);m.material.side=THREE.DoubleSide;grp.add(m);schMesh(C,cap,grp);}}
 // 9) 自動販賣機、住家門口的盆栽（裝飾，在牆外，車開不到）
 {const vm=schMat('vend',()=>new THREE.MeshLambertMaterial({color:0xd9dde2})),vf=schMat('vendf',()=>new THREE.MeshLambertMaterial({color:0x3a78c8,emissive:0x0c1a30}));
  for(const s of[150,612,960]){const p=posAt(s,4.75),m=new THREE.Mesh(new THREE.BoxGeometry(1.0,1.85,.75),vm);m.position.set(p.x,p.y+.93,p.z);m.rotation.y=p.h;grp.add(m);const f=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.2),vf);const q=posAt(s,4.36);f.position.set(q.x,q.y+1.05,q.z);f.rotation.y=p.h-Math.PI/2;grp.add(f);}}
 // 10) 會動的道具：路邊停車 p1、宅配車 van、對向車 onc、球、掉的筆袋、腳踏車代理、旗子
 gameNoRand(()=>{O.cars.p1=newCar(0xb9bec4,true,'yaris');O.cars.van=newCar(0xf2f2ef,true,'hiace');O.cars.onc=newCar(0x2a4f8f,false,'sienta');O.cars.p3=newCar(0x7a2b2b,true,'kei');});
 for(const k in O.cars){const o=O.cars[k];o.rotation.order='YXZ';o.visible=false;world.add(o);}
 O.ball=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8),schMat('ball',()=>new THREE.MeshLambertMaterial({color:0xe23a2a})));O.ball.visible=false;world.add(O.ball);
 {const st=new THREE.Mesh(new THREE.TorusGeometry(.112,.018,4,16),schMat('ballw',()=>new THREE.MeshLambertMaterial({color:0xf4f4f0})));st.rotation.x=Math.PI/2;O.ball.add(st);}
 O.item=new THREE.Mesh(new THREE.BoxGeometry(.22,.06,.09),schMat('item',()=>new THREE.MeshLambertMaterial({color:0x2f6fd6})));O.item.visible=false;world.add(O.item);
 O.bike=new THREE.Object3D();O.bike.visible=false;world.add(O.bike);
 O.flag=new THREE.Group();const fp=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1.05,6),MAT.pole);fp.position.y=.52;O.flag.add(fp);
 const fc=new THREE.Mesh(new THREE.PlaneGeometry(.5,.36),new THREE.MeshBasicMaterial({map:schFlagTex(),side:THREE.DoubleSide}));fc.position.set(.26,.86,0);O.flag.add(fc);O.flagCloth=fc;
 SCH.lastT=0;}
// 轉角用 'lturn' 規則點只是為了路口的柏油、橫向的路與房子讓開（gameRulesBuild／gameClearRoads）；規則事件（左後方腳踏車、靠左判定）在這關不跑
{const _g=gameRulesTick;gameRulesTick=function(dt){if(L&&schIs(L))return;return _g.apply(this,arguments);};}
// 狹さく：左側花台的面＝碰撞（d > 1.9 是牆）
function schWallWrap(lv){if(lv.gameWall&&lv.gameWall._sch)return;const base=lv.gameWall;lv.gameWall=function(s,d){if(s>SCH_NAR[0]-.4&&s<SCH_NAR[1]+.4&&d>1.9){const f=s-(SCH_NAR[0]-.4),b=SCH_NAR[1]+.4-s;WA.kind='rail';
  if(d>2.02&&Math.min(f,b)<.5){WA.ax=1;WA.sgn=f<b?1:-1;WA.p=Math.min(f,b);return true;}   // 正面撞上：沿路面方向擋住（不會被橫向彈開）
  WA.ax=0;WA.sgn=1;WA.p=d-1.9;return true;}return base?base(s,d):null;};lv.gameWall._sch=true;}
function schPxClear(){for(const o of SCH.px.values()){if(o.parent)o.parent.remove(o);try{V23C.prox.delete(o);}catch(e){}}SCH.px.clear();SCH.dn.clear();}
{const _bw=buildWorld;buildWorld=function(lv){schPxClear();const r=_bw.apply(this,arguments);if(schIs(lv)&&world)try{gameNoRand(()=>schBuild(lv));schWallWrap(lv);}catch(e){schLog(e,'build');}else SCH.obj=null;return r;};}
/* ---------- 每一趟的狀態（純資料） ---------- */
const SCH_HZ=[['h1',SE('小學生成群（綠色路肩）','Group of schoolkids (green strip)')],['h2',SE('球滾出來 → 小孩衝出','Ball rolls out → child darts out')],['h3',SE('轉角的腳踏車（カーブミラー）','Bike at the blind corner (curve mirror)')],
 ['h4',SE('小朋友回頭撿東西','Child turns back to pick something up')],['h5',SE('ハンプ（減速丘）','Speed hump (ハンプ)')],['h6',SE('窄路會車','Meeting a car on the narrow lane')],
 ['h7',SE('導護志工舉旗＋斑馬線','Crossing guard flag + crosswalk')],['h8',SE('高齡者慢慢過馬路','Elderly person crossing slowly')],['h9',SE('第二個ハンプ','Second speed hump')]];
const SCH_HZN={};for(const[k,n]of SCH_HZ)SCH_HZN[k]=n;
const SCH_T71=SE('小朋友旁邊沒有慢行（離 {0} m、時速 {1}）','Did not slow down next to a child ({0} m away at {1} km/h)');
const SCH_KIDS=[['h1',4],['h2',1],['a1',3],['h4',2],['h7',6],['a2',3],['a3',4]];
function schNewSt(lv){const seed=(SCH.seedNext!=null?SCH.seedNext:((Math.random()*1e9)|0));SCH.seedNext=null;const L0=schLayout(seed);
 const S={seed,L:L0,t:0,P:{},C:{},B:{s:0,d:0,v:0,vd:0},I:{s:0,d:0,v:0},K:{s:0,d:0,v:0,sp:0,go:0},F:0,G:{s:SCH_XW+1,d:-3.5},hz:{},home:0,homeN:23,grp:{},combo:0,comboMax:0,viol:[],hit:null,
  overT:0,over40T:0,maxK:0,sumK:0,tK:0,abe:{},minGap:99,q:{},cd:.9,bump:0,react:[]};
 for(const[k]of SCH_HZ)S.hz[k]={ph:0,om:null,ev:null,re:null,emg:0,near:0,kEv:null,res:null,rs:null};
 const P=(id,ty,s,d,a)=>{S.P[id]={ty,s,d,ds:1,dd:0,a:a||'stand',v:1,dn:0,g:null};};
 // h1：4 個小學生走在左側綠色路肩（同方向）
 [0,1.2,2.5,3.4].forEach((o,i)=>P('h1k'+i,'kid',L0.h1+o,i%2?2.78:2.6,'walk'));
 // h2：路邊停車（左）＋後面躲著的小孩
 S.C.p1={s:L0.h2,d:2.28,v:1};P('h2k','kid',L0.h2+2.85,2.42,'stand');S.P.h2k.ds=0;S.P.h2k.dd=-1;   // 躲在停著的車「車頭前面」：車身擋住（小孩比車矮）
 // 宅配車（左側臨停）、a1：3 個小學生在右側路肩往這邊走
 S.C.van={s:L0.van,d:2.35,v:1};[0,1.4,2.6].forEach((o,i)=>{P('a1k'+i,'kid',L0.a1+o,i%2?-2.78:-2.6,'walk');S.P['a1k'+i].ds=-1;});
 // h3：轉角的腳踏車（從要轉進去的巷子騎過來）
 S.K={s:SCH_C1+SCH_C1L+48,d:-.45,v:1,sp:0,go:0,hd:-1};
 // h4：2 個小學生在右側路肩往這邊走（其中一個掉東西）
 [0,1.5].forEach((o,i)=>{P('h4k'+i,'kid',L0.h4+o,i?-2.8:-2.62,'walk');S.P['h4k'+i].ds=-1;});
 // h6：對向車（還沒出現）
 S.C.onc={s:1e4,d:-1.15,v:0,sp:0,ph:0};
 // h7：導護志工＋6 個小學生在學校那側（右）等
 P('h7g','guard',SCH_XW-.4,-3.5,'stand');S.P.h7g.ds=0;S.P.h7g.dd=1;
 for(let i=0;i<6;i++){P('h7k'+i,'kid',SCH_XW+3.0-(i%3)*1.0,-3.9-Math.floor(i/3)*.7,'stand');S.P['h7k'+i].ds=0;S.P['h7k'+i].dd=1;}
 // a2：3 個小學生（左側路肩同方向）、h8：高齡者在右邊路邊、a3：4 個小學生（右側往這邊）、路邊停車 p3（左，第二段）
 [0,1.3,2.4].forEach((o,i)=>P('a2k'+i,'kid',L0.a2+o,i%2?2.78:2.62,'walk'));
 P('h8e','elder',L0.h8,-3.45,'stand');S.P.h8e.ds=0;S.P.h8e.dd=1;
 [0,1.2,2.6,3.5].forEach((o,i)=>{P('a3k'+i,'kid',L0.a3+o,i%2?-2.8:-2.62,'walk');S.P['a3k'+i].ds=-1;});
 S.C.p3={s:L0.a3-34,d:2.3,v:1};
 // 終點路口：先到家的 3 個小朋友（人行道上、車開不到），全部到家時揮手
 [0,1.1,2.1].forEach((o,i)=>{P('zz'+i,'kid',SCH_FIN+3+o,4.35+(i%2)*.35,'stand');S.P['zz'+i].ds=-1;S.P['zz'+i].dd=-.35;});
 for(const g of['a1','h4','a2','a3'])for(let i=0;i<4;i++){const p=S.P[g+'k'+i];if(p)p.a='stand';}
 return S;}
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);try{const lv=LEVELS[levelIdx];if(schIs(lv)&&lv._st&&!tut){lv._st.sch=schNewSt(lv);schUiReset();schFrzEnd(true);}else{schUiHide();schFrzEnd(true);}}catch(e){schLog(e,'start');}return r;};}

/* ---------- 每幀（模擬時間）：危險的預兆／發生／判定、計分 ---------- */
function schFrontS(){return sim.s+carCorners()[0];}
function schKmh(){return sim.speed*KMH;}
function schGap(c,p){const hw=carCorners()[2];return Math.abs(p.d-c.d)-hw-.2;}    // 車身側面到人的距離（同一個 s 附近）
// 撞人（小朋友、高齡者、導護志工、腳踏車）：照遊戲原本「撞到行人」的處理（hitKind 'deer'＋n5SoftAt 固定圓柱擋住＋車子馬上停），畫面上不會開過倒地的人
const SCH_SOFT=/小朋友|高齡者|導護志工|腳踏車/;{const _t=RegExp.prototype.test;N5_SOFT.test=function(w){return _t.call(N5_SOFT,w)||_t.call(SCH_SOFT,String(w||''));};}
function schCrash(why,x,z,lines,soft,vn){const c=sim,st=L._st;if(!st||st.pend)return false;
 if(soft){c.hitVn=Math.max(c.hitVn||0,c.speed*.5,1.0);c.hitKind='deer';c.hitX=x;c.hitZ=z;c.hitY=c.y+.8;}
 else{c.hitVn=Math.max(c.hitVn||0,vn||0,CRX.MINOR_KMH/KMH+.05);c.hitKind='car';c.hitX=(c.x+x)/2;c.hitZ=(c.z+z)/2;c.hitY=c.y+.6;}
 gameRecEv('fail',why);const sT=N5.softT;pendFail(why,lines);if(soft&&st.pend&&N5.softT===sT)n5SoftAt(x,z);return !!st.pend;}
// 撞到人之後：旁邊的人站住（也是固定的，車滑過去一樣被擋）、倒地的人整個身體長度都擋住
function schBlock(S,c){const A=playerOBB(),add=(x,z,r)=>{if(!obbHit(A,mkOBB(x,z,0,r,r)))N5.soft.push({x,z,r});};
 for(const id in S.P){const p=S.P[id];if(!p.v||Math.abs(p.s-c.s)>12)continue;const q=posAt(clamp(p.s,0,totalLen-1),p.d);
  if(p.dn){const h=schFace(p.s,p.ds,p.dd),ax=Math.cos(h),az=-Math.sin(h),sd=((sim.x-q.x)*ax+(sim.z-q.z)*az)>0?-1:1,H=p.ty==='kid'?1.15:1.7;for(const k of[.35,.65,.95])add(q.x+ax*sd*H*k,q.z+az*sd*H*k,.22);}
  else{if(p.a==='walk'||p.a==='run')p.a='stand';add(q.x,q.z,.3);}}
 if(S.hit.id==='bike'){const K=S.K,q=posAt(clamp(K.s,0,totalLen-1),K.d);for(const k of[-.6,.6])add(q.x+Math.sin(q.h)*k,q.z+Math.cos(q.h)*k,.28);}}
// 相對速度：法向 vn（m/s）、總和 vt；vs＝對方沿路面 s 方向的速度
function schRel(q,hh,hl,hw,vs){const h=obbHit(playerOBB(),mkOBB(q.x,q.z,hh,hl,hw));if(!h)return null;const[vx,vz]=playerVW(),rx=vx-Math.sin(q.h)*vs,rz=vz-Math.cos(q.h)*vs;return{vn:Math.max(0,-(rx*h.nx+rz*h.nz)),vt:Math.hypot(rx,rz)};}
// 玩家停著（時速 1 以下）：走過來的人、腳踏車、對向車自己停住（留 35 公分），不會撞上來
function schHoldSnap(S,c){const o={P:{},K:[S.K.s,S.K.d],O:[S.C.onc.s,S.C.onc.d]};for(const id in S.P){const p=S.P[id];if(p.v&&!p.dn&&Math.abs(p.s-c.s)<9)o.P[id]=[p.s,p.d];}return o;}
function schHold(S,c,o){const A=playerOBB();A.hl+=.35;A.hw+=.35;const dep=(s,d,hh,hl,hw)=>{const q=posAt(clamp(s,0,totalLen-1),d),h=obbHit(A,mkOBB(q.x,q.z,q.h+(hh||0),hl,hw));return h?h.depth:0;};
 for(const id in o.P){const p=S.P[id],b=o.P[id];if(p.s===b[0]&&p.d===b[1])continue;const r=p.ty==='kid'?.19:.24,n=dep(p.s,p.d,0,r,r);if(n>0&&n>dep(b[0],b[1],0,r,r)){p.s=b[0];p.d=b[1];p.a='stand';}}
 const K=S.K;if(K.v&&Math.abs(K.s-c.s)<8){const n=dep(K.s,K.d,0,.85,.3);if(n>0&&n>dep(o.K[0],o.K[1],0,.85,.3)){K.s=o.K[0];K.d=o.K[1];K.sp=0;}}
 const O=S.C.onc;if(O.v&&Math.abs(O.s-c.s)<10){A.hw-=.23;const D=schDims('onc'),n=dep(O.s,O.d,0,D.len/2,D.wid/2);if(n>0&&n>dep(o.O[0],o.O[1],0,D.len/2,D.wid/2)){O.s=o.O[0];O.d=o.O[1];O.sp=0;}}}
function schDims(k){const o=SCH.obj&&SCH.obj.cars[k];return o&&o.userData.dims||{len:4.4,wid:1.7};}
function schViol(S,k,txt,say){if(guide.demo||guide.quiet)return;if(S.viol.some(v=>v.k===k))return;S.viol.push({k,txt,t:S.t,s:sim.s});coach(say,'danger',4.2,5);gameRecEv('rule',SE('違規：','Violation: ')+txt);schMs('rule',3,txt);}
function schMs(kind,sev,txt){try{if(typeof G23MS!=='undefined'&&!guide.demo&&!guide.quiet)G23MS.push({t:stats.t,s:sim.s,kind,sev,txt,key:typeof ui23Key==='function'?ui23Key():undefined});}catch(e){}}
function schHzOmen(S,k){const h=S.hz[k];if(h.om!=null)return;h.om=S.t;h.ph=1;}
function schHzEv(S,k,kmh){const h=S.hz[k];if(h.ev!=null)return;if(h.om==null)schHzOmen(S,k);h.ev=S.t;h.kEv=kmh;h.ph=2;}
function schHzDone(S,k){const h=S.hz[k];if(h.res)return;if(h.om==null)h.om=S.t;if(h.kEv==null)h.kEv=schKmh();
 h.res=(h.re!=null&&h.kEv<=20.5&&!h.emg&&!h.near)?'A':(!h.emg&&!h.near)?'B':'C';h.rs=S.t;h.ph=3;
 if(h.res==='A'){S.combo++;S.comboMax=Math.max(S.comboMax,S.combo);schPop(S.combo>1?SE('預判 ×{0}','Anticipated ×{0}').replace('{0}',S.combo):SE('預判 ✓','Anticipated ✓'),'a');if(!guide.quiet)gameSfx(S.combo>1?'star':'ok');}
 else{S.combo=0;schPop(h.res==='B'?SE('及時','Just in time'):SE('太晚','Too late'),h.res==='B'?'b':'c');if(h.res==='C'){schMs('brake',2,SCH_HZN[k]);}}}
function schHzWatch(S,c,kmh){for(const[k]of SCH_HZ){const h=S.hz[k];if(h.om==null||h.res)continue;
  if(h.re==null&&S.t-h.om<=1.5&&(c.thr<.05||c.brk>.03||kmh<=12)){h.re=S.t;S.react.push(k);}
  if(c.brk>.75&&kmh>12)h.emg=1;}}
// 人：走路（沿 s）、橫移（d）；朝向＝移動方向
function schWalk(p,vs,vd,dt,a){p.s+=vs*dt;p.d+=vd*dt;if(Math.abs(vs)+Math.abs(vd)>.05){p.ds=vs;p.dd=vd;}p.a=a||(Math.hypot(vs,vd)>1.8?'run':Math.hypot(vs,vd)>.05?'walk':'stand');}
function schLook(p,ds,dd){p.ds=ds;p.dd=dd;}
function schTick(lv,st,c,dt){const S=st.sch;if(!S)return null;if(S.hit){if(st.pend||st.wreck>0)return null;S.hit=null;}   // 沒有真的判失敗（被輕撞規則吃掉）→ 照常繼續
 S.t+=dt;const kmh=c.speed*KMH,hold=kmh<1?schHoldSnap(S,c):null,fb=c.s+carCorners()[0],P=S.P;
 // 速度：超過 30、40 的時間；平均、最高
 if(kmh>30.5)S.overT+=dt;if(kmh>40.5)S.over40T+=dt;S.maxK=Math.max(S.maxK,kmh);if(kmh>1){S.sumK+=kmh*dt;S.tK+=dt;}
 schHzWatch(S,c,kmh);
 try{schH1(S,c,dt,fb,kmh);schH2(S,c,dt,fb,kmh);schA1(S,c,dt,fb);schH3(S,c,dt,fb,kmh);schH4(S,c,dt,fb,kmh);schHump(S,c,dt,fb,kmh,'h5',SCH_HUMP[0]);schH6(S,c,dt,fb,kmh);schH7(S,c,dt,fb,kmh);
  schAmb(S,c,dt,fb,'a2',1);schH8(S,c,dt,fb,kmh);schHump(S,c,dt,fb,kmh,'h9',SCH_HUMP[1]);schAmb(S,c,dt,fb,'a3',-1);schQuizCheck(S,c,fb);if(hold)schHold(S,c,hold);}catch(e){schLog(e,'tick');}
 schPedHits(S,c,kmh);schCarHits(S,c,kmh);schAbeam(S,c,kmh);schGroups(S,c,fb);schKick(S,c,dt);
 if(S.bump>0)S.bump=Math.max(0,S.bump-dt);
 // 終點前的話：小朋友揮手
 if(!S.finSaid&&fb>SCH_FIN-25){S.finSaid=1;if(S.home>=S.homeN)for(let i=0;i<3;i++){const p=S.P['zz'+i];p.ge='w';p.gT=stats.t+.1+i*.25;p.gD=6;}if(!guide.demo&&!S.hit)coach(S.home>=S.homeN?SE('小朋友全部安全到家了：他們在跟你揮手！','Every child got home safely — they\'re waving at you!'):SE('快到了：慢慢開到前面的路口','Almost there: ease up to the junction ahead'),'info',3,4);}
 return null;}
// h1：小學生成群；最後面第 3 個突然回頭跑進路面
function schH1(S,c,dt,fb,kmh){const h=S.hz.h1,K=['h1k0','h1k1','h1k2','h1k3'].map(k=>S.P[k]);let rear=1e9;for(const p of K)rear=Math.min(rear,p.s);
 for(let i=0;i<4;i++){const p=K[i];if(p.dn)continue;if(i===2&&h.ev!=null&&!p.back){const t=S.t-h.ev;if(t<.9)schWalk(p,-1.6,-1.4,dt,'run');else if(t<2.3){schWalk(p,0,0,dt,'stand');schLook(p,1,-.3);}else if(p.d<2.6)schWalk(p,.6,1.2,dt,'walk');else{p.back=1;p.d=2.62;}}
  else if(i!==2||h.ev==null||p.back)schWalk(p,1.0,0,dt,'walk');}
 const D=rear-fb;if(h.om==null&&D<40&&D>-2)schHzOmen(S,'h1');if(h.om!=null&&h.ev==null&&(D<14||S.t-h.om>4.5))schHzEv(S,'h1',kmh);
 if(h.ev!=null&&!h.res){const p=K[2];if(Math.abs(p.s-fb)<2.5&&p.d<2.3&&kmh>8)h.near=1;if(fb>Math.max(...K.map(q=>q.s))+2||S.t-h.ev>12)schHzDone(S,'h1');}
 if(h.om!=null&&!h.said){h.said=1;if(!guide.demo)coach(SE('前方小學生成群走在綠色路肩：有人可能突然回頭、跑起來。先放慢','Kids walking in a group on the green strip ahead: one may suddenly turn back or run. Slow down now'),'warn',3.2,4);}}
// h2：路邊停車；球先滾出來（預兆）→ 小孩衝出（觸發距離 16 m）
function schH2(S,c,dt,fb,kmh){const h=S.hz.h2,C=S.C.p1,p=S.P.h2k,B=S.B,X=C.s+2.85;   // X＝小孩衝出來的那條線（停著的車車頭前）
 if(h.om==null&&X-fb<34&&X-fb>0){schHzOmen(S,'h2');B.v=1;B.s=X+.3;B.d=2.3;B.vd=-3.0;B.vs=.15;if(!guide.demo)coach(SE('球從停著的車前面滾出來了！後面一定有小孩','A ball just rolled out from in front of the parked car! A child will be right behind it'),'danger',2.8,5);}
 if(B.v){B.d+=B.vd*dt;B.s+=B.vs*dt;B.vd*=Math.pow(.55,dt);if(B.d<-3.35){B.d=-3.35;B.vd=0;}B.rot=(B.rot||0)+Math.abs(B.vd)*dt/.11;}
 if(!p.dn){if(h.ev==null){if(h.om!=null&&(X-fb<16||S.t-h.om>3.2))schHzEv(S,'h2',kmh),p.run=1,p.rt=0;}
  if(p.run===1){p.rt+=dt;if(p.s<X-.1)schWalk(p,2.4,-.9,dt,'run');else if(p.d>.4)schWalk(p,.1,-2.7,dt,'run');else{p.run=2;p.rt=0;if(!guide.demo)coach(SE('小孩衝出來了！','A child darted out!'),'danger',1.6,6);}}
  else if(p.run===2){p.rt+=dt;schWalk(p,0,0,dt,'stand');schLook(p,-1,.2);if(p.rt>1.3)p.run=3;}
  else if(p.run===3){if(p.d<3.4)schWalk(p,0,1.6,dt,'walk');else{p.run=4;schLook(p,0,-1);p.a='stand';}}}
 if(h.ev!=null&&!h.res){if(p.d<2.4&&Math.abs(p.s-fb)<3&&kmh>6&&Math.abs(p.d-c.d)<2.0)h.near=1;if(fb>X+2||S.t-h.ev>14)schHzDone(S,'h2');}}
// 每組小朋友等車子快到了才開始走（在那之前站著聊天）：開快開慢，遇到的位置都差不多，不會跟別的危險疊在一起
const SCH_GO={a1:188,h4:SCH_C1+SCH_C1L,a2:SCH_C2+4,a3:938};
// 一般的小學生組（ambient）：沿路肩走，經過時看距離
function schAmb(S,c,dt,fb,g,dir){if(fb<SCH_GO[g])return;for(let i=0;i<5;i++){const p=S.P[g+'k'+i];if(!p||p.dn)continue;schWalk(p,1.0*dir,0,dt,'walk');}}
function schA1(S,c,dt,fb){schAmb(S,c,dt,fb,'a1',-1);}
// h3：轉角的腳踏車：只有カーブミラー看得到（預兆）→ 轉角相遇（速度跟車子的到達時間同步，在轉角碰頭）
function schH3(S,c,dt,fb,kmh){const h=S.hz.h3,K=S.K,cs=SCH_C1;
 if(h.om==null&&fb>cs-44&&fb<cs){schHzOmen(S,'h3');K.go=1;if(!guide.demo)coach(SE('看カーブミラー：轉角另一邊有腳踏車騎過來','Check the curve mirror: a bike is coming around the corner'),'warn',3,4);}
 if(K.go===1){const eta=Math.max(.5,(cs+2-fb)/Math.max(c.speed,1.2)),D=K.s-(cs+2);let v=clamp(D/eta,1.0,4.6);if(D<3)v=3.8;K.sp=v;K.s-=v*dt;
  K.d=K.s>cs+SCH_C1L?-.45:K.s>cs?lerp(-1.4,-.45,(K.s-cs)/SCH_C1L):-1.4;
  if(h.ev==null&&K.s<cs+SCH_C1L+4)schHzEv(S,'h3',kmh);if(K.s<fb-40||K.s<cs-90){K.go=2;K.v=0;}}
 if(h.ev!=null&&!h.res){const g=Math.abs(K.d-c.d)-carCorners()[2]-.3;if(Math.abs(K.s-c.s)<3.5&&g<.5&&kmh>6)h.near=1;if(K.s<c.s-4||K.go===2)schHzDone(S,'h3');}}
// h4：右側往這邊走的小學生掉東西（預兆）→ 走進路面撿（觸發 16 m）
function schH4(S,c,dt,fb,kmh){const h=S.hz.h4,p=S.P.h4k0,q=S.P.h4k1,I=S.I;if(fb<SCH_GO.h4)return;   // 轉過轉角才開始（轉角前被ブロック塀擋住，看不到就不算預兆）
 if(!q.dn)schWalk(q,p.stop?0:-1.0,0,dt,p.stop?'stand':'walk');if(p.stop&&!q.dn)schLook(q,0,1);
 if(h.om==null&&p.s-fb<40&&p.s-fb>0){schHzOmen(S,'h4');p.stop=1;I.v=1;I.s=p.s-.4;I.d=p.d+.3;I.vd=1.6;}
 if(I.v&&I.vd>0){I.d+=I.vd*dt;I.vd=Math.max(0,I.vd-2.2*dt);if(I.d>-1.15){I.d=-1.15;I.vd=0;}}
 if(!p.dn){if(!p.stop)schWalk(p,-1.0,0,dt,'walk');else if(h.ev==null){schWalk(p,0,0,dt,'stand');schLook(p,.2,1);if(p.s-fb<16||S.t-h.om>3.8)schHzEv(S,'h4',kmh),p.pk=0;}
  else{p.pk+=dt;if(p.pk<1.0&&p.d<-1.35)schWalk(p,0,1.6,dt,'walk');else if(p.pk<2.0){schWalk(p,0,0,dt,'stand');if(p.pk>1.4)I.v=0;}else if(p.d>-2.62)schWalk(p,0,-1.4,dt,'walk');else{p.stop=0;p.d=-2.62;}}}
 if(h.ev!=null&&!h.res){if(Math.abs(p.s-fb)<2.5&&schGap(c,p)<.6&&kmh>6)h.near=1;if(fb>p.s+3||S.t-h.ev>14)schHzDone(S,'h4');}}
// ハンプ：看到路面三角形＝預兆，過丘時速 20 以下
function schHump(S,c,dt,fb,kmh,k,hs){const h=S.hz[k];if(h.om==null&&hs-fb<30&&hs-fb>0)schHzOmen(S,k);
 if(h.ev==null&&fb>=hs-1.4){schHzEv(S,k,kmh);if(kmh>20.5){S.bump=.5;S.bumpK=kmh;if(!guide.quiet)try{susp.pv-=Math.min(1.2,(kmh-15)*.05);gameHaptic('impact');}catch(e){}if(!guide.demo)coach(SE('咚！ハンプ：超過 30 會很顛；這一關的目標是 20 以下','Thump! Speed humps get rough above 30; the goal here is 20 or less'),'warn',2.4,4);}}
 if(h.ev!=null&&!h.res&&fb>hs+2)schHzDone(S,k);}
// h6：對向車（窄路會車）：對向車靠它的左邊、在我們旁邊放慢；我們沒靠左就停下來等
function schH6(S,c,dt,fb,kmh){const h=S.hz.h6,O=S.C.onc;
 if(O.ph===0&&fb>S.L.h6-50){O.ph=1;O.v=1;O.s=fb+88;O.sp=22/KMH;O.d=-1.15;}
 if(O.ph===1){const gap=O.s-fb,oh=schDims('onc').wid/2,edge=c.d-carCorners()[2],lateral=(O.d+.85)-edge,tight=c.d<.85&&gap<30&&gap>-4;let want=22/KMH,dT=gap<40?-1.3:-1.15;if(gap<35)want=11/KMH;if(tight&&gap<14&&gap>0)want=0;
  // 兩邊互等：玩家停超過 1.5 秒、旁邊擠得過去（留 20 公分）→ 對向車再靠邊一點、慢慢過；擠不過去就請玩家靠左
  O.wt=kmh<1&&gap<24&&gap>-6?(O.wt||0)+dt:0;if(O.wt>1.5&&!O.slow){if(edge-(-2.15+oh)>.25)O.slow=1;else if(!O.said&&!guide.demo){O.said=1;coach(SE('再靠左一點：對向車過不去，它在等你','Keep further left: the oncoming car cannot get past and is waiting'),'warn',3,4);}}
  if(O.slow){if(gap<-7)O.slow=0;else{dT=clamp(edge-oh-.4,-2.15,-1.3);want=edge-(O.d+oh)>.2||gap>4?7/KMH:0;}}
  O.sp+=clamp(want-O.sp,-3*dt,1.5*dt);O.s-=O.sp*dt;if(O.sp>.2)O.d+=clamp(dT-O.d,-.4*dt,.4*dt);if(gap<70&&h.om==null)schHzOmen(S,'h6');if(h.ev==null&&gap<12)schHzEv(S,'h6',kmh);
  if(h.ev!=null&&!h.res){if(Math.abs(O.s-c.s)<4.5&&kmh>4&&-lateral<.2)h.near=1;if(O.s<c.s-6)schHzDone(S,'h6');}
  if(O.s<fb-70){O.ph=2;O.v=0;}
  if(h.om!=null&&!h.said){h.said=1;if(!guide.demo)coach(SE('對向來車：窄路會車，時速 20 以下、靠左，必要時停下來讓','Oncoming car: on a narrow lane slow to 20 or less and keep left; stop and let it pass if needed'),'warn',3.2,4);}}}
// h7：學校門口：導護志工走到路中間舉旗（預兆）→ 6 個小學生過斑馬線；旗子放下才能走
function schH7(S,c,dt,fb,kmh){const h=S.hz.h7,g=S.P.h7g,X=SCH_XW+2;
 if(h.om==null&&X-fb<46&&X-fb>0){schHzOmen(S,'h7');g.go=1;if(!guide.demo)coach(SE('學校門口：導護志工舉起黃旗了，準備停在停止線前','School gate: the crossing guard is raising the yellow flag. Get ready to stop at the stop line'),'warn',3.2,5);}
 if(g.go===1){if(g.d<-.7)schWalk(g,0,1.8,dt,'walk');else{g.go=2;g.t2=0;schLook(g,-1,0);g.a='stand';}S.F=Math.min(1,S.F+dt*.8);}
 else if(g.go===2){g.t2+=dt;S.F=1;schLook(g,-1,0);
  if(g.t2>.8&&h.ev==null)schHzEv(S,'h7',kmh);
  if(h.ev!=null){let left=0;for(let i=0;i<6;i++){const p=S.P['h7k'+i];if(p.dn)continue;const t=S.t-h.ev-i*.55;if(t<0){left++;continue;}if(p.d<(i<3?4.75:3.95)){schWalk(p,0,1.15,dt,'walk');left++;}else{p.a='stand';if(!p.home){p.home=1;if(i===5&&!S.xwViol){p.ge='w';p.gT=stats.t+.15;schPop(SE('小朋友：謝謝！','Kids: thank you!'),'h');}else schLook(p,1,0);}}}
   if(!left){g.go=3;}}}
 else if(g.go===3){S.F=Math.max(0,S.F-dt*.9);   // 收旗、讓出車道（離車道 1.5 m）→ 面向車子鞠躬（站在這裡直拿也看得到）→ 走回路邊
  if(g.d>-1.7)schWalk(g,0,-1.8,dt,'walk');else{g.a='stand';if(S.xwViol||(g.ge&&stats.t>g.gT+1.35))g.go=3.5;else if(!g.ge&&S.F<.3){g.ge='b';g.gT=stats.t+.2;}}}
 else if(g.go===3.5){S.F=Math.max(0,S.F-dt*.9);if(g.d>-3.5)schWalk(g,0,-1.4,dt,'walk');else{g.go=4;g.a='stand';schLook(g,0,1);}}
 schThanks(S);
 const busy=S.F>.4||[0,1,2,3,4,5].some(i=>{const p=S.P['h7k'+i];return p.d>-3.2&&p.d<3.2;});
 if(busy&&fb>SCH_XWSTOP+.9&&c.s<SCH_XW+4&&!S.xwViol){S.xwViol=1;h.near=1;schViol(S,'xw38',SE('斑馬線有人在過（導護志工舉旗）卻沒有停','Did not stop while children were on the crosswalk (guard\'s flag up)'),SE('斑馬線上有人一定要停：停在停止線前，等全部走完（道交法 38 條）','People on the crosswalk: you must stop at the stop line until everyone has crossed (Road Traffic Act Art. 38)'));}
 if(h.ev!=null&&!h.res&&(g.go>=3||fb>X+3)){if(g.go>=3&&!S.xwOkSaid&&fb<SCH_XWSTOP+.6&&!guide.demo){S.xwOkSaid=1;coach(SE('停在停止線前 ✓ 旗子放下了：起步前再看一次左右','Stopped at the line ✓ The flag is down: look both ways once more before moving off'),'info',3,4);}schHzDone(S,'h7');}}
// 道謝（真的動作，約 1 秒）：最後一個小朋友過完回頭揮手；導護志工收旗、回到路邊後鞠躬。沒有停下來讓（38 條）就沒有
function schThanks(S){const k=S.P.h7k5,g=S.P.h7g,t=stats.t;
 if(k.ge&&!k.dn){const a=t-k.gT+.15,q=clamp(a/.3,0,1);if(a<2)schLook(k,-q,1-1.35*q);else schLook(k,-1,-.35);}
 if(g.ge&&g.go===3&&!g.dn){const q=clamp((t-g.gT+.2)/.25,0,1);schLook(g,-q,-1+1.35*q);}}
// 動作量 −1～1（正＝揮手、負＝鞠躬）：只看開始時間，重播也算得出來
function schGest(p,t){if(!p.ge||p.dn)return 0;const D=p.gD||(p.ge==='w'?1.5:1.25),a=t-p.gT;if(!(a>0&&a<D))return 0;const q=Math.min(1,a/.24,(D-a)/.28);return(p.ge==='w'?1:-1)*q*q*(3-2*q);}
// h8：高齡者在右邊路邊看路（預兆）→ 慢慢走過馬路
function schH8(S,c,dt,fb,kmh){const h=S.hz.h8,p=S.P.h8e;if(p.dn)return;
 if(h.om==null&&p.s-fb<45&&p.s-fb>0){schHzOmen(S,'h8');schLook(p,-.3,1);p.a='stare';}
 if(h.om!=null&&h.ev==null&&(p.s-fb<30||S.t-h.om>3))schHzEv(S,'h8',kmh);
 if(h.ev!=null){if(p.d<3.9)schWalk(p,0,.75,dt,'walk');else{p.a='stand';schLook(p,0,1);}}
 if(h.ev!=null&&!h.res){if(p.d>-2.4&&p.d<2.4&&Math.abs(p.s-fb)<2.5&&kmh>5)h.near=1;if((p.d>2.6&&fb>p.s-1)||fb>p.s+3)schHzDone(S,'h8');}
 if(h.om!=null&&!h.said){h.said=1;if(!guide.demo)coach(SE('右邊的高齡者在看路：可能要過馬路，而且走得慢。準備停下來等他走完','The elderly person on the right is watching the road: they may cross, slowly. Be ready to stop and wait until they finish'),'warn',3.4,4);}}
// 球、筆袋：看得到的小東西，車子碰到會被推開（不算事故）
function schKick(S,c,dt){const cc=carCorners(),hw=cc[2];for(const o of[S.B,S.I]){if(!o||!o.v)continue;const rel=o.s-c.s;
  if(rel<cc[0]+.15&&rel>-cc[1]-.15&&Math.abs(o.d-c.d)<hw+.12&&c.speed>.3){o.ks=Math.max(o.ks||0,c.speed*1.15+.4);o.kd=(o.d>=c.d?1:-1)*1.2;o.s=Math.max(o.s,c.s+cc[0]+.16);}
  if(o.ks>0){o.s+=o.ks*dt;o.d=clamp(o.d+(o.kd||0)*dt,-3.4,3.4);o.ks*=Math.pow(.35,dt);o.kd=(o.kd||0)*Math.pow(.3,dt);o.rot=(o.rot||0)+o.ks*dt/.11;if(o.ks<.05)o.ks=0;}}}
// 撞到人：失敗（倒下、不血腥）
function schPedHits(S,c,kmh){if((guide.quiet&&!guide.demo)||kmh<1||S.hit)return;for(const id in S.P){const p=S.P[id];if(!p.v||p.dn||Math.abs(p.d)>4.1||Math.abs(p.s-c.s)>6)continue;const q=posAt(clamp(p.s,0,totalLen-1),p.d),r=p.ty==='kid'?.19:.24;
  if(gameNpcHit({position:{x:q.x,z:q.z}},r,r,q.x,q.z,q.h)){p.dn=1;p.dnT=stats.t;S.hit={id,t:S.t};const kid=p.ty==='kid';
   schCrash(kid?SE('撞到小朋友','Hit a child'):p.ty==='elder'?SE('撞到高齡者','Hit an elderly pedestrian'):SE('撞到導護志工','Hit the crossing guard'),q.x,q.z,
    [kid?SE('小朋友常常突然回頭、跑起來；球滾出來、停著的車後面都要先想到「可能有小孩」。','Kids often turn back or run without warning; a rolling ball or a parked car should make you think "a child may be there".'):SE('行人優先：看到要過馬路的人，停下來等他走完。','Pedestrians first: when someone is crossing, stop and wait until they finish.'),
     SE('住宅區窄路速限 30，看到預兆就先放慢到 20 以下：反應加煞車的距離，時速 30 約 11～12 m，時速 40 約 17 m。','The limit on residential lanes is 30; slow to 20 or less at the first warning sign. Reaction plus braking distance is about 11–12 m at 30 km/h and about 17 m at 40.')],true);schBlock(S,c);return;}}}
// 撞到車：路邊停車、宅配車、對向車、腳踏車
// 對車：法向相對時速 8 以下＝遊戲原本的輕撞規則（凹痕、記一次、A 降 B，繼續開）；以上＝失敗
function schCarHits(S,c,kmh){if((guide.quiet&&!guide.demo)||kmh<1||S.hit)return;const O=SCH.obj;if(!O)return;
 for(const k of['p1','van','p3','onc']){const C=S.C[k];if(!C||!C.v||Math.abs(C.s-c.s)>9)continue;const D=schDims(k),q=posAt(clamp(C.s,0,totalLen-1),C.d),hh=q.h+(k==='onc'?Math.PI:0),H=schRel(q,hh,D.len/2,D.wid/2,k==='onc'?-(C.sp||0):0);if(!H)continue;
  const why=k==='onc'?SE('和對向車相撞','Collided with the oncoming car'):SE('擦撞路邊停的車','Scraped a parked car');
  if(crIsMinor(why,H.vn,H.vt)){if(crBump(why,H.vn)){S.bumpN=(S.bumpN||0)+1;c.hitVn=Math.max(c.hitVn||0,1.0,H.vn);c.hitKind='car';c.hitX=(c.x+q.x)/2;c.hitZ=(c.z+q.z)/2;c.hitY=c.y+.6;if(k==='onc'&&S.hz.h6.ev!=null)S.hz.h6.near=1;}continue;}   // 推開由 [1.2-N5] 做（車模型＝實體）
  S.hit={id:k,t:S.t};schCrash(why,q.x,q.z,
   [k==='onc'?SE('窄路會車：時速 20 以下、靠左，對向車很近就停下來讓它先過。','Meeting on a narrow lane: 20 km/h or less, keep left, and stop to let it pass when it is close.'):SE('經過路邊停車：先放慢，往右留出空間；對向有車就在後面等。','Passing a parked car: slow down first and leave room on the right; if a car is coming, wait behind it.'),SE('窄路上的車速要讓你「隨時停得住」。','On narrow lanes keep a speed at which you can stop at any moment.')],false,H.vn);return;}
 const K=S.K;if(K.v&&Math.abs(K.s-c.s)<6){const q=posAt(clamp(K.s,0,totalLen-1),K.d);if(gameNpcHit({position:q},.85,.3,q.x,q.z,q.h)){S.hit={id:'bike',t:S.t};schCrash(SE('撞到腳踏車','Hit a cyclist'),q.x,q.z,[SE('看不到的轉角：先看カーブミラー，鏡子裡有車或腳踏車就停在轉角前。','Blind corner: check the curve mirror first; if anything is in it, stop before the corner.'),SE('轉角前時速 10 以下，隨時停得住。','Approach corners at 10 km/h or less so you can stop at any moment.')],true);schBlock(S,c);}}}
// 經過行人：側向距離（1.5 m 以上或時速 10 以下＝安全）；離太近又快＝71 條（小朋友旁邊沒有慢行）
function schAbeam(S,c,kmh){const lf=carCorners()[0],lr=carCorners()[1];for(const id in S.P){const p=S.P[id];if(!p.v||p.dn||Math.abs(p.d)>3.6)continue;const rel=p.s-c.s;let A=S.abe[id];
  if(rel<lf+.5&&rel>-lr-.5){const g=Math.max(0,schGap(c,p));if(!A)A=S.abe[id]={g:99,k:0,ok:0};if(g<A.g){A.g=g;A.k=kmh;}if(kmh<=10.5||g>=1.5)A.ok=1;S.minGap=Math.min(S.minGap,g);
   if(p.ty==='kid'&&g<1.0&&kmh>15&&!guide.demo)schViol(S,'kid71',SCH_T71.replace('{0}',g.toFixed(1)).replace('{1}',Math.round(kmh)),SE('小朋友旁邊要慢行或停下（道交法 71 條）。這一關的目標：1.5 m 以上或時速 10 以下','Next to children you must slow down or stop (Road Traffic Act Art. 71). Goal here: 1.5 m or more, or 10 km/h or less'));}
  else if(A&&!A.fin&&rel<-lr-.5){A.fin=1;}}}
// 小朋友到家：整組平安經過（或過完斑馬線）＝到家 +n
const SCH_GM={};function schGM(S,g){let a=SCH_GM[g];if(!a){a=SCH_GM[g]=Object.keys(S.P).filter(id=>id.startsWith(g+'k'));}return a;}
function schGroups(S,c,fb){for(const[g,n]of SCH_KIDS){if(S.grp[g])continue;const ks=schGM(S,g);let ok;
  if(g==='h7')ok=ks.every(id=>S.P[id].home)&&fb>SCH_XW+5;else ok=ks.every(id=>S.P[id].s<fb-carCorners()[0]-carCorners()[1]-2);
  if(ok&&!ks.some(id=>S.P[id].dn)){S.grp[g]=1;S.home+=n;schPop(i18nT(SE('+{0} 到家','+{0} home'),{0:n}),'h');}}}
/* ---------- 看標誌小題：畫面停格（物理、計時、危險全部不動），答完繼續 ---------- */
const SCH_Q={
 q1:{s:SCH_Q1,img:'walk',q:SE('左轉進去的路口有這個標誌。現在是平日 15:10，可以開進去嗎？','The road you are about to turn left into has this sign. It is 15:10 on a weekday. Can you drive in?'),a:0,
  ok:SE('對：「歩行者専用 7-9 土・日・休日を除く」＝平日早上 7～9 點只有行人能走；現在 15:10 可以開，但要慢、讓行人。','Right: 歩行者専用 7-9 (except Sat, Sun, holidays) means pedestrians only from 7 to 9 am on weekdays. At 15:10 you may drive in, slowly, giving way to pedestrians.'),
  ng:SE('其實可以：「7-9」是早上 7～9 點；平日 15:10 不在時段內，可以開進去（還是要慢、讓行人）。','Actually you can: 7-9 means 7 to 9 am. 15:10 on a weekday is outside that window, so you may drive in (still slowly, giving way to pedestrians).')},
 q2:{s:SCH_Q2,img:'nov',q:SE('右邊巷子口有這個標誌。現在是平日 15:10，可以開進去嗎？','The side street on the right has this sign. It is 15:10 on a weekday. Can you drive in?'),a:1,
  ok:SE('對：「車両通行止め 14-16」＝下午 2～4 點車子不能進（放學時段）。開進去＝通行禁止違反，普通車反則金 7,000 円、2 點。','Right: 車両通行止め 14-16 means no vehicles from 2 to 4 pm (school run). Driving in is a no-entry violation: a ¥7,000 fine and 2 points for a car.'),
  ng:SE('不能進：「14-16」是下午 2～4 點，現在 15:10 正在時段內。開進去＝通行禁止違反（普通車反則金 7,000 円、2 點）。','No entry: 14-16 means 2 to 4 pm, and it is 15:10 now. Driving in is a no-entry violation (¥7,000 fine and 2 points for a car).')}};
const SCH_YES=SE('可以','Yes'),SCH_NO=SE('不可以','No');
function schQuizCheck(S,c,fb){for(const k of['q1','q2']){const Q=SCH_Q[k];if(S.q[k]||fb<Q.s)continue;
  const _dj=window.__dojo;if(guide.demo||guide.quiet||_dj.sch17auto||(_dj.manual&&_dj.sch17auto===undefined)){S.q[k]={a:Q.a,ok:1,auto:1};if(guide.demo&&!guide.quiet)coach(k==='q1'?SE('教練：看標誌下面的時間：「7-9」是早上，現在可以開進去','Coach: read the time under the sign: 7-9 is the morning, so you may drive in now'):SE('教練：看標誌下面的時間：「14-16」現在不能進','Coach: read the time under the sign: 14-16 means no entry right now'),'info',3,5);continue;}
  schFrzStart(k);return;}
 if(SCH.liveHook)try{SCH.liveHook(S,c,fb);}catch(e){schLog(e,'live');}}
function schFrzStart(k,extra){if(SCH.frz)return;SCH.frz={k,t0:performance.now(),ans:null,extra:extra||null};if(k==='q1'||k==='q2')schQzShow(k);}
function schFrzEnd(silent){const was=!!SCH.frz;SCH.frz=null;const el=$('schQz');if(el)el.hidden=true;if(was&&!silent){physAcc=0;}}
function schQzEl(){let el=$('schQz');if(el)return el;el=gameEl('div','sch-qz',null,$('app'));el.id='schQz';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
 el.innerHTML='<div class="sch-qcard"><div class="sch-qtag"></div><div class="sch-qrow"><img alt=""><p class="sch-qq"></p></div><div class="sch-qbtn"><button type="button" class="btn primary" data-i="0"></button><button type="button" class="btn" data-i="1"></button></div><p class="sch-qexp" hidden></p><button type="button" class="btn primary sch-qgo" hidden></button></div>';
 el.querySelectorAll('.sch-qbtn button').forEach(b=>b.addEventListener('click',()=>schQzAnswer(+b.dataset.i)));el.querySelector('.sch-qgo').addEventListener('click',()=>schQzGo());return el;}
function schQzShow(k){const Q=SCH_Q[k],el=schQzEl();el.querySelector('.sch-qtag').textContent=SE('看標誌（畫面暫停）','Read the sign (paused)');el.querySelector('img').src=schImg(Q.img);el.querySelector('img').alt=k==='q1'?SE('歩行者専用 7-9 土・日・休日を除く','歩行者専用 (pedestrians only) 7-9, except Sat, Sun, holidays'):SE('車両通行止め 14-16','車両通行止め (no vehicles) 14-16');
 el.querySelector('.sch-qq').textContent=Q.q;const B=el.querySelectorAll('.sch-qbtn button');B[0].textContent=SCH_YES;B[1].textContent=SCH_NO;B.forEach(b=>{b.disabled=false;b.className='btn';});el.querySelector('.sch-qbtn').hidden=false;
 const ex=el.querySelector('.sch-qexp');ex.hidden=true;const go=el.querySelector('.sch-qgo');go.hidden=true;go.textContent=SE('繼續開','Keep driving');el.hidden=false;setTimeout(()=>{try{B[0].focus();}catch(e){}},30);}
function schQzAnswer(i){const F=SCH.frz;if(!F||F.ans!=null)return;const k=F.k,Q=SCH_Q[k],S=L&&L._st&&L._st.sch;if(!S)return schFrzEnd();F.ans=i;const ok=i===Q.a;S.q[k]={a:i,ok:ok?1:0};
 const el=schQzEl(),B=el.querySelectorAll('.sch-qbtn button');B.forEach((b,j)=>{b.disabled=true;b.className='btn'+(j===Q.a?' sch-ok':j===i?' sch-ng':'');});
 const ex=el.querySelector('.sch-qexp');ex.textContent=ok?Q.ok:Q.ng;ex.className='sch-qexp '+(ok?'ok':'ng');ex.hidden=false;el.querySelector('.sch-qgo').hidden=false;gameSfx(ok?'ok':'fail');
 if(!ok&&k==='q2')schViol(S,'sign',SE('看錯時段標誌「車両通行止め 14-16」（開進去＝通行禁止違反）','Misread the time-restricted sign 車両通行止め 14-16 (driving in = no-entry violation)'),SE('「14-16」是下午 2～4 點：現在不能進','14-16 means 2 to 4 pm: no entry now'));
 setTimeout(()=>{try{el.querySelector('.sch-qgo').focus();}catch(e){}},30);}
// 答題中切到背景／按暫停：小題先收起來（暫停選單才按得到），回來再出現
{const _s=show;show=function(id){const r=_s.apply(this,arguments);try{const el=$('schQz');if(el&&SCH.frz&&(SCH.frz.k==='q1'||SCH.frz.k==='q2'))el.hidden=id!=='hud';}catch(e){}return r;};}
function schQzGo(){if(!SCH.frz||SCH.frz.ans==null)return;schFrzEnd(false);}
// 停格中：runFrame 整個跳過（物理、計時、危險、教練都不動）
function schFrozen(){return !!(SCH.frz&&state==='run'&&L&&schIs(L));}
{const _rf=runFrame;runFrame=function(dt,inp){if(schFrozen()){SCH.stat.frzN=(SCH.stat.frzN||0)+1;return;}return _rf.apply(this,arguments);};}
// 早期留下的 runFrame 參考（window.__dojo.runFrame）也要停：裡面用名字呼叫的 physStep、runTick 在停格時不動
{const _ps=physStep;physStep=function(){if(schFrozen())return;return _ps.apply(this,arguments);};}
{const _rt=runTick;runTick=function(){if(schFrozen())return;return _rt.apply(this,arguments);};}

/* ---------- 教練（示範＝A）：看到預兆就鬆油門、20 以下；經過小朋友往右拉開 1.5 m 或 10 以下；斑馬線、高齡者、轉角腳踏車停下來等 ---------- */
function schCoach(){const c=sim,S=L&&L._st&&L._st.sch;if(!S)return{thr:0,brk:.4,steer:0,analog:true,steerAnalog:true};
 const cc=carCorners(),lf=cc[0],lr=cc[1],hw=cc[2],fb=c.s+lf,kmh=c.speed*KMH;let vt=26/KMH,why='',dt0=.95,lo=-9,fresh=false;
 const cap=(v,w)=>{if(v<vt){vt=v;if(w)why=w;}};
 const stopAt=(s,w)=>{const D=s-fb;cap(D<=.25?0:Math.sqrt(2*1.5*Math.max(0,D-.25)),w);};
 for(let d=0;d<=40;d+=2){const s=c.s+d;if(s>=totalLen-1)break;const cv=Math.abs(pts[Math.floor(s)].curv);if(cv>0){const vc=Math.sqrt(.3*.8*G/cv);cap(Math.sqrt(vc*vc+2*1.2*Math.max(0,d-lf-1.5)),SE('轉角前先放慢到 12 左右','Slow to about 12 before the corner'));}}
 for(const[k]of SCH_HZ){const h=S.hz[k];if(h.om!=null&&!h.res){cap(17/KMH,SE('看到預兆：先鬆油門，放慢到 20 以下','Warning sign: ease off and slow below 20'));if(h.re==null)fresh=true;}}
 // 路面上的人：停在前面
 for(const id in S.P){const p=S.P[id];if(!p.v||p.dn)continue;const rel=p.s-fb;if(rel<-1||rel>28)continue;
  if(Math.abs(p.d)<2.38)stopAt(p.s-3.2,p.ty==='elder'?SE('高齡者在過馬路：停下來等他走完','An elderly person is crossing: stop and wait until they finish'):SE('有小朋友在路面上：停下來等','A child is on the road: stop and wait'));
  // 經過綠色路肩上的人：往另一側拉開 1.5 m
  const rc=p.s-c.s,onRoad=Math.abs(p.d)<2.2,cross=p.a==='walk'&&Math.abs(p.dd)>.5;if(!cross&&rc>-lr-1.5&&rc<lf+17&&Math.abs(p.d)<3.4&&(!onRoad||rc<lf+.5)){if(p.d>0)dt0=Math.min(dt0,p.d-hw-.2-1.62);else lo=Math.max(lo,p.d+hw+.2+1.62);
   if(rc<lf+5&&Math.abs(p.d-c.d)-hw-.2<1.52)cap(9.3/KMH,SE('旁邊有人、還沒拉開 1.5 m：時速 10 以下慢慢過','Less than 1.5 m from someone: creep past below 10'));}}
 // 路邊停車：往右留空間
 for(const k of['p1','van','p3']){const C=S.C[k];if(!C||!C.v)continue;const rc=C.s-c.s;if(rc>-lr-6&&rc<lf+20){const D=SCH.obj&&SCH.obj.cars[k]&&SCH.obj.cars[k].userData.dims;dt0=Math.min(dt0,C.d-(D?D.wid/2:.85)-hw-.35);}}
 if(c.s>SCH_NAR[0]-16&&c.s<SCH_NAR[1]+4)dt0=Math.min(dt0,1.9-hw-.32);
 // 對向車：靠左、放慢；很近又沒空間就停
 const O=S.C.onc;if(O&&O.ph===1){const gap=O.s-fb;if(gap<48&&gap>-6){cap(12/KMH,SE('對向來車：靠左、時速 20 以下','Oncoming car: keep left, below 20'));if(dt0>=.95||gap<30)dt0=Math.max(Math.min(dt0,1.12),1.05);if(c.d<.92&&gap<16&&gap>0)cap(0,SE('對向車很近：停下來讓它先過','The oncoming car is close: stop and let it pass'));}}
 // 斑馬線：旗子舉著或有人在過 → 停在停止線前
 const busy=S.F>.2||[0,1,2,3,4,5].some(i=>{const p=S.P['h7k'+i];return p&&p.d>-3.3&&p.d<3.3;});if(busy&&fb<SCH_XWSTOP+.6)stopAt(SCH_XWSTOP-.15,SE('導護志工舉旗：停在停止線前，等小朋友走完','The crossing guard\'s flag is up: stop at the line until the children have crossed'));
 // 轉角：鏡子裡有腳踏車 → 轉角前停，等它轉過來
 const K=S.K;if(K.go===1&&fb<SCH_C1+2&&K.s>SCH_C1-6)stopAt(SCH_C1-1.2,SE('カーブミラー裡有腳踏車：停在轉角前等它過','There\'s a bike in the curve mirror: stop before the corner and let it pass'));
 if(dt0<lo){cap(9/KMH,SE('兩邊都有人：時速 10 以下慢慢過','People on both sides: creep past below 10'));dt0=(dt0+lo)/2;}else dt0=Math.max(dt0,Math.min(lo,.95));
 dt0=clamp(dt0,-.6,1.15);const rate=(c.speed<1.2?0:Math.min(.6,c.speed*.13))/60;S.cd=S.cd==null?c.d:S.cd+clamp(dt0-S.cd,-rate,rate);
 const look=Math.max(5.5,3.8+Math.max(c.u,0)*.55),a=posAt(Math.min(c.s+look,totalLen-1),S.cd),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi);const steer=clamp(ang*2.4+(c.speed>4?c.beta*1.5:0),-1,1);
 let thr=0,brk=0;const err=c.speed-vt;if(vt<.05&&c.speed<.4)brk=.45;else if(err>.25)brk=clamp(err*.3,.06,.55);else if(err<-.25)thr=clamp(-err*.2,.05,.4);if(fresh)thr=0;
 guide.say=why&&(brk>0||vt<.1)?why:(thr>0?SE('輕踩油門，時速 25 左右（速限 30）','Light throttle, about 25 km/h (limit 30)'):SE('保持安全速度，眼睛看遠一點','Keep a safe speed and look well ahead'));
 return{thr,brk,steer,analog:true,steerAnalog:true};}
{const _cp=coachPolicy;coachPolicy=function(){if(L&&schIs(L)&&L._st&&L._st.sch)return schCoach();return _cp.apply(this,arguments);};}
// window.__dojo.coachPolicy 是早期的那一層：它會用名字呼叫 g23Coach → 在這裡換成這關的教練；g19 的教練（看 st.g）在這關不跑
{const _g=g23Coach;g23Coach=function(f){const r=_g.apply(this,arguments);try{if(L&&schIs(L)&&L._st&&L._st.sch&&f){const m=schCoach();f.thr=m.thr;f.brk=m.brk;f.steer=m.steer;f.analog=true;f.steerAnalog=true;}}catch(e){schLog(e,'coach');}return r;};}
{const _g=g19Coach;g19Coach=function(f){if(L&&schIs(L))return;return _g.apply(this,arguments);};}

/* ---------- 畫面（每幀，照狀態擺）：人、車、球、筆袋、腳踏車、旗子、カーブミラー ---------- */
function schPx(id,type){let o=SCH.px.get(id);if(!o||o.userData.schT!==type){if(o&&o.parent)o.parent.remove(o);o=window.__v23vis.makePed(type);o.rotation.order='YXZ';o.userData.schT=type;o.userData.v23k='sch'+id;SCH.px.set(id,o);}
 if(o.parent!==world)world.add(o);return o;}
function schPlace(o,s,d,y,h){const p=posAt(clamp(s,0,totalLen-1),d);o.position.set(p.x,p.y+(y||0),p.z);if(h!=null)o.rotation.y=h;return p;}
function schSync(){const lv=L,O=SCH.obj;if(!O||!world||!schIs(lv))return;const S=lv._st&&lv._st.sch;if(!S){for(const k in O.cars)O.cars[k].visible=false;O.ball.visible=false;O.item.visible=false;for(const o of SCH.px.values())o.visible=false;return;}
 if(typeof GR!=='undefined'&&GR.on){for(const id in S.P){const p=S.P[id],o=SCH.px.get(id);if(o&&p.dn){if(GR.t>=(p.dnT||0)-.01)SCH.dn.set(o.userData.v23k,p.dnT||0);else SCH.dn.delete(o.userData.v23k);}}return;}   // 重播時照重播紀錄擺（倒地從撞到的那一刻才開始）
 const V=window.__v23vis,cs=sim.s;
 for(const id in S.P){const p=S.P[id],o=schPx(id,p.ty);const far=p.s-cs>170||p.s-cs<-70;o.visible=!!p.v&&!far;if(!o.visible)continue;schPlace(o,p.s,p.d,0,schFace(p.s,p.ds,p.dd));if(p.dn){if(!SCH.dn.has(o.userData.v23k))SCH.dn.set(o.userData.v23k,p.dnT!=null?p.dnT:stats.t);}else SCH.dn.delete(o.userData.v23k);try{V.animate(o,p.dn?'stand':p.a);}catch(e){}}
 for(const k in O.cars){const C=S.C[k],o=O.cars[k];o.visible=!!(C&&C.v&&C.s-cs<165&&C.s-cs>-60);if(!o.visible)continue;const p=schPlace(o,C.s,C.d,0);o.rotation.y=p.h+(k==='onc'?Math.PI:0);}
 const B=S.B;O.ball.visible=!!B.v;if(B.v){schPlace(O.ball,B.s,B.d,.11);O.ball.rotation.set(0,posAt(clamp(B.s,0,totalLen-1),0).h+Math.PI/2,-(B.rot||0));}
 const I=S.I;O.item.visible=!!I.v;if(I.v)schPlace(O.item,I.s,I.d,.03,0);
 const K=S.K;O.bike.visible=!!K.v;if(K.v){const p=schPlace(O.bike,K.s,K.d,0);O.bike.rotation.y=schFace(K.s,-1,0);}
 // 旗子：掛在導護志工的右手；舉起＝往右（伸進車道）水平
 const g=SCH.px.get('h7g');if(g&&O.flag){if(O.flag.parent!==g)g.add(O.flag);O.flag.position.set(-.2,.84,.06);const F=S.F||0;O.flag.rotation.set(0,0,F*Math.PI/2*.98-.12*(1-F));O.flagCloth.rotation.z=-O.flag.rotation.z;O.flag.visible=g.visible;}
 schMirror(S);}
{const _vf=visFrame;visFrame=function(){if(SCH.inMir)return;const r=_vf.apply(this,arguments);try{if(L&&schIs(L))schSync();schUiFrame();}catch(e){schLog(e,'frame');}return r;};}
// 重播：人、車、球、腳踏車也錄進去（位置＋朝向）
{const _ro=gameRepObjs;gameRepObjs=function(){const a=_ro.apply(this,arguments);try{if(L&&schIs(L)&&SCH.obj){for(const o of SCH.px.values())a.push(o);const O=SCH.obj;for(const k in O.cars)a.push(O.cars[k]);a.push(O.ball,O.item,O.bike);}}catch(e){}return a;};}
// 被撞倒的人：側躺（照 [1.6.1-PPL] 倒地的做法）
// 揮手／鞠躬：用人形現有的關節（肩、肘、腰），量放在每個人 iA.w（髮型編號）的小數；0＝和原本完全一樣
const SCH_VS_GEST=`
	{float gG=iA.w-floor(iA.w+.5);if(hum&&aPP>.5&&abs(gG)>.004){float g=abs(gG)/.45;bool arm=((aKind>.5&&aKind<1.5)||(aKind>4.5&&aKind<5.5))&&aLimb.x>1.2;vec3 p;float c,s;
	 if(gG>0.){if(arm&&aLimb.z>0.){float b=g*(-.12+.5*sin(uPPt*11.));if(aKind>4.5){vec3 pe=vec3(-.224,aLimb.x*.79,aLimb.y);p=transformed-pe;c=cos(b);s=sin(b);transformed=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z)+pe;}
	   vec3 pv=vec3(-.193,aLimb.x,aLimb.y);float a=-2.8*g;p=transformed-pv;c=cos(a);s=sin(a);transformed=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z)+pv;}}
	 else{bool leg=((aKind>.5&&aKind<1.5)&&!arm)||(aKind>3.5&&aKind<4.5);float w=arm||(aKind>1.5&&aKind<2.5)||(aSlot>18.5&&aSlot<19.5)?1.:leg?0.:smoothstep(.86,1.04,transformed.y);
	   float a=.8*g*w;p=transformed-vec3(0.,.93,0.);c=cos(a);s=sin(a);transformed=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+vec3(0.,.93,0.);transformed.z-=.07*g*(leg?smoothstep(.1,.9,transformed.y):1.);}}}`;
{const _cm=v23CharMat;v23CharMat=function(){const had=!!V23.cmat,m=_cm.apply(this,arguments);if(m.userData.sch17)return m;m.userData.sch17=1;const prev=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){prev.call(this,sh,r);if(sh.vertexShader.includes('uPPt'))sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',SCH_VS_GEST+'\n\t#include <project_vertex>');};const k0=m.customProgramCacheKey;m.customProgramCacheKey=()=>(k0?k0():'')+'sch';if(had)m.needsUpdate=true;return m;};}
function schGestPose(){const lv=L,S=lv&&schIs(lv)&&lv._st&&lv._st.sch;if(!S||!SCH.obj)return;const t=typeof GR!=='undefined'&&GR.on?GR.t:stats.t;let gv=0;
 for(const id in S.P){const p=S.P[id];if(!p.ge)continue;const g=schGest(p,t);if(id==='h7g')gv=g;if(!g)continue;const o=SCH.px.get(id);if(!o||!o.visible)continue;
  for(const k in V23C.types){if(!k.startsWith(p.ty+'@'))continue;const T=V23C.types[k];for(let j=0;j<2;j++){const im=j?T.far:T.near;if(!im.count)continue;const e=im.instanceMatrix.array,A=im.geometry.attributes.iA;
   for(let i=0;i<im.count;i++)if(Math.abs(e[i*16+12]-o.position.x)<2e-3&&Math.abs(e[i*16+14]-o.position.z)<2e-3){A.array[i*4+3]=Math.floor(A.array[i*4+3]+.5)+g*.45;A.needsUpdate=true;SCH.stat.gest=(SCH.stat.gest||0)+1;break;}}}}
 // 旗子跟著手（鞠躬時手往下、往後一點，旗桿微微前傾）
 const F=SCH.obj.flag;if(F&&F.parent){const a=gv<0?-gv*.8:0,c=Math.cos(a),s=Math.sin(a);F.position.set(-.2,.93-.09*c-.06*s,-.09*s+.06*c-.07*(a/.8));F.rotation.x=a*.6;}}
{const _c=v23Chars;v23Chars=function(){const r=_c.apply(this,arguments);try{schGestPose();}catch(e){schLog(e,'gest');}return r;};}
{const _g=v23Gather;v23Gather=function(){const out=_g.apply(this,arguments);try{if(SCH.dn.size&&PPL.downs){for(const a of out)if(a.key&&SCH.dn.has(a.key)&&c161After(SCH.dn.get(a.key))){a.down=true;pplDownPrep(a);PPL.downs.push(a);}}}catch(e){}return out;};}
// 腳踏車＋騎士：接 [1.4-MOVE] 的 instanced 腳踏車（學生車：安全帽、後背包）
MV_BK_VAR.sch17b=[1,.42];
{const _bg=mvBkGather;mvBkGather=function(out){const r=_bg.apply(this,arguments);try{const O=SCH.obj;if(O&&O.bike&&O.bike.visible&&O.bike.parent&&L&&schIs(L)&&out.length<8)out.push(mvBkEnt(O.bike,true,'sch17b'));}catch(e){}return r;};}
// カーブミラー：標準畫質＝簡化圖（巷子＋腳踏車圖示）；高畫質＝低解析度即時反射（每 4 幀、只有靠近轉角時）
function schMirror(S){const O=SCH.obj;if(!O)return;const hq=hqLevel()>=1;SCH.stat.mirRT=0;
 for(let i=0;i<O.mir.length;i++){const M=O.mir[i],near=sim.s>M.cs-75&&sim.s<M.cs+M.cl+12;if(!near)continue;const per=hq?4:6;if((VIS.frameN+i*2)%per)continue;if(hq)schMirRT(M,S,i);else schMirCv(M,S,i);}}
function schMirCv(M,S,i){const g=M.cv.getContext('2d'),W=128;if(M.face.material.map!==M.tx){M.face.material.map=M.tx;M.face.material.needsUpdate=true;}
 const K=S.K,on=i===0&&K.v&&K.s>M.cs-1;const D=on?Math.max(0,K.s-(M.cs+M.cl)):99,key=on?Math.round(D*2):-1;if(key===M.last)return;M.last=key;
 g.fillStyle='#cfe3f2';g.fillRect(0,0,W,W);g.fillStyle='#b9b2a6';g.beginPath();g.moveTo(0,70);g.lineTo(52,46);g.lineTo(52,0);g.lineTo(0,0);g.fill();g.beginPath();g.moveTo(W,70);g.lineTo(76,46);g.lineTo(76,0);g.lineTo(W,0);g.fill();
 g.fillStyle='#7c8086';g.beginPath();g.moveTo(-10,W);g.lineTo(54,46);g.lineTo(74,46);g.lineTo(W+10,W);g.fill();g.strokeStyle='#f2f2f2';g.lineWidth=2;g.beginPath();g.moveTo(14,W);g.lineTo(56,48);g.moveTo(W-14,W);g.lineTo(72,48);g.stroke();
 g.fillStyle='#3f9a5a';g.beginPath();g.moveTo(0,W);g.lineTo(14,W);g.lineTo(56,48);g.lineTo(54,46);g.fill();
 if(on&&D<60){const k=clamp(1.15-D/50,.18,1.15),x=64+(1-k)*-2,y=48+k*58,s=k*22;g.fillStyle='#1b1d22';g.strokeStyle='#1b1d22';g.lineWidth=Math.max(1.2,s*.12);
  g.beginPath();g.arc(x-s*.55,y,s*.32,0,7);g.arc(x+s*.55,y,s*.32,0,7);g.stroke();g.beginPath();g.moveTo(x-s*.55,y);g.lineTo(x,y-s*.45);g.lineTo(x+s*.55,y);g.stroke();
  g.fillStyle='#2d4f8a';g.fillRect(x-s*.18,y-s*1.25,s*.36,s*.8);g.fillStyle='#f3d21e';g.beginPath();g.arc(x,y-s*1.4,s*.2,0,7);g.fill();}
 // 凸面鏡的暗角
 const gr=g.createRadialGradient(64,64,40,64,64,66);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=gr;g.fillRect(0,0,W,W);M.tx.needsUpdate=true;}
function schMirRT(M,S,i){const R=SCH.mirRT||(SCH.mirRT={rt:new THREE.WebGLRenderTarget(160,160,{depthBuffer:true}),cam:new THREE.PerspectiveCamera(96,1,.3,48)});R.rt.texture.encoding=THREE.sRGBEncoding;
 if(M.face.material.map!==R.rt.texture){R.rt.texture.repeat.set(-1,1);R.rt.texture.offset.set(1,0);M.face.material.map=R.rt.texture;M.face.material.needsUpdate=true;}   // 鏡像：貼圖左右翻（不翻網格，免得背面被剔除）
 M.head.updateWorldMatrix(true,false);const cam=R.cam,P=new THREE.Vector3();M.head.getWorldPosition(P);cam.position.copy(P);
 const fwd=new THREE.Vector3(0,0,1).applyQuaternion(M.head.getWorldQuaternion(new THREE.Quaternion())),car0=new THREE.Vector3(sim.x,P.y-1.2,sim.z),t=P.clone().add(fwd.multiplyScalar(10));
 // 鏡子反射：觀看方向（車→鏡）對鏡面法線反射
 const view=P.clone().sub(car0).normalize(),n=new THREE.Vector3(0,0,1).applyQuaternion(M.head.getWorldQuaternion(new THREE.Quaternion())).normalize(),refl=view.clone().sub(n.clone().multiplyScalar(2*view.dot(n)));
 cam.lookAt(P.clone().add(refl.multiplyScalar(10)));cam.updateMatrixWorld();
 // 用 _visRender＝three.js 原本的 render（不經過遊戲包在外面的每幀處理、後處理）；不更新陰影圖；鏡子自己先藏起來（不能邊畫邊讀同一張貼圖）
 const au=renderer.shadowMap.autoUpdate,old=renderer.getRenderTarget(),mg=SCH.obj?SCH.obj.mir:[];for(const m of mg)m.g.visible=false;SCH.inMir=true;try{renderer.shadowMap.autoUpdate=false;schCullMir(true,cam);renderer.setRenderTarget(R.rt);_visRender(scene,cam);SCH.stat.mirRT=1;SCH.stat.mirN=(SCH.stat.mirN||0)+1;}
 catch(e){schLog(e,'mirror');}finally{schCullMir(false);renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=au;SCH.inMir=false;for(const m of mg)m.g.visible=true;}}
/* ---------- 三角形預算（這一關的街景：房子、街道雜物、樹、綠色路肩） ----------
   原本每 200 m 一大塊、整塊畫（窗框、瓦、樹葉在 200 m 外也照畫；鏡頭後面、外面的也算）：高畫質最高 47.8 萬、標準 25 萬（含影子那幾幀）。
   改成：建好關卡後把每個三角形分到 16 m 的格子、照大小分 8 級；鏡頭每移動 3 m 或轉 4°，只把「看得到的格子裡、在畫面上大於 1.6 px 的三角形」寫進索引。
   幾何、材質、draw call 都不變；近看完全一樣（大小 5 cm 的東西 22 m 內都在）。カーブミラー那一趟用自己的一份索引（160 px，粗得多）。
   離線驗證（tools/sch17/dump.js＋ras.c）：少掉的畫面像素平均 0.1% 以下，全是遠處 2 px 以下的細節。 */
const SCH_CULL={cell:16,px:1.6,sz:[.035,.06,.11,.2,.35,.6,1.1,1e9],mv:3,ang:.07};
function schCullMesh(m){const g=m.geometry,P=g.attributes.position;if(!P||g.index||g.userData.schCull)return null;const n=(P.count/3)|0;if(n<300)return null;m.updateWorldMatrix(true,false);const e=m.matrixWorld.elements,CS=SCH_CULL.cell,SZ=SCH_CULL.sz,K=SZ.length;
 const il=P.isInterleavedBufferAttribute,A=il?P.data.array:P.array,st=il?P.data.stride:3,of=il?P.offset:0,map=new Map(),cid=new Int32Array(n),cl=new Uint8Array(n);let cells=[];
 for(let t=0;t<n;t++){const a=t*3*st+of,b=a+st,c=b+st,ax=A[a],ay=A[a+1],az=A[a+2],ux=A[b]-ax,uy=A[b+1]-ay,uz=A[b+2]-az,vx=A[c]-ax,vy=A[c+1]-ay,vz=A[c+2]-az,s=Math.sqrt(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx));
  if(!(s>1e-4)){cid[t]=-1;continue;}   // 面積 0：本來就看不到
  const x0=ax+(ux+vx)/3,y0=ay+(uy+vy)/3,z0=az+(uz+vz)/3,x=e[0]*x0+e[4]*y0+e[8]*z0+e[12],z=e[2]*x0+e[6]*y0+e[10]*z0+e[14],key=Math.floor(x/CS)*65536+Math.floor(z/CS);let i=map.get(key);
  if(i==null){i=cells.length;map.set(key,i);cells.push({x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,n:new Int32Array(K+1)});}const q=cells[i],r=Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz));
  if(x-r<q.x0)q.x0=x-r;if(x+r>q.x1)q.x1=x+r;if(z-r<q.z0)q.z0=z-r;if(z+r>q.z1)q.z1=z+r;let k=0;while(s>=SZ[k])k++;k=K-1-k;cid[t]=i;cl[t]=k;q.n[k+1]++;}   // k＝0 最大
 let o=0;for(const q of cells){for(let k=0;k<=K;k++){o+=q.n[k];q.n[k]=o;}q.x=(q.x0+q.x1)/2;q.z=(q.z0+q.z1)/2;q.r=Math.hypot(q.x1-q.x0,q.z1-q.z0)/2;}
 const pos=cells.map(q=>Int32Array.from(q.n)),src=new Uint32Array(o*3);for(let t=0;t<n;t++){const i=cid[t];if(i<0)continue;const w=pos[i][cl[t]]++*3;src[w]=t*3;src[w+1]=t*3+1;src[w+2]=t*3+2;}
 const mk=()=>{const ix=new THREE.BufferAttribute(new Uint32Array(src.length),1);ix.setUsage(THREE.DynamicDrawUsage);return ix;};g.userData.schCull=1;delete m.userData.r2;g.setIndex(mk());g.setDrawRange(0,0);return{m,g,src,cells,n:0,mk,mg:null,mn:0};}
function schCullCnt(){return V25.meshes.length+V21S.chunks.length+(typeof S2!=='undefined'?S2.meshes.length:0);}
function schCullBuild(){const lv=L;if(!schIs(lv)||!world||SCH.noCull){SCH.cull=null;return;}const t0=performance.now();let C=SCH.cull;if(!C||C.world!==world)C=SCH.cull={world,list:[],far:[],seen:new Set(),at:null,mat:null,cnt:0};C.cnt=schCullCnt();C.at=null;C.mat=null;
 const add=m=>{if(!m||C.seen.has(m)||!m.geometry)return;C.seen.add(m);const c=schCullMesh(m);if(c)C.list.push(c);};
 for(const m of V25.meshes)add(m);for(const m of V21S.chunks)add(m);if(typeof S2!=='undefined'&&S2.world===world)for(const m of S2.meshes)add(m);if(SCH.obj){add(SCH.obj.green);add(SCH.obj.white);}
 C.far.length=0;scene.traverse(o=>{if(o.userData.mm&&o!==scene)C.far.push(o);});   // 天空＋遠山（鏡子那一趟不畫）
 SCH.stat.cullMs=Math.round(performance.now()-t0);SCH.stat.cullTri=C.list.reduce((a,c)=>a+c.src.length/3,0);SCH.stat.cullM=[C.list.length,C.far.length];}
// 選出看得到的：x、z、方向、水平視角（tan）、一個單位長在 1 m 遠是幾 px、最遠
function schCullSel(c,ix,x,z,ux,uz,t,f,far){const D=ix.array,S=c.src,SZ=SCH_CULL.sz,K=SZ.length,hy=Math.hypot(1,t),mv=SCH_CULL.mv;let o=0;
 for(const q of c.cells){const dx=q.x-x,dz=q.z-z,R=q.r+mv,F=dx*ux+dz*uz;if(F<-R)continue;const lt=Math.abs(dx*uz-dz*ux);if(lt>Math.max(0,F+q.r)*t+R*hy)continue;const d=Math.max(0,Math.hypot(dx,dz)-R);if((ux||uz?F-R:d)>far)continue;/* 比往前的深度：橫拿時兩側的遠房子直線距離比 far 遠，但看得到 */
  let k=0;while(k<K&&(k===0||SZ[K-1-k]*f>=d))k++;const a=q.n[0]*3,b=q.n[k]*3;for(let i=a;i<b;i++)D[o++]=S[i];}
 ix.updateRange.offset=0;ix.updateRange.count=Math.max(1,o);ix.needsUpdate=true;return o;}
const _schD=new THREE.Vector3();
function schCullFrame(){if(L&&schIs(L)&&world&&!SCH.noCull&&(!SCH.cull||SCH.cull.world!==world||SCH.cull.cnt!==schCullCnt()))schCullBuild();const C=SCH.cull;if(!C||C.world!==world)return;const p=camera.position;camera.getWorldDirection(_schD);const l0=Math.hypot(_schD.x,_schD.z),dn=l0<.35,l=l0||1,ux=dn?0:_schD.x/l,uz=dn?0:_schD.z/l,H=renderer.domElement.clientHeight||innerHeight,lvq=QL.lvl|0,vo=camera.view&&camera.view.enabled?1:0,A=C.at;
 const key=camera.fov*1e3+camera.aspect+lvq*1e6+vo*1e7;
 if(!A||Math.hypot(p.x-A[0],p.z-A[1])>SCH_CULL.mv||(dn?A[2]||A[3]:ux*A[2]+uz*A[3]<Math.cos(SCH_CULL.ang))||Math.abs(key-A[4])>.5){C.at=[p.x,p.z,ux,uz,key];const th=Math.tan(camera.fov*Math.PI/360),f=H/2/th/(SCH_CULL.px*(lvq<=1?1:lvq===2?1.5:2.2)),t=th*camera.aspect*(vo?1.5:1)+.12;let sum=0;
  for(const c of C.list){c.n=schCullSel(c,c.g.index,p.x,p.z,ux,uz,t,f,camera.far);sum+=c.n/3;}SCH.stat.cullN=(SCH.stat.cullN||0)+1;SCH.stat.cullSel=sum;}
 for(const c of C.list){const dr=c.g.drawRange;if(dr.start!==0||dr.count!==c.n)c.g.setDrawRange(0,c.n);}}   // 原本的畫質分級（v21sTier）也會改 drawRange：以這裡為準
// カーブミラー那一趟：換成鏡子自己的索引（同一份頂點），遠山不畫
function schCullMir(on,cam){const C=SCH.cull;if(!C||C.world!==world)return;if(!on){for(const c of C.list)if(c.mg)c.m.geometry=c.g;for(const o of C.far)o.visible=o.userData.schV;return;}
 const p=cam.position;cam.getWorldDirection(_schD);const l=Math.hypot(_schD.x,_schD.z)||1,ux=_schD.x/l,uz=_schD.z/l,A=C.mat,re=!A||Math.hypot(p.x-A[0],p.z-A[1])>1||ux*A[2]+uz*A[3]<Math.cos(.1);if(re)C.mat=[p.x,p.z,ux,uz];
 for(const c of C.list){if(!c.mg){const g=c.mg=new THREE.BufferGeometry();for(const k in c.g.attributes)g.setAttribute(k,c.g.attributes[k]);g.setIndex(c.mk());g.boundingSphere=c.g.boundingSphere;g.boundingBox=c.g.boundingBox;g.userData.shared=true;}
  if(re||c.mre!==C.mat){c.mre=C.mat;const n=schCullSel(c,c.mg.index,p.x,p.z,ux,uz,Math.tan(cam.fov*Math.PI/360)+.15,60,cam.far);c.mg.setDrawRange(0,n);}c.m.geometry=c.mg;}
 for(const o of C.far){o.userData.schV=o.visible;o.visible=false;}}
// 房子、街道、樹是別的區塊在 buildWorld 外面（多層 queueMicrotask）建的 → 這裡排到最外層；之後才補建的網格由 schCullFrame 看數量補進來
{const wrap=()=>{const _bw=buildWorld;buildWorld=function(){if(SCH.cull){for(const c of SCH.cull.list)if(c.mg){try{c.mg.dispose();}catch(e){}}SCH.cull=null;}const r=_bw.apply(this,arguments);try{schCullBuild();}catch(e){SCH.cull=null;schLog(e,'cull');}return r;};};
 let n=5;const step=()=>{if(--n)queueMicrotask(step);else wrap();};queueMicrotask(step);}
{const _vf=visFrame;visFrame=function(){if(SCH.inMir)return;const r=_vf.apply(this,arguments);try{schCullFrame();}catch(e){schLog(e,'cull frame');}return r;};}
// 住家旁的小動物：這是學校旁邊的住宅區，不放雞；貓留幾隻
function schAmbient(){const st=V23C.stat;if(!L||!schIs(L)||!st||SCH.amb===st)return;let k=0;V23C.stat=SCH.amb=st.filter(q=>q.type!=='chicken'&&(q.type!=='cat'||k++%5===0));}
// 人：30 m 以外用遠景人形（原本高畫質 55 m）；遠景的小學生也背書包（原本沒有，30 m 會看得出來）
const SCH_FAR=30;
function schPplFar(){const lv=L;if(!lv||!schIs(lv))return;const cx=camera.position.x,cz=camera.position.z,seen=SCH.seen||(SCH.seen=new Set());seen.clear();
 for(const k in V23C.types){const T=V23C.types[k];if(!T.near.userData.ppl||seen.has(T))continue;seen.add(T);const a=T.near,b=T.far;if(!a.count)continue;const M=a.instanceMatrix.array,M2=b.instanceMatrix.array,G=a.geometry.attributes,G2=b.geometry.attributes;let w=0,n2=b.count;
  for(let i=0;i<a.count;i++){const x=M[i*16+12]-cx,z=M[i*16+14]-cz,mv=x*x+z*z>SCH_FAR*SCH_FAR&&n2<T.N,to=mv?n2++:w++,D=mv?M2:M;if(mv||to!==i){for(let j=0;j<16;j++)D[to*16+j]=M[i*16+j];for(const q of['iA','iC1','iC2']){const S=G[q].array,E=(mv?G2:G)[q].array,z2=G[q].itemSize;for(let j=0;j<z2;j++)E[to*z2+j]=S[i*z2+j];}}}
  if(w===a.count)continue;a.count=w;b.count=n2;for(const im of[a,b]){im.visible=im.count>0;im.instanceMatrix.needsUpdate=true;const g=im.geometry.attributes;g.iA.needsUpdate=g.iC1.needsUpdate=g.iC2.needsUpdate=true;}}}
{const _c=v23Chars;v23Chars=function(){try{schAmbient();}catch(e){}const r=_c.apply(this,arguments);try{schPplFar();}catch(e){schLog(e,'far');}return r;};}
{const _b=pplBuild;pplBuild=function(v,sea,q){const G=_b.apply(this,arguments);if(v!=='kid'||q!==0)return G;try{const b=CM.T(new THREE.BoxGeometry(.25,.3,.15),0,1.15,-.205).toNonIndexed(),n=b.attributes.position.count,g=new THREE.BufferGeometry();
  for(const k in G.attributes){const A=G.attributes[k],w=A.itemSize,o=A.array,d=new o.constructor(o.length+n*w);d.set(o);const src=k==='position'||k==='normal'?b.attributes[k].array:null;for(let i=0;i<n*w;i++)d[o.length+i]=src?src[i]:k==='color'||k==='aPP'||k==='aP14'?1:k==='aSlot'?19:0;g.setAttribute(k,new THREE.BufferAttribute(d,w,A.normalized));}
  g.computeBoundingSphere();g.userData=Object.assign({},G.userData);G.dispose();return g;}catch(e){schLog(e,'kid far');return G;}};}
/* ---------- 介面：危險預知小量表（左上）、小朋友到家、連擊、預兆圈（跟著物件實際位置）、跳出的字 ---------- */
const SCH_RING={h1:SE('預兆：小學生可能折返','Sign: a child may turn back'),h2:SE('預兆：球滾出來＝後面有小孩','Sign: a ball means a child behind it'),h3:SE('預兆：鏡子裡有腳踏車','Sign: a bike in the mirror'),
 h4:SE('預兆：掉東西＝會回頭撿','Sign: dropped something, will go back for it'),h5:SE('ハンプ：目標 20 以下','Hump: aim for 20 or less'),h6:SE('對向車：靠左、放慢','Oncoming: keep left, slow'),h7:SE('旗子舉起來＝有小朋友要過','Flag up = children about to cross'),
 h8:SE('高齡者走得慢：等走完','Elderly crossing slowly: wait'),h9:SE('ハンプ：目標 20 以下','Hump: aim for 20 or less')};
const SCH_RES={A:SE('預判','Anticipated'),B:SE('及時','In time'),C:SE('太晚','Too late')};
const SCH_TKIDS=SE('小朋友 {0}／{1} 到家','Kids home {0}/{1}'),SCH_TSCORE=SE('危險預知','Hazard prediction');
function schUi(){if(SCH.ui)return SCH.ui;const hud=$('hud');if(!hud)return null;const el=gameEl('div','sch-hud',null,hud);el.id='schHud';el.hidden=true;
 el.innerHTML='<div class="sch-meter"><small></small><b>100</b><i><u></u></i></div><div class="sch-kids"></div><div class="sch-combo" hidden></div>';
 const rg=gameEl('div','sch-rings',null,hud);rg.id='schRings';const pop=gameEl('div','sch-pops',null,hud);pop.id='schPops';
 return SCH.ui={el,rg,pop,sc:el.querySelector('.sch-meter b'),bar:el.querySelector('.sch-meter u'),lab:el.querySelector('.sch-meter small'),kids:el.querySelector('.sch-kids'),combo:el.querySelector('.sch-combo'),last:{},rings:{}};}
function schUiReset(){const U=schUi();if(!U)return;U.el.hidden=false;U.last={};U.rg.textContent='';U.rings={};U.pop.textContent='';U.lab.textContent=i18nT(SCH_TSCORE);}
function schUiHide(){const U=SCH.ui;if(!U)return;U.el.hidden=true;U.rg.textContent='';U.rings={};U.pop.textContent='';}
function schPop(t,cls){if(guide.quiet)return;const U=schUi();if(!U)return;const d=gameEl('div','sch-pop sch-'+(cls||'a'),null,U.pop);d.textContent=i18nT(t);setTimeout(()=>{if(d.parentNode)d.parentNode.removeChild(d);},1500);while(U.pop.children.length>3)U.pop.removeChild(U.pop.firstChild);}
function schLive(S){const sc=schScore(S,true);return sc.total;}
// 面板位置：直拿＝右上（教練提示下面、避開導航的下一個轉彎）；橫拿＝左上（右邊是踏板）
function schUiTop(U){if(VIS.frameN%15)return;const hud=$('hud');if(!hud)return;const W=innerWidth,H=innerHeight,land=W>H;let top=land?44:206;U.el.classList.toggle('land',land);
 for(const e of hud.querySelectorAll(':scope>*,:scope>*>*')){if(e===U.el||U.el.contains(e)||e.contains(U.el)||e===U.rg||e===U.pop||e.hidden||!e.offsetParent)continue;const r=e.getBoundingClientRect();if(r.width<20||r.height<12)continue;
  if(land){if(r.height>90||r.left>W*.24||r.top>H*.42||r.width>W*.4||getComputedStyle(e).visibility==='hidden'||+getComputedStyle(e).opacity<.1)continue;}
  else if(r.height>200||r.left<W*.55||r.bottom<100||r.top>top+40)continue;top=Math.max(top,r.bottom+6);}
 if(land)top=Math.min(top,H*.36);if(U.top!==top){U.top=top;U.el.style.top=top+'px';}schUiBox(U);}
function schUiBox(U){const b=U.el.getBoundingClientRect();U.box=[b.left,b.top,b.bottom,b.right];}
function schUiFrame(){const U=SCH.ui;if(!U)return;const lv=L,S=lv&&schIs(lv)&&lv._st&&lv._st.sch;const show=!!S&&(state==='run'||state==='pause')&&!tut;if(U.el.hidden===show)U.el.hidden=!show;
 if(!show){if(U.rg.children.length){U.rg.textContent='';U.rings={};}return;}
 schUiTop(U);const v=schLive(S);if(U.last.v!==v){U.last.v=v;U.sc.textContent=v;U.bar.style.width=v+'%';U.el.classList.toggle('lo',v<60);}
 if(U.last.h!==S.home){U.last.h=S.home;U.kids.textContent=i18nT(SCH_TKIDS,{0:S.home,1:S.homeN});}
 if(U.last.c!==S.combo){U.last.c=S.combo;U.combo.hidden=S.combo<2;U.combo.textContent=i18nT(SE('預判 ×{0}','Anticipated ×{0}'),{0:S.combo});if(S.combo>=2){U.combo.classList.remove('bump');void U.combo.offsetWidth;U.combo.classList.add('bump');}schUiBox(U);}
 schRings(S,U);}
// 預兆圈：每幀從物件「實際位置」投影到畫面（看得到＝圈在那裡）
const _schV=new THREE.Vector3();
function schAnchor(S,k){const P=S.P;const at=(s,d,y)=>{const p=posAt(clamp(s,0,totalLen-1),d);return _schV.set(p.x,p.y+(y||1),p.z);};
 switch(k){case'h1':{const p=P.h1k2;return at(p.s,p.d,.8);}case'h2':{const p=P.h2k;return S.B.v&&(p.run||0)<1?at(S.B.s,S.B.d,.3):at(p.s,p.d,.8);}
  case'h3':{const M=SCH.obj&&SCH.obj.mir[0];if(!M)return null;M.head.getWorldPosition(_schV);return _schV;}case'h4':{const p=P.h4k0;return at(p.s,p.d,.8);}
  case'h5':return at(SCH_HUMP[0],0,.2);case'h9':return at(SCH_HUMP[1],0,.2);case'h6':{const O=S.C.onc;return O.v?at(O.s,O.d,1.1):null;}case'h7':{const p=P.h7g;return at(p.s,p.d,1.1);}case'h8':{const p=P.h8e;return at(p.s,p.d,1.0);}}return null;}
function schRings(S,U){const cv=renderer.domElement,W=cv.clientWidth,H=cv.clientHeight,keep={};
 for(const[k]of SCH_HZ){const h=S.hz[k];if(h.om==null)continue;const age=h.res?S.t-h.rs:0;if(h.res&&age>2.2)continue;const v=schAnchor(S,k);if(!v)continue;
  const dist=v.distanceTo(camera.position);v.project(camera);if(v.z>1||v.z<-1||Math.abs(v.x)>1.2||Math.abs(v.y)>1.2)continue;keep[k]=1;
  let r=U.rings[k];if(!r){r=U.rings[k]=gameEl('div','sch-ring',null,U.rg);r.innerHTML='<i></i><span></span>';r._k='';}
  const st=h.res?('r'+h.res):h.re!=null?'go':'om';if(r._k!==st){r._k=st;r.className='sch-ring sch-'+st+(r._dn?' dn':'');r.lastChild.textContent=i18nT(h.res?SCH_RES[h.res]+(h.res==='A'?' ✓':''):SCH_RING[k]);r._w=r.lastChild.offsetWidth||80;}
  const sz=clamp(1100/Math.max(dist,4),34,112),x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H;r.style.transform='translate('+(x|0)+'px,'+(y|0)+'px)';r.firstChild.style.width=r.firstChild.style.height=(sz|0)+'px';r.style.opacity=h.res?clamp(1-(age-1.4)/.8,0,1):1;
  const bx=U.box,hw=r._w/2+4,lx=clamp(x,hw,Math.max(hw,W-hw)),hit=!!bx&&lx+hw>bx[0]&&lx-hw<bx[3]&&y-sz/2-24<bx[2]&&y>bx[1];if(r._dn!==hit){r._dn=hit;r.classList.toggle('dn',hit);}
  const sx=Math.round(clamp(x,r._w/2+6,Math.max(r._w/2+6,W-r._w/2-6))-x);if(r._sx!==sx){r._sx=sx;r.lastChild.style.marginLeft=sx+'px';}}
 for(const k in U.rings)if(!keep[k]){U.rings[k].remove();delete U.rings[k];}}

/* ---------- 計分與講評 ---------- */
function schScore(S,live){let om=0,n=0;for(const[k]of SCH_HZ){const h=S.hz[k];if(h.res){n++;om+=h.res==='A'?1:h.res==='B'?.5:0;}else if(!live){n++;}}
 const omP=n?60*om/(live?Math.max(n,1):SCH_HZ.length):60;const ab=Object.values(S.abe);const dOk=ab.filter(a=>a.ok).length,dN=ab.length;const dP=dN?20*dOk/dN:20;
 const spP=Math.max(0,20-S.overT*2-S.over40T*2);const omLive=live?(n?60*om/n:60):60*om/SCH_HZ.length;
 const total=Math.round(clamp((live?omLive:omP)+dP+spP,0,100));return{total,om:Math.round(live?omLive:omP),d:Math.round(dP),sp:Math.round(spP),dOk,dN,omN:om};}
const SCH_TIP={h1:SE('小學生成群走：有人會突然回頭或跑起來。看到一群小朋友就先放慢到 20 以下，往右拉開距離再過。','Kids in a group often turn back or break into a run. Slow below 20 as soon as you see them and move right before passing.'),
 h2:SE('球滾到路上時，後面幾乎一定有小孩。看到球就馬上鬆油門、腳放到煞車上。','A ball rolling into the road almost always has a child behind it. Ease off immediately and cover the brake.'),
 h3:SE('看不到的轉角：先看カーブミラー，鏡子裡有東西就在轉角前停。','Blind corner: check the curve mirror first, and stop before the corner if anything is in it.'),
 h4:SE('小朋友掉了東西，常常不看車就回頭撿。看到東西掉下來就準備停。','A child who drops something often goes back for it without looking. Be ready to stop when you see it fall.'),
 h5:SE('ハンプ（減速丘）：住宅區常見，超過 30 會很顛；這一關的目標是 20 以下。','Speed humps are common in residential areas and get rough above 30; the goal here is 20 or less.'),
 h6:SE('窄路會車：時速 20 以下、靠左；對向車很近就停下來讓。','Meeting on a narrow lane: below 20, keep left; stop and give way when it\'s close.'),
 h7:SE('旗子舉起來＝有小朋友要過，停在停止線前（有人要過就一定要停：38 條）。等小朋友全部走完再走。','Flag up = children are about to cross: stop at the stop line (you must stop whenever someone is crossing: Art. 38). Go once every child has crossed.'),
 h8:SE('高齡者過馬路很慢：停下來等他完全走過，不要從前後鑽過去。','Elderly pedestrians cross slowly: stop and wait until they are fully across; never squeeze past in front or behind.'),
 h9:SE('第二個ハンプ：超過 30 會很顛；這一關的目標是 20 以下。','Second hump: rough above 30; the goal here is 20 or less.')};
const SCH_TA=SE('看到預兆 {0} 秒內就放慢（{1} km/h）','Slowed within {0} s of the warning sign ({1} km/h)'),SCH_TA0=SE('預兆出現時已經在慢行（{0} km/h）','Already slow when the warning sign appeared ({0} km/h)'),SCH_TB=SE('沒有提早放慢，發生時 {0} km/h，還好停得住','Didn\'t slow early; {0} km/h when it happened, but you stopped in time'),
 SCH_TC1=SE('急煞（{0} km/h）','Emergency braking ({0} km/h)'),SCH_TC2=SE('擦身而過（{0} km/h）','Too close ({0} km/h)'),SCH_THUMP=SE('過丘 {0} km/h','Over the hump at {0} km/h');
function schHzLine(k,h){if(!h.res)return '';const kk=Math.round(h.kEv||0);if(k==='h5'||k==='h9')return SCH_THUMP.replace('{0}',kk);if(h.res==='A'&&h.re-h.om<.15)return SCH_TA0.replace('{0}',kk);if(h.res==='A')return SCH_TA.replace('{0}',Math.max(0,(h.re-h.om)).toFixed(1)).replace('{1}',kk);if(h.res==='B')return SCH_TB.replace('{0}',kk);return(h.emg?SCH_TC1:SCH_TC2).replace('{0}',kk);}
function schEval(lv,st){const S=st.sch;if(!S)return{grade:'C',title:'',stats:[],lines:[]};const sc=schScore(S,false),nv=S.viol.length,grade=sc.total>=80&&nv===0&&!S.hit&&!S.bumpN?'A':sc.total>=60?'B':'C';
 const R={A:0,B:0,C:0};for(const[k]of SCH_HZ){const r=S.hz[k].res;if(r)R[r]++;}
 const avg=S.tK>0?S.sumK/S.tK:0,gap=S.minGap<90?S.minGap:null;
 const lines=[i18nT(SE('小朋友 {0}／{1} 安全到家','{0}/{1} kids got home safely'),{0:S.home,1:S.homeN}),i18nT(SE('預判 {0}、及時 {1}、太晚 {2}（共 {3} 個危險）','Anticipated {0}, in time {1}, too late {2} ({3} hazards)'),{0:R.A,1:R.B,2:R.C,3:SCH_HZ.length}),
  i18nT(SE('分數：預兆反應 {0}／60、安全距離 {1}／20、速度 {2}／20','Score: warning signs {0}/60, distance {1}/20, speed {2}/20'),{0:sc.om,1:sc.d,2:sc.sp})];
 for(const v of S.viol)lines.push(i18nT(SE('違規：','Violation: '))+i18nT(v.txt));
 if(S.overT>.5)lines.push(i18nT(SE('超過 30 的時間 {0} 秒：沒有中央線的生活道路速限 30（2026 年 9 月起）。','{0} s above 30: the limit on roads without a center line is 30 (since Sep 2026).'),{0:S.overT.toFixed(1)}));
 const w=schWorst(S);if(w)lines.push(i18nT(SE('可以更好的一個地方：','One thing to do better: '))+i18nT(SCH_TIP[w]));
 let ach=false;if(grade==='A'&&SCH_HZ.every(([k])=>{const r=S.hz[k].res;return r==='A'||r==='B';})&&S.home>=S.homeN){try{if(localStorage.getItem('snowdojo.sch17ach')!=='1'&&!guide.practice&&!guide.demo){localStorage.setItem('snowdojo.sch17ach','1');ach=true;}}catch(e){}}
 if(ach)lines.push(i18nT(SE('成就解鎖：「通學路守護者」（全部預判或及時、小朋友全部到家）','Achievement unlocked: "School Zone Guardian" (every hazard anticipated or in time, every child home)')));
 if(!guide.demo)SCH.res={S:JSON.parse(JSON.stringify(S)),sc,grade,ach,w,avg,gap,t:stats.t};
 return{grade,title:i18nT(SCH_TSCORE)+' '+sc.total,stats:[[SE('最高時速','Top speed'),Math.round(S.maxK)+''],[SE('平均時速','Average speed'),Math.round(avg)+''],[SE('最近距離','Closest gap'),gap==null?'—':gap.toFixed(1)+' m'],[SE('違規','Violations'),nv+'']],lines};}
function schWorst(S){let w=null,ws=-1;for(const[k]of SCH_HZ){const h=S.hz[k];if(!h.res||h.res==='A')continue;const sc=(h.res==='C'?100:0)+(h.kEv||0);if(sc>ws){ws=sc;w=k;}}return w;}
// 結果頁：每個危險（預判／及時／太晚）、可以更好的一個地方（看那一刻）、成就、去練危險預知
{const _fi=finish;finish=function(res){const dm=guide.demo||(typeof G21!=='undefined'&&G21.demoRun),r=_fi.apply(this,arguments);try{const lv=LEVELS[levelIdx];if(!dm)schResUi(lv,res);}catch(e){schLog(e,'result');}return r;};}
function schResUi(lv,res){let box=$('schRes');const R=SCH.res;if(!schIs(lv)||!res||res.grade==='X'||!R||guide.demo){if(box)box.hidden=true;return;}
 const sh=$('result')&&$('result').querySelector('.sheet');if(!sh)return;if(!box){box=gameEl('section','sch-res',null,null);box.id='schRes';}const key=sh.querySelector('.u13-key');if(key)key.after(box);else{const st=$('rsStats');if(st&&st.parentNode)st.parentNode.insertBefore(box,st.nextSibling);else sh.appendChild(box);}
 box.hidden=false;const S=R.S;const stars=R.sc.total>=90?3:R.sc.total>=75?2:R.sc.total>=60?1:0;
 let h='<div class="sch-rhead"><div class="sch-rkids"></div><span class="sch-rcombo"></span></div><h3></h3><ul class="sch-rlist"></ul>';
 if(R.w)h+='<div class="sch-rbetter"><b></b><p></p><button type="button" class="btn sch-rrep"></button></div>';if(R.ach)h+='<div class="sch-rach"></div>';h+='<div class="sch-ract"><button type="button" class="btn sch-rkyt"></button></div>';box.innerHTML=h;

 box.querySelector('.sch-rcombo').textContent=i18nT(SE('預判連擊 ×{0}','Best anticipation streak ×{0}'),{0:S.comboMax});const kd=box.querySelector('.sch-rkids');kd.textContent=S.home>=S.homeN?i18nT(SE('小朋友全部安全到家 {0}／{1}','Every child home safely {0}/{1}'),{0:S.home,1:S.homeN}):i18nT(SCH_TKIDS,{0:S.home,1:S.homeN});kd.classList.toggle('all',S.home>=S.homeN);
 box.querySelector('h3').textContent=i18nT(SE('每個危險','Each hazard'));const ul=box.querySelector('.sch-rlist');
 for(const[k,n]of SCH_HZ){const hz=S.hz[k];if(!hz.res)continue;const li=gameEl('li','sch-r'+hz.res,'<em></em><b></b><small></small>',ul);li.children[0].textContent=i18nT(SCH_RES[hz.res]);li.children[1].textContent=i18nT(n);li.children[2].textContent=i18nT(schHzLine(k,hz));}
 if(R.w){const b=box.querySelector('.sch-rbetter');b.querySelector('b').textContent=i18nT(SE('可以更好的一個地方','One thing to do better'));b.querySelector('p').textContent=i18nT(SCH_TIP[R.w]);const bt=b.querySelector('.sch-rrep');bt.textContent=i18nT(SE('看那一刻（重播）','Replay that moment'));
  const hz=S.hz[R.w],t0=stats.t-(S.t-(hz.ev!=null?hz.ev:hz.om||0));let m=null;try{const M=ui23Mistakes();m=M.filter(x=>x.rep).sort((a,b)=>Math.abs(a.t-t0)-Math.abs(b.t-t0))[0]||null;if(!m&&GR.buf.length&&t0>=GR.buf[0].t)m={t:t0,kind:'brake',sev:2,txt:SCH_HZN[R.w],rep:true};}catch(e){}
  bt.disabled=!m;bt.addEventListener('click',()=>{if(m)u13Jump(m);});}
 if(R.ach)box.querySelector('.sch-rach').textContent=i18nT(SE('成就解鎖：「通學路守護者」','Achievement unlocked: "School Zone Guardian"'));
 const kb=box.querySelector('.sch-rkyt');kb.textContent=i18nT(SE('練危險預知（KYT）','Practice hazard prediction (KYT)'));kb.hidden=typeof window.__kyt17Open!=='function';kb.addEventListener('click',()=>{try{window.__kyt17Open('school');}catch(e){schLog(e,'kyt');}});}

/* ---------- 簡報頁（開始畫面）：ゾーン30 說明＋「這關會遇到」 ---------- */
const SCH_MEET=[[SE('小學生成群走','Groups of schoolkids'),SE('黃帽、書包；有人會突然回頭、跑起來','Yellow caps and school bags; someone may turn back or run')],[SE('從車子後面衝出','Darting out from behind a car'),SE('球先滾出來＝小孩就在後面','A ball first = a child right behind')],
 [SE('導護志工舉旗','Crossing guard with a flag'),SE('旗子舉起來＝有小朋友要過，停在停止線前（38 條）','Flag up = children about to cross: stop at the stop line (Art. 38)')],[SE('グリーンベルト','Green strip (グリーンベルト)'),SE('綠色路肩是行人走的，車輪不要壓上去','The green shoulder is for pedestrians; keep your wheels off')],
 [SE('時間限制標誌','Time-restricted signs'),SE('「歩行者専用 7-9」這種時段，車不能進','e.g. 歩行者専用 7-9: no cars during those hours')],[SE('ハンプ（減速丘）','Speed humps (ハンプ)'),SE('開太快會「咚」一下','Too fast and you\'ll feel a thump')]];
{const _ob=openBrief;openBrief=function(i){const r=_ob.apply(this,arguments);try{schBrief(LEVELS[i]);}catch(e){schLog(e,'brief');}return r;};}
function schBrief(lv){let box=$('schBrief');if(!schIs(lv)||state!=='brief'){if(box)box.hidden=true;return;}const sc=$('brScene');if(!sc)return;
 if(!box){box=gameEl('section','sch-brief',null,null);box.id='schBrief';sc.parentNode.insertBefore(box,sc.nextSibling);
  box.innerHTML='<div class="sch-bz"><img alt=""><p></p></div><h3></h3><ul></ul><p class="sch-bgoal"></p>';}
 box.hidden=false;box.querySelector('img').src=gameSignURL('limit30');box.querySelector('img').alt=i18nT(SE('速限 30（ゾーン30）','Speed limit 30 (ゾーン30)'));
 box.querySelector('.sch-bz p').textContent=i18nT(SE('沒有中央線的生活道路：2026 年 9 月 1 日起法定速限 30（原本 60）。有標誌照標誌。','Roads with no center line: the legal limit has been 30 since 1 Sep 2026 (was 60). Follow any posted sign.'));
 box.querySelector('h3').textContent=i18nT(SE('這關會遇到','What you\'ll meet'));const ul=box.querySelector('ul');ul.textContent='';for(const[a,b]of SCH_MEET){const li=gameEl('li','','<b></b><small></small>',ul);li.children[0].textContent=i18nT(a);li.children[1].textContent=i18nT(b);}
 box.querySelector('.sch-bgoal').textContent=i18nT(SE('目標：讓小朋友全部安全到家。看到「預兆」就先慢下來＝危險預知分數。','Goal: get every child home safely. Slow down at the first warning sign = hazard-prediction score.'));
 const go=$('brGo');if(go)go.textContent=i18nT(SE('開始（放學時段）','Start (after school)'));}
{const _sr=startRun;startRun=function(){const b=$('schBrief');if(b)b.hidden=true;return _sr.apply(this,arguments);};}

/* ---------- 樣式 ---------- */
(function(){const st=document.createElement('style');st.textContent=
 '.sch-hud{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:calc(env(safe-area-inset-top,0px) + 206px);z-index:7;display:grid;gap:5px;justify-items:end;pointer-events:none;max-width:46vw}'+
 '.sch-hud.land{right:auto;left:max(12px,env(safe-area-inset-left,0px));justify-items:start}.sch-hud.land .sch-kids,.sch-hud.land .sch-combo{justify-self:start}'+
 '.sch-meter{display:grid;grid-template-columns:auto auto;align-items:baseline;gap:2px 8px;padding:7px 10px 8px;border-radius:10px;background:rgba(10,16,23,.78);color:#fff;min-width:118px}'+
 '.sch-meter small{font-size:12px;color:#ffd84a;font-weight:700}.sch-meter b{font:800 20px/1 var(--body,system-ui);text-align:right}.sch-meter i{grid-column:1/-1;height:6px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden}'+
 '.sch-meter u{display:block;height:100%;background:#3fbf6f;transition:width .3s}.sch-hud.lo .sch-meter u{background:#f0a020}'+
 '.sch-kids{justify-self:end;padding:4px 9px;border-radius:8px;background:rgba(10,16,23,.7);color:#e8f4ec;font-size:12.5px;font-weight:700}'+
 '.sch-combo{justify-self:end;padding:4px 10px;border-radius:8px;background:#ffd84a;color:#111;font-weight:900;font-size:14px}.sch-combo.bump{animation:schBump .35s}'+
 '@keyframes schBump{0%{transform:scale(1.35)}100%{transform:scale(1)}}'+
 '.sch-rings{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden}.sch-ring{position:absolute;left:0;top:0;will-change:transform}'+
 '.sch-ring i{position:absolute;left:0;top:0;transform:translate(-50%,-50%);border-radius:50%;border:3px solid #ffd84a;box-shadow:0 0 0 2px rgba(0,0,0,.25)}'+
 '.sch-ring span{position:absolute;left:0;top:0;transform:translate(-50%,-100%) translateY(-34px);white-space:nowrap;padding:3px 8px;border-radius:7px;background:#ffd84a;color:#111;font-size:12.5px;font-weight:800}'+
 '.sch-ring.dn span{transform:translate(-50%,0) translateY(34px)}.sch-go i{border-color:#3fbf6f}.sch-go span,.sch-rA span{background:#3fbf6f;color:#fff}.sch-rA i{border-color:#3fbf6f}.sch-rB i{border-color:#f0b020}.sch-rB span{background:#f0b020}.sch-rC i{border-color:#ff5b4f}.sch-rC span{background:#ff5b4f;color:#fff}'+
 '.sch-pops{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 30%);transform:translateX(-50%);z-index:8;pointer-events:none;display:grid;justify-items:center;gap:4px}'+
 '.sch-pop{padding:6px 16px;border-radius:999px;font-weight:900;font-size:19px;color:#111;background:#ffd84a;animation:schPop 1.5s forwards;box-shadow:0 4px 14px rgba(0,0,0,.3)}.sch-pop.sch-a{background:#3fbf6f;color:#fff}.sch-pop.sch-c{background:#ff5b4f;color:#fff}.sch-pop.sch-h{background:#fff;color:#1d6b3a}'+
 '@keyframes schPop{0%{opacity:0;transform:translateY(10px) scale(.9)}12%{opacity:1;transform:none}75%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}'+
 '.sch-qz{position:absolute;inset:0;z-index:45;display:flex;align-items:flex-start;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 70px) 14px 14px;background:rgba(5,9,14,.38)}.sch-qz[hidden]{display:none}'+
 '.sch-qcard{width:min(520px,100%);background:#141c26;color:#fff;border-radius:16px;padding:14px 16px 16px;box-shadow:0 10px 30px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.12)}'+
 '.sch-qtag{font-size:12px;font-weight:800;color:#ffd84a;letter-spacing:.06em}.sch-qrow{display:flex;gap:12px;align-items:center;margin:8px 0 12px}.sch-qrow img{width:78px;height:auto;flex:none;background:#fff;border-radius:8px;padding:4px}'+
 '.sch-qq{margin:0;font-size:17px;font-weight:700;line-height:1.5}.sch-qbtn{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sch-qbtn .btn{min-height:52px;font-size:18px;font-weight:800}'+
 '.sch-qbtn .btn.sch-ok{background:#2fa04f;color:#fff;border-color:#2fa04f}.sch-qbtn .btn.sch-ng{background:#c33;color:#fff;border-color:#c33}.sch-qexp{margin:12px 0 8px;font-size:15px;line-height:1.6}.sch-qexp.ok{color:#9ee6b4}.sch-qexp.ng{color:#ffb3a8}.sch-qgo{width:100%;min-height:48px}'+
 '#result.u13-fold #schRes{display:grid!important}#result #schRes[hidden]{display:none!important}.sch-res{margin:10px 0;display:grid;gap:10px}.sch-rhead{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center}.sch-rsc{font-size:22px;font-weight:900}.sch-stars{color:#ffd84a;font-size:18px;letter-spacing:2px}.sch-rcombo{color:var(--muted,#9aa);font-size:13px}'+
 '.sch-rkids{padding:6px 10px;border-radius:8px;background:rgba(255,255,255,.08);font-weight:700;font-size:14px}.sch-rkids.all{background:#1f5e37;color:#d9ffe6}.sch-res h3{margin:4px 0 0;font-size:15px}'+
 '.sch-rlist{list-style:none;margin:0;padding:0;display:grid;gap:6px}.sch-rlist li{display:grid;grid-template-columns:auto 1fr;gap:0 10px;align-items:center;padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.06)}'+
 '.sch-rlist em{grid-row:1/3;font-style:normal;font-weight:800;font-size:12.5px;padding:4px 8px;border-radius:7px;background:#2fa04f;color:#fff}.sch-rB em{background:#e0a400!important;color:#111!important}.sch-rC em{background:#d6453b!important}'+
 '.sch-rlist b{font-size:14.5px}.sch-rlist small{color:var(--muted,#9aa);font-size:12.5px}'+
 '.sch-rbetter{padding:10px 12px;border-radius:12px;border:1px solid #c9a21a;background:rgba(201,162,26,.1)}.sch-rbetter b{color:#ffd84a}.sch-rbetter p{margin:6px 0 8px;font-size:14px;line-height:1.6}.sch-rach{padding:10px 12px;border-radius:12px;background:#1f5e37;color:#d9ffe6;font-weight:800}'+
 '.sch-ract{display:flex;gap:8px;flex-wrap:wrap}.sch-ract .btn{min-height:44px}'+
 '.sch-brief{margin:10px 0;display:grid;gap:8px}.sch-bz{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05)}.sch-bz img{width:56px;height:56px;flex:none}.sch-bz p{margin:0;font-size:14px;line-height:1.55}'+
 '.sch-brief h3{margin:2px 0;font-size:15px}.sch-brief ul{margin:0;padding-left:18px;display:grid;gap:4px}.sch-brief li b{display:block;font-size:14px}.sch-brief li small{color:var(--muted,#9aa);font-size:12.5px}.sch-bgoal{margin:0;padding:8px 10px;border-radius:10px;border:1px solid #8a6d10;background:rgba(201,162,26,.12);font-size:13.5px}'+
 '@media (orientation:landscape) and (max-height:560px){.sch-meter{padding:4px 9px 5px}.sch-meter b{font-size:17px}.sch-kids{font-size:12px;padding:3px 8px}.sch-combo{font-size:13px;padding:3px 9px}.sch-qz{padding-top:calc(env(safe-area-inset-top,0px) + 10px)}.sch-qcard{width:min(640px,100%);padding:10px 14px}.sch-qrow{margin:4px 0 8px}.sch-qrow img{width:62px}.sch-qq{font-size:15.5px}.sch-qbtn .btn{min-height:44px}.sch-qexp{margin:8px 0 6px;font-size:13.5px;line-height:1.45}.sch-qgo{min-height:44px}}';
 document.head.appendChild(st);})();

/* ---------- 手機、語音用的短句（18 字內；沒有登記的會自動截，主詞可能不見） ---------- */
try{GSHORT.push([/^前方小學生成群/,SE('小學生成群：先放慢','Group of kids: slow down')],[/^球從停著的車/,SE('球！後面一定有小孩','A ball! A child will follow')],[/^看カーブミラー/,SE('鏡子裡有腳踏車：準備停','Bike in the mirror: get ready to stop')],
 [/^對向來車：窄路會車/,SE('會車：靠左、20 以下','Oncoming car: keep left, 20 or less')],[/^學校門口：導護志工/,SE('導護志工舉旗：準備停','Guard\'s flag is up: get ready to stop')],[/^右邊的高齡者/,SE('高齡者要過馬路：等走完','Elderly person crossing: wait')],
 [/^停在停止線前 ✓/,SE('旗子放下了：看左右再走','Flag down: look both ways, then go')],[/^斑馬線上有人一定要停/,SE('斑馬線有人：一定要停','People on the crosswalk: you must stop')],[/^小朋友旁邊要慢行/,SE('小朋友旁邊：慢行或停下','Next to kids: slow down or stop')],
 [/^小朋友全部安全到家了/,SE('小朋友全部到家了！','Every child is home!')],[/^咚！ハンプ/,SE('咚！目標 20 以下','Thump! Aim for 20 or less')],[/^教練：看到預兆/,SE('教練：有預兆，先鬆油門','Coach: warning sign, ease off')],[/^教練：高齡者在過馬路/,SE('教練：停下來等他走完','Coach: stop until they finish')],
 [/^教練：有小朋友在路面上/,SE('教練：路上有人，停下來','Coach: someone on the road, stop')],[/^教練：對向來車/,SE('教練：靠左、20 以下','Coach: keep left, 20 or less')],[/^教練：對向車很近/,SE('教練：停下來讓它先過','Coach: stop and let it pass')],[/^教練：導護志工舉旗/,SE('教練：停止線前等小朋友','Coach: wait at the line for the kids')],
 [/^教練：カーブミラー/,SE('教練：轉角前停，等它過','Coach: stop before the corner')],[/^教練：轉角前先放慢/,SE('教練：轉角前放慢到 12','Coach: slow to 12 for the corner')],[/^教練：兩邊都有人/,SE('教練：10 以下慢慢過','Coach: creep past below 10')],
 [/^教練：看標誌下面的時間：「7-9」/,SE('教練：7-9 是早上，可以進','Coach: 7-9 is the morning: OK to enter')],[/^教練：看標誌下面的時間：「14-16」/,SE('教練：14-16 現在不能進','Coach: 14-16: no entry now')]);}catch(e){schLog(e,'short');}
/* ---------- 英文 ---------- */
i18n17o('SCH',SCH_EN);try{if(typeof I18N!=='undefined'&&I18N){I18N.pats=null;if(I18N.memo)I18N.memo.clear();}}catch(e){}
try{if(window.__dojo)window.__dojo.sch17={SCH,SCH_KEY,SCH_HZ,SCH_Q,schScore,schLayout,schNewSt,answer:i=>schQzAnswer(i),go:()=>schQzGo(),frz:()=>SCH.frz,res:()=>SCH.res,
 seed:v=>{SCH.seedNext=v;},anchor:k=>{const S=L&&L._st&&L._st.sch;const v=S&&schAnchor(S,k);return v?{x:v.x,y:v.y,z:v.z}:null;}};}catch(e){}
/* ===== [1.7-SCH] end ===== */
