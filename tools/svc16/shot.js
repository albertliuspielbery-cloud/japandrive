// [1.6-SVC] 把 preview.html 四張看板截成 1080×1920 PNG
// 用法：flock /home/claude/wk/chromium.lock node tools/svc16/shot.js <輸出資料夾>
const {chromium}=require('playwright-core');const path=require('path');
const out=process.argv[2]||'/home/claude/out16/svc';
const names=['1_加油機畫面原型','2_加油流程步驟','3_投幣停車場原型','4_玩法流程'];
(async()=>{const br=await chromium.launch({executablePath:process.env.CHROMIUM});
 const pg=await br.newPage({viewport:{width:1080,height:1920}});
 for(let i=0;i<4;i++){await pg.goto('file://'+path.join(__dirname,'preview.html')+'?b='+(i+1));await pg.waitForTimeout(300);
  const over=await pg.evaluate(()=>{const s=document.querySelector('.board.on');return s.scrollHeight-1920;});
  await pg.screenshot({path:path.join(out,names[i]+'.png')});console.log(names[i],'overflow',over);}
 await br.close();})();
