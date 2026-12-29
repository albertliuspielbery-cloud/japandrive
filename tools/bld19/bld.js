/* ===== [1.9-BLD] 街道房子：外牆、窗戶、招牌、牆腳陰影（第一階段原型） =====
   房子的位置、外形、碰撞都不變；不加繪製次數；沿用原本的三張圖集（[v25]、[1.3-STREET2]、[1.3-TURN]），不多開貼圖。
   每一項有自己的開關（BLD.F）：
     tex   圖集重畫：外牆板、磁磚、灰泥、混凝土；窗（窗框、窗簾、反天空）；店面、招牌（原創店名）；遮雨棚顏色收斂
     block 遠處的樓（原本的白盒子）：照樓層、開間換成公寓陽台／辦公樓／灰泥樓／外牆板 4 種，1 樓有店面、鐵捲門、大門
     tone  外牆顏色：米白以外加上米褐、灰、深棕（日本住宅區常見的低彩度）
     side  側面大白牆：樓層腰帶、落水管、換氣口、冷氣室外機、小窗、側面招牌（極少的面，貼牆 1～35 公分）
     ao    牆腳、屋簷下變暗（頂點色）
     foot  牆腳地面的柔影（併進 [1.4-LOOKB] 的地面影子，同一個網格）
     fx    高畫質以上：著色器加雨痕（依距離淡掉）、玻璃反天空（看的角度越斜越亮）
   套到其他關：不用改關卡。圖集和房子函式是共用的，BLD.want(lv) 決定哪些關開；雪天的關卡只開 tex（見 bld.md）。 */
