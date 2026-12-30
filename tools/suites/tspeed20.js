// [2.0-SPEED] 蓋場景變快：蓋出來的世界要跟原本的函式一模一樣、選單空檔的工作做得完而且不出錯
// 用法：先 python3 tools/speed20/inject.py && python3 app/mkapp.py；CHROMIUM=… node tools/suites/tspeed20.js（ONLY=same,idle,fn,time；HQS=on,off；LV=fuji,…）
//   same：同一份網頁開兩次——網址加 ?sp20=0 就全部走原本的函式（這就是固定的基準：跟著遊戲一起更新，不會因為別人改了街景就過期）——時鐘、亂數都凍住，走同樣步驟，逐物件比
//         頂點、顏色、索引、實例矩陣、材質、貼圖像素、可見性、碰撞牆、路口、街景帶，再讓教練開 4 秒比車流和車子位置。PREP＝再比一次「空檔工作先做完」的
//   idle：空檔工作一步一步做完、沒有錯、做好的東西都在；點了關卡會停、碰螢幕會停
//   fn：簡化外形、撞擊準備、街景帶用同一份輸入比新舊函式
//   time：每一關蓋場景多久，只印出來、不判失敗（雲端機器快慢不一定）
const {open,env}=require('../speed20/samelib');const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':typeof info==='string'?info.slice(0,900):JSON.stringify(info).slice(0,900));};
const ONLY=(process.env.ONLY||'same,idle,fn,time').split(','),on=k=>ONLY.includes(k),LV=(process.env.LV||'fuji,hwy,rules,kyoto,aso').split(','),HQS=(process.env.HQS||'on').split(',');
const drive=k=>{const D=window.__dojo,E=window.__ev,i=D.LEVELS.findIndex(l=>l.key===k),o={k};__seed(1000+i);D.manual=true;const t0=__real();E('openBrief')(i);o.ms=Math.round(__real()-t0);o.a=__dump();o.wa=__walls();__step(50);o.b=__dump();o.rb=__ref();E('startRun')();__step(1);let n=0;while(D.state()==='run'&&n<240){D.runFrame(1/60,D.coachPolicy());n++;}__step(1);o.c=__dump();o.wc=__walls();o.rc=__ref();o.n=n;return o;};
const cmp=(b,r)=>{const D=[];for(const q of['a','b','c']){const x=b[q],y=r[q];let n=0,ex='';for(let i=0;i<Math.max(x.length,y.length);i++)if(x[i]!==y[i]){n++;if(!ex)ex=' 例：舊 '+String(x[i]).slice(0,160)+' ／新 '+String(y[i]).slice(0,160);}if(n)D.push(q+' '+n+'/'+x.length+ex);}for(const q of['wa','wc','rb','rc'])for(const z in b[q])if(b[q][z]!==r[q][z])D.push(q+'.'+z);if(b.n!==r.n)D.push('步數');return D;};
const real=e=>e.filter(x=>!/toNonIndexed|willReadFrequently/.test(x));
(async()=>{
 for(const HQ of HQS){
  if(on('same')||on('time')){const O=await open(env.app,HQ,{tag:'t0',query:'?sp20=0',init:'window.__SP20_NOIDLE=1;'}),N=await open(env.app,HQ,{tag:'t1',init:'window.__SP20_NOIDLE=1;'});let t0=0,t1=0;
   ok('開關 '+HQ,await O.pg.evaluate(()=>!window.__dojo.sp20.SP20.on)&&await N.pg.evaluate(()=>window.__dojo.sp20.SP20.on));
   for(const k of LV){const b=await O.pg.evaluate(drive,k),r=await N.pg.evaluate(drive,k),D=cmp(b,r);t0+=b.ms;t1+=r.ms;if(on('same'))ok('世界一樣 '+k+' '+HQ,!D.length&&b.a.length>100&&b.wa.path,D.length?D.join('；'):{物件:[r.a.length,r.b.length,r.c.length],碰撞:'一樣',街景帶:r.rb.ref==='-'?'無':'一樣'});if(on('time'))console.log('      時間 '+k+' '+HQ+' 蓋場景 '+b.ms+' → '+r.ms+' ms（只供參考）');}
   if(on('time'))console.log('      時間 合計 '+HQ+' '+t0+' → '+t1+' ms');ok('沒有錯誤 '+HQ,!real(N.errs).length&&!(await N.pg.evaluate(()=>window.__dojo.sp20.SP20.err)),real(N.errs).slice(0,3));await O.br.close();await N.br.close();}
  if(on('idle')){const S=await open(env.app,HQ,{tag:'t2'});const r=await S.pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,I=D.sp20.I,SP=D.sp20.SP20,o={};D.manual=false;const run=(max,f)=>{const e=performance.now()+max;while(performance.now()<e&&!f())__step(1,5);},go=ms=>run(ms,()=>false);   // 看遊戲自己的時鐘走了多久（每看一次也會走）
     // 時鐘每看一次走 1 毫秒：一次做一小段（5 毫秒），看得出有沒有真的停。I.ms＝做過的總時間，有做就會變多。每一項都先確定「正在做」、停完再確定「接著做」
     window.__adv=1;const live=()=>{const m=I.ms;run(8000,()=>I.ms>m+8);return I.ms>m+8&&I.i<I.L.length;},still=ms=>{const m=I.ms;go(ms);return I.ms===m;};
     o.start=live();
     // 碰螢幕就停半秒
     const m0=I.ms;go(200);o.ctl=I.ms>m0;dispatchEvent(new Event('pointerdown'));o.touch=still(300);o.touch2=live();
     // 選車頁開著、省電模式、自動畫質測試：停
     E('gameCarPickOpen')();go(40);o.pick=still(1500);E('gameCarPickClose')();o.pick2=live();
     const lp=E('settings').lowpower;E('settings').lowpower='on';go(40);o.low=still(1500);E('settings').lowpower=lp;o.low2=live();E('HQB').on=true;go(40);o.bench=still(1500);E('HQB').on=false;o.bench2=live();
     // 點關卡就停（簡介頁要等 1.6 秒才接著做）
     E('openBrief')(D.LEVELS.findIndex(l=>l.key==='cross'));go(40);o.brief=still(600);o.brief2=live();E('openMenu')();window.__adv=0;o.left=I.L.length-I.i;
     let n=0;while((!I.L||I.i<I.L.length)&&n++<400)__step(50,20);o.done=I.L.length+'/'+I.i;o.err=I.err+SP.err;o.big=I.big;
     o.lod=['yaris','kei','aqua','prius'].filter(t=>E('carParts')(t).c161.lod).length;o.tr=E('TR').built&&E('TR').cars.length;o.npc=!!E('GN').train;o.gnd=!!E('GND').T.value;o.pre=SP.sh.pre;o.ask=E('SP20_ASK').length;return o;});
   ok('空檔工作做得完 '+HQ,r.done.split('/')[0]===r.done.split('/')[1]&&r.lod===4&&r.tr===4&&r.npc&&r.gnd&&r.pre>5&&!r.ask,r);ok('空檔工作沒有錯 '+HQ,r.err===0&&!real(S.errs).length,real(S.errs).slice(0,3));ok('空檔工作一小段一小段做 '+HQ,r.start&&r.ctl&&r.left>0,[r.start,r.ctl,r.left]);ok('碰螢幕就停、之後接著做 '+HQ,r.touch&&r.touch2,[r.touch,r.touch2]);ok('點了關卡就停、之後接著做 '+HQ,r.brief&&r.brief2,[r.brief,r.brief2]);ok('選車頁、省電、自動畫質測試時不做 '+HQ,r.pick&&r.pick2&&r.low&&r.low2&&r.bench&&r.bench2,[r.pick,r.pick2,r.low,r.low2,r.bench,r.bench2]);await S.br.close();
   // 先做完空檔工作再開關卡：世界還是一樣（基準照同樣先後建車流的車、規則用的車）
   const O=await open(env.app,HQ,{tag:'t3',query:'?sp20=0',init:'window.__SP20_NOIDLE=1;'}),N=await open(env.app,HQ,{tag:'t4',init:'window.__SP20_NOIDLE=1;'});await O.pg.evaluate(()=>{__seed(5);window.__ev('buildTraffic')();window.__ev('gameNpcPool')();});await N.pg.evaluate(()=>{__seed(5);window.__dojo.sp20.idle();});
   for(const k of LV.slice(0,2)){const b=await O.pg.evaluate(drive,k),q=await N.pg.evaluate(drive,k),D=cmp(b,q);ok('先做好再開也一樣 '+k+' '+HQ,!D.length,D.length?D.join('；'):null);if(on('time'))console.log('      時間 '+k+' '+HQ+' 蓋場景 '+b.ms+' → '+q.ms+' ms（空檔工作先做完；只供參考）');}await O.br.close();await N.br.close();}
  // 標準畫質時先建好的車，還沒用過就改高畫質（或自動判成高畫質）→ 要重建成高畫質的，跟 1.9.1「用到才建」一樣；用過的照 1.9.1（車流換、規則用的不換）
  if(on('idle')&&HQ==='on'){const S=await open(env.app,'off',{tag:'t6',init:'window.__SP20_NOIDLE=1;'});const r=await S.pg.evaluate(()=>{const D=window.__dojo,E=window.__ev,o={};D.sp20.idle();const hq=(c,t)=>c.children.some(m=>m.isMesh&&m.geometry===E('carParts')(t).body),sc=E('scene');o.early=[E('TR').cars.length,E('GN').cars.length];const old=[...E('TR').cars.map(t=>t.obj),...E('GN').all];E('hqSetLevel')('on');o.left=old.filter(c=>c.parent).length;E('buildTraffic')();E('gameNpcPool')();o.tr=E('TR').cars.filter(t=>hq(t.obj,t.type)).length;o.npc=E('GN').cars.filter(c=>hq(c,c.userData.type||c.userData.hqType)).length;o.n=[E('TR').cars.length,E('GN').cars.length,E('GN').all.length];o.in=sc.children.filter(c=>E('TR').cars.some(t=>t.obj===c)||E('GN').all.includes(c)).length;
     E('hqSetLevel')('off');o.keep=E('GN').cars.filter(c=>c.parent).length;o.tr2=E('TR').cars.filter(t=>hq(t.obj,t.type)).length;o.err=E('SP20').err;return o;});
   ok('先建好的車改畫質會重建',r.early.join()==='4,4'&&r.left===0&&r.tr===4&&r.npc===4&&r.n.join()==='4,4,6'&&r.in===10&&r.keep===4&&r.tr2===4&&!r.err,r);await S.br.close();}
  if(on('fn')){const S=await open(env.app,HQ,{tag:'t5',init:'window.__SP20_NOIDLE=1;'});const r=await S.pg.evaluate(()=>{const E=window.__ev,o=E('SP20').old,J=window.__dojo.sp20,bad=[];let n=0;const eq=(a,b)=>{for(const k in a.attributes){const x=a.attributes[k].array,y=b.attributes[k]&&b.attributes[k].array;if(!y||x.length!==y.length)return k;for(let i=0;i<x.length;i++)if(!Object.is(x[i],y[i]))return k+i;}return'';};
     for(const t of['yaris','kei','hiace','suv16']){const Q=E('carParts')(t);for(const[k,f,...a]of[['body','dec',1900,false],['glass','dec',360,false,true],['body','qem',300,true],['body','qem',430,true],['glass','qem',60,true]]){const g=Q[k],A=o[f](g,...a),j=J[f](g,...a);while(!j.step(2));const e=eq(A,j.out);n++;if(e)bad.push(t+k+f+a[0]+' '+e);}}
     const keiN=E('CAR161').keiN;return{n,bad,keiN};});ok('簡化外形新舊一樣 '+HQ,r.n===20&&!r.bad.length,r);await S.br.close();}
 }
 const f=res.filter(x=>!x[1]);console.log('SUMMARY tspeed20 '+(res.length-f.length)+'/'+res.length+(f.length?' FAIL: '+f.map(x=>x[0]).join('、'):' PASS'));process.exit(f.length?1:0);})().catch(e=>{console.log('FAIL 例外 '+String(e).slice(0,500));process.exit(1);});
