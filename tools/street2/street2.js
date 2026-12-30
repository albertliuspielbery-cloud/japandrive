/* ===== [1.3-STREET2] 非雪地關卡的街景：樹和房子更真實（原型；hqLevel()>=1 才用，標準畫質完全不經過） =====
   適用關卡（沒有雪）：v21sOn(lv) 的關卡＝沖繩 okinawa、九州 kyushu、富士 fuji、高速公路 hwy、市區 city、停車 park、雨天夜間 rain。
   A. 樹（換外觀，位置不變）：
      ・新的樹形：樹冠＝多團不規則「葉片卡」（程式畫的半透明葉叢貼圖，alphaTest，不排序）＋暗色內核（不會透光），
        樹幹有分枝、樹皮貼圖；顏色上淺下深、外亮內暗（球形法線＋頂點色），季節色：夏綠、秋紅黃（楓、銀杏、落葉松）、
        沖繩椰子（羽狀葉）、福木、榕樹（氣根）、竹林、杉林、行道樹（修剪過的圓冠）、櫻。
      ・近景高面數、遠景低面數（少量葉片卡＋內核）；F24 路線樹（沖繩／九州／富士）每幀依畫質換幾何與材質（標準畫質＝原本的樹）；
        HQ 街景樹（R2，市區等）建關時換；一般駕駛關卡（高速公路、雨天）的 VIS4 樹、路線另外種的 v19 樹（沖繩椰子、九州山路楓）
        換成同位置、同大小的新樹（每 300 m × 樹種一個 InstancedMesh）；原本的保留，標準畫質時放回去。
      ・原本的低面數葉團（f24Blob／hqBlob：灌木、庭木、生垣頂）也換成葉片卡＋內核。
      ・樹和房子共用一張圖集（1024²），樹 1 個材質（有風擺）。
      ・N5 碰撞掃描時暫時換回原本的樹與房子 → 碰撞盒和原本完全一樣（看到的樹幹在同一個位置）。
   B. 房子（V21 聚落、F24 小聚落；位置、大小、亂數序列不變）：
      ・原本的函式先「乾跑」（寫到丟棄的緩衝，亂數照樣消耗 → 後面的配置完全一樣），再用新的房子套件畫在同一位置：
        木造兩層住宅（瓦屋頂有瓦溝、出簷有厚度、封簷板、屋脊、一樓雨遮、二樓陽台＋晾衣、鋁窗框、雨戸戸袋、窗上小庇、外牆：
        窯業系サイディング／モルタル／下見板）、小公寓（外廊下、樓梯、陽台欄杆）、街角商店（玻璃店面、條紋遮雨棚、自創店名招牌）、
        農舍＋倉庫（浪板、拉門）、沖繩紅瓦平房（白灰泥屋脊、石牆、花ブロック）、沖繩水泥平頂屋（水塔、欄杆）。
      ・外牆、屋瓦、窗、門、招牌全部是程式畫的貼圖（不下載素材）；窗戶夜間亮燈（發光圖，約一半亮）。
      ・院子：ブロック塀／生垣／板塀、門柱、盆栽、腳踏車、電錶箱、冷氣室外機。
   B2. 路線市區的方塊樓（visCityBuildings；富士等沒有 R2 改建的關卡）→ 同位置、同大小的公寓／商店。
   C. 其他：稻田（水面＋秧苗列／秋天金黃）、杉林與灌木（原本 V21 的錐形換成葉片卡）、聚落前的人行道與路緣石（只在房子正前方、路肩外）。
   效能：房子、院子、稻田、杉林都併進每 300 m 一塊的網格（1 個材質：頂點色×圖集＋夜間發光圖），只畫鏡頭前 320 m、後 60 m 內的區塊，
      其餘視錐剔除 → 同時約 2～3 個 draw call。被取代的原本網格不再產生（乾跑），所以三角形是「換」不是「加」。
      高畫質（hqLevel 1）：沒有盆栽、晾衣、窗上小庇、腳踏車；極高（hqLevel 2）才全部。
   碰撞：全部純視覺，不登記任何碰撞（房子在原本的位置、院子不超過原本的佔地＋前院，都在護欄／路緣外）。
   亂數：建造細節用自己的 rng（以位置為種子），不吃遊戲與 V21S／V25 的亂數。招牌店名全部自創，沒有真實品牌、商標或連鎖店配色。 */
const S2={swOld:[],swV19:[],swOn:null,on:false,lv:null,lvl:0,dry:0,tex:null,emi:null,mat:null,tmat:null,ch:null,CH:300,meshes:[],geo:{},stats:null,old:[],gims:[],lastS:-1e9,BACK:60,AHEAD:320,t:{value:0},cnt:null};
const S2_AT=1024,S2_C=128,S2_U=rng(77013);
// 建 THREE 物件（uuid 會用 Math.random）時換成自己的序列：遊戲的亂數不受影響（同一個種子的路上車流、測試結果不變）
function s2NR(f){const m=Math.random;Math.random=S2_U;try{return f();}finally{Math.random=m;}}
function s2Want(lv){try{return !!(lv&&hqLevel()>=1&&typeof v21sOn==='function'&&v21sOn(lv)&&!lv.quiz&&!lv.pad);}catch(e){return false;}}
/* ---------- 圖集：每格 128 px（[欄,列,寬,高]，以格為單位） ---------- */
const S2_CELL={wSid:[0,0],wWood:[1,0],wMor:[2,0],wCon:[3,0],wMet:[4,0],wBlk:[5,0],wStn:[6,0],wTil:[7,0],
 rKawa:[0,1],rRed:[1,1],rMet:[2,1],rSlt:[3,1],paver:[4,1],curb:[5,1],padS:[6,1],padA:[7,1],
 winA:[0,2],winAL:[1,2],winB:[2,2],winBL:[3,2],amado:[4,2],door:[5,2],shut:[6,2],winS:[7,2],
 shop:[0,3,2,1],awnG:[2,3],awnR:[3,3],sign0:[4,3,2,.5],sign1:[4,3.5,2,.5],sign2:[6,3,2,.5],sign3:[6,3.5,2,.5],
 leafA:[0,4],leafB:[1,4],needle:[2,4],bamboo:[3,4],bloom:[4,4],hedge:[5,4],bark:[6,4],palmT:[7,4],
 frond:[0,5,2,1],maple:[2,5],grass:[3,5],rail:[4,5],ac:[5,5],meter:[6,5],wood:[7,5],
 aDoor:[0,6],pot:[1,6],bike:[2,6],net:[3,6],hana:[4,6],koshi:[5,6],laundry:[6,6],vendW:[0,7],vendB:[1,7],white:[7,7]};
function s2UV(k,u0,v0,u1,v1){const c=S2_CELL[k]||S2_CELL.white,W=(c[2]||1)*S2_C,H=(c[3]||1)*S2_C,X=c[0]*S2_C+2,Y=c[1]*S2_C+2,w=W-4,h=H-4;
 u0=u0==null?0:u0;v0=v0==null?0:v0;u1=u1==null?1:u1;v1=v1==null?1:v1;return[(X+u0*w)/S2_AT,1-(Y+(1-v0)*h)/S2_AT,(X+u1*w)/S2_AT,1-(Y+(1-v1)*h)/S2_AT];}
