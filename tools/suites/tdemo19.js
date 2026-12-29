// [1.9-DEMO] 教練示範不撞對向車（先 python3 app/mkapp.py）：flock … node tools/suites/tdemo19.js；ONLY=tick,turn,full
//   tick：每一關有路口規則的，示範時規則每一格只跑 1 次（跑 2 次＝對向直行車、平交道變兩倍速，教練會等錯）
//   turn：沖繩 420 m 右轉，拿原本會撞的亂數（夜 4、19、20、39，日 5、19、20、39）示範到 470 m：不撞、有停下來等對向直行車、車身不過中線
//   full：示範整關要 A、沒有違規、沒有卡住。DM=關:時段:亂數,…（預設只跑兩趟）
//   X=1：把修正關掉再跑（turn、tick 應該要 FAIL，確認測試抓得到）；用 1.8.1 的打包跑也一樣
process.env.IDX181=process.env.IDX181||'{"okinawa":18}';   // 亂數跟 1.8.1 的關卡編號走，之後插新的關也不會變
const {start,parse,TICKS}=require('../demo19/run');const ONLY=(process.env.ONLY||'tick,turn,full').split(','),want=k=>ONLY.includes(k),X=process.env.X?'x':'';
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(28),info==null?'':JSON.stringify(info).slice(0,1300));};
(async()=>{const {br,pg,errs}=await start();const run=a=>pg.evaluate(a=>window.__demo(...a),a);
 if(want('tick')){const r=await pg.evaluate(TICKS),k=Object.keys(r),j=X?0:-1,bad=k.filter(q=>r[q].slice(j)[0]!==1);ok('tick-once',k.length>=8&&r.okinawa&&!bad.length,{levels:k.length,bad:bad.map(q=>[q,r[q]])});}
 if(want('turn'))for(const[t,S]of[['night',[4,19,20,39]],['day',[5,19,20,39]]]){const o=[];for(const sd of S)o.push(await run(['okinawa',t,sd,'e470'+X]));
  ok('turn-'+t,o.every(r=>r.st==='run'&&r.s>=469&&!r.viol.length&&!r.stuck&&r.dmin>.5&&r.wait.some(w=>w[0]>410&&w[0]<424)),o.map(r=>[r.sd,r.st==='run'?'過':r.ti,r.dmin,r.wait]));}
 if(want('full'))for(const[k,t,sd]of parse(process.env.DM||'okinawa:night:4,kyoto:day:0')){const r=await run([k,t,sd,X]);ok('full-'+k+'-'+t+'-'+sd,r.st==='demoend'&&r.g==='A'&&!r.viol.length&&!r.stuck,r);}
 ok('no-errors',!errs.length,errs.slice(0,3));await br.close();
 const f=res.filter(r=>!r[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,f.map(r=>r[0]).join(' '));process.exit(f.length?1:0);})().catch(e=>{console.error(e);console.log('FAIL  crash',String(e).slice(0,300));process.exit(1);});
