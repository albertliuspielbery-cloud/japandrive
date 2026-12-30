/* ===== [1.9-BLD] 街道房子：外牆、窗戶、招牌、牆腳陰影（第一階段原型） =====
   房子的位置、外形、碰撞都不變；不加繪製次數；沿用原本的三張圖集（[v25]、[1.3-STREET2]、[1.3-TURN]），不多開貼圖。
   每一項有自己的開關（BLD.F）：
     tex   圖集重畫：外牆板、磁磚、灰泥、混凝土；窗（窗框、窗簾、反天空）；店面、招牌（原創店名）；遮雨棚顏色收斂
     block 遠處的樓（原本的白盒子）：照樓層、開間換成公寓陽台／辦公樓／灰泥樓／外牆板 4 種，1 樓有店面、鐵捲門、大門
     tone  外牆顏色：10 種配色輪流（白灰泥、奶油、淺藍板、灰綠板、咖啡磁磚、紅磚腰帶、深木板…），隔壁不會一樣
     side  側面大白牆：樓層腰帶、落水管、換氣口、冷氣室外機、小窗、側面招牌（極少的面，貼牆 1～35 公分）
     ao    牆腳、屋簷下變暗（頂點色）
     foot  牆腳地面的柔影（併進 [1.4-LOOKB] 的地面影子，同一個網格）
     fx    高畫質以上：玻璃反天空（看的角度越斜越亮；反光在頂點算，每像素只多幾個乘加）；街上的房子霧淡一點，遠處看得出顏色
   套到其他關：不用改關卡。圖集和房子函式是共用的，BLD.want(lv) 決定哪些關開；雪天的關卡只開 tex（見 bld.md）。 */
const BLD={F:{tex:1,block:1,tone:1,side:1,ao:1,foot:1,fx:1},on:false,err:0,foot:[],rm:[],xt:0,n:{side:0,block:0,foot:0,sign:0},vs:0,ms:{tex:0,build:0},u:{uBn:{value:0}},w0:null};
if(window.__BLD_SET)Object.assign(BLD.F,window.__BLD_SET);if(window.__BLD_OFF)for(const k in BLD.F)BLD.F[k]=0;
function bldLog(e,w){if(BLD.err++<5){console.warn('[1.9-BLD]',w,e);try{__elog(e,'bld '+w);}catch(_){}}}
const BLD_JP='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP","Noto Sans TC",sans-serif';
/* ---------- 店名（全部自創；2026-12-29 逐一上網搜尋，沒看到同名的連鎖店或知名品牌；不用任何品牌的字體或配色） [字,底色,字色] ---------- */
const BLD_H=[['食事処 まるた','#d8d0bd','#3a2a20'],['つきみ薬局','#e9ebe6','#2f6a4c'],['喫茶 こもれび','#5b4637','#eadfc8'],['中華そば ほしの','#7e3a30','#f0e6d2'],['坂口酒店','#33405a','#ece8de'],['理容 おがわ','#e2e0da','#2c3a58'],
 ['藤森文具店','#3f5b49','#ece6d4'],['そば処 やまぶき','#2b2926','#e8e0cc'],['洋品 こまつ','#d9cdb4','#5a2f2a'],['青果 なかにし','#e6dfc9','#3b6a35'],['まつば洗濯店','#dfe6ea','#2f5378'],['手打うどん ゆい','#2f3f4e','#efe9da']];
const BLD_HS=['まるた食堂','つきみ薬局','喫茶こもれび','中華ほしの','坂口酒店','理容おがわ','藤森文具店','そばやまぶき','洋品こまつ'];   // 扁的招牌用短的
const BLD_V=[['喫茶こもれび','#5b4637','#eadfc8'],['理容おがわ','#e2e0da','#2c3a58'],['酒亭とんぼ','#6b352e','#f0e4cf'],['ひばり歯科','#e8ece9','#2f6a5a'],['まなび塾','#33506e','#f0f0ea'],['坂口酒店','#33405a','#ece8de']];
/* ---------- 畫圖的小工具 ---------- */
const bRG=(r,g,b,a)=>'rgba('+(r|0)+','+(g|0)+','+(b|0)+','+a+')';
function bHex(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255];}
function bTone(h,k,j){const c=bHex(h),d=j||0;return'rgb('+c.map(v=>Math.max(0,Math.min(255,v*k+d))|0).join(',')+')';}
function bLin(g,x0,y0,x1,y1,st){const gr=g.createLinearGradient(x0,y0,x1,y1);for(const[t,c]of st)gr.addColorStop(t,c);return gr;}
function bSpk(g,x,y,w,h,n,a,R){for(let i=0;i<n;i++){g.fillStyle=R()<.5?bRG(0,0,0,a*R()):bRG(255,255,255,a*R());const s=1+R()*1.6;g.fillRect(x+R()*w,y+R()*h,s,s);}}
// 直的雨痕：細、淡，上濃下淡
function bDrip(g,x,y,w,h,n,a,R,c){for(let i=0;i<n;i++){const xx=x+R()*w,l=h*(.3+R()*.7);g.fillStyle=bLin(g,0,y,0,y+l,[[0,c?c(a):bRG(46,42,36,a*(.5+R()*.5))],[1,bRG(46,42,36,0)]]);g.fillRect(xx,y,1+R()*2.2,l);}}
// 玻璃：上半反天空、下半是對面街的暗影；kind 0 裸玻璃 1 蕾絲窗簾 2 左簾 3 右簾 4 拉上 5 毛玻璃 6 百葉
function bGlass(g,x,y,w,h,kind,R){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 if(kind===5){g.fillStyle=bLin(g,0,y,0,y+h,[[0,'#a3b3bd'],[1,'#74848f']]);g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<w;i+=5)g.fillRect(x+i,y,1.5,h);g.restore();return;}
 g.fillStyle=bLin(g,0,y,0,y+h,[[0,'#9db7c8'],[.3,'#6f8a9b'],[.5,'#3f5361'],[1,'#1b252d']]);g.fillRect(x,y,w,h);
 {const y0=y+h*(.42+R()*.1);g.fillStyle='rgba(38,50,60,.55)';g.beginPath();g.moveTo(x-2,y+h);let xx=x-2,yy=y0;g.lineTo(xx,yy);while(xx<x+w+4){const s=5+R()*w*.28;g.lineTo(xx+s,yy);xx+=s;yy=y0+(R()-.5)*h*.13;g.lineTo(xx,yy);}g.lineTo(x+w+4,y+h);g.closePath();g.fill();}
 const cur=(a,b,c,al)=>{g.fillStyle=c;g.globalAlpha=al;g.fillRect(a,y,b-a,h);g.globalAlpha=1;for(let i=a+2;i<b;i+=9){g.fillStyle='rgba(60,54,46,.10)';g.fillRect(i,y,4,h);}};
 const dr=['#a99d88','#968b7a','#7f8a84','#9d8c80','#87909a'][R()*5|0];
 if(kind===1)cur(x,x+w,'#b4bfc3',.62);else if(kind===2)cur(x,x+w*(.34+R()*.2),dr,.92);else if(kind===3)cur(x+w*(.5+R()*.18),x+w,dr,.92);else if(kind===4)cur(x,x+w,dr,.9);
 else if(kind===6){const n=h*(.35+R()*.5);for(let i=0;i<n;i+=4){g.fillStyle='rgba(176,182,182,.9)';g.fillRect(x,y+i,w,2.6);g.fillStyle='rgba(60,66,70,.5)';g.fillRect(x,y+i+2.6,w,1.4);}}
 if(kind)g.fillStyle=bLin(g,0,y,0,y+h*.6,[[0,'rgba(168,196,214,.55)'],[1,'rgba(120,150,170,0)']]),g.fillRect(x,y,w,h*.6);
 g.fillStyle=bLin(g,0,y,0,y+h*.2,[[0,'rgba(10,14,18,.8)'],[1,'rgba(10,14,18,0)']]);g.fillRect(x,y,w,h*.2);g.fillStyle='rgba(20,26,32,.2)';g.fillRect(x,y,Math.max(1,w*.03),h);   // 窗框投在玻璃上的影子
 g.fillStyle='rgba(235,243,248,.16)';g.beginPath();g.moveTo(x+w*.55,y);g.lineTo(x+w*.8,y);g.lineTo(x+w*.45,y+h);g.lineTo(x+w*.2,y+h);g.closePath();g.fill();g.restore();}
// 兩片拉窗：窗框（外框有受光、背光）、中間的召合框、窗台
function bWin(g,x,y,w,h,o,R){o=o||{};const f=o.fr||'#8d9296',t=o.t||4,ks=o.k||[2,0];g.fillStyle='rgba(30,28,26,.35)';g.fillRect(x-t-1.5,y-t-1,w+2*t+3,h+2*t+4);g.fillStyle=f;g.fillRect(x-t,y-t,w+2*t,h+2*t);
 g.fillStyle=bTone(f,1.25);g.fillRect(x-t,y-t,w+2*t,1.3);g.fillStyle=bTone(f,.62);g.fillRect(x-t,y+h+t-1.5,w+2*t,1.5);const n=ks.length,pw=w/n;for(let i=0;i<n;i++)bGlass(g,x+i*pw,y,pw,h,ks[i],R);
 for(let i=1;i<n;i++){g.fillStyle=bTone(f,.8);g.fillRect(x+i*pw-t*.6,y,t*1.2,h);g.fillStyle=bTone(f,1.2);g.fillRect(x+i*pw-t*.6,y,1,h);}
 if(o.sill!==0){g.fillStyle=bTone(o.sc||'#c9c8c2',1);g.fillRect(x-t-3,y+h+t,w+2*t+6,3);g.fillStyle='rgba(30,28,26,.4)';g.fillRect(x-t-3,y+h+t+3,w+2*t+6,2.5);
  g.fillStyle='rgba(60,54,46,.10)';for(const q of[x-t-1,x+w+t-2])g.fillRect(q,y+h+t+5,2.4,h*.4);}}
function bAC(g,x,y,w,h){g.fillStyle='rgba(30,28,26,.35)';g.fillRect(x-1,y+h,w+3,3);g.fillStyle='#dcdcd6';g.fillRect(x,y,w,h);g.fillStyle='#f0f0ea';g.fillRect(x,y,w,2);g.fillStyle='#8e9290';g.beginPath();g.arc(x+w*.36,y+h*.53,h*.36,0,7);g.fill();g.strokeStyle='#d2d3ce';g.lineWidth=1;for(let r=3;r<h*.36;r+=4){g.beginPath();g.arc(x+w*.36,y+h*.53,r,0,7);g.stroke();}
 g.fillStyle='#b4b6b2';for(let i=y+4;i<y+h-3;i+=4)g.fillRect(x+w*.74,i,w*.2,1.8);}