const BLD={F:{tex:1,block:1,tone:1,side:1,ao:1,foot:1,fx:1},on:false,err:0,foot:[],n:{side:0,block:0,foot:0,sign:0},ms:{tex:0,build:0},u:{uBn:{value:0},uBs:{value:1}},w0:null};
if(window.__BLD_SET)Object.assign(BLD.F,window.__BLD_SET);if(window.__BLD_OFF)for(const k in BLD.F)BLD.F[k]=0;
function bldLog(e,w){if(BLD.err++<5){console.warn('[1.9-BLD]',w,e);try{__elog(e,'bld '+w);}catch(_){}}}
const BLD_JP='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP","Noto Sans TC",sans-serif';
/* ---------- 店名（全部自創；不是連鎖店、不用任何品牌的字體或配色） [字,底色,字色] ---------- */
const BLD_H=[['食事処 まるた','#d8d0bd','#3a2a20'],['つきみ薬局','#e9ebe6','#2f6a4c'],['喫茶 こもれび','#5b4637','#eadfc8'],['中華そば とみや','#7e3a30','#f0e6d2'],['坂口酒店','#33405a','#ece8de'],['理容 おがわ','#e2e0da','#2c3a58'],
 ['藤森文具店','#3f5b49','#ece6d4'],['そば処 みなと庵','#2b2926','#e8e0cc'],['衣料のさかい','#d9cdb4','#5a2f2a'],['青果 なかにし','#e6dfc9','#3b6a35'],['まつば洗濯店','#dfe6ea','#2f5378'],['手打うどん ゆい','#2f3f4e','#efe9da']];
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
 if(kind===5){g.fillStyle=bLin(g,0,y,0,y+h,[[0,'#c3cfd6'],[1,'#93a1aa']]);g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<w;i+=5)g.fillRect(x+i,y,1.5,h);g.restore();return;}
 g.fillStyle=bLin(g,0,y,0,y+h,[[0,'#b4c8d6'],[.38,'#8ba2b2'],[.52,'#5a6d7a'],[1,'#2f3c46']]);g.fillRect(x,y,w,h);
 {const y0=y+h*(.42+R()*.1);g.fillStyle='rgba(38,50,60,.55)';g.beginPath();g.moveTo(x-2,y+h);let xx=x-2,yy=y0;g.lineTo(xx,yy);while(xx<x+w+4){const s=5+R()*w*.28;g.lineTo(xx+s,yy);xx+=s;yy=y0+(R()-.5)*h*.13;g.lineTo(xx,yy);}g.lineTo(x+w+4,y+h);g.closePath();g.fill();}
 const cur=(a,b,c,al)=>{g.fillStyle=c;g.globalAlpha=al;g.fillRect(a,y,b-a,h);g.globalAlpha=1;for(let i=a+2;i<b;i+=5){g.fillStyle='rgba(60,54,46,.16)';g.fillRect(i,y,1.6,h);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(i+2,y,1.2,h);}};
 const dr=['#d9cdb8','#c3b7a4','#aab4ac','#cdb9ab','#b7bec4'][R()*5|0];
 if(kind===1)cur(x,x+w,'#e3e8e8',.62);else if(kind===2)cur(x,x+w*(.34+R()*.2),dr,.92);else if(kind===3)cur(x+w*(.5+R()*.18),x+w,dr,.92);else if(kind===4)cur(x,x+w,dr,.9);
 else if(kind===6){const n=h*(.35+R()*.5);for(let i=0;i<n;i+=4){g.fillStyle='rgba(222,224,220,.9)';g.fillRect(x,y+i,w,2.6);g.fillStyle='rgba(60,66,70,.5)';g.fillRect(x,y+i+2.6,w,1.4);}}
 g.fillStyle='rgba(20,26,32,.42)';g.fillRect(x,y,w,Math.max(2,h*.035));g.fillStyle='rgba(20,26,32,.2)';g.fillRect(x,y,Math.max(1,w*.03),h);   // 窗框投在玻璃上的影子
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
 else if(k==='mor'){for(let i=0;i<46;i++){const x=R()*128,y=R()*128,r=6+R()*20,q=g.createRadialGradient(x,y,0,x,y,r),d=R()<.6;q.addColorStop(0,d?'rgba(70,60,46,.07)':'rgba(255,255,255,.08)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);}bSpk(g,0,0,128,128,1600,.07,R);}
 else if(k==='sid'){for(let y=4;y<128;y+=12){g.fillStyle=bLin(g,0,y,0,y+12,[[0,'rgba(255,255,255,.13)'],[.75,'rgba(0,0,0,0)'],[.86,'rgba(0,0,0,.10)'],[1,'rgba(0,0,0,.34)']]);g.fillRect(0,y,128,12);if(R()<.5){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(4+(R()*10|0)*12,y,1,12);}}}
 else{for(let y=4;y<130;y+=40)for(let x=4;x<130;x+=60){g.fillStyle=bRG(0,0,0,R()*.06);g.fillRect(x,y,60,40);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,y,60,1);g.fillRect(x,y,1,40);for(const a of[10,50])for(const b of[10,30]){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.arc(x+a,y+b,1.2,0,7);g.fill();}}bSpk(g,0,0,128,128,900,.07,R);}}
/* ---------- A. [1.3-TURN] 圖集：遠處樓房的外觀（y 640～1024 是立面專用；512～640 右半放招牌） ---------- */
const BT_N=['m1','m2','ms','mb','g1','g2','gs','gb', 'c1','c2','cs','cb','w1','w2','ws','wb', 'sA','sB','sC','ent','gar','cap','gd','vs'];
const BT_UV={};BT_N.forEach((k,i)=>{const x=(i%8)*128,y=640+(i>>3)*128;BT_UV[k]=[(x+4)/1024,1-(y+124)/1024,(x+124)/1024,1-(y+4)/1024];});
for(let i=0;i<4;i++)BT_UV['cap'+i]=[(5*128+4)/1024,1-(896+i*32+29)/1024,(5*128+124)/1024,1-(896+i*32+3)/1024];
for(let i=0;i<8;i++){const x=768+(i>>2)*128,y=512+(i%4)*32;BT_UV['sg'+i]=[(x+1)/1024,1-(y+31)/1024,(x+127)/1024,1-(y+1)/1024];}
for(let i=0;i<4;i++)BT_UV['vs'+i]=[(7*128+i*32+1.5)/1024,1-(896+127)/1024,(7*128+i*32+30.5)/1024,1-(896+1)/1024];
const BT_C={m:'#b39a7e',g:'#b9bab4',c:'#d6cbb5',w:'#dcdad2'},BT_K={m:'tile',g:'alc',c:'mor',w:'sid'};
function bldTnTex(cv){const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
 const at=(k,f)=>{const i=BT_N.indexOf(k),x=(i%8)*128,y=640+(i>>3)*128,R=rng(1900+i*17);g.save();g.beginPath();g.rect(x,y,128,128);g.clip();g.translate(x,y);f(R);g.restore();};
 g.clearRect(0,640,1024,384);
 const wall=(k,R)=>bWall(g,BT_K[k],BT_C[k],R),shade=(y,h,a)=>{g.fillStyle=bLin(g,0,y,0,y+h,[[0,bRG(24,22,22,a)],[1,'rgba(24,22,22,0)']]);g.fillRect(0,y,128,h);};
 // 公寓：每一開間一個陽台——後面是暗的落地窗，前面是欄板，欄板下緣是樓板
 const bal=(v)=>R=>{wall('m',R);g.fillStyle='#6d5f50';g.fillRect(0,4,128,66);bWin(g,17,18,66,60,{fr:v?'#54504c':'#a9adae',k:v?[1,2]:[4,0],t:3,sill:0},R);
  if(v){g.fillStyle='#c9ccce';g.fillRect(8,30,112,1.4);let x=88;for(const c of['#d9d9d2','#8fa3b5','#c8b9a6'])if(x<118){g.fillStyle=c;const w=7+R()*3;g.fillRect(x,31,w,17+R()*10);x+=w+2;}}
  bAC(g,90,52,26,20);shade(4,34,.62);g.fillStyle='#d9d6cd';g.fillRect(0,4,2.5,68);g.fillRect(125.5,4,2.5,68);
  if(v){g.fillStyle=bLin(g,0,68,0,112,[[0,'#a9b7bd'],[1,'#8b9aa2']]);g.fillRect(0,68,128,46);for(let x=4;x<128;x+=30){g.fillStyle='#dfe1df';g.fillRect(x-1.2,66,2.4,48);}g.fillStyle='#eceeec';g.fillRect(0,65,128,3.4);}
  else{g.fillStyle=bTone('#d8cfbf',1);g.fillRect(0,68,128,46);g.fillStyle='rgba(0,0,0,.10)';for(let x=4;x<128;x+=40)g.fillRect(x,68,1,46);g.fillStyle='#f0ebe0';g.fillRect(0,66,128,3);bDrip(g,0,70,128,34,7,.20,R);}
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
 const mor=v=>R=>{wall('c',R);for(const[x,i]of[[13,0],[73,1]]){bWin(g,x,34,42,42,{fr:v?'#5c5650':'#aeb2b2',k:[[2,0],[1,1],[4,0],[0,3]][(i+v*2)%4],t:3},R);g.fillStyle='#8c8478';g.fillRect(x-7,24,56,4);g.fillStyle='rgba(24,22,22,.38)';g.fillRect(x-7,28,56,4);bDrip(g,x-6,83,54,38,4,.24,R);}
  if(v){bAC(g,78,88,30,21);g.fillStyle='#cfc9bb';g.fillRect(110,40,3.4,60);}g.fillStyle='rgba(24,22,22,.16)';g.fillRect(0,121,128,2);};
 at('c1',mor(0));at('c2',mor(1));
 at('cs',R=>{wall('c',R);bWin(g,44,36,34,34,{fr:'#aeb2b2',k:[5,5],t:3},R);bDrip(g,40,78,42,42,5,.26,R);g.fillStyle='#d6d3c8';g.beginPath();g.arc(98,40,5,0,7);g.fill();bDrip(g,94,45,8,60,2,.3,R);});
 at('cb',R=>{wall('c',R);bDrip(g,0,0,128,126,12,.13,R);g.strokeStyle='rgba(60,50,40,.20)';g.lineWidth=.9;g.beginPath();let x=26,y=0;g.moveTo(x,y);while(y<128){x+=(R()-.5)*9;y+=9;g.lineTo(x,y);}g.stroke();g.fillStyle='#a59b88';g.fillRect(92,0,6,128);g.fillStyle='rgba(24,22,22,.3)';g.fillRect(98,0,2.4,128);});
 // 外牆板的樓：窗＋小欄杆
 const sid=v=>R=>{wall('w',R);bWin(g,v?28:20,30,v?70:84,v?46:62,{fr:v?'#3f4246':'#a9adae',k:v?[3,1]:[4,0],t:3,sill:v?1:0},R);if(!v){g.fillStyle='rgba(24,22,22,.3)';g.fillRect(12,62,100,34);g.fillStyle='#e6e7e4';g.fillRect(12,60,100,3);g.fillRect(12,92,100,3);for(let x=14;x<112;x+=7)g.fillRect(x,62,1.8,31);}g.fillStyle='rgba(24,22,22,.18)';g.fillRect(0,121,128,2.4);bDrip(g,8,96,112,24,4,.18,R);};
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
function bSign(g,x,y,w,h,t,bg,fg,day,R){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const m=h*.06;g.fillStyle=day?'#55524d':'#14120f';g.fillRect(x,y,w,h);g.fillStyle=day?bg:bTone(bg,.42);g.fillRect(x+m,y+m,w-2*m,h-2*m);
 g.fillStyle=fg;if(!day)g.globalAlpha=.8;g.textAlign='center';g.textBaseline='middle';let f=h*.56;g.font='700 '+f+'px '+BLD_JP;const tw=g.measureText(t).width;if(tw>w*.88){f*=w*.88/tw;g.font='700 '+f+'px '+BLD_JP;}g.fillText(t,x+w/2,y+h/2+h*.03);g.globalAlpha=1;
 if(day){g.fillStyle=bLin(g,0,y,0,y+h,[[0,'rgba(255,255,255,.12)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(40,30,20,.20)']]);g.fillRect(x+m,y+m,w-2*m,h-2*m);bDrip(g,x+m,y+m,w-2*m,h*.8,4,.10,R);}g.restore();}
function bSignV(g,x,y,w,h,t,bg,fg,day,R){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const m=w*.06;g.fillStyle=day?'#55524d':'#14120f';g.fillRect(x,y,w,h);g.fillStyle=day?bg:bTone(bg,.42);g.fillRect(x+m,y+m,w-2*m,h-2*m);g.fillStyle=fg;if(!day)g.globalAlpha=.8;g.textAlign='center';g.textBaseline='middle';
 const n=t.length,st=Math.min(w*.95,(h-w*.3)/n),f=Math.min(w*.72,st*.92);g.font='700 '+f+'px '+BLD_JP;for(let i=0;i<n;i++)g.fillText(t[i],x+w/2,y+h/2+(i-(n-1)/2)*st);g.globalAlpha=1;if(day){g.fillStyle=bLin(g,0,y,0,y+h,[[0,'rgba(255,255,255,.10)'],[1,'rgba(40,30,20,.20)']]);g.fillRect(x+m,y+m,w-2*m,h-2*m);bDrip(g,x+m,y+m,w-2*m,h*.5,3,.12,R);}g.restore();}
{const _a=tnAtlas;tnAtlas=function(){const t=_a.apply(this,arguments);if(BLD.F.block)try{const t0=performance.now();bldTnTex(t.image);t.wrapS=THREE.RepeatWrapping;BLD.ms.tex+=performance.now()-t0;}catch(e){bldLog(e,'tn tex');}return t;};}
/* ---------- A2. 遠處的樓：同樣的盒子，每一開間換成公寓／辦公樓／灰泥／外牆板 ---------- */
function bQ(G,a,b,c,d,n,uv,cb,ct){const i=G.C.length;tnQuad(G,a,b,c,d,n,uv,cb);if(ct)for(let k=0;k<6;k++){const o=i+k*3,y=G.P[G.P.length-18+k*3+1];if(y>(a[1]+d[1])/2){G.C[o]=ct[0];G.C[o+1]=ct[1];G.C[o+2]=ct[2];}}}
const BLD_TINT=[[1,1,1],[.93,.9,.85],[.84,.86,.88],[1,.95,.87],[.78,.75,.71]].map(c=>c.map(v=>Math.pow(v,1.6)));
function bldBlock(G,T,R,w,dp,fl,shop){const fh=2.9,H=fl*fh+.5,hw=w/2,hd=dp/2,o=T([0,0,0]);R();const Q=rng((Math.round(o[0]*7.3)*73856093^Math.round(o[2]*7.3)*19349663)>>>0);for(let i=0;i<3;i++)Q();
 const st='mgcw'[Q()*4|0],tc=BLD_TINT[Q()*BLD_TINT.length|0],lit=()=>Q()<.42?1:0,A=BLD.F.ao,q=T([0,0,1]),fx=[q[0]-o[0],0,q[2]-o[2]],k=(c,v)=>[c[0]*v,c[1]*v,c[2]*v],off=(u,l)=>l?[u[0]+1,u[1],u[2]+1,u[3]]:u;
 const gk=shop?['sA','sB','sA','sC']:st==='m'?['ent','gar','ent']:st==='g'?['sA','ent','sC']:['sC','ent','gar'],gv=gk[Q()*gk.length|0],si=Q()*8|0;
 const face=(ax,az,bx,bz,nx,nz,len,sd)=>{const nb=Math.max(1,Math.round(len/3.2)),qq=T([nx,0,nz]),n=[qq[0]-o[0],0,qq[2]-o[2]],bl=Q()*nb|0;
  for(let f=0;f<fl;f++)for(let i=0;i<nb;i++){const t0=i/nb,t1=(i+1)/nb,y0=f*fh,y1=y0+fh,p=(t,y)=>T([ax+(bx-ax)*t,y,az+(bz-az)*t]);let c;
   if(sd)c=st+(nb>1&&i===bl?'b':f===0&&Q()<.4?'b':'s');else if(f===0)c=nb>1&&i===(Q()<.5?0:nb-1)&&!shop?'ent':shop&&i&&Q()<.3?'sC':gv;else c=st+((i+f*(st==='m'?1:0)+(Q()<.25?1:0))%2?'2':'1');
   const kb=A?(f===0?.6:1):1,kt=A&&f===fl-1?.9:1;bQ(G,p(t0,y0),p(t1,y0),p(t1,y1),p(t0,y1),n,off(BT_UV[c],lit()),k(tc,kb),k(tc,kt));}
  for(let i=0,m=Math.max(1,Math.round(len/3.2));i<m;i++){const p=(t,y)=>T([ax+(bx-ax)*t,y,az+(bz-az)*t]);bQ(G,p(i/m,fl*fh),p((i+1)/m,fl*fh),p((i+1)/m,H),p(i/m,H),n,BT_UV['cap'+'mgcw'.indexOf(st)],tc);}
  bQ(G,T([ax,-1.2,az]),T([bx,-1.2,bz]),T([bx,0,bz]),T([ax,0,az]),n,BT_UV.gd,[.4,.4,.39]);};
 face(-hw,hd,hw,hd,0,1,w,0);face(hw,-hd,-hw,-hd,0,-1,w,1);face(hw,hd,hw,-hd,1,0,dp,1);face(-hw,-hd,-hw,hd,-1,0,dp,1);
 tnQuad(G,T([-hw,H-.3,-hd]),T([hw,H-.3,-hd]),T([hw,H-.3,hd]),T([-hw,H-.3,hd]),[0,1,0],BT_UV.gd,[.95,.95,.95]);
 if(shop||gv[0]==='s'){const z=hd+.1,sw=Math.min(w-1,4.6),x0=-sw/2+(Q()-.5)*(w-sw-.6);BLD.n.sign++;bQ(G,T([x0,2.32,z]),T([x0+sw,2.32,z]),T([x0+sw,3.22,z]),T([x0,3.22,z]),fx,off(BT_UV['sg'+si],1),[1,1,1]);
  bQ(G,T([x0,2.32,hd]),T([x0+sw,2.32,hd]),T([x0+sw,2.32,z]),T([x0,2.32,z]),[0,-1,0],BT_UV.gd,[.1,.1,.1]);
  if(Q()<.6){const xs=(Q()<.5?-1:1)*(hw-.12),vi='vs'+(Q()*4|0),r=T([1,0,0]),sx=[r[0]-o[0],0,r[2]-o[2]];for(const s of[1,-1]){const xx=xs+s*.03;bQ(G,T([xx,3.4,s>0?hd+.62:hd+.08]),T([xx,3.4,s>0?hd+.08:hd+.62]),T([xx,5.6,s>0?hd+.08:hd+.62]),T([xx,5.6,s>0?hd+.62:hd+.08]),[sx[0]*s,0,sx[2]*s],off(BT_UV[vi],1),[1,1,1]);}}}
 BLD.n.block++;bldFoot(T,hw,hd);}
{const _b=tnBlock;tnBlock=function(G,T,R,w,dp,fl,shop){if(!BLD.on||!BLD.F.block)return _b.apply(this,arguments);return bldBlock(G,T,R,w,dp,fl,shop);};}
function bldFoot(T,hw,hd){if(!BLD.F.foot||BLD.foot.length>900)return;const o=T([0,0,0]),x=T([1,0,0]),z=T([0,0,1]);BLD.foot.push([o[0],o[1],o[2],x[0]-o[0],x[2]-o[2],z[0]-o[0],z[2]-o[2],hw,hd]);}
/* ---------- B. [1.3-STREET2] 圖集重畫（格子位置不變） ---------- */
const BS_SG=[[4,3],[4,3.5],[6,3],[2,7],[2,7.5],[4,7],[4,7.5]];   // 招牌 7 面：原本 3 格＋沒用到的格子
function bldS2Tex(){const cd=S2.tex.image,ce=S2.emi.image,g=cd.getContext('2d'),ge=ce.getContext('2d'),C=128;
 const at=(k,f,G)=>{const c=S2_CELL[k],w=(c[2]||1)*C,h=(c[3]||1)*C,q=G||g;q.save();q.setTransform(1,0,0,1,c[0]*C,c[1]*C);q.beginPath();q.rect(0,0,w,h);q.clip();f(w,h,rng(2900+c[0]*31+c[1]*7),q);q.restore();};
 // 外牆：中性淺色（顏色用頂點色），接縫清楚、不畫每格重複的水痕（水痕交給著色器）
 at('wSid',(w,h,R)=>{g.fillStyle='#e7e6e2';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle=bTone('#e7e6e2',.95+R()*.08);g.fillRect(0,y,w,16);g.fillStyle=bLin(g,0,y,0,y+16,[[0,'rgba(255,255,255,.35)'],[.12,'rgba(255,255,255,0)'],[.80,'rgba(0,0,0,0)'],[.9,'rgba(40,38,34,.16)'],[1,'rgba(40,38,34,.52)']]);g.fillRect(0,y,w,16);g.fillStyle='rgba(40,38,34,.05)';g.fillRect(0,y+5,w,1);g.fillRect(0,y+10,w,1);}
  g.fillStyle='rgba(40,38,34,.30)';g.fillRect(0,0,1.4,h);bSpk(g,0,0,w,h,500,.05,R);});
 at('wMor',(w,h,R)=>{g.fillStyle='#e4e1da';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=R()*w,y=R()*h,r=5+R()*16,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,R()<.55?'rgba(90,80,64,.07)':'rgba(255,255,255,.10)');q.addColorStop(1,'rgba(0,0,0,0)');for(const dx of[-w,0,w])for(const dy of[-h,0,h]){g.save();g.translate(dx,dy);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore();}}bSpk(g,0,0,w,h,2600,.10,R);});
 at('wTil',(w,h,R)=>{g.fillStyle='#bdb7ac';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=((y/8)%2)*8-8;x<w;x+=16){const v=.86+R()*.2;g.fillStyle=bTone('#dcd6cb',v);g.fillRect(x+.8,y+.8,14.6,6.6);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x+.8,y+.8,14.6,1);}});
 at('wCon',(w,h,R)=>{g.fillStyle='#d9d8d2';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){g.fillStyle=bRG(0,0,0,R()*.05);g.fillRect(x,y,64,64);g.fillStyle='rgba(40,40,38,.22)';g.fillRect(x,y,64,1.2);g.fillRect(x,y,1.2,64);for(const a of[14,50])for(const b of[14,50]){g.fillStyle='rgba(40,40,38,.28)';g.beginPath();g.arc(x+a,y+b,1.7,0,7);g.fill();}}bSpk(g,0,0,w,h,1500,.09,R);});
 // 窗：暗框、玻璃反天空；「亮燈」那格白天只是拉上窗簾，晚上靠發光圖
 const wn=(ks,fr)=>(w,h,R)=>{g.fillStyle=fr;g.fillRect(0,0,w,h);g.fillStyle=bTone(fr,1.3);g.fillRect(0,0,w,1.6);const m=7,mid=w/2;bGlass(g,m,m,mid-m,h-2*m,ks[0],R);bGlass(g,mid,m,mid-m,h-2*m,ks[1],R);g.fillStyle=bTone(fr,.78);g.fillRect(mid-3,m,6,h-2*m);g.fillStyle=bTone(fr,1.18);g.fillRect(mid-3,m,1.4,h-2*m);g.fillStyle=bTone(fr,1.35);g.fillRect(0,h-5,w,2);g.fillStyle='rgba(20,18,16,.5)';g.fillRect(0,h-2,w,2);};
 at('winA',wn([2,0],'#6f7072'));at('winAL',wn([4,1],'#6f7072'));
 const fb=(w,h,R)=>{wn([5,5],'#a3a8aa')(w,h,R);for(let x=11;x<w-8;x+=9){g.fillStyle='#8a9093';g.fillRect(x,7,2,h-14);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x,7,.8,h-14);}};at('winB',fb);at('winBL',fb);
 at('winS',(w,h,R)=>{g.fillStyle='#6f7072';g.fillRect(0,0,w,h);bGlass(g,6,6,w-12,h-12,3,R);g.fillStyle='#5c5d5f';g.fillRect(w/2-2,6,4,h-12);});
 // 店面：門、低隔板、店內暗、少量商品（不搶眼）
 at('shop',(w,h,R)=>{g.fillStyle='#4d5054';g.fillRect(0,0,w,h);g.fillStyle=bLin(g,0,8,0,h,[[0,'#7f909b'],[.3,'#66757f'],[1,'#3f4a52']]);g.fillRect(6,8,w-12,h-12);
  for(const[a,b]of[[10,92],[166,246]])for(let r=0;r<3;r++){const y=42+r*22;g.fillStyle='rgba(214,204,182,.42)';g.fillRect(a,y+14,b-a,2.4);for(let x=a+2;x<b-4;){const ww=4+R()*6,hh=5+R()*8;g.fillStyle='hsla('+[28,40,96,205,12][R()*5|0]+','+(18+R()*16|0)+'%,'+(46+R()*22|0)+'%,.8)';g.fillRect(x,y+14-hh,ww,hh);x+=ww+1+R()*2;}}
  g.fillStyle='#9a9ea0';for(const x of[94,128,162])g.fillRect(x-1.5,8,3,h-10);g.fillRect(6,h-26,w-12,2);g.fillStyle='#5c6064';g.fillRect(6,h-24,88,22);g.fillRect(164,h-24,88,22);g.fillStyle='#d8dadb';g.fillRect(120,62,2,20);g.fillRect(134,62,2,20);
  g.fillStyle='#ece6d6';g.fillRect(18,16,22,18);g.fillRect(212,18,18,22);g.fillStyle='#8a5a48';g.fillRect(21,20,16,3);g.fillRect(215,23,12,3);g.fillStyle='#8a9aa4';g.fillRect(21,26,12,2);
  g.fillStyle='rgba(225,238,246,.17)';for(const x of[36,190]){g.beginPath();g.moveTo(x+24,8);g.lineTo(x+50,8);g.lineTo(x+22,h-4);g.lineTo(x-4,h-4);g.closePath();g.fill();}g.fillStyle='rgba(20,18,16,.45)';g.fillRect(0,8,w,5);});
 at('shop',(w,h,R,G)=>{G.fillStyle='#000';G.fillRect(0,0,w,h);G.fillStyle=bLin(G,0,8,0,h,[[0,'#fff0d2'],[1,'#b99a6a']]);G.fillRect(6,8,w-12,h-34);G.fillStyle='#1c1814';for(const x of[94,128,162])G.fillRect(x-1.5,8,3,h);},ge);
 // 遮雨棚：低彩度（不跟號誌搶）
 const awn=(a,b)=>(w,h)=>{g.clearRect(0,0,w,h);for(let x=0;x<w;x+=16){const c=(x/16)%2?a:b;g.fillStyle=c;g.fillRect(x,0,16,h-8);g.beginPath();g.arc(x+8,h-8,8,0,Math.PI);g.fill();g.fillStyle='rgba(0,0,0,.10)';g.fillRect(x+14.5,0,1.5,h-6);}g.fillStyle=bLin(g,0,0,0,h,[[0,'rgba(255,255,255,.10)'],[1,'rgba(20,18,16,.22)']]);g.globalCompositeOperation='source-atop';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';};
 at('awnG',awn('#4d6355','#5b7263'));at('awnR',awn('#7b4a40','#c9bda6'));
 at('door',(w,h,R)=>{g.fillStyle='#75777a';g.fillRect(0,0,w,h);g.fillStyle='#5b4535';g.fillRect(7,6,w*.64,h);for(let x=8;x<w*.68;x+=7){g.fillStyle=bRG(30,20,12,.10+R()*.16);g.fillRect(x,6,1.4,h);}g.fillStyle='rgba(255,255,255,.08)';g.fillRect(7,6,3,h);bGlass(g,18,20,8,h-40,5,R);g.fillStyle='#d5d8d9';g.fillRect(w*.58,h*.42,4,h*.24);bGlass(g,w*.76,8,w*.17,h-12,5,R);g.fillStyle='rgba(20,18,16,.45)';g.fillRect(0,0,w,6);});
 for(let i=0;i<BS_SG.length;i++){const[cx,cy]=BS_SG[i],q=[1,0,2,3,4,9,10][i],[t,bg,fg]=BLD_H[q];bSign(g,cx*C,cy*C,256,64,t,bg,fg,1,rng(300+i));bSign(ge,cx*C,cy*C,256,64,t,bg,fg,0,rng(300+i));}
 // 側牆的小東西（1 格切 4 塊）：換氣口、落水管、樓層腰帶、直式招牌
 {const x=6*C,y=7*C,R=rng(55);g.save();g.setTransform(1,0,0,1,x,y);g.clearRect(0,0,C,C);g.fillStyle='#8f8d88';g.fillRect(0,0,16,C);g.fillStyle='#c4c2bc';g.fillRect(4,0,3,C);g.fillStyle='#5e5c58';g.fillRect(12,0,4,C);for(const yy of[20,84]){g.fillStyle='#6b6964';g.fillRect(0,yy,16,4);}
  g.fillStyle='#d2d1cb';g.fillRect(16,0,48,64);g.fillStyle='#4c4b48';for(let k=6;k<58;k+=8)g.fillRect(20,k,40,4);g.fillStyle='#d9d8d2';g.fillRect(16,64,48,64);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(16,64,48,10);g.fillStyle='rgba(40,38,34,.45)';g.fillRect(16,108,48,20);g.restore();
  bSignV(g,x+64,y,64,C,BLD_V[0][0],BLD_V[0][1],BLD_V[0][2],1,R);ge.fillStyle='#000';ge.fillRect(x,y,64,C);bSignV(ge,x+64,y,64,C,BLD_V[0][0],BLD_V[0][1],BLD_V[0][2],0,R);}
 S2.tex.needsUpdate=S2.emi.needsUpdate=true;}
