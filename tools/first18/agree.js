// [1.8-FST] 截圖工具共用：按過「我了解並同意」之後，1.8 的新玩家會直接進暖身 → 跳過、回首頁，季節照參數設（以前要自己點「拿法」「季節」兩張視窗）。1.7 的打包也能用（沒有 f18 就什麼都不做）。
// 用法：await pg.click('#gmConsentOK');await require('../first18/agree')(pg,'winter');
module.exports=async(pg,season)=>{await pg.waitForTimeout(500);return pg.evaluate(s=>{const D=window.__dojo;if(!D||!D.f18||!D.f18.F18.on)return false;D.f18.skip();D.g19SeasonSet(s||'winter');document.querySelectorAll('.u26-toast').forEach(e=>e.remove());return true;},season);};
