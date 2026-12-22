/* ===== [1.6.1-SEL] 選車介面精緻化（使用者 2026-12-20「選車的介面精緻一點」；視覺改版，對照圖給使用者核准） =====
   只包裝、不改舊函式本體。改的只有選車視窗（#gmCarPick），設定頁的車款格不動。
   ① 大預覽：用遊戲本身的 3D 車模型（newCar，玩家車品質）即時畫一張大圖，車色＝目前選的車色。
      共用主 renderer（畫到離屏 render target 再讀回 2D canvas → blob 圖），不另開 WebGL context；視窗關閉時釋放 render target。
      畫好的圖依「車款｜車色｜畫質」快取。還沒畫好時先顯示原本的選車小圖（gameCarImg＋CSS 疊色），畫好再淡入。
      預覽圖來源集中在 s161PreviewSrc()：車模型換了（proto-161-car）不用改這裡，newCar 畫出來就是新模型。
   ② 規格：座位、驅動、車重；加速感／爬坡／雪地穩定 5 格條（半格解析度），數值由物理參數推算（s161Stats，見函式註解）。
   ③ 車款改成橫向一列小卡（左右滑），大預覽也能左右滑或按 ‹ › 換車；依人數篩選的晶片排成一列。
   ④ 鎖住的完整版車款：在大預覽滑到時只預覽（不跳解鎖頁），按「看解鎖內容」或點小卡才照原本邏輯開解鎖頁。
   ⑤ 直拿：篩選 → 大預覽 → 車款列 → 季節／輪胎／驅動，底部固定列（車色＋就開這台）不變；橫拿沿用 N3 左右兩欄。 */
const S161={E:null,cache:new Map(),pend:null,busy:false,tm:0,view:null,car:null,err:0,ms:[],built:false,shown:'',renders:0};
function s161Log(e,w){if(S161.err++<5)try{__elog(e,'s161 '+w);}catch(_){}}
function s161Open(){const el=$('gmCarPick');return !!el&&!el.hidden;}
// 一句話特色（新車款沒寫的話取說明「：」前那一段）
const S161_TAG={kei:'最便宜、最好停的黃牌小車',aqua:'省油又好停的小型油電',fit:'車身小、車內空間大',yaris:'日本租車最常見的小休旅',prius:'低重心油電轎車，過彎穩',
 ev15:'安靜、起步有力的純電動車',rs15:'輕巧後驅的兩人座敞篷車',forester:'常時四驅，雪地起步最穩',freed:'好開好停的 6–7 人座',sienta:'一家人剛好的 7 人座',
 noah:'8 人座，行李也放得下',serena:'北海道常見的 8 人座',alphard:'寬敞舒適的大型保母車',hiace:'10 人大團體用（要大客車駕照）',camper:'開著走的家，北海道常見',
 ryusei:'300 kW 的未來電動超跑',hokushin:'深雪也過得去的探查概念車',
 // 1.6.1 新車（[1.6.1-NCK] keiht／keitr、[1.6.1-NCB] sed16／suv16／cpe16）：合併前不存在也沒關係，只是查表
 keiht:'車內高、兩側滑門的黃牌車',keitr:'鄉下農家常見、有貨斗的小貨車',sed16:'商務、兩人旅行常租的中型轎車',suv16:'底盤高的 7 人座常時四驅休旅',cpe16:'有力的後驅 2+2 跑車，雪地要小心'};
function s161Tag(k){const G=GCARS[k]||{};return S161_TAG[k]||String(G.note||'').split('：')[0]||'';}
// [1.3-CARS]／[1.5-CARS] 各自包在自己的 IIFE 裡，從 window.__dojo 拿它們公開的函式
function s161Locked(k){const D=window.__dojo||{};try{if(D.c13Locked&&D.c13Locked(k))return true;}catch(e){}try{if(D.c15&&D.c15.c15Locked&&D.c15.c15Locked(k))return true;}catch(e){}return false;}
/* ---------- 規格推算（數值來源：CARS／GCARS 的 m、P、Fmax、h、lay，和遊戲物理同一套公式） ----------
   加速感：0→100 km/h 秒數。驅動力＝min(Fmax, P/速度)（遊戲 powertrain 同式），扣滾動阻力 0.015·m·g、風阻 GAERO·v²。
          16 秒＝1 格、6 秒＝5 格（輕自動車約 15 秒、小型休旅約 9.5 秒、電動超跑約 6 秒）。
   爬坡：10% 上坡、60 km/h 時還剩多少加速度（同樣的驅動力與阻力）。0.8 m/s²＝1 格、3.0＝5 格（輕自動車、露營車最吃力）。
   雪地穩定：看驅動（常時四驅 > 前驅＋四驅 > 前驅兩驅 > 後驅），用「目前的驅動、輪胎設定」算（切換時條會跟著變；一般胎 −2）；
          重心高（h ≥ 0.68 m）−½、很高（≥ 0.8 m）−1；底盤很低（h ≤ 0.45 m，深雪容易卡）−½；很輕（< 1 噸，側風）−½；北辰離地高＋½。 */
