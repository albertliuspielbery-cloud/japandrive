// [1.6-EMG] 把 proto.html 的 #b1～#b4 拍成直式預覽圖（1080 寬、高度 ≤1920）
// 用法：flock /home/claude/wk/chromium.lock timeout 600 node tools/emg16/shots_board.js <輸出資料夾>
const {chromium}=require('playwright-core');const path=require('path'),fs=require('fs');const env=require('../lib/env');
const OUT=process.argv[2]||path.join(env.WORK,'emg16');fs.mkdirSync(OUT,{recursive:true});
const NAMES={b1:'緊急1_雪鏈安裝步驟.png',b2:'緊急2_讓緊急車輛畫面.png',b3:'緊急3_事故處理步驟.png',b4:'緊急4_玩法流程與決定.png'};
(async()=>{const br=await chromium.launch({executablePath:env.exe});const pg=await br.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 for(const k of Object.keys(NAMES)){await pg.goto('file://'+path.join(__dirname,'proto.html')+'#'+k);await pg.waitForTimeout(400);
  const h=await pg.evaluate(()=>document.querySelector('.board').getBoundingClientRect().height);
  await pg.screenshot({path:path.join(OUT,NAMES[k]),clip:{x:0,y:0,width:1080,height:Math.min(1920,Math.ceil(h))}});console.log(k,Math.ceil(h));}
 await br.close();})();
