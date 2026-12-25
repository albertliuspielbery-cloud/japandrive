// 共用路徑設定：所有測試／截圖腳本都從這裡拿路徑，不寫死絕對路徑。
// 可用環境變數覆寫：
//   CHROMIUM     headless Chromium 執行檔（預設找 $PW_BROWSERS/chromium_headless_shell-*/*/headless_shell，PW_BROWSERS 預設 /opt/pw-browsers）
//   WORK         測試頁與輸出所在的工作資料夾（預設 tools/work，由 gen_pages.js 產生）
//   IDX          要檢查原始碼的 index.html（預設 repo 根目錄 index.html）
//   APP_HTML     App 打包後的 index.html（預設 app/www/index.html，先跑 python3 app/mkapp.py）
// 注意：require 這個檔案時會把工作目錄切到 WORK（舊腳本用 process.cwd() 找 test.html 等測試頁）。
const path = require('path'), fs = require('fs'), cp = require('child_process');
const TOOLS = path.resolve(__dirname, '..');
const ROOT = path.resolve(TOOLS, '..');
const WORK = path.resolve(process.env.WORK || path.join(TOOLS, 'work'));

function findExe() {
  if (process.env.CHROMIUM) return process.env.CHROMIUM;
  const base = process.env.PW_BROWSERS || '/opt/pw-browsers';
  try {
    const out = cp.execSync(`ls -d ${base}/chromium_headless_shell-*/*/headless_shell 2>/dev/null | sort -V | tail -1`, { shell: '/bin/bash' }).toString().trim();
    if (out) return out;
  } catch (e) {}
  throw new Error('找不到 headless Chromium，請設定 CHROMIUM=<headless_shell 或 chrome 執行檔路徑>');
}

const env = {
  TOOLS, ROOT, WORK,
  index: path.resolve(process.env.IDX || path.join(ROOT, 'index.html')),
  three: path.join(ROOT, 'app', 'vendor', 'three.min.js'),
  fonts: path.join(ROOT, 'app', 'vendor', 'fonts'),
  app: path.resolve(process.env.APP_HTML || path.join(ROOT, 'app', 'www', 'index.html')),
  tapp: path.join(TOOLS, 'suites', 'tapp.js'),
};
// env.http ＋ 絕對路徑＝用 http 開本機檔案（取代 'file://' ＋ 絕對路徑）。會重新載入再看存檔的測試一定要用這個：
// 無頭瀏覽器用 file:// 重新載入後，localStorage 常常整份是空的，跟遊戲無關（tools/m18/reload.js：file:// 40 次掉 16 次、http 80 次掉 0 次）。只給 repo 和 WORK 裡的檔案。
let srv = null;
const MIME = { html: 'text/html; charset=utf-8', js: 'application/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2' };
Object.defineProperty(env, 'http', { enumerable: false, get: () => {
  if (!srv) {
    srv = require('http').createServer((q, r) => {
      const f = path.normalize(decodeURIComponent(q.url.split(/[?#]/)[0]));
      if (![ROOT, WORK].some(d => f.startsWith(d + path.sep)) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': MIME[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r);
    }).listen(0); srv.unref();
  }
  return 'http://localhost:' + srv.address().port;
} });
Object.defineProperty(env, 'exe', { enumerable: true, get: () => env._exe || (env._exe = findExe()) });

fs.mkdirSync(WORK, { recursive: true });
process.chdir(WORK);
module.exports = env;