// 外牆底（週期都能整除 120：左右、上下接得起來）；k 'tile' 磁磚 'alc' 輕質板 'mor' 灰泥 'sid' 外牆板 'con' 清水模
function bWall(g,k,c,R){g.fillStyle=c;g.fillRect(-8,-8,144,144);const per=v=>v;void per;
 if(k==='tile'){for(let y=0;y<136;y+=5)for(let x=(y/5%2)*6-8;x<136;x+=12){g.fillStyle=bTone(c,.93+R()*.14);g.fillRect(x+.6,y+.6,11,4);}}
 else if(k==='alc'){for(let x=4;x<132;x+=24){g.fillStyle='rgba(30,30,30,.20)';g.fillRect(x-.8,0,1.6,128);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x+.8,0,1,128);g.fillStyle=bRG(0,0,0,R()*.05);g.fillRect(x,0,24,128);}bSpk(g,0,0,128,128,700,.05,R);}
 else if(k==='mor'){for(let i=0;i<46;i++){const x=R()*128,y=R()*128,r=6+R()*20,q=g.createRadialGradient(x,y,0,x,y,r),d=R()<.6;q.addColorStop(0,d?'rgba(70,60,46,.035)':'rgba(255,255,255,.05)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);}bSpk(g,0,0,128,128,1300,.05,R);}
 else if(k==='sid'){for(let y=4;y<128;y+=12){g.fillStyle=bLin(g,0,y,0,y+12,[[0,'rgba(255,255,255,.13)'],[.75,'rgba(0,0,0,0)'],[.86,'rgba(0,0,0,.08)'],[1,'rgba(0,0,0,.28)']]);g.fillRect(0,y,128,12);if(R()<.5){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(4+(R()*10|0)*12,y,1,12);}}}
 else{for(let y=4;y<130;y+=40)for(let x=4;x<130;x+=60){g.fillStyle=bRG(0,0,0,R()*.06);g.fillRect(x,y,60,40);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,y,60,1);g.fillRect(x,y,1,40);for(const a of[10,50])for(const b of[10,30]){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.arc(x+a,y+b,1.2,0,7);g.fill();}}bSpk(g,0,0,128,128,900,.07,R);}}
/* ---------- A. [1.3-TURN] 圖集：遠處樓房的外觀（y 640～1024 是立面專用；512～640 右半放招牌） ---------- */
const BT_N=['m1','m2','ms','mb','g1','g2','gs','gb', 'c1','c2','cs','cb','w1','w2','ws','wb', 'sA','sB','sC','ent','gar','cap','gd','vs'];
const BT_UV={};BT_N.forEach((k,i)=>{const x=(i%8)*128,y=640+(i>>3)*128;BT_UV[k]=[(x+4)/1024,1-(y+124)/1024,(x+124)/1024,1-(y+4)/1024];});
for(let i=0;i<4;i++)BT_UV['cap'+i]=[(5*128+4)/1024,1-(896+i*32+29)/1024,(5*128+124)/1024,1-(896+i*32+3)/1024];
for(let i=0;i<8;i++){const x=768+(i>>2)*128,y=512+(i%4)*32;BT_UV['sg'+i]=[(x+1)/1024,1-(y+31)/1024,(x+127)/1024,1-(y+1)/1024];}
for(let i=0;i<4;i++)BT_UV['vs'+i]=[(7*128+i*32+1.5)/1024,1-(896+127)/1024,(7*128+i*32+30.5)/1024,1-(896+1)/1024];
const BT_C={m:'#9a765a',g:'#dfe2e2',c:'#f0ece2',w:'#efede7'},BT_K={m:'tile',g:'alc',c:'mor',w:'sid'};
function bldTnTex(cv){const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
 const at=(k,f)=>{const i=BT_N.indexOf(k),x=(i%8)*128,y=640+(i>>3)*128,R=rng(1900+i*17);g.save();g.beginPath();g.rect(x,y,128,128);g.clip();g.translate(x,y);f(R);g.restore();};
 g.clearRect(0,640,1024,384);
 const wall=(k,R)=>bWall(g,BT_K[k],BT_C[k],R),shade=(y,h,a)=>{g.fillStyle=bLin(g,0,y,0,y+h,[[0,bRG(24,22,22,a)],[1,'rgba(24,22,22,0)']]);g.fillRect(0,y,128,h);};
 // 公寓：每一開間一個陽台——後面是暗的落地窗，前面是欄板，欄板下緣是樓板
 const bal=(v)=>R=>{wall('m',R);g.fillStyle='#6f655a';g.fillRect(0,4,128,66);bWin(g,17,18,66,60,{fr:v?'#54504c':'#a9adae',k:v?[1,1]:[1,0],t:3,sill:0},R);
  if(v){g.fillStyle='#c9ccce';g.fillRect(8,30,112,1.4);let x=88;for(const c of['#d9d9d2','#8fa3b5','#c8b9a6'])if(x<118){g.fillStyle=c;const w=7+R()*3;g.fillRect(x,31,w,17+R()*10);x+=w+2;}}
  bAC(g,90,52,26,20);shade(4,60,.86);g.fillStyle='#d9d6cd';g.fillRect(0,4,2.5,68);g.fillRect(125.5,4,2.5,68);
  if(v){g.fillStyle=bLin(g,0,68,0,112,[[0,'#a9b7bd'],[1,'#8b9aa2']]);g.fillRect(0,68,128,46);for(let x=4;x<128;x+=30){g.fillStyle='#dfe1df';g.fillRect(x-1.2,66,2.4,48);}g.fillStyle='#eceeec';g.fillRect(0,65,128,3.4);}
  else{g.fillStyle='#ece5d6';g.fillRect(0,68,128,46);g.fillStyle='rgba(0,0,0,.10)';for(let x=4;x<128;x+=40)g.fillRect(x,68,1,46);g.fillStyle='#f0ebe0';g.fillRect(0,66,128,3);bDrip(g,0,70,128,34,7,.20,R);}
  g.fillStyle='rgba(24,22,22,.35)';g.fillRect(0,112,128,2.4);g.fillStyle='#cfc9bc';g.fillRect(0,114,128,7);g.fillStyle='rgba(24,22,22,.5)';g.fillRect(0,121,128,7);g.fillStyle='rgba(24,22,22,.45)';g.fillRect(0,0,128,4);};
 at('m1',bal(0));at('m2',bal(1));
 at('ms',R=>{wall('m',R);bWin(g,34,34,46,38,{fr:'#a9adae',k:[5,5],t:3},R);g.fillStyle='#d9d8d2';g.beginPath();g.arc(100,36,5,0,7);g.fill();g.fillStyle='rgba(24,22,22,.4)';g.fillRect(95,40,10,3);bDrip(g,95,42,9,50,2,.28,R);g.fillStyle='rgba(24,22,22,.10)';g.fillRect(0,121,128,2);});
 at('mb',R=>{wall('m',R);g.fillStyle='#8a7a66';g.fillRect(60,0,6,128);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(61,0,1.6,128);g.fillStyle='rgba(24,22,22,.35)';g.fillRect(66,0,2.5,128);for(const y of[24,88]){g.fillStyle='#6a5c4c';g.fillRect(58,y,10,3);}bDrip(g,4,0,50,120,4,.12,R);});
 // 辦公樓：一整排窗，窗下是輕質板
 const off=v=>R=>{wall('g',R);g.fillStyle='rgba(24,22,22,.4)';g.fillRect(0,20,128,66);bWin(g,-6,24,140,54,{fr:v?'#4c5054':'#9ea3a5',k:v?[6,0,1,0]:[0,6,0,6],t:3},R);bDrip(g,0,86,128,36,9,.22,R);
  if(v){g.fillStyle='#f2efe6';g.fillRect(46,38,32,22);g.fillStyle='#a8322a';g.font='800 9px '+BLD_JP;g.textAlign='center';g.textBaseline='middle';g.fillText('テナント',62,45);g.fillText('募集',62,54);}};
 at('g1',off(0));at('g2',off(1));
 at('gs',R=>{wall('g',R);for(const x of[24,80]){bWin(g,x,34,24,44,{fr:'#9ea3a5',k:[R()<.5?0:5],t:3},R);bDrip(g,x-2,84,28,36,3,.26,R);}});
 at('gb',R=>{wall('g',R);bDrip(g,0,0,128,124,9,.14,R);g.fillStyle='rgba(24,22,22,.12)';g.fillRect(0,122,128,2);});
 // 灰泥樓：兩扇窗、小雨庇、窗下冷氣
 const mor=v=>R=>{wall('c',R);for(const[x,i]of[[13,0],[73,1]]){bWin(g,x,34,42,42,{fr:v?'#5c5650':'#aeb2b2',k:[[1,0],[1,1],[1,1],[0,1]][(i+v*2)%4],t:3},R);g.fillStyle='#8c8478';g.fillRect(x-7,24,56,4);g.fillStyle='rgba(24,22,22,.38)';g.fillRect(x-7,28,56,4);bDrip(g,x-6,83,54,38,4,.24,R);}
  if(v){bAC(g,78,88,30,21);g.fillStyle='#cfc9bb';g.fillRect(110,40,3.4,60);}g.fillStyle='rgba(24,22,22,.16)';g.fillRect(0,121,128,2);};
 at('c1',mor(0));at('c2',mor(1));
 at('cs',R=>{wall('c',R);bWin(g,44,36,34,34,{fr:'#aeb2b2',k:[5,5],t:3},R);bDrip(g,40,78,42,42,5,.26,R);g.fillStyle='#d6d3c8';g.beginPath();g.arc(98,40,5,0,7);g.fill();bDrip(g,94,45,8,60,2,.3,R);});
 at('cb',R=>{wall('c',R);bDrip(g,0,0,128,126,7,.09,R);g.strokeStyle='rgba(60,50,40,.20)';g.lineWidth=.9;g.beginPath();let x=26,y=0;g.moveTo(x,y);while(y<128){x+=(R()-.5)*9;y+=9;g.lineTo(x,y);}g.stroke();g.fillStyle='#a59b88';g.fillRect(92,0,6,128);g.fillStyle='rgba(24,22,22,.3)';g.fillRect(98,0,2.4,128);});
 // 外牆板的樓：窗＋小欄杆
 const sid=v=>R=>{wall('w',R);bWin(g,v?28:20,30,v?70:84,v?46:62,{fr:v?'#3f4246':'#a9adae',k:v?[0,1]:[1,1],t:3,sill:v?1:0},R);if(!v){g.fillStyle='rgba(24,22,22,.3)';g.fillRect(12,62,100,34);g.fillStyle='#e6e7e4';g.fillRect(12,60,100,3);g.fillRect(12,92,100,3);for(let x=14;x<112;x+=7)g.fillRect(x,62,1.8,31);}g.fillStyle='rgba(24,22,22,.18)';g.fillRect(0,121,128,2.4);bDrip(g,8,96,112,24,4,.18,R);};
 at('w1',sid(0));at('w2',sid(1));
 at('ws',R=>{wall('w',R);bWin(g,42,36,40,32,{fr:'#3f4246',k:[5,5],t:3},R);bDrip(g,38,76,48,40,4,.2,R);});
 at('wb',R=>{wall('w',R);g.fillStyle='#c9c7bf';g.fillRect(100,0,6,128);g.fillStyle='rgba(24,22,22,.34)';g.fillRect(106,0,2.4,128);bDrip(g,0,0,96,126,5,.10,R);});
 // 一樓：玻璃店面、食堂、鐵捲門、公寓大門、車庫
 const base=R=>{bWall(g,'alc','#a9a69e',R);g.fillStyle='rgba(24,22,22,.45)';g.fillRect(0,0,128,4);};
 at('sA',R=>{base(R);g.fillStyle='#53575b';g.fillRect(6,34,116,90);g.fillStyle=bLin(g,0,38,0,122,[[0,'#6f7f89'],[.35,'#56646d'],[1,'#39434a']]);g.fillRect(9,37,110,85);for(let r=0;r<3;r++){const y=64+r*18;g.fillStyle='rgba(200,190,170,.30)';g.fillRect(12,y+11,64,2);for(let x=13;x<74;x+=5+R()*4){g.fillStyle='hsla('+(R()*360|0)+',22%,'+(48+R()*20|0)+'%,.62)';g.fillRect(x,y+11-6-R()*4,3+R()*3,8);}}
   g.fillStyle='#8b9094';for(const x of[44,80,83])g.fillRect(x,37,2,85);g.fillRect(9,98,72,2);g.fillStyle='#e9e4d4';g.fillRect(16,46,16,20);g.fillStyle='#7a5a48';g.fillRect(18,49,12,3);g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.moveTo(60,37);g.lineTo(82,37);g.lineTo(58,122);g.lineTo(36,122);g.closePath();g.fill();});
 at('sB',R=>{base(R);g.fillStyle='#4a3a2e';g.fillRect(6,34,116,90);for(let x=9;x<70;x+=6){g.fillStyle='#7d6249';g.fillRect(x,38,3.4,84);}g.fillStyle='#d9d3c0';g.fillRect(74,40,42,82);g.fillStyle='#6a523e';for(const x of[74,94,114])g.fillRect(x,40,2.4,82);for(let y=58;y<120;y+=16)g.fillRect(74,y,42,1.6);
   g.fillStyle='#34465c';for(let i=0;i<4;i++)g.fillRect(74+i*10.8,40,9.8,20);g.fillStyle='#e9e4d4';g.font='800 11px '+BLD_JP;g.textAlign='center';g.textBaseline='middle';'営業中'.split('').forEach((c,i)=>g.fillText(c,84+i*11,50));});
 at('sC',R=>{base(R);g.fillStyle='#6d7174';g.fillRect(6,32,116,6);for(let y=38;y<122;y+=5){g.fillStyle=bTone('#a7aaa8',.94+R()*.08);g.fillRect(8,y,112,3.6);g.fillStyle='rgba(24,26,28,.4)';g.fillRect(8,y+3.6,112,1.4);}bDrip(g,8,40,112,70,8,.22,R,a=>bRG(96,62,36,a));});
 at('ent',R=>{base(R);g.fillStyle='rgba(24,22,22,.35)';g.fillRect(26,30,76,94);g.fillStyle='#4c4844';g.fillRect(30,34,68,90);bGlass(g,34,38,28,84,0,R);bGlass(g,66,38,28,84,1,R);g.fillStyle='#cfd2d2';g.fillRect(59,72,2,20);g.fillRect(67,72,2,20);g.fillStyle='#8f9494';g.fillRect(106,60,16,26);g.fillStyle='#d6d8d6';for(let y=62;y<84;y+=6)g.fillRect(107.5,y,13,4);g.fillStyle='#bdb8ac';g.fillRect(18,22,92,8);g.fillStyle='rgba(24,22,22,.4)';g.fillRect(18,30,92,4);});
 at('gar',R=>{base(R);g.fillStyle='#2c2d2f';g.fillRect(4,28,120,96);g.fillStyle=bLin(g,0,28,0,124,[[0,'rgba(0,0,0,.6)'],[1,'rgba(120,120,116,.45)']]);g.fillRect(4,28,120,96);g.fillStyle='#8f959a';g.beginPath();g.moveTo(26,112);g.lineTo(26,92);g.quadraticCurveTo(30,72,44,70);g.lineTo(84,70);g.quadraticCurveTo(98,72,102,92);g.lineTo(102,112);g.closePath();g.fill();g.fillStyle='#2f3a43';g.fillRect(38,75,52,16);g.fillStyle='#d9d4c4';g.fillRect(29,95,11,6);g.fillRect(88,95,11,6);g.fillStyle='#17181a';g.fillRect(28,110,14,12);g.fillRect(86,110,14,12);});
 at('cap',R=>{['m','g','c','w'].forEach((k,i)=>{g.save();g.beginPath();g.rect(0,i*32,128,32);g.clip();g.translate(0,i*32);bWall(g,BT_K[k],bTone(BT_C[k],.97).replace(/rgb\((\d+),(\d+),(\d+)\)/,(m,a,b,c)=>'#'+[a,b,c].map(v=>(+v).toString(16).padStart(2,'0')).join('')),R);g.fillStyle='#e4e3dd';g.fillRect(0,0,128,7);g.fillStyle='rgba(24,22,22,.4)';g.fillRect(0,7,128,2.4);bDrip(g,0,9,128,23,9,.34,R);g.restore();});});
 at('gd',R=>{g.fillStyle='#8c8a84';g.fillRect(0,0,128,128);bSpk(g,0,0,128,128,900,.12,R);});
 // 招牌
 for(let i=0;i<8;i++){const[t,bg,fg]=BLD_H[i],x=768+(i>>2)*128,y=512+(i%4)*32;bSign(g,x,y,128,32,t,bg,fg,1,rng(77+i));}
 for(let i=0;i<4;i++){const[t,bg,fg]=BLD_V[i];bSignV(g,896+i*32,896,32,128,t,bg,fg,1,rng(97+i));}}
function bSign(g,x,y,w,h,t,bg,fg,day,R){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const m=h*.06;g.fillStyle=day?'#55524d':'#14120f';g.fillRect(x,y,w,h);g.fillStyle=day?bg:bTone(bg,.62);g.fillRect(x+m,y+m,w-2*m,h-2*m);
 g.fillStyle=fg;if(!day)g.globalAlpha=.9;g.textAlign='center';g.textBaseline='middle';let f=h*.62;g.font='700 '+f+'px '+BLD_JP;const tw=g.measureText(t).width;if(tw>w*.9){f*=w*.9/tw;g.font='700 '+f+'px '+BLD_JP;}g.fillText(t,x+w/2,y+h/2+h*.03);g.globalAlpha=1;
 if(day){g.fillStyle=bLin(g,0,y,0,y+h,[[0,'rgba(255,255,255,.12)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(40,30,20,.20)']]);g.fillRect(x+m,y+m,w-2*m,h-2*m);bDrip(g,x+m,y+m,w-2*m,h*.8,4,.10,R);}g.restore();}
function bSignV(g,x,y,w,h,t,bg,fg,day,R){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const m=w*.06;g.fillStyle=day?'#55524d':'#14120f';g.fillRect(x,y,w,h);g.fillStyle=day?bg:bTone(bg,.42);g.fillRect(x+m,y+m,w-2*m,h-2*m);g.fillStyle=fg;if(!day)g.globalAlpha=.8;g.textAlign='center';g.textBaseline='middle';
 const n=t.length,st=Math.min(w*.95,(h-w*.3)/n),f=Math.min(w*.72,st*.92);g.font='700 '+f+'px '+BLD_JP;for(let i=0;i<n;i++)g.fillText(t[i],x+w/2,y+h/2+(i-(n-1)/2)*st);g.globalAlpha=1;if(day){g.fillStyle=bLin(g,0,y,0,y+h,[[0,'rgba(255,255,255,.10)'],[1,'rgba(40,30,20,.20)']]);g.fillRect(x+m,y+m,w-2*m,h-2*m);bDrip(g,x+m,y+m,w-2*m,h*.5,3,.12,R);}g.restore();}
function bldTnOnce(){const t=TN.tex;if(!t||t.bld)return;t.bld=1;const t0=performance.now();try{bldTnTex(t.image);t.wrapS=THREE.RepeatWrapping;t.needsUpdate=true;}catch(e){bldLog(e,'tn tex');}BLD.ms.tex+=performance.now()-t0;}   // 圖集每關可能重畫 → 真的要蓋樓的時候才檢查
/* ---------- A2. 遠處的樓：同樣的盒子，每一開間換成公寓／辦公樓／灰泥／外牆板 ---------- */
function bQ(G,a,b,c,d,n,uv,cb,ct){const i=G.C.length;tnQuad(G,a,b,c,d,n,uv,cb);if(ct)for(let k=0;k<6;k++){const o=i+k*3,y=G.P[G.P.length-18+k*3+1];if(y>(a[1]+d[1])/2){G.C[o]=ct[0];G.C[o+1]=ct[1];G.C[o+2]=ct[2];}}}
const BLD_THOK={w:[[.98,.95,.88],[.72,.81,.87],[.93,.84,.71]],g:[[.80,.87,.92],[.96,.95,.93],[.89,.76,.67]],c:[[.98,.96,.90],[.95,.88,.72],[.92,.78,.70]]},BLD_TOKI={c:[[1,1,1],[.98,.93,.84],[.93,.95,.93]],g:[[1,1,.98],[.96,.93,.86],[.92,.95,.95]]},BLD_TKYO={m:[[1,1,1],[1.1,1.06,1],[.9,.86,.8]],c:[[.92,.86,.74],[.97,.93,.85],[.84,.76,.62]],w:[[.84,.80,.72],[.90,.86,.78],[.78,.73,.65]]};for(const T of[BLD_THOK,BLD_TOKI,BLD_TKYO])for(const k in T)T[k]=T[k].map(c=>c.map(v=>Math.pow(v,2.2)));
const BLD_TINT={m:[[1,1,1],[.95,.76,.68],[1.26,1.2,1.08]],g:[[.68,.77,.83],[.80,.83,.84],[.84,.79,.70]],c:[[.93,.89,.80],[.95,.85,.63],[.92,.79,.70]],w:[[.71,.79,.84],[.75,.79,.71],[.90,.85,.76]]};for(const k in BLD_TINT)BLD_TINT[k]=BLD_TINT[k].map(c=>c.map(v=>Math.pow(v,2.2)));
function bldBlock(G,T,R,w,dp,fl,shop){const fh=2.9,H=fl*fh+.5,hw=w/2,hd=dp/2,o=T([0,0,0]);R();const Q=rng((Math.round(o[0]*7.3)*73856093^Math.round(o[2]*7.3)*19349663)>>>0);for(let i=0;i<3;i++)Q();
 const ti=BLD.ti=(BLD.ti||0)+1,rg=BLD.reg,st=(rg==='oki'?'cgccgccg':rg==='kyo'?'cmcwcmcc':rg==='hok'?'wgwcwwgw':'cmwgcwmg')[ti%8],tc=(rg==='oki'?BLD_TOKI:rg==='kyo'?BLD_TKYO:rg==='hok'?BLD_THOK:BLD_TINT)[st][(ti*2+(ti/8|0))%3],sn=BLD.snow?tnUV(TN_A.WH):null,lit=()=>Q()<.42?1:0,A=BLD.F.ao,q=T([0,0,1]),fx=[q[0]-o[0],0,q[2]-o[2]],k=(c,v)=>[c[0]*v,c[1]*v,c[2]*v],off=(u,l)=>l?[u[0]+1,u[1],u[2]+1,u[3]]:u;
 const gk=shop?['sA','sB','sA','sC']:st==='m'?['ent','gar','ent']:st==='g'?['sA','ent','sC']:['sC','ent','gar'],gv=gk[Q()*gk.length|0],si=(ti*3)%8;
 const face=(ax,az,bx,bz,nx,nz,len,sd)=>{const nb=Math.max(1,Math.round(len/3.2)),qq=T([nx,0,nz]),n=[qq[0]-o[0],0,qq[2]-o[2]],bl=Q()*nb|0;
  for(let f=0;f<fl;f++)for(let i=0;i<nb;i++){const t0=i/nb,t1=(i+1)/nb,y0=f*fh,y1=y0+fh,p=(t,y)=>T([ax+(bx-ax)*t,y,az+(bz-az)*t]);let c;
   if(sd)c=st+(nb>1&&i===bl?'b':f===0&&Q()<.4?'b':'s');else if(f===0)c=nb>1&&i===(Q()<.5?0:nb-1)&&!shop?'ent':shop&&i&&Q()<.3?'sC':gv;else c=st+((i+f*(st==='m'?1:0)+(Q()<.25?1:0))%2?'2':'1');
   const kb=A?(f===0?.45:1):1,kt=A&&f===fl-1?.78:1;bQ(G,p(t0,y0),p(t1,y0),p(t1,y1),p(t0,y1),n,off(BT_UV[c],lit()),k(tc,kb),k(tc,kt));}
  for(let i=0,m=Math.max(1,Math.round(len/3.2));i<m;i++){const p=(t,y)=>T([ax+(bx-ax)*t,y,az+(bz-az)*t]);bQ(G,p(i/m,fl*fh),p((i+1)/m,fl*fh),p((i+1)/m,H),p(i/m,H),n,BT_UV['cap'+'mgcw'.indexOf(st)],tc);}
  bQ(G,T([ax,-1.2,az]),T([bx,-1.2,bz]),T([bx,0,bz]),T([ax,0,az]),n,BT_UV.gd,[.16,.155,.15]);};
 face(-hw,hd,hw,hd,0,1,w,0);face(hw,-hd,-hw,-hd,0,-1,w,1);face(hw,hd,hw,-hd,1,0,dp,1);face(-hw,-hd,-hw,hd,-1,0,dp,1);
 tnQuad(G,T([-hw,H-.3,-hd]),T([hw,H-.3,-hd]),T([hw,H-.3,hd]),T([-hw,H-.3,hd]),[0,1,0],sn||BT_UV.gd,[.95,.95,.95]);
 if(shop||gv[0]==='s'){const z=hd+.1,sw=Math.min(w-1,4.6),x0=-sw/2+(Q()-.5)*(w-sw-.6);BLD.n.sign++;bQ(G,T([x0,2.32,z]),T([x0+sw,2.32,z]),T([x0+sw,3.22,z]),T([x0,3.22,z]),fx,off(BT_UV['sg'+si],1),[1,1,1]);
  bQ(G,T([x0,2.32,hd]),T([x0+sw,2.32,hd]),T([x0+sw,2.32,z]),T([x0,2.32,z]),[0,-1,0],BT_UV.gd,[.1,.1,.1]);
  if(Q()<.6){const xs=(Q()<.5?-1:1)*(hw-.12),vi='vs'+(ti%4),r=T([1,0,0]),sx=[r[0]-o[0],0,r[2]-o[2]];for(const s of[1,-1]){const xx=xs+s*.03;bQ(G,T([xx,3.4,s>0?hd+.62:hd+.08]),T([xx,3.4,s>0?hd+.08:hd+.62]),T([xx,5.6,s>0?hd+.08:hd+.62]),T([xx,5.6,s>0?hd+.62:hd+.08]),[sx[0]*s,0,sx[2]*s],off(BT_UV[vi],1),[1,1,1]);}}}
 {const bx=(x0,y0,z0,x1,y1,z1,uv,c)=>{const f=(a,b,n)=>bQ(G,T([a[0],y0,a[1]]),T([b[0],y0,b[1]]),T([b[0],y1,b[1]]),T([a[0],y1,a[1]]),n,uv,k(c,.8),c),r=T([1,0,0]),sx=[r[0]-o[0],0,r[2]-o[2]],ng=v=>[-v[0],0,-v[2]];
   f([x0,z1],[x1,z1],fx);f([x1,z0],[x0,z0],ng(fx));f([x1,z1],[x1,z0],sx);f([x0,z0],[x0,z1],ng(sx));bQ(G,T([x0,y1,z1]),T([x1,y1,z1]),T([x1,y1,z0]),T([x0,y1,z0]),[0,1,0],sn||BT_UV.gd,sn?[.95,.96,.98]:[.8,.8,.78]);};
  const x=(Q()<.5?-1:1)*hw*.4,y=H-.3;if(ti%3)bx(x-1.3,y,-hd*.6,x+1.3,y+2.5,-hd*.6+2.6,BT_UV['cap'+'mgcw'.indexOf(st)],tc);if(ti%3!==1){bx(-x-.9,y+.5,-1,-x+.9,y+2,.8,BT_UV.gd,[1.5,1.52,1.5]);bx(-x-.7,y,-.8,-x+.7,y+.5,.6,BT_UV.gd,[.2,.2,.2]);}
  for(let i=0;i<2;i++)bx(-hw*.5+i*1.3,y,hd-1.7,-hw*.5+i*1.3+.95,y+1.05,hd-1,BT_UV.gd,[1.35,1.35,1.3]);}
 BLD.n.block++;bldFoot(T,hw,hd);}
{const _b=tnBlock;tnBlock=function(G,T,R,w,dp,fl,shop){if(!BLD.on||!BLD.F.block){return _b.apply(this,arguments);}bldTnOnce();return bldBlock(G,T,R,w,dp,fl,shop);};}
function bldFoot(T,hw,hd){if(!BLD.F.foot||BLD.snow||BLD.foot.length>900)return;const o=T([0,0,0]),x=T([1,0,0]),z=T([0,0,1]);BLD.foot.push([o[0],o[1],o[2],x[0]-o[0],x[2]-o[2],z[0]-o[0],z[2]-o[2],hw,hd]);}
/* ---------- B. [1.3-STREET2] 圖集重畫（格子位置不變） ---------- */
const BS_SG=[[4,3],[4,3.5],[6,3],[2,7],[2,7.5],[4,7],[4,7.5]];   // 招牌 7 面：原本 3 格＋沒用到的格子
// 店裡：暗的室內、天花板燈、兩排陳列（低彩度），外面一層淡淡的天空反光
function bldInside(q,x,y,w,h,R){q.save();q.beginPath();q.rect(x,y,w,h);q.clip();q.fillStyle=bLin(q,0,y,0,y+h,[[0,'#4a4f50'],[.45,'#33383b'],[1,'#1e2326']]);q.fillRect(x,y,w,h);
  q.fillStyle='rgba(120,104,78,.55)';q.fillRect(x,y+h*.30,w,h*.34);q.fillStyle='rgba(255,232,184,.85)';for(let a=x+w*.08;a<x+w;a+=w*.34)q.fillRect(a,y+h*.09,w*.18,2.4);
  for(let a=x+2;a<x+w-3;){const ww=9+R()*9,hh=9+R()*h*.09;q.fillStyle=['#87795f','#7a6350','#6e7868','#8c8068','#66737c','#83574a'][R()*6|0];q.fillRect(a,y+h*.64-hh,ww,hh);a+=ww;}q.fillStyle='#8a7458';q.fillRect(x,y+h*.64,w,3);
  for(let a=x+2;a<x+w-4;){const ww=10+R()*10,hh=8+R()*h*.07;q.fillStyle=['#8f7d58','#7a6050','#707a66','#8d8470','#66747e'][R()*5|0];q.fillRect(a,y+h*.86-hh,ww,hh);a+=ww;}q.fillStyle='#6d5a45';q.fillRect(x,y+h*.86,w,h*.14);
  q.fillStyle=bLin(q,0,y,0,y+h,[[0,'rgba(176,202,218,.38)'],[.5,'rgba(150,176,192,.10)'],[1,'rgba(150,176,192,.05)']]);q.fillRect(x,y,w,h);q.fillStyle='rgba(225,238,246,.13)';q.beginPath();q.moveTo(x+w*.55,y);q.lineTo(x+w*.85,y);q.lineTo(x+w*.45,y+h);q.lineTo(x+w*.15,y+h);q.closePath();q.fill();q.restore();}
function* bldS2TexG(){const cd=S2.tex.image,ce=S2.emi.image,g=cd.getContext('2d'),ge=ce.getContext('2d'),C=128;
 const at=(k,f,G)=>{const c=S2_CELL[k],w=(c[2]||1)*C,h=(c[3]||1)*C,q=G||g;q.save();q.setTransform(1,0,0,1,c[0]*C,c[1]*C);q.beginPath();q.rect(0,0,w,h);q.clip();f(w,h,rng(2900+c[0]*31+c[1]*7),q);q.restore();};
 // 外牆：中性淺色（顏色用頂點色），接縫清楚、不畫每格重複的水痕（水痕交給著色器）
 yield;at('wSid',(w,h,R)=>{g.fillStyle='#f4f3f0';g.fillRect(0,0,w,h);for(let k=0;k<12;k++){const y=k*h/12,H=h/12;g.fillStyle=bTone('#f4f3f0',.95+R()*.08);g.fillRect(0,y,w,H+.5);g.fillStyle=bLin(g,0,y,0,y+H,[[0,'rgba(255,255,255,.35)'],[.12,'rgba(255,255,255,0)'],[.80,'rgba(0,0,0,0)'],[.9,'rgba(40,38,34,.12)'],[1,'rgba(40,38,34,.36)']]);g.fillRect(0,y,w,H);}
  g.fillStyle='rgba(40,38,34,.30)';g.fillRect(0,0,1.4,h);bSpk(g,0,0,w,h,500,.05,R);});
 yield;at('wMor',(w,h,R)=>{g.fillStyle='#f2f0ea';g.fillRect(0,0,w,h);for(let i=0;i<26;i++){const x=R()*w,y=R()*h,r=9+R()*22,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,R()<.5?'rgba(90,80,64,.035)':'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(0,0,0,0)');for(const dx of[-w,0,w])for(const dy of[-h,0,h]){g.save();g.translate(dx,dy);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore();}}bSpk(g,0,0,w,h,2200,.05,R);});
 yield;at('wTil',(w,h,R)=>{g.fillStyle='#d2ccc1';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=4)for(let x=((y/4)%2)*8-8;x<w;x+=16){const v=.90+R()*.15;g.fillStyle=bTone('#ece7dd',v);g.fillRect(x+.6,y+.6,15,3.1);}});
 yield;at('wCon',(w,h,R)=>{g.fillStyle='#e8e7e2';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){g.fillStyle=bRG(0,0,0,R()*.05);g.fillRect(x,y,64,64);g.fillStyle='rgba(40,40,38,.22)';g.fillRect(x,y,64,1.2);g.fillRect(x,y,1.2,64);for(const a of[14,50])for(const b of[14,50]){g.fillStyle='rgba(40,40,38,.28)';g.beginPath();g.arc(x+a,y+b,1.7,0,7);g.fill();}}bSpk(g,0,0,w,h,1500,.09,R);});
 // 窗：暗框、玻璃反天空；「亮燈」那格白天只是拉上窗簾，晚上靠發光圖
 const wn=(ks,fr)=>(w,h,R)=>{g.fillStyle=fr;g.fillRect(0,0,w,h);g.fillStyle=bTone(fr,1.3);g.fillRect(0,0,w,1.6);const m=7,mid=w/2;bGlass(g,m,m,mid-m,h-2*m,ks[0],R);bGlass(g,mid,m,mid-m,h-2*m,ks[1],R);g.fillStyle=bTone(fr,.78);g.fillRect(mid-3,m,6,h-2*m);g.fillStyle=bTone(fr,1.18);g.fillRect(mid-3,m,1.4,h-2*m);g.fillStyle=bTone(fr,1.35);g.fillRect(0,h-5,w,2);g.fillStyle='rgba(20,18,16,.5)';g.fillRect(0,h-2,w,2);};
 yield;at('winA',wn([2,0],'#303133'));at('winAL',wn([4,1],'#303133'));
 const fb=(w,h,R)=>{wn([5,5],'#a3a8aa')(w,h,R);for(let x=11;x<w-8;x+=9){g.fillStyle='#8a9093';g.fillRect(x,7,2,h-14);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x,7,.8,h-14);}};at('winB',fb);at('winBL',fb);
 yield;at('winS',(w,h,R)=>{g.fillStyle='#303133';g.fillRect(0,0,w,h);bGlass(g,6,6,w-12,h-12,3,R);g.fillStyle='#5c5d5f';g.fillRect(w/2-2,6,4,h-12);});
 // 店面：門、低隔板、店內暗、少量商品（不搶眼）
 yield;at('shop',(w,h,R)=>{g.fillStyle='#3b3835';g.fillRect(0,0,w,h);for(const[a,b]of[[7,86],[92,126],[130,164],[170,w-7]])bldInside(g,a,9,b-a,h-14,R);g.fillStyle='#d8dadb';g.fillRect(121,62,2.4,22);g.fillRect(133,62,2.4,22);g.fillStyle='#efe9da';g.fillRect(16,20,22,20);g.fillRect(214,24,18,22);g.fillStyle='#96543f';g.fillRect(19,24,16,4);g.fillRect(217,29,12,4);g.fillStyle='rgba(16,14,12,.6)';g.fillRect(0,0,w,9);});
 yield;at('winAL',(w,h,R,G)=>{G.fillStyle='#000';G.fillRect(0,0,w,h);for(const[a,b,t,u]of[[7,w/2-4,'#ffcf84','#d98a3c'],[w/2+4,w-7,'#ffd99a','#b87638']]){G.fillStyle=bLin(G,0,7,0,h-7,[[0,t],[1,u]]);G.fillRect(a,7,b-a,h-14);for(let q=3;q<b-a;q+=6){G.fillStyle='rgba(70,44,18,.28)';G.fillRect(a+q,7,2.2,h-14);}}},ge);
 yield;at('shop',(w,h,R,G)=>{G.fillStyle='#000';G.fillRect(0,0,w,h);G.fillStyle=bLin(G,0,8,0,h,[[0,'#fff0d2'],[1,'#b99a6a']]);G.fillRect(6,8,w-12,h-34);G.fillStyle='#1c1814';for(const x of[94,128,162])G.fillRect(x-1.5,8,3,h);},ge);
 // 遮雨棚：低彩度（不跟號誌搶）
 const awn=(a,b)=>(w,h)=>{g.clearRect(0,0,w,h);for(let x=0;x<w;x+=16){const c=(x/16)%2?a:b;g.fillStyle=c;g.fillRect(x,0,16,h-8);g.beginPath();g.arc(x+8,h-8,8,0,Math.PI);g.fill();g.fillStyle='rgba(0,0,0,.10)';g.fillRect(x+14.5,0,1.5,h-6);}g.fillStyle=bLin(g,0,0,0,h,[[0,'rgba(255,255,255,.10)'],[1,'rgba(20,18,16,.22)']]);g.globalCompositeOperation='source-atop';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';};
 yield;at('awnG',awn('#4d6355','#5b7263'));at('awnR',awn('#7b4a40','#c9bda6'));
 yield;at('door',(w,h,R)=>{g.fillStyle='#75777a';g.fillRect(0,0,w,h);g.fillStyle='#5b4535';g.fillRect(7,6,w*.64,h);for(let x=8;x<w*.68;x+=7){g.fillStyle=bRG(30,20,12,.10+R()*.16);g.fillRect(x,6,1.4,h);}g.fillStyle='rgba(255,255,255,.08)';g.fillRect(7,6,3,h);bGlass(g,18,20,8,h-40,5,R);g.fillStyle='#d5d8d9';g.fillRect(w*.58,h*.42,4,h*.24);bGlass(g,w*.76,8,w*.17,h-12,5,R);g.fillStyle='rgba(20,18,16,.45)';g.fillRect(0,0,w,6);});
 for(let i=0;i<BS_SG.length;i++){const[cx,cy]=BS_SG[i],q=[1,0,2,3,4,9,10][i],[t,bg,fg]=BLD_H[q];bSign(g,cx*C,cy*C,256,64,t,bg,fg,1,rng(300+i));bSign(ge,cx*C,cy*C,256,64,t,bg,fg,0,rng(300+i));}
 // 側牆的小東西（1 格切 4 塊）：換氣口、落水管、樓層腰帶、直式招牌
 {const x=6*C,y=7*C,R=rng(55);g.save();g.setTransform(1,0,0,1,x,y);g.clearRect(0,0,C,C);g.fillStyle='#8f8d88';g.fillRect(0,0,16,C);g.fillStyle='#c4c2bc';g.fillRect(4,0,3,C);g.fillStyle='#5e5c58';g.fillRect(12,0,4,C);for(const yy of[20,84]){g.fillStyle='#6b6964';g.fillRect(0,yy,16,4);}
  g.fillStyle='#d2d1cb';g.fillRect(16,0,48,64);g.fillStyle='#4c4b48';for(let k=6;k<58;k+=8)g.fillRect(20,k,40,4);g.fillStyle='#d9d8d2';g.fillRect(16,64,48,64);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(16,64,48,10);g.fillStyle='rgba(40,38,34,.45)';g.fillRect(16,108,48,20);g.restore();
  ge.fillStyle='#000';ge.fillRect(x,y,64,C);[3,4].forEach((v,i)=>{bSignV(g,x+64+i*32,y,32,C,BLD_V[v][0],BLD_V[v][1],BLD_V[v][2],1,R);bSignV(ge,x+64+i*32,y,32,C,BLD_V[v][0],BLD_V[v][1],BLD_V[v][2],0,R);});}
 S2.tex.needsUpdate=S2.emi.needsUpdate=true;}