const bS2R=(x,y,w,h)=>[(x+1.5)/1024,1-(y+h-1.5)/1024,(x+w-1.5)/1024,1-(y+1.5)/1024];
const BS_UV={pipe:bS2R(768,896,16,128),vent:bS2R(784,896,48,64),band:bS2R(784,960,48,64),vs:bS2R(832,896,64,128)};BS_SG.forEach(([a,b],i)=>BS_UV['sg'+i]=bS2R(a*128,b*128,256,64));
{const _t=s2Tex0;s2Tex0=function(){const r=_t.apply(this,arguments);if(BLD.F.tex)try{const t0=performance.now();s2NR(bldS2Tex);BLD.ms.tex+=performance.now()-t0;}catch(e){bldLog(e,'s2 tex');}return r;};}
// 店名：同一條街照順序輪流用，不會隔壁兩家同名
{const _u=s2UV;s2UV=function(k){if(BLD.on&&BLD.F.tex&&BLD.sg!=null&&k&&k.length===5&&k[4]<'3'&&k.slice(0,4)==='sign'){return BS_UV['sg'+BLD.sg].slice();}return _u.apply(this,arguments);};}
/* ---------- 房子建好之後：牆腳／簷下變暗、側牆加東西 ---------- */
let BLD_SI=0;
{const _h=s2House;s2House=function(B,T,R,kind,w,dp,fl,o){if(!BLD.on||S2.dry)return _h.apply(this,arguments);const n0=B.P.length;BLD.sg=(BLD_SI++*3)%BS_SG.length;let r;try{r=_h.apply(this,arguments);}finally{BLD.sg=null;}
  try{const oki=kind==='oki'||kind==='flat',farm=kind==='farm',ht=.45+Math.max(kind==='apart'?2:1,fl)*(kind==='apart'?2.85:oki?2.9:2.75),o0=T([0,0,0])[1];
   if(BLD.F.ao)for(let i=n0;i<B.P.length;i+=3){if(Math.abs(B.N[i+1])>.35)continue;const y=B.P[i+1]-o0;if(y>ht+.02)continue;const v=B.U[i/3*2+1],wall=v>.875,a=.62+.38*clamp((y+.1)/1.9,0,1),e=oki?1:1-.26*clamp((y-(ht-1.6))/1.6,0,1),k=wall?a*e:.5+.5*a;B.C[i]*=k;B.C[i+1]*=k;B.C[i+2]*=k;}
   if(BLD.F.side&&!farm&&!oki)bldS2Side(B,T,w/2,dp/2,ht,kind,fl);bldFoot(T,w/2,dp/2);}catch(e){bldLog(e,'s2 house');}return r;};}