const S161_ADJ={hokushin:.5};
function s161Stats(k){const C=CARS[k]||{},G=GCARS[k]||{},m=C.m||G.m||1300,F=C.Fmax||G.Fmax||4300,P=C.P||G.P||85000,h=C.h||G.h||.6,g=9.81;
 const ae=(typeof GAERO!=='undefined'&&GAERO[k])||.5;
 let u=0,t=0;while(u<27.78&&t<30){const a=(Math.min(F,P/Math.max(u,1))-.015*m*g-ae*u*u)/m;if(a<=.02){t=30;break;}u+=a*.05;t+=.05;}
 const v=16.67,hill=(Math.min(F,P/v)-m*g*.115-ae*v*v)/m;
 const q=x=>Math.round(clamp(x,1,5)*2)/2;
 const lay=G.lay||'ff',d=String(G.d||''),no4=/沒有四驅/.test(d),has4=lay==='awd'||(!no4&&/四驅/.test(d)),e4=/電動四驅/.test(d);
 const four=lay==='awd'||(has4&&settings.drive==='4wd');
 const stud=settings.tires==='stud';
 let s=lay==='awd'?4.5:lay==='fr'?(four?3:1.5):lay==='mr'?(four?2.5:1):(four?(e4?3.5:4):2.5);
 if(h>=.8)s-=1;else if(h>=.68)s-=.5;if(h<=.45)s-=.5;if(m<1000)s-=.5;s+=S161_ADJ[k]||0;if(!stud)s-=2;   // 一般胎（夏季胎）上雪地：抓地力差很多
 return{acc:q(1+4*(16-t)/10),climb:q(1+4*(hill-.8)/2.2),snow:q(s),t100:+t.toFixed(1),hill:+hill.toFixed(2),four,has4,stud,no4,awd:lay==='awd',m,seats:G.seats||5,d};}
/* ---------- 預覽圖：主 renderer 畫到離屏 render target ---------- */
function s161Eng(){if(S161.E)return S161.E;const r=renderer,gl2=!!(r.capabilities&&r.capabilities.isWebGL2);const ms=gl2&&typeof THREE.WebGLMultisampleRenderTarget==='function';
 const W=ms?1200:1440,H=ms?650:780,opt={format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false};
 const rt=ms?new THREE.WebGLMultisampleRenderTarget(W,H,opt):new THREE.WebGLRenderTarget(W,H,opt);if(ms)rt.samples=4;rt.texture.encoding=r.outputEncoding;rt.texture.generateMipmaps=false;
 const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef4ff,0x4a4640,.55));
 const key=new THREE.DirectionalLight(0xffffff,.75);key.position.set(6,9,8);sc.add(key);const fill=new THREE.DirectionalLight(0xdfe8ff,.35);fill.position.set(-7,4,-3);sc.add(fill);
 const rim=new THREE.DirectionalLight(0xcfe6ff,.25);rim.position.set(-2,5,-9);sc.add(rim);sc.add(new THREE.AmbientLight(0xffffff,.1));
 // 地面柔影：自己畫的圓形漸層（遊戲模型內建的影子片拿掉，各車位置大小不一）
 const sh=document.createElement('canvas');sh.width=sh.height=128;{const x=sh.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(.55,'rgba(0,0,0,.34)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);}
 const shTex=new THREE.CanvasTexture(sh),shMat=new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}),shGeo=new THREE.PlaneGeometry(1,1);
 const cam=new THREE.PerspectiveCamera(24,W/H,.5,200);const cvA=document.createElement('canvas');cvA.width=W;cvA.height=H;
 return S161.E={rt,W,H,ms,sc,cam,cvA,buf:new Uint8Array(W*H*4),shTex,shMat,shGeo,OW:960,OH:520};}
function s161Release(){const E=S161.E;S161.E=null;clearTimeout(S161.tm);S161.pend=null;if(!E)return;try{E.rt.dispose();E.shTex.dispose();E.shMat.dispose();E.shGeo.dispose();}catch(e){s161Log(e,'release');}E.buf=null;}
function s161Col(k){if(k===settings.car&&settings.carColor)return settings.carColor;
 const D=window.__dojo||{};let pal=null;try{pal=(D.ncb161&&D.ncb161.PAL&&D.ncb161.PAL[k])||(D.c15&&D.c15.C15_PAL&&D.c15.C15_PAL[k])||(D.c13Pal?D.c13Pal(k):null);}catch(e){}let ck=settings.carColor;if(pal&&!pal.includes(ck))ck=pal[0];return ck;}
function s161Key(k,ck){return k+'|'+ck+'|'+(typeof hqLevel==='function'?hqLevel():0);}
// 建一台展示用的車（玩家車品質；不吃掉遊戲的亂數序列）
function s161Model(k,ck){const c=CAR_COLORS.find(x=>x.k===ck)||CAR_COLORS[4];let seed=0;for(const ch of k)seed=(seed*31+ch.charCodeAt(0))|0;
 const mr=Math.random;Math.random=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
 const hp=typeof HQC!=='undefined'?HQC.player:null;if(hp!==null)HQC.player=true;
 try{return newCar(c.hex,false,k);}finally{Math.random=mr;if(hp!==null)HQC.player=hp;}}
