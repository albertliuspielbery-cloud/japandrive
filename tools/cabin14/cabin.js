/* ===== [1.4-CABIN] 原型：每台車自己的高畫質車內（設計稿，在遊戲 IIFE 裡 eval，不改 index.html） =====
   原本：高畫質／極高的車內（HQC.ck，hq2CkBuild）12 台一般車共用同一套；標準畫質是 v24 的 8 個家族（F24）。
   這裡：高畫質以上每台車用自己的規格 CK14_SPEC 建一套車內（儀表板形狀、儀表、方向盤、中控螢幕、排檔、A 柱與三角窗、配色材質、擋風玻璃角度），
   換車時只留目前這台（舊的釋放），導航畫布、儀表畫布、雨刷、後照鏡材質全部共用。材質沿用 hq2CkMat（一個 Phong，頂點屬性 mt 分材質），draw call 跟原本差不多。
   流星／北辰（[1.3-CARS] 的 FCK）本來就有自己的車內，不動。
   座標：鏡頭空間（駕駛眼睛＝原點，x 右、y 上、-z 往前），車子中線 x＝-.37（右駕）。 */
window.__ck14n=(window.__ck14n||0)+1;   // 原型：載入次數（截圖腳本檢查用）
const CK14={C:null,nav:null,ct:null,hud:null,wipG:null,wipG0:null,mir:null,err:0,glassK:''};
const CK_CX=-.37;
// 每台車的規格（gB/gZ 擋風玻璃下緣、tY/tZ 上緣；pR/pL A 柱 x；qw 三角窗；dY/dZ 儀表板前緣；face/fZ 膝部；eye 座椅高度＝眼睛上下）
const CK14_SPEC={
 kei:{gB:-.31,gZ:-1.02,tY:.39,tZ:-.53,pR:.32,pL:-1.06,pw:.1,qw:.2,dY:-.31,dZ:-.7,face:-.63,fZ:-.6,lip:.035,tier:1,
  meter:'center',wheel:{sp:3,r:.178,t:.018,pad:'round'},wb:[-.4,-.5,-.4],scr:{k:'inDash',w:.155,h:.09},shift:'dash',eye:-.08,
  c:{top:'#55544f',top2:'#4a4945',face:'#d8d2c4',trim:'#b9b2a2',low:'#cfc8b8',pil:'#cfc9bc',head:'#d4cfc4',door:'#cdc6b6',door2:'#5a5955',arm:'#bfb8a8',acc:'#7fc4e8'},
  mt:{top:0,face:0,low:0,pil:5},ex:['tray','cup'],theme:'white'},
 aqua:{gB:-.25,gZ:-1.1,tY:.28,tZ:-.4,pR:.35,pL:-1.09,pw:.09,qw:0,dY:-.26,dZ:-.66,face:-.6,fZ:-.6,lip:.03,
  meter:'tft',wheel:{sp:3,r:.18,t:.019,pad:'round',sil:1},wb:[-.39,-.5,-.38],scr:{k:'float',w:.23,h:.13},shift:'dial',eye:-.02,
  c:{top:'#2b2d31',top2:'#25272a',face:'#4b5866',trim:'#8fb0cc',low:'#232427',pil:'#5e5d5a',head:'#77736c',door:'#2a2c30',door2:'#4b5866',arm:'#3c3e43',acc:'#3fa9d8'},
  mt:{top:1,face:5,low:0,pil:5},ex:['ambient'],theme:'blue'},
 fit:{gB:-.27,gZ:-1.04,tY:.31,tZ:-.43,pR:.36,pL:-1.1,pw:.065,qw:.17,dY:-.272,dZ:-.63,face:-.57,fZ:-.6,lip:.02,flat:1,
  meter:'slim',wheel:{sp:2,r:.182,t:.02,pad:'oval'},wb:[-.39,-.5,-.38],scr:{k:'float',w:.2,h:.12},shift:'console',eye:0,
  c:{top:'#3a3b3e',top2:'#333437',face:'#cfccc6',trim:'#e6e4df',low:'#2e2f32',pil:'#bdb9b2',head:'#d6d2ca',door:'#3c3d40',door2:'#d4d1cb',arm:'#bdb9b2',acc:'#e8edf2'},
  mt:{top:0,face:5,low:0,pil:5},ex:['tray'],theme:'white'},
 yaris:{gB:-.3,gZ:-1.02,tY:.31,tZ:-.42,pR:.36,pL:-1.1,pw:.095,qw:0,dY:-.3,dZ:-.68,face:-.64,fZ:-.6,lip:.04,chunky:1,
  meter:'tfthood',wheel:{sp:3,r:.183,t:.021,pad:'round',dcut:1,acc:'#c8642a'},wb:[-.4,-.5,-.39],scr:{k:'tablet',w:.19,h:.11},shift:'console',eye:0,
  c:{top:'#25272a',top2:'#202225',face:'#303236',trim:'#c8642a',low:'#1e1f22',pil:'#2c2d30',head:'#5c5a55',door:'#26282b',door2:'#3a3c40',arm:'#3e4044',acc:'#ff8a3a'},
  mt:{top:0,face:0,low:0,pil:5},ex:['orange'],theme:'orange'},
 prius:{gB:-.22,gZ:-1.2,tY:.25,tZ:-.36,pR:.38,pL:-1.12,pw:.085,qw:0,dY:-.235,dZ:-.69,face:-.55,fZ:-.6,lip:.025,flat:1,
  meter:'top',hud:1,wheel:{sp:3,r:.175,t:.019,pad:'round',white:1},wb:[-.38,-.5,-.36],scr:{k:'wide',w:.28,h:.1},shift:'knob',eye:0,
  c:{top:'#1f2124',top2:'#1b1d20',face:'#2a2c30',trim:'#d8dce0',low:'#1c1d20',pil:'#2a2b2e',head:'#5a5852',door:'#25272b',door2:'#d8dce0',arm:'#3b3d42',acc:'#3fa9d8'},
  mt:{top:1,face:1,low:0,pil:5},ex:['ambient'],theme:'blue'},
 forester:{gB:-.31,gZ:-1.0,tY:.33,tZ:-.44,pR:.37,pL:-1.11,pw:.1,qw:.13,dY:-.31,dZ:-.67,face:-.64,fZ:-.6,lip:.045,chunky:1,
  meter:'sport',wheel:{sp:3,r:.185,t:.024,pad:'square',sil:1,acc:'#c43c32'},wb:[-.4,-.5,-.4],scr:{k:'portrait',w:.15,h:.2},shift:'console',eye:-.04,
  c:{top:'#232427',top2:'#1e1f22',face:'#2c2d31',trim:'#9aa0a6',low:'#1c1d20',pil:'#2a2b2e',head:'#4e4c48',door:'#26272b',door2:'#33353a',arm:'#3c3e43',acc:'#c43c32',st:'#c43c32'},
  mt:{top:1,face:1,low:0,pil:5},ex:['stitch'],theme:'red'},
 freed:{gB:-.33,gZ:-1.08,tY:.37,tZ:-.5,pR:.35,pL:-1.09,pw:.1,qw:.22,dY:-.33,dZ:-.7,face:-.64,fZ:-.6,lip:.03,tier:1,flat:1,
  meter:'slim',wheel:{sp:3,r:.183,t:.02,pad:'round'},wb:[-.4,-.5,-.4],scr:{k:'inDash',w:.2,h:.12},shift:'dash',eye:-.06,
  c:{top:'#4a4238',top2:'#423a31',face:'#c9b796',trim:'#8a6a48',low:'#5a4c3e',pil:'#d8ccb4',head:'#e0d8c8',door:'#d0c0a4',door2:'#7a6450',arm:'#b8a888',acc:'#e8a040'},
  mt:{top:0,face:5,low:0,pil:5},ex:['tray','cup'],theme:'amber'},
 sienta:{gB:-.32,gZ:-1.06,tY:.36,tZ:-.5,pR:.34,pL:-1.08,pw:.1,qw:.2,dY:-.32,dZ:-.69,face:-.62,fZ:-.6,lip:.06,
  meter:'round',wheel:{sp:2,r:.18,t:.02,pad:'round',white:1,acc:'#e07a2e'},wb:[-.4,-.5,-.4],scr:{k:'float',w:.23,h:.13},shift:'dash',eye:-.04,
  c:{top:'#5a5d61',top2:'#53565a',face:'#dadcde',trim:'#e07a2e',low:'#45484c',pil:'#d2d5d7',head:'#e6e4de',door:'#d2d5d7',door2:'#9ea2a6',arm:'#aeb2b6',acc:'#3fd0c0'},
  mt:{top:0,face:0,low:0,pil:5},ex:['roundvent','cup'],theme:'teal'},
 noah:{gB:-.35,gZ:-1.18,tY:.4,tZ:-.52,pR:.38,pL:-1.12,pw:.1,qw:.2,dY:-.35,dZ:-.72,face:-.66,fZ:-.6,lip:.035,
  meter:'wide',wheel:{sp:3,r:.183,t:.021,pad:'round',sil:1},wb:[-.41,-.5,-.42],scr:{k:'float',w:.25,h:.145},shift:'dash',eye:-.1,
  c:{top:'#16171a',top2:'#121315',face:'#1d1e21',trim:'#a2abb5',low:'#141517',pil:'#5a5852',head:'#6a6862',door:'#1c1d20',door2:'#2a2c30',arm:'#2e3034',acc:'#4a8fd6'},
  mt:{top:1,face:2,low:0,pil:5},ex:['chrome'],theme:'blue'},
 serena:{gB:-.35,gZ:-1.18,tY:.4,tZ:-.52,pR:.38,pL:-1.12,pw:.1,qw:.22,dY:-.34,dZ:-.71,face:-.65,fZ:-.6,lip:.04,
  meter:'integr',wheel:{sp:3,r:.186,t:.02,pad:'round',two:1},wb:[-.41,-.5,-.42],scr:{k:'integr'},shift:'button',eye:-.11,
  c:{top:'#7a756c',top2:'#6e6a62',face:'#e2ddd2',trim:'#4f7a66',low:'#8a847a',pil:'#ece8de',head:'#ece8de',door:'#d8d2c6',door2:'#9a9286',arm:'#c8c2b6',acc:'#5fd18a'},
  mt:{top:1,face:5,low:0,pil:5},ex:['cup'],theme:'green'},
 alphard:{gB:-.36,gZ:-1.22,tY:.42,tZ:-.54,pR:.42,pL:-1.16,pw:.095,qw:.22,dY:-.35,dZ:-.72,face:-.66,fZ:-.6,lip:.05,
  meter:'lux',hud:1,wheel:{sp:4,r:.186,t:.022,pad:'square',wood:1},wb:[-.41,-.5,-.42],scr:{k:'wide',w:.31,h:.12},shift:'dash',eye:-.1,
  c:{top:'#2a2622',top2:'#24201c',face:'#c9b394',trim:'#6b4426',low:'#3a2f26',pil:'#d8cdb8',head:'#e3dccd',door:'#c2ab8a',door2:'#8a6a4a',arm:'#b39b78',acc:'#e8b060'},
  mt:{top:1,face:1,low:1,pil:5},ex:['wood','clock','ambient'],theme:'amber'},
 hiace:{gB:-.38,gZ:-.85,tY:.44,tZ:-.62,pR:.36,pL:-1.12,pw:.08,qw:0,dY:-.38,dZ:-.6,face:-.66,fZ:-.56,lip:.015,van:1,flat:1,
  meter:'van',wheel:{sp:4,r:.2,t:.022,pad:'square',van:1},wb:[-.43,-.47,-.64],scr:{k:'portable',w:.15,h:.088},shift:'column',eye:-.18,
  c:{top:'#4b4d50',top2:'#45474a',face:'#6d6f72',trim:'#8b8e92',low:'#3f4144',pil:'#55575a',head:'#b8b6b0',door:'#7c7f83',door2:'#5d6064',arm:'#6a6d71',acc:'#6fe08a'},
  mt:{top:0,face:0,low:0,pil:0},ex:['radio','doc'],theme:'white'}};