function bldS2Side(B,T,hw,hd,ht,kind,fl){const o=T([0,0,0]),Q=rng((Math.round(o[0]*9.1)*73856093^Math.round(o[2]*9.1)*19349663)>>>0);for(let i=0;i<3;i++)Q();const F=.45,fh=kind==='apart'?2.85:2.75,W=[1,1,1];
 for(const sx of[-1,1]){if(kind==='apart'&&sx>0)continue;const S=s2Side(T,sx,sx*hw),q=(x0,y0,x1,y1,z,uv,c)=>s2Quad(B,S([x0,y0,z]),S([x1,y0,z]),S([x1,y1,z]),S([x0,y1,z]),c||W,uv);
  for(let f=1;f<fl;f++)q(-hd,F+f*fh-.12,hd,F+f*fh+.08,.02,BS_UV.band,[.62,.6,.56]);   // 樓層之間的腰帶
  const px=(Q()<.5?-1:1)*(hd-.28);q(px-.06,F,px+.06,ht,.03,BS_UV.pipe);if(Q()<.5)q(-px-.06,F,-px+.06,ht,.03,BS_UV.pipe);
  for(let f=0;f<fl;f++){const y=F+f*fh;for(const s of[-1,1]){const x=s*hd*.6;if(hd<3||Math.abs(x)-.45<hd*.35+.55)continue;const t=Q();if(t<.55)s2Win(B,S,Q,x,y+1.05,.72,f?1.0:.7,0,{kind:t<.25?'B':'A'});else if(t<.8)q(x-.13,y+1.9,x+.13,y+2.16,.05,BS_UV.vent);}}
  if(Q()<.75)s2AC(B,S,(Q()<.5?-1:1)*hd*.42,.24,F-.02,true);if(fl>1&&Q()<.45){const x=(Q()<.5?-1:1)*hd*.45;s2AC(B,S,x,.24,F+fh+.12,true);q(x+.3,F+.7,x+.4,F+fh+.2,.03,BS_UV.pipe,[1.1,1.1,1.05]);}
  if(kind==='shop'){const ww=Math.min(2*hd-1.6,3.4);if(ww>2)q(hd-.5-ww,F+fh+.15,hd-.5,F+fh+.15+ww*.25,.07,BS_UV['sg'+((BLD_SI*3-3)%BS_SG.length)]);}
  BLD.n.side++;}
 if(kind==='shop'){const xs=hw-.2,S=T;for(const s of[1,-1]){const x=xs+s*.03,a=s>0?hd+.7:hd+.12,b=s>0?hd+.12:hd+.7;s2Quad(B,S([x,F+3.0,a]),S([x,F+3.0,b]),S([x,F+4.3,b]),S([x,F+4.3,a]),W,BS_UV.vs);}}}
