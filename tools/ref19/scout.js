// [1.9-REF] 找光源多的時間點：在一個地點往下跑 60 秒（虛擬時間），記號誌亮哪一色、前方對向車、前車多遠 → 拿來設 shots.js 的 warm
// 用法：flock … node tools/ref19/scout.js <地點,…>
const {open,VT}=require('../flick/cap');const {SHOTS}=require('./shots');
(async()=>{const set={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:'on',car:'yaris',carColor:'red'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(set))});}catch(e){}`);
 try{for(const k of process.argv[2].split(',')){const S=SHOTS[k];if(S.pre)await pg.evaluate(js=>window.__ev(js),S.pre);
  const r=await pg.evaluate(S=>{const E=window.__ev;return window.__FL.setup(S,{idx:S.idx||0,warm:50,pr:.3}).then(()=>{const o=[],R=E('renderer');R.setPixelRatio(.12);for(let f=50;f<50+60*50;f++){window.__FL.step();if(f%20)continue;const s=E('sim.s'),T=E('TR').cars.filter(t=>t.active&&t.obj.visible),w=(E('G19').npc||[]).filter(n=>n.visible);
    const sg=E('SIG'),A=sg.pts.geometry,c=A.attributes.col.array;let l='';for(let i=0;i<A.drawRange.count;i++)l+=c[i*3]>c[i*3+1]*1.8?'R':c[i*3]>c[i*3+1]?'Y':'G';
    o.push([f+1,Math.round(s),l,T.filter(t=>t.dir<0).map(t=>Math.round(t.s-s)).filter(d=>d>4&&d<90).join('/')||'-',T.filter(t=>t.dir>0).map(t=>Math.round(t.s-s)).filter(d=>d>4&&d<90).join('/')||'-'].join(' '));if(window.__dojo.state()!=='run')break;}window.__VT.stop();return o;});},S);
  console.log(k,S.s);console.log(r.filter(x=>x.split(' ')[3]!=='-'||x.split(' ')[4]!=='-').slice(0,40).join('\n')||r.slice(0,5).join('\n'));}
 }catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,4)));await br.close();}})();
