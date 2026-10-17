/* [UI] v24 熱門路線地圖、租車流程章節、車款尺寸與 EV 冬季提醒、徽章（獨立區塊；遊戲端 API 不在時用備援）
   期待的遊戲端 API（[GAME] v24 提供；沒有時用 LEVELS 的路線關卡與本區塊內建內容）：
   window.__v24routes = [{key, name?, pref:'長野', area?:'關東・甲信', lon?, lat?, km?:120, points?:['…','…'], seasons?:['winter','spring','summer','autumn']}]
   window.__v24story  = {chapters:[{key, title, sub?, type?:'inspect'|'fuel'|'etc'|'nav'|'order'|'check'|'info', steps?:['…']}], isDone?(key)→bool, markDone?(key)}
   window.__v24cars   = {carKey:{dims?:[長,寬,高] 公尺, ev?:true, tall?:true, notes?:['…'], winterRange?:'…'}}（也接受 GCARS[k].dims／.ev） */
const UI24={view:'map',sea:'all',area:'all',ch:null};
{const st=document.createElement('style');st.id='uiv24';st.textContent=
 '.u24-ov>.sheet{max-width:760px}.u24-body{display:grid;gap:14px}'+
 '.u24-chback{order:-1;flex:none;min-height:44px;min-width:44px;padding:0 12px 0 8px;border-radius:999px;border:1px solid var(--u-line2,rgba(190,215,235,.26));background:rgba(255,255,255,.08);color:var(--fg);font:700 14px/1 var(--body);display:inline-flex;align-items:center;gap:4px;cursor:pointer}'+
 '.u24-chback::before{content:"";width:8px;height:8px;margin:0 3px 0 5px;border-left:2.5px solid currentColor;border-bottom:2.5px solid currentColor;transform:rotate(45deg)}.u24-chback[hidden]{display:none}'+
 /* 篩選列 */
 '.u24-tools{display:grid;gap:10px}.u24-tools .seg{max-width:420px}.u24-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.u24-chips::-webkit-scrollbar{display:none}'+
 '.u24-chip{flex:none;min-height:40px;padding:4px 14px;border-radius:999px;border:1px solid var(--u-line2,rgba(190,215,235,.26));background:rgba(255,255,255,.05);color:#d6e1ea;font:600 14px/1 var(--body);cursor:pointer}'+
 '.u24-chip[aria-pressed="true"]{background:var(--u-y,#ffd100);border-color:var(--u-y,#ffd100);color:#111;font-weight:800}'+
 /* 地圖 */
 '.u24-map{position:relative;width:100%;max-width:min(100%,calc((100vh - 230px)*.91));margin:0 auto;aspect-ratio:310/340;border-radius:16px;background:radial-gradient(120% 90% at 30% 20%,#122436,#0a141d);border:1px solid var(--u-line,rgba(190,215,235,.14));overflow:hidden}'+
 '.u24-map svg{position:absolute;inset:0;width:100%;height:100%}'+
 '.u24-pin{position:absolute;min-width:44px;min-height:44px;margin:-22px 0 0 -22px;padding:0;border:0;background:transparent;cursor:pointer;display:grid;place-items:center}'+
 '.u24-pin i{display:flex;align-items:center;gap:4px;padding:4px 9px 4px 6px;border-radius:999px;background:#101b25;border:2px solid var(--u-y,#ffd100);color:#fff;font:700 13px/1 var(--body);font-style:normal;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.4)}'+
 '.u24-pin i::before{content:"";width:9px;height:9px;background:var(--u-y,#ffd100);transform:rotate(45deg);flex:none}.u24-pin i b{font:800 12px/1 var(--num);color:#111;background:var(--u-y,#ffd100);border-radius:999px;padding:2px 6px}'+
 '.u24-pin.on i{background:var(--u-y,#ffd100);color:#111}.u24-pin.on i b{background:#111;color:var(--u-y,#ffd100)}.u24-pin.dim{opacity:.35}'+
 /* 路線卡 */
 '.u24-rlist{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}.u24-empty{color:var(--u-mut,#9fb2c2);font-size:14px;padding:8px 2px}'+
 '.u24-rc{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;text-align:left;padding:12px 14px;border-radius:14px;background:var(--u-card,#13202c);border:1px solid var(--u-line,rgba(190,215,235,.14));border-top:3px solid var(--u-line2);color:var(--fg);cursor:pointer;min-height:44px}'+
 '.u24-rc small{grid-column:1;font-size:12.5px;color:var(--u-mut,#9fb2c2);font-weight:700}.u24-rc b{grid-column:1;font-size:17px;line-height:1.3}'+
 '.u24-rc .u24-gr{grid-column:2;grid-row:1/3;align-self:start;text-align:center;min-width:44px}.u24-gr em{display:block;font:800 18px/1 var(--num);font-style:normal;padding:6px 8px;border-radius:8px;border:1px solid var(--u-line2);color:var(--u-mut)}'+
 '.u24-gr em.A{background:#6fd6a0;color:#0b141c;border-color:#6fd6a0}.u24-gr em.B{background:#8fd3ff;color:#0b141c;border-color:#8fd3ff}.u24-gr em.C{background:#ffd100;color:#0b141c;border-color:#ffd100}.u24-gr span{display:block;margin-top:3px;font-size:11px;color:#ffd100;letter-spacing:1px}'+
 '.u24-rc ul{grid-column:1/-1;margin:0;padding-left:1.1em;font-size:13px;line-height:1.5;color:#c9d6e0}.u24-rc li{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
 '.u24-rc .u24-meta{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.u24-km{font:700 12.5px/1 var(--num);color:#8fd3ff;margin-right:4px}'+
 '.u24-sc{font-size:12px;font-weight:700;padding:3px 8px;border-radius:999px;border:1px solid}.u24-sc.s-winter{color:#8fd3ff;border-color:rgba(143,211,255,.5)}.u24-sc.s-spring{color:#ffb3cf;border-color:rgba(255,179,207,.5)}.u24-sc.s-summer{color:#ffb35a;border-color:rgba(255,179,90,.5)}.u24-sc.s-autumn{color:#e8945a;border-color:rgba(232,148,90,.5)}'+
 '.u24-rc.s-winter{border-top-color:#8fd3ff}.u24-rc.s-summer{border-top-color:#ffaa5a}.u24-rc.s-autumn{border-top-color:#e68c3c}.u24-rc.s-spring{border-top-color:#ff9fc2}'+
 /* 租車流程 */
 '.u24-prog{display:grid;gap:6px}.u24-prog b{font:700 15px var(--body)}.u24-prog i{display:block;height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}.u24-prog i::before{content:"";display:block;height:100%;width:var(--p,0%);background:var(--u-y,#ffd100)}'+
 '.u24-chl{display:grid;gap:8px}.u24-ch{display:grid;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:4px 12px;padding:12px 14px;border-radius:14px;background:var(--u-card,#13202c);border:1px solid var(--u-line);text-align:left;color:var(--fg);cursor:pointer;min-height:64px}'+
 '.u24-ch .n{font:700 24px/1 var(--num);color:var(--u-y,#ffd100)}.u24-ch b{font-size:16px;display:block}.u24-ch small{display:block;font-size:13px;color:var(--u-mut,#9fb2c2);margin-top:2px}'+
 '.u24-ch em{font-style:normal;font-size:12.5px;font-weight:800;padding:4px 10px;border-radius:999px;border:1px solid var(--u-line2);color:var(--u-mut)}.u24-ch.done em{background:#6fd6a0;border-color:#6fd6a0;color:#0b141c}.u24-ch.done{border-color:rgba(111,214,160,.5)}'+
 '.u24-step{display:grid;gap:12px}.u24-step h3{margin:0;font-size:19px}.u24-step p{margin:0;font-size:15px;line-height:1.7;color:#d3dee7}'+
 '.u24-fb{padding:10px 14px;border-radius:12px;font-size:14.5px;line-height:1.6;border-left:4px solid}.u24-fb[hidden]{display:none}.u24-fb.ok{background:rgba(111,214,160,.1);border-color:#6fd6a0}.u24-fb.bad{background:rgba(255,91,79,.1);border-color:#ff5b4f}.u24-fb.mid{background:rgba(255,209,0,.08);border-color:#ffd100}'+
 '.u24-act{display:flex;flex-wrap:wrap;gap:8px}.u24-act .btn{min-height:48px}'+
 '.u24-car{position:relative;width:100%;max-width:320px;margin:0 auto;aspect-ratio:200/330}.u24-car svg{position:absolute;inset:0;width:100%;height:100%}.u24-car .u24-miss{position:absolute;inset:0;border:0;background:transparent;cursor:pointer}'+
 '.u24-hit{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:0;background:transparent;cursor:pointer}.u24-hit.found{border:3px solid #6fd6a0;background:rgba(111,214,160,.18)}'+
 '.u24-cnt{font:700 15px var(--body);color:#ffd100}'+
 '.u24-noz{display:grid;gap:8px}.u24-noz .btn{display:flex;align-items:center;gap:12px;text-align:left;min-height:56px;border-left:8px solid}.u24-noz .btn small{display:block;font-weight:500;font-size:13px;color:var(--u-mut)}'+
 '.u24-lid{justify-self:start;padding:8px 14px;border-radius:10px;background:#f2f2f2;color:#111;font-weight:800;border:3px solid #d8322a}'+
 '.u24-etc{position:relative;height:150px;border-radius:14px;background:#0b141c;border:1px solid var(--u-line);overflow:hidden}'+
 '.u24-etcbox{position:absolute;left:50%;top:22px;width:200px;margin-left:-100px;height:64px;border-radius:10px;background:#2a333c;border:2px solid #4a5560}.u24-etcbox::after{content:"";position:absolute;left:24px;right:24px;top:10px;height:6px;border-radius:3px;background:#0b0f13}'+
 '.u24-etcbox i{position:absolute;right:12px;bottom:10px;width:10px;height:10px;border-radius:50%;background:#555;font-style:normal}.u24-etcbox i.on{background:#6fd6a0;box-shadow:0 0 8px #6fd6a0}'+
 '.u24-card{position:absolute;left:50%;top:92px;width:150px;margin-left:-75px;height:44px;border-radius:6px;background:linear-gradient(135deg,#7b4fd6,#4b2c9a);color:#fff;font:800 13px/44px var(--num);text-align:center;letter-spacing:.1em;transition:transform .7s cubic-bezier(.3,.7,.2,1),opacity .7s}'+
 '.u24-card.in{transform:translateY(-78px) scaleY(.35);opacity:.15}@media (prefers-reduced-motion:reduce){.u24-card{transition:none}}'+
 '.u24-say{justify-self:start;padding:8px 14px;border-radius:12px;background:#1d2d3c;border:1px solid var(--u-line2);font-size:14px}.u24-say[hidden]{display:none}'+
 '.u24-ord{display:grid;gap:8px}.u24-ord .btn{text-align:left;min-height:52px;white-space:normal;line-height:1.4;display:flex;gap:10px;align-items:center}.u24-ord .btn b{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);font:800 14px var(--num)}'+
 '.u24-ord .btn.done{border-color:#6fd6a0;background:rgba(111,214,160,.1)}.u24-ord .btn.done b{background:#6fd6a0;color:#0b141c}.u24-ord .btn.no{border-color:#ff5b4f}'+
 '.u24-chk{display:grid;gap:8px}.u24-chk label{display:flex;align-items:flex-start;gap:12px;min-height:48px;padding:10px 12px;border-radius:12px;background:var(--u-card);border:1px solid var(--u-line);font-size:15px;line-height:1.5;cursor:pointer}.u24-chk input{width:24px;height:24px;flex:none;accent-color:#ffd100;margin:0}.u24-chk small{display:block;color:var(--u-mut);font-size:13px}'+
 /* 徽章 */
 '.u24-bsum{font:700 15px var(--body)}.u24-bgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}'+
 '.u24-bd{display:grid;justify-items:center;text-align:center;gap:6px;padding:14px 10px;border-radius:14px;background:var(--u-card);border:1px solid var(--u-line)}'+
 '.u24-bd i{width:46px;height:46px;display:grid;place-items:center;margin:6px 0;font:900 15px/1 var(--body);font-style:normal;color:#111;background:#ffd100;border:3px solid #111;outline:2px solid #ffd100;transform:rotate(45deg);border-radius:6px}.u24-bd i span{transform:rotate(-45deg)}'+
 '.u24-bd b{font-size:14px;line-height:1.35}.u24-bd small{font-size:12px;color:var(--u-mut);line-height:1.4}.u24-bd.off i{background:transparent;color:#5d6e7c;border-color:#3a4855;outline-color:transparent}.u24-bd.off b{color:#9fb2c2}'+
 /* 首頁、圖鑑分頁入口 */
 '.u24-hl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.u24-hl .btn{display:grid;gap:2px;text-align:left;min-height:64px;padding:10px 14px;border-radius:14px;background:var(--u-card,#13202c);border:1px solid var(--u-line)}.u24-hl .btn b{font-size:15px}.u24-hl .btn small{font-size:12.5px;color:var(--u-mut);font-weight:500}'+
 '#gmPane_guide .gm-menurow #u24StoryBtn::before{content:"";position:absolute;top:14px;left:16px;width:40px;height:30px;border-radius:7px;background:#8fd3ff;clip-path:polygon(0 45%,18% 10%,82% 10%,100% 45%,100% 100%,0 100%)}#u24StoryBtn::after{content:"取車、加油、ETC、事故處理"}'+
 '#gmPane_guide .gm-menurow #u24BadgeBtn::before{content:"";position:absolute;top:14px;left:20px;width:28px;height:28px;background:#6fd6a0;border:3px solid #111;transform:rotate(45deg);border-radius:5px}#u24BadgeBtn::after{content:"完成路線、全 A、章節"}'+
 '.u24-trip{margin:6px 0 0;min-height:44px;font-size:14px;border-radius:999px;padding:6px 16px}'+
 /* 車款 */
 '.u24-dim{font:600 12.5px/1.3 var(--num);color:#d6e1ea}.u24-cn{font-size:12px;color:#ffcf9a;line-height:1.45}'+
 '.u24-evban{padding:10px 14px;border-radius:12px;background:rgba(143,211,255,.1);border:1px solid rgba(143,211,255,.5);border-left:5px solid #8fd3ff;font-size:14px;line-height:1.6;color:#e2f4ff}.u24-evban[hidden]{display:none}.u24-evban b{display:block;color:#8fd3ff}';
 UI24.st=st;document.head.appendChild(st);}
