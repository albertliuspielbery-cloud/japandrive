// [1.9-GND] 看地面貼圖四個通道（不用瀏覽器）：node tools/gnd19/texview.js 輸出.ppm
const fs=require('fs'),path=require('path'),s=fs.readFileSync(path.join(__dirname,'gnd.js'),'utf8');const a=s.indexOf('function gndTexKit'),b=s.indexOf('function gndTex()');
const rng=seed=>{let t=seed>>>0;return()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296;};};
const f=new Function('rng',s.slice(a,b)+';return process.env.LOW?gndTexLow:gndTexData;')(rng);const S=process.env.LOW?128:512,t=process.hrtime.bigint();const d=f(S);console.log('ms',Number(process.hrtime.bigint()-t)/1e6);const o=Buffer.alloc(S*2*S*2*3);const st=[0,0,0,0];
for(let y=0;y<S;y++)for(let x=0;x<S;x++)for(let c=0;c<4;c++){const v=d[(y*S+x)*4+c];st[c]+=v;const X=x+(c&1)*S,Y=y+(c>>1)*S,q=(Y*S*2+X)*3;o[q]=o[q+1]=o[q+2]=v;}
console.log('平均',st.map(v=>(v/S/S/255).toFixed(3)).join(' '));fs.writeFileSync(process.argv[2],Buffer.concat([Buffer.from(`P6 ${S*2} ${S*2} 255\n`),o]));
