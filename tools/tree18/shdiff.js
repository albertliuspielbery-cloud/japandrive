// [1.8-TREE] 樹影片數：改前、改後各載入幾次，每一種影子（k）各幾片；同一種模式每次載入本來就差多少。tools/tree18/run.sh tools/tree18/shdiff.js <off|on> <關卡:里程,…> [次數]
const {open}=require('../hq/lib');const HQV=process.argv[2],L0=process.argv[3].split(',').map(x=>x.split(':')),N=+(process.argv[4]||3);
(async()=>{const {br,pg}=await open(300,500,1,{init:`localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});
 try{await pg.evaluate(require('./collect'));await pg.evaluate(require('./load'));await pg.evaluate(q=>window.__ev('hqSetLevel')(q),HQV);const ks=[...new Set(L0.map(x=>x[0]))];
  for(const k of ks){const S=L0.filter(x=>x[0]===k).map(x=>+x[1]);const r=await pg.evaluate(async([k,S,N])=>{const E=window.__ev,o=[];for(const on of[false,true])for(let n=0;n<N;n++){await window.__load(k,on);const t0=performance.now();E('lbShAll()');const ms=Math.round(performance.now()-t0);
      o.push([on?'改後':'改前',ms+'ms',...JSON.parse(E(`JSON.stringify(${JSON.stringify(S)}.map(s=>{const c={};let n=0;for(let b=lbBi(s-45);b<=Math.min(LB.bk.length-1,lbBi(s+230));b++)for(const x of LB.bk[b].list||[])if(x.s>=s-45&&x.s<=s+230){c[x.k]=(c[x.k]||0)+1;n++;}return s+'：'+n+' '+JSON.stringify(c);}))`))]);}
     const src=JSON.parse(E(`JSON.stringify((()=>{const c={};for(const x of LB.src)c[x.t]=(c[x.t]||0)+1;return c;})())`));return{o,src};},[k,S,N]);console.log(k,JSON.stringify(r.src));for(const x of r.o)console.log('  ',x.join('  '));}
 }catch(e){console.log('EXC',String(e).slice(0,400));}finally{await br.close();}})();