function s2Tex(){if(S2.tex)return;return s2NR(s2Tex0);}
function* s2Tex0G(){const JP='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP","Noto Sans TC",sans-serif',R=rng(13031);
 const mk=()=>{const c=document.createElement('canvas');c.width=c.height=S2_AT;return c;};
 const cd=mk(),ce=mk(),g=cd.getContext('2d'),ge=ce.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,S2_AT,S2_AT);ge.fillStyle='#000';ge.fillRect(0,0,S2_AT,S2_AT);
 const at=(G,k,f)=>{const c=S2_CELL[k],x=c[0]*S2_C,y=c[1]*S2_C,w=(c[2]||1)*S2_C,h=(c[3]||1)*S2_C;G.save();G.beginPath();G.rect(x,y,w,h);G.clip();G.translate(x,y);f(w,h);G.restore();};
 const clr=(k)=>{const c=S2_CELL[k];g.clearRect(c[0]*S2_C,c[1]*S2_C,(c[2]||1)*S2_C,(c[3]||1)*S2_C);};
 const gry=v=>{v=Math.max(0,Math.min(255,v|0));return'rgb('+v+','+v+','+v+')';};
 const rgba=(r,gg,b,a)=>'rgba('+(r|0)+','+(gg|0)+','+(b|0)+','+a.toFixed(3)+')';
 const spk=(w,h,n,v0,dv,a)=>{for(let i=0;i<n;i++){const v=v0+(R()-.5)*dv;g.fillStyle=rgba(v,v,v,a*(.4+R()*.6));g.fillRect(R()*w,R()*h,1+R()*1.5,1+R()*1.5);}};
 const streak=(w,h,n,a)=>{for(let i=0;i<n;i++){const x=R()*w,l=h*(.15+R()*.55),gr=g.createLinearGradient(0,0,0,l);gr.addColorStop(0,'rgba(40,40,40,'+a+')');gr.addColorStop(1,'rgba(40,40,40,0)');g.fillStyle=gr;g.fillRect(x,0,1+R()*3,l);}};
 // --- 外牆（中性淺色，實際顏色用頂點色） ---
 yield;at(g,'wSid',(w,h)=>{g.fillStyle='#e6e6e4';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=10){g.fillStyle='#c4c4c2';g.fillRect(0,y,w,1);g.fillStyle='#f6f6f4';g.fillRect(0,y+1,w,1);
   if(R()<.5){const x=R()*w;g.fillStyle='#cfcfcd';g.fillRect(x,y,1,10);}}spk(w,h,900,225,40,.35);streak(w,h,10,.07);});
 yield;at(g,'wWood',(w,h)=>{for(let y=0;y<h;y+=12){const gr=g.createLinearGradient(0,y,0,y+12);gr.addColorStop(0,'#4a3424');gr.addColorStop(.25,'#6e5038');gr.addColorStop(1,'#82603f');g.fillStyle=gr;g.fillRect(0,y,w,12);
   for(let k=0;k<6;k++){g.fillStyle=rgba(50,32,20,.18+R()*.2);g.fillRect(R()*w,y+2+R()*9,20+R()*50,1);}g.fillStyle='rgba(20,12,6,.55)';g.fillRect(0,y,w,1.5);}
  for(let x=0;x<w;x+=42+R()*20){g.fillStyle='rgba(30,20,12,.5)';g.fillRect(x,0,2,h);}spk(w,h,300,120,60,.2);});
 yield;at(g,'wMor',(w,h)=>{g.fillStyle='#e8e6e2';g.fillRect(0,0,w,h);spk(w,h,2600,226,46,.45);g.strokeStyle='rgba(90,90,90,.25)';g.lineWidth=1;for(let k=0;k<2;k++){g.beginPath();let x=R()*w,y=R()*h;g.moveTo(x,y);for(let i=0;i<6;i++){x+=(R()-.5)*16;y+=6+R()*8;g.lineTo(x,y);}g.stroke();}streak(w,h,14,.09);});
 yield;at(g,'wCon',(w,h)=>{g.fillStyle='#e2e2de';g.fillRect(0,0,w,h);for(let i=0;i<16;i++){const x=R()*w,y=R()*h,r=8+R()*26,gg=g.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,'rgba(110,112,106,.18)');gg.addColorStop(1,'rgba(110,112,106,0)');g.fillStyle=gg;g.fillRect(x-r,y-r,r*2,r*2);}
  for(let y=0;y<h;y+=32){g.fillStyle='rgba(120,120,116,.18)';g.fillRect(0,y,w,1);}streak(w,h,22,.16);const gb=g.createLinearGradient(0,h*.8,0,h);gb.addColorStop(0,'rgba(80,84,70,0)');gb.addColorStop(1,'rgba(80,84,70,.28)');g.fillStyle=gb;g.fillRect(0,h*.8,w,h*.2);spk(w,h,1200,215,50,.3);});
 yield;at(g,'wMet',(w,h)=>{for(let x=0;x<w;x+=8){const gr=g.createLinearGradient(x,0,x+8,0);gr.addColorStop(0,'#9da2a6');gr.addColorStop(.35,'#e4e7ea');gr.addColorStop(.7,'#c2c6ca');gr.addColorStop(1,'#8c9196');g.fillStyle=gr;g.fillRect(x,0,8,h);}
  for(let i=0;i<9;i++){const x=R()*w,l=h*(.2+R()*.6),gr=g.createLinearGradient(0,0,0,l);gr.addColorStop(0,'rgba(140,70,30,.35)');gr.addColorStop(1,'rgba(140,70,30,0)');g.fillStyle=gr;g.fillRect(x,R()*h*.3,2+R()*3,l);}});
 yield;at(g,'wBlk',(w,h)=>{g.fillStyle='#9a9892';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=20)for(let x=((y/20)%2)*20-20;x<w;x+=40){const v=196+R()*26;g.fillStyle=gry(v);g.fillRect(x+1.5,y+1.5,37,17);for(let i=0;i<30;i++){g.fillStyle=rgba(120,120,116,.25);g.fillRect(x+2+R()*35,y+2+R()*15,1,1);}}streak(w,h,6,.1);});
 yield;at(g,'wStn',(w,h)=>{g.fillStyle='#6e6a60';g.fillRect(0,0,w,h);for(let y=-6;y<h;y+=18+R()*6)for(let x=-10;x<w;x+=22+R()*14){const pts=[];const cx=x+11,cy=y+9;for(let k=0;k<7;k++){const a=k/7*6.283,r=(9+R()*5)*(k%2?1:.85);pts.push([cx+Math.cos(a)*r*1.3,cy+Math.sin(a)*r*.75]);}
   const v=170+R()*45;g.fillStyle=rgba(v+8,v,v-18,1);g.beginPath();g.moveTo(...pts[0]);for(const p of pts)g.lineTo(...p);g.closePath();g.fill();g.fillStyle=rgba(255,255,240,.12);g.fillRect(cx-6,cy-6,8,3);}spk(w,h,900,150,60,.3);});
 yield;at(g,'wTil',(w,h)=>{g.fillStyle='#a8a29a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=6)for(let x=((y/6)%2)*6;x<w;x+=12){const v=205+R()*30;g.fillStyle=gry(v);g.fillRect(x+.5,y+.5,11,5);}streak(w,h,8,.08);});
 // --- 屋頂 ---
 yield;at(g,'rKawa',(w,h)=>{for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#4a4e54');gr.addColorStop(.3,'#8a9098');gr.addColorStop(.55,'#b0b6bc');gr.addColorStop(.8,'#7a8088');gr.addColorStop(1,'#3e4248');g.fillStyle=gr;g.fillRect(x,0,16,h);}
  for(let y=0;y<h;y+=16){g.fillStyle='rgba(20,22,26,.55)';g.fillRect(0,y,w,2.5);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,y+3,w,1);for(let x=0;x<w;x+=16){if(R()<.3){g.fillStyle=rgba(30,30,34,.12+R()*.1);g.fillRect(x,y,16,16);}}}});
 yield;at(g,'rRed',(w,h)=>{g.fillStyle='#b8573a';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+12,0);gr.addColorStop(0,'#8e3c26');gr.addColorStop(.5,'#d8775a');gr.addColorStop(1,'#9a4430');g.fillStyle=gr;g.fillRect(x+2,0,10,h);
   g.fillStyle='#ece6da';g.fillRect(x,0,2.5,h);g.fillRect(x+12,0,2,h);}for(let y=0;y<h;y+=14){g.fillStyle='rgba(70,26,14,.35)';g.fillRect(0,y,w,1.5);}
  for(let i=0;i<40;i++){g.fillStyle=rgba(60,50,40,.12);g.fillRect(R()*w,R()*h,4+R()*10,2+R()*4);}});
 yield;at(g,'rMet',(w,h)=>{g.fillStyle='#b8bcc0';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=14){g.fillStyle='#e6e9ec';g.fillRect(x,0,2,h);g.fillStyle='#7e8388';g.fillRect(x+2,0,1.5,h);}spk(w,h,500,180,40,.2);});
 yield;at(g,'rSlt',(w,h)=>{g.fillStyle='#5c5f63';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=11){const o=(y/11)%2*14;for(let x=-o;x<w;x+=28){const v=96+R()*30;g.fillStyle=gry(v);g.fillRect(x+1,y+1,26,9);}g.fillStyle='rgba(10,10,12,.5)';g.fillRect(0,y+9,w,2);}});
 // --- 地面 ---
 yield;at(g,'paver',(w,h)=>{g.fillStyle='#8c8680';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=10)for(let x=((y/10)%2)*10;x<w;x+=20){const t=R();g.fillStyle=t<.6?rgba(184+R()*20,176,166,1):t<.85?rgba(160,120,104,1):rgba(150,150,150,1);g.fillRect(x+.8,y+.8,18.4,8.4);}spk(w,h,500,110,40,.2);});
 yield;at(g,'curb',(w,h)=>{g.fillStyle='#b8b6b0';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){g.fillStyle='#8a8882';g.fillRect(x,0,1.5,h);}spk(w,h,900,170,60,.3);const gb=g.createLinearGradient(0,0,0,h);gb.addColorStop(0,'rgba(255,255,255,.15)');gb.addColorStop(1,'rgba(40,40,40,.2)');g.fillStyle=gb;g.fillRect(0,0,w,h);});
 yield;at(g,'padS',(w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#7e9298');gr.addColorStop(1,'#5f6e66');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<20;i++){g.fillStyle=rgba(190,205,215,.08);g.fillRect(0,R()*h,w,1+R()*2);}
  for(let y=4;y<h;y+=9)for(let x=3;x<w;x+=7){const v=R();g.fillStyle=rgba(80+v*40,130+v*40,50,.95);g.fillRect(x+(R()-.5)*1.5,y-3,1.5,4);g.fillRect(x-1.2,y-2,1,3);g.fillRect(x+1.5,y-2,1,3);}});
 yield;at(g,'padA',(w,h)=>{g.fillStyle='#a8873e';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=R();g.fillStyle=v<.5?rgba(215+R()*30,175+R()*30,80,.8):rgba(150,110,40,.6);g.fillRect(R()*w,R()*h,1,2+R()*4);}
  for(let y=0;y<h;y+=9){g.fillStyle='rgba(90,64,24,.25)';g.fillRect(0,y,w,1.5);}});
 // --- 窗、門（暗：天空反射＋窗簾；亮：暖色） ---
 const win=(w,h,lit,kind)=>{const fr=kind==='B'?'#9aa0a4':'#b9bec2';g.fillStyle=fr;g.fillRect(0,0,w,h);const m=7,mid=w/2;
  for(const[x0,x1]of[[m,mid-1],[mid+1,w-m]]){const gr=g.createLinearGradient(0,m,0,h-m);if(kind==='B'){gr.addColorStop(0,lit?'#f4e7c8':'#d8dcdc');gr.addColorStop(1,lit?'#e8d0a0':'#b8bec0');}
    else{gr.addColorStop(0,'#c4d4de');gr.addColorStop(.45,'#7d8e9a');gr.addColorStop(1,'#3a444c');}g.fillStyle=gr;g.fillRect(x0,m,x1-x0,h-2*m);
   if(kind!=='B'){if(lit){const gw=g.createLinearGradient(0,m,0,h-m);gw.addColorStop(0,'#f8dca8');gw.addColorStop(1,'#d8a868');g.fillStyle=gw;g.fillRect(x0,m,x1-x0,h-2*m);}
    if(x0<mid||R()<.5){const cw=(x1-x0)*(.35+R()*.5);g.fillStyle=lit?'rgba(255,240,215,.85)':'rgba(235,232,222,.9)';g.fillRect(x0,m,cw,h-2*m);g.fillStyle=lit?'rgba(200,160,110,.35)':'rgba(150,150,145,.35)';for(let x=x0+3;x<x0+cw;x+=5)g.fillRect(x,m,1.5,h-2*m);}
    if(!lit){g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(x0+4,m);g.lineTo(x0+16,m);g.lineTo(x0+4,m+30);g.closePath();g.fill();}}
   else{for(let x=x0+4;x<x1;x+=8){g.fillStyle='#8a9094';g.fillRect(x,m,2,h-2*m);}}}
  g.fillStyle='#6e7478';g.fillRect(mid-2,m,4,h-2*m);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(m,m,w-2*m,2);g.fillStyle='#d8dcde';g.fillRect(0,h-5,w,5);};
 yield;at(g,'winA',(w,h)=>win(w,h,false,'A'));at(g,'winAL',(w,h)=>win(w,h,true,'A'));at(g,'winB',(w,h)=>win(w,h,false,'B'));at(g,'winBL',(w,h)=>win(w,h,true,'B'));
 yield;at(ge,'winAL',(w,h)=>{const m=7;const gr=ge.createLinearGradient(0,m,0,h-m);gr.addColorStop(0,'#ffe2b0');gr.addColorStop(1,'#d8a060');ge.fillStyle=gr;ge.fillRect(m,m,w-2*m,h-2*m);ge.fillStyle='#3a2a18';ge.fillRect(w/2-2,m,4,h-2*m);});
 yield;at(ge,'winBL',(w,h)=>{const m=7;ge.fillStyle='#f2dcae';ge.fillRect(m,m,w-2*m,h-2*m);ge.fillStyle='#4a3c28';for(let x=m+4;x<w-m;x+=8)ge.fillRect(x,m,2,h-2*m);});
 yield;at(g,'winS',(w,h)=>{g.fillStyle='#b9bec2';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#c4d4de');gr.addColorStop(.5,'#6d7e8a');gr.addColorStop(1,'#323c44');g.fillStyle=gr;g.fillRect(6,6,w-12,h-12);
  g.fillStyle='#8e9498';g.fillRect(w/2-2,6,4,h-12);g.fillRect(6,h*.55,w-12,3);g.fillStyle='rgba(235,232,222,.85)';g.fillRect(6,6,w*.3,h-12);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(w*.6,6,6,h-12);});
 yield;at(g,'amado',(w,h)=>{g.fillStyle='#cfc8b8';g.fillRect(0,0,w,h);for(let y=4;y<h;y+=7){g.fillStyle='#a8a090';g.fillRect(3,y,w-6,2);g.fillStyle='#e4ddd0';g.fillRect(3,y+2,w-6,1);}g.fillStyle='#8a8478';g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);});
 yield;at(g,'door',(w,h)=>{g.fillStyle='#8e9296';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(8,0,w*.72,0);gr.addColorStop(0,'#4a3626');gr.addColorStop(1,'#6a4e36');g.fillStyle=gr;g.fillRect(8,6,w*.66,h-6);
  for(let i=0;i<16;i++){g.fillStyle=rgba(30,20,12,.25);g.fillRect(8+R()*w*.66,6,1,h-6);}g.fillStyle='#c8ccd0';g.fillRect(w*.6,h*.45,4,h*.18);g.fillStyle='#b6c4cc';g.fillRect(w*.78,10,w*.14,h-20);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(w*.8,12,3,h-24);});
 yield;at(g,'shut',(w,h)=>{g.fillStyle='#b4b8bc';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=6){g.fillStyle='#8e9398';g.fillRect(0,y,w,1.5);g.fillStyle='#d4d8dc';g.fillRect(0,y+1.5,w,1);}streak(w,h,6,.12);});
 // 店面：玻璃後面的貨架（亮）
 yield;at(g,'shop',(w,h)=>{g.fillStyle='#8e9498';g.fillRect(0,0,w,h);g.fillStyle='#d6dde0';g.fillRect(6,6,w-12,h-12);for(let r=0;r<4;r++){const y=14+r*26;g.fillStyle='#a8aeb2';g.fillRect(10,y+18,w-20,3);
   for(let x=12;x<w-14;x+=6+R()*4){g.fillStyle='hsl('+((R()*360)|0)+','+(35+R()*30|0)+'%,'+(45+R()*25|0)+'%)';g.fillRect(x,y+4+R()*4,4+R()*3,14);}}
  for(let x=6;x<w;x+=64){g.fillStyle='#7a8086';g.fillRect(x-2,6,4,h-12);}g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(20,6);g.lineTo(60,6);g.lineTo(20,h-6);g.closePath();g.fill();});
 yield;at(ge,'shop',(w,h)=>{ge.fillStyle='#e8f0f0';ge.fillRect(6,6,w-12,h-12);for(let x=6;x<w;x+=64){ge.fillStyle='#202020';ge.fillRect(x-2,6,4,h-12);}});
 const awn=(c1,c2)=>(w,h)=>{for(let x=0;x<w;x+=16){g.fillStyle=(x/16)%2?c1:c2;g.fillRect(x,0,16,h);}const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=16){g.fillStyle=(x/16)%2?c1:c2;g.beginPath();g.arc(x+8,h-6,8,0,Math.PI);g.fill();}g.clearRect(0,h-2,w,2);};
 yield;at(g,'awnG',awn('#2f6a4e','#f0ece0'));at(g,'awnR',awn('#a8342c','#f2eee4'));
 // 自創店名招牌（虛構，非任何連鎖店）
 [['sign0','山田商店','#2f5a40','#f4f0e4'],['sign1','ひまわり食堂','#e8c040','#3a2a1a'],['sign2','みどり薬局','#f2f2ee','#2a6a3a'],['sign3','てぃーだ食堂','#1f5f8a','#f6f2e6']].forEach(([k,t,bg,fg])=>{
  at(g,k,(w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3);g.fillStyle=fg;g.font='800 38px '+JP;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+2,w-16);});
  at(ge,k,(w,h)=>{ge.fillStyle='#3a3a36';ge.fillRect(0,0,w,h);ge.fillStyle='#fff8e8';ge.font='800 38px '+JP;ge.textAlign='center';ge.textBaseline='middle';ge.fillText(t,w/2,h/2+2,w-16);});});
 // --- 植物（灰階，實際顏色用頂點色；透明背景） ---
 const leafCl=(k,n,L0,W0,seed,round)=>{clr(k);at(g,k,(w,h)=>{const r=rng(seed),cx=w/2,cy=h/2;g.strokeStyle='rgba(70,60,50,.9)';g.lineWidth=1.6;g.lineCap='round';
   for(let i=0;i<7;i++){const a=r()*6.283;g.beginPath();g.moveTo(cx,cy);g.quadraticCurveTo(cx+Math.cos(a)*20,cy+Math.sin(a)*20+6,cx+Math.cos(a)*44,cy+Math.sin(a)*40);g.stroke();}
   for(let i=0;i<n;i++){const a=r()*6.283,d=Math.pow(r(),.6)*50,x=cx+Math.cos(a)*d*(.9+r()*.25),y=cy+Math.sin(a)*d*.9,ang=a+(r()-.5)*1.4,l=L0*(.75+r()*.5),ww=W0*(.75+r()*.5);
    const lum=120+d*1.6+r()*60-(y-cy)*.4;g.fillStyle=gry(Math.min(250,lum));g.save();g.translate(x,y);g.rotate(ang);g.beginPath();if(round)g.ellipse(0,0,l*.62,ww*.75,0,0,6.283);else{g.moveTo(-l/2,0);g.quadraticCurveTo(0,-ww,l/2,0);g.quadraticCurveTo(0,ww,-l/2,0);}g.fill();
    g.strokeStyle=gry(lum*.75);g.lineWidth=.6;g.beginPath();g.moveTo(-l/2,0);g.lineTo(l/2,0);g.stroke();g.restore();}});};
 leafCl('leafA',120,15,6,71,false);leafCl('leafB',150,10,6,73,true);
 yield;clr('maple');at(g,'maple',(w,h)=>{const r=rng(75),cx=w/2,cy=h/2;for(let i=0;i<70;i++){const a=r()*6.283,d=Math.pow(r(),.6)*50,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.9,s=5+r()*4,lum=130+d*1.5+r()*50;g.fillStyle=gry(Math.min(250,lum));g.beginPath();
   for(let k=0;k<10;k++){const aa=k/10*6.283+r()*.2,rr=k%2?s*.45:s;g.lineTo(x+Math.cos(aa)*rr,y+Math.sin(aa)*rr);}g.closePath();g.fill();}});
 yield;clr('needle');at(g,'needle',(w,h)=>{const r=rng(77);g.lineCap='round';const br=(x,y,a,l,d)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;g.strokeStyle=gry(90+d*30);g.lineWidth=2.2-d*.5;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();
   const n=Math.floor(l/2.2);for(let i=0;i<n;i++){const t=i/n,px=x+(x2-x)*t,py=y+(y2-y)*t;for(const sd of[-1,1]){const aa=a+sd*(1.0+r()*.3),ll=(5+r()*3)*(1-t*.5);g.strokeStyle=gry(130+r()*90+t*20);g.lineWidth=1.1;g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(aa)*ll,py+Math.sin(aa)*ll+1.5);g.stroke();}}
   if(d<2)for(let k=0;k<4;k++){const t=.2+k*.2;br(x+(x2-x)*t,y+(y2-y)*t,a+(k%2?.7:-.7)+(r()-.5)*.3,l*(.42-k*.05),d+1);}};br(6,h*.42,.18,w*.88,0);});
 yield;clr('bamboo');at(g,'bamboo',(w,h)=>{const r=rng(79);for(let i=0;i<10;i++){const x0=20+r()*88,y0=10+r()*60;g.strokeStyle='rgba(90,90,80,.9)';g.lineWidth=1.2;g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+(r()-.5)*30,y0+30);g.stroke();
   for(let k=0;k<5;k++){const a=Math.PI/2+(r()-.5)*1.8,l=24+r()*14,x=x0+(r()-.5)*14,y=y0+r()*22,lum=140+r()*100;g.fillStyle=gry(lum);g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.4,-3.5,l,0);g.quadraticCurveTo(l*.4,3.5,0,0);g.fill();g.restore();}}});
 yield;clr('bloom');at(g,'bloom',(w,h)=>{const r=rng(81),cx=w/2,cy=h/2;g.strokeStyle='#4a3a32';g.lineWidth=1.5;for(let i=0;i<6;i++){const a=r()*6.283;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*46,cy+Math.sin(a)*40);g.stroke();}
   for(let i=0;i<260;i++){const a=r()*6.283,d=Math.pow(r(),.55)*52,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.88;const t=r();g.fillStyle=t<.12?'#6a9a48':t<.5?'#f6d6de':t<.85?'#eebcca':'#fff0f4';g.beginPath();g.arc(x,y,2+r()*2.2,0,6.283);g.fill();}});
 yield;at(g,'hedge',(w,h)=>{g.fillStyle='#4c4c4c';g.fillRect(0,0,w,h);const r=rng(83);for(let i=0;i<1400;i++){const x=r()*w,y=r()*h,lum=110+r()*120-(y/h)*50;g.fillStyle=gry(lum);g.beginPath();g.ellipse(x,y,3+r()*2.5,1.8+r()*1.5,r()*3,0,6.283);g.fill();}});
 yield;at(g,'bark',(w,h)=>{g.fillStyle='#8a8278';g.fillRect(0,0,w,h);const r=rng(85);for(let i=0;i<60;i++){const x=r()*w;g.fillStyle=rgba(50,44,38,.5+r()*.3);g.fillRect(x,0,1+r()*2.5,h);}for(let i=0;i<500;i++){g.fillStyle=rgba(180,172,160,.25);g.fillRect(r()*w,r()*h,2,4+r()*8);}});
 yield;at(g,'palmT',(w,h)=>{g.fillStyle='#8a7a66';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=9){g.fillStyle='#5e5040';g.fillRect(0,y,w,2.5);g.fillStyle='#a8987e';g.fillRect(0,y+3,w,2);}for(let i=0;i<300;i++){g.fillStyle=rgba(60,50,40,.3);g.fillRect(R()*w,R()*h,1,3);}});
 yield;clr('frond');at(g,'frond',(w,h)=>{const r=rng(87),cy=h/2;g.strokeStyle='#8a8a70';g.lineWidth=3;g.beginPath();g.moveTo(0,cy);g.lineTo(w,cy);g.stroke();g.lineCap='round';
   for(let x=6;x<w-4;x+=3.2){const t=x/w,L=(1-t*.75)*56*(.85+r()*.3);for(const sd of[-1,1]){const lum=150+r()*90;g.strokeStyle=gry(lum);g.lineWidth=2.4-t*1.2;g.beginPath();g.moveTo(x,cy);g.quadraticCurveTo(x+L*.35,cy+sd*L*.45,x+L*.55,cy+sd*L*.95);g.stroke();}}});
 yield;clr('grass');at(g,'grass',(w,h)=>{const r=rng(89);g.lineCap='round';for(let i=0;i<70;i++){const x0=30+r()*68,hh=40+r()*80,lean=(r()-.5)*60;g.strokeStyle=gry(120+r()*110);g.lineWidth=1.2+r()*1.4;g.beginPath();g.moveTo(x0,h);g.quadraticCurveTo(x0+lean*.3,h-hh*.6,x0+lean,h-hh);g.stroke();}});
 yield;clr('rail');at(g,'rail',(w,h)=>{g.fillStyle='#c8ccd0';g.fillRect(0,0,w,10);g.fillRect(0,h-8,w,8);for(let x=4;x<w;x+=9)g.fillRect(x,10,3,h-18);g.fillStyle='#9aa0a4';g.fillRect(0,8,w,2);});
 yield;at(g,'ac',(w,h)=>{g.fillStyle='#e6e8e8';g.fillRect(0,0,w,h);g.fillStyle='#9ca0a2';g.beginPath();g.arc(w*.36,h*.52,h*.36,0,6.283);g.fill();g.strokeStyle='#e6e8e8';g.lineWidth=2.5;for(let r0=6;r0<h*.36;r0+=7){g.beginPath();g.arc(w*.36,h*.52,r0,0,6.283);g.stroke();}
  g.fillStyle='#c4c8ca';for(let y=14;y<h-10;y+=6)g.fillRect(w*.75,y,w*.18,3);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,h-6,w,6);});
 yield;at(g,'meter',(w,h)=>{g.fillStyle='#c8cac6';g.fillRect(0,0,w,h);g.fillStyle='#e8eae6';g.fillRect(10,10,w-20,h-20);g.fillStyle='#2a2c30';g.fillRect(w*.3,h*.25,w*.4,h*.22);g.fillStyle='#9ab8a8';g.fillRect(w*.33,h*.28,w*.34,h*.14);g.fillStyle='#8a8c88';g.fillRect(w*.2,h*.6,w*.6,6);});
 yield;at(g,'wood',(w,h)=>{for(let x=0;x<w;x+=16){const v=100+R()*30;g.fillStyle=rgba(v,v*.75,v*.52,1);g.fillRect(x,0,15,h);g.fillStyle='rgba(30,20,10,.6)';g.fillRect(x+15,0,1,h);for(let i=0;i<5;i++){g.fillStyle=rgba(60,40,24,.3);g.fillRect(x+R()*14,0,1,h);}}});
 yield;at(g,'aDoor',(w,h)=>{g.fillStyle='#9a9ea2';g.fillRect(0,0,w,h);g.fillStyle='#d8d2c4';g.fillRect(14,8,w-28,h-8);g.fillStyle='#bdb6a6';g.fillRect(18,14,w-36,h*.4);g.fillRect(18,h*.55,w-36,h*.4);g.fillStyle='#5a5e62';g.fillRect(w-30,h*.5,6,14);g.fillStyle='#2a2c30';g.fillRect(w/2-12,h*.72,24,4);});
 yield;clr('pot');at(g,'pot',(w,h)=>{const r=rng(91);g.fillStyle='#a8603a';g.beginPath();g.moveTo(w*.3,h*.62);g.lineTo(w*.7,h*.62);g.lineTo(w*.64,h);g.lineTo(w*.36,h);g.closePath();g.fill();g.fillStyle='#8a4a2a';g.fillRect(w*.28,h*.6,w*.44,6);
   for(let i=0;i<90;i++){const a=-Math.PI*(.1+r()*.8),d=r()*48,x=w/2+Math.cos(a)*d*.8,y=h*.62+Math.sin(a)*d;g.fillStyle=r()<.12?['#e84a5a','#f0d040','#f4f4f0','#c05ad0'][r()*4|0]:'hsl('+(90+r()*40|0)+',45%,'+(25+r()*25|0)+'%)';g.beginPath();g.ellipse(x,y,5,2.6,r()*3,0,6.283);g.fill();}});
 yield;clr('bike');at(g,'bike',(w,h)=>{g.strokeStyle='#2a2c30';g.lineWidth=3;for(const x of[30,98]){g.beginPath();g.arc(x,92,22,0,6.283);g.stroke();g.lineWidth=1;for(let k=0;k<8;k++){const a=k/8*6.283;g.beginPath();g.moveTo(x,92);g.lineTo(x+Math.cos(a)*21,92+Math.sin(a)*21);g.stroke();}g.lineWidth=3;}
   g.strokeStyle='#b8bcc0';g.lineWidth=4;g.beginPath();g.moveTo(30,92);g.lineTo(58,92);g.lineTo(50,58);g.lineTo(30,92);g.moveTo(58,92);g.lineTo(88,60);g.lineTo(98,92);g.moveTo(50,58);g.lineTo(86,60);g.stroke();
   g.fillStyle='#2a2c30';g.fillRect(42,50,18,6);g.strokeStyle='#2a2c30';g.lineWidth=3;g.beginPath();g.moveTo(88,60);g.lineTo(84,44);g.lineTo(98,42);g.stroke();g.strokeStyle='#9aa0a4';g.lineWidth=2;g.strokeRect(92,44,16,12);});
 yield;clr('net');at(g,'net',(w,h)=>{g.strokeStyle='#9aa4a0';g.lineWidth=1.4;for(let k=-h;k<w+h;k+=9){g.beginPath();g.moveTo(k,0);g.lineTo(k+h,h);g.stroke();g.beginPath();g.moveTo(k+h,0);g.lineTo(k,h);g.stroke();}g.fillStyle='#7e8884';g.fillRect(0,0,w,4);g.fillRect(0,h-4,w,4);});
 yield;clr('hana');at(g,'hana',(w,h)=>{g.fillStyle='#e6e2d8';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){g.clearRect(x+4,y+4,11,11);g.clearRect(x+17,y+4,11,11);g.clearRect(x+4,y+17,11,11);g.clearRect(x+17,y+17,11,11);g.fillStyle='#d2cec2';g.beginPath();g.arc(x+16,y+16,5,0,6.283);g.fill();g.fillStyle='#e6e2d8';}
   g.fillStyle='rgba(0,0,0,.08)';for(let y=0;y<h;y+=32)g.fillRect(0,y,w,1.5);});
 yield;at(g,'koshi',(w,h)=>{g.fillStyle='#2a2420';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=6){g.fillStyle='#7a5a3e';g.fillRect(x,0,4,h);}g.fillStyle='#6a4e36';g.fillRect(0,0,w,5);g.fillRect(0,h-5,w,5);});
 yield;clr('laundry');at(g,'laundry',(w,h)=>{const cols=['#f4f4f0','#7aa0c8','#e8a0a0','#3a3d42','#e8d27a','#9ac89a','#f4f4f0','#c8b0d8'];let x=4;while(x<w-10){const ww=10+R()*14,hh=40+R()*60;g.fillStyle=cols[R()*cols.length|0];g.fillRect(x,4,ww,hh);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x,4,ww,3);x+=ww+2+R()*4;}g.fillStyle='#b8bcc0';g.fillRect(0,0,w,4);});
 // 自動販賣機正面（無品牌）：上方燈箱、三排飲料展示格（每格下面有按鈕）、右下投幣口與退幣鈕、下方取物口
 const vend=(body,acc)=>(w,h)=>{g.fillStyle=body;g.fillRect(0,0,w,h);g.fillStyle=acc;g.fillRect(0,0,w,10);g.fillStyle='#f4f6f8';g.fillRect(8,13,w-16,12);
  g.fillStyle='#dfe8ee';g.fillRect(8,28,w-16,54);const r=rng(body.length*31+acc.length);
  for(let row=0;row<3;row++)for(let i=0;i<7;i++){const x=11+i*15.6,y=31+row*17;g.fillStyle='hsl('+((r()*360)|0)+','+(40+r()*40|0)+'%,'+(40+r()*30|0)+'%)';g.fillRect(x,y,8,11);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+1,y+1,2,9);
   g.fillStyle=row<2?'#2f6fd0':'#d23a2a';g.fillRect(x,y+12.5,8,2.5);}
  g.fillStyle='#2a2c30';g.fillRect(w*.66,86,w*.26,20);g.fillStyle='#9aa0a6';g.fillRect(w*.72,90,4,10);g.fillStyle='#c8322f';g.beginPath();g.arc(w*.86,95,3,0,6.283);g.fill();
  g.fillStyle='#3a3e44';g.fillRect(w*.1,88,w*.42,12);g.fillStyle='#1b1d20';g.fillRect(10,110,w-20,13);g.fillStyle='#4a4e54';g.fillRect(12,112,w-24,4);};
 yield;at(g,'vendW',vend('#eeeeea','#2d5fa8'));at(g,'vendB',vend('#2d5fa8','#e8e8e4'));
 for(const k of['vendW','vendB'])at(ge,k,(w,h)=>{ge.fillStyle='#f4f8ff';ge.fillRect(8,13,w-16,12);ge.fillStyle='#d8e4f0';ge.fillRect(8,28,w-16,54);ge.fillStyle='#606a74';ge.fillRect(w*.66,86,w*.26,20);});
 yield;at(g,'white',(w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);});
 const td=new THREE.CanvasTexture(cd),te=new THREE.CanvasTexture(ce);for(const t of[td,te]){t.encoding=THREE.sRGBEncoding;t.anisotropy=4;}S2.tex=td;S2.emi=te;}
