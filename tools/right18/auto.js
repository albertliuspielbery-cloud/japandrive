// [1.8-RT] 頁內的自動駕駛（測試、截圖共用）：真的踩油門、打方向盤。window.__rta({mode:{k:'錯法'}, until(st), T, hook})
// 錯法：rush＝不等直接轉、truck＝大車一停就轉、small＝趁小空檔轉、mid＝只亮直行左轉還開到中間、run＝箭頭滅了照樣衝、red＝紅燈開過去、ped＝不看斑馬線、lane＝不換右轉車道、str＝直走、nobl＝不打燈；green＝③ 綠燈有空檔就轉、yield＝先轉、停在斑馬線前讓行人（都是對的走法）
module.exports=`window.__rta=async function(o){o=o||{};const D=window.__dojo,M=o.mode||{},T=o.T||400,log=[];let n=0,pk=-1,P=null,idx=0,go=0,t0=0;const Jv=rtGeo();
 const build=(J,m)=>{const q=[],R=RT_R,la=J.laP,s0=J.k?RT_X[J.k-1]+RT_L+4:4;for(let s=s0;s<J.X-6;s+=1){const w=J.rt&&m!=='lane'?clamp((s-(J.X-98))/30,0,1):0,d=J.rt?1.5-3*w*w*(3-2*w):1.5-.3*clamp((s-(J.X-40))/25,0,1),p=posAt(s,d);q.push([p.x,p.z]);}
  const L0=J.rt&&m==='lane'?1.5:la,L=(x,l)=>{const p=J.P(x,l);q.push([p.x,p.z]);};const x0=RT_WP-2.1,rr=R+1.5-x0;for(let x=-5.5;x<x0;x+=.5)L(x,L0);if(m==='str'){for(let x=x0;x<60;x+=1)L(x,L0);return q;}
  for(let k=1;k<=16;k++){const a=k/16*GQ90;L(x0+Math.sin(a)*rr,L0-rr+Math.cos(a)*rr);}for(let l=L0-rr-.5;l>-R-1;l-=.5)L(R+1.5,l);for(let s=J.X+RT_L+2;s<Math.min(totalLen-1,J.X+RT_L+60);s+=1){const p=posAt(s,1.5);q.push([p.x,p.z]);}return q;};
 const safe=(J,S,lim)=>{for(const q of S.n){if(q.p!=='on')continue;const d=J.path.on.u.conf+3-(q.u+rtObj(q).userData.dims.len/2);if(q.u-rtObj(q).userData.dims.len/2>J.path.on.u.conf+3)continue;if(q.v<.4&&!rtMay(S.ph,'on'))continue;if(!rtMay(S.ph,'on')&&!q.go&&J.path.on.u.stop-q.u>0)continue;if(d/Math.max(q.v,2.5)<(lim||6.2))return false;}return true;};
 const pedOk=(S,J)=>{for(const w of S.pd){if(!w.go||w.end)continue;if(w.i==='b'){if(w.xi>-16&&w.xi<RT_R+4.6)return false;}else if(Math.sin(w.h-J.h)<.5&&Math.cos(w.h-J.h)>.5?w.xi<RT_R+4.4:w.la>-12&&w.xi>RT_R-1.6&&w.xi<RT_R+5)return false;}return true;};
 for(;n<T*60;n++){const c=sim,st=L._st;if(state!=='run')break;const N=st.rt;if(!N||!N.S){D.runFrame(1/60,{thr:0,brk:.5,steer:0});continue;}const J=Jv[N.k],S=N.S,m=M[N.k];
  if(pk!==N.k*10+(N.wrong||0)){pk=N.k*10+(N.wrong||0);P=build(J,N.wrong?null:m);idx=0;let b=1e9;for(let i=0;i<P.length;i++){const d=Math.hypot(P[i][0]-c.x,P[i][1]-c.z);if(d<b){b=d;idx=i;}}go=0;}
  if(FK.frz){D.runFrame(1/60,{thr:0,brk:0,steer:0});if(n%240===0)await new Promise(r=>setTimeout(r,0));continue;}
  let best=1e9;for(let i=idx;i<Math.min(P.length,idx+14);i++){const d=Math.hypot(P[i][0]-c.x,P[i][1]-c.z);if(d<best){best=d;idx=i;}}
  const lk=2.6+Math.max(c.u,0)*.42;let j=idx,acc=0;while(j<P.length-1&&acc<lk){acc+=Math.hypot(P[j+1][0]-P[j][0],P[j+1][1]-P[j][1]);j++;}
  let tx=P[j][0],tz=P[j][1];const _q=gameRel(J.B,J.h,c.x,c.z),xc=_q[0],fx=xc+Math.cos(c.psi-J.h)*gameFront(),cl=S.clr;let v=o.v||36,stop=null,hold=0;
  if(J.X-c.s<100&&J.X-c.s>32&&!N.bl&&m!=='nobl'&&!cl)rtBlink();
  if(fx>-34&&!cl&&m!=='run')v=Math.min(v,Math.max(15,15+(-17-fx)*1.05));if(cl&&c.s<J.X+RT_L+3)v=18;
  if(m==='str')v=20;
  else if(!cl){let w='turn';if(!go){const Tq=J.type;
    if(m==='rush'||m==='lane'&&Tq==='A'){w='turn';}else if(m==='run'){w='turn';v=o.v||36;if(fx>RT_ST)v=22;}else if(m==='red'){w=S.ph==='R'&&(Tq!=='E'||S.t>2.4)?'turn':fx<RT_IN?'line':'turn';}
    else if(Tq==='D'){w=S.ph==='RA'&&S.t>.5?'turn':(m==='mid'?'mid':'line');}
    else if(S.ph==='G'||(S.in&&(S.ph==='Y'||S.ph==='R'||S.ph==='RA'||S.ph==='Y2'))){w='mid';if(fx>(m==='short'?3.5:5.5)||(Tq!=='A'&&Tq!=='B'&&S.ph==='RA')){if(m==='truck'){const q=S.n.find(q=>q.o==='T');if(q&&S.ph!=='G'&&q.v<5)w='turn';}
       else if(m==='small'){if(S.wait>.6&&safe(J,S,1.7))w='turn';}
       else if((Tq==='B'?S.ph==='R'&&S.t>.3:Tq==='C'?(m==='green'?S.ph==='G'&&S.wait>.3:S.ph==='RA'&&S.t>(m==='yield'?.05:.6)):Tq==='E'?(S.ph==='RA'||S.wait>1):S.wait>1)&&safe(J,S,Tq==='A'?5:m==='green'?4.6:null)&&(m==='ped'||m==='yield'||pedOk(S,J)))w='turn';}}
    else if(S.ph==='RA'&&S.t>.4&&Tq!=='E')w='turn';else if(S.ph==='RA'&&Tq==='E'&&(!S.trig||S.t>.4))w='turn';else w='line';
    if(w==='turn'&&fx>4)go=1;}
   if(w==='line')stop=RT_ST-.35;else if(w==='mid'){stop=m==='short'?4.6:RT_WP-.25;hold=1;}}
  if(hold&&xc>-3){const q=J.P(xc+6,J.rt&&m==='lane'?1.5:J.laP);tx=q.x;tz=q.z;}const steer=clamp(wrapA(Math.atan2(tx-c.x,tz-c.z)-c.psi)*2.3,-1,1);
  if(go&&!cl&&m!=='ped'&&m!=='rush'){const fl=_q[1]+Math.sin(c.psi-J.h)*gameFront();if(m==='yield')v=Math.min(v,11);if(fl>-8.25&&!pedOk(S,J)){const d=fl+(m==='yield'?6:7.6);v=Math.min(v,d<.1?0:Math.sqrt(2*2*d)*3.6);}}
  if(stop!=null){const d=stop-fx;v=Math.min(v,d<.15?0:Math.sqrt(2*1.7*d)*3.6);}
  const want=v/3.6,thr=c.u<want-.2?clamp((want-c.u)*.4,.08,.6):0,brk=c.u>want+.35?clamp((c.u-want)*.32,.06,.9):(want<.08?.55:0);
  D.runFrame(1/60,{thr,brk,steer,analog:true,steerAnalog:true});
  if(o.hook)o.hook(N,S,J,n);if(o.until&&o.until(N,S,J))break;if(n%240===0)await new Promise(r=>setTimeout(r,0));}
 return{n,t:+stats.t.toFixed(1),s:+sim.s.toFixed(1),d:+sim.d.toFixed(2),state};};`;
