// [1.4-BEAR] 熊：出現路線、警告牌、橫越、碰撞（看得到才撞得到）、教練會減速、撞到算失敗／事故、題庫、英文；車流在熊／鹿前停住（deer）
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tbear14.js；HQS=off,on,ultra；ONLY=route,coach,hit,endless,cfg,en,deer,snap
const {open}=require('../hq/lib');
const HQS=(process.env.HQS||'off,ultra').split(','),ONLY=(process.env.ONLY||'cfg,route,coach,hit,endless,en,deer,snap').split(',');
let pass=0,fail=0;const ok=(c,n,x)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+n+(x!=null?' '+(typeof x==='string'?x:JSON.stringify(x)):''));};
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'landscape',season:'winter',tires:'stud',quality:'high',hq,car:'yaris'});
async function page(hq){if(process.env.BASE)return pageBase(hq);const r=await open(640,360,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 await r.pg.waitForTimeout(1500);await r.pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.b14,null,{timeout:120000});return r;}
// BASE=1（APP_HTML 指到改前的打包）：只跑 deer，看改前是不是真的會穿過去
async function pageBase(hq){const r=await open(640,360,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 await r.pg.waitForTimeout(1500);await r.pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:120000});return r;}
// 頁面內（鹿）：開路線／無限雪路，開到鹿出現，玩家煞停；把車流清掉，放兩台時速 40 的車：同向車在鹿前 25 m、對向車在鹿後 57 m
//   （沒處理的話，剛好在鹿走到牠們車道時經過）。每幀檢查車身和鹿有沒有重疊（路面座標：前後 < 半車長＋0.5 m、左右 < 1.3 m）、車有沒有停在鹿前、鹿走了以後有沒有繼續開
const DEER=`async(k)=>{const D=window.__dojo,E=window.__ev;D.manual=true;E('settings').season='winter';if(D.b14)D.b14.force(null);const i=D.LEVELS.findIndex(l=>l.key===k),lv=D.LEVELS[i];D.startLevel(i);
 for(let n=0;n<6;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const ds=k==='endless'?lv.route.deerS[0]:lv.deer.s;D.teleport(ds-72,4);
 let n=0;for(;n<400&&!E('L._st.deer');n++)D.runFrame(1/60,{thr:.25,brk:0,steer:-E('sim').d*.03,analog:true,steerAnalog:true});const dr=E('L._st.deer');if(!dr)return{noDeer:true,s:E('sim.s'),ds};
 const TR=E('TR');if(!TR.on)return{noTraffic:true};const LANE=E('LANE');for(const t of TR.cars){t.active=false;t.obj.visible=false;t.wait=999;}
 const put=(dir,s)=>{const t=TR.cars.find(o=>(o.dir>0)===(dir>0)&&!o.used14);t.used14=1;Object.assign(t,{active:true,s,d:dir>0?LANE:-LANE,v:40/3.6,vBase:40/3.6,nextSlow:1e9,slowUntil:0,brake:false});t.obj.visible=true;return t;};
 const cars=[put(1,dr.s-25),put(-1,dr.s+57)];const rec={ghost:0,minGap:[1e9,1e9],stopOnRoad:[0,0],vEnd:[0,0],frames:0,state:null};
 for(n=0;n<900;n++){D.runFrame(1/60,{thr:0,brk:1,steer:0});const d=E('L._st.deer');rec.frames=n;if(E('state')!=='run'){rec.state=E('state');break;}
  if(d&&!d.hit){for(const t of TR.cars){if(!t.active)continue;if(Math.abs(t.s-d.s)<(t.half||2.2)+.5&&Math.abs(t.d-d.d)<1.3)rec.ghost++;}
   cars.forEach((t,j)=>{if(!t.active)return;const g=(t.dir>0?d.s-t.s:t.s-d.s)-(t.half||2.2);if(g>-1)rec.minGap[j]=Math.min(rec.minGap[j],+g.toFixed(2));if(Math.abs(d.d)<4.2&&t.v<.2&&g>0)rec.stopOnRoad[j]=1;});}
  if(!d&&n>60)break;}
 for(n=0;n<240;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});cars.forEach((t,j)=>rec.vEnd[j]=+(t.v*3.6).toFixed(1));for(const t of TR.cars)delete t.used14;return rec;}`;
