// [1.3-MAPFIX] 關卡地圖地名標籤：各寬度（直拿 375／393／430／440、橫拿 874×402）× 中英 × 剛開始／拿過 A（有 A 角標）
//   每個地名 bounding box 都在地圖（.u13-stage）內、字沒被切（scrollWidth ≤ clientWidth）、地名互不重疊、地名不壓到別的圖釘（含 A 角標）、
//   引線終點對到自己地區的圖釘中心；直拿 440 → 橫拿 874×402 轉向後重新排版也要過。
// 用法：cd tools/work && flock /home/claude/wk/chromium.lock node ../suites/tmap13.js
//   LANGS=zh,en（預設兩種）  SHOT=<資料夾>  每個情況另存 #u13Map 截圖（DPR 2，檔名 <lang>_<寬>x<高>_<fresh|graded>.png）
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const STUB=fs.readFileSync(__dirname+'/fxstub.js','utf8');
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
const LANGS=(process.env.LANGS||'zh,en').split(',');const SHOT=process.env.SHOT;if(SHOT)fs.mkdirSync(SHOT,{recursive:true});
const SIZES=process.env.SIZES?process.env.SIZES.split(',').map(x=>x.split('x').map(Number)):[[375,812],[393,852],[430,932],[440,956],[874,402]];   // [1.6-HAKONE] SIZES=874x402 只跑部分
const GRADES={rules:'A',hwy:'B',start:'A',abs:'B',cross:'C',sapporo:'A',karuizawa:'A',mtnsnow:'A',gifu:'A',kyushu:'A',fuji:'A',okinawa:'A',hakkoda:'A',aso:'A'};
let pass=0,fail=0;const ok=(name,c,info)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+name+(info!==undefined?'  '+JSON.stringify(info):''));};
// 量：地圖、每個圖釘（圓＋A 角標）、地名、引線
const MEASURE=()=>{const D=window.__dojo,st=document.querySelector('#u13Map .u13-stage');const S=st.getBoundingClientRect();
 const rr=r=>({l:+(r.left-S.left).toFixed(1),t:+(r.top-S.top).toFixed(1),r:+(r.right-S.left).toFixed(1),b:+(r.bottom-S.top).toFixed(1)});
 const pins=[...st.querySelectorAll('.u13-pin')].map(p=>{const c=p.querySelector('.c').getBoundingClientRect(),a=p.querySelector('.a'),n=p.querySelector('.n');
  return{k:p.dataset.r,c:rr(c),a:a?rr(a.getBoundingClientRect()):null,n:rr(n.getBoundingClientRect()),txt:n.textContent,cut:n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1,fs:parseFloat(getComputedStyle(n).fontSize)};});
 // 引線：u13Map 依 U13_REG 順序替有 at、不在小框的地區各畫一條 line
 const lines=[...st.querySelectorAll('svg>line')],sv=st.querySelector('svg'),sx=S.width/sv.viewBox.baseVal.width,sy=S.height/sv.viewBox.baseVal.height;
 const regs=D.U13_REG.filter(r=>r.at&&!r.inset&&D.u13RegKeys(r).length);
 const lead=regs.map((r,i)=>{const L=lines[i];if(!L)return{k:r.k,miss:1};const p=pins.find(q=>q.k===r.k);const cx=(p.c.l+p.c.r)/2,cy=(p.c.t+p.c.b)/2;
  return{k:r.k,d:+Math.hypot(L.x2.baseVal.value*sx-cx,L.y2.baseVal.value*sy-cy).toFixed(1)};});
 const stx=[...sv.querySelectorAll('text')].map(t=>({t:t.textContent,hid:getComputedStyle(t).display==='none',fs:+t.getAttribute('font-size'),r:rr(t.getBoundingClientRect())}));
 return{W:+S.width.toFixed(1),H:+S.height.toFixed(1),pins,lead,stx,en:!!(window.I18N&&I18N.on)};};
