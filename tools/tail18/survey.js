// [1.8-TAIL] 無限路後方來車（G24T）會不會撞上停下來的玩家：同一套做法跑很多顆種子，算發生率、記下每次碰撞當時的數字（離線跑物理，不畫畫面）
// 用法（App 打包，先 python3 app/mkapp.py）：SEEDS=1-40 SCEN=T,P SEA=winter,other node tools/tail18/survey.js；SECS＝最多跑幾秒；APP_HTML 指改前打包＝改前；JSON=<檔> 存全部紀錄
//   SCEN：T＝照 t36 endless-tailTraffic（教練開，後車出現 8 秒後踩死停住到 120 秒）；P＝玩家隨意（後車出現 1～40 秒後煞車，力道 0.25～1，停 10～40 秒再開，或慢慢開 8～15 km/h，共 180 秒）
//   R＝其他關卡（LV=…）：教練開，每 15～45 秒急停一次、停 8～20 秒，看後面的車（一般駕駛、路線 NPC）會不會撞上來
//   碰撞方向：rear＝後車撞上來；side＝並排擦到；cutin＝超完車切回來時碰到；front＝玩家自己撞上前面那台（P 的慢慢開不看前車，不算後車的問題）
//   C＝其他關卡（LV=…）：教練照平常開，不急停——看有沒有矯枉過正
//   O＝其他關卡（LV=…）：平常後面沒有車的關卡，把玩家放到同向的車（前車、路線車、一般駕駛）前面 25～60 m，開 2～10 秒後急停 8～18 秒再走
//   R、C、O 另外記後車的行為（METR 行，照車流系統分：tr 車流、g19 一般駕駛、npc 路線車）：fol 跟在後面的秒數、gap 平均車距幾秒、vr 後車速度÷玩家速度、
//     crawl 玩家正常開時後車不到一半速度的秒數、stuck 玩家開走了後車還停著的秒數（max 最長一次、ice 停在冰上）、start 玩家起步後幾秒跟著起步、no 12 秒還沒動
//     （都只算離玩家 60 m 內的：更遠的多半是在等自己的紅綠燈）
//     ODO 行：玩家平均里程、評分、wrong＝同向車開在對向車道上平均幾秒（wrong20＝超過 20 秒的場數）
//   VIS=0：車流車的模型不跟著移動（t36 原本的跑法）
// 同一顆種子每次結果一樣：路線、Math.random、玩家動作、後車車款都由種子決定
const {page,go}=require('./inpage');const fs=require('fs');
const [A,B]=(process.env.SEEDS||'1-10').split('-').map(Number),SCEN=(process.env.SCEN||'T,P').split(','),SEA=(process.env.SEA||'winter,other').split(','),VIS=process.env.VIS!=='0',SECS=+(process.env.SECS||840),LV=(process.env.LV||'sapporo,biei,karuizawa,citysnow,rules,city,hwy,gifu').split(',');
(async()=>{const P=await page(),pg=P.pg;
 const t0=Date.now(),rows=[];let done=0;for(let s=A;s<=B&&Date.now()-t0<SECS*1000;s++)for(const [scen,sea] of SCEN.flatMap(c=>(/[RCO]/.test(c)?LV:SEA).map(x=>[c,x]))){const r=await go(pg,{seed:s,scen,sea,vis:VIS});rows.push(r);done++;for(const h of r.hits)console.log('HIT '+JSON.stringify(Object.assign({seed:s,sea,scen},h)));if(r.acc)for(const a of r.acc)console.log('ACC '+s+' '+sea+' '+scen+' '+JSON.stringify(a));}
 const key=r=>r.sea+'/'+r.scen,g={};for(const r of rows){const k=key(r),q=g[k]||(g[k]={runs:0,runsHit:0,rear:0,side:0,cutin:0,front:0,acc:0,stops:0,deep:0,vnMax:0});q.runs++;q.stops+=r.stops;q.runsHit+=r.hits.length?1:0;q.acc+=(r.acc||[]).filter(a=>/後車/.test(a[1])).length;for(const h of r.hits){q[h.dir]++;q.vnMax=Math.max(q.vnMax,h.vn);q.deep=Math.max(q.deep,h.deep);}}
 const mm={};for(const r of rows)if(r.m)for(const k in r.m){const q=r.m[k],z=mm[r.sea+'/'+r.scen+' '+k]||(mm[r.sea+'/'+r.scen+' '+k]={runs:0,fol:0,near:0,nearN:0,vr:0,vn:0,crawl:0,stuck:0,iceStop:0,max:0,start:[],noStart:0});z.runs++;for(const f of['fol','near','nearN','vr','vn','crawl','stuck','iceStop','noStart'])z[f]+=q[f];z.max=Math.max(z.max,q.max);z.start.push(...q.start);}
 for(const k in mm){const z=mm[k],S=z.start.sort((a,b)=>a-b);console.log('METR '+k+' '+JSON.stringify({runs:z.runs,fol:Math.round(z.fol),gap:+(z.near/Math.max(z.nearN,1)).toFixed(2),nearN:Math.round(z.nearN),vr:+(z.vr/Math.max(z.vn,1)).toFixed(3),vn:Math.round(z.vn),crawl:+z.crawl.toFixed(1),stuck:+z.stuck.toFixed(1),ice:+z.iceStop.toFixed(1),max:z.max,start:S.length?S[S.length>>1]:null,start90:S.length?S[S.length*.9|0]:null,startN:S.length,no:z.noStart}));}
 const oc={};for(const r of rows)for(const v of r.ov||[]){const k=r.sea+' '+v[0];oc[k]=(oc[k]||0)+1;}if(Object.keys(oc).length)console.log('OVN '+JSON.stringify(oc));
 const od={};for(const r of rows)if(r.odo!=null){const z=od[r.sea+'/'+r.scen]||(od[r.sea+'/'+r.scen]={n:0,odo:0,g:{},w:0,wn:0});z.n++;z.odo+=r.odo;z.w+=r.wrong||0;if(r.wrong>20)z.wn++;if(r.grade)z.g[r.grade]=(z.g[r.grade]||0)+1;}for(const k in od)console.log('ODO '+k+' '+JSON.stringify({n:od[k].n,avg:Math.round(od[k].odo/od[k].n),grade:od[k].g,wrong:+(od[k].w/od[k].n).toFixed(1),wrong20:od[k].wn}));
 if(process.env.JSON)fs.writeFileSync(process.env.JSON,JSON.stringify(rows));for(const k in g)console.log('TAIL '+k+' '+JSON.stringify(g[k]));console.log('errs',JSON.stringify(P.errs.filter(e=>!/ERR_FAILED|net::/.test(e)).slice(0,5)));console.log('SUMMARY survey seeds '+A+'-'+(rows.length?rows[rows.length-1].seed:A)+' runs '+done+' '+Math.round((Date.now()-t0)/1000)+'s');await P.br.close();})().catch(e=>{console.log('FAIL survey',e.stack);process.exit(1);});
