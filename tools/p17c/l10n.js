// 檢查：[1.7-FORK／NAV／EXIT] 程式裡的中文字串有沒有英文（I18N_EN 的鍵）。node tools/p17c/l10n.js
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'../..');const all=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const f of ['fork17.js','nav17.js','exit17.js']){let s=fs.readFileSync(path.join(__dirname,f),'utf8');const k=s.indexOf('/* ---------- 英文 ---------- */');const body=(k>0?s.slice(0,k):s).replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'').replace(/([;{},)\s])\/\/ .*$/gm,'$1').replace(/([;{},)])\s{2,}\/\/.*$/gm,'$1');
 const out=new Set();for(const m of body.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)){const t=m[1];if(!/[\u3400-\u9fff]/.test(t)||/[ぁ-ん]{2,}(です|ます|しました)/.test(t))continue;for(const part of t.replace(/<[^>]+>/g,'\n').split('\n')){const p=part.trim();if(!p||!/[\u3400-\u9fff]/.test(p))continue;if(all.includes("'"+p+"':")||all.includes('"'+p+'":'))continue;out.add(p);}}
 console.log('== '+f);for(const x of out)console.log('  '+x);}
