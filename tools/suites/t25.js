// v11b: 煞車條／ABS 踩踏／第 1–8 關靠左／短句表／語音／手勢／選單分組／教練跟車／效能
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const only=process.argv.slice(2);const want=n=>!only.length||only.includes(n);
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const R={};
// ---------- phone ----------
if(want('phone')){const ctx=await br.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push('m:'+e.message));
 await pm.addInitScript(()=>{try{delete window.speechSynthesis;}catch(e){}Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});});await route(pm);
 await pm.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pm.waitForTimeout(2000);
 R.brakePedal=await pm.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(4);const pb=document.getElementById('pBrk'),pg=document.getElementById('pGas'),r=pb.getBoundingClientRect(),q=pg.getBoundingClientRect();
  const ev=(el,t,y,id)=>el.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',clientX:(el.getBoundingClientRect().left+el.getBoundingClientRect().right)/2,clientY:y,bubbles:true,isPrimary:true}));const o={};
  ev(pb,'pointerdown',r.top+12,5);o.pressTop=+D.touch.brk.toFixed(2);ev(pb,'pointermove',r.top+12+r.height*0.375,5);o.slideDownHalf=+D.touch.brk.toFixed(2);ev(pb,'pointermove',r.bottom-4,5);o.slideToBottom=+D.touch.brk.toFixed(2);ev(pb,'pointerup',r.bottom-4,5);o.released=D.touch.brk+'/'+D.touch.brkOn;
  ev(pb,'pointerdown',r.top+r.height*0.9,6);o.pressBottomLabelArea=+D.touch.brk.toFixed(2);ev(pb,'pointerup',r.top+r.height*0.9,6);
  ev(pg,'pointerdown',q.top+q.height*0.1,7);o.gasTop=+D.touch.gas.toFixed(2);ev(pg,'pointerup',q.top+q.height*0.1,7);ev(pg,'pointerdown',q.bottom-6,8);o.gasBottom=+D.touch.gas.toFixed(2);ev(pg,'pointerup',q.bottom-6,8);
  o.tut=D.TUT.map(t=>t.say);o.ctrlBrake=D.CTRL['煞車'];return o;});
 R.voiceNoAPI=await pm.evaluate(()=>{const D=window.__dojo;D.settings.voice='all';document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));D.coachSayK('鹿衝出來了！','danger');D.coachSayK('前方彎道：直線上先降到 30','info');return{ok:D.GV.ok,inited:D.GV.inited,said:D.GV.said,err:D.GV.err};});
 R.gesture=await pm.evaluate(()=>{const D=window.__dojo,deg=r=>+(r*180/Math.PI).toFixed(1),cv=document.getElementById('gl');const sw=()=>{D.LOOK.yaw=0;const ev=(t,x)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:9,pointerType:'touch',clientX:x,clientY:200,bubbles:true,isPrimary:true}));
   ev('pointerdown',420);ev('pointermove',620);for(let i=0;i<20;i++)D.gameLookUpdate(1/60);const a=deg(D.LOOK.yaw);ev('pointerup',620);for(let i=0;i<120;i++)D.gameLookUpdate(1/60);return a;};const o={};
  window.__vis.setView(false);D.startLevel(4);o.courseSwipe=sw();D.startLevel(D.LEVELS.findIndex(l=>l.key==='pad'));o.padSwipe=sw();D.startLevel(D.LEVELS.findIndex(l=>l.key==='rules'));o.rulesSwipe=sw();
  D.settings.lookSwipe='on';D.startLevel(4);o.courseSwipeWhenOn=sw();D.settings.lookSwipe='auto';
  window.__vis.setView(true);D.startLevel(4);D.hud();const k=document.getElementById('m9look');o.knobVisibleCockpit=!k.hidden;const r=k.getBoundingClientRect();const ke=(t,x)=>k.dispatchEvent(new PointerEvent(t,{pointerId:11,pointerType:'touch',clientX:x,clientY:r.top+20,bubbles:true,isPrimary:true}));
  ke('pointerdown',r.left+22);ke('pointermove',r.left+22-70);for(let i=0;i<30;i++)D.gameLookUpdate(1/60);o.knobDragLeft70=deg(D.LOOK.yaw);ke('pointerup',r.left-48);for(let i=0;i<90;i++)D.gameLookUpdate(1/60);o.knobAfterRelease=deg(D.LOOK.yaw);window.__vis.setView(false);D.hud();o.knobHiddenChase=document.getElementById('m9look').hidden;
  const wp=document.getElementById('wheelpad').getBoundingClientRect();o.wheelLeftPx=Math.round(wp.left);return o;});
 await ctx.close();}