/* ---------- C. [v25] 圖集：接縫位置不動（高畫質的凹凸圖對得上），重畫牆、窗、店面、招牌 ---------- */
function bldV25Tex(t){if(!t||t.bld)return;t.bld=1;const g=t.d.image.getContext('2d'),ge=t.e.image.getContext('2d'),ke=t.e.image.width/1024;
 const at=(k,f)=>{const[i,j]=V25_CELL[k];g.save();g.setTransform(1,0,0,1,i*128,j*128);g.beginPath();g.rect(0,0,128,128);g.clip();f(rng(3900+i*31+j*7));g.restore();};
 at('wSid',R=>{g.fillStyle='#e8e7e3';g.fillRect(0,0,128,128);for(let y=0;y<128;y+=9){g.fillStyle=bTone('#e8e7e3',.94+R()*.09);g.fillRect(0,y,128,7);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,y,128,1);g.fillStyle='rgba(40,38,34,.42)';g.fillRect(0,y+7,128,2);}g.fillStyle='rgba(40,38,34,.32)';g.fillRect(63,0,1.5,128);bSpk(g,0,0,128,128,500,.05,R);bDrip(g,0,0,128,120,5,.07,R);});
 at('wPla',R=>{g.fillStyle='#e7e4dc';g.fillRect(0,0,128,128);for(let i=0;i<60;i++){const x=R()*128,y=R()*128,r=5+R()*15,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,R()<.55?'rgba(90,80,64,.08)':'rgba(255,255,255,.10)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);}bSpk(g,0,0,128,128,1400,.10,R);bDrip(g,0,0,128,124,7,.09,R);});
 at('wTile',R=>{g.fillStyle='#b8b1a5';g.fillRect(0,0,128,128);for(let y=0;y<128;y+=8)for(let x=(y/8%2)*8;x<136;x+=16){g.fillStyle=bTone('#dbd4c8',.84+R()*.22);g.fillRect(x-8,y,15,7);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x-8,y,15,1);}});
 at('wCon',R=>{g.fillStyle='#dcdbd5';g.fillRect(0,0,128,128);for(const x of[0,64])for(const y of[0,64]){g.fillStyle=bRG(0,0,0,R()*.05);g.fillRect(x,y,64,64);g.strokeStyle='rgba(40,40,38,.24)';g.lineWidth=1;g.strokeRect(x+.5,y+.5,63,63);}g.fillStyle='rgba(40,40,38,.28)';for(const x of[16,48,80,112])for(const y of[16,48,80,112]){g.beginPath();g.arc(x,y,1.6,0,7);g.fill();}bSpk(g,0,0,128,128,900,.09,R);bDrip(g,0,0,128,124,9,.13,R);});
 // 窗：玻璃位置照舊；亮燈那格白天是拉上的窗簾
 const bar=(x,y,w,h)=>{g.fillStyle='#6f7173';g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x,y,1.2,h);};
 const fr=(x,y,w,h)=>{g.fillStyle='rgba(28,26,24,.4)';g.fillRect(x-5.5,y-5,w+11,h+11);g.fillStyle='#77797b';g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle='#a9abac';g.fillRect(x-4,y-4,w+8,1.4);g.fillStyle='#c6c4bd';g.fillRect(x-5,y+h+3,w+10,3);};
 for(const L of['','L']){const l=L?1:0;
  at('win0'+L,R=>{g.clearRect(0,0,0,0);fr(10,14,108,96);bGlass(g,10,14,54,96,l?4:2,R);bGlass(g,64,14,54,96,l?1:0,R);bar(61,14,6,96);});
  at('win1'+L,R=>{fr(10,10,108,108);[[10,10],[64,10],[10,64],[64,64]].forEach(([x,y],i)=>bGlass(g,x,y,54,54,l?(i%2?1:4):(i%2?0:1),R));bar(61,10,6,108);g.fillStyle='#6f7173';g.fillRect(10,61,108,6);});
  at('win2'+L,R=>{g.fillStyle='#77797b';g.fillRect(20,26,88,70);bGlass(g,24,30,80,62,5,R);for(let i=4;i<80;i+=8){g.fillStyle='#8d9194';g.fillRect(24+i,30,2,62);}g.fillStyle='#6f7173';g.fillRect(62,30,4,62);});
  at('win3'+L,R=>{fr(8,6,112,118);bGlass(g,8,6,56,118,l?4:2,R);bGlass(g,64,6,56,118,l?1:0,R);bar(61,6,6,118);});}
 for(const k of['shop0','shop1'])at(k,R=>{g.fillStyle='#4d5054';g.fillRect(0,0,128,128);g.fillStyle=bLin(g,0,6,0,122,[[0,'#7f909b'],[.3,'#66757f'],[1,'#3f4a52']]);g.fillRect(4,6,120,116);for(let r=0;r<3;r++){const y=44+r*22;g.fillStyle='rgba(214,204,182,.42)';g.fillRect(8,y+14,50,2.4);for(let x=9;x<54;){const ww=4+R()*6,hh=5+R()*8;g.fillStyle='hsla('+[28,40,96,205,12][R()*5|0]+','+(18+R()*16|0)+'%,'+(46+R()*22|0)+'%,.8)';g.fillRect(x,y+14-hh,ww,hh);x+=ww+1+R()*2;}}
  g.fillStyle='#9a9ea0';g.fillRect(62,6,4,116);g.fillRect(4,102,58,2);g.fillStyle='#5c6064';g.fillRect(4,104,58,18);g.fillStyle='#d8dadb';g.fillRect(70,60,2.4,22);g.fillStyle='#ece6d6';g.fillRect(k==='shop0'?14:32,12,20,18);g.fillRect(96,40,16,20);g.fillStyle='#8a5a48';g.fillRect(k==='shop0'?17:35,16,13,3);g.fillStyle='rgba(225,238,246,.17)';g.beginPath();g.moveTo(46,6);g.lineTo(70,6);g.lineTo(42,122);g.lineTo(18,122);g.closePath();g.fill();});
 for(const[k,a,b]of[['awnA','#7b4a40','#c9bda6'],['awnB','#4d6355','#cfc7b2'],['awnC','#3f4a5c','#4b576a']])at(k,R=>{g.clearRect(0,0,128,128);for(let x=0;x<128;x+=16){g.fillStyle=a;g.fillRect(x,0,8,100);g.fillStyle=b;g.fillRect(x+8,0,8,100);g.fillStyle=a;g.beginPath();g.moveTo(x,100);g.lineTo(x+16,100);g.lineTo(x+16,108);g.quadraticCurveTo(x+8,124,x,108);g.closePath();g.fill();}g.fillStyle=bLin(g,0,0,0,100,[[0,'rgba(20,18,16,.16)'],[1,'rgba(0,0,0,0)']]);g.fillRect(0,0,128,100);});
 // 招牌：0～8、直式 0、1、4、5 換成店名（駐車場、旅館、ガソリン、温泉、工事中…照舊）
 const sg=(x,y,w,h,q,v)=>{const f=v?bSignV:bSign;f(g,x,y,w,h,q[0],q[1],q[2],1,rng(x+y));ge.save();ge.setTransform(ke,0,0,ke,0,0);f(ge,x,y,w,h,q[0],q[1],q[2],0,rng(x+y));ge.restore();};
 for(let k=0;k<9;k++){sg((k%4)*256+2,512+(k>>2)*64+2,252,60,BLD_H[k],0);V25_H[k][1]=BLD_H[k][1];}
 [[0,3],[1,2],[4,0],[5,5]].forEach(([k,i])=>{sg(k*64+2,706,60,188,BLD_V[i],1);V25_V[k][1]=BLD_V[i][1];});
 t.d.needsUpdate=t.e.needsUpdate=true;}
{const _t=v25Tex;v25Tex=function(){const t=_t.apply(this,arguments);if(BLD.F.tex&&t&&!t.bld)try{const t0=performance.now();bldV25Tex(t);BLD.ms.tex+=performance.now()-t0;}catch(e){bldLog(e,'v25 tex');}return t;};}
{const _w=v25Wall;v25Wall=function(C,B,xa,za,xb,zb,y0,y1,cell,tint,fh,o){if(!BLD.on||!BLD.F.ao)return _w.apply(this,arguments);const n0=B.length;_w.apply(this,arguments);const w0=C.T([0,0,0])[1];
  for(let i=n0;i<B.length;i+=11){const y=B[i+1]-w0,e=y1-y0>1.6?1-.24*clamp((y-(y1-1.4))/1.4,0,1):1,a=y0<1?.86+.14*clamp((y-y0)/2.2,0,1):1;B[i+6]*=e*a;B[i+7]*=e*a;B[i+8]*=e*a;}};}
{const _b=v25Bldg;v25Bldg=function(C,R,o){const r=_b.apply(this,arguments);if(!BLD.on||C.s2dry||o.snow)return r;try{const hw=o.w/2,hd=o.dp/2;if(o.ground!=='none')bldFoot(C.T,hw,hd);if(BLD.F.side&&hd>2.6)bldV25Side(C,hw,hd,r.ht,o);}catch(e){bldLog(e,'v25 bldg');}return r;};}
function bldV25Side(C,hw,hd,ht,o){const B=C.TB,p=C.T([0,0,0]),Q=rng((Math.round(p[0]*9.1)*73856093^Math.round(p[2]*9.1)*19349663)>>>0);for(let i=0;i<3;i++)Q();const fh=o.fh||2.8,W=V25_UV.white,fl=o.fl;
 for(const sx of[-1,1]){const x=sx*(hw+.025),q=(z0,y0,z1,y1,uv,c,dx)=>{const xx=x+sx*(dx||0);v25Q(C,B,[xx,y0,sx>0?z1:z0],[xx,y0,sx>0?z0:z1],[xx,y1,sx>0?z0:z1],[xx,y1,sx>0?z1:z0],uv,c,c,[0,(y0+y1)/2,(z0+z1)/2]);};
  for(let f=1;f<fl;f++)q(-hd,.35+f*fh-.1,hd,.35+f*fh+.1,W,v25c('#a7a298'));const pz=(Q()<.5?-1:1)*(hd-.3);q(pz-.055,.3,pz+.055,ht,W,v25c('#85817a'),.01);q(pz+.055,.3,pz+.085,ht,W,v25c('#4e4b47'),.005);
  for(let f=0;f<fl;f++)for(const s of[-1,1]){const z=s*hd*.66;if(Math.abs(z)-.4<hd*.4+.55||Math.abs(z-pz)<.55)continue;const y=.35+f*fh,t=Q();if(t<.55)q(z-.38,y+1.1,z+.38,y+1.95,V25_UV[t<.25?'win2':t<.4?'win0':'win0L'],V25_W);else if(t<.8)q(z-.13,y+2.0,z+.13,y+2.24,W,v25c('#8f8d86'),.03);}
  BLD.n.side++;}}
