// 新舊兩份網頁蓋出來的世界要一模一樣：每一關照同樣步驟走（點關卡 → 畫 3 格 → 開始 → 教練開 4 秒 → 再比一次），逐物件比雜湊
//   BASE=<舊打包> NEW=<新打包，預設 app/www> HQ=on LV=a,b（預設全部） PART=0of4 ORDER=seq|solo（seq＝同一頁一關接一關；solo＝每關重開）
//   IDLE=1 新版先把選單空檔的工作全部做完再開始（舊版照同樣先後建車流的車、規則用的車；其他都是只有新版才先做的快取）→ 世界還是要一樣
//   MENU=n 在選單先走幾格（讓閒置時預先做的工作跑完）；結果存 SAVE=<資料夾>（舊版的下次直接拿來比）
const {open,env}=require('./samelib');const fs=require('fs'),path=require('path'),cr=require('crypto');
const BASE=process.env.BASE||'/home/claude/wk/base191/www/index.html',NEW=process.env.NEW||env.app,HQ=process.env.HQ||'on',SAVE=process.env.SAVE||'/tmp/s20/same',MENU=+(process.env.MENU||10);fs.mkdirSync(SAVE,{recursive:true});
const drive=(k)=>{const D=window.__dojo,E=window.__ev,i=D.LEVELS.findIndex(l=>l.key===k),lv=D.LEVELS[i],o={k};__seed(1000+i);D.manual=true;const t0=__real();E('openBrief')(i);o.ms=Math.round(__real()-t0);o.a=__dump();o.wa=__walls();__step(50);o.b=__dump();o.rb=__ref();
 if(lv.quiz)return o;E('startRun')();__step(1);let n=0;while(D.state()==='run'&&n<240){D.runFrame(1/60,D.coachPolicy());n++;}__step(1);o.c=__dump();o.wc=__walls();o.rc=__ref();o.n=n;return o;};
(async()=>{const h=cr.createHash('md5').update(fs.readFileSync(BASE)).digest('hex').slice(0,8);let keys=process.env.LV?process.env.LV.split(','):null;const set=process.env.WINTER?{season:'winter',tires:'snow'}:{};
 const run=async(app,tag,ks,sink)=>{let S=null;for(const k of ks){if(!S||process.env.ORDER==='solo'){if(S)await S.br.close();S=await open(app,HQ,{tag,menu:MENU,set,init:process.env.IDLE?'':'window.__SP20_NOIDLE=1;'});if(process.env.IDLE)await S.pg.evaluate(()=>{const E=window.__ev,D=window.__dojo;__seed(5);if(D.sp20)D.sp20.idle();else{E('buildTraffic')();E('gameNpcPool')();}});}try{const r=await S.pg.evaluate(drive,k);sink(k,r);}catch(e){sink(k,{k,err:String(e).slice(0,300)});}if(S.errs.length){console.log('  ['+tag+'] '+k+' 訊息',S.errs.splice(0).slice(0,3).join(' | '));}}await S.br.close();};
 if(!keys){const S=await open(NEW,HQ,{tag:'n',menu:2,set});keys=await S.pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));await S.br.close();}
 if(process.env.PART){const[i,n]=process.env.PART.split('of').map(Number);keys=keys.filter((k,j)=>j%n===i);}
 const f=k=>path.join(SAVE,[h,HQ,process.env.WINTER?'w':'s',(process.env.ORDER||'seq')+(process.env.IDLE?'i':''),MENU,process.env.PART||'x',(process.env.LV||'all').length>40?'lv':process.env.LV||'all',k].join('_')+'.json');
 const need=keys.filter(k=>!fs.existsSync(f(k)));if(need.length)await run(BASE,'b',keys,(k,r)=>fs.writeFileSync(f(k),JSON.stringify(r)));
 if(process.env.ONLYBASE)return;let bad=0;await run(NEW,'n',keys,(k,r)=>{const b=JSON.parse(fs.readFileSync(f(k)));const D=[];if(b.err||r.err)D.push('err '+(b.err||'')+' / '+(r.err||''));for(const q of['a','b','c']){const x=b[q]||[],y=r[q]||[];let n=x.length!==y.length?1:0,ex='';for(let i=0;i<Math.max(x.length,y.length);i++)if(x[i]!==y[i]){n++;if(!ex)ex='\n      舊 '+String(x[i]).slice(0,700)+'\n      新 '+String(y[i]).slice(0,700);}if(n)D.push(`${q}: ${n}/${x.length} 個物件不同（新 ${y.length}）`+(process.env.V?ex:''));}
   for(const q of['wa','wc','rb','rc'])for(const z in b[q]||{})if((b[q]||{})[z]!==(r[q]||{})[z])D.push(q+'.'+z+' 不同');if(b.n!==r.n)D.push('步數');
   if(D.length)bad++;console.log((D.length?'NG ':'OK ')+k+' 物件 '+((r.a||[]).length)+'/'+((r.b||[]).length)+'/'+((r.c||[]).length)+' 蓋 '+b.ms+'→'+r.ms+' ms'+(D.length?'\n   '+D.join('\n   '):''));if(process.env.SAVEN)fs.writeFileSync(path.join(SAVE,'new_'+HQ+'_'+k+'.json'),JSON.stringify(r));});
 console.log('SUMMARY same HQ='+HQ+' '+(keys.length-bad)+'/'+keys.length);})();
