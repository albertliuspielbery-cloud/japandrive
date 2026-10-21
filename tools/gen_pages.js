// 產生測試頁（原 scratchpad r25/wrapL.js）。用法：node tools/gen_pages.js
// 讀 repo 根目錄 index.html（或 IDX），寫到 tools/work（或 WORK）：
//   test.html   強制中文、略過首次同意卡片（window.__skipConsent）—— 一般遊戲測試用
//   testC.html  強制中文、保留同意流程
//   appT.html   強制中文、App 模式（window.__APP=1）—— App／截圖用
//   en_*.html   同上三種，強制英文
//   ens_*.html  強制英文＋window.__I18N_SRC_READ=1（l10n 檢查用）
//   ps_*.html   假英文（tools/pseudo_en.js 存在時才產生）
const fs = require('fs'), path = require('path');
const env = require('./lib/env');
const H = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>';
const mk = (src, pre, lang, extra) => {
  const b = fs.readFileSync(src, 'utf8');
  const L = '<script>window.__LANG=' + JSON.stringify(lang) + ';' + (extra || '') + '</script>';
  const w = (n, s) => fs.writeFileSync(path.join(env.WORK, pre + n), s);
  w('test.html', H + L + '<script>window.__skipConsent=1</script>' + b + '</body></html>');
  w('testC.html', H + L + b + '</body></html>');
  w('appT.html', H + L + '<script>window.__APP=1</script>' + b + '</body></html>');
};
mk(env.index, '', 'zh');
mk(env.index, 'en_', 'en');
mk(env.index, 'ens_', 'en', 'window.__I18N_SRC_READ=1;');
const ps = path.join(__dirname, 'pseudo_en.js');
if (fs.existsSync(ps)) mk(env.index, 'ps_', 'en', fs.readFileSync(ps, 'utf8'));
console.log('測試頁已產生：' + env.WORK + '（來源 ' + env.index + '）');
