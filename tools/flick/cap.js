// [1.8.1-FLICK] 閃爍計①：iPhone 條件下逐格拍（虛擬時鐘，1/60 秒一格，車照教練開），同一份程式、同一個亂數 → 每一格的世界狀態完全一樣，
//   只差「怎麼畫」（解析度、反鋸齒），所以可以跟高倍取樣的參考圖逐格比（flick.py 算）。
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/flick/cap.js <輸出資料夾> <設定,…> <場景,…|all>
//   設定＝<標準 std｜高畫質 hi｜極高 ultra>[+選項…]：選項 ref（3 倍解析度＋4x MSAA＝參考圖）、pr2／pr1.75（強制解析度）、aa（畫布 4x MSAA）、near.5（近平面）、noflick（關掉 [1.8.1-FLICK]，如果有的話）
//   環境：APP_HTML＝要量的打包（預設 app/www/index.html）、N＝格數（預設 8）、SZ＝393x852、WARM＝正式拍之前先跑幾格（預設 40）、STEP＝每拍一張前進幾格（預設 1）
// 輸出：<資料夾>/<場景>_<設定>/f000.bin（RGB，檔頭 8 bytes：寬、高 uint32）＋ info.json
const fs=require('fs'),path=require('path');const OUT=path.resolve(process.argv[2]||'flick_out'),CFGS=(process.argv[3]||'std').split(','),WH=process.argv[4]||'all';
const env=require('../lib/env');const {chromium}=require('playwright-core');
const N=+(process.env.N||8),WARM=+(process.env.WARM||40),STEP=+(process.env.STEP||1),[VW,VH]=(process.env.SZ||'393x852').split('x').map(Number);
const {SC}=require('./scenes');
const VT='window.__SCc='+JSON.stringify(SC.city)+';'+fs.readFileSync(path.join(__dirname,'vclock.js'),'utf8')+fs.readFileSync(path.join(__dirname,'page.js'),'utf8');
const list=Object.keys(SC).filter(k=>WH==='all'||WH.split(',').includes(k));   // 照固定順序跑（虛擬時間只能往前）
async function open(dpr,init,co){const src=fs.readFileSync(env.app,'utf8'),HOOK='window.__dojo={';if(src.split(HOOK).length!==2)throw new Error('hook');const dir=path.dirname(env.app),PAGE=path.join(dir,'__flick.html');
 fs.writeFileSync(PAGE,src.replace(HOOK,'window.__ev=s=>eval(s);'+HOOK));
 const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb','--ignore-gpu-blocklist']});
 const ctx=await br.newContext(Object.assign({viewport:{width:VW,height:VH},deviceScaleFactor:dpr,isMobile:true,hasTouch:true},co));const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text().slice(0,200));});
 await pg.route('https://**',r=>r.abort());await pg.addInitScript(init);await pg.goto('file://'+PAGE,{timeout:300000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await pg.waitForTimeout(600);return{br,pg,errs};}
module.exports={open,VT};
if(require.main===module)(async()=>{
 for(const cfg of CFGS){const [q,...op]=cfg.split('+'),HQ={std:'off',hi:'on',ultra:'ultra'}[q],ref=op.includes('ref'),aa=ref||op.includes('aa'),pr=ref?3:+((op.find(x=>/^pr/.test(x))||'').slice(2)||0),near=+((op.find(x=>/^near/.test(x))||'').slice(4)||0);
  const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:HQ,car:'yaris',carColor:'red'});
  const init=VT+`window.Capacitor=undefined;window.__FLICK_OFF=${op.includes('noflick')?1:0};try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`+
   (aa?`{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(/webgl/.test(t))o=Object.assign({},o,{antialias:true});return g.call(this,t,o);};}`:'');
  const {br,pg,errs}=await open(3,init);
  try{for(const k of list){const S=SC[k];if(!S){console.log('no scene',k);continue;}const t0=Date.now(),dir=path.join(OUT,k+'_'+cfg);fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
   if(S.pre)await pg.evaluate(js=>window.__ev(js),S.pre);const info=await pg.evaluate(([S,o])=>window.__FL.setup(S,o),[S,{pr,near,warm:WARM,idx:Object.keys(SC).indexOf(k)}]);if(S.mid)await pg.evaluate(js=>{window.__ev(js);for(let i=0;i<5;i++)window.__FL.step();},S.mid);   // [1.9-REF] pre／mid：開關前、開拍前要做的事（固定路線種子、擺車、藏雨絲）
   const meta=[];
   if(process.env.ENC){for(let f=0;f<N;f+=4){const a=await pg.evaluate(([n,Q])=>{const o=[],c=window.__ev('renderer').domElement;for(let i=0;i<n;i++){window.__FL.step();o.push(c.toDataURL('image/jpeg',Q).split(',')[1]);}return o;},[Math.min(4,N-f),+process.env.ENC]);a.forEach((b,i)=>fs.writeFileSync(path.join(dir,'f'+String(f+i).padStart(4,'0')+'.jpg'),Buffer.from(b,'base64')));}}   // ENC=0.97：連續很多格（做影片）存 JPEG
   else for(let f=0;f<N;f++){const r=await pg.evaluate(STEP=>{const E=window.__ev;for(let i=0;i<STEP;i++)window.__FL.step();const R=E('renderer'),gl=R.getContext(),c=R.domElement,w=c.width,h=c.height,b=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);
      const o=new Uint8Array(w*h*3);for(let y=0;y<h;y++){let p=(h-1-y)*w*4,q=y*w*3;for(let x=0;x<w;x++){o[q++]=b[p];o[q++]=b[p+1];o[q++]=b[p+2];p+=4;}}
      let s='';for(let i=0;i<o.length;i+=32766)s+=btoa(String.fromCharCode.apply(null,o.subarray(i,i+32766)));   // 32766 可被 3 整除 → base64 片段可直接相接
      return Object.assign(window.__FL.info(),{w,h,s});},STEP);
     const S2=r.s;delete r.s;const hd=Buffer.alloc(8);hd.writeUInt32LE(r.w,0);hd.writeUInt32LE(r.h,4);fs.writeFileSync(path.join(dir,'f'+String(f).padStart(3,'0')+'.bin'),Buffer.concat([hd,Buffer.from(S2,'base64')]));meta.push(r);}
   await pg.evaluate(()=>window.__VT.stop());fs.writeFileSync(path.join(dir,'info.json'),JSON.stringify({k,cfg,S,info,meta},null,1));
   console.log(k,cfg,JSON.stringify(Object.assign({},info,{cam:0})),'tris',meta[0]&&meta[0].tris,((Date.now()-t0)/1000).toFixed(1)+'s');}
  }catch(e){console.log('ERR',cfg,e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}}
})();