// [2.0-SPEED] 可以分段畫（選單閒的時候先畫）；直接呼叫＝把剩下的一次畫完
function s2Tex0(){sp20Run("s2",s2Tex0G);}
/* ---------- 材質：雙面，但背面也用正面的光照（葉片卡、欄杆從兩邊看都一樣亮） ---------- */
function s2FrontLit(sh){sh.fragmentShader=sh.fragmentShader.replace(/\( gl_FrontFacing \) \? vIndirectFront : vIndirectBack/g,'vIndirectFront').replace(/\( gl_FrontFacing \) \? vLightFront : vLightBack/g,'vLightFront');}
function s2Mat(){if(S2.mat)return S2.mat;return s2NR(s2Mat0);}
function s2Mat0(){s2Tex();const m=new THREE.MeshLambertMaterial({vertexColors:true,map:S2.tex,emissive:0xffffff,emissiveMap:S2.emi,emissiveIntensity:0,alphaTest:.5,side:THREE.DoubleSide});
 m.onBeforeCompile=s2FrontLit;m.customProgramCacheKey=()=>'s2house';m.userData.shared=true;return S2.mat=m;}
// 樹不投影（castShadow=false；目前只有車會投影）；萬一之後要投影，深度材質也用同一張圖集的 alphaTest（葉影不會是方塊）
function s2TreeDepth(){if(S2.tdep)return S2.tdep;s2Tex();return S2.tdep=s2NR(()=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:S2.tex,alphaTest:.3,side:THREE.DoubleSide});m.userData.shared=true;return m;});}
function s2TreeMat(){if(S2.tmat)return S2.tmat;return s2NR(s2TreeMat0);}
function s2TreeMat0(){s2Tex();const m=new THREE.MeshLambertMaterial({vertexColors:true,map:S2.tex,alphaTest:.3,side:THREE.DoubleSide});
 m.onBeforeCompile=sh=>{s2FrontLit(sh);sh.uniforms.s2t=S2.t;sh.vertexShader='uniform float s2t;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
	#ifdef USE_INSTANCING
	{vec2 ip=instanceMatrix[3].xz;float k=max(0.,transformed.y-1.5)*.014;float w=sin(s2t*1.3+ip.x*.11)+.35*sin(s2t*3.1+ip.y*.2+transformed.y*.7);transformed.x+=w*k;transformed.z+=cos(s2t*1.1+ip.y*.13)*k*.7;}
	#endif`);};
 m.customProgramCacheKey=()=>'s2tree';m.userData.shared=true;return S2.tmat=m;}
/* ---------- 幾何緩衝（位置、法線、頂點色、UV） ---------- */
function s2B(){return{P:[],N:[],C:[],U:[]};}
const s2c=(h,k)=>{const c=new THREE.Color(h).convertSRGBToLinear(),m=k==null?1:k;return[c.r*m,c.g*m,c.b*m];};
const s2k=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const s2mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function s2V(B,p,n,c,u){B.P.push(p[0],p[1],p[2]);B.N.push(n[0],n[1],n[2]);B.C.push(c[0],c[1],c[2]);B.U.push(u[0],u[1]);}
function s2Nrm(a,b,c){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;return[nx/l,ny/l,nz/l];}
// 三角形（a,b,c 已是世界座標）；n 省略＝面法線；col 可為單色或 [ca,cb,cc]
function s2Tri(B,a,b,c,col,ua,ub,uc,n){n=n||s2Nrm(a,b,c);const pc=Array.isArray(col[0])?col:[col,col,col];s2V(B,a,n,pc[0],ua);s2V(B,b,n,pc[1],ub);s2V(B,c,n,pc[2],uc);}
// 四邊形 a→b→c→d（逆時針朝外），uv＝[u0,v0,u1,v1]：a(u0,v0) b(u1,v0) c(u1,v1) d(u0,v1)
function s2Quad(B,a,b,c,d,col,uv,n,cols){const u=uv||s2UV('white'),A=[u[0],u[1]],Bu=[u[2],u[1]],Cu=[u[2],u[3]],Du=[u[0],u[3]];n=n||s2Nrm(a,b,c);
 const q=cols||[col,col,col,col];s2V(B,a,n,q[0],A);s2V(B,b,n,q[1],Bu);s2V(B,c,n,q[2],Cu);s2V(B,a,n,q[0],A);s2V(B,c,n,q[2],Cu);s2V(B,d,n,q[3],Du);}
// 局部平面：原點 o、兩軸 ex（右）ey（上），寬 w、高 h，依 tw×th 平鋪貼圖格；sh(y) 依局部高度的明暗
function s2Face(B,T,o,ex,ey,w,h,col,cell,tw,th,sh,uvr){const nx=tw?Math.max(1,Math.round(w/tw)):1,ny=th?Math.max(1,Math.round(h/th)):1,uv=uvr||s2UV(cell);
 const P=(i,j)=>{const a=w*i/nx,b=h*j/ny;return[o[0]+ex[0]*a+ey[0]*b,o[1]+ex[1]*a+ey[1]*b,o[2]+ex[2]*a+ey[2]*b];};
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const p0=P(i,j),p1=P(i+1,j),p2=P(i+1,j+1),p3=P(i,j+1);const cs=sh?[p0,p1,p2,p3].map(p=>s2k(col,sh(p[1]))):null;
  s2Quad(B,T(p0),T(p1),T(p2),T(p3),col,uv,null,cs);}}
// 方塊（沒有底面）：o.top＝頂面貼圖格（false＝不畫）、o.front＝正面（z+）另一格、o.sh＝明暗、o.tw 平鋪
function s2Box(B,T,x0,y0,z0,x1,y1,z1,col,cell,o){o=o||{};const tw=o.tw||0,th=o.th||tw,sh=o.sh,w=x1-x0,h=y1-y0,d=z1-z0,fc=o.front||cell,fcol=o.fcol||col;
 s2Face(B,T,[x0,y0,z1],[1,0,0],[0,1,0],w,h,fcol,fc,tw,th,sh);if(!o.noBack)s2Face(B,T,[x1,y0,z0],[-1,0,0],[0,1,0],w,h,col,cell,tw,th,sh);
 s2Face(B,T,[x0,y0,z0],[0,0,1],[0,1,0],d,h,col,cell,tw,th,sh);s2Face(B,T,[x1,y0,z1],[0,0,-1],[0,1,0],d,h,col,cell,tw,th,sh);
 if(o.top!==false)s2Face(B,T,[x0,y1,z1],[1,0,0],[0,0,-1],w,d,o.tcol||col,o.top||cell,tw,th);}
const S2_ID=a=>a;
/* ---------- 樹的零件（局部座標，原點＝樹根） ---------- */
function s2Trunk(B,pts,r0,r1,n,col,cell){const L=pts.length,uv=s2UV(cell||'bark');let len=0;for(let i=1;i<L;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]);let acc=0;
 for(let i=0;i<L-1;i++){const a=pts[i],b=pts[i+1],sl=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),ra=r0+(r1-r0)*(acc/len),rb=r0+(r1-r0)*((acc+sl)/len),va=uv[1]+(uv[3]-uv[1])*(acc/len),vb=uv[1]+(uv[3]-uv[1])*((acc+sl)/len);
  const ka=.62+.38*acc/len,kb=.62+.38*(acc+sl)/len;acc+=sl;
  for(let j=0;j<n;j++){const t0=j/n*6.2832,t1=(j+1)/n*6.2832,c0=Math.cos(t0),s0=Math.sin(t0),c1=Math.cos(t1),s1=Math.sin(t1),u0=uv[0]+(uv[2]-uv[0])*j/n,u1=uv[0]+(uv[2]-uv[0])*(j+1)/n;
   const A=[a[0]+c0*ra,a[1],a[2]+s0*ra],Bv=[a[0]+c1*ra,a[1],a[2]+s1*ra],Cv=[b[0]+c1*rb,b[1],b[2]+s1*rb],D=[b[0]+c0*rb,b[1],b[2]+s0*rb];
   s2V(B,A,[c0,0,s0],s2k(col,ka),[u0,va]);s2V(B,Bv,[c1,0,s1],s2k(col,ka),[u1,va]);s2V(B,Cv,[c1,0,s1],s2k(col,kb),[u1,vb]);s2V(B,A,[c0,0,s0],s2k(col,ka),[u0,va]);s2V(B,Cv,[c1,0,s1],s2k(col,kb),[u1,vb]);s2V(B,D,[c0,0,s0],s2k(col,kb),[u0,vb]);}}}