// [2.0-SPEED] 可以分段畫（選單閒的時候先畫）；直接呼叫＝把剩下的一次畫完
function bldS2Tex(){sp20Run("bs2",bldS2TexG);}
const bS2R=(x,y,w,h)=>[(x+1.5)/1024,1-(y+h-1.5)/1024,(x+w-1.5)/1024,1-(y+1.5)/1024];
const BS_UV={pipe:bS2R(768,896,16,128),vent:bS2R(784,896,48,64),band:bS2R(784,960,48,64),vs0:bS2R(832,896,32,128),vs1:bS2R(864,896,32,128)};BS_SG.forEach(([a,b],i)=>BS_UV['sg'+i]=bS2R(a*128,b*128,256,64));
function bldTexOnce(){if(!BLD.F.tex)return;if(S2.on&&S2.tex&&!S2.bld){S2.bld=1;const t0=performance.now();try{s2NR(bldS2Tex);}catch(e){bldLog(e,'s2 tex');}BLD.ms.tex+=performance.now()-t0;}}
// 店名：同一條街照順序輪流用，不會隔壁兩家同名
{const _u=s2UV;s2UV=function(k){if(BLD.on&&BLD.F.tex&&BLD.sg!=null&&k&&k.length===5&&k[4]<'3'&&k.slice(0,4)==='sign'){return BS_UV['sg'+BLD.sg].slice();}return _u.apply(this,arguments);};}
/* ---------- 房子建好之後：牆腳／簷下變暗、側牆加東西 ---------- */
let BLD_SI=0;
{const _h=s2House;s2House=function(B,T,R,kind,w,dp,fl,o){if(!BLD.on||S2.dry)return _h.apply(this,arguments);const n0=B.P.length;BLD.sg=(BLD_SI++*3)%BS_SG.length;let r;try{r=_h.apply(this,arguments);}finally{BLD.sg=null;}
  try{const oki=kind==='oki'||kind==='flat',farm=kind==='farm',ht=.45+Math.max(kind==='apart'?2:1,fl)*(kind==='apart'?2.85:oki?2.9:2.75),o0=T([0,0,0])[1];BLD.sL=null;const nx=B.P.length;BLD.xt=1;
   if(!farm&&!oki)bldS2Paint(B,T,n0,w/2,dp/2,ht,kind,fl,o0,o&&o.trad);
   else if(BLD.F.ao)for(let i=n0;i<B.P.length;i+=3){if(Math.abs(B.N[i+1])>.35)continue;const y=B.P[i+1]-o0;if(y>ht+.02)continue;const k=.7+.3*clamp((y+.1)/1.5,0,1);B.C[i]*=k;B.C[i+1]*=k;B.C[i+2]*=k;}
   if(BLD.F.side&&!farm&&!oki)bldS2Side(B,T,w/2,dp/2,ht,kind,fl);bldMark(B.N,nx,3,1);bldFoot(T,w/2,dp/2);}catch(e){bldLog(e,'s2 house');}BLD.xt=0;return r;};}
