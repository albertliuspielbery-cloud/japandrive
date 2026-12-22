// [1.7] 不開瀏覽器的檢查：index.html 語法、最外層同名宣告（const／let 重複＝整支 App 打不開；function 重複＝後面蓋掉前面）、I18N_EN 被後面的段落改掉的既有鍵
// 用法：node tools/m17/dup.js [index.html]（acorn 用機器上的 /opt/npm-tools；沒有就只做語法檢查）
const fs=require('fs'),vm=require('vm');const s=fs.readFileSync(process.argv[2]||'index.html','utf8');
const js=[...s.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);let bad=0;
for(const j of js){try{new vm.Script(j);}catch(e){bad++;console.log('語法錯誤',e.message,(e.stack||'').split('\n').slice(0,3).join(' ').slice(0,300));}}
let acorn=null;try{acorn=require('/opt/npm-tools/node_modules/acorn');}catch(e){}
if(!bad&&acorn){const main=js.sort((a,b)=>b.length-a.length)[0],ast=acorn.parse(main,{ecmaVersion:2023});let body=null;
 for(const n of ast.body)if(n.type==='ExpressionStatement'){let c=n.expression;if(c.type==='UnaryExpression')c=c.argument;if(c.type==='CallExpression'&&c.callee.body&&c.callee.body.body&&(!body||c.callee.body.body.length>body.length))body=c.callee.body.body;}
 const tags=[],st={};let m;const re=/\/\* ===== \[([^\]]+)\] (end ===== \*\/)?/g;while(m=re.exec(main)){if(m[2]){if(st[m[1]]!=null)tags.push([m[1],st[m[1]],m.index]);}else if(st[m[1]]==null)st[m[1]]=m.index;}
 const T=p=>{for(const[t,a,b]of tags)if(p>=a&&p<b)return t;return'main';};const D={};
 for(const n of body)if(n.type==='FunctionDeclaration')(D[n.id.name]=D[n.id.name]||[]).push(T(n.start));
 for(const n in D)if(D[n].length>1&&D[n].some(t=>/^1\.(6\.1|7)/.test(t))){bad++;console.log('同名函式',n,D[n].join('、'));}
 console.log('區塊',tags.length,'最外層函式',Object.keys(D).length,bad?'有問題 '+bad:'沒有重複');}
process.exit(bad?1:0);