const S2_ICO=(()=>{const g=new THREE.IcosahedronGeometry(1,0).toNonIndexed(),p=g.attributes.position,o=[];for(let i=0;i<p.count;i++)o.push([p.getX(i),p.getY(i),p.getZ(i)]);g.dispose();return o;})();
// 樹冠內核：暗色低面數實心（葉片卡之間不會透光）
function s2Core(B,cx,cy,cz,rx,ry,rz,col,R){const W=s2UV('white'),w=[(W[0]+W[2])/2,(W[1]+W[3])/2],j=R?.12:0;
 for(let i=0;i<S2_ICO.length;i+=3){const v=[0,1,2].map(k=>S2_ICO[i+k]);const P=v.map(q=>{const n=1+(R?(R()-.5)*j*2:0);return[cx+q[0]*rx*n,cy+q[1]*ry*n,cz+q[2]*rz*n];});
  for(let k=0;k<3;k++){const q=v[k];s2V(B,P[k],q,s2k(col,.55+.45*(q[1]+1)/2),w);}}}
// 葉片卡：中心 c、法線方向 nd（大致朝外）、大小 s，隨機旋轉；光照法線＝外向＋向上（柔和的體積感）
const _s2a=new THREE.Vector3(),_s2b=new THREE.Vector3(),_s2n=new THREE.Vector3(),_s2u=new THREE.Vector3(0,1,0);
function s2Card(B,c,nd,s,cell,col,R,ln,asp){_s2n.set(nd[0],nd[1],nd[2]).normalize();_s2a.set(R()-.5,R()-.5,R()-.5).cross(_s2n);if(_s2a.lengthSq()<1e-4)_s2a.set(1,0,0);_s2a.normalize();_s2b.crossVectors(_s2n,_s2a).normalize();
 const ax=s*(asp||1),ay=s,uv=s2UV(cell),L=ln||nd;const P=(x,y)=>[c[0]+_s2a.x*x*ax+_s2b.x*y*ay,c[1]+_s2a.y*x*ax+_s2b.y*y*ay,c[2]+_s2a.z*x*ax+_s2b.z*y*ay];
 const l=Math.hypot(L[0],L[1],L[2])||1,n=[L[0]/l,L[1]/l,L[2]/l];s2Quad(B,P(-.5,-.5),P(.5,-.5),P(.5,.5),P(-.5,.5),col,uv,n);}
// 一團樹冠：在橢球裡放 n 張葉片卡；顏色上淺下深、外亮內暗
function s2Lobe(B,R,c,r,n,cells,cTop,cBot,size,o){o=o||{};for(let i=0;i<n;i++){let x,y,z;do{x=R()*2-1;y=R()*2-1;z=R()*2-1;}while(x*x+y*y+z*z>1||x*x+y*y+z*z<.05);const l=Math.hypot(x,y,z);
  const k=.62+.38*Math.pow(R(),.5),dx=x/l,dy=y/l*.85+(o.up||.15),dz=z/l;const p=[c[0]+x/l*r[0]*k,c[1]+y/l*r[1]*k,c[2]+z/l*r[2]*k];
  const h=clamp((p[1]-(c[1]-r[1]))/(2*r[1]),0,1),col=s2k(s2mix(cBot,cTop,h*h*.6+h*.4),(.7+.42*k)*(.86+R()*.28));
  const cc=o.alt&&R()<o.alt[0]?s2k(o.alt[1],(.8+R()*.3)):col;s2Card(B,p,[dx+(R()-.5)*.5,dy+(R()-.5)*.4,dz+(R()-.5)*.5],size*(.78+R()*.44),cells[(R()*cells.length)|0],cc,R,[dx*.85,dy+.35,dz*.85]);}}
function s2Geo(B){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.N,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(B.C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.U,2));g.computeBoundingSphere();g.userData.shared=true;return g;}
/* ---------- 樹種（高約 9～11 m，大小用原本 instance 的縮放）：lod 0＝近景、1＝遠景 ---------- */
// 闊葉樹的通用形：樹幹＋分枝＋幾團樹冠
function s2Broad(B,R,lod,o){const bark=o.bark||s2c('#6a5a4a'),tr=o.trunk||[[0,0,0],[.06,1.7,0],[.12,o.th||3.0,.06]];s2Trunk(B,tr,o.tr0||.26,o.tr1||.15,lod?4:6,bark);const top=tr[tr.length-1];
 for(const L of o.lobes){const[x,y,z,rx,ry,rz]=L;if(!lod&&Math.hypot(x,z)>.6)s2Trunk(B,[top,[x*.55,y-ry*.55,z*.55],[x*.8,y-ry*.2,z*.8]],.12,.05,4,bark);
  s2Core(B,x,y,z,rx*(lod?.62:.6),ry*(lod?.62:.6),rz*(lod?.62:.6),s2k(o.cBot,lod?.6:.62),R);
  const n=Math.max(lod?4:6,Math.round((lod?2.9:o.dens||5.2)*rx*ry));s2Lobe(B,R,[x,y,z],[rx,ry,rz],n,o.cells,o.cTop,o.cBot,(lod?2.0:1.3)*(o.cs||1),{alt:o.alt,up:o.up});}}
// 針葉樹（杉、落葉松）：直立樹幹、一層層往下垂的枝葉卡、圓錐內核
function s2Conifer(B,R,lod,o){const H=o.H||10.8,y0=o.y0||2.2,rb=o.rb||1.7;s2Trunk(B,[[0,0,0],[0,H*.5,0],[0,H,0]],o.tr0||.26,.05,lod?4:6,o.bark||s2c('#6a4434'));
 {const n=lod?5:8,W=s2UV('white'),w=[(W[0]+W[2])/2,(W[1]+W[3])/2];for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,r=rb*(o.core||.62),c0=Math.cos(a),s0=Math.sin(a),c1=Math.cos(b),s1=Math.sin(b);
  const A=[c0*r,y0,s0*r],Bv=[c1*r,y0,s1*r],T=[0,H+.3,0],col=s2k(o.cBot,.7);s2V(B,A,[c0,.35,s0],col,w);s2V(B,Bv,[c1,.35,s1],col,w);s2V(B,T,[0,1,0],s2k(o.cTop,.8),w);}}
 const step=lod?1.25:o.step||.5;for(let y=y0+.2;y<H;y+=step*(.85+R()*.3)){const t=(y-y0)/(H-y0),r=rb*(1-t*.9)+.25,k=Math.max(lod?2:3,Math.round((lod?3:o.per||6)*(1-t*.55)));const a0=R()*6.28;
  for(let j=0;j<k;j++){const a=a0+j/k*6.2832+(R()-.5)*.5,ca=Math.cos(a),sa=Math.sin(a),droop=-(o.droop||.35)-R()*.2,L0=r*(.85+R()*.3);
   const col=s2k(s2mix(o.cBot,o.cTop,t*.7+.15),(.78+R()*.3));const c=[ca*L0*.55,y+droop*L0*.4,sa*L0*.55];
   // 卡片：長軸＝向外，略往下垂；寬 0.9 m
   const ux=[ca,droop,sa],ul=Math.hypot(...ux),u=[ux[0]/ul,ux[1]/ul,ux[2]/ul],v=[-sa,0,ca],uv=s2UV(o.cell||'needle'),hw=(lod?1.1:.75)*(o.cw||1),hl=L0*.62;
   const P=(x,yv)=>[c[0]+u[0]*x+v[0]*yv,c[1]+u[1]*x+v[1]*yv+(R()-.5)*.04,c[2]+u[2]*x+v[2]*yv];const n=[ca*.55,.8,sa*.55];
   s2Quad(B,P(-hl,-hw),P(hl,-hw),P(hl,hw),P(-hl,hw),col,uv,n);
   if(!lod&&R()<.5){const v2=[0,1,0];const Q=(x,yv)=>[c[0]+u[0]*x+v2[0]*yv,c[1]+u[1]*x+yv*.6,c[2]+u[2]*x];s2Quad(B,Q(-hl,-hw*.7),Q(hl,-hw*.7),Q(hl,hw*.7),Q(-hl,hw*.7),s2k(col,.92),uv,n);}}}}
function s2Palm(B,R,lod){const tp=[[0,0,0],[.15,3,0],[.5,6,0],[1.0,8.6,0],[1.2,9.4,0]];s2Trunk(B,tp,.26,.17,lod?4:6,s2c('#b0a088'),'palmT');const top=tp[4];
 const nf=lod?7:13,uv=s2UV('frond'),gN=s2c('#7aa848'),gO=s2c('#a8a058'),gD=s2c('#8a6a40');
 for(let k=0;k<nf;k++){const a=k/nf*6.2832+R()*.3,low=k%3===0,len=(low?3.2:3.8)+R()*.7,seg=lod?3:5,dr=low?2.6:1.5+R()*.5,rise=low?.2:.9;const ca=Math.cos(a),sa=Math.sin(a);
  const col=low&&R()<.35?gD:low?gO:gN;let prev=null;
  for(let i=0;i<=seg;i++){const t=i/seg,dd=t*len,y=top[1]+rise*t-dr*t*t,x=top[0]+ca*dd,z=top[2]+sa*dd,w=1.05*Math.sin(Math.PI*Math.min(1,t*1.05+.06))+.08,px=-sa*w,pz=ca*w,fold=.22*w;
   const L=[x-px,y-fold,z-pz],M=[x,y+.04,z],Rr=[x+px,y-fold,z+pz],u=uv[0]+(uv[2]-uv[0])*t;
   if(prev){const c1=s2k(col,.8+.25*t),n=[ca*.3,1,sa*.3];s2Quad(B,prev[0],L,M,prev[1],c1,null,n);B.U.splice(B.U.length-12,12,prev[2],uv[1],u,uv[1],u,(uv[1]+uv[3])/2,prev[2],uv[1],u,(uv[1]+uv[3])/2,prev[2],(uv[1]+uv[3])/2);
    s2Quad(B,prev[1],M,Rr,prev[3],s2k(c1,.9),null,n);B.U.splice(B.U.length-12,12,prev[2],(uv[1]+uv[3])/2,u,(uv[1]+uv[3])/2,u,uv[3],prev[2],(uv[1]+uv[3])/2,u,uv[3],prev[2],uv[3]);}
   prev=[L,M,u,Rr];}}
 if(!lod)for(let k=0;k<4;k++)s2Core(B,top[0]+Math.cos(k*1.7)*.28,top[1]-.35,Math.sin(k*1.7)*.28,.17,.19,.17,s2c('#7a7032'),null);}
function s2Bamboo(B,R,lod){const n=lod?7:15,cul=s2c('#9ab060'),cT=s2c('#a8c860'),cB=s2c('#4a7a2c');
 for(let i=0;i<n;i++){const a=R()*6.28,r=Math.sqrt(R())*1.7,x=Math.cos(a)*r,z=Math.sin(a)*r,h=9+R()*4,lx=(R()-.5)*1.6,lz=(R()-.5)*1.6;s2Trunk(B,[[x,0,z],[x+lx*.4,h*.5,z+lz*.4],[x+lx,h,z+lz]],.06,.035,lod?3:4,cul,'white');
  const m=lod?2:5;for(let k=0;k<m;k++){const t=.45+k/m*.55,p=[x+lx*t*t,h*t,z+lz*t*t];s2Card(B,p,[(R()-.5),.3,(R()-.5)],lod?2.4:1.6,'bamboo',s2k(s2mix(cB,cT,t),.85+R()*.3),R,[(R()-.5),1,(R()-.5)]);}}
 s2Core(B,0,6.5,0,1.4,2.2,1.4,s2k(cB,.8),R);}
function s2Banyan(B,R,lod){const bark=s2c('#8a8070');for(const[x,z,r]of[[0,0,.48],[.9,.4,.22],[-.8,.5,.2],[.3,-.9,.18]])s2Trunk(B,[[x,0,z],[x*.6,2.5,z*.6],[x*.2,4.2,z*.2]],r,r*.7,lod?4:6,bark);
 if(!lod)for(let k=0;k<9;k++){const a=k*.8+R()*.4,r=1.8+R()*1.6,x=Math.cos(a)*r,z=Math.sin(a)*r,w=.05;s2Quad(B,[x-w,0,z],[x+w,0,z],[x*.92+w,4.4,z*.92],[x*.92-w,4.4,z*.92],s2k(bark,.8),s2UV('bark'),[Math.cos(a),0,Math.sin(a)]);}
 s2Broad(B,R,lod,{trunk:[[0,0,0],[0,3.6,0]],tr0:.4,tr1:.3,bark,cells:['leafB','leafA'],cTop:s2c('#6a9a44'),cBot:s2c('#24461f'),dens:4.2,
  lobes:[[0,5.6,0,3.4,1.5,3.4],[2.5,5.0,1,2.4,1.3,2.4],[-2.4,5.2,.6,2.5,1.3,2.5],[.4,5.1,-2.4,2.4,1.3,2.4],[.3,6.7,1.8,2.0,1.1,2.0],[-.6,7.0,-.6,1.9,1.1,1.9]]});}
const S2_SP={
 broad:(B,R,l)=>s2Broad(B,R,l,{cells:['leafA','leafA','leafB'],cTop:s2c('#a8c260'),cBot:s2c('#2f5226'),lobes:[[0,5.6,0,2.5,1.9,2.5],[1.4,5.0,.6,1.6,1.3,1.6],[-1.3,5.2,.3,1.7,1.3,1.7],[.2,5.3,-1.4,1.6,1.3,1.6],[.1,6.9,.1,1.6,1.2,1.6]]}),
 broadA:(B,R,l)=>s2Broad(B,R,l,{cells:['leafA','leafA','leafB'],cTop:s2c('#c8b450'),cBot:s2c('#4a5a26'),alt:[.25,s2c('#d88a2c')],lobes:[[0,5.6,0,2.5,1.9,2.5],[1.4,5.0,.6,1.6,1.3,1.6],[-1.3,5.2,.3,1.7,1.3,1.7],[.2,5.3,-1.4,1.6,1.3,1.6],[.1,6.9,.1,1.6,1.2,1.6]]}),
 camphor:(B,R,l)=>s2Broad(B,R,l,{trunk:[[0,0,0],[0,2.2,0],[.3,3.2,.1]],tr0:.38,tr1:.22,cells:['leafB','leafA'],cTop:s2c('#b6c868'),cBot:s2c('#3a5a28'),
  lobes:[[0,5.0,0,3.3,2.0,3.3],[1.9,5.8,.7,2.2,1.5,2.2],[-1.8,5.7,.4,2.2,1.5,2.2],[.3,6.0,-1.8,2.1,1.4,2.1],[.2,7.3,.2,1.9,1.3,1.9],[-.4,4.6,1.8,1.8,1.2,1.8]]}),
 street:(B,R,l)=>s2Broad(B,R,l,{trunk:[[0,0,0],[0,1.8,0],[0,3.3,0]],tr0:.2,tr1:.15,cells:['leafB','leafA'],cTop:s2c('#94b050'),cBot:s2c('#2e5024'),cs:.85,dens:6.5,
  lobes:[[0,4.7,0,1.55,1.45,1.55],[0,5.9,0,1.15,1.0,1.15],[.7,4.4,.4,1.0,.9,1.0]]}),
 fukugi:(B,R,l)=>s2Broad(B,R,l,{trunk:[[0,0,0],[0,2.4,0]],tr0:.22,tr1:.17,cells:['leafB'],cTop:s2c('#6f9a40'),cBot:s2c('#1c401e'),dens:8.5,cs:.85,
  lobes:[[0,3.4,0,1.75,1.4,1.7],[0,5.0,0,1.85,1.6,1.8],[0,6.6,0,1.5,1.4,1.5],[0,8.0,0,1.0,1.0,1.0]]}),
 maple:(B,R,l)=>s2Broad(B,R,l,{trunk:[[0,0,0],[.1,2.4,0],[0,3.6,.1]],tr0:.2,tr1:.12,bark:s2c('#5e5048'),cells:['maple','maple','leafA'],cTop:s2c('#f04a20'),cBot:s2c('#c87a26'),alt:[.12,s2c('#e8c040')],up:.25,
  lobes:[[0,4.7,0,2.4,1.5,2.4],[1.0,5.6,.5,1.6,1.1,1.6],[-1.0,5.5,.3,1.6,1.1,1.6],[0,6.5,0,1.2,.9,1.2],[.4,4.2,-1.3,1.4,1.0,1.4]]}),
 ginkgo:(B,R,l)=>s2Broad(B,R,l,{trunk:[[0,0,0],[0,3,0],[0,5,0]],tr0:.26,tr1:.12,cells:['leafB','leafA'],cTop:s2c('#f8d848'),cBot:s2c('#c08a1c'),dens:5.5,
  lobes:[[0,4.6,0,2.3,1.7,2.3],[0,6.3,0,1.8,1.5,1.8],[0,7.8,0,1.15,1.1,1.15],[.9,5.2,.4,1.3,1.0,1.3]]}),
 sakura:(B,R,l)=>s2Broad(B,R,l,{trunk:[[0,0,0],[.2,1.8,0],[.5,2.8,.2]],tr0:.3,tr1:.18,bark:s2c('#4e4040'),cells:['bloom','bloom','bloom','leafA'],cTop:s2c('#ffffff'),cBot:s2c('#c8a8b0'),up:.3,
  lobes:[[0,4.4,0,2.7,1.3,2.7],[1.8,4.0,.6,1.8,1.0,1.8],[-1.7,4.1,.3,1.8,1.0,1.8],[.3,4.2,-1.7,1.7,1.0,1.7],[0,5.4,.2,1.7,.9,1.7]]}),
 cedar:(B,R,l)=>s2Conifer(B,R,l,{cTop:s2c('#5a7a48'),cBot:s2c('#24402c'),bark:s2c('#7a5040')}),
 hinoki:(B,R,l)=>s2Conifer(B,R,l,{cTop:s2c('#6a8a4e'),cBot:s2c('#2a4a2c'),rb:2.0,H:9.6,droop:.2,bark:s2c('#7a5a48')}),
 larch:(B,R,l)=>s2Conifer(B,R,l,{cTop:s2c('#f0c448'),cBot:s2c('#a8701c'),rb:1.6,H:9.2,core:.42,per:5,step:.6,droop:.45,bark:s2c('#6a4a38'),tr0:.2}),
 palm:s2Palm,bamboo:s2Bamboo,banyan:s2Banyan};
