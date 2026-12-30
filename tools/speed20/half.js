// 空檔工作做到一半就進關：世界跟原本函式蓋的一樣嗎（車流的 4 台先後會影響後面停著的車的車牌、車色 → 基準也先建）。STOPS=s2:3,gnd:20… LV=fuji HQ=on
const {open,env}=require('./samelib');
const SEA=process.env.SEASON||'other',LV=process.env.LV||'fuji',HQ=process.env.HQ||'on';
const STOPS=(process.env.STOPS||'s2:3,bs2:3,gnd:20,shader:4,crash:6').split(',').map(x=>x.split(':'));
const snap=k=>{const E=__ev,D=__dojo,i=D.LEVELS.findIndex(l=>l.key===k);__seed(1000+i);D.manual=true;E('openBrief')(i);const sc=E('scene'),wi=sc.children.indexOf(E('world')),p='S.'+wi;const f=()=>__dump().filter(l=>l.startsWith(p+' ')||l.startsWith(p+'.')).map(l=>l.replace(p,'W'));const a=f();__step(40);const b=f();return{a,b,w:__walls()};};
(async()=>{const T0=Date.now();const O=await open(env.app,HQ,{tag:'r0',set:{season:SEA},query:'?sp20=0',init:'window.__SP20_NOIDLE=1;'});await O.pg.evaluate(()=>{__seed(5);__ev('buildTraffic')();});/* 空檔工作先建了車流的 4 台（車牌、車色的先後會影響後面停著的車）→ 基準也先建 */const B=await O.pg.evaluate(snap,LV);await O.br.close();console.log('基準',B.a.length,Math.round((Date.now()-T0)/1000)+'s');
 for(const[nm,n]of STOPS){if(Date.now()-T0>195000){console.log('時間到');break;}const N=await open(env.app,HQ,{tag:'r1',set:{season:SEA},init:'window.__SP20_NOIDLE=1;'});
  const at=await N.pg.evaluate(([nm,n])=>{__seed(5);const E=__ev,I=__dojo.sp20.I;I.L=E('sp20List()');I.i=0;let k=0,g=0;while(g++<1e5&&I.i<I.L.length){if(I.L[I.i][0]===nm&&k++>=n)break;E('sp20Step()');}return{i:I.i,at:I.L[I.i]&&I.L[I.i][0],k,gen:Object.keys(__dojo.sp20.SP20.gen),list:I.L.map(x=>x[0]).join()};},[nm,+n]);
  const R=await N.pg.evaluate(snap,LV);const d=[];for(const q of['a','b']){let c=0,ex='';for(let i=0;i<Math.max(B[q].length,R[q].length);i++)if(B[q][i]!==R[q][i]){c++;if(!ex)ex=String(B[q][i]).slice(0,150)+' ／ '+String(R[q][i]).slice(0,150);}if(c)d.push(q+' '+c+'/'+B[q].length+' '+ex);}for(const z in B.w)if(B.w[z]!==R.w[z])d.push('牆.'+z);
  console.log(d.length?'NG':'ok',nm,n,JSON.stringify(at).slice(0,300),d.join(' ； ').slice(0,700),'err',await N.pg.evaluate(()=>__dojo.sp20.SP20.err+__dojo.sp20.I.err),N.errs.filter(x=>!/toNonIndexed|willRead/.test(x)).slice(0,2));await N.br.close();}
})();