// 一棟 [1.3-STREET2] 的房子建好之後：外牆換配色、牆腳和簷下變暗、每扇窗加暗邊／窗台下的水痕／小雨庇、陽台下的影子和晾衣、屋頂設備
{const _w=s2Win;s2Win=function(B){const n=B.P.length,r=_w.apply(this,arguments);if(BLD.on&&BLD.F.tex&&!S2.dry&&B.P.length>=n+90){const q=B.P.splice(n+18,72);if(!BLD.xt)for(const v of q)BLD.rm.push(v);B.N.splice(n+18,72);B.C.splice(n+18,72);const u=n/3*2;B.U.splice(u+12,48);}return r;};}
function bldS2Paint(B,T,n0,hw,hd,ht,kind,fl,o0,trad){const F=.45,fh=kind==='apart'?2.85:2.75,sc=BLD.F.tone&&!trad?bldSc():null,Q=rng((Math.round(B.P[n0]*9.7)*73856093^Math.round(B.P[n0+2]*9.7)*19349663)>>>0);for(let i=0;i<3;i++)Q();if(sc)BLD.sL=sc;
 const o=T([0,0,0]),z=T([0,0,1]),fx=z[0]-o[0],fz=z[2]-o[2],cl=sc?s2c(sc.lo[1]):null,cu=sc?s2c(sc.up[1]):null,cu8=1/8,W=s2UV('white'),win=[],rail=[],P=B.P,C=B.C,U=B.U,N=B.N,n1=P.length,ao=BLD.F.ao;
 const isQ=i=>i+18<=n1&&P[i]===P[i+9]&&P[i+1]===P[i+10]&&P[i+2]===P[i+11]&&P[i+6]===P[i+12]&&P[i+8]===P[i+14];
 for(let i=n0;i<n1;){const q=isQ(i),m=q?6:3,vi=i/3*2,u=(Math.min(U[vi],U[vi+2])+Math.max(U[vi],U[vi+2]))/2,v=(U[vi+1]+U[vi+5])/2;let a=1e9,b=-1e9;for(let k=0;k<m;k++){const y=P[i+k*3+1]-o0;a=Math.min(a,y);b=Math.max(b,y);}
  if(v>.875&&a>=F-.02){const c=u*8|0;if(sc&&(c<4||c===7)&&(b-a>.7||!q)){const lo=(a+b)/2<F+fh&&q,S=lo?sc.lo:sc.up,t=lo?cl:cu,du=(BLD_CS[S[0]]-c)*cu8;for(let k=0;k<m;k++){const j=i+k*3,y=P[j+1]-o0,e=ao?(.80+.20*clamp((y-F)/1.6,0,1)):1;C[j]=t[0]*e;C[j+1]=t[1]*e;C[j+2]=t[2]*e;U[j/3*2]+=du;}}}
  else if(ao&&a<F-.05&&b<=F+.01&&v>.875)for(let k=0;k<m;k++){const j=i+k*3;C[j]*=.52;C[j+1]*=.5;C[j+2]*=.48;}   // 基礎：深一階，房子站在地上
  else if(u>.875&&v<.125&&C[i]+C[i+1]+C[i+2]>2.2)for(let k=0;k<m;k++){const j=i+k*3;C[j]*=.78;C[j+1]*=.78;C[j+2]*=.77;}
  if(q&&b-a>.5&&Math.abs(N[i+1])<.1){if(v>.625&&v<.75&&(u<.5||u>.875)){if(N[i]*fx+N[i+2]*fz>-.9)win.push(i);}else if(v>.25&&v<.375&&u>.5&&u<.625&&N[i]*fx+N[i+2]*fz>.9)rail.push(i);}i+=m*3;}
 const at=(i,k)=>[P[i+k*3],P[i+k*3+1],P[i+k*3+2]];
 // 相對一個四邊形（a 左下、b 右下、c 右上、d 左上）放一片：u 沿寬、y 高度、o 往外
 const put=(i,x0,y0,x1,y1,o1,o2,uv,cb,ct)=>{const A=at(i,0),D=at(i,1),nx=N[i],nz=N[i+2],L=Math.hypot(D[0]-A[0],D[2]-A[2])||1,ex=(D[0]-A[0])/L,ez=(D[2]-A[2])/L,p=(x,y,of)=>[A[0]+ex*x+nx*of,o0+y,A[2]+ez*x+nz*of];s2Quad(B,p(x0,y0,o1),p(x1,y0,o1),p(x1,y1,o2),p(x0,y1,o2),cb,uv||W,Math.abs(o2-o1)<.02?[nx,0,nz]:null,[cb,cb,ct||cb,ct||cb]);};
 const wc=(y,k)=>{const c=(y<F+fh?cl:cu)||s2c('#d8d2c4');return[c[0]*k,c[1]*k,c[2]*k];},dk=s2c('#2e2b29'),hd2=s2c('#4a4745');
 if(ao)for(const i of win){const y0=P[i+1]-o0,y1=P[i+7]-o0,L=Math.hypot(P[i+3]-P[i],P[i+5]-P[i+2]);put(i,-.1,Math.max(y0-.12,.62),L+.1,y1+.1,-.007,-.007,W,dk);
  if(y0>F+.4&&N[i]*fx+N[i+2]*fz>.9)put(i,.02,Math.max(.62,y0-.12-Math.min(.75,y0-F-.15)),L-.02,y0-.12,-.015,-.015,W,wc(y0-.5,.86),wc(y0-.5,.62));
  if(BLD.F.side&&S2.lvl<2&&y1-y0<1.4&&L>.9&&Q()<.6){put(i,-.18,y1+.13,L+.18,y1+.24,.42,-.02,W,hd2,[.12,.12,.12]);}}
 if(ao)for(const i of rail){const y=P[i+1]-o0,L=Math.hypot(P[i+3]-P[i],P[i+5]-P[i+2]),c1=wc(y-.5,.34),c2=wc(y-.5,.86),r1=wc(y+1,.52);put(i,0,y-1.05,L,y-.14,-.99,-.99,W,c2,c1);put(i,0,y,L,Math.min(ht,y+2.45),-.99,-.99,W,r1,wc(y+1,.40));
  if(BLD.F.side&&S2.lvl<2&&Q()<.7)put(i,.15,y+1.0,Math.max(.8,L*.72),y+1.85,-.42,-.42,s2UV('laundry'),[1,1,1]);}
 if(ao){const c=sc?cu:s2c('#d8d2c4'),y0=ht-.62,q=(a,b)=>s2Quad(B,T(a),T(b),T([b[0],ht,b[2]]),T([a[0],ht,a[2]]),c,W,null,[s2k(c,.60),s2k(c,.60),s2k(c,.24),s2k(c,.24)]),e=.01;q([-hw,y0,hd+e],[hw,y0,hd+e]);if(kind==='apart'){q([hw+e,y0,hd],[hw+e,y0,-hd]);q([-hw-e,y0,-hd],[-hw-e,y0,hd]);}}
 if(BLD.F.side&&kind==='apart'&&hd>3){const g=s2c('#c9c6bd'),x=hw*.35;s2Box(B,T,x-1.2,ht+.3,-hd+.5,x+1.2,ht+2.3,-hd+2.7,g,'wMor',{top:'white',tcol:s2c('#8f8d88')});}}