function s2TreeGeo(sp){if(!S2_SP[sp])sp='broad';if(S2.geo[sp])return S2.geo[sp];const mk=l=>{const B=s2B(),R=rng(5150+sp.length*131+sp.charCodeAt(0)*7+l);S2_SP[sp](B,R,l);return s2Geo(B);};
 return S2.geo[sp]=s2NR(()=>({hi:mk(0),lo:mk(1),sp}));}
/* ---------- 房子套件（局部座標：x＝沿路、z＝朝路（正面）、y＝上，原點在地面） ---------- */
const S2_WALL={jp:['#e9e2d4','#ddd5c4','#cfc6b4','#c4baa4','#e6e3dc','#d2d6d6','#b8c0c2','#dcd0bc','#efe9dc','#c9bfa8'],oki:['#f2efe6','#ece6d8','#f4f0e2','#e6e2d4'],con:['#e4e2dc','#dad8d0','#e8e4da','#d0d0ca']};
const S2_ROOF={kawa:['#9aa0a8','#8a9098','#6e7680','#a6a29a','#7a7068','#5a6a80'],met:['#5a4a40','#3e4a44','#4a5058','#6a3a30','#8a8e92'],slt:['#7a7e84','#5e6266','#6a5e54']};
const S2_FR=[s2c('#b8bdc2'),s2c('#5a5048'),s2c('#e8e8e4')];
function s2Pick(R,a){return a[(R()*a.length)|0];}
// 窗：一個貼圖四邊形（貼圖裡已有窗框）＋窗台；可加雨戸戸袋、窗上小庇
function s2Win(B,T,R,x,y,w,h,z,o){o=o||{};const kind=o.kind||'A',lit=R()<(o.lit==null?.5:o.lit),cell=kind==='S'?'winS':kind==='B'?(lit?'winBL':'winB'):(lit?'winAL':'winA');
 const uvr=s2UV(cell);s2Quad(B,T([x-w/2,y,z+.025]),T([x+w/2,y,z+.025]),T([x+w/2,y+h,z+.025]),T([x-w/2,y+h,z+.025]),[1,1,1],uvr);
 const fr=o.fr||S2_FR[0];s2Box(B,T,x-w/2-.05,y-.07,z,x+w/2+.05,y,z+.09,s2k(fr,.92),'white',{noBack:true});
 if(o.tobu){const sx=o.tobu,a=x+sx*(w/2+.04),b=a+sx*.56;s2Box(B,T,Math.min(a,b),y-.02,z,Math.max(a,b),y+h+.05,z+.16,o.wall||s2c('#d8d2c4'),'amado',{noBack:true,front:'amado',top:'white'});}
 if(o.hisashi)s2Box(B,T,x-w/2-.2,y+h+.12,z,x+w/2+.2,y+h+.18,z+.42,s2c('#6a6e72'),'white',{noBack:true,top:'rMet'});}
// 雙坡屋頂（屋脊沿 x）：瓦面平鋪、出簷底面（暗）、封簷板、屋脊、山牆三角
function s2Gable(B,T,x0,x1,z0,z1,y,h,ov,rc,cell,wall,wallCell,o){o=o||{};const zm=(z0+z1)/2,hd=(z1-z0)/2,k=h/hd,ye=y-ov*k,a=x0-ov,b=x1+ov,L=Math.hypot(hd+ov,h+ov*k),ny=(h+ov*k)/L,nz=(hd+ov)/L;
 s2Face(B,T,[a,ye,z1+ov],[1,0,0],[0,ny,-nz],b-a,L,rc,cell,2.2,2.2);s2Face(B,T,[b,ye,z0-ov],[-1,0,0],[0,ny,nz],b-a,L,s2k(rc,.94),cell,2.2,2.2);
 const sof=s2k(o.soffit||s2c('#d6d0c4'),.75),W=s2UV('white');
 s2Quad(B,T([a,ye-.06,z1+ov]),T([a,y-.06,z1]),T([b,y-.06,z1]),T([b,ye-.06,z1+ov]),sof,W,null);s2Quad(B,T([b,ye-.06,z0-ov]),T([b,y-.06,z0]),T([a,y-.06,z0]),T([a,ye-.06,z0-ov]),sof,W,null);
 const fc=o.fascia||s2c('#3a3a38');s2Box(B,T,a,ye-.2,z1+ov-.03,b,ye+.02,z1+ov+.02,fc,'white',{top:false});s2Box(B,T,a,ye-.2,z0-ov-.02,b,ye+.02,z0-ov+.03,fc,'white',{top:false});
 for(const[xx,s]of[[a,-1],[b,1]]){const e=s*.04;for(const[za,zb]of[[z1+ov,zm],[z0-ov,zm]]){const ya=ye,yb=y+h;s2Quad(B,T([xx+e,ya-.22,za]),T([xx+e,yb-.22,zb]),T([xx+e,yb+.05,zb]),T([xx+e,ya+.05,za]),fc,W,[s,0,0]);}}
 s2Box(B,T,a-.05,y+h-.06,zm-.17,b+.05,y+h+.15,zm+.17,s2k(rc,.55),'white',{tw:0});
 for(const[xx,s]of[[x0,-1],[x1,1]]){const uv=s2UV(wallCell||'wSid',0,0,Math.min(1,(z1-z0)/4),Math.min(1,h/2.5));const A=T([xx,y,s<0?z0:z1]),Bv=T([xx,y,s<0?z1:z0]),C=T([xx,y+h,zm]);
  s2Tri(B,A,Bv,C,wall,[uv[0],uv[1]],[uv[2],uv[1]],[(uv[0]+uv[2])/2,uv[3]]);}}
// 四坡屋頂（寄棟）：前後梯形、左右三角；o.red＝沖繩紅瓦（白灰泥屋脊、隅棟）
function s2Hip(B,T,x0,x1,z0,z1,y,h,ov,rc,cell,o){o=o||{};const hd=(z1-z0)/2,zm=(z0+z1)/2,k=h/hd,ye=y-ov*k,a=x0-ov,b=x1+ov,f=z1+ov,kk=z0-ov,rr=Math.min(hd,(x1-x0)/2),r0=[Math.min(x0+rr,(x0+x1)/2),y+h,zm],r1=[Math.max(x1-rr,(x0+x1)/2),y+h,zm];
 const E=[[a,ye,f],[b,ye,f],[b,ye,kk],[a,ye,kk]],uv=s2UV(cell),W=s2UV('white');
 const trap=(p0,p1,q1,q0,col)=>{const n=s2Nrm(T(p0),T(p1),T(q1));const len=Math.hypot(p1[0]-p0[0],p1[2]-p0[2]),nx=Math.max(1,Math.round(len/2.2));
  for(let i=0;i<nx;i++){const t0=i/nx,t1=(i+1)/nx,L=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];const A=L(p0,p1,t0),Bv=L(p0,p1,t1);
   const Cc=Math.abs(q1[0]-q0[0])<.01?q0:[Math.max(Math.min(Bv[0],Math.max(q0[0],q1[0])),Math.min(q0[0],q1[0])),q0[1],q0[2]],Dc=Math.abs(q1[0]-q0[0])<.01?q0:[Math.max(Math.min(A[0],Math.max(q0[0],q1[0])),Math.min(q0[0],q1[0])),q0[1],q0[2]];
   s2Quad(B,T(A),T(Bv),T(Cc),T(Dc),col,[uv[0],uv[1],uv[2],uv[3]],n);}};
 trap(E[0],E[1],r1,r0,rc);trap(E[2],E[3],r0,r1,s2k(rc,.94));
 s2Tri(B,T(E[1]),T(E[2]),T(r1),s2k(rc,.9),[uv[0],uv[1]],[uv[2],uv[1]],[(uv[0]+uv[2])/2,uv[3]]);s2Tri(B,T(E[3]),T(E[0]),T(r0),s2k(rc,.88),[uv[0],uv[1]],[uv[2],uv[1]],[(uv[0]+uv[2])/2,uv[3]]);
 const sof=s2k(s2c('#d6d0c4'),.72);s2Quad(B,T([a,ye-.06,f]),T([x0,y-.06,z1]),T([x1,y-.06,z1]),T([b,ye-.06,f]),sof,W,null);s2Quad(B,T([b,ye-.06,kk]),T([x1,y-.06,z0]),T([x0,y-.06,z0]),T([a,ye-.06,kk]),sof,W,null);
 s2Quad(B,T([a,ye-.06,kk]),T([x0,y-.06,z0]),T([x0,y-.06,z1]),T([a,ye-.06,f]),sof,W,null);s2Quad(B,T([b,ye-.06,f]),T([x1,y-.06,z1]),T([x1,y-.06,z0]),T([b,ye-.06,kk]),sof,W,null);
 const fc=o.fascia||s2c('#3a3a38');for(const[p,q]of[[E[0],E[1]],[E[1],E[2]],[E[2],E[3]],[E[3],E[0]]]){const n=[(p[0]+q[0])/2-(x0+x1)/2,0,(p[2]+q[2])/2-zm],l=Math.hypot(n[0],n[2])||1;s2Quad(B,T([p[0],p[1]-.18,p[2]]),T([q[0],q[1]-.18,q[2]]),T([q[0],q[1]+.02,q[2]]),T([p[0],p[1]+.02,p[2]]),fc,W,null);}
 const rid=o.red?s2c('#eeeae0'):s2k(rc,.55),rw=o.red?.13:.1;s2Box(B,T,r0[0]-.05,y+h-.05,zm-rw-.04,r1[0]+.05,y+h+(o.red?.2:.14),zm+rw+.04,rid,'white',{tw:0});
 for(const[e,r]of[[E[0],r0],[E[1],r1],[E[2],r1],[E[3],r0]]){const dx=r[0]-e[0],dz=r[2]-e[2],l=Math.hypot(dx,dz)||1,px=-dz/l*rw,pz=dx/l*rw,lift=o.red?.09:.06;
  s2Quad(B,T([e[0]-px,e[1]+lift,e[2]-pz]),T([e[0]+px,e[1]+lift,e[2]+pz]),T([r[0]+px,r[1]+lift,r[2]+pz]),T([r[0]-px,r[1]+lift,r[2]-pz]),rid,W,[0,1,0]);}}
// 院子的牆：ブロック塀（含壓頂）／生垣／板塀／石牆＋花ブロック；gx＝門口位置（留空）
function s2Fence(B,T,R,x0,x1,z,style,o){o=o||{};let segs=[[x0,x1]];const gaps=(o.gate!=null?[[o.gate-1.05,o.gate+1.05]]:[]).concat(o.gaps||[]);
 for(const[g0,g1]of gaps){const n=[];for(const[a,b]of segs){if(g1<=a||g0>=b){n.push([a,b]);continue;}if(g0>a+.3)n.push([a,g0]);if(g1<b-.3)n.push([g1,b]);}segs=n;}
 for(const[a,b]of segs){if(style==='hedge'){const hc=s2c(o.hc||'#5a8a3c');s2Box(B,T,a,-.3,z-.38,b,1.05,z+.38,hc,'hedge',{tw:1.6,sh:y=>.72+.28*clamp((y+.3)/1.35,0,1)});
   if(S2.lvl>=2)for(let x=a+.3;x<b;x+=.6)s2Card(B,T([x+(R()-.5)*.2,1.05+R()*.15,z+(R()-.5)*.3]),[0,1,(R()-.5)],.75,'leafB',s2k(hc,.9+R()*.3),R,[0,1,0]);}
  else if(style==='wood'){s2Box(B,T,a,-.3,z-.06,b,1.6,z+.06,s2c('#d0c4b4'),'wood',{tw:1.4,th:2});s2Box(B,T,a-.02,1.6,z-.09,b+.02,1.68,z+.09,s2c('#5a4a3a'),'white');}
  else if(style==='stone'){s2Box(B,T,a,-.3,z-.3,b,1.25,z+.3,s2c('#ffffff'),'wStn',{tw:1.6,th:1.6});if(o.hana&&b-a>2.2){const m=(a+b)/2;s2Quad(B,T([m-.9,1.25,z+.02]),T([m+.9,1.25,z+.02]),T([m+.9,1.75,z+.02]),T([m-.9,1.75,z+.02]),[1,1,1],s2UV('hana'));}}
  else{const bc=s2c(o.bc||'#d8d4cc');s2Box(B,T,a,-.3,z-.08,b,1.1,z+.08,bc,'wBlk',{tw:1.2,th:1.2,top:'white',tcol:s2k(bc,.85)});s2Box(B,T,a-.02,1.1,z-.11,b+.02,1.17,z+.11,s2k(bc,.78),'white');
   if(o.hana&&b-a>2.4){const m=(a+b)/2;s2Quad(B,T([m-.8,.5,z+.085]),T([m+.8,.5,z+.085]),T([m+.8,1.0,z+.085]),T([m-.8,1.0,z+.085]),[1,1,1],s2UV('hana'));}}}
 if(o.gate!=null)for(const s of[-1,1]){const x=o.gate+s*1.05;s2Box(B,T,x-.2,-.3,z-.2,x+.2,1.4,z+.2,s2c(style==='stone'?'#cfc8b6':'#a8a49c'),style==='stone'?'wStn':'wMor',{tw:0});}}
function s2Pot(B,T,R,x,z,s){const sz=(s||1)*(.55+R()*.3),c=[1,1,1].map(v=>v*(.85+R()*.2)),uv=s2UV('pot'),a=R()*3;for(const r of[a,a+1.57]){const dx=Math.cos(r)*sz/2,dz=Math.sin(r)*sz/2;s2Quad(B,T([x-dx,0,z-dz]),T([x+dx,0,z+dz]),T([x+dx,sz,z+dz]),T([x-dx,sz,z-dz]),c,uv,[0,1,0]);}}
function s2Bike(B,T,x,z,yaw){const c=Math.cos(yaw),s=Math.sin(yaw),L=.85;s2Quad(B,T([x-c*L,0,z-s*L]),T([x+c*L,0,z+s*L]),T([x+c*L,1.15,z+s*L]),T([x-c*L,1.15,z-s*L]),[1,1,1],s2UV('bike'),[0,1,0]);}
function s2AC(B,T,x,z,y,face){s2Box(B,T,x-.4,y,z-.15,x+.4,y+.6,z+.15,s2c('#e8eae8'),'white',{front:face?'ac':'white'});}
// 前面的人行道（地磚＋路緣石，平貼在地上，路肩外 5.3 m 起；只在房子正前方）
function s2Walk(C,s0,s1,side){if(!S2.lvl||!C||S2.walk==null)return;const B=s2Chunk((s0+s1)/2),uvP=s2UV('paver'),uvC=s2UV('curb');
 for(let s=s0;s<s1-.01;s+=2.4){const e=Math.min(s1,s+2.4);const P=(ss,d)=>{const p=posAt(ss,d);let y=p.y;try{y=Math.max(p.y,V21S.gy(ss,d));}catch(e2){}return[p.x,y+.035,p.z];};
  const d0=side*5.25,d1=side*5.5,d2=side*7.1;const q=side>0?[P(s,d1),P(e,d1),P(e,d2),P(s,d2)]:[P(e,d1),P(s,d1),P(s,d2),P(e,d2)];s2Quad(B,q[0],q[1],q[2],q[3],s2c('#ffffff'),uvP,[0,1,0]);
  const k=side>0?[P(s,d0),P(e,d0),P(e,d1),P(s,d1)]:[P(e,d0),P(s,d0),P(s,d1),P(e,d1)];s2Quad(B,k[0],k[1],k[2],k[3],s2c('#ffffff'),uvC,[0,1,0]);}}
