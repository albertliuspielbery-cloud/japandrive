// [1.9-ANI] 新動物的檢查。用法：先 python3 app/mkapp.py，flock /home/claude/wk/chromium.lock node tools/suites/tani19.js
//   PART=down（預設）撞後不浮空：真的撞猴子（上坡、下坡、雪地）、鹿、熊（上坡、下坡），結果畫面出來後量真正的頂點：倒好了、最低點貼地（−5～+3 公分）、前後兩頭都碰到地；碎片都是灰黑色；
//     路邊的野豬、羚羊、狸貓、雞、狐狸、貓撞後沒有離地。HQ=off|on|ultra；ONLY=mkUp,…（要拍圖用 tools/ani19/down.js）
//   PART=night 夜晚看得到：標準、高、極高，鹿、棕熊、黑熊、猴子、狐狸在 15、20、30 公尺跟背景的明暗比，6 公尺不發白（HQS=、KINDS= 可以縮小；說明在 tools/ani19/night.js）
if(process.env.PART==='night'){process.argv[2]='t';process.argv[3]='';process.env.TEST='1';require('../ani19/night.js');}
else{process.argv[2]='t';process.argv[3]=process.env.HQ||'off';process.argv[4]='';process.env.NOPIC='1';require('../ani19/down.js');}
