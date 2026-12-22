// [1.6.1-HKV] 湯本段的每幀繪製時間（renderer.render＋readPixels 1 px 等 GPU 做完；swiftshader 2 核）＋draw call／三角形
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/hkv/perf.js <tag> <off|on|ultra>   （APP_HTML 指改前打包＝改前）
// 環境變数：PTS（預設 20,60,100,140,170,240,290,320）、NF（每點量幾幀，預設 16）、VIEWS（out,in）。輸出 tools/work/hkv/perf_<tag>_<hq>.json
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'off',PTS=(process.env.PTS||'20,60,100,140,170,240,290,320').split(',').map(Number),NF=+(process.env.NF||16),VIEWS=(process.env.VIEWS||'out,in').split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(390,844,2,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async([PTS,NF,VIEWS,HQV])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';if(st.hq!==HQV)E('hqSetLevel')(HQV);D.manual=true;
  const R=E('renderer'),gl=R.getContext(),px=new Uint8Array(4);const orig=R.render.bind(R);let rec=null;
  R.render=function(sc,cam){const t0=performance.now();orig(sc,cam);if(rec){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);rec.push([performance.now()-t0,R.info.render.calls,R.info.render.triangles]);}};
  const raf=()=>new Promise(r=>requestAnimationFrame(r));const out={};
  for(const v of VIEWS){E('visSetView')(v==='in');const i=D.LEVELS.findIndex(l=>l.key==='hakone');D.startLevel(i);E('visSetView')(v==='in');for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());
   const rows=[];for(const s of PTS){D.teleport(s,25/3.6);for(let n=0;n<25;n++){D.runFrame(1/60,D.coachPolicy());await raf();}
    rec=[];for(let n=0;n<NF;n++){D.runFrame(1/60,D.coachPolicy());await raf();}const a=rec;rec=null;const ms=a.map(x=>x[0]).sort((p,q)=>p-q);
    rows.push({s,med:+ms[ms.length>>1].toFixed(2),mean:+(ms.reduce((p,q)=>p+q,0)/ms.length).toFixed(2),dc:a[a.length-1][1],tri:a[a.length-1][2]});}
   out[v]=rows;}
  return out;},[PTS,NF,VIEWS,HQV]);
  const sum={};for(const v in r){const a=r[v];sum[v]={med:+(a.reduce((p,q)=>p+q.med,0)/a.length).toFixed(2),dc:+(a.reduce((p,q)=>p+q.dc,0)/a.length).toFixed(1),tri:Math.round(a.reduce((p,q)=>p+q.tri,0)/a.length)};}
  fs.writeFileSync(path.join(env.WORK,'hkv',`perf_${TAG}_${HQV}.json`),JSON.stringify({rows:r,sum},null,1));console.log(TAG,HQV,JSON.stringify(sum));for(const v in r)console.log(v,r[v].map(x=>x.s+':'+x.med+'ms/'+x.dc+'/'+Math.round(x.tri/1000)+'k').join(' '));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
