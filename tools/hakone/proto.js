// [1.6-HAKONE] 箱根路線「設計預覽」原型：不改 index.html，在頁面裡（window.__ev 直接 eval 進遊戲 IIFE）臨時加一關 key 'hakone'
// 借用日光的髮夾彎地形（nkMake／nkProf，NK_KEYS 加 'hakone'）、富士的富士山天空層（FJ.fuji）、規則關的平交道（rules k:'rail'）。
// 路線（遊戲內壓縮，約 2.6 km）：箱根湯本溫泉街 → 塔ノ沢上坡 → 大平台髮夾彎 6 個（雙向兩車道）→ 宮ノ下 → 小涌谷平交道（登山電車）
//   → 芦之湯高原（背陰處結冰、電光看板「すべり止め必要」、霧）→ 元箱根・芦ノ湖畔（看得到富士山）→ 湖畔停車場。
// 只給 tools/hakone/shots.js 用；正式實作等使用者核准後再寫進 index.html 的 [1.6-HAKONE] 段落。
module.exports = (OPT) => `(()=>{if(LEVELS.some(l=>l.key==='hakone'))return LEVELS.findIndex(l=>l.key==='hakone');
 const OPT=${JSON.stringify(OPT || {})};
 NK_KEYS.add('hakone');
 // 原型：不要いろは牌、不要落葉；山坡改成杉＋常綠闊葉（箱根的冬天山色）
 {const _s=nkSigns;nkSigns=function(lv){if(lv.key==='hakone'){NK.signs=[];return;}return _s(lv);};}
 {const _l=nkLeaves;nkLeaves=function(lv){if(lv.key==='hakone')return;return _l(lv);};}
 {const _ni=v19NpcInit;v19NpcInit=function(lv){const o=_ni(lv);if(lv.key==='hakone')o.push({id:'hkb',kind:'bus',s:1e5,d:-LANE,dir:-1,v:0,park:1,hide:1});return o;};}
 F24_REG.nikko={con:[['cedar',.7],['larch',.3]],brd:[['broad',1]]};
 NK_SP.splice(0,NK_SP.length,['cedar',.6],['broad',.4]);
 VIS4_MIX.hakone={con:[[0,.6],[6,.4]],toDec:.4,dec:[[15,.6],[16,.4]],und:[[21,.5],[24,.3],[22,.2]],snow:0};
 const R=[16,18,15,20,17,16],leg=[46,58,40,56,48];
 const PRE=[{len:60},{len:50,r:260},{len:110},{len:40,r:-180},{len:110},{len:90,r:-400},{len:60}];
 const POST=[{len:60},{len:40,r:-200},{len:160},{len:30,r:150},{len:150},{len:200,r:-600},{len:160},{len:60,r:300},{len:260},{len:130}];
 const G=nkMake({pre:PRE,R,leg,dir0:1,kana0:0,post:POST});const P0=G.HPEND,T=G.total;
 const E={arcs:G.arcs,HP0:G.HP0,HPEND:G.HPEND,kana0:0,up:true};
 E.TOWN=[0,380];E.CW=200;E.X=196;E.MIYA=[P0+100,P0+250];E.RAIL=P0+330;E.ICE=[P0+420,P0+620];E.fog=[P0+520,P0+700];
 E.LAKE=[T-400,T-120];E.LOT=[T-110,T-20];E.SLOT={s:T-60,d:6.4};E.TWO=T;E.BUS=2;E.frost=[4,5];E.leafOn=[];E.leafSkip=[];E.oneWay=[];
 E.urban=[E.TOWN,E.MIYA];E.urbanL=[];
 const gr=s=>{if(s<E.TOWN[1])return .02;if(s<G.HP0)return .06;if(s<G.HPEND)return .07;const t=s-G.HPEND;return t<300?.03:t<700?.015:t<900?-.03:0;};
 const lv=v19Lv({key:'hakone',name:'箱根湯本 → 芦ノ湖（原型）',tag:'路線 · 箱根',cardN:'HK',region:'nikko',lat:35.23,lng:139.05,season:OPT.season||'winter',tod:OPT.tod||'dawn',weather:'clear',
  short:'原型',segs:G.segs,surf:s=>s>=E.ICE[0]&&s<=E.ICE[1]&&Math.floor(s/40)%2?'frost':nkSurf(lv,s),grade:gr,shade:[],
  crossings:[E.X],CW:E.CW,nk:E,startS:8,finishS:E.SLOT.s+20,parkS:E.LOT[0]-6,slot:E.SLOT,lot:[E.LOT[0]+2,E.LOT[1]-2,9.2,26],
  urban:E.urban,cityBlocks:true,blockK:.6,roofCol:0x55504a,
  fogZones:OPT.fog?[{s0:E.fog[0],s1:E.fog[1],d:.03}]:[],
  v19v:s=>s<E.TOWN[1]?26:s<G.HP0-30?30:s<G.HPEND+10?(nkArcAt(lv,s)||nkArcAt(lv,s+6)?18:28):s<E.MIYA[1]?26:s<E.ICE[0]-20?32:s<E.ICE[1]?24:s<E.LOT[0]-10?30:12,
  signs:[{s:E.CW-28,sym:'xwalk',plate:'横断歩道',say:''},mk15Sign(G.HP0-60,'tsuR'),{s:E.RAIL-50,sym:'rail',plate:'踏切あり',say:''},
         {s:E.ICE[0]-40,sym:'slip',plate:'凍結注意',say:''}],
  boards:[{s:E.ICE[0]-120,lines:['すべり止め','必要'],say:''}],
  zones:[{s:0,name:'箱根湯本（溫泉街）',say:''},{s:G.HP0-20,name:'大平台的髮夾彎',say:''},{s:E.MIYA[0],name:'宮ノ下',say:''},
         {s:E.RAIL-60,name:'小涌谷平交道',say:''},{s:E.ICE[0]-20,name:'芦之湯',say:''},{s:E.LAKE[0],name:'元箱根・芦ノ湖',say:''}],
  rulesKeepLeft:true,rulesFirstS:20,rulesFirstSay:'',
  rules:[{k:'limit',s:20,v:30},{k:'limit',s:E.TOWN[1]+10,v:40},{k:'rail',s:E.RAIL,alarm:true},{k:'limit',s:E.LAKE[0],v:40}],
  scene:'原型',tips:[],goal:'原型',evalParts:[V19E.close],
  v19extra(lv){nkBuild(lv);}});
 lv.land=(s,side)=>nkLand(lv,s,side);lv.noRail=(s,side)=>nkNoRail(lv,s,side);lv.gpY=nkMinY(lv)-8;lv.gpCol=0x3e3a2a;
 G20_REGION.hakone='箱根';GTOPIC.hakone='箱根';USE.hakone=['油門','煞車','方向盤'];
 LEVELS.push(lv);window.__hk={lv,E,G};return LEVELS.length-1;})()`;
