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
 for(const n in D)if(D[n].length>1&&D[n].some(t=>/^1\.(6\.1|7|8)/.test(t))){bad++;console.log('同名函式',n,D[n].join('、'));}
 console.log('區塊',tags.length,'最外層函式',Object.keys(D).length,bad?'有問題 '+bad:'沒有重複');}
// I18N=1：1.6.1／1.7／1.8 段落登記的英文，同一個中文鍵有不同英文的列出來（①同一段裡自己不同＝後面的蓋掉前面的 ②跟別段或全 App 既有的不同＝既有的留著，這一句不會用到）。只列出，不算失敗
if(!bad&&acorn&&process.env.I18N){const walk=require('/opt/npm-tools/node_modules/acorn-walk'),HAN=/[\u3400-\u9fff]/,lit=n=>n&&n.type==='Literal'&&typeof n.value==='string'?n.value:n&&n.type==='TemplateLiteral'&&!n.expressions.length?n.quasis[0].value.cooked:null;
 const main=js.sort((a,b)=>b.length-a.length)[0],ast=acorn.parse(main,{ecmaVersion:2023}),tags=[],st={};let m;const re=/\/\* ===== \[([^\]]+)\] (end ===== \*\/)?/g;while(m=re.exec(main)){if(m[2]){if(st[m[1]]!=null)tags.push([m[1],st[m[1]],m.index]);}else if(st[m[1]]==null)st[m[1]]=m.index;}
 const T=p=>{for(const[t,a,b]of tags)if(p>=a&&p<b)return t;return'main';},I={},put=(k,t,v,p)=>{(I[k]=I[k]||[]).push([t,v,main.slice(0,p).split('\n').length]);};
 const EN=v=>v!=null&&/[A-Za-z]/.test(v)&&(v.match(/[\u3400-\u9fff]/g)||[]).length<v.length*.2;
 walk.simple(ast,{ObjectExpression(n){const ps=n.properties.filter(p=>p.key&&p.value),pr=ps.map(p=>[p.key.type==='Literal'?String(p.key.value):p.key.name,lit(p.value),p.start]).filter(x=>x[0]&&HAN.test(x[0])&&EN(x[1]));if(pr.length&&pr.length>=ps.length*.6)for(const x of pr)put(x[0],T(x[2]),x[1],x[2]);},
  CallExpression(n){const c=n.callee;if(c.type!=='Identifier'||!/^(SE|KS|R17T|FYT|m17T|S_|RTT|hd18T|m18T)$/.test(c.name))return;const a=lit(n.arguments[0]),b=lit(n.arguments[1]);if(a&&HAN.test(a)&&EN(b))put(a,T(n.start),b,n.start);}});
 const NEW=/^1\.(6\.1|7|8)-/;let n1=0,n2=0;for(const k in I){const d=I[k];for(const t of new Set(d.map(x=>x[0]).filter(x=>NEW.test(x)))){const V=[...new Set(d.filter(x=>x[0]===t).map(x=>x[1]))];if(V.length>1){n1++;console.log('①',t,JSON.stringify(k),V.map(v=>JSON.stringify(v)).join(' ／ '));}}
  const F=d[0],o=d.filter(x=>NEW.test(x[0])&&x[0]!==F[0]&&x[1]!==F[1]);for(const t of new Set(o.map(x=>x[0]))){n2++;console.log('②',JSON.stringify(k),F[0]+' '+JSON.stringify(F[1]),'｜',t,JSON.stringify(o.find(x=>x[0]===t)[1]));}}
 console.log('英文同鍵不同值：同段',n1,'跨段',n2);}
process.exit(bad?1:0);