const s2Side=(T,sx,xx)=>a=>T([xx+sx*a[2],a[1],-sx*a[0]]),s2Back=T=>a=>T([-a[0],a[1],-a[2]]);
/* 一棟房子（kind：jp 木造住宅、farm 農舍＋倉庫、shop 街角商店、apart 小公寓、oki 沖繩紅瓦平房、flat 水泥平頂屋） */
function s2House(B,T,R,kind,w,dp,fl,o){o=o||{};const hw=w/2,hd=dp/2,U=S2.lvl>=2,F=.45,fh=2.75,yd=o.yard||0;S2.cnt[kind]=(S2.cnt[kind]||0)+1;
 const fnd=s2c('#a09c94');s2Box(B,T,-hw-.02,-1.6,-hd-.02,hw+.02,F,hd+.02,fnd,'wMor',{tw:2.5,th:2.5,top:false});
 const shW=y=>.8+.2*clamp((y-F)/3,0,1);
 if(kind==='oki'){const ht=F+2.9,wall=s2c(s2Pick(R,S2_WALL.oki));s2Box(B,T,-hw,F,-hd,hw,ht,hd,wall,'wMor',{tw:2.5,top:false,sh:shW});
  s2Hip(B,T,-hw,hw,-hd,hd,ht,1.15,.75,s2c('#ffffff'),'rRed',{red:true,fascia:s2c('#e6e0d2')});
  const nw=Math.max(2,Math.round(w/2.6));for(let i=0;i<nw;i++){const x=-hw+(i+.5)*w/nw;if(i===0)s2Box(B,T,x-.75,F,hd,x+.75,F+2.1,hd+.02,s2c('#ffffff'),'koshi',{noBack:true,front:'koshi'});else s2Win(B,T,R,x,F+.85,1.5,1.25,hd,{kind:R()<.6?'B':'A',tobu:U&&R()<.4?1:0,wall});}
  for(const sx of[-1,1])if(R()<.8)s2Win(B,s2Side(T,sx,sx*hw),R,(R()-.5)*dp*.3,F+1.0,1.2,1.0,0,{kind:'B'});s2AC(B,s2Back(T),hw-.9,hd+.2,F,true);
  if(yd>.8)s2Fence(B,T,R,-hw-.6,hw+.6,hd+yd,'stone',{gate:-hw+(w/nw)/2,hana:true,gaps:(o.cars||[]).map(c=>[c[0]-1.6,c[0]+1.6])});return;}
 if(kind==='flat'){const ht=F+fl*2.9,wall=s2c(s2Pick(R,S2_WALL.con));s2Box(B,T,-hw,F,-hd,hw,ht,hd,wall,'wCon',{tw:2.6,top:'wCon',sh:shW});
  s2Box(B,T,-hw-.05,ht,-hd-.05,hw+.05,ht+.5,hd+.05,s2k(wall,.96),'wCon',{tw:2.6,top:'white',tcol:s2k(wall,.8)});
  if(o.oki!==false){const tx=(R()-.5)*w*.4;s2Box(B,T,tx-.55,ht,-.55,tx+.55,ht+.6,.55,s2c('#8d9093'),'white');s2Trunk({P:B.P,N:B.N,C:B.C,U:B.U},[T([tx,ht+.6,0]),T([tx,ht+1.6,0])],.68,.68,10,s2c('#e8ecef'),'white');s2Box(B,T,tx-.6,ht+1.6,-.6,tx+.6,ht+1.65,.6,s2c('#d0d6db'),'white');}
  for(let f=0;f<fl;f++){const y=F+f*2.9,nw=Math.max(1,Math.round(w/3));for(let i=0;i<nw;i++){const x=-hw+(i+.5)*w/nw;if(f===0&&i===nw-1){s2Quad(B,T([x-.5,F,hd+.02]),T([x+.5,F,hd+.02]),T([x+.5,F+2.05,hd+.02]),T([x-.5,F+2.05,hd+.02]),[1,1,1],s2UV('door'));continue;}
    s2Win(B,T,R,x,y+.85,Math.min(1.6,w/nw*.6),1.2,hd,{kind:R()<.55?'B':'A',hisashi:U&&R()<.6,fr:S2_FR[2]});}}
  for(const sx of[-1,1])s2Win(B,s2Side(T,sx,sx*hw),R,(R()-.5)*dp*.3,F+1.0,1.0,1.0,0,{kind:'B'});s2AC(B,T,-hw+.8,hd+.2,F,true);
  if(fl>=2&&R()<.6){s2Box(B,T,hw,F+2.85,-hd,hw+1.1,F+3.0,hd,s2c('#9fa3a7'),'white');s2Quad(B,T([hw+1.1,F+3,hd]),T([hw+1.1,F+3,-hd]),T([hw+1.1,F+4.0,-hd]),T([hw+1.1,F+4.0,hd]),[1,1,1],s2UV('rail'),[1,0,0]);}
  if(yd>.8)s2Fence(B,T,R,-hw-.5,hw+.5,hd+yd,'block',{gate:hw-.5,hana:o.oki!==false,gaps:(o.cars||[]).map(c=>[c[0]-1.6,c[0]+1.6])});return;}
 if(kind==='apart'){const flr=Math.max(2,fl),ht=F+flr*2.85,wall=s2c(s2Pick(R,['#e4ded2','#d8d0c2','#cfd4d8','#e6e0d4','#c8bca8']));s2Box(B,T,-hw,F,-hd,hw,ht,hd,wall,R()<.5?'wTil':'wSid',{tw:2.5,top:'white',tcol:s2c('#a8aaa8'),sh:shW});
  s2Box(B,T,-hw-.08,ht,-hd-.08,hw+.08,ht+.4,hd+.08,s2k(wall,.9),'wMor',{tw:2.5,top:'white',tcol:s2c('#9a9c9a')});const nu=Math.max(2,Math.round(w/3.3)),uw=w/nu;
  for(let f=0;f<flr;f++)for(let u=0;u<nu;u++){const y=F+f*2.85,x0=-hw+u*uw+.15,x1=x0+uw-.3,xm=(x0+x1)/2;s2Quad(B,T([x0+.25,y+.1,hd+.02]),T([x1-.25,y+.1,hd+.02]),T([x1-.25,y+2.2,hd+.02]),T([x0+.25,y+2.2,hd+.02]),[1,1,1],s2UV(R()<.45?'winAL':'winA'));
   if(f>0||U){s2Box(B,T,x0,y-.05,hd,x1,y+.1,hd+1.0,s2c('#c4c2bc'),'white');s2Quad(B,T([x0,y+.1,hd+1.0]),T([x1,y+.1,hd+1.0]),T([x1,y+1.1,hd+1.0]),T([x0,y+1.1,hd+1.0]),[1,1,1],s2UV(R()<.5?'rail':'wMor'),[0,0,1]);
    if(U&&R()<.5)s2Quad(B,T([x0+.2,y+1.2,hd+.6]),T([x1-.9,y+1.2,hd+.6]),T([x1-.9,y+2.0,hd+.6]),T([x0+.2,y+2.0,hd+.6]),[1,1,1],s2UV('laundry'),[0,0,1]);s2AC(B,T,x1-.55,hd+.6,y+.1,true);}}
  // 側面外廊下＋樓梯
  for(let f=1;f<flr;f++){const y=F+f*2.85;s2Box(B,T,hw,y-.15,-hd,hw+1.2,y,hd,s2c('#a4a8aa'),'white');s2Quad(B,T([hw+1.2,y,hd]),T([hw+1.2,y,-hd]),T([hw+1.2,y+1.05,-hd]),T([hw+1.2,y+1.05,hd]),s2c('#e4e2dc'),s2UV('wMor'),[1,0,0]);
   for(let u=0;u<Math.max(2,Math.round(dp/3));u++){const zz=-hd+(u+.5)*dp/Math.max(2,Math.round(dp/3));s2Quad(B,T([hw+.01,y,zz+.45]),T([hw+.01,y,zz-.45]),T([hw+.01,y+2.0,zz-.45]),T([hw+.01,y+2.0,zz+.45]),[1,1,1],s2UV('aDoor'),[1,0,0]);}}
  {const zs=hd+.2,zt=hd-2.6;for(let i=0;i<8;i++){const y=F+i*2.85/8;s2Box(B,T,hw+.15,y,zs-(i+1)*(zs-zt)/8,hw+1.15,y+.18,zs-i*(zs-zt)/8,s2c('#8a9094'),'white');}}
  if(U){for(let i=0;i<4;i++)s2Bike(B,T,-hw+.8+i*.55,hd+2.0,Math.PI/2);}return;}
 // ---- 木造住宅／農舍／商店 ----
 const farm=kind==='farm',shop=kind==='shop',mw=farm?w-3.4:w,mx=farm?-1.7:0,mhw=mw/2;
 const T2=a=>T([a[0]+mx,a[1],a[2]]);
 const two=fl>=2,ht=F+fl*fh,fam=(farm||o.trad)?'wWood':shop?'wMor':R()<.55?'wSid':R()<.7?'wMor':'wWood',wall=fam==='wWood'?s2c('#ffffff',.95):s2c(s2Pick(R,S2_WALL.jp)),wall2=o.trad?s2c(s2Pick(R,['#ece6d8','#e4dccb','#e8e2d2'])):R()<.35&&fam!=='wWood'?s2c(s2Pick(R,S2_WALL.jp)):wall;
 if(two&&wall2!==wall){s2Box(B,T2,-mhw,F,-hd,mhw,F+fh,hd,wall,fam,{tw:2.5,top:false,sh:shW});s2Box(B,T2,-mhw,F+fh,-hd,mhw,ht,hd,wall2,fam==='wWood'?(o.trad?'wMor':'wSid'):fam,{tw:2.5,top:false});}
 else s2Box(B,T2,-mhw,F,-hd,mhw,ht,hd,wall,fam,{tw:2.5,top:false,sh:shW});
 if(two)s2Box(B,T2,-mhw-.04,F+fh-.06,-hd-.04,mhw+.04,F+fh+.08,hd+.04,s2k(wall2,.82),'white',{top:false});
 const roofK=R(),rcell=farm||o.trad||roofK<.62?'rKawa':roofK<.82?'rSlt':'rMet',rc=s2c(s2Pick(R,rcell==='rKawa'?S2_ROOF.kawa:rcell==='rSlt'?S2_ROOF.slt:S2_ROOF.met)),pitch=rcell==='rMet'?.45:.55;
 const fascia=R()<.5?s2c('#3a3a38'):s2c('#e8e6e0');
 if(farm||o.trad||R()<.6)s2Gable(B,T2,-mhw,mhw,-hd,hd,ht,hd*pitch*(farm?1.15:1),.6,rc,rcell,wall2,fam==='wWood'?'wWood':fam,{fascia});
 else s2Hip(B,T2,-mhw,mhw,-hd,hd,ht,hd*pitch,.6,rc,rcell,{fascia});
 const lit=o.lit,fr=S2_FR[R()<.7?0:1];
 // 一樓正面：門（右或左）、窗或店面
 const dx=R()<.5?-mhw+1.0:mhw-1.0;
 if(shop){const sx0=-mhw+.3,sx1=mhw-.3;s2Quad(B,T2([sx0,F-.4,hd+.03]),T2([sx1,F-.4,hd+.03]),T2([sx1,F+2.3,hd+.03]),T2([sx0,F+2.3,hd+.03]),[1,1,1],s2UV('shop'));
  const aw=R()<.5?'awnG':'awnR';s2Quad(B,T2([sx0-.1,F+2.95,hd+.02]),T2([sx1+.1,F+2.95,hd+.02]),T2([sx1+.1,F+2.45,hd+1.25]),T2([sx0-.1,F+2.45,hd+1.25]),[1,1,1],s2UV(aw),[0,.8,.6]);
  s2Quad(B,T2([sx0-.1,F+2.45,hd+1.25]),T2([sx1+.1,F+2.45,hd+1.25]),T2([sx1+.1,F+2.2,hd+1.25]),T2([sx0-.1,F+2.2,hd+1.25]),[1,1,1],s2UV(aw,0,.6,1,1),[0,0,1]);
  const sg=o.oki?'sign3':s2Pick(R,['sign0','sign1','sign2']);s2Box(B,T2,-mhw+.5,F+3.05,hd,mhw-.5,F+3.85,hd+.1,s2c('#3a3c40'),'white',{noBack:true,front:sg,fcol:[1,1,1]});
  if(U){const vb=R()<.6;s2Box(B,T2,mhw+.2,F-.4,hd-.3,mhw+1.12,F+1.4,hd+.4,s2c(vb?'#eeeeea':'#2d5fa8'),'white',{front:vb?'vendW':'vendB',fcol:[1,1,1]});s2Box(B,T2,mhw+.18,F+1.4,hd-.32,mhw+1.14,F+1.47,hd+.43,s2c('#8a8e92'),'white');}}
 else{s2Quad(B,T2([dx-.48,F,hd+.03]),T2([dx+.48,F,hd+.03]),T2([dx+.48,F+2.05,hd+.03]),T2([dx-.48,F+2.05,hd+.03]),[1,1,1],s2UV('door'));
  s2Box(B,T2,dx-.75,F+2.2,hd,dx+.75,F+2.28,hd+.85,s2c('#e0deda'),'white',{noBack:true,top:'rMet',tcol:s2c('#8a8e92')});s2Box(B,T2,dx-.7,F-.45,hd,dx+.7,F-.05,hd+.7,s2c('#b0aca4'),'white');
  const big=!farm&&!o.trad&&R()<.55;for(let x=-mhw+1.0;x<mhw-.8;x+=big?2.6:2.2){if(Math.abs(x-dx)<1.5)continue;if(o.trad){s2Box(B,T2,x-.85,F+.05,hd,x+.85,F+2.0,hd+.04,s2c('#ffffff'),'koshi',{noBack:true,front:'koshi',top:'white'});continue;}if(big)s2Win(B,T2,R,x,F+.05,1.75,1.95,hd,{kind:'A',fr,tobu:R()<.5?(x<0?-1:1):0,wall});
   else s2Win(B,T2,R,x,F+.9,1.45,1.15,hd,{kind:R()<.25?'B':'A',fr,hisashi:U&&R()<.45,tobu:R()<.3?(x<0?-1:1):0,wall});}
  if(two&&!farm&&R()<.35)s2Box(B,T2,-mhw-.3,F+2.45,hd,mhw+.3,F+2.53,hd+.7,s2c('#5a5e62'),'white',{noBack:true,top:'rMet',tcol:s2k(rc,.9)});}
 // 二樓：陽台＋晾衣，或窗
 for(let f=1;f<fl;f++){const y=F+f*fh;const bal=!shop&&R()<.62,bx0=-mhw+.35+(R()<.5?0:mw*.3),bx1=Math.min(mhw-.3,bx0+mw*(.42+R()*.2));
  if(bal){s2Box(B,T2,bx0,y-.08,hd,bx1,y+.06,hd+1.0,s2c('#c8c4bc'),'white');const solid=R()<.45;
   if(solid)s2Box(B,T2,bx0,y+.06,hd+.92,bx1,y+1.05,hd+1.0,s2k(wall2,.95),fam==='wWood'?'wSid':fam,{tw:2.5,top:'white'});
   else for(const[a,b,c,d]of[[[bx0,0,hd+1],[bx1,0,hd+1],[0,0,1]],[[bx0,0,hd],[bx0,0,hd+1],[-1,0,0]],[[bx1,0,hd+1],[bx1,0,hd],[1,0,0]]].map(q=>[q[0],q[1],q[2],0]))s2Quad(B,T2([a[0],y+.06,a[2]]),T2([b[0],y+.06,b[2]]),T2([b[0],y+1.05,b[2]]),T2([a[0],y+1.05,a[2]]),[1,1,1],s2UV('rail'),c);
   s2Win(B,T2,R,(bx0+bx1)/2,y+.1,Math.min(2.6,bx1-bx0-.4),2.0,hd,{kind:'A',fr});
   if(U&&R()<.75){s2Box(B,T2,bx0+.1,y+1.86,hd+.48,bx1-.1,y+1.9,hd+.52,s2c('#c0c4c8'),'white');s2Quad(B,T2([bx0+.2,y+1.15,hd+.5]),T2([bx1-.3,y+1.15,hd+.5]),T2([bx1-.3,y+1.86,hd+.5]),T2([bx0+.2,y+1.86,hd+.5]),[1,1,1],s2UV('laundry'),[0,0,1]);}
   if(R()<.6)s2AC(B,T2,bx1-.55,hd+.6,y+.06,true);
   for(let x=bx1+.95;x<mhw-.6;x+=1.9)s2Win(B,T2,R,x,y+.75,1.2,1.15,hd,{kind:'A',fr,tobu:U&&R()<.4?1:0,wall:wall2});
   for(let x=-mhw+.95;x<bx0-.6;x+=1.9)s2Win(B,T2,R,x,y+.75,1.2,1.15,hd,{kind:'A',fr,wall:wall2});}
  else for(let x=-mhw+1.0;x<mhw-.7;x+=2.1)s2Win(B,T2,R,x,y+.75,1.4,1.15,hd,{kind:R()<.2?'B':'A',fr,hisashi:U&&R()<.4,tobu:U&&R()<.35?(x<0?-1:1):0,wall:wall2});}
 // 側面、背面的窗；電錶、落水管、冷氣
 for(const sx of[-1,1]){const xx=sx*mhw;for(let f=0;f<fl;f++)if(R()<.75)s2Win(B,s2Side(T2,sx,xx),R,(R()-.5)*dp*.35,F+f*fh+.95,f?1.0:.75,f?1.0:.9,0,{kind:f?'A':'B',fr});}
 for(let f=0;f<fl;f++)for(let x=-mhw+1.2;x<mhw-1;x+=2.8)if(R()<.6)s2Win(B,s2Back(T2),R,x,F+f*fh+.95,1.1,1.0,hd,{kind:'B',fr});
 s2Quad(B,T2([mhw+.01,F+.9,hd-.4]),T2([mhw+.01,F+.9,hd-.9]),T2([mhw+.01,F+1.6,hd-.9]),T2([mhw+.01,F+1.6,hd-.4]),[1,1,1],s2UV('meter'),[1,0,0]);
 s2Box(B,T2,mhw-.07,F,hd-.12,mhw+.02,ht,hd-.03,s2c('#8e9296'),'white',{top:false});if(!shop)s2AC(B,T2,mhw+.25,-.3,F,true);
 // 農舍的倉庫：浪板牆、金屬屋頂、大拉門
 if(farm){const x0=w/2-3.2,x1=w/2,z0=-hd+.2,z1=hd-.4,sh2=3.0,mc=s2c(s2Pick(R,['#c8ccd0','#a8b4bc','#b8b0a0','#9aa8a0']));s2Box(B,T,x0,-1,z0,x1,sh2,z1,mc,'wMet',{tw:2.2,top:false,front:'shut'});
  s2Gable(B,T,x0,x1,z0,z1,sh2,.55,.35,s2c(s2Pick(R,S2_ROOF.met)),'rMet',mc,'wMet',{fascia:s2c('#6a6e72')});
  if(U)for(let k=0;k<2;k++)s2Trunk(B,[T([x1-.6-k*.7,0,z1+.6]),T([x1-.6-k*.7,.9,z1+.6])],.3,.3,8,s2c(k?'#3a5a8a':'#8a3a2a'),'white');}
 // 院子：圍牆／生垣、門柱、盆栽、腳踏車
 if(yd>.8){const st=o.style||(farm?(R()<.5?'hedge':'none'):s2Pick(R,['block','block','hedge','wood','hedge']));const gaps=(o.cars||[]).map(c=>[c[0]-1.6,c[0]+1.6]);if(st!=='none')s2Fence(B,T,R,-hw-.5,hw+.5,hd+yd,st,{gate:dx+mx,gaps,hc:o.aut&&R()<.3?'#7a8a3c':'#4f8034'});
  if(U&&!farm){for(let i=0,n=2+(R()*3|0);i<n;i++)s2Pot(B,T,R,dx+mx+(i%2?1:-1)*(.85+(i>>1)*.45),hd+.35+R()*.3,1);if(R()<.4)s2Bike(B,T,dx+mx+(dx>0?-2.0:2.0),hd+.6,0);}}}
