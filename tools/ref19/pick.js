// [1.9-REF] 選車大預覽有沒有被反光影響：先跑一趟傍晚的市區，再畫 6 台車的預覽，開、關各一次，比像素（先各暖身一次）
// 用法：flock … node tools/ref19/pick.js <輸出資料夾>
const fs=require('fs'),path=require('path');const {open,VT}=require('../flick/cap');const OUT=path.resolve(process.argv[2]);
(async()=>{fs.mkdirSync(OUT,{recursive:true});const set={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:'on',car:'yaris',carColor:'red'};
 const {br,pg,errs}=await open(2,VT+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(set))});}catch(e){}`);
 try{const r=await pg.evaluate(async()=>{const E=window.__ev,o=[];await window.__FL.setup({lv:'city',s:330,kmh:20,tod:'dusk'},{idx:0,warm:12,pr:.4});window.__VT.stop();E('openMenu')();const nap=n=>new Promise(r=>setTimeout(r,n));await nap(400);E('gameCarPickOpen')();await nap(300);
   E(`window.__pv=(k,c)=>{s161Eng();const x=s161RenderNow(k,c);const cv=x&&x.toDataURL?x:x&&x.canvas?x.canvas:null;return cv?cv.toDataURL('image/png').split(',')[1]:(S161.E&&S161.E.buf?btoa(Array.from(S161.E.buf.filter((v,i)=>i%7===0).slice(0,200000)).map(v=>String.fromCharCode(v)).join('')):null);};`);
   for(const[k,c]of[['yaris','red'],['prius','blue'],['rs15','red'],['ryusei','silver'],['camper','pearl'],['keitr','black']]){const a=[];E('__pv')(k,c);/* 先畫一次把材質建好：第一次用到的顏色，1.8.1 也會跟第二次不同 */for(const on of[0,1]){E('REF19').npc=on;E('REF19').set({car:on,road:on});for(let i=0;i<3;i++)await nap(60);a.push(E('__pv')(k,c));}o.push([k,c,a]);}return o;});
  for(const[k,c,a]of r){fs.writeFileSync(path.join(OUT,k+'_a.png'),Buffer.from(a[1]||'','base64'));console.log(k,c,a[0]&&a[0]===a[1]?'一模一樣':'不同',a[0]&&a[0].length);}
 }catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,4)));await br.close();}})();