// 碰撞是照畫出來的東西在離地 0.6 公尺的切面登記的 → 2 公尺以下不加會凸出來的東西（冷氣室外機只掛二樓），貼牆的薄片（暗邊、水痕、水管）也不跨過 0.6 公尺
function bldS2Side(B,T,hw,hd,ht,kind,fl){const o=T([0,0,0]),Q=rng((Math.round(o[0]*9.1)*73856093^Math.round(o[2]*9.1)*19349663)>>>0);for(let i=0;i<3;i++)Q();const F=.45,fh=kind==='apart'?2.85:2.75,W=[1,1,1];
 for(const sx of[-1,1]){if(kind==='apart'&&sx>0)continue;const S=s2Side(T,sx,sx*hw),q=(x0,y0,x1,y1,z,uv,c)=>s2Quad(B,S([x0,y0,z]),S([x1,y0,z]),S([x1,y1,z]),S([x0,y1,z]),c||W,uv);
  for(let f=1;f<fl;f++)q(-hd,F+f*fh-.14,hd,F+f*fh+.1,.022,BS_UV.band,[.95,.94,.9]);   // 樓層之間的腰帶
  const px=(Q()<.5&&sx<0?1:-1)*(hd-.28);{const lt=BLD.sL&&/^#[89a]/.test(BLD.sL.up[1]);for(const[a,b]of[[F-.3,.61],[.61,ht]])q(px-.075,a,px+.075,b,.03,BS_UV.pipe,lt?[1.25,1.25,1.2]:[.34,.31,.28]);};
  for(let f=0;f<fl;f++){const y=F+f*fh;for(const s of[-1,1]){const x=s*hd*.6;if(hd<3||Math.abs(x)-.45<hd*.35+.55)continue;const t=Q();if(t<.62){q(x-.47,y+.93,x+.47,y+(f?2.15:1.85),.016,s2UV('white'),[.022,.02,.018]);s2Win(B,S,Q,x,y+1.05,.72,f?1.0:.7,0,{kind:t<.25?'B':'A',lit:.45});}else if(t<.8)q(x-.13,y+1.9,x+.13,y+2.16,.05,BS_UV.vent);}}
  if(fl>1&&Q()<.7){const x=-hd*.3;s2AC(B,S,x,.24,F+fh+.16,true);q(x+.3,F+.7,x+.4,F+fh+.2,.03,BS_UV.pipe,[1.1,1.1,1.05]);}
  if(kind==='shop'){const ww=Math.min(2*hd-1.6,3.4);if(ww>2)q(hd-.5-ww,F+2.55,hd-.5,F+2.55+ww*.25,.07,BS_UV['sg'+((BLD_SI*3-3)%BS_SG.length)]);}
  BLD.n.side++;}
 if(kind==='shop'&&fl>1&&BLD.vs++%3===0){const xs=hw-.2,S=T,yt=Math.min(F+5.9,ht-.1),vk='vs'+((BLD.vs/3|0)&1);for(const s of[1,-1]){const x=xs+s*.03,a=s>0?hd+.66:hd+.12,b=s>0?hd+.12:hd+.66;s2Quad(B,S([x,F+3.95,a]),S([x,F+3.95,b]),S([x,yt,b]),S([x,yt,a]),W,BS_UV[vk]);}}}
/* ---------- C. [v25] 圖集：接縫位置不動（高畫質的凹凸圖對得上），重畫牆、窗、店面、招牌 ---------- */
function* bldV25TexG(t){if(!t||t.bld)return;const g=t.d.image.getContext('2d'),ge=t.e.image.getContext('2d'),ke=t.e.image.width/1024;
 const at=(k,f)=>{const[i,j]=V25_CELL[k];g.save();g.setTransform(1,0,0,1,i*128,j*128);g.beginPath();g.rect(0,0,128,128);g.clip();f(rng(3900+i*31+j*7));g.restore();};
 yield;at('wSid',R=>{g.fillStyle='#f2f1ee';g.fillRect(0,0,128,128);for(let y=0;y<128;y+=9){g.fillStyle=bTone('#f2f1ee',.94+R()*.09);g.fillRect(0,y,128,7);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,y,128,1);g.fillStyle='rgba(40,38,34,.30)';g.fillRect(0,y+7,128,2);}g.fillStyle='rgba(40,38,34,.32)';g.fillRect(63,0,1.5,128);bSpk(g,0,0,128,128,500,.05,R);});
 yield;at('wPla',R=>{g.fillStyle='#f0eee7';g.fillRect(0,0,128,128);for(let i=0;i<60;i++){const x=R()*128,y=R()*128,r=5+R()*15,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,R()<.5?'rgba(90,80,64,.04)':'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);}bSpk(g,0,0,128,128,1200,.06,R);bDrip(g,0,0,128,124,5,.06,R);});
 yield;at('wTile',R=>{g.fillStyle='#cfc8bc';g.fillRect(0,0,128,128);for(let y=0;y<128;y+=4)for(let x=(y/4%2)*8;x<136;x+=16){g.fillStyle=bTone('#e9e3d8',.91+R()*.13);g.fillRect(x-8,y,15.2,3.3);}});
 yield;at('wCon',R=>{g.fillStyle='#e8e7e2';g.fillRect(0,0,128,128);for(const x of[0,64])for(const y of[0,64]){g.fillStyle=bRG(0,0,0,R()*.05);g.fillRect(x,y,64,64);g.strokeStyle='rgba(40,40,38,.24)';g.lineWidth=1;g.strokeRect(x+.5,y+.5,63,63);}g.fillStyle='rgba(40,40,38,.28)';for(const x of[16,48,80,112])for(const y of[16,48,80,112]){g.beginPath();g.arc(x,y,1.6,0,7);g.fill();}bSpk(g,0,0,128,128,900,.09,R);bDrip(g,0,0,128,124,9,.13,R);});
 // 窗：玻璃位置照舊；亮燈那格白天是拉上的窗簾
 const bar=(x,y,w,h)=>{g.fillStyle='#303133';g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x,y,1.2,h);};
 const fr=(x,y,w,h)=>{g.fillStyle='rgba(28,26,24,.4)';g.fillRect(x-5.5,y-5,w+11,h+11);g.fillStyle='#343537';g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle='#86888a';g.fillRect(x-4,y-4,w+8,1.4);g.fillStyle='#c6c4bd';g.fillRect(x-5,y+h+3,w+10,3);};
 for(const L of['','L']){const l=L?1:0;
  yield;at('win0'+L,R=>{g.clearRect(0,0,0,0);fr(10,14,108,96);bGlass(g,10,14,54,96,l?4:2,R);bGlass(g,64,14,54,96,l?1:0,R);bar(61,14,6,96);});
  yield;at('win1'+L,R=>{fr(10,10,108,108);[[10,10],[64,10],[10,64],[64,64]].forEach(([x,y],i)=>bGlass(g,x,y,54,54,l?(i%2?1:4):(i%2?0:1),R));bar(61,10,6,108);g.fillStyle='#303133';g.fillRect(10,61,108,6);});
  yield;at('win2'+L,R=>{g.fillStyle='#343537';g.fillRect(20,26,88,70);bGlass(g,24,30,80,62,5,R);for(let i=4;i<80;i+=8){g.fillStyle='#8d9194';g.fillRect(24+i,30,2,62);}g.fillStyle='#303133';g.fillRect(62,30,4,62);});
  yield;at('win3'+L,R=>{fr(8,6,112,118);bGlass(g,8,6,56,118,l?4:2,R);bGlass(g,64,6,56,118,l?1:0,R);bar(61,6,6,118);});}
 {const eg=(k,rs)=>{const[i,j]=V25_CELL[k];ge.save();ge.setTransform(ke,0,0,ke,i*128*ke,j*128*ke);ge.fillStyle='#000';ge.fillRect(0,0,128,128);for(const[x,y,w,h,c]of rs){ge.fillStyle=bLin(ge,0,y,0,y+h,c?[[0,'#ffcf84'],[1,'#d98a3c']]:[[0,'#ffd48e'],[1,'#a86a30']]);ge.fillRect(x,y,w,h);for(let q=3;q<w;q+=6){ge.fillStyle='rgba(70,44,18,.30)';ge.fillRect(x+q,y,2.4,h);}}ge.restore();};
  eg('win0L',[[10,14,51,96,1],[67,14,51,96,0]]);eg('win1L',[[10,10,51,51,1],[67,10,51,51,0],[10,67,51,51,1],[67,67,51,51,0]]);eg('win2L',[[24,30,38,62,1],[66,30,38,62,1]]);eg('win3L',[[8,6,53,118,1],[67,6,53,118,0]]);}
 for(const k of['shop0','shop1'])at(k,R=>{g.fillStyle='#3b3835';g.fillRect(0,0,128,128);const f=bldInside;f(g,4,6,58,116,R);f(g,66,6,58,116,R);g.fillStyle='#d8dadb';g.fillRect(70,60,2.4,22);g.fillStyle='#efe9da';g.fillRect(k==='shop0'?12:34,16,20,18);g.fillRect(98,38,16,20);g.fillStyle='#96543f';g.fillRect(k==='shop0'?15:37,20,13,3);g.fillRect(101,43,10,3);g.fillStyle='rgba(16,14,12,.55)';g.fillRect(0,0,128,7);});
 for(const[k,a,b]of[['awnA','#7b4a40','#c9bda6'],['awnB','#4d6355','#cfc7b2'],['awnC','#3f4a5c','#4b576a']])at(k,R=>{g.clearRect(0,0,128,128);for(let x=0;x<128;x+=16){g.fillStyle=a;g.fillRect(x,0,8,100);g.fillStyle=b;g.fillRect(x+8,0,8,100);g.fillStyle=a;g.fillRect(x,92,16,9);g.beginPath();g.moveTo(x,100);g.lineTo(x+16,100);g.lineTo(x+16,108);g.quadraticCurveTo(x+8,124,x,108);g.closePath();g.fill();}g.fillStyle=bLin(g,0,0,0,100,[[0,'rgba(20,18,16,.16)'],[1,'rgba(0,0,0,0)']]);g.fillRect(0,0,128,100);});
 yield;at('rail',()=>{g.globalCompositeOperation='source-atop';g.fillStyle='rgba(104,108,112,.42)';g.fillRect(0,0,128,128);g.globalCompositeOperation='source-over';});   // 欄杆：中間灰，前面是白牆或暗窗都不會太跳（遠看少閃）
 // 招牌：0～8、直式 0、1、4、5 換成店名（駐車場、旅館、ガソリン、温泉、工事中…照舊）
 const sg=(x,y,w,h,q,v)=>{const f=v?bSignV:bSign;f(g,x,y,w,h,q[0],q[1],q[2],1,rng(x+y));ge.save();ge.setTransform(ke,0,0,ke,0,0);f(ge,x,y,w,h,q[0],q[1],q[2],0,rng(x+y));ge.restore();};
 for(let k=0;k<9;k++){sg((k%4)*256+2,512+(k>>2)*64+2,252,60,[BLD_HS[k],BLD_H[k][1],BLD_H[k][2]],0);V25_H[k][1]=BLD_H[k][1];}
 [[0,3],[1,2],[4,0],[5,5]].forEach(([k,i])=>{sg(k*64+2,706,60,188,BLD_V[i],1);V25_V[k][1]=BLD_V[i][1];});
 t.bld=1;t.d.needsUpdate=t.e.needsUpdate=true;}
// [2.0-SPEED] 可以分段畫（選單閒的時候先畫）；直接呼叫＝把剩下的一次畫完
function bldV25Tex(t){sp20Run("bv25",()=>bldV25TexG(t));}
function bldBump(){const t=R2.bump;if(!t||t.bld||!BLD.F.tex)return;t.bld=1;const g=t.image.getContext('2d'),[i,j]=V25_CELL.wTile,R=rng(61);g.save();g.setTransform(1,0,0,1,i*128,j*128);g.beginPath();g.rect(0,0,128,128);g.clip();g.fillStyle='rgb(104,104,104)';g.fillRect(0,0,128,128);for(let y=0;y<128;y+=4)for(let x=(y/4%2)*8;x<136;x+=16){const v=142+R()*16|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(x-8,y,15.2,3.3);}g.restore();t.needsUpdate=true;}
{const _t=v25Tex;v25Tex=function(){const t=_t.apply(this,arguments);if(BLD.on&&BLD.F.tex&&t&&!t.bld)try{const t0=performance.now();bldV25Tex(t);BLD.ms.tex+=performance.now()-t0;}catch(e){bldLog(e,'v25 tex');}return t;};}
{const _w=v25Wall;v25Wall=function(C,B,xa,za,xb,zb,y0,y1,cell,tint,fh,o){if(!BLD.on||!BLD.F.ao)return _w.apply(this,arguments);const n0=B.length;_w.apply(this,arguments);const w0=C.T([0,0,0])[1];
  for(let i=n0;i<B.length;i+=11){const y=B[i+1]-w0,e=y1-y0>1.6?1-.15*clamp((y-(y1-1.2))/1.2,0,1):1,a=y0<1?.92+.08*clamp((y-y0)/2.2,0,1):1;B[i+6]*=e*a;B[i+7]*=e*a;B[i+8]*=e*a;}};}
/* 外牆 10 種（日本住宅街常見的淡色）：lo＝一樓、up＝二樓以上 [牆面格, 顏色]。照順序輪流，隔壁不會一樣 */
const BLD_SC=[{n:'白灰泥',lo:['mor','#f4f1ea'],up:['mor','#f4f1ea']},{n:'咖啡磁磚',lo:['til','#a27c5e'],up:['til','#a27c5e']},{n:'淺藍板＋白',lo:['sid','#f0f1ee'],up:['sid','#93b7cc']},{n:'奶油灰泥',lo:['mor','#f2e0b4'],up:['mor','#f2e0b4']},
 {n:'白板＋紅磚腰帶',lo:['til','#a0604c'],up:['sid','#f3f0e9']},{n:'灰綠板',lo:['sid','#a6b8a3'],up:['sid','#a6b8a3']},{n:'白灰泥＋深木板',lo:['wod','#a08a74'],up:['mor','#f2ede2']},{n:'灰板＋白',lo:['mor','#eeebe3'],up:['sid','#87949b']},
 {n:'淺磁磚＋咖啡',lo:['til','#8a6049'],up:['til','#e2d2b8']},{n:'深木板＋米',lo:['mor','#ead9b8'],up:['wod','#94806c']}];
const bSC=a=>a.map(q=>({lo:q.slice(0,2),up:q.length>2?q.slice(2):q.slice(0,2)}));
const BLD_SCR={jp:BLD_SC,
 // 京都：町家（腰は板、上は漆喰・聚楽壁、紅殼格子）；景觀條例下看不到藍、綠外牆
 kyo:bSC([['wod','#8f7a66','mor','#ece4d0'],['mor','#d3bd94'],['wod','#83705e','mor','#f1ebdd'],['sid','#cbc3b4'],['wod','#9d6f56','mor','#e6d9bc'],['mor','#e9e2d2','wod','#8d7965'],['til','#9b8570','mor','#dfd4be'],['wod','#7f6c5a'],['mor','#dccfb0','mor','#f0e9da'],['mor','#c9b48f','mor','#e8dfca']]),
 // 沖繩：白水泥、淡米、淡珊瑚、淡薄荷；沒有木板、磁磚
 oki:bSC([['con','#f3f0e7'],['mor','#efe5cd'],['con','#e7e5dd'],['mor','#f1dfcd'],['con','#f5f3ec'],['mor','#e0e8e2'],['con','#ebe6d8'],['mor','#f4efe2'],['con','#dfe3e2'],['mor','#eadfc6']]),
 // 北海道：金屬／窯業外牆板，奶油、灰藍、茶、灰綠、磚紅
 hok:bSC([['sid','#e9e4d6'],['sid','#c4ad8b'],['sid','#93aab6'],['sid','#dcdedb'],['sid','#a98a72'],['sid','#e6d8b6'],['sid','#8f9c93'],['sid','#b98b78'],['sid','#efece4'],['sid','#8d949a']]),
 // 山裡、溫泉街、輕井澤：木板、米白、茶，少鮮豔
 yama:bSC([['wod','#9c8672','mor','#efe8d9'],['mor','#eee7d8'],['sid','#cdbd9f'],['wod','#87745f'],['mor','#e4d5b4'],['sid','#ddd8cc','sid','#a9b0ac'],['til','#a08468','mor','#ebe2ce'],['mor','#f2ede2','wod','#93806b'],['sid','#b8a78c'],['mor','#dccba6']])};
// 哪一關是哪裡（沒列的關沒有街道房子，完全不經過這一段）
const BLD_REG={city:'jp',park:'jp',rain:'jp',school17:'jp',rent17:'jp',jnav17:'jp',right18:'jp',hwy:'jp',icmiss17:'jp',kyushu:'jp',aso:'jp',fuji:'yama',nikko:'yama',nikko2:'yama',hakone:'yama',gifu:'yama',karuizawa:'yama',kyoto:'kyo',okinawa:'oki',sapporo:'hok',biei:'hok',citysnow:'hok',rules:'hok'};
const BLD_CS={mor:2,sid:0,til:7,wod:1,con:3},BLD_CV={mor:'wPla',sid:'wSid',til:'wTile',wod:'wWood',con:'wCon'};
function bldSc(){const a=BLD_SCR[BLD.reg]||BLD_SC;return a[(BLD.sc=(BLD.sc||0)+1,(BLD.sc*3+(BLD.sc/10|0))%10)];}
function bldRegOf(lv){if(!lv||lv.quiz||lv.pad)return'';if(lv.endless){if(!(typeof v21sOn==='function'&&v21sOn(lv)))return'';return lv._reg23==='okinawa'?'oki':'yama';}return BLD_REG[lv.key]||'';}
{const _b=v25Bldg;v25Bldg=function(C,R,o){let two=null;const n0=C.TB?C.TB.length:0;if(BLD.on&&BLD.F.tone&&o.snow&&!o.upper&&!C.s2dry&&o.tint&&o.ground!=='none')o=Object.assign({},o,{tint:v25c(bldSc().up[1])});
  if(BLD.on&&BLD.F.tone&&!o.snow&&!o.upper&&!C.s2dry&&!(BLD.reg==='oki'&&o.fam==='wCon'))try{
   if(!o.fam)R();if(!o.tint)R();   // 原本第一、二次抽的照抽（後面的配置不變；木板不抽顏色，差一次，只影響這兩關的細節）
   const c=o.fl>1&&o.ground!=='none'?(BLD.sL=bldSc()):(BLD.sL||BLD_SC[0]),lo=BLD_CV[c.lo[0]],up=BLD_CV[c.up[0]],tl=v25c(c.lo[1]),tu=v25c(c.up[1]);
   if(o.fl>1){o=Object.assign({},o,{fam:lo,tint:tl,upper:up,upperTint:tu});two={c:lo,t:tl,f:up,u:tu};}else o=Object.assign({},o,{fam:lo,tint:tl});}catch(e){bldLog(e,'v25 two');}
  const r=_b.call(this,C,R,o);if(two||BLD.on&&BLD.F.tex&&o.roof==='flat')try{bldV25Top(C,n0,r.ht,o,two);}catch(e){bldLog(e,'v25 top');}if(!BLD.on||C.s2dry||o.snow)return r;try{const hw=o.w/2,hd=o.dp/2;if(o.ground!=='none')bldFoot(C.T,hw,hd);if(BLD.F.side&&hd>2.6){const nx=C.TB.length;bldV25Side(C,hw,hd,r.ht,o);bldMark(C.TB,nx,11,4);}}catch(e){bldLog(e,'v25 bldg');}return r;};}
// 屋頂邊的牆（山牆三角、女兒牆、片流屋頂的側面）跟二樓同色；女兒牆原本是純色，換成有水痕的灰泥格
function bldV25Top(C,n0,ht,o,two){const B=C.TB,y0=C.T([0,0,0])[1],W=V25_UV.white,P=V25_UV.wPla,wd=v25c('#d6d2ca')[0],cx=k=>V25_CELL[k][0]*.125;for(let i=n0;i+66<=B.length;i+=66){if(Math.abs(B[i+4])>.05)continue;let a=1e9,b=-1e9;for(let k=0;k<6;k++){const y=B[i+k*11+1]-y0;a=Math.min(a,y);b=Math.max(b,y);}if(a<ht-.02||b<ht+.2)continue;const u=B[i+9],v=B[i+10],pl=u>W[0]-.01&&u<W[2]+.01&&v>W[1]-.01&&v<W[3]+.01;
  if(!pl){if(two&&v>.875&&u<.625)for(let k=0;k<6;k++){const j=i+k*11;B[j+6]=two.u[0];B[j+7]=two.u[1];B[j+8]=two.u[2];B[j+9]+=cx(two.f)-cx(two.c);}continue;}
  const sh=Math.abs(B[i+6]-wd)<1e-4,pa=o.roof==='flat'&&b<ht+.5&&b>ht+.4;if(!sh&&!pa)continue;for(let k=0;k<6;k++){const j=i+k*11,t=two?two.u:o.tint;if(t&&(two||sh)){const m=pa?.92:1;B[j+6]=t[0]*m;B[j+7]=t[1]*m;B[j+8]=t[2]*m;}const fu=(B[j+9]-W[0])/(W[2]-W[0]),fv=(B[j+10]-W[1])/(W[3]-W[1]);B[j+9]=P[0]+(P[2]-P[0])*fu;B[j+10]=P[1]+(P[3]-P[1])*(pa?.66+.34*fv:fv);}}}
{const _w=v25Win;v25Win=function(C,B,x,y,w,h,z,cell,sill){if(BLD.on&&BLD.F.tex&&cell&&cell.slice(0,3)==='win'&&sill!==false){if(!C.s2dry)for(const a of[-1,1])for(const b of[-.02,.07])for(const c of[-.07,0])BLD.rm.push(...C.T([x+a*(w/2+.06),y+c,z+b]));return v25Win(C,B,x,y,w,h,z,cell,false);}if(BLD.on&&BLD.F.ao&&hqLevel()>=1&&cell&&cell.slice(0,3)==='win'&&!C.s2dry){const hk=BLD.reg==='hok',e=hk?.11:.085,d=v25c(hk?'#dfe3e4':'#3e3a37'),b=z-.007,nx=B.length;v25Q(C,B,[x-w/2-e,y-.1,b],[x+w/2+e,y-.1,b],[x+w/2+e,y+h+e,b],[x-w/2-e,y+h+e,b],V25_UV.white,d,d,[x,y+h/2,z-1]);bldMark(B,nx,11,4);}if(BLD.on&&cell&&cell.length===4&&cell.slice(0,3)==='win'&&!C.s2dry&&hqH(x+C.x,y,z+C.z)<.28){const a=[...arguments];a[7]=cell+'L';return _w.apply(this,a);}return _w.apply(this,arguments);};}
// 高畫質的窗框細條（4 片，浮在牆前 7 公分）斜看會跟窗戶分開，變成不到一個像素寬的線，在淺色牆上會閃 → 拿掉（貼圖和暗底已經有窗框），雨庇、戸袋留著
{const _d=hqWinDeco;hqWinDeco=function(C){if(!BLD.on||!BLD.F.tex||!R2.on||C.s==null||!V25.ch||C.s2dry)return _d.apply(this,arguments);const B=hqBuf(C,1).T,n=B.length,r=_d.apply(this,arguments);if(B.length>=n+264){const q=B.splice(n,264);for(let i=0;i<264;i+=11)BLD.rm.push(q[i],q[i+1],q[i+2]);}return r;};}
function bldV25Side(C,hw,hd,ht,o){if(BLD.F.ao){const c=o.upperTint||o.tint;if(c){const u=V25_UV.white,B=C.TB,y0=ht-.7,k=(a,m)=>[a[0]*m,a[1]*m,a[2]*m];v25Q(C,B,[-hw,y0,hd+.008],[hw,y0,hd+.008],[hw,ht,hd+.008],[-hw,ht,hd+.008],u,k(c,.62),k(c,.26),[0,ht,0]);
  if(o.roof!=='gable'&&o.roof!=='shed')for(const sx of[-1,1]){const x=sx*(hw+.008);v25Q(C,B,[x,y0,sx*hd],[x,y0,-sx*hd],[x,ht,-sx*hd],[x,ht,sx*hd],u,k(c,.62),k(c,.26),[0,ht,0]);}}}const B=C.TB,p=C.T([0,0,0]),Q=rng((Math.round(p[0]*9.1)*73856093^Math.round(p[2]*9.1)*19349663)>>>0);for(let i=0;i<3;i++)Q();const fh=o.fh||2.8,W=V25_UV.white,fl=o.fl;
 for(const sx of[-1,1]){const x=sx*(hw+.025),q=(z0,y0,z1,y1,uv,c,dx)=>{const xx=x+sx*(dx||0);v25Q(C,B,[xx,y0,sx>0?z1:z0],[xx,y0,sx>0?z0:z1],[xx,y1,sx>0?z0:z1],[xx,y1,sx>0?z1:z0],uv,c,c,[0,(y0+y1)/2,(z0+z1)/2]);};
  for(let f=1;f<fl;f++)q(-hd,.35+f*fh-.1,hd,.35+f*fh+.1,W,v25c('#a7a298'));const pz=(Q()<.5?-1:1)*(hd-.3);q(pz-.06,.3,pz+.06,ht,W,v25c('#7d7972'),.01);
  for(let f=0;f<fl;f++)for(const s of[-1,1]){const z=s*hd*.66;if(Math.abs(z)-.4<hd*.4+.55||Math.abs(z-pz)<.55)continue;const y=.35+f*fh,t=Q();if(t<.55)q(z-.38,y+1.1,z+.38,y+1.95,V25_UV[t<.25?'win2':t<.4?'win0':'win0L'],V25_W);else if(t<.8)q(z-.13,y+2.0,z+.13,y+2.24,W,v25c('#8f8d86'),.03);}
  BLD.n.side++;}}
// 多層樓：畫完再換色——跟原本牆色成比例的頂點（牆、女兒牆、陽台欄板、樑）一起換；牆面格也換成配色的那種
{const _r=r2Tower;r2Tower=function(C,R,o){if(!BLD.on||!BLD.F.tone||o.oki||!V25.ch||C.s==null)return _r.apply(this,arguments);const ch=v25Chunk(C.s),n=ch.T.map(a=>a.length),r=_r.apply(this,arguments);try{bldTower(ch,n,o);}catch(e){bldLog(e,'tower');}return r;};}
function bldTower(ch,n,o){const c=bldSc(),B=ch.T[0],wl=i=>B[i+10]>.875&&B[i+9]<.625;let t=null;for(let i=n[0];i<B.length&&!t;i+=11)if(wl(i)&&B[i+6]+B[i+7]+B[i+8]>.25){let m=i;for(let k=i;k<Math.min(B.length,i+1320);k+=11)if(wl(k)&&B[k+6]>B[m+6])m=k;t=[B[m+6],B[m+7],B[m+8]];}if(!t)return;
 const u=v25c(c.up[1]),l=v25c(c.lo[1]),y0=B[n[0]+1]+1.6,nu=V25_CELL[BLD_CV[c.up[0]]][0],dl=V25_CELL[BLD_CV[c.lo[0]]][0];
 for(let q=0;q<3;q++){const A=ch.T[q];for(let i=n[q];i<A.length;i+=11){const k=A[i+6]/t[0];if(k<.3||k>1.2||Math.abs(A[i+7]-t[1]*k)>.004||Math.abs(A[i+8]-t[2]*k)>.004)continue;const lo=A[i+1]-y0<3.2&&!o.snow,g=lo?l:u;A[i+6]=g[0]*k;A[i+7]=g[1]*k;A[i+8]=g[2]*k;}}
 for(let i=n[0];i+66<=B.length;i+=66)if(wl(i)&&wl(i+22)){let y=0;for(let k=0;k<6;k++)y+=B[i+k*11+1]/6;const cell=Math.min(B[i+9],B[i+31])*8|0,to=y-y0<3.2&&!o.snow?dl:nu;for(let k=0;k<6;k++)B[i+k*11+9]+=(to-cell)*.125;}}
function bldF24Pal(){const a=BLD_SCR[BLD.reg]||BLD_SC,o=[];for(const q of a)o.push(q.up[0]==='wod'?'#6f5b49':q.up[1]);return o;}
{const _f=f24House;f24House=function(C,R,w,dp,fl,o){const r=_f.apply(this,arguments);if(BLD.on&&BLD.F.side&&!C.s2dry&&!(typeof s2Use==='function'&&s2Use(C))&&C.L)try{const nl=C.L.length,nw=C.W?C.W.length:0;bldF24Side(C,w/2,dp/2,fl);bldMark(C.L,nl,9,4);if(C.W)bldMark(C.W,nw,9,4);}catch(e){bldLog(e,'f24 side');}return r;};}
function bldF24Side(C,hw,hd,fl){const T=C.T,p=T([0,0,0]),Q=rng((Math.round(p[0]*8.3)*73856093^Math.round(p[2]*8.3)*19349663)>>>0),ht=fl*2.75+.2,fr=v21sCol(BLD.reg==='hok'?'#eef1f2':'#3c3b3a'),gl=v21sCol('#4d5d69'),dk=v21sCol('#6b6660'),bd=v21sCol('#cfc9bd'),lt=v21sCol('#ffd79a');Q();Q();
 for(const s of[-1,1]){const x=s*(hw+.03),q=(z0,y0,z1,y1,d,c,B)=>v21sQuad(B||C.L,T([x+s*d,y0,z0]),T([x+s*d,y0,z1]),T([x+s*d,y1,z1]),T([x+s*d,y1,z0]),c,T([0,(y0+y1)/2,(z0+z1)/2]));
  for(let f=1;f<fl;f++)q(-hd,f*2.75-.02,hd,f*2.75+.14,.005,bd);q(-hd,ht-.38,hd,ht,.004,dk);
  for(let f=0;f<fl;f++){const z=(f%2?-1:1)*hd*(.22+Q()*.25),y=f*2.75+1.0,w2=f?.62:.45,h=f?1.15:.8;q(z-w2-.09,y-.09,z+w2+.09,y+h+.09,.012,fr);q(z-w2,y,z+w2,y+h,.024,gl);if(C.W&&Q()<.42)q(z-w2+.04,y+.04,z+w2-.04,y+h-.04,.036,lt,C.W);}}}
/* ---------- E. 路線市區的方塊樓（visCityBuildings；標準畫質用，高畫質已經改建）：同樣的盒子、同樣三角形數，換貼圖、窗放大到一層一開間、顏色照各地 ---------- */
let BLD_CT=null;
function bldCityTex(){if(BLD_CT)return BLD_CT;const t0=performance.now(),mk=(N,f)=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.scale(N/512,N/512);f(g);const t=new THREE.CanvasTexture(c);t.encoding=VIS3_WIN[0].encoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;},R=rng(1977),lit=[];for(let i=0;i<16;i++)lit.push(R()<.36);
 const cell=f=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++)f(i*128,j*128,j*4+i,(i+j*2)%4);};   // 每格一個開間、一層樓
 const a=mk(512,g=>{const r=rng(1978);g.fillStyle='#f0ede6';g.fillRect(0,0,512,512);bSpk(g,0,0,512,512,2200,.05,r);cell((x,y,k,v)=>{g.save();g.translate(x,y);
   if(v===1||v===2){g.fillStyle='#6b655c';g.fillRect(6,14,116,62);bWin(g,22,22,74,54,{fr:'#4a4c4e',k:lit[k]?[4,1]:[1,0],t:3,sill:0},r);bAC(g,98,56,22,18);g.fillStyle=bLin(g,0,14,0,60,[[0,'rgba(16,14,12,.72)'],[1,'rgba(16,14,12,0)']]);g.fillRect(6,14,116,62);g.fillStyle='#e6e1d6';g.fillRect(4,74,120,38);g.fillStyle='#fbf8f1';g.fillRect(4,72,120,3);g.fillStyle='rgba(20,18,16,.42)';g.fillRect(4,112,120,4);bDrip(g,8,76,112,30,4,.16,r);}
   else{bWin(g,30,32,66,50,{fr:'#4a4c4e',k:lit[k]?[4,1]:[0,1],t:3},r);g.fillStyle='rgba(20,18,16,.32)';g.fillRect(26,24,74,5);bDrip(g,28,90,72,34,4,.18,r);}
   g.fillStyle='rgba(60,54,46,.16)';g.fillRect(0,124,128,3);g.restore();});}),
 b=mk(256,g=>{g.fillStyle='#000';g.fillRect(0,0,512,512);cell((x,y,k,v)=>{if(!lit[k])return;const q=v===1||v===2?[22,22,74,54]:[30,32,66,50];g.fillStyle=k%3?'#ffcf84':'#f2e6c8';g.fillRect(x+q[0],y+q[1],q[2],q[3]);g.fillStyle='#2a2018';g.fillRect(x+q[0]+q[2]/2-2,y+q[1],4,q[3]);});});
 BLD.ms.tex+=performance.now()-t0;return BLD_CT=[a,b];}
{const _c=visCityBuildings;visCityBuildings=function(lv){const n0=world?world.children.length:0,r=_c.apply(this,arguments);if(BLD.on&&BLD.F.block&&world)try{for(const m of world.children.slice(n0))if(m.material===VIS3_BLD)bldCity(m.geometry);}catch(e){bldLog(e,'city');}return r;};}
// 窗：一層一開間、整數（不會切到一半）。路線關（blockK）之後會把樓壓矮、貼圖座標乘 .45 和 .4×blockK → 先除回來
function bldCity(g){const U=g.attributes.uv,C=g.attributes.color,n=U.count,K=BLD.lv&&BLD.lv.blockK,ku=K?.45:1,kv=K?.4*K:1;for(let q=0;q+6<=n;q+=6){let um=0,vm=0;for(let i=q;i<q+6;i++){um=Math.max(um,U.getX(i));vm=Math.max(vm,U.getY(i));}
  const b=q/18|0,nu=Math.max(1,Math.round(um*4/3.3)),nv=Math.max(1,Math.round(vm*3.2*(K||1)/3)),c=q%18?null:v25c(bldSc().up[1]);if(c)g._c=c;const o=(b%4)*.25;
  for(let i=q;i<q+6;i++){const u=U.getX(i)>um/2?1:0,v=U.getY(i)>vm/2?1:0,k=(v?.94:.62)*(q%18?.92:1);U.setXY(i,(o+u*nu*.25)/ku,(v*nv*.25)/kv);C.setXYZ(i,g._c[0]*k,g._c[1]*k,g._c[2]*k);}}delete g._c;}