/* ---------- 外牆顏色：原地換內容（亂數抽的次數不變） ---------- */
const BLD_PAL={jp:['#e6decd','#cdbfa6','#b5a288','#d9d6ce','#b9bcba','#8f979a','#c9b497','#9b8871','#ece6d8','#a99a86'],con:['#d6d3ca','#c7c4ba','#dcd5c5','#b9b7ae'],
 v25:['#e6dfd0','#d3c7b1','#d6d2c8','#bfae94','#b6b4ad','#a08d76','#7d7265','#8f999e','#b4bab9','#e3dbc9','#c8b18f'],hq:['#e6dfd0','#d3c7b1','#cbbda4','#b7a489','#bdb9af','#a29681','#85776a','#8f999e','#bfc3c2','#e2d9c5','#625c55','#4a4c50']};
function bldPal(on){if(!BLD.w0)BLD.w0={jp:S2_WALL.jp.slice(),con:S2_WALL.con.slice(),v25:V25_WALLC.slice(),hq:HQ_WALL_T.slice()};const w=BLD.w0,set=(a,b)=>{for(let i=0;i<a.length;i++)a[i]=b[i%b.length];};
 set(S2_WALL.jp,on?BLD_PAL.jp:w.jp);set(S2_WALL.con,on?BLD_PAL.con:w.con);set(V25_WALLC,on?BLD_PAL.v25.map(h=>v25c(h)):w.v25);set(HQ_WALL_T,on?BLD_PAL.hq:w.hq);}
