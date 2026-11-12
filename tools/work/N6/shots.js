// [1.2-N6] 英文版「台灣基準」文字修改前後截圖：node shots.js <tag>  （APP_HTML 指到要拍的 App 打包）
const L=require('../../harness/p25a/lib');const fs=require('fs');const path=require('path');
const TAG=process.argv[2]||'before';const PART=process.argv[3]||'ABC';const OUT=path.join(__dirname,TAG);fs.mkdirSync(OUT,{recursive:true});
const VW=393,VH=852;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud'});
const RX=/Taiwan|NT\$|eTag|Key difference|right-hand traffic|drive on the right|driving on the right|Geneva|translation|JAF/i;
(async()=>{await L.launch();
 const[ctx,pg]=await L.open('n6',{vw:VW,vh:VH,locale:'en-US',init:[L.seed({'snowdojo.settings':SET}),L.FAKE({}),'(()=>{let x=12345;Math.random=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648;};})()']});
 await L.ev(pg,`D.iapOpen();await w(800);$('iapBuy').click();await w(1500);D.iapClose&&D.iapClose();await w(300)`);
 let n=0;const snap=async(name)=>{await pg.screenshot({path:path.join(OUT,PART+String(++n).padStart(3,'0')+'_'+name+'.png')});};
 // 捲動容器逐頁拍（只拍含關鍵字的頁）
 const scrollShots=async(name,sel)=>{const info=await L.ev(pg,`const el=document.querySelector('${sel}');if(!el)return null;let s=el;while(s&&!(s.scrollHeight>s.clientHeight+4&&/auto|scroll/.test(getComputedStyle(s).overflowY)))s=s.parentElement;if(!s)s=el;window.__sc=s;s.scrollTop=0;return{h:s.scrollHeight,c:s.clientHeight}`);
  if(!info){console.log('no',sel);return;}let p=0;for(let y=0;;y+=Math.floor(info.c*0.9)){await L.ev(pg,`window.__sc.scrollTop=${y};await w(150)`);await snap(name+'_p'+(++p));if(y+info.c>=info.h)break;}};
 if(PART.includes('A')){
 // 1 大補帖
 await L.ev(pg,`D.gameBookOpen();await w(800)`);await scrollShots('book','#gmBook .sheet, #gmBook');await L.ev(pg,`$('gmBookX').click();await w(300)`);
 // 2 號誌圖鑑
 await L.ev(pg,`D.gameSignsOpen();await w(800)`);await scrollShots('signs','#gmSigns .sheet, #gmSigns');await L.ev(pg,`$('gmSignsX').click();await w(300)`);
 // 3 學習分頁（行前清單）
 await L.ev(pg,`D.openMenu();await w(300);D.gameMenuTab('check');await w(800)`);await snap('check');
 for(const w of['Documents','Get to know the car']){const okc=await L.ev(pg,`const b=[...document.querySelectorAll('#gmPane_check b, #gmPane_check .gm-chk-t, #gmPane_check *')].find(e=>e.children.length===0&&e.textContent.trim()==='${w}');if(!b)return false;b.scrollIntoView({block:'center'});b.click();await w(600);return true`);console.log('check',w,okc);if(okc)await snap('check_'+w.split(' ')[0]);await L.ev(pg,`const x=[...document.querySelectorAll('button')].find(b=>/Close|Done|Back/.test(b.textContent)&&b.offsetParent&&b.closest('.overlay,dialog,.sheet'));if(x)x.click();await w(300)`);}
 await L.ev(pg,`D.gameMenuTab('guide');await w(500)`);await snap('guide');
 }
 if(PART.includes('B')){
 // 4 題庫：說明含 Taiwan 或選項含 Taiwan 的題目
 for(const[key,bank]of[['judge','JUDGE_Q'],['judge2','JUDGE_Q2'],['judge3','JUDGE_Q3']]){
  const ids=await L.ev(pg,`const B=D.${bank};const T=s=>window.__dojo.I18N?window.__dojo.I18N.t?window.__dojo.I18N.t(s):s:s;return B.map((q,i)=>/台灣/.test(q.e+q.o.join('|')+q.q)?i:-1).filter(i=>i>=0)`);
  console.log(key,ids);
  await L.ev(pg,`D.openMenu();await w(200);D.openBrief(idx('${key}'));await w(500);if(!$('brief').hidden)$('brGo').click();await w(900)`);
  for(const i of ids){await L.ev(pg,`const opts=$('gqOpts');if(D.GQ.picked==null&&opts.firstChild)opts.firstChild.click();await w(100);D.GQ.i=${i}-1;$('gqNext').click();await w(300);$('gqOpts').firstChild.click();await w(400);$('gmQuiz').scrollTop=0;await w(100)`);
   await snap(key+'_q'+i);}
  await L.ev(pg,`$('gqQuit').click();await w(400)`);}
 }
 if(PART.includes('C')){
 // 5 關卡說明（rules、okinawa）、關於頁
 for(const k of['rules','okinawa']){await L.ev(pg,`D.openMenu();await w(200);D.openBrief(idx('${k}'));await w(900)`);await snap('brief_'+k);}
 await L.ev(pg,`D.openMenu();await w(200);D.gameAboutOpen();await w(700)`);await snap('about');
 }
 // 6 頁面上殘留的 Taiwan 字（全部 I18N 輸出）
 const outs=await pg.evaluate(()=>{try{return[...window.__dojo.I18N.outs].filter(s=>/Taiwan|NT\$|eTag/.test(s))}catch(e){return 'x'}});
 fs.writeFileSync(path.join(OUT,'taiwan_outs_'+PART+'.json'),JSON.stringify(outs,null,1));console.log('Taiwan in shown EN:',Array.isArray(outs)?outs.length:outs);
 await ctx.close();await L.done();})();
