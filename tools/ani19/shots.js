// [1.9-ANI] 遊戲裡拍動物（引擎實拍）。先 python3 tools/ani19/inject.py && python3 app/mkapp.py
// 用法：APP_HTML=打包後的 index.html flock /home/claude/wk/chromium.lock timeout 300 node tools/ani19/shots.js 名稱 off|on|ultra 場景檔.json 輸出資料夾
// 場景：{k 名字, lv 關卡 key, s 里程, d 橫向, u 時速, tod, wx, setup 放動物的式子（A＝aniHerd、P(ds,dd)＝路上的點、E＝eval）, cam:[ds,dd,高, 看ds,看dd,看高, 視角], t 等幾秒, ui, ck, fog:[{s0,s1,d 濃度}]}
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');
const [,,TAG,HQV,FILE,OUT]=process.argv;const SC=JSON.parse(fs.readFileSync(FILE,'utf8')),SZ=(process.env.SZ||'540x480').split('x').map(Number),DPR=+(process.env.DPR||2),ONLY=process.env.ONLY?process.env.ONLY.split(','):null;fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:process.env.SEASON||'other',tires:'summer',quality:'high',hq:HQV,car:process.env.CAR||'yaris',region:'tw'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{let cur='';for(const S of SC){if(ONLY&&!ONLY.includes(S.k))continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV,cur])=>{const D=window.__dojo,Ev=window.__ev;D.manual=true;D.camHook=null;Ev('visSetView')(false);if(Ev('settings.hq')!==HQV)Ev('hqSetLevel')(HQV);try{Ev('QL.sample=function(){}');}catch(e){}
   const st=Ev('settings');if(S.wx)st.weather=S.wx;if(S.tod)st.tod=S.tod;
   const i=D.LEVELS.findIndex(l=>l.key===S.lv),lv=D.LEVELS[i];if(!lv)return{err:'沒有關卡 '+S.lv+'：'+D.LEVELS.map(l=>l.key).join(' ')};const t0=lv.tod;if(S.tod)lv.tod=S.tod;if(S.fog){lv._fog=true;lv.fogZones=S.fog;}D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());if(S.s==='MK')S.s=Math.round(lv.nk.MK)-10;D.teleport(S.s,(S.u||0)/3.6);lv.tod=t0;
   for(let n=0;n<(S.pre||6);n++)D.runFrame(1/60,D.coachPolicy());
   const posAt=Ev('posAt'),T=window.THREE,P=(a,b)=>{const p=posAt(S.s+a,b);return p;},ani=D.ani19;let info=null;
   if(S.setup)info=await (new Function('A','P','E','D','T','S','return (async()=>{'+S.setup+'})()'))(ani&&ani.aniHerd,P,Ev,D,T,S);
   if(S.t)for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());Ev('ui23Wake')(600000);const car=Ev('car');if(S.ck)Ev('visSetView')(true);
   if(S.cam){const c=S.cam,a=P(c[0],c[1]),b=P(c[3],c[4]);if(S.nocar)car.visible=false;D.camHook=cam=>{cam.position.set(a.x,a.y+c[2],a.z);cam.up.set(0,1,0);cam.lookAt(b.x,b.y+c[5],b.z);cam.fov=c[6];cam.updateProjectionMatrix();if(S.nocar)car.visible=false;};}
   Ev('cam.init=false');for(let q=0;q<3;q++){await new Promise(r=>setTimeout(r,60));D.runFrame(1/60,D.coachPolicy());}await new Promise(r=>{let n=0;const f=()=>{if(++n>=(S.fr||8))r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__h');if(!s2){s2=document.createElement('style');s2.id='__h';document.head.appendChild(s2);}s2.textContent=S.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   return{info,st:D.state(),lvl:Ev('hqLevel()'),tri:Ev('VIS.info&&VIS.info.triangles'),calls:Ev('VIS.info&&VIS.info.calls'),anierr:ani&&ani.ANI.err};},[S,HQV,cur]);
  await pg.waitForTimeout(S.wait||500);await frames(pg,2);await pg.screenshot({path:path.join(OUT,TAG+'_'+S.k+'.png'),timeout:240000});console.log(S.k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');await pg.evaluate(()=>{const h=document.getElementById('__h');if(h)h.textContent='';window.__dojo.camHook=null;const c=window.__ev('car');if(c)c.visible=true;});}
 }catch(e){console.log('例外',String(e).slice(0,1200));}finally{console.log('errs',JSON.stringify(errs.slice(0,8)).slice(0,2500));const lg=await pg.evaluate(()=>{try{return window.__ev("typeof ERRLOG!=='undefined'?ERRLOG.slice(-6):[]");}catch(e){return[];}}).catch(()=>[]);if(lg.length)console.log('log',JSON.stringify(lg).slice(0,900));await br.close();}})();
