// [1.5-SNOWGAP] [1.4.1-SIGNPOLE] 拉高的牌子改前／改後要一樣：每關每種畫質記下 SGP.up（種類、位置、拉高幾公尺）
// 用法：flock … node tools/snowgap/sgpcmp.js <輸出.json> [off,on]（APP_HTML 指 main 打包＝改前）；比較：node tools/snowgap/sgpcmp.js --cmp 改前.json 改後.json
const fs=require('fs'),path=require('path');
if(process.argv[2]==='--cmp'){const A=JSON.parse(fs.readFileSync(process.argv[3])),B=JSON.parse(fs.readFileSync(process.argv[4]));let diff=0,n=0;
 for(const k of Object.keys(A)){n++;const a=JSON.stringify(A[k]),b=JSON.stringify(B[k]);if(a!==b){diff++;console.log('DIFF',k,'\n  before',a.slice(0,400),'\n  after ',b.slice(0,400));}}
 console.log(`sgpcmp: ${n-diff}/${n} same  SUMMARY`);process.exit(diff?1:0);}
const {open}=require('../hq/lib');
(async()=>{const OUT=path.resolve(process.argv[2]||'sgp.json'),HQS=(process.argv[3]||'off,on').split(',');const {br,pg,errs}=await open(390,844,1);const res={};
 const keys=await pg.evaluate(()=>window.__dojo.LEVELS.filter(l=>window.__ev('v22wLevelOk')(l)&&!l.pad).map(l=>l.key));
 for(const hq of HQS)for(const key of keys){res[hq+':'+key]=await pg.evaluate(([key,hq])=>{const E=window.__ev,D=window.__dojo;D.manual=true;E(`settings.hq='${hq}';HQL.drop=0;hqRefresh()`);const idx=D.LEVELS.findIndex(l=>l.key===key);
   if(D.LEVELS[idx].endless)D.seed(4242);D.openBrief(idx);if(D.LEVELS[idx].endless)D.seed(4242);D.startLevel(idx);return{raised:E('SGP.raised'),up:E('SGP.up')};},[key,hq]);}
 fs.writeFileSync(OUT,JSON.stringify(res,null,0));console.log('saved',OUT,Object.keys(res).length,'errs',errs.slice(0,3));await br.close();})();