/* ---------- 共用：覆蓋頁 ---------- */
function u24Ov(id,eyebrow,title){let el=$(id);if(el)return el;el=gameEl('div','overlay gm-book u24-ov',null,$('app'));el.id=id;el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby',id+'T');
 el.innerHTML='<div class="sheet"><div class="gm-bhead"><div><div class="eyebrow"></div><h2 class="title" id="'+id+'T"></h2></div><button class="btn u24-x" type="button">關閉</button></div><div class="u24-body"></div></div>';
 el.querySelector('.eyebrow').textContent=eyebrow;el.querySelector('h2').textContent=title;el.querySelector('.u24-x').addEventListener('click',()=>u24Close(el));try{ui22Deco();}catch(e){}return el;}
function u24Open(el){const back=['menu','brief','result','pause','demoEnd'].filter(o=>$(o)&&!$(o).hidden);for(const o of['menu','brief','result','pause','demoEnd'])if($(o))$(o).hidden=true;
 el._back=back;el.hidden=false;el.scrollTop=0;try{ui22Deco();}catch(e){}setTimeout(()=>{const b=el.querySelector('.u24-x');if(b)b.focus({preventScroll:true});},30);}
function u24Close(el){if(!el||el.hidden)return;el.hidden=true;const b=el._back||[];for(const o of b)$(o).hidden=false;if(!b.length)show('menu');if(state==='menu'&&typeof renderLevels==='function')try{renderLevels();}catch(e){}}
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const ov=[...document.querySelectorAll('#app>.u24-ov')].find(o=>!o.hidden);if(!ov)return;if(GDOC.stack.length)return;e.stopImmediatePropagation();e.preventDefault();
 if(ov.id==='v24Story'&&UI24.ch){u24StoryList();return;}u24Close(ov);},true);