function s161RenderNow(k,ck){const r=renderer;try{if(r.getContext().isContextLost())return null;}catch(e){}if(typeof PERF!=='undefined'&&PERF.lost)return null;
 const E=s161Eng(),t0=performance.now();const g=s161Model(k,ck);const D=g.userData.dims||ensureDims(g);
 for(const o of[...g.children])if(o.isMesh&&o.renderOrder===1&&o.geometry&&o.geometry.type==='PlaneGeometry')g.remove(o);
 const len=(D.front||2)+(D.rear||2);{const m=new THREE.Mesh(E.shGeo,E.shMat);m.rotation.x=-Math.PI/2;m.scale.set((D.wid||1.7)*1.35,len*1.16,1);m.position.set(0,.012,((D.front||2)-(D.rear||2))/2);m.renderOrder=-1;m.userData.s161sh=1;g.add(m);}
 // 玻璃先改不透明再畫（透明背景上半透明玻璃會變黑洞），畫完還原
 const tr=[];g.traverse(o=>{if(!o.isMesh||o.userData.s161sh)return;for(const m of[].concat(o.material||[]))if(m&&m.transparent&&!tr.some(x=>x[0]===m)){tr.push([m,m.opacity]);m.transparent=false;m.opacity=1;}});
 g.updateMatrixWorld(true);const bb=new THREE.Box3(),b2=new THREE.Box3();g.traverse(o=>{if(!o.isMesh||o.userData.s161sh||!o.geometry)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b2.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);bb.union(b2);});
 // 相機：右前方 3/4、仰角約 11°（和選車小圖同一個角度）；大小保留一點比例感：車長 5 m 佔畫面 90%，輕自動車約 76%
 const cam=E.cam,az=Math.PI*.27,el=.2,fit=clamp(.9*Math.pow(len/5,.45),.7,.9),c=bb.getCenter(new THREE.Vector3());
 const cs=[];for(const x of[bb.min.x,bb.max.x])for(const y of[bb.min.y,bb.max.y])for(const z of[bb.min.z,bb.max.z])cs.push(new THREE.Vector3(x,y,z));
 let dist=12,ty=c.y;const pv=new THREE.Vector3();const place=()=>{cam.position.set(c.x+dist*Math.sin(az)*Math.cos(el),ty+dist*Math.sin(el),c.z+dist*Math.cos(az)*Math.cos(el));cam.lookAt(c.x,ty,c.z);cam.updateMatrixWorld();};
 for(let it=0;it<36;it++){place();let x0=1,x1=-1,y0=1,y1=-1;for(const v of cs){pv.copy(v).project(cam);x0=Math.min(x0,pv.x);x1=Math.max(x1,pv.x);y0=Math.min(y0,pv.y);y1=Math.max(y1,pv.y);}
  const e=Math.max((x1-x0)/2,(y1-y0)/2*1.08);dist*=1+(e/fit-1)*.7;ty+=((y0+y1)/2+.06)*.4*(bb.max.y-bb.min.y);}   // +.06：車稍微偏上，留位置給影子
 E.sc.add(g);const st={rt:r.getRenderTarget(),cc:r.getClearColor(new THREE.Color()),ca:r.getClearAlpha(),ac:r.autoClear,sci:r.getScissorTest()};let ok=false;
 try{r.setRenderTarget(E.rt);r.setScissorTest(false);r.setClearColor(0x000000,0);r.autoClear=true;r.clear(true,true,false);r.render(E.sc,cam);r.readRenderTargetPixels(E.rt,0,0,E.W,E.H,E.buf);ok=true;}
 catch(e){s161Log(e,'render');}
 finally{r.setRenderTarget(st.rt);r.setClearColor(st.cc,st.ca);r.autoClear=st.ac;r.setScissorTest(st.sci);E.sc.remove(g);for(const[m,op]of tr){m.transparent=true;m.opacity=op;}}
 if(!ok)return null;
 // 讀回來是上下顛倒、沒預乘的 RGBA；有畫到東西才算數（context 掉了會整張透明）
 const B=E.buf,W=E.W,H=E.H;let hit=0;for(let i=3;i<B.length;i+=4*997)if(B[i]>8)hit++;if(hit<20)return null;
 const ctx=E.cvA.getContext('2d'),id=ctx.createImageData(W,H),row=W*4;for(let y=0;y<H;y++)id.data.set(B.subarray((H-1-y)*row,(H-y)*row),y*row);ctx.putImageData(id,0,0);
 const out=document.createElement('canvas');out.width=E.OW;out.height=E.OH;const ox=out.getContext('2d');ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality='high';ox.drawImage(E.cvA,0,0,E.OW,E.OH);
 S161.renders++;S161.ms.push(Math.round(performance.now()-t0));if(S161.ms.length>20)S161.ms.shift();return out;}
// 預覽圖來源（唯一入口）：有快取回傳網址；沒有就排進佇列，畫好後 cb(網址)。
function s161PreviewSrc(k,ck,cb){const key=s161Key(k,ck),u=S161.cache.get(key);if(u)return u;S161.pend={k,ck,key,cb};s161Kick(60);return null;}
function s161Kick(ms){if(S161.busy)return;clearTimeout(S161.tm);S161.tm=setTimeout(s161Pump,ms);}
function s161Pump(){const J=S161.pend;S161.pend=null;if(!J||!s161Open())return;if(S161.cache.has(J.key)){J.cb&&J.cb(S161.cache.get(J.key));return s161Pre();}
 S161.busy=true;let cv=null;try{cv=s161RenderNow(J.k,J.ck);}catch(e){s161Log(e,'pump');}
 const done=u=>{S161.busy=false;if(u){S161.cache.set(J.key,u);if(S161.cache.size>12){   /* 快取上限 12 張（原 40）：關視窗後保留最近幾張，重開馬上有圖 */const k0=S161.cache.keys().next().value;try{URL.revokeObjectURL(S161.cache.get(k0));}catch(e){}S161.cache.delete(k0);}}
  if(u&&J.cb)J.cb(u);if(S161.pend)s161Kick(16);else if(u)s161Pre();};
 if(!cv)return done(null);
 try{if(cv.toBlob)cv.toBlob(b=>done(b?URL.createObjectURL(b):cv.toDataURL('image/png')),'image/png');else done(cv.toDataURL('image/png'));}catch(e){s161Log(e,'blob');done(null);}}
// 閒下來時先畫左右兩台（滑的時候馬上有大圖）
function s161Pre(){if(!s161Open()||S161.pend)return;const L=s161List(),i=L.indexOf(S161.view);if(i<0||L.length<2)return;
 for(const d of[1,-1]){const k=L[(i+d+L.length)%L.length],ck=s161Col(k),key=s161Key(k,ck);if(!S161.cache.has(key)){S161.pend={k,ck,key,cb:null};s161Kick(350);return;}}}
