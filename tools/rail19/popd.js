// [1.9-RAIL] 重排那一格跳的是什麼：① 同一格、同一個鏡頭，用上一次的排法和新排法各畫一次，差 >24 階的點數；再把反光片／柱子／板子一種一種拿掉重比，看是誰
//   ② 跟 1.8.1 比：相鄰兩格（車子有在動）差多少點；重排那一格比沒重排多幾點
// 用法：flock … node tools/rail19/popd.js <off|on> <標籤> <關:里程:時速[:時段] …>　環境：APP_HTML＝1.8.1 的打包時只量 ②；N＝量幾次重排
const fs=require('fs'),path=require('path');const OUT=path.resolve(__dirname,'tmp/popd');const {open,VT}=require('../flick/cap');const [,,HQ,TAG,...L]=process.argv;fs.mkdirSync(OUT,{recursive:true});
(async()=>{const cfg={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:HQ,car:'yaris',carColor:'red'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(cfg))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`);
 try{let ix=60;for(const x of L){const[lv,s,kmh,tod]=x.split(':');const r=await pg.evaluate(async([lv,s,kmh,tod,ix,N])=>{const E=window.__ev,FL=window.__FL,l=window.__dojo.LEVELS.find(q=>q.key===lv),win=!(l.g19||(l.v19&&E('v19Sea')(l)));await FL.setup({lv,s,kmh,snow:win?1:0,tod:tod||'day'},{pr:1.5,idx:ix,warm:12});
    const R=E('renderer'),gl=R.getContext(),c=R.domElement,sc=E('scene'),cm=E('camera'),w=c.width,h=c.height;let Q=null;try{Q=E('RL19');}catch(e){}if(Q&&!Q.m)Q=null;const px=w*h;
    const grab=()=>{R.render(sc,cm);const b=new Uint8Array(px*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);return b;},dif=(a,b,m)=>{let n=0;for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(d>24){n++;if(m)m[i>>2]=1;}}return n;};
    const png=(b,gray)=>{const q=document.createElement('canvas');q.width=w;q.height=h;const g=q.getContext('2d'),I=g.createImageData(w,h);for(let y=0;y<h;y++)I.data.set(b.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);for(let i=3;i<I.data.length;i+=4)I.data[i]=255;g.putImageData(I,0,0);return q.toDataURL('image/png');};
    const go=()=>{const sm=E('sim');sm.speed=sm.u=kmh/3.6;FL.step();};const out={seq:[],pop:[],who:[]};let prev=null;
    if(!Q){for(let f=0;f<N*9;f++){go();const a=grab();if(prev)out.seq.push(dif(prev,a));prev=a;}window.__VT.stop();return{w,h,out};}
    let old=cm.matrixWorld.clone(),n0=Q.n,worst=null;const fill=E('rl19Fill'),V=E('RL19_VW');
    // 用某個鏡頭位置排一次，再用現在的鏡頭畫
    const A=(m)=>{const k=cm.matrixWorld.clone();cm.matrixWorld.copy(m);fill();cm.matrixWorld.copy(k);const e=k.elements;Q.cx=e[12];Q.cz=e[14];Q.bv=Q.ver;const l=Math.hypot(e[8],e[10]);Q.fx=-e[8]/l;Q.fz=-e[10]/l;const n1=Q.n,b=grab();if(Q.n!==n1)out.warn=(out.warn||0)+1;return b;};
    for(let f=0;f<N*12&&out.pop.length<N;f++){const m0=cm.matrixWorld.clone();go();if(Q.n===n0){prev=grab();continue;}n0=Q.n;const now=cm.matrixWorld.clone();   // 這一格剛重排過（now）；上一次排的鏡頭＝old
      const a=A(old),b=A(now);const p=dif(a,b);out.pop.push(p);if(prev)out.seq.push([dif(prev,a),dif(prev,b)]);
      const wh={};const ch=Q.ch,sv=ch.map(c=>[c.post.slice(),c.rf.slice()]);
      const refl=Q.refl;Q.refl=false;wh['沒反光片']=dif(A(old),A(now));Q.refl=refl;
      for(const c of ch)c.post.fill(0);wh['沒柱子']=dif(A(old),A(now));ch.forEach((c,i)=>c.post.set(sv[i][0]));
      Q.refl=false;for(const c of ch)c.post.fill(0);wh['只剩板子']=dif(A(old),A(now));ch.forEach((c,i)=>c.post.set(sv[i][0]));Q.refl=refl;
      Q.ln.layers.mask=0;wh['沒細線光暈']=dif(A(old),A(now));Q.ln.layers.mask=1;
      const ft=Q.foot;Q.foot=false;wh['沒柱腳']=dif(A(old),A(now));Q.foot=ft;
      out.who.push(wh);if(!worst||p>worst.n){const d=new Uint8Array(a.length);for(let i=0;i<a.length;i+=4){const k=Math.min(255,4*Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2])));d[i]=d[i+1]=d[i+2]=k;}worst={n:p,a:png(a),b:png(b),d:png(d),s:E('sim.s')};}
      const c=A(now);n0=Q.n;prev=c;old=now;}
    window.__VT.stop();return{w,h,out,worst,tri:Q.ni/3,nl:Q.nl,nt:Q.nt};},[lv,+s,+kmh,tod||'',ix++,+(process.env.N||6)]);
   const px=r.w*r.h,P=v=>(v/px*100).toFixed(4),mx=a=>Math.max(...a),av=a=>a.reduce((x,y)=>x+y,0)/a.length,nm=[lv,s,tod||'day',HQ,TAG].join('_');
   if(!r.worst){const q=r.out.seq;console.log(nm,'相鄰兩格差>24：平均',P(av(q)),'最多',P(mx(q)),'%');}
   else{for(const k of['a','b','d'])fs.writeFileSync(path.join(OUT,nm+'_'+k+'.png'),Buffer.from(r.worst[k].split(',')[1],'base64'));const S=r.out.seq,w0={};for(const k in r.out.who[0])w0[k]=[P(av(r.out.who.map(q=>q[k]))),P(mx(r.out.who.map(q=>q[k])))];
    console.log(nm,r.w+'x'+r.h,'重排',r.out.pop.length,'次　全部：平均',P(av(r.out.pop)),'最多',P(mx(r.out.pop)),'%｜拿掉一種之後（平均,最多）',JSON.stringify(w0),'｜相鄰兩格：不重排',P(av(S.map(q=>q[0]))),'重排',P(av(S.map(q=>q[1]))),'最多',P(mx(S.map(q=>q[1]))),'三角形',Math.round(r.tri),'警告',r.out.warn||0,'最糟在',r.worst.s.toFixed(1));}}
 }catch(e){console.log('ERR',e.stack);}finally{console.log('errs',JSON.stringify(errs.slice(0,4)));await br.close();}})();
