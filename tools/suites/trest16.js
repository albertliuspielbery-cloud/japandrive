// [1.6-REST] 超商休息小任務、夏天無限自駕路店家入口、停車場／NPC 輪子合併
// 用法（App 打包，先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/trest16.js；ONLY=summer,rest,perf；HQS=off,on
//   summer：夏天無限自駕路（種子 3003）便利商店／加油站入口：護欄斷口＝碰撞斷口（開口裡不是牆、兩端外 0.5 m 是牆）、停車場那側護欄往外推；
//           從車道開進停車場停好（不衝出路面、不撞、不違規）；直直撞店面會被擋（N5 盒子）；開口地面平（離路面 ≤5 cm）；
//           ghost：停車場裡地面上 0.6～1.0 m 看得到的東西都有碰撞盒；冬天無限雪路不受影響（沒有夏天開口）
//   rest：夏天無限路＋冬天輕井澤：開一段時間後提醒（車格找得到、平、沒有盒子）、停進黃框 3 秒＝完成、講評加一句、第一次有成就；開過頭不扣分、再提醒一次；英文翻得出來
//   perf：停車場關（標準／高畫質）小方塊、牌子合併：同一幀合併／原本像素完全相同、draw call 變少、N5 碰撞盒跟關掉合併時一樣；
//         標準畫質 NPC 輪子：同一幀合併／原本像素差異（輪子轉了一個角度）、draw call 每台少 3、高畫質不動、教練示範車不合併
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':JSON.stringify(info).slice(0,700));};
const ONLY=(process.env.ONLY||'summer,route,rest,perf').split(','),want=k=>ONLY.includes(k),HQS=(process.env.HQS||'off,on').split(',');
const INIT=(season,hq)=>`window.__R16KEEP=1;window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season,tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');localStorage.removeItem('snowdojo.rest16');}`;
// 頁面共用：開關、找路、開車
const LIB=`window.__r16=(()=>{const D=window.__dojo,E=window.__ev;const c=D.sim,place=E('placeSim'),posAt=E('posAt'),locate=E('locate');
 const wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
 const quiet=()=>{try{for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}}catch(e){}try{const st=D.L()._st;if(st&&st.npc)for(const n of st.npc)n.hide=true;}catch(e){}try{E('if(GT.truck){GT.truck.active=false;if(GT.truck.obj)GT.truck.obj.visible=false;}');}catch(e){}try{E('G23.ev.length=0;g23RmAll()');}catch(e){}try{E('G24T.next=1e9;if(G24T.car){G24T.car.active=false;if(G24T.car.obj)G24T.car.obj.visible=false;}');}catch(e){}};
 const start=(key,seed)=>{const i=D.LEVELS.findIndex(l=>l.key===key);if(seed)E('endlessSeedNext='+seed);D.openBrief(i);if(seed)E('endlessSeedNext='+seed);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});quiet();};
 let ssg=null;const steerSign=()=>{if(ssg!=null)return ssg;place(100,0,0,8/3.6);for(let i=0;i<40;i++)D.runFrame(1/60,{thr:0,brk:0,steer:.5});ssg=c.d>0?1:-1;return ssg;};
 const pend=()=>(D.L()._st&&D.L()._st.pend)?D.L()._st.pend.reason:null;
 const path=(W,maxT)=>{const sg=steerSign();let t=0,w=0,i=0,stopT=0,crash=null;while(t<maxT&&D.state()==='run'&&i<W.length){const P=W[i],dp=wrap(c.psi-c.roadH),want=Math.atan2(P[1]-c.d,P[0]-c.s),e=wrap(want-dp),v=c.speed*3.6,dist=Math.hypot(P[0]-c.s,P[1]-c.d);
   let thr=v<(P[3]||8)?(t>1.5&&v<3?.5:.28):0,brk=v>(P[3]||8)+3?.3:0;if(P[2]&&dist<1.2){thr=0;brk=.8;if(v<.5){stopT+=1/60;if(stopT>.8){i++;stopT=0;}}}else if(!P[2]&&dist<1.5)i++;
   D.runFrame(1/60,{thr,brk,steer:Math.max(-1,Math.min(1,sg*e*2.2))});t+=1/60;if(((t*60)|0)%30===0)quiet();/* 車流會再生成（路線關後方來車）：一直清掉 */if(c.onWall)w++;if(c.crashKind&&!crash)crash=c.crashKind;}
  return{t:+t.toFixed(1),i,n:W.length,wall:w,crash,d:+c.d.toFixed(2),s:+c.s.toFixed(1),state:D.state(),pend:pend()};};
 return{D,E,c,place,posAt,locate,wrap,start,quiet,path,pend,steerSign};})();`;