/* ---------- 介面 ---------- */
function s161List(){const el=$('gmCarPick');if(!el)return[];return[...el.querySelectorAll('.gm-cgrid>.gm-car')].filter(c=>!c.hidden).map(c=>c.dataset.v).filter(k=>GCARS[k]);}
function s161Build(){const el=$('gmCarPick');if(!el)return null;let H=el.querySelector('.s161-hero');if(H)return H;el.classList.add('s161');
 const cars=el.querySelector('.gm-pick-body .gm-cars'),grid=cars&&cars.querySelector('.gm-cgrid');if(!grid)return null;
 H=gameEl('section','s161-hero',null,null);H.setAttribute('aria-label','車款預覽');grid.before(H);
 H.innerHTML='<div class="s161-stage"><span class="s161-idx" aria-hidden="true"><b></b><i></i></span><span class="s161-badge"></span>'+
  '<span class="ux-cw s161-cw"><img class="s161-img" alt="" aria-hidden="true" draggable="false" width="960" height="520" decoding="async"></span>'+
  '<button type="button" class="s161-nav s161-prev"><span aria-hidden="true"></span></button><button type="button" class="s161-nav s161-next"><span aria-hidden="true"></span></button></div>'+
  '<div class="s161-info"><div class="s161-head"><h3 class="s161-n"></h3><p class="s161-tag"></p><p class="s161-meta"></p></div>'+
  '<div class="s161-grid s161-spg"><div class="s161-sp"><small>座位</small><b class="s161-seat"></b></div><div class="s161-sp"><small>驅動</small><b class="s161-drv"></b></div><div class="s161-sp"><small>車重</small><b class="s161-kg"></b></div></div><div class="s161-grid s161-stg">'+
  '<div class="s161-st" data-s="acc"><small>加速感</small><i class="s161-bar"><i></i></i></div><div class="s161-st" data-s="climb"><small>爬坡</small><i class="s161-bar"><i></i></i></div><div class="s161-st" data-s="snow"><small><span>雪地穩定</span><em class="s161-snowl"></em></small><i class="s161-bar"><i></i></i></div></div>'+
  '<div class="s161-ctl"><div class="s161-seg" data-k="tires" role="group"><button type="button" data-v="stud">雪胎</button><button type="button" data-v="summer">一般胎</button></div>'+
  '<div class="s161-seg" data-k="drive" role="group"><button type="button" data-v="4wd">四驅</button><button type="button" data-v="ff">兩驅</button></div></div>'+
  '<p class="s161-note"></p><button type="button" class="btn s161-unlock" hidden>完整版車款・看解鎖內容</button></div>';
 const prev=H.querySelector('.s161-prev'),next=H.querySelector('.s161-next');prev.setAttribute('aria-label',i18nT('上一台'));next.setAttribute('aria-label',i18nT('下一台'));
 H.querySelector('.s161-seg[data-k="tires"]').setAttribute('aria-label',i18nT('輪胎'));H.querySelector('.s161-seg[data-k="drive"]').setAttribute('aria-label',i18nT('驅動'));
 // 輪胎／驅動切換：按下面那排原本的按鈕（同一套邏輯：設定頁按鈕、存檔、驅動標籤、行前說明），沒有的話直接改設定
 for(const g of H.querySelectorAll('.s161-seg'))g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.hidden)return;const k=g.dataset.k,v=b.dataset.v;
  const o=el.querySelector('.u26-onoff[data-k="'+k+'"] [data-v="'+v+'"]');if(o)o.click();else{const sb=document.querySelector('.seg[data-set="'+k+'"] [data-v="'+v+'"]');if(sb)sb.click();else{settings[k]=v;persist();}s161Sync();}});
 // 下面那排的輪胎、驅動（直拿時藏起來，大預覽卡片裡已經有）
 for(const r of el.querySelectorAll('.u26-prow'))if(r.querySelector('.u26-onoff[data-k="tires"],.u26-onoff[data-k="drive"]'))r.classList.add('s161-dup');
 prev.addEventListener('click',()=>s161Step(-1));next.addEventListener('click',()=>s161Step(1));
 H.querySelector('.s161-unlock').addEventListener('click',()=>{const k=S161.view;if(k)gameSelectCar(k);});
 // 左右滑（直向捲動照常）
 const stg=H.querySelector('.s161-stage');let p0=null;
 stg.addEventListener('pointerdown',e=>{if(e.target.closest('.s161-nav'))return;p0={x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()};});
 const up=e=>{if(!p0||e.pointerId!==p0.id)return;const dx=e.clientX-p0.x,dy=e.clientY-p0.y;p0=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3){e.stopPropagation();s161Step(dx<0?1:-1);}};
 stg.addEventListener('pointerup',up);stg.addEventListener('pointercancel',()=>{p0=null;});
 // 篩選換了：預覽的車不在清單裡也沒關係（選中的車不變），只更新編號
 const f=cars.querySelector('.gm-cfilt');if(f)f.addEventListener('click',()=>setTimeout(()=>{s161Hero(S161.view,0);s161Reveal(true);requestAnimationFrame(()=>requestAnimationFrame(()=>s161Reveal(true)));},0));   // 前一次換車的平滑捲動可能還沒開始：下一幀再對一次
 S161.built=true;return H;}
function s161Step(d){const L=s161List();if(!L.length)return;let i=L.indexOf(S161.view);if(i<0)i=d>0?-1:0;const k=L[(i+d+L.length)%L.length];
 try{gameSfx('tap');}catch(e){}
 if(s161Locked(k)){S161.view=k;s161Hero(k,d);s161Reveal();return;}   // 鎖住的：只預覽，不跳解鎖頁
 S161.dir=d;gameSelectCar(k);if(settings.car!==k){S161.view=k;s161Hero(k,d);}s161Reveal();}