// 座椅高度：疊加在 v24 家族的 eye 上（只動鏡頭）
for(const k in CK14_SPEC){const s=CK14_SPEC[k];if(typeof F24_CARX!=='undefined'){F24_CARX[k]=F24_CARX[k]||{};F24_CARX[k].eye14=s.eye;}}
{const _cc=visCockpitCam;visCockpitCam=function(){_cc.apply(this,arguments);try{if(!car)return;const S=CK14_SPEC[car.userData.type];if(!S||!S.eye)return;
 _ve.set(0,S.eye,0);car.userData.body.getWorldQuaternion(_vq);_ve.applyQuaternion(_vq);camera.position.add(_ve);camera.updateMatrixWorld();sky.position.copy(camera.position);}catch(e){if(CK14.err++<3)console.warn('[1.4-CABIN] eye',e);}};}

/* ---------- 共用畫布：儀表（640×240）、導航（480×280，[1.2-N1] 畫）、抬頭顯示（256×96） ---------- */
function ck14Shared(){if(CK14.nav)return;CK14.nav={c:hqCanvas(480,280,()=>{})};CK14.nav.g=CK14.nav.c.getContext('2d');CK14.nav.t=hqTex(CK14.nav.c);
 CK14.ct={c:hqCanvas(640,240,()=>{})};CK14.ct.g=CK14.ct.c.getContext('2d');CK14.ct.t=hqTex(CK14.ct.c);
 CK14.hud={c:hqCanvas(256,96,()=>{})};CK14.hud.g=CK14.hud.c.getContext('2d');CK14.hud.t=hqTex(CK14.hud.c);
 const bg=new CM.Buf(),bk=CM.lin('#0b0c0d'),BX=(w,h,d,x,y,z)=>CM.T(new THREE.BoxGeometry(w,h,d),x,y,z);bg.geo(BX(1,.018,.012,.5,0,0),bk);bg.geo(BX(.9,.007,.007,.45,.016,.012),CM.lin('#17181a'));bg.geo(BX(.04,.03,.012,.06,.008,.004),bk);
 CK14.wipG=bg.build();CK14.wipG.userData.shared=true;
 const mt=hqTex(hqCanvas(128,40,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#a9b9cc');gr.addColorStop(.55,'#d6dde4');gr.addColorStop(.6,'#5a5f66');gr.addColorStop(1,'#3a3d42');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#2b2f35';g.fillRect(w*.1,h*.35,w*.12,h*.3);g.fillRect(w*.72,h*.3,w*.16,h*.35);}));
 CK14.mir=new THREE.MeshBasicMaterial({map:mt,color:0xb8b8b8});(window.__hqMir=window.__hqMir||[]).push(CK14.mir);}
// 儀表樣式：畫在畫布左上的一塊（寬高比＝儀表面板），回傳指針圓心（面板座標 0–1）
const CK14_MET={tft:[.3,.105],slim:[.24,.07],tfthood:[.3,.11],top:[.2,.06],center:[.25,.085],round:[.17,.1],wide:[.31,.115],sport:[.38,.14],lux:[.38,.14],van:[.34,.12],integr:[.3,.11],twin:[.38,.1425]};
function ck14Reg(st){const[a,b]=CK14_MET[st]||[.38,.1425],asp=a/b;return asp>=640/240?[640,Math.round(640/asp)]:[Math.round(240*asp),240];}
function ck14Cluster(g,st,o,th){const[w,h]=ck14Reg(st),TH=F24_TH[th]||F24_TH.white,kmh=o.kmh,gear=o.gear;g.clearRect(0,0,640,240);
 const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#05070a');bg.addColorStop(1,'#0e1218');g.fillStyle=bg;g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';
 const F=(wt,px,fam)=>wt+' '+Math.round(px)+'px '+(fam||'"Barlow Condensed",Arial,sans-serif');
 const gears=(x,y,sz,sp)=>['P','R','N','D','B'].forEach((q,i)=>{const on=q===gear;g.fillStyle=on?'#ffffff':'#4d5a68';g.font=F(on?'800':'600',sz,'Arial,sans-serif');g.fillText(q,x+(i-2)*sp,y);});
 const ring=(cx,cy,r,a0,a1,k,col,lw)=>{g.lineCap='round';g.lineWidth=lw;g.strokeStyle='#1e2832';g.beginPath();g.arc(cx,cy,r,a0,a1);g.stroke();g.strokeStyle=col;g.beginPath();g.arc(cx,cy,r,a0,a0+(a1-a0)*clamp(k,0,1));g.stroke();};
 const dial=(cx,cy,r,maxV,step,big,lab,red,face,rim)=>{const A0=Math.PI*.75,A1=Math.PI*2.25;
  if(face){const rg=g.createRadialGradient(cx,cy,r*.1,cx,cy,r*1.05);rg.addColorStop(0,face[0]);rg.addColorStop(1,face[1]);g.fillStyle=rg;g.beginPath();g.arc(cx,cy,r*1.04,0,7);g.fill();}
  if(rim){g.strokeStyle=rim;g.lineWidth=Math.max(3,r*.05);g.beginPath();g.arc(cx,cy,r*1.03,0,7);g.stroke();}
  for(let v=0;v<=maxV+1e-6;v+=step){const a=A0+(A1-A0)*v/maxV,bg2=Math.abs(v/big-Math.round(v/big))<1e-6,r0=r*(bg2?.8:.88);g.strokeStyle=red&&v>=red?'#ff5b45':'#e8eef4';g.lineWidth=bg2?Math.max(3,r*.045):Math.max(1.5,r*.02);
   g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a)*r*.97,cy+Math.sin(a)*r*.97);g.stroke();
   if(bg2&&(maxV<=10||v%40===0)){g.fillStyle='#e6edf4';g.font=F('700',r*.2);g.fillText(String(v),cx+Math.cos(a)*r*.64,cy+Math.sin(a)*r*.64);}}
  g.fillStyle='#8aa0b4';g.font=F('500',r*.13,'Arial,sans-serif');g.fillText(lab,cx,cy+r*.45);};
 const ndl=[];
 if(st==='sport'){dial(w*.25,h*.52,h*.44,8,.5,1,'×1000 r/min',6.5,['#1c1d20','#0b0c0e'],'#9aa0a6');dial(w*.75,h*.52,h*.44,180,10,20,'km/h',0,['#1c1d20','#0b0c0e'],'#9aa0a6');
  g.fillStyle='#0a0d11';g.fillRect(w*.44,h*.2,w*.12,h*.6);g.fillStyle=TH.a;g.font=F('700',h*.2);g.fillText(String(kmh),w*.5,h*.38);g.fillStyle='#ffd23f';g.font=F('800',h*.15,'Arial,sans-serif');g.fillText(gear,w*.5,h*.62);
  g.fillStyle='#8fd4ff';g.font=F('600',h*.07,'Arial,sans-serif');g.fillText('AWD',w*.5,h*.76);ndl.push([.75,.52,.44],[.25,.52,.44]);}
 else if(st==='lux'){dial(w*.22,h*.52,h*.44,180,10,20,'km/h',0,['#2a2620','#0f0d0b'],'#d8c9a8');dial(w*.78,h*.52,h*.44,10,1,5,'POWER',0,['#2a2620','#0f0d0b'],'#d8c9a8');
  g.fillStyle='#0b0d10';g.fillRect(w*.38,h*.1,w*.24,h*.8);g.strokeStyle='#5a4a32';g.lineWidth=2;g.strokeRect(w*.38,h*.1,w*.24,h*.8);g.fillStyle='#f2ead8';g.font=F('700',h*.24);g.fillText(String(kmh),w*.5,h*.33);
  g.fillStyle='#a8977a';g.font=F('500',h*.07,'Arial,sans-serif');g.fillText('km/h',w*.5,h*.48);gears(w*.5,h*.8,h*.075,w*.04);ndl.push([.22,.52,.44],[.78,.52,.44]);}
 else if(st==='van'){dial(w*.36,h*.53,h*.44,180,10,20,'km/h',0,['#15181c','#0a0c0e'],'#3a3f46');
  const fx=w*.74,fy=h*.6,fr=h*.3;g.strokeStyle='#e8eef4';g.lineWidth=3;for(let i=0;i<=4;i++){const a=Math.PI*(1.2+.6*i/4);g.beginPath();g.moveTo(fx+Math.cos(a)*fr*.8,fy+Math.sin(a)*fr*.8);g.lineTo(fx+Math.cos(a)*fr,fy+Math.sin(a)*fr);g.stroke();}
  g.fillStyle='#e8eef4';g.font=F('700',h*.09);g.fillText('E',fx-fr*.85,fy+h*.02);g.fillText('F',fx+fr*.85,fy+h*.02);g.strokeStyle='#ff5a2a';g.lineWidth=4;const a=Math.PI*(1.2+.6*.72);g.beginPath();g.moveTo(fx,fy);g.lineTo(fx+Math.cos(a)*fr*.9,fy+Math.sin(a)*fr*.9);g.stroke();
  g.fillStyle='#2a2e34';g.beginPath();g.arc(fx,fy,fr*.12,0,7);g.fill();g.fillStyle='#0c1a10';g.fillRect(w*.6,h*.72,w*.28,h*.16);g.fillStyle='#8ff0a0';g.font=F('600',h*.1);g.fillText('ODO 48213',w*.74,h*.8);
  ndl.push([.36,.53,.44]);}
 else if(st==='tfthood'||st==='tft'||st==='wide'||st==='integr'){const wide=st==='wide'||st==='integr';
  if(wide){const cx=w*.5,cy=h*.56,r=h*.36;ring(cx,cy,r,Math.PI*.8,Math.PI*2.2,kmh/160,TH.hl,h*.06);g.fillStyle='#f2f6fa';g.font=F('700',h*.36);g.fillText(String(kmh),cx,cy-h*.02);g.fillStyle='#8aa0b4';g.font=F('500',h*.085,'Arial,sans-serif');g.fillText('km/h',cx,cy+h*.2);
   ring(w*.17,h*.56,h*.28,Math.PI*.8,Math.PI*2.2,.25+.5*(o.pw||0),'#3fbf74',h*.04);g.fillStyle='#c8d0d8';g.font=F('600',h*.09,'Arial,sans-serif');g.fillText('ECO',w*.17,h*.58);
   g.fillStyle='#16202b';g.fillRect(w*.72,h*.2,w*.22,h*.6);n1NavMidAt(g,w*.83,h*.5,w*.22,h);gears(w*.5,h*.1,h*.07,w*.035);}
  else{const cx=w*.5,cy=h*.58,r=h*.4;ring(cx,cy,r,Math.PI*.8,Math.PI*2.2,kmh/160,TH.hl,h*.07);g.fillStyle=TH.a;g.font=F('700',h*.38);g.fillText(String(kmh),cx,cy-h*.02);g.fillStyle='#8aa0b4';g.font=F('500',h*.09,'Arial,sans-serif');g.fillText('km/h',cx,cy+h*.22);
   g.fillStyle='#1c2531';g.fillRect(w*.04,h*.2,w*.22,h*.6);g.fillStyle='#5fd18a';g.font=F('600',h*.1,'Arial,sans-serif');g.fillText('READY',w*.15,h*.33);g.fillStyle=TH.hl;for(let i=0;i<5;i++)g.fillRect(w*.07+i*w*.034,h*.5,w*.024,h*.18*(i<3?1:.4));
   g.fillStyle='#1c2531';g.fillRect(w*.74,h*.2,w*.22,h*.6);gears(w*.85,h*.38,h*.085,w*.038);g.fillStyle='#c8d0d8';g.font=F('500',h*.09,'Arial,sans-serif');g.fillText(o.temp||'',w*.85,h*.66);}}
 else if(st==='slim'||st==='top'||st==='center'){g.fillStyle=TH.a;g.font=F('700',h*.62);g.fillText(String(kmh),w*.5,h*.5);g.fillStyle='#8aa0b4';g.font=F('500',h*.15,'Arial,sans-serif');g.fillText('km/h',w*.5,h*.86);
  gears(w*.16,h*.5,h*.17,w*.042);g.fillStyle='#1c2531';g.fillRect(w*.72,h*.32,w*.22,h*.16);g.fillStyle=TH.hl;g.fillRect(w*.72,h*.32,w*.22*clamp(.3+.6*(o.pw||0),0,1),h*.16);
  g.fillStyle='#c8d0d8';g.font=F('500',h*.14,'Arial,sans-serif');g.fillText(o.temp||'',w*.83,h*.72);if(st==='top'){g.fillStyle='#5fd18a';g.font=F('600',h*.13,'Arial,sans-serif');g.fillText('READY',w*.83,h*.16);}}
 else if(st==='round'){const cx=w*.36,cy=h*.5,r=h*.38;g.lineWidth=h*.07;g.strokeStyle='#22303a';g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();g.strokeStyle=TH.hl;g.beginPath();g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+6.283*clamp(kmh/140,0,1));g.stroke();
  g.fillStyle=TH.a;g.font=F('700',h*.32);g.fillText(String(kmh),cx,cy-h*.02);g.fillStyle='#8aa0b4';g.font=F('500',h*.09,'Arial,sans-serif');g.fillText('km/h',cx,cy+h*.2);g.fillStyle='#ffd23f';g.font=F('800',h*.22,'Arial,sans-serif');g.fillText(gear,w*.82,h*.38);
  g.fillStyle='#c8d0d8';g.font=F('500',h*.09,'Arial,sans-serif');g.fillText(o.temp||'',w*.82,h*.7);}
 else{hqCkCluster(g,w,h,o);ndl.push([.2,.53,.45],[.8,.53,.45]);}
 return ndl;}