/* ---------- 外牆顏色：原地換內容（亂數抽的次數不變） ---------- */
const BLD_PAL={jp:['#ece7dc','#ddd5c6','#d0c9bb','#e6e3dc','#d2d4d1','#bac1c3','#e0d9ca','#cbc0ae','#f2eee6','#c0bbb0'],con:['#d6d3ca','#c7c4ba','#dcd5c5','#b9b7ae'],
 v25:['#ebe5d8','#d9cfbc','#dcd8cf','#c8baa2','#bfbdb6','#ab9b86','#83796d','#98a1a5','#bbc0bf','#e8e1d1','#cfbd9f'],hq:['#ebe5d8','#d9cfbc','#d2c6b0','#bfae95','#c4c0b7','#ab9f8b','#8b7f72','#98a1a5','#c5c9c8','#e7dfcd','#625c55','#4a4c50']};
function bldPal(on){if(!BLD.w0)BLD.w0={jp:S2_WALL.jp.slice(),con:S2_WALL.con.slice(),v25:V25_WALLC.slice(),hq:HQ_WALL_T.slice(),f24:F24_WALLS.slice()};const w=BLD.w0,set=(a,b)=>{for(let i=0;i<a.length;i++)a[i]=b[i%b.length];};
 set(S2_WALL.jp,on?BLD_PAL.jp:w.jp);set(S2_WALL.con,on?BLD_PAL.con:w.con);set(V25_WALLC,on?BLD_PAL.v25.map(h=>v25c(h)):w.v25);set(HQ_WALL_T,on?BLD_PAL.hq:w.hq);set(F24_WALLS,on?bldF24Pal():w.f24);}
