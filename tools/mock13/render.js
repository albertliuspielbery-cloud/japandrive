// [1.3-UIMOCK] 把設計稿 HTML 截成圖（不開遊戲，只是靜態頁）
// 用法：CHROMIUM=… flock /home/claude/wk/chromium.lock node tools/mock13/render.js <清單.json> <輸出資料夾>
// 清單：[["result.html?plan=A&o=p","A_p",390,844], ...]
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const list=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),OUT=process.argv[3];fs.mkdirSync(OUT,{recursive:true});
const exe=process.env.CHROMIUM||'/opt/pw-browsers/chromium_headless_shell';
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--force-color-profile=srgb']});
 for(const [q,name,w,h] of list){const ctx=await br.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(__dirname,q.split('?')[0])+(q.includes('?')?'?'+q.split('?')[1]:''));await pg.waitForTimeout(400);
  await pg.screenshot({path:path.join(OUT,name+'.png')});console.log(name,errs.length?errs:'ok');await ctx.close();}
 await br.close();})();