/* ---------- 著色器（高畫質以上；原型：三個街景材質共用同一段） ---------- */
const BLD_VS='varying vec3 vBp;varying vec2 vBn;\n',BLD_VM='#include <begin_vertex>\n vBp=(modelMatrix*vec4(position,1.)).xyz;vBn=normal.xz;';
function bldFs(k,hq){// 牆：k 的牆格範圍；玻璃：窗格範圍裡偏藍的地方（mipmap 平均過，遠處自然變淡）
 const W=k==='s2'?'step(.875,vUv.y)':k==='v25'?'step(.875,vUv.y)*step(vUv.x,.625)':'step(vUv.y,.375)*step(.125,vUv.y)',Gm=k==='s2'?'step(.625,vUv.y)*step(vUv.y,.75)*max(step(vUv.x,.5),step(.875,vUv.x))+step(.5,vUv.y)*step(vUv.y,.625)*step(vUv.x,.25)':k==='v25'?'step(.625,vUv.y)*step(vUv.y,.875)*step(vUv.x,.875)':'step(vUv.y,.375)*(1.-step(.875,bx)*step(vUv.y,.125))';
 return `#include <emissivemap_fragment>
 {${k==='tn'?'float bx=fract(vUv.x);':''}
  vec3 bt=texelColor.rgb;float bg=smoothstep(.07,.16,(bt.b-bt.r)/(bt.b+bt.r+.02))*(${Gm});
  ${k==='tn'?'totalEmissiveRadiance+=uBn*step(1.,vUv.x)*max(bg*vec3(.95,.62,.30),step(.375,vUv.y)*bt*.55);':''}
  ${hq?`vec2 bn=normalize(vBn+vec2(1e-5,0.));float ba=dot(vBp.xz,vec2(-bn.y,bn.x)),bf=fwidth(ba),by=vBp.y,bw=(${W})*(1.-bg);
  float bs=sin(ba*2.3+2.*sin(ba*.57))+.7*sin(ba*6.1+1.7*sin(ba*1.3))*clamp(1.6-bf*4.,0.,1.)+.5*sin(ba*17.+by*.3)*clamp(1.4-bf*11.,0.,1.);
  bs=smoothstep(.5,2.1,bs)*(.6+.4*sin(by*1.1+ba*2.7));
  diffuseColor.rgb*=1.-uBs*bw*(.24*bs+.05*sin(ba*.8+1.3*sin(by*.6)));
  vec3 bv=normalize(vBp-cameraPosition);float bc=abs(dot(bv.xz,bn)),bF=(.30+.55*pow(1.-bc,3.))*bg*uBs;
  vec3 bk=mix(fogColor*fogColor*.22,fogColor*fogColor*1.02,smoothstep(-.015,.07,bv.y+.012*sin(ba*1.9)));
  diffuseColor.rgb*=1.-bF;totalEmissiveRadiance+=bk*bF;`:''}
 }`;}
