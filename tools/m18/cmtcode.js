// 找「程式不小心接在註解後面」（少一個換行，那段程式就永遠不會跑；1.6 的停車場燈桿、v26 的行前清單各一處）。
// 用法：node --expose-internals tools/m18/cmtcode.js [檔案…]（預設 index.html）；有找到就 exit 1。tmerge18 ONLY=files 會跑
// 做法：用語法分析抓出每一段註解，看註解裡有沒有一段能單獨編譯、而且有呼叫或指定、以分號結束的程式；英文說明碰巧編得過的列在 KNOWN
const acorn=require('internal/deps/acorn/acorn/dist/acorn'),fs=require('fs');const files=process.argv.slice(2).filter(f=>!f.endsWith('cmtcode.js'));if(!files.length)files.push(require('path').join(__dirname,'../../index.html'));
const KNOWN=['40 km/h packed snow 17.3 m','raw = un-clamped frame interval','model was authored with the wheelbase','wheels: pivot (steer','makeCar(color,parked,type) may','three.js gives every new object','one-shot helper: tone','core: A={key,s,d','game agent\'s spawn API'];
const parse=c=>{try{acorn.parse('(function*(){'+c+'\n})',{ecmaVersion:'latest'});return true;}catch(e){return false;}},cnt=(s,r)=>(s.match(r)||[]).length;let n=0,bad=0;
for(const f of files){const src=fs.readFileSync(f,'utf8'),parts=[];if(f.endsWith('.html')){const re=/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g;let m;while(m=re.exec(src))parts.push([m[1],src.slice(0,m.index+m[0].indexOf('>')+1).split('\n').length-1]);}else parts.push([src,0]);
 for(const[s,l0]of parts){if(s.trim().length<200)continue;const C=[];acorn.parse(s,{ecmaVersion:'latest',allowReturnOutsideFunction:true,onComment:(b,t,a)=>C.push([b,t,a])});n+=C.length;
  for(const[b,t,a]of C){const l1=l0+s.slice(0,a).split('\n').length;t.split('\n').forEach((L,k)=>{if(KNOWN.some(x=>L.includes(x)))return;
   for(const m of L.matchAll(/(?<![A-Za-z0-9_$.])(?:[A-Za-z_$][\w$]*(?:\.[\w$]+|\[[^\]]*\])*\s*(?:\(|=(?!=)|\+=|\+\+)|(?:if|for|while)\s*\(|const |let |var |return )/g)){const c=L.slice(m.index);if(!c.includes(';'))continue;const o=cnt(c,/[{([]/g)-cnt(c,/[})\]]/g);
    if(parse(c)||parse(c+'}'.repeat(Math.max(0,o)))||parse('{'.repeat(Math.max(0,-o))+c)||parse(c.slice(0,c.lastIndexOf(';')+1))){bad++;console.log(f+':'+(l1+k)+'  '+L.trim().slice(0,60)+' ⟶ '+c.slice(0,140));break;}}});}}}
console.log((bad?'FAIL ':'OK ')+bad+' 處／註解 '+n+' 段');process.exitCode=bad?1:0;
