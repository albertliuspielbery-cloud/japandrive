/* ===== [1.8-RT] 情境玩法「紅綠燈右轉」（免費）：路口有沒有右轉箭頭燈，各要怎麼右轉——實際開 5 個路口、判定、教練、講評；題庫 6 題看圖題、大補帖一頁 =====
   使用者 2026-12-23：「可以加一個紅綠燈右轉的考題和指導嗎？有沒有右轉燈要右轉」。設計與規則出處：tools/right18/設計.md。
   ① 沒箭頭、對向車多：綠燈開到路口中間等空檔　② 沒箭頭、等到黃燈變紅燈，對向停了才轉（大車後面有機車）
   ③ 有箭頭燈：圓的綠燈一樣可以轉（讓對向先過、有空檔就轉），沒轉成就等紅燈＋右箭頭　④ 紅燈只亮直行・左轉箭頭：停在停止線前等　⑤ 快到路口時右箭頭剛好滅掉
   做法：路口用 [1.7-FORK] 的分支（轉彎是玩家自己打方向盤；開錯方向＝重新規劃，放回路口前）；號誌沿用 [1.4.1-SIG] 的燈色與光點（G19.sig）；
     街廓用 [1.3-STREET2]／[1.3-TURN] 的房子；行人、腳踏車用原本的代理（G19.ped、GN.bike）；車是遊戲的車模型。
   教練每件事只在第一次講，同樣的情況再出現就不講。狀態全部放 lv._st.rt（純資料）。沒有教練示範（跟其他岔路玩法一樣）。
   不改原本函式：tnBuild、gameRulesCompile、gameRulesTick、startRun、openMenu、openBrief、show、finish、visFrame、gameSignURL、gameQuizImg、gameBookEl 包一層。測試掛勾 window.__dojo.rt18。 */
const RT={jm:[],px:[],err:0,J:[],pts:null,O:null,ui:{},lastPh:'',tick:0};
const RT_KEY='right18';
function rtIs(lv){return !!(lv&&lv.key===RT_KEY);}
function rtLog(e,w){if(RT.err++<8){console.warn('[1.8-RT]',w,e);try{__elog(e,'rt18 '+w);}catch(_){}}}
const RTT=(zh,en)=>i18n17('RT',zh,en);   // 回傳中文；英文登記到 I18N_EN
// 跟玩家地區比較的句子：台灣照原句，其他地區走 [1.7-REGION] 的替換（駕駛側的出處在 tools/region17/各地規則對照.md）
function rtRegion(zh,f){if(typeof R17_T==='undefined'||typeof RG17==='undefined')return zh;R17_T.push([zh,f]);RG17.map.set(zh,f);RG17.keys.push(zh);RG17.keys.sort((a,b)=>b.length-a.length);return zh;}
const rtLk=r=>r17R(r)?['（＝'+r.z+'的左轉）',' (like a left turn in '+r.e+')']:r17Cmp(r)?['（和'+r.z+'一樣，要穿過對向車道）',' (across the oncoming lane, as in '+r.e+')']:['',''];
/* ---------- 路線：直路 → 右轉 → 左彎 → 直路 → 右轉…（5 個路口，地名虛構） ---------- */
const RT_L=17,RT_R=RT_L/GQ90,RT_X=[150,430,710,990,1270],RT_FIN=1270+RT_L+58;
const RT_ZX=[8.35,11.55],RT_E=RT_R+122,RT_EL=50;                    // 直走支路、左邊支路的長度（盡頭是橫的路，車從那裡轉出來）
// 路口裡的位置（都從開始轉彎的地方 xi＝0 算）：近端停止線、近端斑馬線、等對向的位置（中心點前 2 m，車尾離斑馬線約 2.8 m）、對向右轉車等的位置、遠端斑馬線、對向停止線
//   標線、提示框、教練、判定、車流、測試的自動駕駛全部用這幾個數字
const RT_ST=-3.5,RT_IN=RT_ST+1.9,RT_ZN=[-1.6,1.6],RT_WP=RT_R-2,RT_OW=RT_R+4.2,RT_ZF=[RT_R+9.35,RT_R+12.55],RT_FS=RT_R+14;
const RT_SEG=(()=>{const o=[{len:150}];for(let i=0;i<5;i++){o.push({len:RT_L,r:-RT_R});if(i<4)o.push({len:55},{len:90,r:90/GQ90},{len:118});else o.push({len:120});}return o;})();
// type：A 沒箭頭等空檔／B 沒箭頭等變燈／C 有右箭頭／D 只亮直行左轉／E 右箭頭快結束；rt：有右轉專用車道（往右加寬 3 m）；ar：號誌下面的箭頭燈（0 沒有、1 只有右、3 左直右）
const RT_DEF=[
 {type:'A',rt:0,ar:0,n:RTT('沒有箭頭燈：等對向的空檔','No arrow: wait for a gap'),d:{S:['市街','Downtown'],L:['公園','Park'],R:['駅','Station']}},
 {type:'B',rt:0,ar:0,n:RTT('沒有箭頭燈：對向一直有車','No arrow: traffic never stops'),d:{S:['病院','Hospital'],L:['駅','Station'],R:['市役所','City Hall']}},
 {type:'C',rt:1,ar:1,n:RTT('有右轉箭頭燈','With a right-turn arrow'),d:{S:['国道','Natl. Route'],L:['市街','Downtown'],R:['港','Port']}},
 {type:'D',rt:1,ar:3,n:RTT('紅燈只亮直行、左轉箭頭','Red with only ↑ and ← arrows'),d:{S:['空港','Airport'],L:['市役所','City Hall'],R:['海浜公園','Seaside Park']}},
 {type:'E',rt:1,ar:1,n:RTT('快到時右箭頭滅了','The arrow ends as you arrive'),d:{S:['港','Port'],L:['市街','Downtown'],R:['温泉','Onsen']}}];