function bldPatch(m,k,hq){if(!m||!BLD.F.fx&&k!=='tn')return m;if(k==='tn'&&!BLD.F.block)return m;const u=m.userData,h=hq&&BLD.F.fx?1:0;if(u.bld===k+h)return m;if(u.bld==null){u.bld0=m.onBeforeCompile;u.bldK=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey:null;}u.bld=k+h;const p=u.bld0,pk=u.bldK;
 m.onBeforeCompile=function(sh,r){if(p)p.call(this,sh,r);sh.uniforms.uBn=BLD.u.uBn;sh.uniforms.uBs=BLD.u.uBs;sh.vertexShader=BLD_VS+sh.vertexShader.replace('#include <begin_vertex>',BLD_VM);
  sh.fragmentShader='varying vec3 vBp;varying vec2 vBn;uniform float uBn;uniform float uBs;\n'+(m.isMeshPhongMaterial?'':'')+sh.fragmentShader.replace('#include <emissivemap_fragment>',bldFs(k,h));};
 m.customProgramCacheKey=()=>(pk?pk():'')+'bld'+k+h;m.needsUpdate=true;return m;}
{const _m=s2Mat0;s2Mat0=function(){const m=_m.apply(this,arguments);try{bldPatch(m,'s2',1);}catch(e){bldLog(e,'s2 mat');}return m;};}
{const _m=v25Mat;v25Mat=function(){const m=_m.apply(this,arguments);try{if(R2.on&&m===R2.mat)bldPatch(m,'v25',1);}catch(e){bldLog(e,'v25 mat');}return m;};}
{const _m=tnMat;tnMat=function(){const m=_m.apply(this,arguments);try{if(BLD.on)bldPatch(m,'tn',hqLevel()>=1);}catch(e){bldLog(e,'tn mat');}return m;};}
/* ---------- 牆腳的地面柔影：併進 [1.4-LOOKB] 的地面影子網格 ---------- */
{const _s=lbShBuild;lbShBuild=function(){const r=_s.apply(this,arguments);try{if(BLD.on&&BLD.F.foot&&BLD.w===world&&LB.sh&&LB.bk&&LB.bk.length)bldFootAdd();}catch(e){bldLog(e,'foot');}return r;};}
function bldFootAdd(){let n=0;const N=LB.bk.length-1;for(const[x,y,z,ux,uz,vx,vz,hw,hd]of BLD.foot){const l=lbLoc(x,z);if(!l||Math.abs(l.d)>30)continue;
  for(const[ax,az,nx,nz,hl,o]of[[ux,uz,vx,vz,hw,hd],[vx,vz,ux,uz,hd,hw],[-vx,-vz,-ux,-uz,hd,hw]]){const wd=1.25,cx=x+nx*(o+wd/2-.05),cz=z+nz*(o+wd/2-.05),q=lbLoc(cx,cz);if(!q||Math.abs(q.d)<4.2)continue;let gy=lbRecvY(cx,cz,y+1.2);if(gy===null)gy=lbGy(q.s,q.d);if(Math.abs(gy-y)>1.4)continue;
   const L=hl*2+1.4,m=new Float32Array([ax*L,0,az*L,0,0,1,0,0,nx*wd,0,nz*wd,0,cx,gy+.035,cz,1]);const b=LB.bk[Math.min(N,lbBi(q.s))];b.bl.push({s:q.s,m,k:3,a:.62,v0:.42,vl:.58});b.blf=null;b.list=null;n++;}}
 BLD.n.foot=n;if(n){LB.uSh.value=lbShStrength();lbShWindow(true);}}
/* ---------- 開關、進出關卡 ---------- */
BLD.want=lv=>{try{return !!(lv&&!lv.quiz&&!lv.pad&&(typeof v21sOn==='function'&&v21sOn(lv)||lv.town&&lv.g19));}catch(e){return false;}};
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const F=BLD.F,t0=performance.now();BLD.on=BLD.want(lv)&&(F.tex||F.block||F.side||F.ao||F.foot||F.fx||F.tone);BLD.foot.length=0;BLD_SI=0;BLD.n={side:0,block:0,foot:0,sign:0};
  try{bldPal(BLD.on&&F.tone);}catch(e){bldLog(e,'pal');}const r=_bw.apply(this,arguments);BLD.w=world;BLD.ms.build=performance.now()-t0;return r;};
 const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);const k=TOD.key;BLD.u.uBn.value=k==='night'?.95:k==='dusk'?.6:k==='dawn'?.3:0;return r;};}))));
window.__bld={BLD,stat:()=>({F:Object.assign({},BLD.F),on:BLD.on,n:BLD.n,ms:{tex:+BLD.ms.tex.toFixed(1),build:+BLD.ms.build.toFixed(0)},err:BLD.err})};
/* ===== [1.9-BLD] end ===== */