const check=(tag,m)=>{const ov=(x,y)=>x.l<y.r-0.5&&y.l<x.r-0.5&&x.t<y.b-0.5&&y.t<x.b-0.5;
 const out=m.pins.filter(p=>p.n.l<-0.5||p.n.t<-0.5||p.n.r>m.W+0.5||p.n.b>m.H+0.5).map(p=>({k:p.k,n:p.n,W:m.W,H:m.H}));
 const cut=m.pins.filter(p=>p.cut).map(p=>p.k);
 const lab=[];for(let i=0;i<m.pins.length;i++)for(let j=i+1;j<m.pins.length;j++)if(ov(m.pins[i].n,m.pins[j].n))lab.push(m.pins[i].k+'×'+m.pins[j].k);
 const pin=[];for(const p of m.pins)for(const q of m.pins)if(p!==q&&(ov(p.n,q.c)||(q.a&&ov(p.n,q.a))))pin.push(p.k+'→'+q.k);
 const han=m.en?m.pins.filter(p=>/[㐀-鿿]/.test(p.txt)).map(p=>p.txt):[];
 const lead=m.lead.filter(x=>x.miss||x.d>1.5);const small=m.pins.filter(p=>p.fs<10).map(p=>p.k+':'+p.fs);
 ok(tag+' 地名都在地圖內、字沒被切',!out.length&&!cut.length,{out,cut});
 ok(tag+' 地名互不重疊、不壓到別的圖釘',!lab.length&&!pin.length,{lab,pin});
 ok(tag+' 引線指到自己的圖釘；字不小於 10 px'+(m.en?'；英文沒中文':''),!lead.length&&!small.length&&!han.length&&m.pins.length===12,{lead,small,han,n:m.pins.length});   // [1.5-NIKKO] 圖釘 8 → 9（加日光）；[1.6-HAKONE] 9 → 10（加箱根）；[1.8-HKD] 10 → 11（加青森・八甲田）；[1.9-ASO] 11 → 12（加熊本・阿蘇）
 const stx=[];for(const x of m.stx){if(x.hid){if(m.W>=360)stx.push(x.t+':hidden@'+m.W);continue;}if(x.r.l<-0.5||x.r.t<-0.5||x.r.r>m.W+0.5||x.r.b>m.H+0.5)stx.push(x.t+':out');for(const q of m.pins)if(ov(x.r,q.c)||(q.a&&ov(x.r,q.a)))stx.push(x.t+'→'+q.k);}
 ok(tag+' 路線起點名稱（成田、名古屋、新千歲）不被圖釘或 A 角標蓋住、不超出地圖（直拿一定要顯示，橫拿太擠可藏）',!stx.length&&m.stx.length===3/* [1.8-NIS] 2 → 3（加新千歲） */,{stx,n:m.stx.length,fs:m.stx.map(x=>x.t+':'+(x.hid?'hid':x.fs))});
 // [1.5-NIKKO] 圖釘彼此不重疊（圓心距離 ≥ 直徑）、進度角標（A×n）不被別的圖釘或角標蓋住
 const cc=p=>({x:(p.c.l+p.c.r)/2,y:(p.c.t+p.c.b)/2,r:(p.c.r-p.c.l)/2});const rc=(R,C)=>Math.hypot(Math.max(R.l-C.x,0,C.x-R.r),Math.max(R.t-C.y,0,C.y-R.b))<C.r-0.5;
 const pp=[];for(let i=0;i<m.pins.length;i++)for(let j=i+1;j<m.pins.length;j++){const A=cc(m.pins[i]),B=cc(m.pins[j]);if(Math.hypot(A.x-B.x,A.y-B.y)<A.r+B.r-0.5)pp.push(m.pins[i].k+'×'+m.pins[j].k+':'+Math.hypot(A.x-B.x,A.y-B.y).toFixed(1));}
 const bd=[];for(const q of m.pins){if(!q.a)continue;for(const p of m.pins)if(p!==q&&(rc(q.a,cc(p))||(p.a&&ov(q.a,p.a))))bd.push(q.k+'的角標←'+p.k);}
 ok(tag+' 圖釘彼此不重疊、進度角標不被別的圖釘蓋住',!pp.length&&!bd.length,{pp,bd});
 return{out,cut,lab,pin};};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb']});const errs=[];
 const open=async(TF,vw,vh)=>{const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:SHOT?2:1,isMobile:true,hasTouch:true});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push(TF+vw+':'+e.message));
  await pm.addInitScript(STUB);await pm.addInitScript(INIT);
  await pm.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));
  await pm.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:[600,700].map(w=>"@font-face{font-family:'Barlow Condensed';font-weight:"+w+";src:url(file://"+env.fonts+"/barlow-condensed-latin-"+w+"-normal.woff2) format('woff2')}").join('')}));
  await pm.route('https://fonts.gstatic.com/**',r=>r.abort());
  await pm.goto('file://'+env.WORK+'/'+TF,{timeout:240000,waitUntil:'domcontentloaded'});await pm.waitForFunction(()=>window.__dojo&&window.__dojo.u13Map&&window.__dojo.gameMenuTab,null,{timeout:240000});await pm.waitForTimeout(1000);
  await pm.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.openMenu();D.gameMenuTab('levels');});await pm.waitForTimeout(500);return[ctx,pm];};
 const shot=async(pm,name)=>{if(!SHOT)return;await pm.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();document.getElementById('u13Map').scrollIntoView({block:'start'});});await pm.waitForTimeout(250);
  await (await pm.$('#u13Map')).screenshot({path:path.join(SHOT,name+'.png')});};
 for(const lang of LANGS){const TF=lang==='en'?'en_test.html':'test.html';
  for(const[vw,vh]of SIZES){const[ctx,pm]=await open(TF,vw,vh);const tag=lang+' '+vw+'×'+vh;
   check(tag+' 剛開始',await pm.evaluate(MEASURE));await shot(pm,lang+'_'+vw+'x'+vh+'_fresh');
   await pm.evaluate(G=>{const D=window.__dojo;Object.assign(D.best(),G);D.gameMenuTab('home');D.gameMenuTab('levels');},GRADES);await pm.waitForTimeout(400);
   check(tag+' 拿過 A（有角標）',await pm.evaluate(MEASURE));await shot(pm,lang+'_'+vw+'x'+vh+'_graded');
   if(vw===440){await pm.setViewportSize({width:874,height:402});await pm.waitForTimeout(600);check(lang+' 440 直拿轉橫拿 874×402（不重畫地圖，只換尺寸）',await pm.evaluate(MEASURE));}
   await ctx.close();}}
 ok('沒有頁面錯誤',!errs.length,errs.slice(0,5));
 console.log('SUMMARY pass',pass,'fail',fail);await br.close();})();