/* ================= 1. 熱門路線：地圖＋列表 ================= */
const U24_SEA=[['all','全部'],['winter','冬'],['spring','春'],['summer','夏'],['autumn','秋']],U24_SN={winter:'冬',spring:'春',summer:'夏',autumn:'秋'};
// 縣市座標（經度、緯度）與地區
const U24_LL={北海道:[142.6,43.4],青森:[140.8,40.7],岩手:[141.2,39.6],宮城:[140.9,38.3],秋田:[140.3,39.7],山形:[140.2,38.4],福島:[140.4,37.4],栃木:[139.8,36.6],群馬:[139.0,36.4],茨城:[140.3,36.3],千葉:[140.2,35.6],東京:[139.7,35.7],神奈川:[139.4,35.4],山梨:[138.6,35.6],長野:[138.2,36.3],新潟:[138.9,37.6],富山:[137.2,36.6],石川:[136.6,36.6],福井:[136.2,35.9],岐阜:[137.0,35.9],靜岡:[138.3,35.0],愛知:[137.1,35.0],三重:[136.4,34.6],京都:[135.7,35.1],大阪:[135.5,34.7],兵庫:[134.9,35.0],奈良:[135.8,34.4],和歌山:[135.4,33.9],滋賀:[136.1,35.2],鳥取:[133.8,35.4],島根:[132.7,35.2],岡山:[133.8,34.8],廣島:[132.6,34.5],山口:[131.5,34.2],德島:[134.3,33.9],香川:[133.9,34.2],愛媛:[132.8,33.7],高知:[133.4,33.4],福岡:[130.6,33.6],佐賀:[130.1,33.3],長崎:[129.9,32.9],熊本:[130.8,32.7],大分:[131.4,33.2],宮崎:[131.3,32.1],鹿兒島:[130.5,31.6],沖繩:[127.8,26.4]};
const U24_AREA_OF=p=>p==='北海道'?'北海道':/青森|岩手|宮城|秋田|山形|福島/.test(p)?'東北':/栃木|群馬|茨城|千葉|東京|神奈川|山梨|長野/.test(p)?'關東・甲信':/新潟|富山|石川|福井|岐阜|靜岡|愛知/.test(p)?'中部・北陸':/三重|京都|大阪|兵庫|奈良|和歌山|滋賀/.test(p)?'近畿':/鳥取|島根|岡山|廣島|山口|德島|香川|愛媛|高知/.test(p)?'中國・四國':/沖繩/.test(p)?'沖繩':/福岡|佐賀|長崎|熊本|大分|宮崎|鹿兒島|九州/.test(p)?'九州':'其他';
const U24_AREAS=['北海道','東北','關東・甲信','中部・北陸','近畿','中國・四國','九州','沖繩','其他'];
function u24Proj(lon,lat){if(lat<28.6){lon+=8.6;lat+=4.6;}return[(lon-128.6)*16.6+10,(45.9-lat)*20+10];}
const U24_LAND=[[[141.9,45.5],[142.5,45.1],[143.9,44.2],[145.3,44.3],[145.8,43.4],[144.3,42.9],[143.3,42],[141.7,42.6],[140.4,41.4],[139.9,42.2],[140.5,43.2],[141.4,43.3],[141.6,44.4]],
 [[141.4,41.4],[141.5,40.4],[142,39.6],[141.5,38.4],[141,37.5],[140.9,36.5],[140.6,35.7],[139.8,34.9],[139.1,35.2],[138.8,34.6],[138.2,34.6],[137,34.6],[136.8,34.3],[135.8,33.5],[135.1,34.2],[135.3,34.7],[134.2,34.7],[133,34.4],[132,33.9],[131,34],[130.9,34.4],[131.8,34.7],[132.6,35.4],[133.5,35.5],[134.6,35.6],[135.6,35.5],[136,36],[136.7,36.9],[137.3,37.5],[137,36.8],[138.5,37.4],[139.4,38.2],[139.9,39.6],[140,40.6],[140.3,41.2]],
 [[132.4,33.3],[133,32.7],[134.2,33.2],[134.7,33.8],[134.6,34.2],[133.6,34.4],[132.9,34.1],[132.1,33.8]],
 [[129.8,33.4],[130.9,33.9],[131.6,33.6],[131.9,32.6],[131.4,31.4],[130.7,31],[130.2,31.4],[130.2,32.2],[129.6,32.6],[129.6,33.2]],
 [[127.65,26.08],[127.95,26.45],[128.3,26.85],[128.12,26.62],[127.8,26.25]]];