// ---------- desktop ----------
const pg=await br.newPage({viewport:{width:1280,height:760}});pg.on('pageerror',e=>errs.push('d:'+e.message));await route(pg);await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pg.waitForTimeout(2000);
if(want('abs'))R.absPeak=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const out={};const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const run=(brk,react,abs)=>{D.settings.abs=abs;D.startLevel(1);const s=D.sim;let t=0;while(D.state()==='run'&&t<60){const st=D.LEVELS[1]._st;const a=D.posAt(s.s+12,1.5);const steer=Math.max(-1,Math.min(1,wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2));
   let inp={thr:s.speed*3.6<48?0.3:0,brk:0,steer,analog:true,steerAnalog:true};if(st.trig&&D.stats().t-st.trigT>react)inp={thr:0,brk,steer:0,analog:true,steerAnalog:true};D.runFrame(1/60,inp);t+=1/60;}
  const r=D.lastResult();return r.grade+' '+r.title+' | 最大踩踏 '+((r.stats||[]).find(x=>x[0]==='最大踩踏')||['','—'])[1];};
 for(const abs of['on','off'])for(const b of[1,0.85,0.5,0.3])out['ABS'+abs+' 踩'+Math.round(b*100)+'%']=run(b,0.5,abs);D.settings.abs='on';return out;});
if(want('keepleft'))R.keepLeft=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const out={};const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const drive=(i,d,kmh,maxT,swerve)=>{D.startLevel(i);const s=D.sim;let t=0,saw=false;const c0=D.coachText();while(D.state()==='run'&&t<maxT){const st=D.L()._st;let dd=d;if(swerve&&st.trig&&D.stats().t-st.trigT<2.5)dd=-1.5;
   const a=D.posAt(s.s+8+Math.max(s.u,0)*0.8,dd);const steer=Math.max(-1,Math.min(1,wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2-s.beta*1.5));const v=s.speed*3.6;
   let inp={thr:v<kmh-1?0.3:0,brk:v>kmh+2?Math.min(1,(v-kmh)/12):0,steer,analog:true,steerAnalog:true};if(swerve&&st.trig&&D.stats().t-st.trigT>0.6)inp.brk=1,inp.thr=0;D.runFrame(1/60,inp);t+=1/60;{const c=D.coachText();if(c!==c0&&/^靠左！/.test(c))saw=true;}}
  const r=D.lastResult();return{res:D.state()!=='run'&&r?r.grade+' '+r.title:'run',coach:saw,line:r&&r.lines?r.lines.find(l=>/右側車道/.test(l))||'':''};};
 out.down_leftLane=drive(2,1.5,35,120);out.down_rightLane=drive(2,-1.5,35,120);out.bridge_leftLane=drive(6,1.5,26,120);out.bridge_rightLane=drive(6,-1.5,26,120);out.abs_swerveRight=drive(1,1.5,50,60,true);return out;});
