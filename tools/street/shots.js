// [1.3-STREET] 改前／改後截圖（直式手機 430×932 @2x）
// 用法：flock … node tools/street/shots.js <tag> <hq> <out_dir> [scenes.json]
//   改後先拍（會把每個場景實際用的 s 存到 out_dir/<tag>_pos.json）；改前用 APP_HTML=<main 打包> 並傳同一個 pos 檔，位置完全相同
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');
const tag=process.argv[2]||'after',HQV=process.argv[3]||'on',OUT=process.argv[4],POS=process.argv[5];fs.mkdirSync(OUT,{recursive:true});
// 場景：關卡、時段、天氣、要找的東西（從 ST 找最近的；改前用存下來的 s）
const SC=[
 {id:'city',key:'city',tod:'day',weather:'clear',want:'bus',back:16},
 {id:'rural',key:'karuizawa',tod:'day',weather:'clear',want:'pole',back:18,range:[300,2300]},
 {id:'snow',key:'down',tod:'day',weather:'clear',want:'yab',back:14},
 {id:'night',key:'free',tod:'night',weather:'clear',want:'vend',back:30,hl:1},
 {id:'rain',key:'rain',tod:'night',weather:'rain',want:'vend',back:15,hl:1},
];
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,2,{init:`window.__LANG='zh';window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const pos=POS?JSON.parse(fs.readFileSync(POS,'utf8')):{};const used={};
 try{for(const sc of SC){if(process.env.ONLY&&!process.env.ONLY.split(',').includes(sc.id))continue;
  const r=await pg.evaluate(async([sc,s0])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.tod=sc.tod;st.weather=sc.weather==='rain'?'auto':'clear';
   D.manual=true;D.camHook=null;try{E('visSetView')(false);}catch(e){}const i=D.LEVELS.findIndex(l=>l.key===sc.key);window.__seed(1000+i);D.openBrief(i);D.startLevel(i);
   for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   if(sc.hl)try{E('typeof g19HlSet==="function"&&g19HlSet(1)');}catch(e){}
   let s=s0;if(s==null){const ST=E('typeof ST!=="undefined"?ST:null');const TL=E('totalLen');const rg=sc.range||[30,TL-30];let cand=[];
    if(ST&&ST.stats){if(sc.want==='yab'||sc.want==='wet'){cand=[TL*.35];}
     else{for(const[k,ps]of ST.dbg){if(ps<rg[0]||ps>rg[1])continue;if(k===sc.want)cand.push(ps);}
      if(sc.want==='vend'){for(const x of ST.shops)if(x.s>rg[0]&&x.s<rg[1])cand.push(x.s);}
      if(!cand.length)for(const[k,ps]of ST.dbg)if(ps>rg[0]&&ps<rg[1])cand.push(ps);}}
    s=(cand.length?cand[Math.floor(cand.length/2)]:TL*.4)-sc.back;}
   E('placeSim('+s+',1.5,0,0)');for(let n=0;n<90;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const raf=()=>new Promise(r=>requestAnimationFrame(r));for(let k=0;k<6;k++)await raf();
   return{s,lvl:E('hqLevel()'),tod:E('TOD.key'),st:E('typeof ST!=="undefined"&&ST.stats?ST.stats.cnt:null')};},[sc,pos[sc.id]]);
  used[sc.id]=r.s;await frames(pg,8);await pg.screenshot({path:path.join(OUT,tag+'_'+sc.id+'.png')});console.log(tag,sc.id,JSON.stringify(r));}
 }finally{if(!POS)fs.writeFileSync(path.join(OUT,tag+'_pos.json'),JSON.stringify(used));console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
