// [1.8-TREE] 盤點：每一關「看得到＝撞得到、撞得到＝看得到」（所有樹種）。tools/tree18/run.sh tools/tree18/hitrun.js <off|on> [關卡,…]　OLD=1＝改前的登記　PER=3＝牆拿掉、每種樹挑 3 棵　V=1＝全部列出
const {open}=require('../hq/lib');const HQV=process.argv[2]||'off';
(async()=>{const {br,pg,errs}=await open(300,500,1,{init:`localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});
 try{await pg.evaluate(require('./treehit'));await pg.evaluate(require('./load'));await pg.evaluate(q=>window.__ev('hqSetLevel')(q),HQV);const K=process.argv[3]?process.argv[3].split(','):await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));
  for(const k of K){const t0=Date.now(),r=await pg.evaluate(async([k,old,per])=>{const E=window.__ev;await window.__load(k,true);if(!E('world')||E('!!(L.pad||L.quiz||!pts||pts.length<40)'))return null;E('WD18.noHit='+!!old);const r=E('window.__hits('+(+per||'')+')');E('WD18.noHit=false');r.err=E('WD18.err');return r;},[k,process.env.OLD,process.env.PER]);
   if(!r)continue;console.log(HQV,k,'樹',r.n,'車開得到',r.can,'樹的盒',r.box,'| 撞不到',r.miss.length,'看不到',r.ghost.length,'太大',r.fat.length,'| 掃描 ms',r.ms.join('+'),process.env.PER?JSON.stringify(r.sp):'',r.err?'錯誤 '+JSON.stringify(r.err):'',((Date.now()-t0)/1000).toFixed(0)+'s');
   for(const n of['miss','ghost','fat'])for(const m of r[n].slice(0,process.env.V?999:12))console.log('   ',{miss:'撞不到',ghost:'看不到',fat:'太大'}[n],m);}
 }catch(e){console.log('EXC',String(e).slice(0,900));}finally{const x=errs.filter(e=>!/ERR_FAILED/.test(e));if(x.length)console.log('errs',JSON.stringify(x.slice(0,3)));await br.close();}})();