/* ---------- 區塊、放置 ---------- */
function s2Chunk(s){const k=Math.floor(s/S2.CH);let b=S2.ch.get(k);if(!b)S2.ch.set(k,b={k,B:s2B()});return b.B;}
function s2Rng(C){const h=(Math.imul(Math.round(C.x*13.7)|0,73856093)^Math.imul(Math.round(C.z*13.7)|0,19349663)^Math.imul(S2.lv.key.length,83492791))>>>0;return rng(h);}
// 把一份樹的幾何（遠景版）烤進區塊（V21 杉林、灌木：不再是錐形）
function s2Bake(B,T,g,x,z,sc,yaw,tint){const P=g.attributes.position.array,N=g.attributes.normal.array,Cc=g.attributes.color.array,Uv=g.attributes.uv.array,c=Math.cos(yaw),s=Math.sin(yaw);
 for(let i=0,n=P.length/3;i<n;i++){const px=P[i*3]*sc,py=P[i*3+1]*sc,pz=P[i*3+2]*sc,lx=x+px*c-pz*s,lz=z+px*s+pz*c,w=T([lx,py,lz]);
  const nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],o=T([lx+nx*c-nz*s,py+ny,lz+nx*s+nz*c]);B.P.push(w[0],w[1],w[2]);B.N.push(o[0]-w[0],o[1]-w[1],o[2]-w[2]);
  B.C.push(Cc[i*3]*tint[0],Cc[i*3+1]*tint[1],Cc[i*3+2]*tint[2]);B.U.push(Uv[i*2],Uv[i*2+1]);}}
function s2Bush(B,T,R,x,z,k,col){const c=col?s2c(col):s2c(s2Pick(R,['#4f7e34','#5a8a3a','#3f6e2e','#6a8f3e'])),y=.9*k;s2Core(B,x,y*.8,z,1.1*k,.7*k,1.0*k,s2k(c,.6),R);
 s2Lobe(B,R,[x,y,z],[1.35*k,.9*k,1.25*k],S2.lvl>=2?14:9,['leafB','leafA'],s2k(c,1.25),s2k(c,.65),1.0*k,{up:.3});}
function s2BushAt(C,x,z,k,col){const B=s2Chunk(C.s2s),R=s2Rng({x:C.x+x,z:C.z+z}),L=s2B();s2Bush(L,S2_ID,R,x,z,k,col);for(let i=0;i<L.P.length;i+=3){const w=C.T([L.P[i],L.P[i+1],L.P[i+2]]),o=C.T([L.P[i]+L.N[i],L.P[i+1]+L.N[i+1],L.P[i+2]+L.N[i+2]]);
  B.P.push(w[0],w[1],w[2]);B.N.push(o[0]-w[0],o[1]-w[1],o[2]-w[2]);}B.C.push(...L.C);B.U.push(...L.U);}
function s2Paddy(C,w,dp,sea){const B=s2Chunk(C.s2s),T=C.T,aut=sea===2,rid=s2c(aut?'#8a7a4a':'#6a7a3a'),R=s2Rng(C);
 s2Face(B,T,[-w/2+.35,aut?.42:.12,dp/2-.35],[1,0,0],[0,0,-1],w-.7,dp-.7,[1,1,1],aut?'padA':'padS',4,4);
 if(aut)for(const[o,ex,L]of[[[-w/2+.35,0,dp/2-.35],[1,0,0],w-.7],[[w/2-.35,0,-dp/2+.35],[-1,0,0],w-.7],[[-w/2+.35,0,-dp/2+.35],[0,0,1],dp-.7],[[w/2-.35,0,dp/2-.35],[0,0,-1],dp-.7]])s2Face(B,T,o,ex,[0,1,0],L,.42,s2c('#c8a858'),'padA',4,0);
 for(const[x0,z0,x1,z1]of[[-w/2,-dp/2,w/2,-dp/2+.35],[-w/2,dp/2-.35,w/2,dp/2],[-w/2,-dp/2,-w/2+.35,dp/2],[w/2-.35,-dp/2,w/2,dp/2]])s2Box(B,T,x0,-.2,z0,x1,.28,z1,rid,'hedge',{tw:2,th:2,sh:y=>.7+.3*clamp(y+.2,0,1)});}
function s2HouseAt(C,kind,w,dp,fl,o2){const lv=S2.lv,B=s2Chunk(C.s2s),R=s2Rng(C),ad=Math.abs(C.s2d),front=ad-dp/2,oki=lv.key==='okinawa'||lv._reg23==='okinawa',aut=v21sSeason(lv)===2;
 let k=kind;const rural=front>13&&!lv.town&&['kyushu','hwy','rain','fuji'].includes(lv.key);
 if(o2&&o2.force)k=o2.force;else if(kind==='jp'){const r=R();k=rural&&r<.3?'farm':(!rural&&r<.1)?'shop':(!rural&&fl>=2&&r<.2)?'apart':'jp';}
 else if(kind==='flat'&&!oki){k=front<13&&R()<.35?'shop':'apart';}
 const yard=clamp(front-6.9,0,3.2);s2House(B,C.T,R,k,w,dp,fl,{yard,oki,aut,cars:(S2.cars||[]).slice(),trad:o2&&o2.trad});S2.cars=[];
 if(S2.walk&&front<12.5&&front>7.2){const side=Math.sign(C.s2d)||1;s2Walk(C,C.s2s-w/2-1.2,C.s2s+w/2+1.2,side);}}
/* ---------- 乾跑：原本的函式照樣執行（亂數照樣消耗、配置不變），但寫到丟棄的緩衝 ---------- */
// 乾跑的 C 保留 s（hqOpen／hqYard 等依 s 走的分支和真的一樣 → 亂數消耗完全一樣），只把緩衝換成丟棄的；hqBuf 看到 s2dry 就回傳丟棄的緩衝
{const _b=hqBuf;hqBuf=function(C,p){if(C&&C.s2dry)return{T:C.TB,L:C.L9};return _b.apply(this,arguments);};}
function s2Dry(C,f){const D=Object.assign({},C,{s2dry:true,TB:[],L9:[],L:[],E:[],W:[]});if(!S2.dry){S2.realC=C;S2.dryD=D;S2.cars=[];}S2.dry++;try{f(D);}finally{S2.dry--;if(!S2.dry){S2.realC=null;S2.dryD=null;}}}
// 乾跑裡原本院子停的車（hqCar）照樣畫進真的區塊（同位置、同車款、同顏色，亂數一樣）；記下位置給新院子的圍牆留開口
{const _h=hqCar;hqCar=function(C,B,x,z,yaw,R,kind){if(!S2.dry||!S2.realC||S2.realC.s==null)return _h.apply(this,arguments);const rc=S2.realC,q=hqBuf(Object.assign({},C,{s:rc.s,prio:rc.prio,TB:rc.TB,L9:rc.L9}),1);
  if(C===S2.dryD)S2.cars.push([x,z]);S2.cnt.car=(S2.cnt.car||0)+1;return _h.call(this,C,q.L,x,z,yaw,R,kind);};}
const s2Use=C=>S2.on&&!S2.dry&&C&&C.s2s!=null&&S2.ch;
{const _p=v21sProp;v21sProp=function(s,d,prio,fn,yaw){if(!S2.on)return _p.apply(this,arguments);return _p.call(this,s,d,prio,C=>{C.s2s=s;C.s2d=d;return fn(C);},yaw);};}
{const _h=V21P.house;V21P.house=function(C,R,kind,w,dp,fl,sea){if(!s2Use(C))return _h.apply(this,arguments);const a=[...arguments];s2Dry(C,D=>{a[0]=D;_h.apply(this,a);});s2HouseAt(C,kind,w,dp,fl);};}
{const _f=f24House;f24House=function(C,R,w,dp,fl,o){if(!s2Use(C))return _f.apply(this,arguments);const a=[...arguments];s2Dry(C,D=>{a[0]=D;_f.apply(this,a);});s2HouseAt(C,o&&o.oki?'oki':'jp',w,dp,fl);};}
{const _f=f24Shop;f24Shop=function(C,R,w,dp,fl){if(!s2Use(C))return _f.apply(this,arguments);const a=[...arguments];s2Dry(C,D=>{a[0]=D;_f.apply(this,a);});s2House(s2Chunk(C.s2s),C.T,s2Rng(C),'shop',w,dp,Math.max(2,fl),{yard:clamp(Math.abs(C.s2d)-dp/2-6.9,0,3.2),oki:S2.lv.key==='okinawa'});};}
{const _f=f24Apart;f24Apart=function(C,R,w,dp,fl){if(!s2Use(C))return _f.apply(this,arguments);const a=[...arguments];s2Dry(C,D=>{a[0]=D;_f.apply(this,a);});s2House(s2Chunk(C.s2s),C.T,s2Rng(C),'apart',w,dp,fl,{});};}
// 市區前排商店街（v25ArcShop／v25Apart）、住宅（v25House）、民家（v25Minka）：比對後原本的 v25 版本比較真（騎樓、三層樓、一樓雨遮），維持原樣不換
// 路邊的自動販賣機（V21P.vend；F24 版是頂點色方塊）→ 有正面貼圖的販賣機（展示格、按鈕、投幣口、燈箱，夜間發光）＋回收箱
{const _v=V21P.vend;V21P.vend=function(C,R,x,z,n){if(!s2Use(C))return _v.apply(this,arguments);const a=[...arguments];s2Dry(C,D=>{a[0]=D;_v.apply(this,a);});const B=s2Chunk(C.s2s),Q=s2Rng(C),T=C.T;n=n||1;
  for(let i=0;i<n;i++){const xx=x-i*1.0,vb=Q()<.6;s2Box(B,T,xx-.46,-.4,z-.36,xx+.46,1.83,z+.36,s2c(vb?'#eeeeea':'#2d5fa8'),'white',{front:vb?'vendW':'vendB',fcol:[1,1,1]});s2Box(B,T,xx-.48,1.83,z-.38,xx+.48,1.9,z+.38,s2c('#8a8e92'),'white');}
  s2Trunk(B,[T([x+.75,-.3,z+.1]),T([x+.75,.85,z+.1])],.24,.24,8,s2c('#3a6a9a'),'white');S2.cnt.vend=(S2.cnt.vend||0)+n;};}
{const _p=V21P.paddy;V21P.paddy=function(C,R,w,dp,sea){if(!s2Use(C))return _p.apply(this,arguments);const a=[...arguments];s2Dry(C,D=>{a[0]=D;_p.apply(this,a);});s2Paddy(C,w,dp,sea);S2.cnt.paddy=(S2.cnt.paddy||0)+1;};}
{const _c=V21P.cedar;V21P.cedar=function(C,R,x,z,k){if(!s2Use(C))return _c.apply(this,arguments);const a=[...arguments];s2Dry(C,D=>{a[0]=D;_c.apply(this,a);});const r=s2Rng({x:C.x+x*3.1,z:C.z+z*2.7}),sp=S2.lv.key==='fuji'&&r()<.5?'larch':'cedar';
  s2Bake(s2Chunk(C.s2s),C.T,s2TreeGeo(sp).lo,x,z,(k||1)*(1.05+r()*.3),r()*6.28,s2k([1,1,1],.9+r()*.2));S2.cnt.cedar=(S2.cnt.cedar||0)+1;};}
{const _b=V21P.bush;V21P.bush=function(C,R,x,z,k,col){if(!s2Use(C))return _b.apply(this,arguments);const a=[...arguments];s2Dry(C,D=>{a[0]=D;_b.apply(this,a);});s2BushAt(C,x,z,k||1,col);S2.cnt.bush=(S2.cnt.bush||0)+1;};}
/* ---------- 樹：F24 路線樹每幀依畫質換外觀；HQ 街景樹（R2）建關時換；一般駕駛關卡把 VIS4 樹換成同位置的新樹 ---------- */
function s2SpMap(sp){const lv=S2.lv||L,aut=lv&&v21sSeason(lv)===2,town=lv&&lv.town;if(sp==='broad')return town?'street':aut?'broadA':'broad';if(sp==='cedar'&&town)return'hinoki';return S2_SP[sp]?sp:'broad';}
function s2TagF24(){for(const im of F24.trees.ims){const u=im.userData;if(u.s2sp)continue;const G=F24.trees.geo;for(const sp in G)if(G[sp].hi===u.f24.hi){u.s2sp=s2SpMap(sp);break;}u.s2m0=im.material;}}
function s2F24Frame(){const T=F24.trees;if(!T.ims.length)return;const on=S2.elig&&hqLevel()>=1&&S2.world===world;
 for(const im of T.ims){const u=im.userData;if(!u.s2sp)continue;
  if(on){const G=s2TreeGeo(u.s2sp),want=im.geometry===u.f24.lo?G.lo:im.geometry===u.f24.hi?G.hi:im.geometry;if(im.geometry!==want)im.geometry=want;if(im.material!==S2.tmat){im.material=s2TreeMat();im.customDepthMaterial=s2TreeDepth();}}
  else{if(im.material!==u.s2m0){im.material=u.s2m0;im.customDepthMaterial=undefined;}const G=S2.geo[u.s2sp];if(G){if(im.geometry===G.hi)im.geometry=u.f24.hi;else if(im.geometry===G.lo)im.geometry=u.f24.lo;}}}}
{const _g=hqTreeGeo;hqTreeGeo=function(sp){if(S2.on)return s2TreeGeo(s2SpMap(sp));return _g.apply(this,arguments);};
 const _m=hqTreeMat;hqTreeMat=function(){if(S2.on)return s2TreeMat();return _m.apply(this,arguments);};}