RT_DEF.forEach((D,i)=>{D.k=i;D.X=RT_X[i];D.wd=3*D.rt;D.laOn=-1.75-D.wd*.967;D.laP=D.rt?-1.5:1.3;});   // laOn：對向直行車道；laP：右轉車等的位置（橫向）
const rtW=(D,s)=>{if(!D.rt)return 0;const t=clamp((s-(D.X-108))/30,0,1);return t*t*(3-2*t);};   // 右轉車道加寬的比例
/* ---------- 分支（[1.7-FORK] 規格） ---------- */
function rtBranches(){const o=[];for(const D of RT_DEF){const p='r'+(D.k+1),w=7.7+D.wd,la=-D.wd/2,X=D.X;
  if(D.rt)o.push({id:p+'w',kind:'sd',s0:X-108,s1:X+.2,step:3,dOut:()=>-2.9,dIn:s=>-(BANK+3*rtW(D,s)),cap:false,wall:'snow',jk:D.k});
  o.push({id:p+'b',kind:'box',X,xi:-.6,la,ang:0,w,len:RT_R+BANK+.6,cap:false});
  o.push({id:p+'s',kind:'ray',X,xi:RT_R,la,ang:0,u0:BANK,w,len:RT_E-RT_R+BANK,flare:4,cap:true,wall:'snow',wrong:true,commit:7,jk:D.k});
  o.push({id:p+'l',kind:'ray',X,xi:RT_R,la:0,ang:GQ90,u0:BANK,w:7.7,len:RT_EL+3,flare:4,cap:true,wall:'snow',wrong:true,commit:7,jk:D.k});
  o.push({id:p+'r',kind:'ray',X,xi:RT_R,la:0,ang:-GQ90,u0:BANK+D.wd,w:7.7,len:RT_R+8,cap:false,wall:'snow',jk:D.k});}
 return o;}
/* ---------- 關卡 ---------- */
const RT_GOAL=RTT('5 個路口都要右轉。看燈決定：走、等、還是停。','Turn right at all 5 junctions. Read the light: go, wait or stop.');
const RT_SCENE=rtRegion('日本的右轉＝台灣的左轉，要穿過對向車道。市區連續 5 個紅綠燈，每個都右轉：有的有右轉箭頭燈，有的沒有。',r=>[(r17R(r)?'日本的右轉＝'+r.z+'的左轉，要穿過對向車道。':r17Cmp(r)?'日本的右轉和'+r.z+'一樣，要穿過對向車道。':'日本的右轉要穿過對向車道。')+'市區連續 5 個紅綠燈，每個都右轉：有的有右轉箭頭燈，有的沒有。',
 (r17R(r)?'A right turn in Japan is like a left turn in '+r.e+': it crosses the oncoming lane.':r17Cmp(r)?'A right turn in Japan crosses the oncoming lane, as in '+r.e+'.':'A right turn in Japan crosses the oncoming lane.')+' Five traffic lights in town, a right turn at each: some have a right-turn arrow, some don\'t.']);
