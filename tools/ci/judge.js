// [1.8-CI] 看一項測試的完整輸出＋結束代碼，判斷過不過。比長套總表嚴：結束代碼不是 0、有 FAIL 行、總結數字沒全過、沒有總結行、errs 不是空的，都算沒過。
// 用法：node judge.js <輸出檔> <結束代碼> → 印一行 JSON；require 進來用 judge(文字, 代碼)
const fs=require('fs');
function judge(txt,code){const L=txt.split(/\r?\n/).filter(l=>!/^\[agent-proxy\]/.test(l)),why=[];let sum='',n=null,ok=null;
 const fails=L.filter(l=>/^(FAIL|NG|ERR|TIMEOUT|PAGEERROR)\b/.test(l)||/^SELFTEST.* FAIL/.test(l)).filter(l=>!/^NG count \d+ ?\//.test(l)).map(l=>l.replace(/\s+/g,' ').slice(0,300));
 for(const l of L){let m;
  if(/SUMMARY|^t[a-z0-9]+: \d+ ?\/ ?\d+|^NG count/.test(l)){sum=l.trim().slice(0,240);ok=null;n=null;
   if((m=/pass[ =](\d+) fail[ =](\d+)/.exec(l))){n=+m[1]+ +m[2];ok=+m[2]===0&&+m[1]>0;}
   else if((m=/leftovers (\d+) runs (\d+) exceptions (\d+) pageerrors (\d+)/.exec(l))){n=+m[2];ok=!+m[1]&&!+m[3]&&!+m[4]&&n>0;}
   else if((m=/^NG count (\d+) ?\/ ?(\d+)/.exec(l))){n=+m[2];ok=+m[1]===0&&n>0;}
   else if((m=/(\d+) ?\/ ?(\d+)/.exec(l))){n=+m[2];ok=m[1]===m[2]&&n>0;}}
  else if(/^errs /.test(l)&&!/^errs \[\]\s*$/.test(l))why.push('頁面錯誤 '+l.slice(0,160));}
 if(!sum){const e=L.filter(l=>/^errs \[\]\s*$/.test(l)).length,r=L.filter(l=>/^\S+\/\S+\s+\{"state":/.test(l));   // ts19 沒有總結行：每關一行 JSON，要跑到結果頁、評 A、沒有事故
  if(e&&r.length){const bad=r.filter(l=>!/"state":"result"/.test(l)||!/"grade":"A"/.test(l)||/事故:[1-9]/.test(l));n=r.length;ok=!bad.length;sum='errs [] '+(n-bad.length)+'/'+n+' 關評 A';for(const b of bad)fails.push(b.slice(0,300));}}
 if(ok===null)why.push('沒有總結行');else if(!ok)why.push('總結沒全過');
 if(code===124||code===137)why.push('逾時');else if(code!==0)why.push('結束代碼 '+code);if(fails.length)why.push(fails.length+' 行 FAIL');
 return{pass:!why.length,sum,n,why,fails:fails.slice(0,40)};}
module.exports=judge;
if(require.main===module)console.log(JSON.stringify(judge(fs.readFileSync(process.argv[2],'utf8'),+process.argv[3])));