// 頁面內：開一關、強制出熊、把車放到熊前 dist 公尺、用 policy 開（'coach'＝教練、數字＝固定時速 km/h 直開），回傳過程
const RUN=`async([k,o])=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key===k);D.b14.force(Object.assign({on:true},o.force||{}));D.manual=true;
 if(o.summer!=null)E('settings').season=o.summer?'other':'winter';D.startLevel(i);for(let n=0;n<6;n++)D.runFrame(1/60,D.coachPolicy());
 const st=D.b14.st();const plan=st&&st.plan;if(!plan)return{noPlan:true};D.teleport(plan.s-(o.dist||110),0);const KMH=3.6;
 if(o.kmh){E('sim').u=o.kmh/KMH;const TR=E('TR');if(TR&&TR.on)for(const t of TR.cars){t.active=false;if(t.obj)t.obj.visible=false;t.wait=999;}const V3=E('typeof VIS3!=="undefined"?VIS3.objs:null');for(const n of(E('L._st').npc||[])){n.hide=1;n.s=1e5;n.ph='done';if(V3&&V3[n.id])V3[n.id].visible=false;}}
 const rec={spawn:null,ghost:0,visFrames:0,hitFrames:0,maxOnRoad:0,minDist:1e9,said:[],state:null,reason:null,lie:false};const cs=E('coach');
 for(let n=0;n<(o.frames||1500);n++){const cp=D.coachPolicy();const inp=o.kmh?Object.assign(cp,{thr:E('sim').u*KMH<o.kmh?.35:0,brk:0}):cp;D.runFrame(1/60,inp);
  const b=D.b14.st();if(b&&b.on){const g=D.b14.B14.cur;if(!rec.spawn)rec.spawn={carS:+E('sim.s').toFixed(1),s:+b.s.toFixed(1),d:+b.d.toFixed(2)};
   const vis=!!g&&g.visible&&!!g.parent;if(vis)rec.visFrames++;if(!vis&&!b.hit)rec.ghost++;rec.minDist=Math.min(rec.minDist,Math.abs(b.s-E('sim.s')));if(Math.abs(b.d)<3.5)rec.maxOnRoad++;
   // 碰撞框中心＝模型位置（前移一點），看得到才撞得到（熊的模型在 B14.cur，st.b14 只存數字）
   const ob=E('b14OBB')(E('L._st'));if(!g||Math.hypot(ob.x-g.position.x,ob.z-g.position.z)>1.2)rec.ghost++;}
  if(b&&b.hit)rec.hitFrames++;const stt=E('state');if(stt!=='run'||E('L._st.pend')){rec.state=stt;rec.reason=E('L._st.pend')?E('L._st.pend').reason:null;break;}}
 const b=D.b14.st();rec.done=!!(b&&b.done);rec.hit=!!(b&&b.hit);rec.endS=+E('sim.s').toFixed(1);rec.kmhEnd=+(E('sim').u*KMH).toFixed(1);rec.err=E('B14.err');rec.wreck=E('L._st.wreck')||0;
 rec.board=0;E('world').traverse(q=>{if(q.userData&&q.userData.b14board)rec.board++;});rec.sign=(E('L.signs')||[]).filter(q=>q.sym==='bear14').length;D.b14.force(null);return rec;}`;