/* ---------- 著色器（高畫質以上；原型：三個街景材質共用同一段） ---------- */
const BLD_VS='varying vec4 vBr;\nuniform vec3 fogColor;\n',BLD_VM=`#include <begin_vertex>
 {vec3 bp=(modelMatrix*vec4(position,1.)).xyz,bv=normalize(bp-cameraPosition);float bc=abs(dot(bv.xz,normalize(normal.xz+vec2(1e-5,0.))));
  vBr=vec4(fogColor*fogColor*mix(vec3(.10,.12,.14),vec3(.70,.84,1.),smoothstep(.04,.34,bv.y)),.14+.44*pow(max(0.,1.-bc),3.));}`;
function bldFs(k,hq){// 玻璃＝窗格範圍裡偏藍的地方（mipmap 平均過，遠處自然變淡）。反光的顏色、強度在頂點算（每像素只多幾個乘加）
 const Gm=k==='s2'?'step(.625,vUv.y)*step(vUv.y,.75)':k==='v25'?'step(.625,vUv.y)*step(vUv.y,.875)*step(vUv.x,.875)':'step(vUv.y,.375)';
 if(!hq)return k!=='tn'?'#include <emissivemap_fragment>':`#include <emissivemap_fragment>
 if(uBn>0.){vec3 bt=texelColor.rgb;totalEmissiveRadiance+=uBn*step(1.,vUv.x)*max(clamp((bt.b-bt.r)/(bt.b+bt.r+.02)*16.-.16,0.,1.)*${Gm}*vec3(1.1,.62,.24)*(.35+1.1*bt.g),step(.375,vUv.y)*bt*.6);}`;
 return `#include <emissivemap_fragment>
 {vec3 bt=texelColor.rgb;float bq=(bt.b-bt.r)/(bt.b+bt.r+.02);
  ${k==='tn'?'if(uBn>0.)totalEmissiveRadiance+=uBn*step(1.,vUv.x)*max(clamp(bq*16.-.16,0.,1.)*'+Gm+'*vec3(1.1,.62,.24)*(.35+1.1*bt.g),step(.375,vUv.y)*bt*.6);':''}
  ${hq?`float bF=clamp(bq*11.-.77,0.,1.)*${Gm}*vBr.a;diffuseColor.rgb*=1.-bF;totalEmissiveRadiance+=vBr.rgb*bF;`:''}
 }`;}