// 車款列：把預覽中的車捲進來（只橫向捲，不動整頁）
function s161Reveal(inst){const el=$('gmCarPick');if(!el)return;const grid=el.querySelector('.gm-cgrid'),c=grid&&grid.querySelector('.gm-car[data-v="'+S161.view+'"]');
 if(!grid)return;grid.querySelectorAll('.gm-car').forEach(x=>x.classList.toggle('s161-view',x===c&&!c.hidden));if(!c||c.hidden||grid.scrollWidth<=grid.clientWidth+2)return;
 const gr=grid.getBoundingClientRect(),r=c.getBoundingClientRect();let dx=0;if(r.left<gr.left+16)dx=r.left-gr.left-16;else if(r.right>gr.right-16)dx=r.right-gr.right+16;
 if(dx)try{grid.scrollTo({left:grid.scrollLeft+dx,behavior:inst||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}catch(e){grid.scrollLeft+=dx;}}
function s161Txt(H,q,t){const e=H.querySelector(q);if(e)u26Txt(e,t);}
function s161Hero(k,dir){const el=$('gmCarPick'),H=el&&el.querySelector('.s161-hero');if(!H||!GCARS[k])return;const G=GCARS[k],S=s161Stats(k),lk=s161Locked(k);
 const L=s161List(),i=L.indexOf(k);const idx=H.querySelector('.s161-idx');idx.hidden=i<0;if(i>=0){u26Txt(idx.querySelector('b'),String(i+1).padStart(2,'0'));u26Txt(idx.querySelector('i'),' / '+String(L.length).padStart(2,'0'));}
 s161Txt(H,'.s161-n',G.n);s161Txt(H,'.s161-tag',s161Tag(k));s161Txt(H,'.s161-seat',G.seats+' 人座');s161Txt(H,'.s161-drv',S.d);
 const kgT=S.m.toLocaleString('en-US')+' kg';const kg=H.querySelector('.s161-kg');kg.textContent=kgT;
 {const me=H.querySelector('.s161-meta');me.textContent='';gameEl('span','',G.seats+' 人座',me);gameEl('span','',S.d,me);gameEl('span','',kgT,me);}
 for(const g of H.querySelectorAll('.s161-seg')){const k2=g.dataset.k;for(const b of g.querySelectorAll('button')){b.setAttribute('aria-pressed',String(String(settings[k2])===b.dataset.v));
  if(k2==='drive'){if(b.dataset.v==='4wd'){u26Txt(b,S.awd?'常時四驅':'四驅');b.hidden=S.no4||!S.has4;}else b.hidden=S.awd;}}}
 {const e=H.querySelector('.s161-snowl');u26Txt(e,!S.stud?'一般胎':S.has4?(S.four?'四驅':'兩驅'):'');e.hidden=S.stud&&!S.has4;e.classList.toggle('s161-warn',!S.stud);}
 for(const b of H.querySelectorAll('.s161-st')){const v=S[b.dataset.s];b.querySelector('.s161-bar>i').style.width=(v/5*100)+'%';const lb=gameTxt(b.querySelector('small>span')||b.querySelector('small'));b.setAttribute('role','img');b.setAttribute('aria-label',i18nT(lb)+' '+v+' / 5');b.dataset.v=v;}
 s161Txt(H,'.s161-note',G.note||'');
 const bd=H.querySelector('.s161-badge');const sel=k===settings.car;bd.className='s161-badge'+(lk?' s161-lk':sel?' s161-sel':'');u26Txt(bd,lk?'完整版':sel?'✓ 已選':'');bd.hidden=!lk&&!sel;
 H.querySelector('.s161-unlock').hidden=!lk;H.classList.toggle('s161-locked',lk);
 // 大圖：快取 → 直接換；沒有 → 先放小圖（疊色），畫好再淡入
 const ck=s161Col(k),key=s161Key(k,ck),im=H.querySelector('.s161-img'),cw=H.querySelector('.s161-cw');
 const show=(u,real)=>{if(im.getAttribute('src')!==u){if(u)im.src=u;else im.removeAttribute('src');}cw.classList.toggle('s161-ph',!real);if(real){cw.style.setProperty('--ux-c','transparent');cw.style.setProperty('--ux-m','none');}else try{uxTintEl(cw,k,ck);}catch(e){}};
 const changed=S161.shown!==k;S161.shown=k;
 // 先在背景解碼完才換上（換 src 時不會空白一下）
 const u=s161PreviewSrc(k,ck,url=>{const ok=()=>{if(S161.view===k&&s161Col(k)===ck&&s161Open()){show(url,true);im.classList.remove('s161-fade');void im.offsetWidth;im.classList.add('s161-fade');}};const t=new Image();t.src=url;(t.decode?t.decode():Promise.reject()).then(ok,()=>{t.onload=ok;if(t.complete)ok();});});
 if(u)show(u,true);else show(gameCarImg(k),false);
 if(changed&&dir!==undefined){const st=H.querySelector('.s161-stage');st.style.setProperty('--s161-dx',(dir<0?-1:1)*28+'px');st.classList.remove('s161-in');void st.offsetWidth;st.classList.add('s161-in');
  const inf=H.querySelector('.s161-info');inf.classList.remove('s161-in2');void inf.offsetWidth;inf.classList.add('s161-in2');}}
function s161Sync(){if(!s161Open())return;try{if(!s161Build())return;if(settings.car!==S161.car){const d=S161.dir;S161.car=settings.car;S161.view=settings.car;S161.dir=undefined;s161Hero(settings.car,d===undefined?1:d);s161Reveal();}else s161Hero(S161.view||settings.car);}catch(e){s161Log(e,'sync');}}
{const _o=gameCarPickOpen;gameCarPickOpen=function(){const was=s161Open();const r=_o.apply(this,arguments);try{if(s161Open()&&!was){s161Build();S161.car=settings.car;S161.view=settings.car;S161.shown='';s161Hero(settings.car);setTimeout(()=>s161Reveal(true),40);}}catch(e){s161Log(e,'open');}return r;};}
{const _c=gameCarPickClose;gameCarPickClose=function(){const r=_c.apply(this,arguments);try{if(!s161Open())s161Release();}catch(e){s161Log(e,'close');}return r;};}
{const _s=gameCarsSync;gameCarsSync=function(){const r=_s.apply(this,arguments);s161Sync();return r;};}
{const _u=uxPickSync;uxPickSync=function(){const r=_u.apply(this,arguments);s161Sync();return r;};}   // 換車色
{const _p=u26PickSync;u26PickSync=function(){const r=_p.apply(this,arguments);s161Sync();return r;};}   // 四驅／兩驅 → 雪地穩定跟著變
{const _r=iapRefresh;iapRefresh=function(){const r=_r.apply(this,arguments);s161Sync();return r;};}   // 買完解鎖
// 打開時不再把整頁捲到選中的小卡（小卡就在大預覽下方，直拿一打開就看得到；橫拿捲下去反而看不到大預覽）
{const _rv=n3PickReveal;n3PickReveal=function(el,c){if(el&&el.classList&&el.classList.contains('s161'))return;return _rv.apply(this,arguments);};}
addEventListener('keydown',e=>{if(!s161Open()||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
 e.preventDefault();e.stopImmediatePropagation();s161Step(e.key==='ArrowLeft'?-1:1);},true);
{const st=document.createElement('style');st.id='s161css';st.textContent=
 /* 篩選晶片：一列、可橫向捲 */
 '#gmCarPick.s161 .gm-pick-body .gm-cars{gap:12px}'+
 '#gmCarPick.s161 .gm-cfilt{flex-wrap:nowrap;overflow-x:auto;gap:6px!important;margin:0 -2px;padding:2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}#gmCarPick.s161 .gm-cfilt::-webkit-scrollbar{display:none}'+
 '#gmCarPick.s161 .gm-cfilt button{flex:none;min-height:44px;padding:0 15px!important;border-radius:999px;font-size:14.5px;font-weight:600;color:var(--u-mut);background:rgba(255,255,255,.05);border:1px solid var(--u-line);white-space:nowrap;transition:background-color .15s,color .15s,border-color .15s}'+
 '#gmCarPick.s161 .gm-cfilt button[aria-pressed="true"]{background:var(--u-y);border-color:var(--u-y);color:#0b131b;font-weight:800}'+
 /* 大預覽 */
 '#gmCarPick .s161-hero{position:relative;border-radius:18px;overflow:hidden;border:1px solid rgba(190,215,235,.16);background:#101c27;box-shadow:0 12px 32px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.06)}'+
 '#gmCarPick .s161-stage{position:relative;aspect-ratio:2.1/1;touch-action:pan-y;-webkit-user-select:none;user-select:none;overflow:hidden;'+
  'background:radial-gradient(70% 60% at 50% 26%,rgba(143,211,255,.20),rgba(143,211,255,0) 70%),radial-gradient(58% 16% at 50% 84%,rgba(210,230,245,.16),rgba(210,230,245,0) 72%),linear-gradient(180deg,#1d3044 0%,#15263a 58%,#0f1c2a 74%,#0c1722 100%)}'+
 '#gmCarPick .s161-stage::before{content:"";position:absolute;left:0;right:0;top:73%;height:1px;background:linear-gradient(90deg,rgba(190,215,235,0),rgba(190,215,235,.22),rgba(190,215,235,0))}'+
 '#gmCarPick .s161-stage::after{content:"";position:absolute;inset:auto 0 0 0;height:30%;background:repeating-linear-gradient(90deg,rgba(190,215,235,.035) 0 1px,transparent 1px 34px);-webkit-mask:linear-gradient(180deg,transparent,#000);mask:linear-gradient(180deg,transparent,#000);pointer-events:none}'+
 '#gmCarPick .s161-cw{position:absolute;inset:0;width:auto;max-width:none;margin:0;z-index:1}#gmCarPick .s161-img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}'+
 '#gmCarPick .s161-cw.s161-ph{transform:scale(.86) translateY(-3%)}#gmCarPick .s161-cw.s161-ph .s161-img{object-fit:contain}#gmCarPick .s161-img.s161-fade{animation:s161Fade .28s ease-out}'+
 '#gmCarPick .s161-stage.s161-in .s161-cw{animation:s161In .32s cubic-bezier(.2,.8,.2,1)}#gmCarPick .s161-info.s161-in2 .s161-head{animation:s161In2 .26s ease-out}'+
 '@keyframes s161In{from{opacity:0;transform:translateX(var(--s161-dx,28px))}to{opacity:1;transform:none}}@keyframes s161In2{from{opacity:.2;transform:translateY(4px)}to{opacity:1;transform:none}}@keyframes s161Fade{from{opacity:.35}to{opacity:1}}'+
 '#gmCarPick .s161-idx{position:absolute;left:14px;top:11px;z-index:2;font:700 15px/1 var(--num);letter-spacing:.06em;color:#dfeaf3}#gmCarPick .s161-idx b{font-size:20px;color:#fff}#gmCarPick .s161-idx i{font-style:normal;color:var(--u-mut)}'+
 '#gmCarPick .s161-badge{position:absolute;right:12px;top:10px;z-index:2;padding:4px 10px;border-radius:999px;font:800 13px/1.3 var(--body)}#gmCarPick .s161-badge.s161-sel{background:var(--u-y);color:#0b131b}#gmCarPick .s161-badge.s161-lk{background:rgba(11,19,27,.78);color:var(--u-y);border:1px solid rgba(255,209,0,.6)}'+
 '#gmCarPick .s161-nav{position:absolute;bottom:8px;z-index:3;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(11,19,27,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}'+
 '#gmCarPick .s161-nav span{width:11px;height:11px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(135deg);margin-left:4px}#gmCarPick .s161-next span{transform:rotate(-45deg);margin:0 4px 0 0}'+
 '#gmCarPick .s161-prev{left:8px}#gmCarPick .s161-next{right:8px}#gmCarPick .s161-nav:active{background:rgba(255,209,0,.3)}#gmCarPick .s161-nav:focus-visible{outline:2px solid var(--u-y);outline-offset:2px}'+
 '#gmCarPick .s161-info{display:grid;gap:7px;padding:8px 14px 11px;background:linear-gradient(180deg,#0f1c27,#111f2b)}'+
 '#gmCarPick .s161-n{margin:0;font-size:21px;line-height:1.25;font-weight:800;letter-spacing:.01em;color:#fff;overflow-wrap:anywhere}#gmCarPick .s161-tag{margin:3px 0 0;font-size:14.5px;line-height:1.4;color:var(--ice);font-weight:600}'+
 '#gmCarPick .s161-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#gmCarPick .s161-spg{grid-template-columns:minmax(0,.8fr) minmax(0,1.3fr) minmax(0,1fr);gap:6px}'+
 '#gmCarPick .s161-sp{display:grid;align-content:start;gap:1px;padding:5px 9px 6px;border-radius:10px;background:rgba(255,255,255,.045);border:1px solid rgba(190,215,235,.1);min-width:0}'+
 '#gmCarPick .s161-sp small,#gmCarPick .s161-st small{display:block;font-size:12.5px!important;line-height:1.25!important;color:var(--u-mut)!important;font-weight:600;margin:0!important}#gmCarPick .s161-st small span{font:inherit;color:inherit}#gmCarPick .s161-sp b{font-size:14.5px;line-height:1.25;color:#eef4f8;overflow-wrap:anywhere}#gmCarPick .s161-kg,#gmCarPick .s161-seat{font-family:var(--num);font-size:17px!important;letter-spacing:.02em}'+
 '#gmCarPick .s161-st{display:grid;align-content:space-between;gap:6px;padding:0 2px;min-width:0}#gmCarPick .s161-st small em{font-style:normal;font-size:10.5px;font-weight:700;margin-left:4px;padding:0 4px;border-radius:4px;background:rgba(143,211,255,.14);color:var(--ice);white-space:nowrap}'+
 '#gmCarPick .s161-bar{display:block;position:relative;height:7px;border-radius:2px;background:rgba(190,215,235,.16);-webkit-mask:repeating-linear-gradient(90deg,#000 0 calc(20% - 3px),transparent calc(20% - 3px) 20%);mask:repeating-linear-gradient(90deg,#000 0 calc(20% - 3px),transparent calc(20% - 3px) 20%)}'+
 '#gmCarPick .s161-bar>i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#ffb800,var(--u-y));transition:width .3s cubic-bezier(.2,.8,.2,1)}'+
 '#gmCarPick .s161-note{margin:0;font-size:12.5px;line-height:1.45;color:#b9c8d4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
 '#gmCarPick .s161-meta{display:none;margin:2px 0 0;font:600 13px/1.3 var(--body);color:#c9d6e0}#gmCarPick .s161-meta span+span::before{content:"·";margin:0 6px;color:var(--u-mut)}'+
 '#gmCarPick .s161-st small em.s161-warn{background:rgba(255,120,80,.16);color:#ffb08a}'+
 '#gmCarPick .s161-ctl{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:8px}'+
 '#gmCarPick .s161-seg{display:flex;padding:3px;gap:3px;border-radius:12px;background:rgba(0,0,0,.28);border:1px solid rgba(190,215,235,.14);min-width:0}'+
 '#gmCarPick .s161-seg button{flex:1 1 0;min-width:0;min-height:38px;padding:0 4px;border:0;border-radius:9px;background:transparent;color:var(--u-mut);font:700 14px/1.15 var(--body);cursor:pointer;transition:background-color .15s,color .15s;overflow-wrap:anywhere}'+
 '#gmCarPick .s161-seg button[aria-pressed="true"]{background:var(--u-y);color:#0b131b;font-weight:800}#gmCarPick .s161-seg button[hidden]{display:none}#gmCarPick .s161-seg button:focus-visible{outline:2px solid var(--u-y);outline-offset:1px}'+
 'html[lang="en"] #gmCarPick .s161-seg button{font-size:12.5px}'+
 '#gmCarPick .s161-unlock{min-height:46px;border-color:rgba(255,209,0,.6);color:var(--u-y);font-weight:800}#gmCarPick .s161-hero.s161-locked .s161-img{opacity:.8}'+
 /* 車款列：橫向小卡 */
 '#gmCarPick.s161 .gm-pick-body .gm-cgrid{display:flex!important;gap:8px;overflow-x:auto;overscroll-behavior-x:contain;padding:4px 2px 6px;margin:-4px -2px 0;scrollbar-width:none;-webkit-overflow-scrolling:touch;'+
  '-webkit-mask:linear-gradient(90deg,transparent 0,#000 10px,#000 calc(100% - 10px),transparent);mask:linear-gradient(90deg,transparent 0,#000 10px,#000 calc(100% - 10px),transparent)}#gmCarPick.s161 .gm-cgrid::-webkit-scrollbar{display:none}'+
 '#gmCarPick.s161 .gm-cgrid>.gm-car{flex:0 0 108px;display:flex!important;flex-direction:column;align-items:center;gap:3px!important;padding:6px 6px 7px!important;border-radius:14px;background:#13202c;border:1px solid var(--u-line);text-align:center;min-height:92px}'+
 '#gmCarPick.s161 .gm-cgrid>.gm-car[hidden]{display:none!important}#gmCarPick.s161 .gm-car .gm-cmeta,#gmCarPick.s161 .gm-car .gm-cnote{display:none!important}'+
 '#gmCarPick.s161 .gm-car .ux-cw{margin:0 auto}#gmCarPick.s161 .gm-car .gm-cimg{height:42px!important;margin:0 auto!important}'+
 '#gmCarPick.s161 .gm-car b{font-size:13px!important;line-height:1.3!important;font-weight:700;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;color:#dfe8ef}'+
 '#gmCarPick.s161 .gm-car[aria-checked="true"]{border-color:var(--u-y)!important;box-shadow:0 0 0 1px var(--u-y),0 6px 16px rgba(255,209,0,.14)!important;background:linear-gradient(180deg,rgba(255,209,0,.16),rgba(255,209,0,.04)),#13202c!important}'+
 '#gmCarPick.s161 .gm-car[aria-checked="true"] b{color:#fff}#gmCarPick.s161 .gm-car[aria-checked="true"]::after{top:4px!important;right:4px!important;width:20px!important;height:20px!important;font-size:12.5px!important;line-height:20px!important}'+
 '#gmCarPick.s161 .gm-car.s161-view:not([aria-checked="true"]){border-color:rgba(255,209,0,.55)}'+
 '#gmCarPick.s161 .gm-car .c13-full{top:4px;left:4px;font-size:10.5px;padding:0 6px}#gmCarPick.s161 .gm-car .iap-lk{transform:scale(.85);transform-origin:top right}'+
 /* 直拿：篩選＋預覽＋車款列在前，季節／輪胎／驅動在後；底部列不放小圖（大預覽已經有） */
 '@media not all and (orientation:landscape) and (max-height:520px){#gmCarPick.s161>.sheet{display:flex!important;flex-direction:column}#gmCarPick.s161>.sheet>.gm-pick-body{order:1}#gmCarPick.s161>.sheet>.n3-pside{order:2}#gmCarPick.s161>.sheet>.ux-pbar{order:3}'+
  '#gmCarPick.s161 .ux-pb-cw{display:none}#gmCarPick.s161 .ux-pb-car{min-height:50px}#gmCarPick.s161 .s161-dup{display:none!important}'+
  /* 預覽高度依螢幕縮：矮的手機（iPhone SE 667）不用捲就看得到切換和車款列 */
  '#gmCarPick .s161-stage{aspect-ratio:auto;height:min(calc((100vw - 34px) / 2.1),max(100px,calc(100vh - 690px)))}}'+
 '@media not all and (orientation:landscape) and (max-height:520px){@media (max-height:900px){#gmCarPick .s161-spg{display:none}#gmCarPick .s161-meta{display:block}}@media (max-height:760px){#gmCarPick .s161-note{display:none}#gmCarPick .s161-tag{font-size:13.5px}#gmCarPick .s161-n{font-size:19px}}}'+
 /* 寬螢幕（iPad 直拿、電腦）：預覽和規格左右並排 */
 '@media (min-width:700px) and (min-height:521px){#gmCarPick .s161-hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}#gmCarPick .s161-stage{aspect-ratio:auto;height:auto!important;min-height:250px}#gmCarPick .s161-info{align-content:center}}'+
 /* 橫拿（N3 左右兩欄，右欄＝篩選＋預覽＋車款列）：預覽矮一點、說明收起來 */
 '@media (orientation:landscape) and (max-height:520px){#gmCarPick .s161-hero{display:grid;grid-template-columns:minmax(0,42%) minmax(0,1fr)}#gmCarPick .s161-stage{aspect-ratio:auto;min-height:150px}#gmCarPick .s161-note,#gmCarPick .s161-spg{display:none}#gmCarPick .s161-info{gap:8px;padding:8px 12px 10px;align-content:center}#gmCarPick .s161-n{font-size:17px}#gmCarPick .s161-tag{font-size:13px}#gmCarPick .s161-nav{width:40px;height:40px;bottom:4px}#gmCarPick .s161-idx{left:10px;top:8px}#gmCarPick .s161-badge{display:none}#gmCarPick .s161-ctl{display:none}'+
  '#gmCarPick.s161 .gm-pick-body .gm-cgrid{display:flex!important}}'+
 'html[lang="en"] #gmCarPick .s161-sp b{font-size:13.5px}html[lang="en"] #gmCarPick .s161-st small{font-size:11.5px}'+
 '@media (prefers-reduced-motion:reduce){#gmCarPick .s161-in .s161-cw,#gmCarPick .s161-in2 .s161-head,#gmCarPick .s161-img.s161-fade{animation:none!important}#gmCarPick .s161-bar>i{transition:none}}';
 document.head.appendChild(st);}
Object.assign(I18N_EN,{'車款預覽':'Car preview','上一台':'Previous car','下一台':'Next car','座位':'Seats','車重':'Weight','加速感':'Acceleration','爬坡':'Hill climbing',
 '雪地穩定':'On snow','{0} 人座':'{0} seats','✓ 已選':'✓ Selected',
 '完整版車款・看解鎖內容':'Full-version car · see what it unlocks',
 '最便宜、最好停的黃牌小車':'The cheapest, easiest-to-park kei car','省油又好停的小型油電':'Small hybrid: frugal and easy to park','車身小、車內空間大':'Small outside, roomy inside',
 '日本租車最常見的小休旅':'The most common rental SUV in Japan','低重心油電轎車，過彎穩':'Low-slung hybrid sedan, steady in corners','安靜、起步有力的純電動車':'Quiet EV with strong pull from a stop',
 '輕巧後驅的兩人座敞篷車':'Light rear-drive two-seat roadster','常時四驅，雪地起步最穩':'Full-time AWD: the steadiest starts on snow','好開好停的 6–7 人座':'Easy-driving 6–7 seater',
 '一家人剛好的 7 人座':'A 7-seater just right for a family','8 人座，行李也放得下':'8 seats with room for luggage','北海道常見的 8 人座':'An 8-seater often rented in Hokkaido',
 '寬敞舒適的大型保母車':'Spacious, comfortable large minivan','10 人大團體用（要大客車駕照）':'For groups of 10 (minibus licence needed)','開著走的家，北海道常見':'A home on wheels, popular in Hokkaido',
 '300 kW 的未來電動超跑':'A 300 kW future electric supercar','深雪也過得去的探查概念車':'Explorer concept that handles deep snow',
 '車內高、兩側滑門的黃牌車':'Tall kei car with twin sliding doors','鄉下農家常見、有貨斗的小貨車':'Small farm truck with a cargo bed',
 '商務、兩人旅行常租的中型轎車':'Mid-size sedan for business or trips for two','底盤高的 7 人座常時四驅休旅':'High-riding 7-seat full-time AWD SUV',
 '有力的後驅 2+2 跑車，雪地要小心':'Powerful rear-drive 2+2; careful on snow'});
try{if(window.__dojo)Object.assign(window.__dojo,{s161:{S161,s161Stats,s161PreviewSrc,s161Step,s161Hero,s161List}});}catch(e){}
/* ===== [1.6.1-SEL] end ===== */