// [1.2-N1] 的中間小導航（原本畫在 w*.5），這裡畫在指定位置
function n1NavMidAt(g,x,y,cw,h){try{g.save();g.translate(x-cw*.5/.26*.5,0);n1NavMid(g,cw/.26,h);g.restore();}catch(e){}}
function ck14Hud(o){const H=CK14.hud,g=H.g,w=256,h=96;g.clearRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(120,255,190,.6)';g.shadowBlur=6;
 g.fillStyle='#9dffcf';g.font='700 64px "Barlow Condensed",Arial,sans-serif';g.fillText(String(o.kmh),w*.36,h*.46);g.font='600 18px Arial,sans-serif';g.fillText('km/h',w*.36,h*.86);
 g.strokeStyle='#9dffcf';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(w*.78,h*.78);g.lineTo(w*.78,h*.36);g.lineTo(w*.68,h*.36);g.stroke();g.beginPath();g.moveTo(w*.7,h*.24);g.lineTo(w*.64,h*.36);g.lineTo(w*.7,h*.48);g.stroke();g.shadowBlur=0;H.t.needsUpdate=true;}

/* ---------- 方向盤：2／3／4 輻、平底（D 形）、木紋＋皮革、雙色、中央墊的形狀 ---------- */
function ck14Wheel(w,W,c){const L=hq2C,R0=W.r,NU=96,NV=12,rings=[],th=W.t;const RIM=L('#1b1b1d',1),RIMP=L('#131315',1),WOOD=L('#5a3418',2),WOOD2=L('#7a4a26',2),TWO=L('#8a7e70',1),ACC=W.acc?L(W.acc,4):null;
 const dY=W.dcut?R0*.8:9;
 for(let i=0;i<=NU;i++){const t=i/NU*Math.PI*2,ct=Math.cos(t),st=Math.sin(t),r=[];let px=ct*R0,py=st*R0;if(py<-dY){py=-dY;}
  const wood=W.wood&&Math.abs(st)>.55,two=W.two&&st<-.2,perf=Math.abs(st)<.4,flat=py===-dY;
  for(let j=0;j<NV;j++){const f=-j/NV*Math.PI*2,cf=Math.cos(f),sf=Math.sin(f),a=th*(1+.15*(perf?1:0)),nx=flat?0:ct,ny=flat?-1:st,ln=Math.hypot(nx,ny);
   const col=wood?((i>>1)%3?WOOD:WOOD2):two?TWO:perf&&cf>-.2?RIMP:RIM;r.push([px+nx/ln*a*cf,py+ny/ln*a*cf,th*1.25*sf,col,0]);}rings.push(r);}
 CM.loft(rings,true,[w]);
 const SP=L(W.van?'#2a2c30':'#202124',0),SAT=L('#a3a9b0',3),PB=L('#09090a',2),WH=L('#e9ebee',3);
 const spk=W.sp===2?[[Math.PI+.1,.05],[-.1,.05]]:W.sp===4?[[Math.PI+.1,.045],[-.1,.045],[Math.PI+.75,.035],[-.75,.035]]:[[Math.PI,.05],[0,.05],[-Math.PI/2,.055]];
 for(const[a,wd]of spk){const ca=Math.cos(a),sa=Math.sin(a),re=Math.min(R0-.01,sa<-.5&&W.dcut?dY-.01:R0-.01);
  w.geo(CM.box([ca*.06,sa*.05,.012],[ca*re,sa*re,0],wd,.016),SP);
  if(Math.abs(sa)<.3){w.geo(CM.T(hq2RR(.05,.032,.003,.008),ca*.105,sa*.1-.008,.024,0,0,ca>0?-.08:.08),PB);
   for(const[dx,dy]of[[-.012,.007],[.012,.007],[-.012,-.008],[.012,-.008]])w.geo(CM.T(hq2RR(.013,.01,.002,.004,.0012),ca*.105+dx,sa*.1-.008+dy,.028,0,0,0),L('#2a2c30',0));
   if(W.sil||W.white)w.geo(CM.T(new THREE.BoxGeometry(.05,.0035,.003),ca*.112,sa*.1-.03,.02,0,0,0),W.white?WH:SAT);}}
 // 中央墊：圓／橢圓／圓角方
 const pw=W.pad==='oval'?.16:W.pad==='square'?.14:.13,ph=W.pad==='oval'?.085:W.pad==='square'?.1:.11;
 w.geo(CM.T(hq2RR(pw,ph,.008,W.pad==='square'?.02:ph*.45,.01),0,-.004,.02),L(W.van?'#25272a':'#1e1f22',0));
 if(ACC)w.geo(CM.T(new THREE.BoxGeometry(.012,.03,.006),0,dY<R0?R0*.98:R0-.002,.012),ACC);
 if(W.white||W.sil)w.geo(CM.T(new THREE.TorusGeometry(.04,.0025,4,28),0,-.004,.034,0,0,0,pw/.09,ph/.09,1),W.white?WH:SAT);}