function u24LvLen(lv){try{const n=(lv.segs||[]).reduce((a,s)=>a+(+s.len||0),0);return Math.min(n,lv.finishS||n);}catch(e){return 0;}}
function u24Routes(){const A=window.__v24routes;const byKey=k=>LEVELS.find(l=>l.key===k);let src=[];
 if(Array.isArray(A)&&A.length)src=A.filter(r=>r&&r.key);else src=gameSeq().trip.map(k=>({key:k}));
 return src.map(r=>{const lv=byKey(r.key);const pref=r.pref||(lv?g20RegionName(lv):'')||'其他';const ll=(r.lon!=null&&r.lat!=null)?[+r.lon,+r.lat]:U24_LL[pref]||null;
  let seas=Array.isArray(r.seasons)&&r.seasons.length?r.seasons.slice():null;if(!seas&&lv){const s=g19SeasonOf(lv);seas=s==='all'?['winter','spring','summer','autumn']:[s];}
  const len=lv?u24LvLen(lv):0;const km=r.km!=null?'全程約 '+r.km+' km':len?'練習路段 '+(len/1000).toFixed(1)+' km':'';
  const pts=(Array.isArray(r.points)&&r.points.length?r.points:(lv&&lv.tips||[]).slice(0,2)).map(String);
  return{key:r.key,name:r.name||(lv&&lv.name)||r.key,pref,area:r.area||U24_AREA_OF(pref),ll,km,points:pts,seasons:seas||[],idx:lv?LEVELS.indexOf(lv):-1};});}
function u24RoutesEl(){const el=u24Ov('v24Routes','Routes','熱門路線');const body=el.querySelector('.u24-body');if(body.childElementCount)return el;
 body.innerHTML='<div class="u24-tools"><div class="seg u24-view" role="group" aria-label="顯示方式"><button type="button" data-v="map">地圖</button><button type="button" data-v="list">列表</button></div>'+
  '<div class="u24-chips u24-sea" role="group" aria-label="季節"></div><div class="u24-chips u24-area" role="group" aria-label="地區"></div></div><div class="u24-map" hidden></div><div class="u24-rlist" role="list"></div>';
 const sea=body.querySelector('.u24-sea');for(const[v,t]of U24_SEA){const b=gameEl('button','u24-chip',t,sea);b.type='button';b.dataset.v=v;}
 body.querySelector('.u24-view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;UI24.view=b.dataset.v;u24RoutesRender();});
 sea.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;UI24.sea=b.dataset.v;u24RoutesRender();});
 body.querySelector('.u24-area').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;UI24.area=b.dataset.v;u24RoutesRender();});return el;}