// 新樹的 InstancedMesh：每 300 m × 樹種一個（不放進 treeIMs；自己做視錐＋距離剔除、遠近換幾何、畫質開關）
function s2MakeIMs(inst){const R=rng(31300+inst.length),M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),E=new THREE.Euler(),Cc=new THREE.Color();
 const groups=new Map();let hint=0;for(const t of inst){const lc=locate(t.x,t.z,hint);hint=lc.i;const ck=Math.floor(lc.s/300)+':'+t.sp;let a=groups.get(ck);if(!a)groups.set(ck,a=[]);a.push(t);}
 const mat=s2TreeMat();let n=0;
 for(const[ck,a]of groups){const sp=ck.split(':')[1],G=s2TreeGeo(sp),im=new THREE.InstancedMesh(G.hi,mat,a.length),box=new THREE.Box3();let ms=1;
  a.forEach((t,i)=>{const k=t.sc*(.94+R()*.12);E.set((R()-.5)*.06,R()*6.28,(R()-.5)*.06);Q.setFromEuler(E);P.set(t.x,t.y,t.z);S.setScalar(k);M.compose(P,Q,S);im.setMatrixAt(i,M);
   const v=.86+R()*.28,w=(R()-.5)*.12;im.setColorAt(i,Cc.setRGB(v*(1+w),v,v*(1-w*.5)));box.expandByPoint(P);ms=Math.max(ms,k);});
  const sph=box.getBoundingSphere(new THREE.Sphere());sph.radius+=8*ms;im.frustumCulled=false;im.visible=false;im.count=0;im.castShadow=false;im.customDepthMaterial=s2TreeDepth();im.userData.s2t={hi:G.hi,lo:G.lo,sph,full:a.length,sp};im.userData.g8=true;
  world.add(im);S2.gims.push(im);n+=a.length;}
 return n;}
const s2Pk=(R,list)=>{let r=R(),acc=0;for(const[k,w]of list){acc+=w;if(r<acc)return k;}return list[list.length-1][0];};
// 一般駕駛關卡（高速公路、雨天）：原本的 VIS4 樹（同一批 instance 的位置與大小）→ 新樹種；原本的留著（高畫質時從場景拿掉，標準畫質放回去）
function s2G19Swap(lv){const R=rng(31300+lv.key.length*17),M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3();const seen=new Set(),inst=[],old=[];
 const CON=[['cedar',.55],['hinoki',.45]],BRD=lv.town?[['street',.6],['camphor',.2],['broad',.2]]:[['broad',.45],['camphor',.25],['hinoki',.15],['cedar',.15]];
 for(const im of treeIMs){const u=im.userData;if(u.f24||u.r2t||!im.parent)continue;const g=u.visHi||im.geometry,pa=g.attributes.position;if(!pa)continue;
  const con=pa===TREE_GEO.attributes.position,crown=typeof BIRCH_CROWN!=='undefined'&&pa===BIRCH_CROWN.attributes.position,trunk=typeof BIRCH_TRUNK!=='undefined'&&pa===BIRCH_TRUNK.attributes.position;if(!con&&!crown&&!trunk)continue;
  const n=u.full||im.instanceMatrix.count;for(let i=0;i<n;i++){im.getMatrixAt(i,M);if(M.elements[0]===0&&M.elements[5]===0)continue;M.decompose(P,Q,S);const key=Math.round(P.x*2)+','+Math.round(P.z*2);if(seen.has(key))continue;seen.add(key);
   if(S.y<.45)continue;inst.push({x:P.x,y:P.y-.1,z:P.z,sc:clamp(S.y,.6,1.5),sp:s2Pk(R,con?CON:BRD)});}old.push(im);}
 if(!inst.length)return 0;S2.swOld.push(...old);return s2MakeIMs(inst);}
// 路線關卡另外種的樹（v19：沖繩的椰子、九州山路的楓／闊葉樹）：換成新樹；原本的 instance 在高畫質時縮成 0（保留一份原本的矩陣，標準畫質還原）
function s2V19Swap(lv){const oki=lv.key==='okinawa'||lv._reg23==='okinawa',aut=v21sSeason(lv)===2,R=rng(31900+lv.key.length*13),M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3();
 const inst=[],done=new Set(),ims=world.children.filter(o=>o.isInstancedMesh&&o.userData.v19&&o.geometry.attributes.vtp&&(o.material===MAT.tree||o.material===MAT.birch||o.material===MAT.twig));
 const map=(sp,isCon)=>{if(isCon){if(sp<4.5)return s2Pk(R,[['cedar',.6],['hinoki',.4]]);if(sp<5.5)return oki?s2Pk(R,[['fukugi',.5],['banyan',.5]]):'camphor';if(sp<6.5)return aut?'maple':'broad';if(sp<7.5)return'palm';return null;}
  if(sp>13.5&&sp<14.5)return'palm';if(sp>9.5&&sp<16.5)return aut?(R()<.55?'maple':'broadA'):'broad';return null;};
 const key=(x,z)=>Math.round(x*4)+','+Math.round(z*4);
 for(const im of ims){if(im.material===MAT.twig)continue;const A=im.geometry.attributes.vtp.array,isCon=im.material===MAT.tree,arr=im.instanceMatrix.array,orig=arr.slice(),mod=arr.slice();let ch=0;
  for(let i=0;i<im.count;i++){const sp=A[i*4],to=map(sp,isCon);if(!to)continue;im.getMatrixAt(i,M);if(M.elements[0]===0&&M.elements[5]===0)continue;M.decompose(P,Q,S);
   inst.push({x:P.x,y:P.y-.05,z:P.z,sc:clamp(S.x,.6,1.5),sp:to});done.add(key(P.x,P.z));mod.fill(0,i*16,i*16+16);ch++;}
  if(ch)S2.swV19.push({im,orig,mod,all:ch>=im.count});}
 for(const im of ims){if(im.material!==MAT.twig)continue;const A=im.geometry.attributes.vtp.array,arr=im.instanceMatrix.array,orig=arr.slice(),mod=arr.slice();let ch=0;
  for(let i=0;i<im.count;i++){const sp=A[i*4];if(sp>16.5)continue;im.getMatrixAt(i,M);M.decompose(P,Q,S);if(!done.has(key(P.x,P.z)))continue;mod.fill(0,i*16,i*16+16);ch++;}
  if(ch)S2.swV19.push({im,orig,mod,all:ch>=im.count});}
 return inst.length?s2MakeIMs(inst):0;}
function s2SwapApply(on){S2.swOn=on;for(const im of S2.swOld){if(on){if(im.parent)im.parent.remove(im);}else if(!im.parent&&S2.world===world&&world)world.add(im);}
 for(const q of S2.swV19){q.im.instanceMatrix.array.set(on?q.mod:q.orig);q.im.instanceMatrix.needsUpdate=true;if(q.all)q.im.visible=!on;}if(!on)for(const im of S2.gims)im.visible=false;}   // 整批都換掉的原本 IM（q.all）直接不畫，少一個 draw call
const _s2Fr=new THREE.Frustum(),_s2PM=new THREE.Matrix4(),_s2IV=new THREE.Matrix4();
function s2TreeFrame(){if(!S2.gims.length)return;const on=S2.elig&&hqLevel()>=1&&S2.world===world;if(on!==S2.swOn)s2SwapApply(on);if(!on)return;
 const c=camera.position,lim=QL.lvl>=2?70:(S2.lvl>=2?115:90),far=QL.lvl>=3?260:QL.lvl>=2?340:460,qt=(typeof QL!=='undefined'&&QL.trees)||1;
 camera.updateMatrixWorld();_s2IV.copy(camera.matrixWorld).invert();_s2PM.multiplyMatrices(camera.projectionMatrix,_s2IV);_s2Fr.setFromProjectionMatrix(_s2PM);
 for(const im of S2.gims){const u=im.userData.s2t,bs=u.sph,d=Math.hypot(bs.center.x-c.x,bs.center.z-c.z)-bs.radius;im.visible=d<far&&_s2Fr.intersectsSphere(bs);if(!im.visible)continue;
  const want=d+bs.radius*.4>lim?u.lo:u.hi;if(im.geometry!==want)im.geometry=want;const n=Math.round(u.full*qt);if(im.count!==n)im.count=n;}}
// 路線的市區方塊樓（visCityBuildings；富士等沒有 R2 改建的關卡）→ 公寓／商店（同位置、同大小）
function s2Frame2(s,d,y0){const p=posAt(s,d),side=d>=0?1:-1,lx=Math.cos(p.h),lz=-Math.sin(p.h),Zx=-side*lx,Zz=-side*lz,Xx=Zz,Xz=-Zx;return{T:a=>[p.x+a[0]*Xx+a[2]*Zx,y0+a[1],p.z+a[0]*Xz+a[2]*Zz],x:p.x,z:p.z,s2s:s,s2d:d};}
{const _cb=visCityBuildings;visCityBuildings=function(lv){if(!S2.on||!S2.ch||!world||(typeof v25Want==='function'&&v25Want(S2.lv)))return _cb.apply(this,arguments);   // V25／R2 有的關卡（沖繩、九州）由 R2 改建，不重複
  const sites=(VIS2.siteList||[]).slice(),n0=world.children.length,r=_cb.apply(this,arguments);for(const o of world.children.slice(n0)){world.remove(o);if(o.geometry)o.geometry.dispose();}
  const K=(S2.lv&&S2.lv.blockK)||1;let n=0;
  for(const b of v25CityList(lv,sites)){const h=Math.max(5.6,b.h*K),fl=clamp(Math.round((h-.45)/2.85),2,4),w=Math.max(6,b.w-1),dp=Math.min(b.dep,12),C=s2Frame2(b.sc,b.sd*(b.off+dp/2),b.y0+.6),R=s2Rng(C);
   s2House(s2Chunk(b.sc),C.T,R,R()<.45?'shop':'apart',w,dp,fl,{yard:0,oki:S2.lv.key==='okinawa'});n++;}
  S2.cnt.block=(S2.cnt.block||0)+n;return r;};}
// 原本的低面數葉團（f24Blob／hqBlob：灌木、庭木、生垣頂）→ 葉片卡＋暗內核
function s2Blob(C,x,y,z,rx,ry,rz,col){const B=s2Chunk(C.s2s),R=s2Rng({x:C.x+x*7.1+y,z:C.z+z*5.3}),L0=s2B(),c=col.length===3?col:[col[0],col[1],col[2]];
 s2Core(L0,x,y,z,rx*.72,ry*.72,rz*.72,s2k(c,.62),R);if(Math.max(rx,rz)>.3){const n=clamp(Math.round((S2.lvl>=2?5:3.2)*rx*rz+2),3,16);s2Lobe(L0,R,[x,y,z],[rx,ry,rz],n,['leafB','leafA'],s2k(c,1.3),s2k(c,.7),clamp(Math.max(rx,rz)*.9,.4,1.4),{up:.3});}
 for(let i=0;i<L0.P.length;i+=3){const w=C.T([L0.P[i],L0.P[i+1],L0.P[i+2]]),o=C.T([L0.P[i]+L0.N[i],L0.P[i+1]+L0.N[i+1],L0.P[i+2]+L0.N[i+2]]);B.P.push(w[0],w[1],w[2]);B.N.push(o[0]-w[0],o[1]-w[1],o[2]-w[2]);}
 for(const v of L0.C)B.C.push(v);for(const v of L0.U)B.U.push(v);S2.cnt.blob=(S2.cnt.blob||0)+1;}
{const _b=f24Blob;f24Blob=function(C,B,x,y,z,rx,ry,rz,col,sd){if(!s2Use(C))return _b.apply(this,arguments);s2Blob(C,x,y,z,rx,ry,rz,col);};}
{const _b=hqBlob;hqBlob=function(C,B,x,y,z,rx,ry,rz,col,sd){if(!s2Use(C))return _b.apply(this,arguments);s2Blob(C,x,y,z,rx,ry,rz,col);};}
/* ---------- 建網格、每幀 ---------- */
function s2Clear(){for(const m of S2.meshes){if(m.parent)m.parent.remove(m);m.geometry.dispose();}S2.meshes.length=0;for(const im of S2.gims){if(im.parent)im.parent.remove(im);im.dispose();}S2.gims.length=0;S2.swOld.length=0;S2.swV19.length=0;S2.swOn=null;S2.grp=null;S2.ch=null;S2.stats=null;S2.lastS=-1e9;}
function s2Begin(lv){s2Clear();S2.lv=lv;S2.elig=!!(lv&&typeof v21sOn==='function'&&v21sOn(lv)&&!lv.quiz&&!lv.pad);S2.on=s2Want(lv);S2.lvl=S2.on?hqLevel():0;S2.cnt={};S2.t0=performance.now();
 S2.walk=S2.on&&!!(lv.key==='fuji'||lv.key==='okinawa'||lv.key==='rain'||lv.key==='kyushu');if(S2.on){S2.ch=new Map();s2Tex();}}
function s2End(lv){return s2NR(()=>s2End0(lv));}
function s2End0(lv){S2.world=world;if(!S2.elig||!world)return;try{s2TagF24();}catch(e){}if(!S2.on){S2.ch=null;return;}
 const grp=new THREE.Group();grp.name='s2';grp.userData.s2=1;grp.userData.g8=true;let tris=0;const mat=s2Mat();
 for(const c of S2.ch.values()){const B=c.B;if(!B.P.length)continue;const g=s2Geo(B);g.userData.shared=false;g.computeBoundingBox();const m=new THREE.Mesh(g,mat);m.matrixAutoUpdate=false;m.updateMatrix();m.userData.s2={s0:c.k*S2.CH,s1:(c.k+1)*S2.CH};
  m.castShadow=false;m.receiveShadow=true;grp.add(m);S2.meshes.push(m);   // 收車影（[1.3-SHADOW] 真陰影落在新房子前的地磚上不會被切掉）
 tris+=B.P.length/9;}
 S2.ch=null;let gt=0;try{gt=lv.v19?s2V19Swap(lv):s2G19Swap(lv);}catch(e){__elog(e,'1.3 street2 trees');console.error(e);}S2.swOn=null;
 if(S2.meshes.length)world.add(grp);S2.grp=grp;
 S2.stats={meshes:S2.meshes.length,tris:Math.round(tris),cnt:S2.cnt,swapTrees:gt,treeIMs:S2.gims.length,f24:F24.trees.ims.filter(m=>m.userData.s2sp&&!m.userData.s2own).length,ms:+(performance.now()-S2.t0).toFixed(1),lvl:S2.lvl};}
function s2Frame(){S2.t.value=(typeof VIS!=='undefined'&&VIS.t)||0;s2F24Frame();s2TreeFrame();if(!S2.meshes.length||S2.world!==world)return;
 const k=(TOD&&TOD.key)||'day',P=TOD.P||{};S2.mat.emissiveIntensity=k==='night'?1:k==='dusk'?.7:k==='dawn'?.45:(P.head>0?.3:0);
 const s=sim.s;if(Math.abs(s-S2.lastS)<5)return;S2.lastS=s;const s0=s-S2.BACK,s1=s+S2.AHEAD;for(const m of S2.meshes){const u=m.userData.s2;m.visible=u.s1>s0&&u.s0<s1;}}
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{
 const _bw=buildWorld;buildWorld=function(lv){try{s2Begin(lv);}catch(e){S2.on=false;}let r;try{r=_bw.apply(this,arguments);}finally{try{s2End(lv);}catch(e){__elog(e,'1.3 street2');console.error(e);s2Clear();}S2.on=false;S2.dry=0;}return r;};
 const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{s2Frame();}catch(e){if(!S2.err){S2.err=1;__elog(e,'1.3 street2 frame');console.error(e);}}return r;};})));
// N5 換關掃描：房子區塊不掃（同原本 V21 的房子：不登記碰撞）；F24 路線樹用原本的幾何掃（碰撞與原本完全一樣）
{const _sb=n5StatBuild;n5StatBuild=function(){const g=S2.grp,v=g&&g.visible,sw=[],so=S2.swOn;if(g)g.visible=false;
  try{for(const im of F24.trees.ims){const u=im.userData;if(!u.s2sp||!u.f24)continue;sw.push([im,im.geometry]);im.geometry=u.f24.hi;}if(so)s2SwapApply(false);}catch(e){}
  try{return _sb.apply(this,arguments);}finally{if(g)g.visible=v;for(const[im,geo]of sw)im.geometry=geo;if(so)s2SwapApply(true);}};}
try{Object.assign(window.__dojo||{},{S2,s2TreeGeo});}catch(e){}
/* ===== [1.3-STREET2] end ===== */