/* ---------- 建一台車的車內 ---------- */
function ck14Build(type){const S=CK14_SPEC[type];ck14Shared();
 const C=HQC.ck={grp:new THREE.Group(),wheel:new THREE.Group(),last:0,kmh:-1,pw:0,k14:S,k14type:type};const b=hq2Buf(),L=hq2C,T=CM.T,RR=hq2RR,BX=(w,h,d,x,y,z,rx=0,ry=0,rz=0)=>T(new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
 const c={},M=S.mt||{};for(const k in S.c)c[k]=L(S.c[k],k==='top'||k==='top2'?M.top||0:k==='face'?M.face||0:k==='low'?M.low||0:k==='pil'||k==='head'?M.pil||0:k==='trim'?3:k==='st'?4:k==='door2'?1:0);
 const VENT=L('#0d0e10',0),SL=L('#3a3e44',0),BLK=L('#09090b',0),PIANO=L('#0b0c0e',2),SIL=L('#a4aab1',3),STI=L(S.c.st||'#80838a',4),ACC=L(S.c.acc,6),WOOD=L('#6b3f1e',2),WOOD2=L('#8a5530',2);
 const ex=new Set(S.ex||[]),cx=CK_CX,X0=S.pL-.26,X1=S.pR+.26;
 const PNL=(w,h,d,r,bv,x,y,z,rx,ry,col)=>{const g=RR(w,h,d,r,bv),rr=Math.min(r,w/2*.99,h/2*.99),bb=bv==null?Math.min(.003,rr*.5):bv;g.translate(0,0,-(d+bb+.0015));b.geo(T(g,x,y,z,rx,ry||0,0),col);};
 // 擋風玻璃：下緣 (gB,gZ) → 上緣 (tY,tZ)
 const gB=S.gB,gZ=S.gZ,tY=S.tY,tZ=S.tZ;
 // 車頂前緣＋遮陽板、後照鏡＋行車記錄器、ETC 天線
 b.geo(BX(X1-X0-.3,.03,.18,cx,tY+.02,tZ+.08),c.head);for(const x of[S.pR-.2,S.pL+.2])b.geo(T(RR(.38,.19,.012,.03,.004),x,tY,tZ+.12,-Math.PI/2-.04,0,0),c.head);
 const mx=cx-.07,my=tY-.11,mz=tZ+.05;b.geo(CM.cyl([mx,tY+.0,tZ+.0],[mx,my+.03,mz-.03],.008,.01,8),BLK);b.geo(T(RR(.26,.072,.025,.02,.006),mx,my,mz-.036,.12,.1,0),PIANO);
 const mirror=new THREE.Mesh(T(new THREE.PlaneGeometry(.24,.06),mx,my,mz,.12,.1,0),CK14.mir);mirror.renderOrder=10;mirror.frustumCulled=false;
 b.geo(BX(.07,.045,.04,mx,my+.045,mz-.06,.12,0,0),L('#1a1b1d'));b.geo(BX(.06,.02,.035,mx-.16,tY-.04,tZ-.08,.5,0,0),L('#16171a'));
 // A 柱（沿擋風玻璃邊）＋三角窗後面的第二根柱子
 for(const s of[1,-1]){const xb=s>0?S.pR:S.pL,xt=xb-s*.05,w=S.pw;
  b.geo(CM.box([xb,gB+.01,gZ-.01],[xt,tY+.02,tZ+.01],w,.07),c.pil);
  if(S.qw){const zq=gZ+.06+S.qw*1.6,zt=tZ+.12,xq=xb+s*.13;b.geo(CM.box([xq,gB+.0,zq],[xq-s*.03,tY-.02,zt],.034,.04),c.pil);
   b.geo(CM.box([xb+s*.02,gB+.0,gZ+.03],[xq,gB+.0,zq],.035,.03),c.door2);}}
 // 儀表板曲面：擋風玻璃下緣 → 上表面 → 前緣圓角 → 面板 → 飾條 → 下段 → 膝部
 const P=[],nTop=7;for(let i=0;i<nTop;i++){const k=i/(nTop-1),y=gB+(S.dY+S.lip-gB)*k+.012*Math.sin(Math.PI*k)*(S.flat?.3:1),z=gZ+(S.dZ-S.lip-gZ)*k;P.push([y,z]);}
 for(let i=1;i<=4;i++){const a=i/4*Math.PI/2;P.push([S.dY+S.lip-S.lip*(1-Math.cos(a))-(S.chunky?.006*Math.sin(a*2):0),S.dZ-S.lip+S.lip*Math.sin(a)]);}
 const fT=S.dY-.04,tB=fT-.025;P.push([fT,S.dZ+.004],[fT-.0005,S.dZ+.0045],[tB,S.dZ+.006],[tB-.0005,S.dZ+.0065]);
 const lowA=tB-.03;P.push([lowA,S.dZ+.01]);for(let i=1;i<=4;i++){const k=i/4;P.push([lowA+(S.face-lowA)*k,S.dZ+.01+(S.fZ-S.dZ-.01)*k]);}
 const iF=nTop+4,iT=iF+2,iL=iT+2;
 const colAt=(x,j)=>j<2?c.top2:j<nTop+2?c.top:j<iF?(S.tier?c.face:c.top):j<iT?c.face:j<iL?(ex.has('wood')&&x>cx-.55?WOOD:c.trim):c.low;
 {const NX=56,rings=[];for(let i=0;i<=NX;i++){const x=X0+(X1-X0)*i/NX,xn=(x-X0)/(X1-X0),e=Math.abs(xn*2-1),r=[];
   for(let j=0;j<P.length;j++){let[y,z]=P[j];if(j>=nTop)z+=.05*CM.ss(.78,1,e);const knee=Math.exp(-Math.pow(x/.3,2));if(j>=iL+2)z-=.03*knee;r.push([x,y,z,colAt(x,j),0]);}rings.push(r);}
  CM.loft(rings,false,[b]);}
 b.geo(BX(X1-X0,.03,.05,cx,gB,gZ-.01),BLK);for(const x of[S.pL+.3,cx,S.pR-.25])b.geo(T(RR(.34,.024,.003,.008,.001),x,gB+.0015,gZ+.05,-Math.PI/2,0,0),VENT);
 if(ex.has('stitch'))for(let x=X0+.05;x<X1-.05;x+=.0105){if(x>-.2&&x<.2)continue;b.geo(BX(.0062,.0012,.002,x,S.dY+S.lip*.2,S.dZ-.006),STI);}
 if(ex.has('ambient'))b.geo(BX(X1-X0-.2,.004,.004,cx,tB+.012,S.dZ+.012),ACC);
 if(ex.has('orange'))b.geo(BX(.8,.016,.01,S.pL+.55,tB+.01,S.dZ+.012),L('#c8642a',0));
 if(ex.has('chrome'))b.geo(BX(X1-X0-.1,.006,.008,cx,fT-.012,S.dZ+.012),L('#c9d0d8',3));
 // 兩層（輕自動車／小型保母車）：副駕前的開放置物台
 if(S.tier||ex.has('tray')){const ty=S.dY-.13;b.geo(BX(.55,.02,.1,S.pL+.42,ty,S.dZ+.03),c.top);b.geo(BX(.55,.03,.008,S.pL+.42,ty+.02,S.dZ+.078),c.top2);}
 if(ex.has('cup'))for(const x of[S.pR+.13,S.pL-.08])b.geo(T(new THREE.CylinderGeometry(.04,.036,.05,16,1,true),x,S.dY-.1,S.dZ+.06),BLK);
 if(ex.has('doc')){b.geo(BX(.5,.012,.2,cx-.1,S.dY+.01,S.dZ-.16),L('#3a3c3f'));b.geo(BX(.5,.03,.01,cx-.1,S.dY+.02,S.dZ-.06),L('#3a3c3f'));}
 // 出風口：圓的（sienta）／方的
 for(const vx of[S.pR+.13,S.pL+.12]){const vy=S.dY-.075,vz=S.dZ+.012;
  if(ex.has('roundvent')){b.geo(T(new THREE.TorusGeometry(.04,.009,8,24),vx,vy,vz+.004),c.trim);b.geo(T(new THREE.CircleGeometry(.036,20),vx,vy,vz+.002),PIANO);for(let k=0;k<3;k++)b.geo(BX(.064,.004,.008,vx,vy-.018+k*.018,vz+.008),SL);}
  else{b.geo(T(RR(.15,.075,.008,.022,.003),vx,vy,vz),ex.has('chrome')?SIL:c.trim);b.geo(T(RR(.13,.058,.006,.018,.002),vx,vy,vz+.006),PIANO);for(let k=0;k<3;k++)b.geo(BX(.12,.004,.01,vx,vy-.016+k*.016,vz+.012),SL);}}
 // 置物箱
 b.geo(T(RR(.36,.16,.01,.03,.006),S.pL+.27,S.dY-.19,S.dZ+.03),ex.has('wood')?c.face:c.low);
 // 地板（往下看時不會看到馬路）＋中央扶手台
 {const CP=L('#141416',5),fy=S.face-.3;b.quad([X0,fy,gZ+.1],[X1,fy,gZ+.1],[X0,fy,.4],[X1,fy,.4],CP,[0,1,0]);b.quad([X0,S.face+.005,S.fZ-.01],[X1,S.face+.005,S.fZ-.01],[X0,fy,gZ+.1],[X1,fy,gZ+.1],CP,[0,.5,1]);}
 if(S.shift!=='dash'&&S.shift!=='column'&&!S.van){b.geo(T(RR(.22,.1,.62,.02,.004),cx,S.face-.1,S.fZ+.04,0,0,0),c.low);b.geo(BX(.21,.012,.6,cx,S.face-.05,S.fZ+.33),c.top2);}
 else if(S.van){b.geo(BX(.5,.32,.5,cx,S.face-.18,S.fZ+.32),L('#3d3f42'));}
 // 中控台
 const csY=S.dY-.12,csZ=S.dZ+.01;b.geo(T(RR(.34,.26,.04,.02,.004),cx,csY-.06,csZ-.01),L('#1a1b1e'));
 // 警示燈＋空調面板（三顆旋鈕）
 const hzY=csY+.04;b.geo(T(RR(.036,.036,.004,.006,.0015),cx,hzY,csZ+.012),L('#b8322c',2));b.geo(T(new THREE.ConeGeometry(.011,.012,3),cx,hzY,csZ+.018,Math.PI/2,0,0),L('#f1f1f1'));
 b.geo(T(RR(.3,.07,.006,.02,.003),cx,csY-.06,csZ+.012),L('#232529',2));for(const s of[-1,0,1]){b.geo(T(new THREE.CylinderGeometry(.021,.021,.02,20),cx+s*.1,csY-.06,csZ+.025,Math.PI/2,0,0),s?SIL:L('#2e3136'));}
 // 排檔：儀表板（インパネシフト）／中央直排桿／旋鈕／小搖桿／按鈕／方向盤柱排
 const sh=S.shift;
 if(sh==='dash'){const gx=cx+.13,gy=csY-.11,gz=csZ+.02;b.geo(T(RR(.09,.16,.012,.02,.003),gx,gy,gz,-.15,0,0),PIANO);b.geo(BX(.012,.12,.01,gx,gy,gz+.012,-.15,0,0),BLK);
  for(let i=0;i<5;i++)b.geo(BX(.014,.01,.004,gx+.028,gy+.05-i*.025,gz+.015,-.15,0,0),i===3?L('#f6f6f6',6):STI);
  b.geo(CM.cyl([gx,gy+.012,gz+.01],[gx-.015,gy+.065,gz+.12],.008,.01,10),SIL);b.geo(T(new THREE.SphereGeometry(.026,18,12),gx-.017,gy+.073,gz+.13,0,0,0,1,1.25,1.1),ex.has('wood')?WOOD:L('#1f2023',1));}
 else if(sh==='console'||sh==='knob'||sh==='dial'){const kz=S.fZ+.14,ky=S.face-.045;
  b.geo(T(RR(.12,.2,.008,.02,.003),cx,ky+.002,kz,-Math.PI/2,0,0),PIANO);
  if(sh==='console'){b.geo(BX(.012,.004,.14,cx+.015,ky+.007,kz),BLK);for(let i=0;i<5;i++)b.geo(BX(.012,.003,.01,cx+.04,ky+.008,kz-.055+i*.028),i===3?L('#f6f6f6',6):STI);
   b.geo(T(new THREE.CylinderGeometry(.03,.042,.05,16),cx+.015,ky+.03,kz+.03),L('#1d1e20',5));b.geo(CM.cyl([cx+.015,ky+.05,kz+.03],[cx+.015,ky+.12,kz+.02],.009,.011,10),L('#1f2023',0));
   b.geo(T(new THREE.CylinderGeometry(.026,.03,.075,18),cx+.015,ky+.15,kz+.02,-.1,0,0),L('#1f2023',1));b.geo(T(new THREE.CylinderGeometry(.027,.027,.006,18),cx+.015,ky+.19,kz+.016,-.1,0,0),c.trim);}
  else if(sh==='knob'){b.geo(T(new THREE.SphereGeometry(.03,16,10),cx,ky+.03,kz-.02,0,0,0,1,.75,1.35),L('#e9ebee',3));b.geo(BX(.03,.004,.04,cx,ky+.054,kz-.02),L('#3fa9d8',6));
   b.geo(T(RR(.03,.016,.004,.005,.0015),cx+.045,ky+.008,kz-.06,-Math.PI/2,0,0),L('#2a2c30'));}
  else{b.geo(T(new THREE.CylinderGeometry(.034,.036,.03,28),cx,ky+.018,kz-.02),SIL);b.geo(T(new THREE.CylinderGeometry(.028,.028,.032,28),cx,ky+.02,kz-.02),L('#1f2023',2));
   b.geo(T(new THREE.TorusGeometry(.036,.003,6,28),cx,ky+.034,kz-.02,Math.PI/2,0,0),ACC);for(let i=0;i<4;i++)b.geo(BX(.012,.003,.008,cx-.05,ky+.004,kz-.06+i*.022),i===3?L('#f6f6f6',6):STI);}}
 else if(sh==='button'){const by=csY-.13,bz=csZ+.02;b.geo(T(RR(.2,.045,.008,.012,.003),cx,by,bz),PIANO);
  ['P','R','N','D','B'].forEach((q,i)=>{b.geo(T(RR(.03,.028,.008,.006,.002),cx-.072+i*.036,by,bz+.008),i===0?L('#3a3c40',0):L('#2a2c30',0));b.geo(BX(.012,.003,.002,cx-.072+i*.036,by+.004,bz+.013),i===3?L('#f6f6f6',6):STI);});}
 // 車門板／門檻／扶手／電動窗開關
 for(const[x,s]of[[S.pR+.15,1],[S.pL-.14,-1]]){const dz=S.fZ+.2;b.geo(BX(.06,.04,1.2,x,gB+.01,dz),c.door2);b.geo(BX(.03,.5,1.2,x+s*.02,gB-.26,dz),c.door);b.geo(BX(.08,.04,.42,x-s*.02,gB-.22,dz+.2),c.arm);
  b.geo(BX(.02,.025,.1,x-s*.03,gB-.14,dz-.15),SIL);if(s>0)for(let k=0;k<2;k++)b.geo(BX(.018,.008,.025,x-s*.04,gB-.198,dz+.12+k*.035),L('#2a2c30'));
  if(ex.has('wood'))b.geo(BX(.012,.05,.5,x-s*.005,gB-.08,dz),WOOD);if(ex.has('ambient'))b.geo(BX(.004,.006,.9,x-s*.035,gB-.03,dz),ACC);}
 // 時鐘（豪華）
 if(ex.has('clock')){b.geo(T(new THREE.CylinderGeometry(.04,.04,.012,28),cx,S.dY-.035,S.dZ+.016,Math.PI/2,0,0),L('#d8c9a8',3));b.geo(T(new THREE.CircleGeometry(.034,28),cx,S.dY-.035,S.dZ+.023),L('#f4efe4',0));
  b.geo(BX(.003,.026,.002,cx,S.dY-.024,S.dZ+.025,0,0,-.5),BLK);b.geo(BX(.003,.018,.002,cx,S.dY-.03,S.dZ+.025,0,0,1.2),BLK);}
 // 收音機（廂型車：1-DIN）
 if(ex.has('radio')){b.geo(BX(.18,.05,.02,cx,csY+.02,csZ+.012),BLK);b.geo(BX(.1,.018,.002,cx-.02,csY+.024,csZ+.023),L('#6fe08a',6));for(const s of[-1,1])b.geo(T(new THREE.CylinderGeometry(.012,.012,.012,14),cx+s*.072,csY+.02,csZ+.025,Math.PI/2,0,0),SIL);}

 /* 儀表外殼＋面板（共用儀表畫布） */
 const mst=S.meter,[mW,mH]=CK14_MET[mst]||[.38,.14];let mx0=0,my0=S.dY+.1,mz0=S.dZ-.14,mrx=-.15,mry=0;
 if(mst==='twin'||mst==='sport'||mst==='lux'||mst==='tfthood'||mst==='van'){const hw=mW*.62;my0=S.dY+.095;mz0=S.dZ-.12;
  if(mst==='van'){b.geo(BX(mW+.08,.05,.16,0,my0+.08,mz0+.06,-.15,0,0),c.top);for(const s of[-1,1])b.geo(BX(.012,.12,.16,s*(mW/2+.04),my0+.02,mz0+.06),c.top2);b.geo(BX(mW+.06,.15,.01,0,my0,mz0-.01,mrx,0,0),BLK);}
  else{const hg=new THREE.CylinderGeometry(hw,hw,.17,40,1,true,-Math.PI*.36,Math.PI*.72);hg.rotateX(Math.PI/2);hg.rotateZ(Math.PI);hg.scale(1.1,mH*.62/hw,1);hg.translate(0,my0+mH*.02,mz0+.04);b.geo(hg,c.top);
   const A=Math.PI*.72,lip=new THREE.TorusGeometry(hw,.008,8,48,A);lip.rotateZ(Math.PI/2-A/2);lip.scale(1.1,mH*.62/hw,1);lip.translate(0,my0+mH*.02,mz0+.125);b.geo(lip,ex.has('stitch')?c.st:c.top2);
   b.geo(BX(mW+.07,mH+.04,.01,0,my0,mz0-.008,mrx,0,0),BLK);for(const s of[-1,1])b.geo(BX(.012,mH*.8,.15,s*(mW/2+.035),my0-.01,mz0+.06),c.top2);
   if(mst==='sport'||mst==='lux')for(const s of[-1,1])b.geo(T(new THREE.TorusGeometry(mH*.47,.004,6,36),s*mW*.28,my0+mH*.02,mz0+.004,mrx,0,0),mst==='lux'?L('#d8c9a8',3):SIL);}}
 else if(mst==='wide'){my0=S.dY+.085;mz0=S.dZ-.1;PNL(mW+.03,mH+.03,.02,.012,.004,0,my0,mz0,mrx,0,PIANO);b.geo(BX(mW+.05,.02,.06,0,my0+mH/2+.02,mz0+.01,-.4,0,0),c.top);}
 else if(mst==='tft'||mst==='slim'){my0=S.dY+(mst==='slim'?.06:.08);mz0=S.dZ-.09;PNL(mW+.02,mH+.02,.018,.01,.003,0,my0,mz0,mrx,0,PIANO);b.geo(BX(mW*.9,.012,.04,0,my0+mH/2+.012,mz0+.004,-.3,0,0),c.top2);
  b.geo(BX(.08,my0-S.dY,.04,0,(my0+S.dY)/2-.02,mz0-.02),c.top2);}
 else if(mst==='top'){my0=S.dY+.075;mz0=S.dZ-.3;mrx=-.35;PNL(mW+.02,mH+.02,.016,.008,.003,0,my0,mz0,mrx,0,PIANO);b.geo(BX(mW+.03,.012,.05,0,my0+mH/2+.008,mz0+.01,-.5,0,0),c.top);}
 else if(mst==='center'){mx0=cx+.08;my0=gB+.045;mz0=gZ+.24;mrx=-.5;mry=Math.atan2(-mx0,-mz0)*.8;PNL(mW+.03,mH+.04,.05,.02,.004,mx0,my0,mz0-.003,mrx,mry,c.top);PNL(mW+.01,mH+.01,.01,.012,.003,mx0,my0,mz0,mrx,mry,PIANO);}
 else if(mst==='round'){my0=S.dY+.08;mz0=S.dZ-.1;PNL(mW+.04,mH+.04,.06,.045,.006,0,my0,mz0-.003,mrx,0,c.top);PNL(mW+.012,mH+.012,.01,.04,.003,0,my0,mz0,mrx,0,PIANO);}
 else if(mst==='integr'){my0=S.dY+.09;mz0=S.dZ-.11;const L0=.18,L1=cx-.36;PNL(L0-L1+.03,mH+.035,.02,.012,.004,(L0+L1)/2,my0,mz0,mrx,0,PIANO);b.geo(BX(L0-L1,.02,.07,(L0+L1)/2,my0+mH/2+.02,mz0+.01,-.45,0,0),c.top);
  b.geo(BX(.3,my0-S.dY,.04,cx,(my0+S.dY)/2-.02,mz0-.03),c.top2);}
 const[rw,rh]=ck14Reg(mst);const cg=new THREE.PlaneGeometry(mW,mH),uv=cg.attributes.uv;for(let i=0;i<uv.count;i++){uv.setX(i,uv.getX(i)*rw/640);uv.setY(i,1-rh/240+uv.getY(i)*rh/240);}
 const cf=new THREE.Mesh(T(cg,mx0,my0,mz0,mrx,mry,0),new THREE.MeshBasicMaterial({map:CK14.ct.t,toneMapped:false}));cf.renderOrder=11;cf.frustumCulled=false;C.grp.add(cf);
 C.ct=CK14.ct.c;C.ctx=CK14.ct.g;C.ctex=CK14.ct.t;
 // 指針（類比儀表才有）：沿用 hqCockpitUpdate 的旋轉，位置換成這台儀表的圓心
 const nds=ck14Cluster(C.ctx,mst,{kmh:0,gear:'P',temp:''},S.theme);C.ctex.needsUpdate=true;C.nd=[];
 for(const[u,v,r]of nds){const rr=r*mH,ng=new THREE.PlaneGeometry(.0045*rr/.064,.046*rr/.064);ng.translate(0,.019*rr/.064,0);const nd=new THREE.Mesh(ng,new THREE.MeshBasicMaterial({color:mst==='lux'?0xffb040:0xff4a1f,toneMapped:false}));nd.frustumCulled=false;nd.renderOrder=12;
  const piv=new THREE.Group();piv.position.set(mx0+(u-.5)*mW,my0+(.5-v)*mH*Math.cos(mrx),mz0+.003+(.5-v)*mH*Math.sin(-mrx)*-1);piv.rotation.x=mrx;const p2=new THREE.Group();piv.add(p2);p2.position.z=.003;p2.add(nd);
  const cap=new THREE.Mesh(new THREE.CircleGeometry(.009*rr/.064,14),new THREE.MeshBasicMaterial({color:0x22262b}));cap.position.z=.004;cap.renderOrder=12;piv.add(cap);C.grp.add(piv);C.nd.push(p2);}
 while(C.nd.length<2)C.nd.push(new THREE.Group());
 // 抬頭顯示（HUD）：擋風玻璃下方、方向盤正前方
 if(S.hud){const hy=gB+.18,hz=gZ+(.18/(tY-gB))*(tZ-gZ)+.03;const hm=new THREE.Mesh(T(new THREE.PlaneGeometry(.11,.041),.0,hy,hz,0,0,0),new THREE.MeshBasicMaterial({map:CK14.hud.t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:.9}));
  hm.renderOrder=13;hm.frustumCulled=false;C.grp.add(hm);C.hud=hm;const kz=gZ+.2,ky=gB+(S.dY+S.lip-gB)*(.2/(S.dZ-S.lip-gZ))+.004;b.geo(BX(.13,.004,.06,0,ky,kz),PIANO);}
 /* 中控螢幕（共用導航畫布）：浮在儀表板上／嵌入／直立／寬螢幕／一體長螢幕／吸盤式攜帶型導航 */
 const sc=S.scr,NT=CK14.nav.t;let sw=sc.w||.24,shh=sc.h||.14,sx=cx+.04,sy=S.dY+.1,sz=S.dZ-.16,srx=-.08,sry=.18,uv0=null;
 if(sc.k==='float'||sc.k==='tablet'){PNL(sw+.03,shh+.03,.012,.016,.003,sx,sy,sz,srx,sry,PIANO);b.geo(T(RR(.06,.085,.05,.012,.004),sx,sy-shh/2-.03,sz-.05),BLK);
  if(sc.k==='tablet')b.geo(T(RR(sw+.03,.03,.02,.008,.003),sx,sy-shh/2-.03,sz+.0,srx,sry,0),c.top2);}
 else if(sc.k==='inDash'){sy=S.dY-.055;sz=S.dZ+.006;srx=-.05;sry=0;sx=cx;PNL(sw+.05,shh+.04,.02,.012,.004,sx,sy,sz,srx,0,PIANO);}
 else if(sc.k==='portrait'){sx=cx;sy=S.dY-.07;sz=S.dZ+.02;srx=-.12;sry=0;PNL(sw+.03,shh+.03,.02,.014,.004,sx,sy,sz,srx,0,PIANO);
  const ph=shh*.42;b.geo(T(new THREE.PlaneGeometry(sw*.94,ph),sx,sy-shh*.27,sz+.0005,srx,0,0),L('#101a26',6));for(let i=0;i<3;i++)b.geo(T(new THREE.PlaneGeometry(sw*.25,ph*.28),sx-sw*.3+i*sw*.3,sy-shh*.27-ph*.12,sz+.001,srx,0,0),L(['#2e6aa8','#3a8f5a','#a8582e'][i],6));
  const sh0=shh;shh=sh0*.55;sy=sy+(sh0-shh)/2;uv0=[.1,0,.9,1];}
 else if(sc.k==='wide'){sx=cx+.02;sy=S.dY+.09;sz=S.dZ-.17;srx=-.1;sry=.08;PNL(sw+.025,shh+.025,.012,.012,.003,sx,sy,sz,srx,sry,PIANO);b.geo(T(RR(.12,.06,.05,.012,.004),sx,sy-shh/2-.025,sz-.04),BLK);
  uv0=[0,.18,1,.82];}
 else if(sc.k==='integr'){sw=.27;shh=.11;sx=cx-.2;sy=S.dY+.09;sz=S.dZ-.11;srx=-.15;sry=0;}
 else if(sc.k==='portable'){sx=cx-.02;sy=S.dY+.075;sz=S.dZ-.28;srx=-.12;sry=.12;PNL(sw+.02,shh+.02,.02,.01,.004,sx,sy,sz,srx,sry,L('#1a1b1d'));
  b.geo(CM.cyl([sx,sy-shh/2-.01,sz-.02],[sx-.01,S.dY+.012,sz-.06],.006,.008,8),L('#2a2c30'));b.geo(T(new THREE.CylinderGeometry(.03,.034,.012,20),sx-.01,S.dY+.006,sz-.06),L('#202124'));}
 const sg=new THREE.PlaneGeometry(sw,shh);if(uv0){const u=sg.attributes.uv;for(let i=0;i<u.count;i++){u.setX(i,uv0[0]+u.getX(i)*(uv0[2]-uv0[0]));u.setY(i,uv0[1]+u.getY(i)*(uv0[3]-uv0[1]));}}
 const scm=new THREE.Mesh(T(sg,sx,sy,sz,srx,sry,0),new THREE.MeshBasicMaterial({map:NT,color:0xdddddd,toneMapped:false}));scm.renderOrder=11;scm.frustumCulled=false;C.grp.add(scm);C.sc=scm;C.nc=CK14.nav.c;C.nctx=CK14.nav.g;C.ntex=NT;
 const MAT=hq2CkMat(),dm=new THREE.Mesh(b.build(),MAT);dm.renderOrder=10;dm.frustumCulled=false;C.grp.add(dm,mirror);
 // 方向盤＋轉向柱（柱排：左側一根排檔桿）
 const w=hq2Buf();ck14Wheel(w,S.wheel,c);const wm=new THREE.Mesh(w.build(),MAT);wm.renderOrder=10;wm.frustumCulled=false;C.wheel.add(wm);
 const col=hq2Buf();col.geo(T(new THREE.CylinderGeometry(.05,.065,.2,20),0,-.03,-.13,Math.PI/2+.1,0,0),L('#1c1d20',0));
 for(const s of[-1,1]){col.geo(CM.cyl([s*.05,-.02,-.08],[s*.15,-.015,-.07],.008,.006,8),L('#2a2c30',0));col.geo(T(new THREE.SphereGeometry(.009,10,8),s*.15,-.015,-.07),L('#2a2c30',0));}
 if(sh==='column'){col.geo(CM.cyl([-.05,-.05,-.1],[-.21,-.03,-.03],.009,.007,10),SIL);col.geo(T(new THREE.SphereGeometry(.02,14,10),-.215,-.028,-.028,0,0,0,1.3,1,1),L('#1f2023',1));
  col.geo(T(RR(.05,.035,.006,.008,.002),-.06,.0,-.07,-.6,0,0),PIANO);for(let i=0;i<5;i++)col.geo(BX(.006,.004,.002,-.075+i*.008,.005,-.066,-.6,0,0),i===3?L('#f6f6f6',6):STI);}
 const cm=new THREE.Mesh(col.build(),MAT);cm.renderOrder=10;cm.frustumCulled=false;
 const wb=new THREE.Group();wb.position.set(0,S.wb[0],S.wb[1]);wb.rotation.x=S.wb[2];wb.add(C.wheel,cm);C.grp.add(wb);
 C.wipG=CK14.wipG;
 C.grp.traverse(o=>{if(o.isMesh){if(o.material!==CK14.mir&&o!==C.hud){o.material.transparent=true;o.material.depthTest=true;o.material.depthWrite=true;}o.renderOrder=100+(o.renderOrder-10);o.frustumCulled=false;}});
 CK14.mir.transparent=true;
 const clr=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,-1,0,0,-1,0,0,-1],3)),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
 clr.renderOrder=99;clr.frustumCulled=false;clr.onBeforeRender=r=>{r.state.buffers.depth.setMask(true);r.clearDepth();};C.grp.add(clr);
 C.grp.visible=false;VCK.grp.add(C.grp);CK14.C=C;return C;}