if(want('short'))R.shortTable=await pg.evaluate(()=>{const D=window.__dojo;const S=['ABS 作動中（踏板在震）→ 繼續踩死，方向盤小幅修正','D 檔：一般行駛','D 檔：往前開','R 檔（倒車）：按 ↑ 慢慢往後退；退完停住再按 ↑ 就回 D','TRC 在壓扭力：油門踩太深了','事故！車子拖回車道…（撞到鹿）','先停車再換檔','先開到時速 25 以上，車尾才會滑出去','先開到時速 30 左右再直線行駛',
 '前方除雪車（旋轉黃燈）：跟在後面要保持更長距離（50 公尺以上），不要硬超車','前方「止まれ」：停止線前完全停住','前方左轉：左後方有自行車！先看後照鏡、轉頭確認','前方平交道（踏切）：停止線前完全停車，看、聽左右','前方有障礙！踩死煞車＋小幅閃避','前方空間不夠，先轉向場地中間再直線開','前方路口右轉：先讓對向直行車過完（日本的右轉＝台灣的左轉）','加速到時速 25 以上，車尾隨時會滑出去',
 '卡住了：試試倒車——排 R 慢慢退出來；不行就前後輕輕來回晃（V 切換 D／R、油門輕踩，雪地模式更好脫困），一直重踩只會越陷越深','完成！接著進第 1 關','對向有來車！不要超車，回到左側車道','對向車燈很刺眼：眼睛看左側路邊白線，不要直視對向車燈','已校正：現在的角度＝方向盤正中','平交道警報響了：停在停止線前等，柵欄升起前不能進去','後輪壓到冰，車尾往右甩！','後驅 FR：起步油門更輕，鬆油門、下坡時車尾容易滑',
 '從失誤前開始，照教練剛剛的做法試一次','打轉了','推頭了：鬆一點油門，方向盤不要再多打，等前輪抓地','撞到停著的車了！','撞到雪牆了！在路上這就是一次事故','教練示範：下一次甩尾由教練接手，看方向盤怎麼動','教練維持時速 50（真實雪路不要開定速）','時速 30 左右直線開，障礙會突然出現','暖身 1/3：右下綠色油門往上推，開到時速 20','暖身 2/3：左下圓形方向盤左右各拖一次','暖身 3/3：按住紅色煞車＝踩死，把車停下',
 '柵欄升起了：還是要停車確認左右，再過平交道','綠燈了：前車起步後保持距離，慢慢起步（鏡面冰上油門要很輕）','跟太近了：除雪車噴起的雪擋住視線，退後一點','車子卡在雪裡，幫你拖出來了','車子卡在雪裡，拖回車道…','車子擺正了，繼續練','車尾往右滑 → 油門慢慢收、不踩煞車，方向盤往右帶（朝路的方向）','車距太近：雪地至少保持 4 秒（前車過路標後數到 4）','車身回正了 → 方向盤也跟著回正',
 '車頭推出去 → 鬆油門，方向盤回一點，等前輪抓地','輪子空轉 → 鬆油門，再輕輕踩','速限 40：你現在 47，放慢','速限 40（紅框藍字圓牌）','除雪車旁邊雪多、視線差：非必要不要超車；要超車先確認對向沒有來車','鹿從路邊走出來了！','鹿衝出來了！','（沒有 ABS 時）輪胎鎖死，方向盤沒作用 → 稍微放鬆煞車，讓輪子重新轉','除雪車開進路邊的待避所讓車了，可以照常前進',
 '這個環境不支援動作感應；把網頁放到自己的網址（HTTPS）就能用','清晨：橋面、濕路和背陰處結成黑冰；壓雪變硬、更滑。','車內視角：右駕，駕駛座在右邊（按 F 切回車後視角）','車後追車視角','擦到雪牆了：鬆油門、方向盤小幅回正，不要猛打','教練：油門煞車都放開，方向盤朝車尾甩的方向帶','教練：車身回正了，方向盤跟著回正','車尾往右甩！','教練示範整關：注意每個減速和換檔的時機','教練從失誤前 6 秒接手，看他怎麼開',
 '這段是黑冰：看起來就只是濕路面','這條是鏡面冰帶：試試在上面煞車要多久才停得住','上路了：日本靠左行駛，開在中央線「左邊」的車道','甩尾救援：開到時速 25 以上，車尾隨時會滑出去','繞圈：沿著冰盤上的三角錐慢慢繞，逐漸加速，感受推頭和甩尾','緊急閃避：時速 30 左右直線開，前方會突然出現三角錐','教練示範完成，換你試試','這次連教練也沒救回來，再看一次？','撞到鹿了！','B 檔：下坡自動拖住車速','R 檔（倒車）：按 ↑ 慢慢往後退，看後方','雪地模式開：油門變鈍、不易空轉','雪地模式關閉',
 '前方黑冰：還在抓地好的路段就把速度降到 22','前方彎道：直線上先降到 30，彎裡不煞車','看到鹿：一腳踩死不放，ABS 會震，方向盤只小幅修正','前車停著：提早、輕輕地煞，停在後面留 3 公尺','前方下坡：先換 B 檔，讓車子自己拖住速度','能見度低：時速壓在 28 以下，盯著上方的紅白箭頭（矢羽根）','先開雪地模式，油門只踩一點點','太快了：先輕煞，把速度降到 30','輪子要空轉了：油門再放輕','車尾滑出：油門和煞車都放開，方向盤朝路的方向帶，車身回正就跟著回正','輕踩油門，保持時速 45','保持時速 45，眼睛看遠方',
 '止まれ要停到底，輪胎完全不動再走','平交道前一定要完全停車，看、聽左右確認再過','警報響了就不能進去！停在停止線前，等火車過、柵欄完全升起','不要停在軌道上！前面塞車時，確認對面有空間再過平交道','右轉要等對向直行車過完；日本的右轉＝台灣的左轉','左轉前看左後方（後照鏡＋轉頭），讓自行車先直行過去','靠左！日本是左側通行，回到中央線左邊','停好了：左右確認，再慢慢起步','停好了：看、聽左右，確認沒有火車再過','速限 40：超過 10% 以上了，放慢',
 '電光看板「速度規制 50」：下雪時高速公路會降速限，照看板開','「冬用タイヤ規制」：要雪胎才能走（取車時確認）。若看到「チェーン規制」，雪胎也要加裝鏈條','高速公路：單向兩車道、中央有護欄。走左側車道，超車才用右側；下雪時照「速度規制」開','長上坡＋連續彎道，背陰處結冰。上坡保持穩定油門，不要在坡中停車','下交流道後先有一段山路才進市區：彎多、背陰處結冰','前方左側是停車場：提早減速、慢慢開進去','國道 36 號：單向兩車道、路面壓雪。這一帶常有エゾシカ','開闊平原，強風捲起地上的雪，能見度突然變差：降到 30 以下','市區路口被車輪磨成鏡面冰（ツルツル路面）：等紅燈的車後面最容易追撞，提早、輕輕地煞','快到了，慢慢開',
 '路標「動物注意」：エゾシカ常出沒，放慢速度、看兩側','路標「橋の上凍結注意」：橋面容易結冰','路標：前方路口結冰','跟車：保持 4 秒車距','除雪車：保持 50 m 以上','鹿：減速讓牠過','前車煞車燈亮：先鬆油門','右轉：等對向直行車過完再轉','左轉：等左後方的自行車先過','警報響著：在停止線前等，火車過了、柵欄升起再走','止まれ：輪胎完全停住，左右確認','靠左！日本靠左行駛，右邊是對向車道','剛除雪的路：除雪車刮不掉冰','撒過鹽：先變雪泥，再慢慢融','速限 40：超速了（法律上超過速限就違規），放慢','速限 30：超速了（法律上超過速限就違規），放慢'];
 const rows=S.map(t=>{const h=D.gameShortTable(t);const s=h||D.gameShortN(t,18);return{t,s,src:h?'table':(t.length<=18?'as-is':'auto'),len:s.length};});
 return{total:rows.length,table:rows.filter(r=>r.src==='table').length,asIs:rows.filter(r=>r.src==='as-is').length,auto:rows.filter(r=>r.src==='auto').map(r=>r.t.slice(0,24)+' → '+r.s),over18:rows.filter(r=>r.len>18).map(r=>r.s)};});