function bldUnpatch(m){const u=m&&m.userData;if(!u||u.bld==null)return;m.onBeforeCompile=u.bld0;if(u.bldK)m.customProgramCacheKey=u.bldK;else delete m.customProgramCacheKey;u.bld=null;m.needsUpdate=true;}
function bldMats(){const on=BLD.on;{const t=on&&BLD.F.block?bldCityTex():VIS3_WIN;if(VIS3_BLD.map!==t[0]){VIS3_BLD.map=t[0];VIS3_BLD.emissiveMap=t[1];}}for(const[m,k,h]of[[S2.mat,'s2',1],[R2.mat,'v25',1],[TN.mat,'tn',hqLevel()>=1]])if(m){if(on)bldPatch(m,k,h);else bldUnpatch(m);}}   // 每次進關：開的關套上、沒開的關還原
function bldPatch(m,k,hq){if(!m||!BLD.F.fx&&k!=='tn')return m;if(k==='tn'&&!BLD.F.block)return m;const u=m.userData,h=hq&&BLD.F.fx?1:0;if(u.bld===k+h)return m;if(u.bld==null){u.bld0=m.onBeforeCompile;u.bldK=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey:null;}u.bld=k+h;const p=u.bld0,pk=u.bldK;
 m.onBeforeCompile=function(sh,r){if(p)p.call(this,sh,r);sh.uniforms.uBn=BLD.u.uBn;if(h)sh.vertexShader=BLD_VS+sh.vertexShader.replace('#include <begin_vertex>',BLD_VM);sh.vertexShader=sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\n fogDepth*='+(k==='tn'?'.74':'.84')+';\n#endif');
  if(k==='v25')sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','');   // 凹凸圖每像素多讀 3 次貼圖；接縫的明暗已經畫在貼圖裡 → 拿掉，抵玻璃反光的時間
  sh.fragmentShader=(h?'varying vec4 vBr;':'')+'uniform float uBn;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',bldFs(k,h));};
 m.customProgramCacheKey=()=>(pk?pk():'')+'bld'+k+h;m.needsUpdate=true;return m;}
{const _m=s2Mat0;s2Mat0=function(){const m=_m.apply(this,arguments);try{if(BLD.on)bldPatch(m,'s2',1);}catch(e){bldLog(e,'s2 mat');}return m;};}
{const _m=v25Mat;v25Mat=function(){const m=_m.apply(this,arguments);try{if(BLD.on&&R2.on&&m===R2.mat){bldBump();bldPatch(m,'v25',1);}}catch(e){bldLog(e,'v25 mat');}return m;};}
{const _m=tnMat;tnMat=function(){const m=_m.apply(this,arguments);try{if(BLD.on)bldPatch(m,'tn',hqLevel()>=1);}catch(e){bldLog(e,'tn mat');}return m;};}
/* ---------- 路口（[1.3-TURN]、右轉關）蓋房子前會看「哪裡已經有頂點」：加的零件不算、拿掉的窗台照算 → 蓋的位置、數量跟沒開 [1.9-BLD] 時一樣 ----------
   加的頂點把法線 y 設成 BLD_SIG（2 的 −15 次方，看不出來）當記號；拿掉的頂點位置記在 BLD.rm */
const BLD_SIG=Math.pow(2,-15);
function bldMark(A,from,st,of){for(let i=from+of;i<A.length;i+=st)if(Math.abs(A[i])<.01)A[i]=BLD_SIG;}
{const _o=tnOcc;tnOcc=function(J0){if(!BLD.on)return _o.apply(this,arguments);const un=[];try{const hide=(P,N,n,sp,op,sn,on)=>{for(let i=0;i<n;i++)if(N[i*sn+on]===BLD_SIG){const j=i*sp+op;un.push(P,j,P[j]);P[j]=-1e4;}};
   if(S2.on&&S2.ch)for(const c of S2.ch.values())hide(c.B.P,c.B.N,c.B.P.length/3,3,1,3,1);
   for(const l of[V25.meshes,V21S.chunks])for(const m of l){const g=m.geometry,p=g.attributes.position,q=g.attributes.normal;if(!p||!q||!p.isInterleavedBufferAttribute)continue;if(!g.boundingBox)g.computeBoundingBox();hide(p.data.array,q.data.array,p.count,p.data.stride,p.offset+1,q.data.stride,q.offset+1);}}catch(e){bldLog(e,'occ');}
  let r;try{r=_o.apply(this,arguments);}finally{for(let i=un.length-3;i>=0;i-=3)un[i][un[i+1]]=un[i+2];}
  try{const R=BLD.rm,y0=J0[0].y+1,C=r.C;for(let i=0;i<R.length;i+=3){if(R[i+1]<y0)continue;for(const J of J0){const c=J.P(J.R,0);if((R[i]-c.x)**2+(R[i+2]-c.z)**2<270*270){r.occ.add(Math.floor(R[i]/C)+','+Math.floor(R[i+2]/C));break;}}}}catch(e){bldLog(e,'occ2');}return r;};}
/* ---------- 牆腳的地面柔影：併進 [1.4-LOOKB] 的地面影子網格 ---------- */
{const _s=lbShBuild;lbShBuild=function(){const r=_s.apply(this,arguments);try{if(BLD.on&&BLD.F.foot&&BLD.w===world&&LB.sh&&LB.bk&&LB.bk.length)bldFootAdd();}catch(e){bldLog(e,'foot');}return r;};}
function bldFootAdd(){let n=0;const N=LB.bk.length-1;for(const[x,y,z,ux,uz,vx,vz,hw,hd]of BLD.foot){const l=lbLoc(x,z);if(!l||Math.abs(l.d)>30)continue;
  for(const[ax,az,nx,nz,hl,o]of[[ux,uz,vx,vz,hw,hd],[vx,vz,ux,uz,hd,hw],[-vx,-vz,-ux,-uz,hd,hw]]){const wd=1.25,cx=x+nx*(o+wd/2-.05),cz=z+nz*(o+wd/2-.05),q=lbLoc(cx,cz);if(!q||Math.abs(q.d)<4.2)continue;let gy=lbRecvY(cx,cz,y+1.2);if(gy===null)gy=lbGy(q.s,q.d);if(Math.abs(gy-y)>1.4)continue;
   const L=hl*2+1.4,m=new Float32Array([ax*L,0,az*L,0,0,1,0,0,nx*wd,0,nz*wd,0,cx,gy+.035,cz,1]);const b=LB.bk[Math.min(N,lbBi(q.s))];b.bl.push({s:q.s,m,k:3,a:.62,v0:.42,vl:.58});b.blf=null;b.list=null;n++;}}
 BLD.n.foot=n;if(n){LB.uSh.value=lbShStrength();lbShWindow(true);}}
{const _b=s2Begin;s2Begin=function(lv){const r=_b.apply(this,arguments);if(BLD.on)bldTexOnce();return r;};}
/* ---------- 開關、進出關卡 ---------- */
BLD.want=lv=>{try{return !!bldRegOf(lv)&&(!BLD.LV||BLD.LV.includes(lv.key));}catch(e){return false;}};   // BLD.LV＝只開哪幾關（除錯用），null＝全部
BLD.LV=null;
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const F=BLD.F,t0=performance.now();BLD.on=BLD.want(lv)&&(F.tex||F.block||F.side||F.ao||F.foot||F.fx||F.tone);BLD.lv=lv;BLD.reg=bldRegOf(lv);BLD.snow=!!(lv&&!(typeof v21sOn==='function'&&v21sOn(lv)));BLD.foot.length=0;BLD.rm.length=0;BLD_SI=0;BLD.vs=0;BLD.sc=0;BLD.ti=0;BLD.sL=null;BLD.n={side:0,block:0,foot:0,sign:0};
  try{bldPal(BLD.on&&F.tone);}catch(e){bldLog(e,'pal');}const r=_bw.apply(this,arguments);BLD.w=world;try{bldMats();}catch(e){bldLog(e,'mats');}BLD.ms.build=performance.now()-t0;return r;};
 const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);const k=TOD.key;BLD.u.uBn.value=k==='night'?1.35:k==='dusk'?.8:k==='dawn'?.4:0;if(BLD.on&&TN.mat)TN.mat.color.setScalar(k==='night'?.6:k==='dusk'?.88:1);if(!BLD.on){if(BLD.wasOn){BLD.wasOn=0;if(S2.mat)S2.mat.color.setScalar(1);if(TN.mat)TN.mat.color.setScalar(1);}}else BLD.wasOn=1;if(BLD.on&&BLD.F.tex){if(S2.mat&&S2.mat.emissiveIntensity>0)S2.mat.emissiveIntensity=k==='night'?1.5:k==='dusk'?.95:.5;if(S2.mat)S2.mat.color.setScalar(k==='night'?.5:k==='dusk'?.86:1);if(V25.mat&&V25.mat.emissiveIntensity>0)V25.mat.emissiveIntensity=k==='night'?1.35:k==='dusk'?.85:.4;}return r;};}))));
window.__bld={BLD,stat:()=>({F:Object.assign({},BLD.F),on:BLD.on,n:BLD.n,ms:{tex:+BLD.ms.tex.toFixed(1),build:+BLD.ms.build.toFixed(0)},err:BLD.err})};
/* ===== [1.9-BLD] end ===== */