// 換掉的車內：釋放自己的幾何與材質（共用的畫布、材質、雨刷不釋放）
function ck14Dispose(C){try{if(C.grp.parent)C.grp.parent.remove(C.grp);const keep=new Set([CK14.mir,hq2CkMat()]);
 C.grp.traverse(o=>{if(!o.isMesh)return;if(o.geometry&&!(o.geometry.userData&&o.geometry.userData.shared))o.geometry.dispose();for(const m of[].concat(o.material||[]))if(m&&!keep.has(m))m.dispose();});}catch(e){if(CK14.err++<3)console.warn('[1.4-CABIN] dispose',e);}}
{const _hb=hqCkBuild;hqCkBuild=function(){const t=car&&car.userData.type||settings.car;if(CK14_SPEC[t])return ck14Build(t);
 const C=_hb.apply(this,arguments);try{ck14Shared();if(C&&C.sc){const old=C.sc.material.map;C.sc.material.map=CK14.nav.t;if(old&&old!==CK14.nav.t)old.dispose();C.nc=CK14.nav.c;C.nctx=CK14.nav.g;C.ntex=CK14.nav.t;}}catch(e){}CK14.gen=C;return C;};}
// 換車：目前的 HQC.ck 不是這台要的 → 收掉（每台車的車內釋放；共用的那套留著給未知車款），hqCockpitSync 會照目前車款建
function ck14Cur(){return car&&car.userData.type||settings.car;}
function ck14Mis(){const t=ck14Cur(),C=HQC.ck;if(!C||(typeof SPECS!=='undefined'&&SPECS[t]))return false;return(C.k14type||null)!==(CK14_SPEC[t]?t:null);}
function ck14Switch(){if(!ck14Mis())return;const C=HQC.ck;if(VCK.wipers&&CK14.wipG0)VCK.wipers.geometry=CK14.wipG0;
 if(C.k14type)ck14Dispose(C);else C.grp.visible=false;HQC.ck=CK14_SPEC[ck14Cur()]?null:(CK14.gen||null);if(HQC.ck)HQC.ck.wipG0=CK14.wipG0;}
{const _s=hqCockpitSync;hqCockpitSync=function(){try{if(!CK14.wipG0&&VCK.wipers)CK14.wipG0=(HQC.ck&&HQC.ck.wipG0)||VCK.wipers.geometry;ck14Switch();}catch(e){if(CK14.err++<3)console.warn('[1.4-CABIN] switch',e);}
 const r=_s.apply(this,arguments);try{ck14Glass(true);}catch(e){}return r;};}