(async()=>{for(const hq of HQS){const {br,pg,errs}=await page(hq);try{
 if(process.env.BASE){for(const k of['biei','endless'])console.log('BASE',k,JSON.stringify(await pg.evaluate(eval(DEER),k)));continue;}
 if(ONLY.includes('cfg')&&hq===HQS[0]){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev,LV=D.b14.B14_LV;const out={};
   for(const k in LV){const lv=D.LEVELS.find(l=>l.key===k);out[k]=lv?{hw:(lv.hw||[]).some(h=>LV[k].a<h[1]&&LV[k].b>h[0]),urban:(lv.urban||[]).some(u=>LV[k].a<u[1]&&LV[k].b>u[0]),len:lv.finishS||0,p:LV[k].p,win:LV[k].win}:null;}
   out.none=['okinawa','kyushu','sapporo','city','hwy','abs','free','pad','rules'].filter(k=>LV[k]);out.quiz=E('JUDGE_Q3').some(q=>/熊/.test(q.q));return out;});
  for(const k of['biei','gifu','karuizawa','mtnsnow','fuji'])ok(r[k]&&!r[k].hw&&!r[k].urban&&r[k].b0!==0,'cfg '+k+' 不在高速公路／市區',r[k]);
  ok(r.none.length===0,'cfg 沖繩／九州／札幌／市區／高速／教學關沒有熊',r.none);
  ok(['biei','gifu','karuizawa','mtnsnow'].every(k=>r[k].win&&r[k].p<=.15)&&r.fuji.p<=.45,'cfg 冬季路線機率較低（≤15%），都比鹿低',{w:r.biei.p,f:r.fuji.p});
  ok(r.quiz,'題庫：遇到熊怎麼辦');}
 if(ONLY.includes('route'))for(const k of(hq==='off'?['biei','gifu','karuizawa','mtnsnow','fuji']:['fuji','biei'])){const r=await pg.evaluate(eval(RUN),[k,{dist:130,frames:2200}]);
  ok(r.spawn&&r.sign===1&&r.board===1,`[${hq}] ${k} 出熊＋標誌＋看板`,{spawn:r.spawn,sign:r.sign,board:r.board});
  ok(r.ghost===0,`[${hq}] ${k} 沒有幽靈（在場景、看得到、碰撞框跟著模型）`,{ghost:r.ghost,vis:r.visFrames});
  ok(!r.hit&&r.maxOnRoad>20,`[${hq}] ${k} 教練開：減速讓熊走過、沒撞到`,{hit:r.hit,onRoad:r.maxOnRoad,minDist:r.minDist,state:r.state,end:r.endS,kmh:r.kmhEnd});
  ok(errs.length===0&&r.err===0,`[${hq}] ${k} 沒有錯誤`,errs.slice(0,3));}
 // 不減速直開：方向照教練（守住自己的車道），油門自己踩、不煞車；熊從左邊（自己車道這側）走上來、停在路中線旁邊＝一定在車道上
 //   （原本熊從右邊來、停在對向車道那半邊，車只往路中間慢慢修，彎道上常從熊旁邊開過去＝沒撞到，測試不穩）
 if(ONLY.includes('hit')){const r=await pg.evaluate(eval(RUN),['fuji',{dist:60,kmh:30,frames:900,force:{side:1,pause:9}}]);
  ok(r.hit&&r.reason==='撞到熊了','['+hq+'] 不減速直開會撞到 → 失敗「撞到熊了」',{hit:r.hit,reason:r.reason,state:r.state,spawn:r.spawn});}
 if(ONLY.includes('endless')){for(const sum of[false,true]){const r=await pg.evaluate(async(sum)=>{const D=window.__dojo,E=window.__ev;E('settings').season=sum?'other':'winter';const lv=D.LEVELS.find(l=>l.key==='endless');
    // 找一個有熊的種子（每條路線 20%／50%）
    let got=null;for(let sd=1;sd<400&&!got;sd++){lv.regen(sd);if(lv._b14&&(!sum||lv._reg23==='hokkaido'||lv._reg23==='chubu'))got={sd,b:lv._b14,reg:lv._reg23||'hokkaido',signs:lv.signs.filter(q=>q.sym==='bear14').length};}
    E('settings').season='winter';return got;},sum);
   ok(r&&r.signs===1&&(sum?['higuma','tsuki'].includes(r.b.sp):r.b.sp==='higuma')&&!!r.b.win===!sum,'['+hq+'] 無限'+(sum?'自駕路（'+(r&&r.reg)+'）':'雪路')+'：路線帶熊＋標誌、種類對',r&&{sp:r.b.sp,s:r.b.s,win:r.b.win,sd:r.sd});}
  const cnt=await pg.evaluate(()=>{const lv=window.__dojo.LEVELS.find(l=>l.key==='endless');window.__ev('settings').season='winter';let n=0,deer=0;for(let sd=1;sd<=200;sd++){const r=lv.regen(sd);if(lv._b14)n++;deer+=(r.deerS||[]).length;}return{bear:n,deer};});
  ok(cnt.bear<cnt.deer/4,'['+hq+'] 無限雪路 200 條路線：熊遠比鹿少',cnt);}
 if(ONLY.includes('deer')&&hq===HQS[0])for(const k of['biei','endless']){const r=await pg.evaluate(eval(DEER),k);
  ok(r.ghost===0&&r.stopOnRoad[0]&&r.stopOnRoad[1]&&r.vEnd[0]>5&&r.vEnd[1]>5,`[${hq}] ${k} 鹿：同向／對向車在鹿前停住、不穿過鹿，鹿走了再開`,r);}
 // 快照（指導模式每 0.25 s 存一份 L._st）：st.b14 只存數字；熊在路上時存 → 開一段 → 還原：熊畫在存下來的位置、碰撞框跟著模型；還原到熊出現前：場景裡沒有熊
 if(ONLY.includes('snap')&&hq===HQS[0]){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='fuji');D.b14.force({on:true,side:-1,pause:6,v:1.0});D.manual=true;D.startLevel(i);
   const step=n=>{for(let k=0;k<n;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});};step(6);const plan=D.b14.st().plan;D.teleport(plan.s-100,0);step(10);
   const bears=()=>{let n=0;E('scene').traverse(o=>{if(o.userData&&o.userData.b14)n++;});return n;};
   const snPre=E('snapshot()');D.teleport(plan.s-50,0);let n=0;for(;n<600;n++){step(1);const b=D.b14.st();if(b&&b.on&&Math.abs(b.d)<3)break;}
   const snOn=E('snapshot()');const out={frames:n,size:JSON.stringify(snOn.st.b14).length,sizeAll:JSON.stringify(snOn.st).length,hasG:'g' in (snOn.st.b14||{}),onAtSnap:!!snOn.st.b14.on};step(90);out.movedD=+(D.b14.st().d-snOn.st.b14.d).toFixed(2);
   const chk=()=>{const b=D.b14.st(),g=D.b14.B14.cur;if(!b||!b.on)return'off';if(!g||!g.parent||!g.visible)return'notDrawn';const p=D.posAt(Math.max(0,Math.min(D.totalLen()-1,b.s)),b.d),ob=E('b14OBB')(E('L._st'));
    const e1=Math.hypot(g.position.x-p.x,g.position.z-p.z),e2=Math.hypot(ob.x-g.position.x,ob.z-g.position.z);return e1<.05&&e2<.3?'':'drawn+'+e1.toFixed(2)+'/obb+'+e2.toFixed(2);};
   E('restoreSnap')(snOn,true);out.afterOn={chk:chk(),d:+D.b14.st().d.toFixed(2),bears:bears()};const bad=[];for(let k=0;k<40;k++){step(1);const x=chk();if(x&&x!=='off')bad.push(x);}out.afterOnRun=bad.slice(0,4);
   E('restoreSnap')(snPre,true);out.afterPre={on:!!D.b14.st().on,cur:!!D.b14.B14.cur,bears:bears()};step(2);out.afterPre.bears2=bears();
   D.b14.force(null);return out;});
  ok(!r.hasG&&r.size<2000&&r.onAtSnap&&r.afterOn.chk===''&&r.afterOn.bears===1&&!r.afterOnRun.length&&r.afterPre.on===false&&!r.afterPre.cur&&r.afterPre.bears===0&&r.afterPre.bears2===0,
   '['+hq+'] 快照：st.b14 只存數字；還原後熊畫在存的位置、碰撞跟著模型；還原到熊出現前沒有熊',r);}
 if(ONLY.includes('en')&&hq===HQS[0]){const r=await pg.evaluate(()=>{const E=window.__ev,I=E('I18N_EN'),q=E('JUDGE_Q3').find(q=>/熊/.test(q.q)),S=E('B14_SAY');
   const keys=[S.sign,S.spawn,S.spawnW,S.near,S.fail,S.endless,S.rep,S.good,S.bad,...S.lines,q.q,q.e,...q.o];return keys.filter(k=>!I[k]);});
  ok(r.length===0,'英文：熊的教練提示、失敗講評、題庫都有翻譯',r);}
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}
 console.log(`SUMMARY tbear14 pass ${pass} fail ${fail}`);process.exit(fail?1:0);})();