function u24RoutesRender(){const el=$('v24Routes');if(!el)return;const body=el.querySelector('.u24-body');const R=u24Routes();UI24.R=R;
 body.querySelectorAll('.u24-view button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===UI24.view)));
 body.querySelectorAll('.u24-sea button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===UI24.sea)));
 const areas=U24_AREAS.filter(a=>R.some(r=>r.area===a));if(UI24.area!=='all'&&!areas.includes(UI24.area))UI24.area='all';
 const ar=body.querySelector('.u24-area');ar.textContent='';for(const a of['all',...areas]){const b=gameEl('button','u24-chip',a==='all'?'全部地區':a,ar);b.type='button';b.dataset.v=a;b.setAttribute('aria-pressed',String(a===UI24.area));}
 const okS=r=>UI24.sea==='all'||r.seasons.includes(UI24.sea),okA=r=>UI24.area==='all'||r.area===UI24.area;const show=R.filter(r=>okS(r)&&okA(r));
 // 地圖
 const map=body.querySelector('.u24-map');map.hidden=UI24.view!=='map';
 if(!map.hidden){let svg='<svg viewBox="0 0 310 340" aria-hidden="true"><rect x="124" y="292" width="40" height="40" rx="6" fill="none" stroke="rgba(190,215,235,.25)" stroke-dasharray="4 3"/>';
  for(const poly of U24_LAND)svg+='<polygon points="'+poly.map(([lo,la])=>u24Proj(lo,la).map(v=>v.toFixed(1)).join(',')).join(' ')+'" fill="#24384a" stroke="#4d6a82" stroke-width="1.2" stroke-linejoin="round"/>';
  map.innerHTML=svg+'</svg>';map.setAttribute('role','group');map.setAttribute('aria-label','日本地圖：點地點看路線');
  const groups={};for(const r of R){if(!r.ll)continue;(groups[r.pref]=groups[r.pref]||{pref:r.pref,area:r.area,ll:r.ll,list:[]}).list.push(r);}
  for(const g of Object.values(groups)){const[x,y]=u24Proj(g.ll[0],g.ll[1]);const n=g.list.filter(r=>okS(r)).length;const b=gameEl('button','u24-pin'+(UI24.area===g.area?' on':'')+(n?'':' dim'),'<i></i>',map);b.type='button';
   b.style.left=(x/310*100).toFixed(2)+'%';b.style.top=(y/340*100).toFixed(2)+'%';b.querySelector('i').textContent=g.pref;const c=gameEl('b','',String(g.list.length),b.querySelector('i'));
   b.setAttribute('aria-label',g.pref+'：'+g.list.length+' 條路線');b.addEventListener('click',()=>{UI24.area=UI24.area===g.area?'all':g.area;u24RoutesRender();const l=body.querySelector('.u24-rlist');if(l&&UI24.area!=='all')l.scrollIntoView({block:'nearest',behavior:'smooth'});});}}
 // 卡片
 const list=body.querySelector('.u24-rlist');list.textContent='';const recs=gameRecs();
 if(!show.length)gameEl('p','u24-empty','這個條件沒有路線，換個季節或地區看看。',list);
 for(const r of show){const g=best[r.key],rec=recs[r.key]||{};const b=gameEl('button','u24-rc s-'+(r.seasons.length===1?r.seasons[0]:'all'),'<small></small><b></b><div class="u24-gr"><em></em><span></span></div><ul></ul><div class="u24-meta"></div>',list);b.type='button';b.setAttribute('role','listitem');
  b.children[0].textContent=r.area+(r.pref&&r.pref!==r.area?' · '+r.pref:'');b.children[1].textContent=r.name;const em=b.querySelector('.u24-gr em');em.textContent=/^[ABC]$/.test(g)?g:'—';if(/^[ABC]$/.test(g))em.classList.add(g);b.querySelector('.u24-gr span').textContent=rec.s!=null?gStarStr(rec.s):'';
  const ul=b.querySelector('ul');for(const p of r.points.slice(0,2))gameEl('li','',null,ul).textContent=p;
  const m=b.querySelector('.u24-meta');if(r.km)gameEl('span','u24-km',r.km,m);for(const s of['winter','spring','summer','autumn'])if(r.seasons.includes(s))gameEl('span','u24-sc s-'+s,U24_SN[s],m);
  b.setAttribute('aria-label',r.name+'，'+r.area+'，'+(r.km||'')+'，季節 '+r.seasons.map(s=>U24_SN[s]).join('')+(g?'，最佳 '+g:''));
  if(r.idx<0){b.disabled=true;b.style.opacity=.5;}else b.addEventListener('click',()=>{const el=$('v24Routes');el.hidden=true;el._back=[];openBrief(r.idx);});}}
function u24RoutesOpen(){const el=u24RoutesEl();if(settings.season&&UI24.sea==='all'&&!UI24.seaSet){UI24.sea=settings.season==='winter'?'winter':'all';}UI24.seaSet=true;u24RoutesRender();u24Open(el);}
/* ================= 2. 租車流程 ================= */
const U24_CH=[{key:'pickup',title:'取車：車況檢查',sub:'和店員一起繞車一圈，找出刮痕',type:'inspect'},{key:'etc',title:'ETC 卡',sub:'插卡、確認，再過收費站',type:'etc'},
 {key:'nav',title:'導航設定',sub:'用電話號碼找目的地最快',type:'nav'},{key:'fuel',title:'加油',sub:'選對油種，還車前加滿',type:'fuel'},
 {key:'accident',title:'發生事故時',sub:'照順序做，保險才會理賠',type:'order'},{key:'return',title:'還車',sub:'還車前的檢查清單',type:'check'}];
function u24Chapters(){const S=window.__v24story;if(S&&Array.isArray(S.chapters)&&S.chapters.length)return S.chapters.map(c=>Object.assign({type:(U24_CH.find(x=>x.key===c.key)||{}).type||'info'},c));return U24_CH;}
function u24StLoad(){let o={};try{o=JSON.parse(localStorage.getItem('snowdojo.story')||'{}')||{};}catch(e){}return typeof o==='object'&&!Array.isArray(o)?o:{};}
function u24ChDone(k){const S=window.__v24story;if(S&&S.isDone)try{return !!S.isDone(k);}catch(e){}return !!u24StLoad()[k];}
function u24ChMark(k){const S=window.__v24story;if(S&&S.markDone)try{S.markDone(k);}catch(e){}const o=u24StLoad();o[k]=1;try{localStorage.setItem('snowdojo.story',JSON.stringify(o));}catch(e){}gameSfx('star');}
function u24StoryEl(){const el=u24Ov('v24Story','Rental car','租車流程');if(!el.querySelector('.u24-chback')){const h=el.querySelector('.gm-bhead');const b=gameEl('button','u24-chback','章節',null);b.type='button';b.hidden=true;b.setAttribute('aria-label','回章節列表');h.appendChild(b);b.addEventListener('click',u24StoryList);}return el;}
function u24StoryList(){const el=u24StoryEl();UI24.ch=null;el.querySelector('.u24-chback').hidden=true;el.querySelector('h2').textContent='租車流程';const body=el.querySelector('.u24-body');body.textContent='';
 const C=u24Chapters(),n=C.filter(c=>u24ChDone(c.key)).length;const pg=gameEl('div','u24-prog','<b></b><i></i>',body);pg.children[0].textContent='已完成 '+n+'／'+C.length+' 章'+(n===C.length?'　· 全部完成':'');pg.style.setProperty('--p',Math.round(100*n/C.length)+'%');
 gameEl('p','fine','從租車店到還車，照實際會遇到的順序練一次。每章 1～2 分鐘，做完會拿到徽章。',body);
 const L=gameEl('div','u24-chl',null,body);C.forEach((c,i)=>{const d=u24ChDone(c.key);const b=gameEl('button','u24-ch'+(d?' done':''),'<span class="n"></span><span><b></b><small></small></span><em></em>',L);b.type='button';b.dataset.ch=c.key;
  b.querySelector('.n').textContent=i+1;b.querySelector('b').textContent=c.title;b.querySelector('small').textContent=c.sub||'';b.querySelector('em').textContent=d?'完成 ✓':'開始';b.addEventListener('click',()=>u24StoryCh(c.key));});
 el.scrollTop=0;}
function u24StoryOpen(k){const el=u24StoryEl();u24Open(el);if(k)u24StoryCh(k);else u24StoryList();}
function u24Fb(box,cls,html){box.hidden=false;box.className='u24-fb '+cls;box.innerHTML=html;}
function u24Finish(sec,key,txt){const a=gameEl('div','u24-act',null,sec);const b=gameEl('button','btn primary','完成這一章',a);b.type='button';b.id='u24ChDone';b.addEventListener('click',()=>{u24ChMark(key);u24StoryList();});if(txt)a.before(Object.assign(document.createElement('p'),{textContent:txt}));}
function u24StoryCh(key){const el=u24StoryEl();const C=u24Chapters();const c=C.find(x=>x.key===key);if(!c)return u24StoryList();UI24.ch=key;el.querySelector('.u24-chback').hidden=false;el.querySelector('h2').textContent=c.title;
 const body=el.querySelector('.u24-body');body.textContent='';const sec=gameEl('section','u24-step',null,body);el.scrollTop=0;const fb=()=>{const f=gameEl('div','u24-fb',null,sec);f.hidden=true;f.setAttribute('role','status');f.setAttribute('aria-live','polite');return f;};
 const T=c.type;
 if(T==='inspect'){sec.insertAdjacentHTML('beforeend','<p>取車時和店員一起繞車一圈。下面這台車有 <b>3 個刮痕</b>，點出來。</p><div class="u24-cnt" id="u24Cnt">找到 0／3</div>');
  const car=gameEl('div','u24-car',null,sec);car.innerHTML='<svg viewBox="0 0 200 330" aria-hidden="true"><rect x="30" y="12" width="140" height="306" rx="44" fill="#c9cdd2" stroke="#7a828b" stroke-width="3"/><rect x="46" y="70" width="108" height="56" rx="14" fill="#36414c"/><rect x="50" y="210" width="100" height="44" rx="12" fill="#36414c"/><rect x="40" y="134" width="120" height="70" rx="8" fill="#b7bcc2"/><rect x="18" y="62" width="14" height="44" rx="5" fill="#22282e"/><rect x="168" y="62" width="14" height="44" rx="5" fill="#22282e"/><rect x="18" y="228" width="14" height="44" rx="5" fill="#22282e"/><rect x="168" y="228" width="14" height="44" rx="5" fill="#22282e"/>'+
   '<path d="M52 24 l6 3 l5 -2 l6 3" stroke="#6c737a" stroke-width="2" fill="none"/><path d="M162 160 l-3 7 l2 6 l-3 7" stroke="#6c737a" stroke-width="2" fill="none"/><path d="M118 300 l7 2 l5 -3 l7 3" stroke="#6c737a" stroke-width="2" fill="none"/></svg>';
  const miss=gameEl('button','u24-miss',null,car);miss.type='button';miss.setAttribute('aria-label','車身其他地方');const f=fb();let n=0;
  miss.addEventListener('click',()=>u24Fb(f,'mid','這裡沒有問題。看仔細一點：保險桿角落、車門下緣、後保險桿最容易有刮痕。'));
  for(const[x,y,w]of[[60,26,'前保險桿左側'],[160,170,'右側車門下緣'],[127,300,'後保險桿']]){const h=gameEl('button','u24-hit',null,car);h.type='button';h.style.left=(x/200*100)+'%';h.style.top=(y/330*100)+'%';h.setAttribute('aria-label','檢查：'+w);
   h.addEventListener('click',()=>{if(h.classList.contains('found'))return;h.classList.add('found');n++;$('u24Cnt').textContent='找到 '+n+'／3';gameSfx('tap');
    if(n<3)u24Fb(f,'ok','找到了：'+w+'。請店員在「車況確認單」上標出來。');else{u24Fb(f,'ok','<b>3 個都找到了。</b>真的取車時：每個刮痕都要標在車況確認單上，並用手機拍照（車頂、保險桿下緣、輪框也拍）。還車時才不會被算到你頭上。');if(!$('u24ChDone'))u24Finish(sec,key);}});}}
 else if(T==='fuel'){sec.insertAdjacentHTML('beforeend','<p>還車前要加滿油。加油口蓋內側貼著這台車的油種：</p><div class="u24-lid">レギュラー（一般汽油）</div><p>要拿哪一支油槍？</p>');
  const box=gameEl('div','u24-noz',null,sec);const f=fb();
  for(const[k,t,s,c]of[['reg','レギュラー（紅色）','一般汽油','#e2412f'],['hi','ハイオク（黃色）','高級汽油','#f2c200'],['dsl','軽油（綠色）','柴油','#2fa04f']]){const b=gameEl('button','btn','<span><b></b><small></small></span>',box);b.type='button';b.style.borderLeftColor=c;b.querySelector('b').textContent=t;b.querySelector('small').textContent=s;
   b.addEventListener('click',()=>{if(k==='reg'){u24Fb(f,'ok','<b>對。</b>租車大多是レギュラー。加完說「満タン」（加滿），收據留著，還車時店員可能會看。');if(!$('u24ChDone'))u24Finish(sec,key,'自助加油站的油槍顏色：紅＝レギュラー、黃＝ハイオク、綠＝軽油。');}
    else if(k==='hi')u24Fb(f,'mid','可以加，但沒必要、比較貴。加油口蓋寫レギュラー就加レギュラー。');else u24Fb(f,'bad','<b>不行！</b>軽油是柴油，不是「比較輕的汽油」。汽油車加了柴油會故障，修理費很高。');});}}
 else if(T==='etc'){sec.insertAdjacentHTML('beforeend','<p>租車多半可以加租 ETC 卡。發動引擎前把卡插好，機器會用日文說卡已插入。</p>');
  const st=gameEl('div','u24-etc','<div class="u24-etcbox"><i></i></div><div class="u24-card">ETC</div>',sec);const say=gameEl('div','u24-say','「ETCカードが挿入されました」＝ETC 卡已插入',sec);say.hidden=true;const f=fb();
  const a=gameEl('div','u24-act',null,sec);const b=gameEl('button','btn primary','插入 ETC 卡',a);b.type='button';b.id='u24EtcIn';
  b.addEventListener('click',()=>{st.querySelector('.u24-card').classList.add('in');b.disabled=true;setTimeout(()=>{st.querySelector('.u24-etcbox i').classList.add('on');say.hidden=false;gameSfx('ok');
   u24Fb(f,'ok','過收費站：走「ETC」或「ETC専用」車道，時速 20 以下慢慢通過。柵欄沒開就停下來，<b>不要倒車</b>，按對講機或等工作人員。還車時記得把卡拔出來。');if(!$('u24ChDone'))u24Finish(sec,key);},750);});}
 else if(T==='nav'){sec.insertAdjacentHTML('beforeend','<p>要去飯店。導航上哪一種方法最快、最不容易出錯？</p>');const box=gameEl('div','u24-noz',null,sec);const f=fb();
  for(const[k,t,s]of[['tel','電話號碼','輸入飯店或景點的電話'],['addr','地址','日文地址一個字一個字輸入'],['name','名稱','輸入店名或地名']]){const b=gameEl('button','btn','<span><b></b><small></small></span>',box);b.type='button';b.style.borderLeftColor='#8fd3ff';b.querySelector('b').textContent=t;b.querySelector('small').textContent=s;
   b.addEventListener('click',()=>{if(k==='tel'){u24Fb(f,'ok','<b>對。</b>日本的車用導航幾乎都能用電話號碼找地點：飯店、景點、餐廳都可以，出發前先把電話抄好。');if(!$('u24ChDone'))u24Finish(sec,key,'出發前：請店員把導航語言切成英文（有些車可選中文），路線選「一般道路優先」可以避開收費道路。');}
    else if(k==='addr')u24Fb(f,'mid','可以，但日文地址很難在車上輸入，容易選錯。用電話號碼比較快。');else u24Fb(f,'mid','同名的地方很多，常常跳出一長串。用電話號碼比較準。');});}}
 else if(T==='order'){const ST=['開雙黃燈，在車後方放三角警示牌，人退到護欄外','有人受傷先打 119，再打 110 報警（再小的擦撞都要報警）','拍照，記下對方車牌和聯絡方式（不要私下和解）','打電話給租車公司','等警察到場，事後申請事故證明（保險理賠要用）'];
  sec.insertAdjacentHTML('beforeend','<p>高速公路上輕微追撞了。照<b>正確順序</b>點下面的步驟：</p>');const box=gameEl('div','u24-ord',null,sec);const f=fb();let nx=0;
  const ord=[2,0,4,1,3];for(const i of ord){const b=gameEl('button','btn','<b></b><span></span>',box);b.type='button';b.dataset.i=i;b.querySelector('span').textContent=ST[i];
   b.addEventListener('click',()=>{if(b.classList.contains('done'))return;if(+b.dataset.i===nx){b.classList.add('done');b.classList.remove('no');b.querySelector('b').textContent=++nx;gameSfx('tap');
     if(nx<ST.length)u24Fb(f,'ok','對，下一步呢？');else{u24Fb(f,'ok','<b>順序正確。</b>先保護自己和後方來車，再報警。沒有警察的事故證明，保險可能不賠；也不要在現場私下和解或付錢。');if(!$('u24ChDone'))u24Finish(sec,key);}}
    else{b.classList.add('no');u24Fb(f,'bad',nx===0?'先確保安全：雙黃燈、三角警示牌、人退到護欄外，避免第二次事故。':nx===1?'安全之後先報警（有人受傷先打 119）。':'還沒輪到這一步，想想還差什麼。');}});}}
 else if(T==='check'){const IT=[['加滿油，收據留著','満タン返し：在租車店附近的加油站加滿'],['拔出 ETC 卡','租來的卡要還，自己的卡別忘了帶走'],['檢查車內遺留物','後車廂、座椅下、門邊置物格、充電線'],['和店員一起看車況','對照取車時的車況確認單'],['歸還車鑰匙','拿好收據或結算單']];
  sec.insertAdjacentHTML('beforeend','<p>還車前逐項打勾：</p>');const box=gameEl('div','u24-chk',null,sec);const f=fb();
  IT.forEach(([t,s],i)=>{const l=gameEl('label','','<input type="checkbox"><span><b></b><small></small></span>',box);l.querySelector('b').textContent=t;l.querySelector('small').textContent=s;
   l.querySelector('input').addEventListener('change',()=>{const n=[...box.querySelectorAll('input')].filter(x=>x.checked).length;if(n<IT.length)u24Fb(f,'mid','還差 '+(IT.length-n)+' 項。');else{u24Fb(f,'ok','<b>都做完了。</b>還車時間晚了要先打電話給租車公司。');if(!$('u24ChDone'))u24Finish(sec,key);}});});}
 else{const steps=Array.isArray(c.steps)?c.steps:[];const ul=gameEl('ul','list',null,sec);for(const s of steps)gameEl('li','',null,ul).textContent=s;u24Finish(sec,key);}
 try{ui22Deco();}catch(e){}}
/* ================= 3. 車款：尺寸、特性、EV 冬季提醒 ================= */
const U24_DIM={kei:[3.40,1.48,1.65],aqua:[4.05,1.70,1.49],fit:[4.00,1.70,1.54],yaris:[4.18,1.77,1.59],prius:[4.60,1.78,1.43],forester:[4.64,1.83,1.73],freed:[4.31,1.72,1.76],sienta:[4.26,1.70,1.70],noah:[4.70,1.73,1.90],serena:[4.69,1.72,1.87],alphard:[4.99,1.85,1.94],hiace:[5.38,1.88,2.28]};
function u24CarInfo(k){const G=(typeof GCARS!=='undefined'&&GCARS[k])||{},A=(window.__v24cars&&window.__v24cars[k])||{};const dims=A.dims||G.dims||U24_DIM[k]||null;
 const ev=!!(A.ev||G.ev||/電動車|EV/.test(G.n||''));const H=dims&&dims[2];const notes=(A.notes||G.notes||[]).slice();
 if(H>=2.1)notes.push('車高 '+H.toFixed(1)+' m：注意立體停車場、隧道、橋下的「高さ制限」標誌。');if(A.tall||G.tall||(/高頂/.test(G.n||'')))notes.push('車身高而窄：側風大時握穩方向盤，彎道放慢。');
 return{dims,ev,notes,winterRange:A.winterRange||G.winterRange||''};}
function u24CarsDeco(){try{const grid=document.querySelector('#gmCars .gm-cgrid');if(!grid)return;for(const c of grid.children){if(c.querySelector('.u24-dim'))continue;const I=u24CarInfo(c.dataset.v);
  if(I.dims){const d=gameEl('span','u24-dim','長 '+I.dims[0].toFixed(2)+' · 寬 '+I.dims[1].toFixed(2)+' · 高 '+I.dims[2].toFixed(2)+' m',null);const meta=c.querySelector('.gm-cmeta');(meta||c.firstChild).after(d);}
  for(const n of I.notes)gameEl('span','u24-cn',n,c);if(I.ev)c.querySelector('b').textContent=c.querySelector('b').textContent.replace(/(（EV）)?$/,'')+(/EV|電動/.test(c.querySelector('b').textContent)?'':'（EV）');}
 u24EvBanner();}catch(e){__elog(e,'ui24 cars');}}
function u24EvText(){const I=u24CarInfo(settings.car);return I.ev?(I.winterRange||'低溫和暖氣會讓續航明顯變短（可能少 2～4 成）。出發前充飽，先查好沿路的充電站，電量剩一半就開始找充電。'):'';}
function u24EvBanner(){const host=document.querySelector('#gmSec_car')||document.querySelector('#gmCars');if(!host)return;let b=$('u24EvBan');
 if(!b){b=gameEl('div','u24-evban','<b>電動車（EV）冬天續航會變短</b><span></span>',null);b.id='u24EvBan';b.setAttribute('role','note');const cars=$('gmCars');cars?cars.before(b):host.appendChild(b);}
 const t=u24EvText();b.querySelector('span').textContent=t;b.hidden=!t||settings.season!=='winter';}
{const _sc=gameSelectCar;gameSelectCar=function(k){const r=_sc.apply(this,arguments);try{u24EvBanner();}catch(e){}return r;};}
{const _ob=openBrief;openBrief=function(i){const r=_ob.apply(this,arguments);try{const lv=LEVELS[i];const t=u24EvText();if(t&&lv&&!lv.quiz&&(g19SeasonOf(lv)==='winter'||settings.season==='winter')){const n=$('brNote');if(n&&!/續航/.test(n.textContent))n.textContent=(n.textContent?n.textContent+'　':'')+'你選的是電動車：'+t;}}catch(e){}return r;};}
/* ================= 4. 徽章 ================= */
function u24Badges(){const B=[];const R=u24Routes();const C=u24Chapters();const pass=k=>/^[ABC]$/.test(best[k]||'');
 const cert=t=>{try{return gameCertUnlocked(t).ok;}catch(e){return false;}};
 B.push({k:'first',g:'1',t:'第一次過關',h:'任何一關拿到 C 以上',ok:LEVELS.some(l=>!l.free&&pass(l.key))});
 B.push({k:'basic',g:'基',t:'基礎必練全 A',h:'基礎必練每關都拿 A',ok:cert('basic')});B.push({k:'snow',g:'雪',t:'雪地必練全 A',h:'雪地必練每關都拿 A',ok:cert('snow')});
 for(const r of R)B.push({k:'r_'+r.key,g:(r.pref||'').slice(0,1)||'路',t:'路線：'+r.name,h:'完成這條路線',ok:pass(r.key)});
 B.push({k:'routes',g:'全',t:'熱門路線全部完成',h:R.length+' 條路線都完成',ok:R.length>0&&R.every(r=>pass(r.key))});
 B.push({k:'routesA',g:'A',t:'熱門路線全 A',h:'每條路線都拿 A',ok:R.length>0&&R.every(r=>best[r.key]==='A')});
 const qz=LEVELS.filter(l=>l.quiz);B.push({k:'quiz',g:'題',t:'題庫全部通過',h:'每套題庫都過關',ok:qz.length>0&&qz.every(l=>pass(l.key))});
 B.push({k:'ch1',g:'車',t:'租車流程：第一章',h:'完成任一章',ok:C.some(c=>u24ChDone(c.key))});B.push({k:'chAll',g:'✓',t:'租車流程全部完成',h:C.length+' 章都完成',ok:C.every(c=>u24ChDone(c.key))});
 return B;}
function u24BadgesOpen(){const el=u24Ov('v24Badges','Badges','徽章');const body=el.querySelector('.u24-body');body.textContent='';const B=u24Badges(),n=B.filter(b=>b.ok).length;
 gameEl('div','u24-bsum','已取得 '+n+'／'+B.length,body);const g=gameEl('div','u24-bgrid',null,body);g.setAttribute('role','list');
 for(const b of B){const d=gameEl('div','u24-bd'+(b.ok?'':' off'),'<i><span></span></i><b></b><small></small>',g);d.setAttribute('role','listitem');d.querySelector('i span').textContent=b.g;d.querySelector('b').textContent=b.t;d.querySelector('small').textContent=b.ok?'已取得':b.h;d.setAttribute('aria-label',b.t+'：'+(b.ok?'已取得':'未取得，'+b.h));}
 u24Open(el);}
/* ---------- 入口：首頁、圖鑑分頁、關卡分頁 ---------- */
function u24Entries(){try{
 const home=$('gmHome');if(home&&!home.querySelector('.u24-hl')){const C=u24Chapters(),n=C.filter(c=>u24ChDone(c.key)).length,B=u24Badges(),m=B.filter(b=>b.ok).length;
  const w=gameEl('div','u24-hl',null,null);const a=gameEl('button','btn','<b>租車流程</b><small></small>',w);a.type='button';a.id='u24HomeStory';a.querySelector('small').textContent='已完成 '+n+'／'+C.length+' 章';a.addEventListener('click',()=>u24StoryOpen());
  const b=gameEl('button','btn','<b>徽章</b><small></small>',w);b.type='button';b.id='u24HomeBadge';b.querySelector('small').textContent='已取得 '+m+'／'+B.length;b.addEventListener('click',u24BadgesOpen);
  const rt=home.querySelector('.g19-routes');rt?rt.after(w):home.appendChild(w);}
 const all=home&&home.querySelector('.g19-routes .u22-all');if(all&&!all.dataset.u24){const c=all.cloneNode(true);c.dataset.u24='1';c.setAttribute('aria-label','看全部熱門路線（地圖）');all.replaceWith(c);c.addEventListener('click',u24RoutesOpen);}
 const mr=document.querySelector('#gmPane_guide .gm-menurow');if(mr&&!$('u24StoryBtn')){const s=gameEl('button','btn','租車流程',mr);s.id='u24StoryBtn';s.type='button';s.addEventListener('click',()=>u24StoryOpen());const b=gameEl('button','btn','徽章',mr);b.id='u24BadgeBtn';b.type='button';b.addEventListener('click',u24BadgesOpen);}
 const tg=document.querySelector('#levels .gm-lvgrp[data-g="trip"]');if(tg&&!tg.querySelector('.u24-trip')){const b=gameEl('button','btn u24-trip','用地圖挑路線',null);b.type='button';b.addEventListener('click',u24RoutesOpen);const p=tg.querySelector(':scope > p');(p||tg.firstChild).after(b);}
 }catch(e){__elog(e,'ui24 entries');}}
{const _rl=renderLevels;renderLevels=function(){const r=_rl.apply(this,arguments);u24Entries();return r;};}
{const _ms=gameMenuSync;gameMenuSync=function(){const r=_ms.apply(this,arguments);u24Entries();return r;};}
{const _so=gameSettingsOpen;gameSettingsOpen=function(){const r=_so.apply(this,arguments);u24CarsDeco();return r;};}
{const _ss=g19SeasonSet;g19SeasonSet=function(){const r=_ss.apply(this,arguments);try{u24EvBanner();}catch(e){}return r;};}
{const _gb=gameBoot;gameBoot=function(){const r=_gb.apply(this,arguments);try{u24Entries();setTimeout(()=>{const st=UI24.st;if(st&&st.parentNode)st.parentNode.appendChild(st);u24CarsDeco();u24Entries();},0);
  Object.assign(window.__dojo,{UI24,u24RoutesOpen,u24Routes,u24StoryOpen,u24StoryList,u24Chapters,u24ChDone,u24BadgesOpen,u24Badges,u24CarInfo,u24EvText});}catch(e){__elog(e,'ui24 boot');}return r;};}
/* [UI] v24 end */