// 擋風玻璃平面（雪花、雨滴、雨刷）跟著這台車的玻璃角度；回到標準畫質時還原成 v24 家族的
function ck14Glass(){const C=HQC.ck,S=C&&C.k14;
 if(!S||!hqOn()||!C.grp.visible){if(CK14.glassOn&&typeof F24!=='undefined'&&F24.ck){const F=F24.ck.F;VCK.B.set(CK_CX,F.gB,-.96);VCK.V.set(0,F.gV[0],F.gV[1]).normalize();VCK.N.crossVectors(VCK.X,VCK.V);VCK.glassH=.75;}CK14.glassOn=false;return;}
 const by=S.gB+.005,bz=S.gZ+.02;if(CK14.glassOn&&Math.abs(VCK.B.y-by)<1e-5&&Math.abs(VCK.B.z-bz)<1e-5)return;CK14.glassOn=true;
 VCK.B.set(CK_CX,by,bz);VCK.V.set(0,S.tY-S.gB,S.tZ-S.gZ);VCK.glassH=Math.min(.82,VCK.V.length()*.92);VCK.V.normalize();VCK.N.crossVectors(VCK.X,VCK.V);}
{const _u=hqCockpitUpdate;hqCockpitUpdate=function(dt){try{if(hqOn()&&ck14Mis())hqCockpitSync();}catch(e){}
 _u(dt);try{ck14Glass();const C=HQC.ck;if(C&&C.k14&&C.hud&&C.kmh!==C.hudK){C.hudK=C.kmh;ck14Hud({kmh:C.kmh});}}catch(e){if(CK14.err++<3)console.warn('[1.4-CABIN] upd',e);}};}
// 儀表畫布：這台車的樣式
{const _hc=hqCkCluster;hqCkCluster=function(g,w,h,o){const C=HQC.ck;if(C&&C.k14&&g===C.ctx){ck14Cluster(g,C.k14.meter,Object.assign({pw:C.pw},o),C.k14.theme);return;}return _hc.apply(this,arguments);};}
// 原型載入時：已經建好的共用車內留著當 CK14.gen，下一幀照目前車款切換
try{CK14.wipG0=(HQC.ck&&HQC.ck.wipG0)||(VCK.wipers&&VCK.wipers.geometry);if(HQC.ck&&!HQC.ck.k14type){ck14Shared();const C=HQC.ck;C.sc.material.map=CK14.nav.t;C.nc=CK14.nav.c;C.nctx=CK14.nav.g;C.ntex=CK14.nav.t;CK14.gen=C;}}catch(e){}
/* ===== [1.4-CABIN] 原型 end ===== */
