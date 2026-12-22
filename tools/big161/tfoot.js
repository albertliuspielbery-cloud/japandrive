// [1.6.1-BIG] 交叉審查修正的檢查
//  foot   路邊速克達／機車（垂直停放、車尾往路外伸）：每台畫出來的每個頂點都在追車鏡頭碰撞的圓裡（window.__v24props，k:'prop'）；
//         另外記下擺了幾組（V25.dbg 'bikes'）。關卡：沖繩、九州、市區、停車場（LV=… 換）× 標準／高畫質（HQS=… 換）
//  train  有平交道的關卡：載入時就建好電車高細節版（BIG.tr，換關後建一次；這時鏡頭離平交道很遠，不會是靠近才建的）；沒有平交道的關卡不建
// 用法：node tools/big161/tfoot.js（用 App 打包；先 python3 app/mkapp.py）。ONLY=foot,train
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,600));};
const ONLY=(process.env.ONLY||'foot,train').split(','),LV=(process.env.LV||'okinawa,kyushu,city,park').split(','),HQS=(process.env.HQS||'off,on').split(',');
(async()=>{const {br,pg,errs}=await open(390,844,1);
 const start=(key,hq,pre)=>pg.evaluate(([key,hq,pre])=>{const E=window.__ev,D=window.__dojo;D.manual=true;E(`settings.hq='${hq}';HQL.drop=0;hqRefresh()`);if(pre)E(pre);
  const idx=D.LEVELS.findIndex(l=>l.key===key);if(idx<0)return{err:'no level '+key};try{D.openBrief(idx);D.startLevel(idx);}catch(e){return{err:String(e)};}return{ok:1};},[key,hq,pre||'']);
 if(ONLY.includes('foot'))for(const hq of HQS)for(const key of LV){
  const st=await start(key,hq,'if(window.__dojo.big16)window.__dojo.big16.BIG.footDbg=[]');if(st.err){ok(`foot ${key} ${hq}`,false,st);continue;}
  const r=await pg.evaluate(()=>{const E=window.__ev,D=window.__dojo;D.runFrame(1/30,{thr:0,brk:1,steer:0});
   const bikes=E("V25.dbg.filter(d=>d[0]==='bikes').length"),ready=window.__v24props.ready;const ck=D.big16&&D.big16.bgFootCheck?D.big16.bgFootCheck():null;
   if(D.big16)D.big16.BIG.footDbg=null;return{bikes,ready,ck};});
  if(!r.ck){console.log('INFO ',`foot ${key} ${hq}`,JSON.stringify({bikes:r.bikes}));continue;}
  ok(`foot ${key} ${hq}`,r.ready&&r.ck.bikes>0&&r.ck.out===0&&r.ck.unreg===0,{groups:r.bikes,...r.ck});}
 if(ONLY.includes('train')){
  for(const[key,rail]of[['rules',1],['kyoto',1],['hakone',1],['okinawa',0]]){
   const p0=await pg.evaluate(()=>window.__dojo.big16.BIG.stat.trPre||0);
   const st=await start(key,'on');if(st.err){ok(`train ${key}`,false,st);continue;}
   const r=await pg.evaluate(p0=>{const E=window.__ev,D=window.__dojo,B=D.big16.BIG;D.runFrame(1/30,{thr:0,brk:1,steer:0});
    const key=E("MV.tr&&MV.tr.kind")+(E("hkIs(L)")?'hk':'');return{key,has:!!(B.tr&&B.tr[key]),pre:(B.stat.trPre||0)-p0,ms:B.stat.trPreMs,n:Object.keys(B.tr||{}).length,rail:E("GRU.spots.some(s=>s.k==='rail')")};},p0);
   ok(`train ${key}`,rail?(r.rail&&r.has&&r.pre===1):(!r.rail&&r.pre===0),r);}}
 ok('no page errors',!errs.length,errs.slice(0,5));
 const nf=res.filter(r=>!r[1]).length;console.log(`tfoot: ${res.length-nf}/${res.length} PASS`);await br.close();process.exit(nf?1:0);})();