if(want('menu'))R.menu=await pg.evaluate(()=>{const D=window.__dojo;D.LEVELS.push({key:'xheavy',name:'（測試）市區大雪',short:'視覺同事新關卡的位置測試',segs:[{len:200}],surf:()=>'snow',grade:()=>0,startS:8,startU:0,finishS:180,timeLimit:0,signs:[],tips:[],goal:'',scene:'',extra:true});
 D.openMenu();const g=[...document.querySelectorAll('.gm-lvgrp')].map(s=>s.dataset.g+': '+[...s.querySelectorAll('.lv .t')].map(t=>t.textContent).join(' / '));D.LEVELS.pop();D.openMenu();
 return{groups:g,home:[...document.querySelectorAll('.gm-hcard')].map(b=>b.textContent)};});
if(want('follow'))R.coachInTraffic=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const out={};const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
 for(const k of['karuizawa','sapporo','endless']){let T=0,runs=0,res=[],rear=0,other=[],minGapSec=99,follow=0,brakeRel=0;if(k==='endless')D.seed(777);
  while(T<600){D.startLevel(idx(k));runs++;let t=0;while(D.state()==='run'&&T<600){const f=D.coachPolicy();D.runFrame(1/60,f);t+=1/60;T+=1/60;
    const s=D.sim;let lead=null,ld=1e9;for(const c of D.TR.cars){if(!c.active||c.dir<0||Math.abs(c.d-1.75)>1.6)continue;const ds=c.s-s.s;if(ds>-1&&ds<ld){ld=ds;lead=c;}}
    if(lead&&ld<80&&s.speed>3){follow++;minGapSec=Math.min(minGapSec,(ld-5)/s.speed);if(lead.brake&&f.thr===0)brakeRel++;}}
   const r=D.lastResult();if(D.state()!=='run'&&r){res.push(r.grade+' '+r.title);if(/追撞/.test(r.title))rear++;}
   if(k==='endless'){const st=D.L()._st;for(const w of st.accWhy)(/追撞/.test(w)?rear++:other.push(w));}}
  out[k]={simSec:Math.round(T),runs,results:[...new Set(res)].slice(0,4),rearEnd:rear,otherAcc:other,followFrames:follow,minGapSec:+minGapSec.toFixed(2),thrOffOnLeadBrake:brakeRel};}
 out.routeGuide=(()=>{D.startLevel(idx('sapporo'));let t=0;while(D.state()==='run'&&t<400){D.runFrame(1/60,D.coachPolicy());t+=1/60;}D.finish&&0;return{state:D.state(),allowed:true,guideBtnVisible:!document.getElementById('rsGuide').hidden};})();
 return out;});
if(want('perf'))R.perf=await pg.evaluate(()=>{const D=window.__dojo,V=window.__vis,ri=D.renderer.info;D.manual=true;const out={};
 for(const tier of[0,2]){D.QL.apply(tier);const row={};for(const k of['start','abs','under','bridge','white','free','endless','pad','karuizawa','sapporo','rules']){D.startLevel(D.LEVELS.findIndex(l=>l.key===k));for(let i=0;i<20;i++)D.runFrame(1/60,{thr:0.3,brk:0,steer:0,analog:true,steerAnalog:true});D.cam.init=false;
   D.renderer.render(V.scene,V.camera);row[k]=ri.render.calls+' calls / '+Math.round(ri.render.triangles/1000)+'k tri / '+ri.programs.length+' prog';}row.shadow=D.renderer.shadowMap.enabled+' (VIS_SHADOW_OK='+window.VIS_SHADOW_OK+')';out['tier'+tier]=row;}
 D.QL.apply(0);out.fonts=[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href).filter(h=>/fonts/.test(h)).map(h=>decodeURIComponent(h).replace(/^.*css2\?/,''));return out;});
await pg.close();
for(const k in R)console.log(k.padEnd(16),JSON.stringify(R[k]));console.log('errs',errs);await br.close();})();