const RT18=Object.assign(g19Common(),{key:RT_KEY,name:RTT('紅綠燈右轉','Right turns at traffic lights'),tag:RTT('情境玩法 · 號誌路口','Situations · Traffic lights'),cardN:'',town:true,tod:'day',g19v:40,rt18:true,fk17Go:'出發',rulesKeepLeft:true,rulesFirstS:1e9,
 short:RTT('有右轉箭頭燈、沒有箭頭燈，各要怎麼右轉？5 個路口實際開一次。','With a right-turn arrow or without one: how do you turn right? Drive it at 5 junctions.'),
 segs:RT_SEG,surf:()=>'dry',startS:8,finishS:99999,rules:[{k:'limit',s:14,v:40}],
 scene:RT_SCENE,
 tips:[RTT('圓的綠燈亮就可以右轉，有沒有箭頭燈都一樣：開到路口中間，讓對向先過，有空檔就轉。','A round green lets you turn right, with or without an arrow light: move to the middle, let oncoming traffic pass, turn in a gap.'),
  RTT('有箭頭燈：綠燈時沒轉成，紅燈＋右箭頭（→）亮了再轉。','With an arrow light: if you couldn\'t turn on green, turn when → lights up under red.'),
  RTT('紅燈只亮 ↑ ←：右轉還是紅燈，停在停止線前。','Red with only ↑ ←: right turns are still red. Stay behind the line.'),
  RTT('起步前先看要轉進去的斑馬線：有人在走、正要走，就在斑馬線前停下讓他先過。綠燈、右箭頭都一樣。','Before you move, check the crosswalk you\'re turning into: if anyone is on it or about to cross, stop before it and let them go first. Same on green and on →.'),
  RTT('右轉燈在路口前 30 公尺就打。','Signal 30 m before the junction.')],
 goal:RT_GOAL,
 tick(L0,st,c,dt){return rtTick(L0,st,c,dt);},evaluate(st){return rtEval(this,st);},
 fk17Objs:()=>RT.O?RT.O.all:[],fk17NoLamp:RT_X.map(x=>[x-70,x-4]),fk17:rtBranches(),fk17Town:()=>rtTownSpots(),fk17Build(grp,lv){rtBuild(grp,lv);},fk17Extra(q){rtExtra(q);},fk17Keep:null});
RT18.lede=RT18.short;
try{USE[RT_KEY]=['油門','煞車','方向盤'];GTOPIC[RT_KEY]=RTT('號誌路口','Traffic lights');IAP_FREE.add(RT_KEY);}catch(e){rtLog(e,'use');}
queueMicrotask(()=>queueMicrotask(()=>{try{fkRegLevel(RT18,1.5);}catch(e){rtLog(e,'reg');}}));
try{const T=U13_REG.find(r=>r.k==='tyo');if(T&&!T.keys.includes(RT_KEY)){const i=T.keys.indexOf('jnav17');T.keys.splice(i<0?T.keys.length:i+1,0,RT_KEY);}}catch(e){rtLog(e,'map');}
function rtTownSpots(){const o=[];for(const D of RT_DEF)o.push({k:'rturn',s:D.X,R:RT_R,_rt:1});return o;}   // 市區房子讓開直走、左邊的支路（借用原本右轉路口的讓位）
{const _rc=gameRulesCompile;gameRulesCompile=function(lv){const out=_rc.apply(this,arguments);try{if(rtIs(lv)){for(const D of RT_DEF)GX.r.push([D.X-2.5,D.X+RT_L+11]);GX.n=GX.r.length;}}catch(e){rtLog(e,'gx');}return out;};}
// 靠左判定：右轉車道、路口裡、轉錯的支路裡不算
{const _rt=gameRulesTick;gameRulesTick=function(dt){const lv=L;if(rtIs(lv)){const s=sim.s,W=FK.where;let skip=!!(W&&W.b&&W.out);for(const D of RT_DEF)if(s>D.X-(D.rt?112:12)&&s<D.X+RT_L+16)skip=true;
  if(skip){const k=lv.rulesKeepLeft;lv.rulesKeepLeft=false;try{return _rt.apply(this,arguments);}finally{lv.rulesKeepLeft=k;}}}return _rt.apply(this,arguments);};}