// [1.9.2] 後面加 ;0：不要把整包（裡面有整個 __dojo）傳回來。1.9.1 就要傳 24 秒，選單空檔先建好車之後更大、傳不回來，
//   Playwright 會說成「Execution context was destroyed… navigation」——頁面其實沒有重新載入
const lib=async pg=>{for(let k=0;k<6;k++){try{await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await pg.waitForTimeout(1500);await pg.evaluate(LIB+';0');return;}catch(e){console.log('lib retry',String(e).slice(0,200));await pg.waitForTimeout(3000);}}throw new Error('lib');};
(async()=>{const errs=[];
 // ================= summer =================
 // route：非冬季熱門路線（沖繩、九州、富士、京都、日光2）同一套檢查；季節設定冬天也一樣（路線的季節是固定的）
 const JOBS=[];if(want('summer'))for(const hq of HQS)JOBS.push({K:'endless',SEED:3003,hq,sea:'other',t:'summer-'+hq});
 if(want('route'))for(const hq of HQS)for(const K of(process.env.RLV||'okinawa,kyushu,fuji,kyoto,nikko2').split(','))JOBS.push({K,SEED:0,hq,sea:'winter',t:'route-'+K+'-'+hq});
 for(const J of JOBS){const hq=J.hq;const P=await open(430,932,1,{init:INIT(J.sea,hq)});errs.push(...P.errs);await lib(P.pg);await P.pg.evaluate(h=>window.__ev('hqSetLevel')(h),hq);
  try{const r=await P.pg.evaluate(async([K,SEED])=>{const {D,E,c,place,posAt,locate,start:start0,path,pend}=window.__r16;const start=()=>start0(K,SEED);D.manual=true;start();window.__r16.steerSign();
   const R=D.rest16.R16,wallAt=E('wallAt'),WA=E('WA'),N5=E('N5'),THREE=window.THREE,out={hq:E('hqLevel()'),sum:!!D.L()._sum23,gaps:R.gaps.length,kinds:R.gaps.map(g=>(g.typ||'')+g.k+(g.urb?'U':'R')+(g.sd>0?'L':'R')+Math.round(g.s)),skip:R.skip,err:R.err,g:[]};
   D.runFrame(1/60,{thr:0,brk:1,steer:0});
   for(const g of R.gaps){const G={k:g.k,s:Math.round(g.s),sd:g.sd},sd=g.sd,cm=(g.c[0]+g.c[1])/2;
    // 斷口＝碰撞斷口：開口裡 |d| 4.5／6 不是牆；兩端外 0.5 m、|d| 4.4 是牆（車在路上時往路推）
    place(cm,sd*1.5,0,0);const W=(s,d)=>{const w=wallAt(s,d);return w?{p:+WA.p.toFixed(2),sgn:WA.sgn,ax:WA.ax}:false;};
    G.open=[W(cm,sd*4.5),W(g.c[0]+.4,sd*4.5),W(g.c[1]-.4,sd*4.5),W(cm,sd*6)];G.ends=[W(g.c[0]-.5,sd*4.4),W(g.c[1]+.5,sd*4.4)];G.far=[W(g.c[0]-2,sd*4.4),W(g.c[1]+2,sd*4.4)];
    // 畫的護欄：開口裡沒有護欄網格（往下打射線：|d| 4.2／4.3、離地 0.4～1.0 m 沒有東西）、兩端外 1 m 有
    // 停車場那側：車在停車場裡，護欄帶裡的點往外推
    place(g.c[0]-2.5>g.p[0]?g.c[0]-2.5:cm,sd*7,sd*Math.PI/2,0);G.behind=g.c[0]-2.5>g.p[0]?W(g.c[0]-2.5,sd*((g.railD||4.3)+.3)):'nop';
    // 地面：開口與停車場（|d| 4～lotD−1）離路面 ≤5 cm（往下打射線量地形）
    const terr=[];E('world').traverse(o=>{if(o.isMesh&&o.material===E('MAT').terrain&&o.visible)terr.push(o);});const rc=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0);let fmax=0,fmin=0;
    for(let s=g.p[0]+.5;s<=g.p[1]-.5;s+=1)for(let d=4.2;d<=g.lotD-1;d+=.8){if(g.walk&&d<8.05&&(s<g.c[0]||s>g.c[1]))continue;/* 小鎮：入口以外的人行道照舊（比路面高，到 8 m 坡腳） */const p=posAt(s,sd*d);rc.set(new THREE.Vector3(p.x,p.y+5,p.z),dn);const h=rc.intersectObjects(terr,false)[0];if(!h)continue;const dy=h.point.y-p.y;if(dy>fmax)G.fat=[+(s-g.s).toFixed(1),+d.toFixed(1),g.walk,g.c.map(x=>+(x-g.s).toFixed(1))];fmax=Math.max(fmax,dy);fmin=Math.min(fmin,dy);}
    G.floor=[+fmin.toFixed(3),+fmax.toFixed(3)];G.walk=!!g.walk;
    // 開進去停好
    start();const st0=E('GRU').v.length;let dIn=Math.min(9.5,g.lotD-2.5),ci=cm;{const hit=E('r16Hit');let best=-1;for(const x of[0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3,3.5,-3.5,4,-4]){const s1=cm+x;if(s1<g.c[0]+1.4||s1>g.c[1]-1.4)continue;let d=4;for(;d<=g.lotD;d+=.25){const q=posAt(s1,sd*d);if(hit(q.x,q.z,s1,1.0))break;}const dd=Math.min(9.5,g.lotD-2.5,d-2.7);if(dd>best+.3){best=dd;ci=s1;}}if(best>=6)dIn=best;}   /* 停著的車、招牌桿：找一條空的路線開進去 */
    G.ci=+(ci-cm).toFixed(1);place(Math.max(2,ci-40),1.5,0,25/3.6);const pin=path([[Math.max(4,ci-12),1.5,0,20],[Math.max(5,ci-5),1.2,0,12],[ci-1,sd*2.5,0,10],[ci,sd*6,0,7],[ci+.3,sd*dIn,1,6]],25);
    for(let i=0;i<90&&D.state()==='run';i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});pin.after={state:D.state(),pend:pend(),d:+c.d.toFixed(2)};pin.viol=E('GRU').v.slice(st0).map(x=>x.k);pin.ci=G.ci;G.pin=pin;
    // 撞店面（便利商店 |d| 12、加油站：加油島 |d| 15.5）：直直往裡開 8 km/h
    start();const fd=g.bld,r16Hit=E('r16Hit');let ss=g.s+sd*g.bs;for(const x of[0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3,3.5,-3.5,4,-4,4.5,-4.5]){const s1=g.s+sd*(g.bs+x);let free=true;for(let d=fd-7;d<=fd-1.5;d+=.5){const q=posAt(s1,sd*d);if(r16Hit(q.x,q.z,s1,.95)){free=false;break;}}if(free){ss=s1;break;}}place(ss,sd*(fd-4.5),sd*Math.PI/2,8/3.6);let mx=0;for(let i=0;i<150&&D.state()==='run';i++){D.runFrame(1/60,{thr:.25,brk:0,steer:0});mx=Math.max(mx,Math.abs(c.d));}
    G.bld={fd,ss:+(ss-g.s).toFixed(1),maxD:+mx.toFixed(2),state:D.state(),pend:pend()};
    out.g.push(G);}
   // ghost：停車場裡（s∈p、|d| 4.6～lotD+2）地面上 0.6～1.0 m 看得到的東西要有碰撞盒
   start();D.runFrame(1/60,{thr:0,brk:1,steer:0});E('world').updateMatrixWorld(true);
   const MAT=E('MAT'),inB=(B,x,z,m)=>{const dx=x-B.x,dz=z-B.z;return Math.abs(dx*B.fx+dz*B.fz)<=B.hl+m&&Math.abs(dx*B.lx+dz*B.lz)<=B.hw+m;};
   const SNG=E('SNG'),sngBoxOn=E('sngBoxOn');const covered=(x,z,s)=>{for(let k=Math.floor((s-3)/10);k<=Math.floor((s+3)/10);k++){for(const B of (N5.statB&&N5.statB.get(k))||[])if(inB(B,x,z,.2))return true;if(SNG.w===E('world'))for(const B of SNG.bk.get(k)||[])if(sngBoxOn(B)&&inB(B,x,z,.2))return true;}return false;};
   const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};const meshes=[];
   E('world').traverse(o=>{if(!(o.isMesh||o.isInstancedMesh)||!o.geometry||!o.geometry.attributes.position||o.isSprite)return;const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||m===MAT.terrain||m===MAT.road||m===MAT.roadGloss||m===MAT.roadWet||m.depthWrite===false||(m.transparent&&m.opacity<.5)||!vis(o)||o.layers.mask===(1<<31))return;meshes.push(o);});
   const A=new THREE.Vector3(),B2=new THREE.Vector3(),C=new THREE.Vector3(),M=new THREE.Matrix4();const unc=[];let solid=0,TAG='';
   for(const g of R.gaps){const sd=g.sd,mid=Math.round(g.s),pc=posAt(mid,sd*10),Rr=(g.p[1]-g.p[0])/2+14,seen=new Set();
    const tri=(a,b,c2)=>{const P=[a,b,c2].map(v=>{const l=locate(v.x,v.z,mid);return[l.s,l.d*sd,v.y-l.y];});if(Math.max(P[0][1],P[1][1],P[2][1])<4.6||Math.min(P[0][1],P[1][1],P[2][1])>g.lotD+2||Math.max(P[0][0],P[1][0],P[2][0])<g.p[0]||Math.min(P[0][0],P[1][0],P[2][0])>g.p[1])return;
     if(Math.max(P[0][2],P[1][2],P[2][2])<.6||Math.min(P[0][2],P[1][2],P[2][2])>1.0)return;const e=Math.max(Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),Math.hypot(P[2][0]-P[0][0],P[2][1]-P[0][1]),Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]),Math.abs(P[1][2]-P[0][2])*2,Math.abs(P[2][2]-P[0][2])*2),n=Math.min(40,Math.max(1,Math.ceil(e/.15)));
     for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v,s=P[0][0]*w+P[1][0]*u+P[2][0]*v,d=P[0][1]*w+P[1][1]*u+P[2][1]*v,y=P[0][2]*w+P[1][2]*u+P[2][2]*v;if(d<4.6||d>g.lotD+2||s<g.p[0]||s>g.p[1]||y<.6||y>1.0)continue;
      const k=Math.round(s*4)+':'+Math.round(d*4);if(seen.has(k))continue;seen.add(k);solid++;const p=posAt(s,sd*d);if(!covered(p.x,p.z,s))unc.push([g.k,+s.toFixed(1),+d.toFixed(1),+y.toFixed(2),TAG]);}};
    for(const o of meshes){const geo=o.geometry,Pp=geo.attributes.position,I=geo.index,dr=geo.drawRange,nt=Math.min(I?I.count/3:Pp.count/3,isFinite(dr.count)?Math.floor((dr.start+dr.count)/3):1e9);/* 畫質分級只畫前段 */{let pth='';for(let q=o,k=0;q&&k<3;q=q.parent,k++)pth+='<'+q.type+Object.keys(q.userData||{}).join('.');TAG=pth+':'+(o.material.type||'')+':'+Pp.count;}
     const doT=mw=>{for(let t=0;t<nt;t++){const ia=I?I.getX(t*3):t*3,ib=I?I.getX(t*3+1):t*3+1,ic=I?I.getX(t*3+2):t*3+2;A.fromBufferAttribute(Pp,ia).applyMatrix4(mw);B2.fromBufferAttribute(Pp,ib).applyMatrix4(mw);C.fromBufferAttribute(Pp,ic).applyMatrix4(mw);
       if((A.x-pc.x)**2+(A.z-pc.z)**2>Rr*Rr&&(B2.x-pc.x)**2+(B2.z-pc.z)**2>Rr*Rr&&(C.x-pc.x)**2+(C.z-pc.z)**2>Rr*Rr)continue;tri(A,B2,C);}};
     if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);if(M.elements[0]===0&&M.elements[5]===0)continue;M.premultiply(o.matrixWorld);const q=new THREE.Vector3().setFromMatrixPosition(M);if((q.x-pc.x)**2+(q.z-pc.z)**2>(Rr+8)**2)continue;doT(M);}}
     else{if(!geo.boundingSphere)geo.computeBoundingSphere();const cc=geo.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);if((cc.x-pc.x)**2+(cc.z-pc.z)**2>(geo.boundingSphere.radius+Rr)**2)continue;doT(o.matrixWorld);}}}
   out.ghost={solid,unc:unc.length,ex:unc.slice(0,6)};
   // 冬天無限雪路：沒有夏天開口
   E('settings').season='winter';try{E('g19SeasonSet')('winter');}catch(e){}if(K==='endless'){start();out.winter={sum:!!D.L()._sum23,gaps:R.gaps.length};}else{start0('karuizawa',0);out.winter={sum:false,gaps:R.gaps.length};}
   return out;},[J.K,J.SEED]);
   const t=J.t;ok(t+' gaps',(J.K==='endless'?r.sum&&r.gaps>=4:r.gaps>=1)&&r.err===0,{gaps:r.gaps,kinds:r.kinds,err:r.err,skip:r.skip});
   for(const G of r.g){const n=`${t} ${G.k}@${G.s}`;
    ok(n+' open',G.open.every(x=>x===false)&&G.ends.every(x=>!!x)&&G.far.every(x=>x&&x.sgn===G.sd&&x.ax===0),{open:G.open,ends:G.ends,far:G.far});
    ok(n+' behind',G.behind==='nop'||(G.behind&&G.behind.sgn===-G.sd),G.behind);
    ok(n+' floor',G.floor[1]<=(G.walk?.08:.05)&&G.floor[0]>=-.05,[G.floor,G.fat]);   /* 小鎮入口：切下げ後的人行道 ≤5 cm＋兩端坡 */
    ok(n+' drive-in',G.pin.i===G.pin.n&&!G.pin.crash&&G.pin.state==='run'&&!G.pin.pend&&G.pin.after.state==='run'&&!G.pin.after.pend&&!G.pin.viol.length,G.pin);
    ok(n+' building',G.bld.maxD<G.bld.fd-1.2&&G.bld.state==='run',G.bld);}
   ok(t+' ghost',r.ghost.unc===0&&r.ghost.solid>0,r.ghost);
   ok(t+' winter-none',!r.winter.sum&&r.winter.gaps===0,r.winter);
  }catch(e){ok(J.t+' run',false,String(e).slice(0,300));}finally{await P.br.close();}}
 // ================= rest =================
 if(want('rest')){const P=await open(430,932,1,{init:INIT('other','off')});errs.push(...P.errs);await lib(P.pg);
  try{const r=await P.pg.evaluate(async()=>{const {D,E,c,place,start,pend}=window.__r16;D.manual=true;const R=D.rest16.R16,out={};const coachT=()=>E('coachText')||'';const hanEN=t=>{const x=E('I18N_EN')[t]||E('i18nPat')(t)||t;return /[\u4e00-\u9fff]/.test(x)?'HAN:'+x:x;};
   const run=(key,seed,season)=>{E('settings').season=season;try{E('g19SeasonSet')(season);}catch(e){}start(key,seed);R.T0e=0;R.T0r=0;const o={key,gaps:E('SNG').gaps.filter(g=>g.lotD&&!g.noch&&(g.k==='konbini'||g.k==='store')).length};
    const tg=E('SNG').gaps.filter(g=>g.lotD&&!g.noch&&(g.k==='konbini'||g.k==='store'))[0];if(!tg){o.none=true;return o;}const cm=(tg.c[0]+tg.c[1])/2;
    place(cm-400,1.5,0,0);const v0=E('GRU').v.length;let said='';for(let i=0;i<150;i++){D.runFrame(1/60,{thr:0,brk:1,steer:0});if(R.run.tgt&&!said)said=R.lastSay||'';if(said&&i>20)break;}
    const T=R.run.tgt;const dbg=()=>({state:D.state(),t:+E('stats.t').toFixed(2),off:R.run.offers,next:R.run.next,tried:R.run.tried?R.run.tried.size:0,pend:pend(),lvOk:R.run.lv===D.L(),s:+c.s.toFixed(1),gaps:E('SNG').gaps.length});o.offer={dbg:dbg(),said,en:said?hanEN(said):null,tgt:!!T,k:T&&T.g.k,sd:T&&T.g.sd,st:R.stall,mesh:!!(R.mesh&&R.mesh.parent)};if(!T)return o;
    // 車格：四角不在盒子裡、地面平
    const g=T.g,st=T.st;o.stallOk=[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].every(([a,b])=>{const s=st.sc+a*1.25,ad=st.dc+b*2.5;const p=E('posAt')(s,ad*g.sd);return !E('r16Hit')(p.x,p.z,s,0)&&(g.tab?E('sngH')(g,s,ad)<.3:true);});
    // 停進黃框（車頭朝店）3.5 秒
    place(st.sc,g.sd*st.dc,g.sd*Math.PI/2,0);let n=0;for(;n<240&&!R.run.done&&D.state()==='run';n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
    o.done={done:R.run.done,t:+(n/60).toFixed(2),ach:R.run.ach,said:R.lastSay,en:hanEN(R.lastSay),shown:coachT(),state:D.state(),pend:pend(),viol:E('GRU').v.slice(v0).map(x=>x.k).filter(k=>/^lot|left/.test(k))};
    const lv=D.L(),ev=lv.evaluate(lv._st,lv);o.lines=(ev&&ev.lines||[]).filter(x=>/休息|成就/.test(x));o.linesEN=o.lines.map(hanEN);
    // 第二次：倒車入格（車頭朝路）也算；沒有成就
    start(key,seed);R.T0e=0;R.T0r=0;place(cm-400,1.5,0,0);for(let i=0;i<150&&!R.run.tgt;i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const T2=R.run.tgt;
    if(T2){place(T2.st.sc,T2.g.sd*T2.st.dc,-T2.g.sd*Math.PI/2,0);let k=0;for(;k<240&&!R.run.done;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});o.rev={done:R.run.done,ach:R.run.ach,t:+(k/60).toFixed(2)};}else o.rev={none:dbg()};
    // 開過頭：不扣分、再提醒一次（最多 2 次）
    start(key,seed);R.T0e=0;R.T0r=0;place(cm-400,1.5,0,0);for(let i=0;i<150&&!R.run.tgt;i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const v1=E('GRU').v.length;const off1=R.run.offers;
    place(R.run.tgt?R.run.tgt.g.p[1]+30:cm+40,1.5,0,0);for(let i=0;i<5;i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});o.miss={offers0:off1,tgtAfter:!!R.run.tgt,said:coachT(),viol:E('GRU').v.length-v1,mesh:!!(R.mesh&&R.mesh.parent)};
    return o;};
   out.sum=run('endless',3003,'other');out.win=run('karuizawa',0,'winter');out.rt=run('kyushu',0,'winter');   /* 非冬季熱門路線（九州，右側便利商店）*/
   // 時間還沒到不提醒
   start('karuizawa');R.T0r=90;const tg=E('SNG').gaps.find(g=>g.lotD&&!g.noch&&g.k==='konbini');if(tg){place((tg.c[0]+tg.c[1])/2-400,1.5,0,0);for(let i=0;i<150;i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});out.early={tgt:!!R.run.tgt,t:E('stats.t')};}
   return out;});
   for(const k of['sum','win','rt']){const o=r[k],t='rest-'+k;if(o.none){ok(t+' has-lot',false,o);continue;}
    ok(t+' offer',o.offer.tgt&&o.offer.mesh&&/休息/.test(o.offer.said)&&!/^HAN/.test(o.offer.en||'HAN'),o.offer);
    ok(t+' stall',o.stallOk,o.offer.st);
    ok(t+' done',o.done.done&&o.done.t>=2.9&&o.done.t<=3.6&&o.done.ach===(k==='sum')&&o.done.state==='run'&&!o.done.pend&&!o.done.viol.length&&!/^HAN/.test(o.done.en),o.done);
    ok(t+' result-line',o.lines.length===(k==='sum'?2:1)&&o.linesEN.every(x=>!/^HAN/.test(x)),{lines:o.lines,en:o.linesEN});
    ok(t+' reverse-in',o.rev&&o.rev.done&&!o.rev.ach,o.rev);
    ok(t+' missed',o.miss.offers0===1&&!o.miss.tgtAfter&&o.miss.viol===0&&!o.miss.mesh,o.miss);}
   ok('rest-not-early',r.early&&!r.early.tgt,r.early);
  }catch(e){ok('rest run',false,String(e).slice(0,300));}finally{await P.br.close();}}
 // ================= perf =================
 if(want('perf'))for(const hq of HQS){const P=await open(430,932,1,{init:INIT('winter',hq)});errs.push(...P.errs);await lib(P.pg);await P.pg.evaluate(h=>window.__ev('hqSetLevel')(h),hq);
  try{const r=await P.pg.evaluate(async()=>{const {D,E,start}=window.__r16;D.manual=true;const R=D.rest16.R16,raf=()=>new Promise(r=>requestAnimationFrame(r)),out={hq:E('hqLevel()')};
   const Rd=E('renderer'),gl=Rd.getContext(),sc=E('scene'),cam=E('camera');const rd=()=>{const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);return px;};
   let RC=null;try{RC=E('HQ2.R');}catch(e){}
   let T0=null;const shot=()=>{const busy=RC&&RC.busy,pn=performance.now;if(RC)RC.busy=true;if(T0==null)T0=pn.call(performance);performance.now=()=>T0;Rd.shadowMap.needsUpdate=true;try{Rd.info.autoReset=false;Rd.info.reset();E('_visRender')(sc,cam);const calls=Rd.info.render.calls;Rd.info.autoReset=true;return{calls,px:rd()};}finally{performance.now=pn;if(RC)RC.busy=busy;}};
   // 1.6 整合（測試不穩修正）：畫圖當下用真實時間更新的動畫（例：n4DeerTick 掛在 onBeforeRender、用 performance.now 算 dt）會讓同一狀態連畫兩次就差 3～19 個像素；
   // 比較用的兩張圖都把 performance.now 固定在同一個值，動畫不動；陰影圖每張都重畫（高畫質／省電 tier 隔幀才更新，會不會剛好在比較中間更新看時機），只剩合併與否的差別
   const cmp=(a,b)=>{let n=0,mx=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);if(d){n++;if(d>mx)mx=d;}}return{n,mx};};
   const boxes=()=>{E('n5StatBuild')();return E('N5').stat.map(B=>[B.x.toFixed(3),B.z.toFixed(3),B.hl.toFixed(3),B.hw.toFixed(3)].join(',')).sort().join('|');};
   // 停車場關
   const pk=D.LEVELS.findIndex(l=>l.key==='park');window.__seed(5);D.startLevel(pk);for(let n=0;n<10;n++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await raf();}
   out.merge={n:R.merge.n,from:R.merge.from};const bOn=boxes();
   const views=[[214,2,6,-1.5],[250,-6,9,0],[7,6,6,-1]];out.park=[];
   for(const[s,lat,h,back]of views){D.teleport(Math.max(2,s-12),0);for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const p=E('posAt')(s+back-10,lat),q=E('posAt')(s,0);D.camHook=cm=>{cm.position.set(p.x,p.y+h,p.z);cm.lookAt(q.x,q.y+1,q.z);};await raf();await raf();
    const a=shot();for(const x of R.merge.list){x.mm.visible=false;for(const o of x.list)o.layers.set(0);}const b=shot();for(const x of R.merge.list){x.mm.visible=true;for(const o of x.list)o.layers.set(31);}
    out.park.push({s,callsMerged:a.calls,callsOrig:b.calls,diff:cmp(a.px,b.px)});}
   D.camHook=null;
   // 關掉合併重建：N5 碰撞盒一樣
   R.on=false;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));window.__seed(5);D.startLevel(pk);for(let n=0;n<3;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const bOff=boxes();out.boxesSame=bOn===bOff;out.boxN=bOn.split('|').length;out.mergeOff=R.merge.n;R.on=true;
   // NPC 輪子（停車場關有停著的車；再加富士的路線車）
   const wh=[];D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));window.__seed(5);D.startLevel(pk);for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   sc.traverse(o=>{if(o.userData&&o.userData.r16w)wh.push(o);});out.wheelCars=wh.length;
   if(wh.length){D.teleport(240,0);for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
    for(const o of wh){o.userData.r16w.dummy.rotation.x=1.234;}const visw=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};const o0=wh.find(visw)||wh[0],pp=new window.THREE.Vector3();o0.getWorldPosition(pp);
    D.camHook=cm=>{cm.position.set(pp.x+4,pp.y+1.2,pp.z+3);cm.lookAt(pp.x,pp.y+.4,pp.z);};await raf();await raf();
    const a=shot();for(const o of wh){const X=o.userData.r16w;X.wm.visible=false;X.W.forEach((pv,i)=>{X.ms[i].rotation.x=1.234;pv.add(X.ms[i]);});}const b=shot();
    for(const o of wh){const X=o.userData.r16w;X.wm.visible=true;X.W.forEach((pv,i)=>pv.remove(X.ms[i]));}
    out.wheel={callsMerged:a.calls,callsOrig:b.calls,diff:cmp(a.px,b.px),cars:wh.length};D.camHook=null;}
   // 教練示範車不合併
   try{const g=E('gameGhostObj')(false);out.ghostMerged=!!g.userData.r16w;}catch(e){out.ghostErr=String(e);}
   out.err=R.err;return out;});
   // 1.6 整合（測試不穩）：合併後的頂點在 CPU 先乘好矩陣（輪子在 shader 裡轉），跟原本逐個物件在 GPU 乘的浮點誤差，會讓少數邊緣像素在某些鏡頭位置翻面
   // （實測不穩的幾次：停車場 3 個像素、輪子 16～19 個像素，整張 430×932 約 40 萬像素；同一次執行裡同一狀態連畫都相同）→ 容許 ≤30 個像素（約 0.0075%），合併真的出錯會是成片的差異
   const PXTOL=30;
   const t='perf-'+r.hq;
   ok(t+' park-merge',r.merge.n>=3&&r.merge.from>=20&&r.mergeOff===0,{m:r.merge,off:r.mergeOff});
   for(const v of r.park)ok(t+' park-pixels@'+v.s,v.diff.n<=PXTOL&&v.callsMerged<=v.callsOrig,v);
   ok(t+' park-n5-same',r.boxesSame&&r.boxN>5,{same:r.boxesSame,n:r.boxN});
   if(r.hq===0){ok(t+' wheels',r.wheelCars>=2&&r.wheel&&r.wheel.callsOrig-r.wheel.callsMerged>=3&&(r.wheel.diff.n<=PXTOL||r.wheel.diff.mx<=2),{cars:r.wheelCars,w:r.wheel});}
   else ok(t+' wheels-hq-untouched',r.wheelCars===0,{cars:r.wheelCars});
   ok(t+' ghost-car-not-merged',r.ghostMerged===false,r);ok(t+' err',r.err===0,r.err);
  }catch(e){ok('perf-'+hq+' run',false,String(e).slice(0,300));}finally{await P.br.close();}}
 const f=res.filter(x=>!x[1]);console.log('errs',JSON.stringify([...new Set(errs)].slice(0,6)));console.log('SUMMARY',res.length-f.length+'/'+res.length,'FAIL',f.map(x=>x[0]).join(', '));})();
