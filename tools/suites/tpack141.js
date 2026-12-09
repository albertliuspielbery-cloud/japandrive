// [1.4.1-PACK] 出國懶人包：頁面（中／英）、英文沒漏翻、出處頁、App 連結、QR 解得出來、網頁下載 PDF／PNG 有效、App 分享流程、資料變多也排得下
// 用法：node tools/suites/tpack141.js（先 cd tools && node gen_pages.js）；ONLY=zh,en,dl,app,grow 只跑部分
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),cp=require('child_process');
const env=require('../lib/env');const OUT=path.join(env.WORK,'pack141');fs.mkdirSync(OUT,{recursive:true});
const ONLY=(process.env.ONLY||'zh,en,dl,app,grow').split(',');const want=k=>ONLY.includes(k);
const R=[];const ok=(name,cond,info)=>{R.push([name,!!cond]);console.log((cond?'PASS ':'FAIL ')+name+(info!=null?'  '+(typeof info==='string'?info:JSON.stringify(info)):''));};
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const OKW=JSON.parse(fs.readFileSync(path.join(__dirname,'l10n_ok.json'),'utf8')).sort((a,b)=>b.length-a.length);
const HAN=/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff60]/;
const CAP=`window.__APP=1;window.__capLog=[];const L=s=>window.__capLog.push(s);
window.Capacitor={Plugins:{Haptics:{impact:()=>Promise.resolve(),notification:()=>Promise.resolve()},
 Share:{share:o=>{L('share:'+JSON.stringify(o.files)+':'+o.title+':'+(o.text||''));return Promise.resolve({});}},
 Filesystem:{writeFile:o=>{L('write:'+o.directory+'/'+o.path+':'+String(o.data).length+':'+String(o.data).slice(0,12));return Promise.resolve({uri:'file:///'+o.directory+'/'+o.path});},readFile:()=>Promise.reject(new Error('File does not exist'))}}};`;

/* ---------- QR 解碼（測試自己寫的，不用遊戲的編碼器）：格式碼 BCH、遮罩、之字形讀取、Reed-Solomon 症狀值全為 0、byte 模式 ---------- */
function gmul(a,b){let r=0;while(b){if(b&1)r^=a;a<<=1;if(a&256)a^=0x11d;b>>=1;}return r;}
function gpow(e){let r=1;for(let i=0;i<e;i++)r=gmul(r,2);return r;}
function qrDecode(mat){const N=mat.length,v=(N-17)/4;if(!Number.isInteger(v)||v<1||v>6)return{err:'size '+N};
 const at=(x,y)=>mat[y][x]?1:0,pc=x=>{let c=0;while(x){c+=x&1;x>>=1;}return c;};
 const bch=d=>{let r=d<<10;for(let i=14;i>=10;i--)if(r>>i&1)r^=0x537<<(i-10);return((d<<10)|r)^0x5412;};
 const A=[];for(let i=0;i<=5;i++)A.push([8,i]);A.push([8,7],[8,8],[7,8]);for(let i=9;i<15;i++)A.push([14-i,8]);
 const Bp=[];for(let i=0;i<8;i++)Bp.push([N-1-i,8]);for(let i=8;i<15;i++)Bp.push([8,N-15+i]);
 const rd=P=>P.reduce((w,[x,y],i)=>w|(at(x,y)<<i),0);const fa=rd(A),fb=rd(Bp);
 let best=-1,bd=99;for(let d=0;d<32;d++){const w=bch(d),e=Math.min(pc(w^fa),pc(w^fb));if(e<bd){bd=e;best=d;}}
 if(bd>3)return{err:'format'};const ecl=['M','L','H','Q'][best>>3],mask=best&7;if(ecl!=='M')return{err:'ecl '+ecl};
 const MK=[(i,j)=>(i+j)%2===0,i=>i%2===0,(i,j)=>j%3===0,(i,j)=>(i+j)%3===0,(i,j)=>(Math.floor(i/2)+Math.floor(j/3))%2===0,(i,j)=>(i*j)%2+(i*j)%3===0,(i,j)=>((i*j)%2+(i*j)%3)%2===0,(i,j)=>((i+j)%2+(i*j)%3)%2===0][mask];
 const fn=(x,y)=>(x<9&&y<9)||(x>=N-8&&y<9)||(x<9&&y>=N-8)||x===6||y===6||(v>=2&&Math.abs(x-(N-7))<=2&&Math.abs(y-(N-7))<=2);
 const bits=[];let up=true;for(let c=N-1;c>0;c-=2){if(c===6)c=5;for(let k=0;k<N;k++){const y=up?N-1-k:k;for(const x of[c,c-1])if(!fn(x,y))bits.push(at(x,y)^(MK(y,x)?1:0));}up=!up;}
 const T={1:[26,1,10],2:[44,1,16],3:[70,1,26],4:[100,2,18],5:[134,2,24],6:[172,4,16]}[v];const[total,nb,ec]=T;
 const cw=[];for(let i=0;i+8<=bits.length&&cw.length<total;i+=8){let b=0;for(let j=0;j<8;j++)b=b<<1|bits[i+j];cw.push(b);}
 const per=total/nb,dl=per-ec;if(!Number.isInteger(per))return{err:'blocks'};const blocks=Array.from({length:nb},()=>[]);let p=0;
 for(let i=0;i<dl;i++)for(let b=0;b<nb;b++)blocks[b].push(cw[p++]);for(let i=0;i<ec;i++)for(let b=0;b<nb;b++)blocks[b].push(cw[p++]);
 for(const bl of blocks)for(let s=0;s<ec;s++){let syn=0;const a=gpow(s);for(const c of bl)syn=gmul(syn,a)^c;if(syn)return{err:'rs syndrome',s};}
 const data=[].concat(...blocks.map(b=>b.slice(0,dl)));const db=[];for(const c of data)for(let i=7;i>=0;i--)db.push(c>>i&1);
 const num=(o,n)=>db.slice(o,o+n).reduce((a,b)=>a*2+b,0);if(num(0,4)!==4)return{err:'mode '+num(0,4)};const len=num(4,8),bytes=[];for(let i=0;i<len;i++)bytes.push(num(12+i*8,8));
 return{v,mask,text:Buffer.from(bytes).toString('utf8')};}

/* ---------- PDF 結構檢查（自己解析 xref；有 qpdf／pdfinfo 就一起檢查） ---------- */
function pdfCheck(buf){const s=buf.toString('latin1'),r={};r.head=s.startsWith('%PDF-1.4');r.eof=/%%EOF\s*$/.test(s);
 const sx=s.lastIndexOf('startxref');const xo=parseInt(s.slice(sx+9).trim(),10);r.xrefAt=s.slice(xo,xo+4)==='xref';
 const m=/xref\n0 (\d+)\n/.exec(s.slice(xo));const n=m?+m[1]:0;let bad=0;const lines=s.slice(xo+m[0].length).split('\n');
 for(let i=1;i<n;i++){const off=parseInt(lines[i].slice(0,10),10);if(!s.slice(off,off+20).startsWith(i+' 0 obj'))bad++;}r.objs=n-1;r.badOffsets=bad;
 r.pages=+(/\/Type \/Pages \/Kids \[[^\]]*\] \/Count (\d+)/.exec(s)||[0,0])[1];
 const re=/\/Filter \/DCTDecode \/Length (\d+) >>\nstream\n/g;let mm,img=0,badImg=0;while((mm=re.exec(s))){img++;const st=mm.index+mm[0].length,L=+mm[1];if(!(buf[st]===0xFF&&buf[st+1]===0xD8&&buf[st+L-2]===0xFF&&buf[st+L-1]===0xD9&&s.slice(st+L,st+L+10)==='\nendstream'))badImg++;}
 r.images=img;r.badImages=badImg;return r;}
const sh=c=>{try{return cp.execSync(c,{stdio:['ignore','pipe','pipe']}).toString();}catch(e){return 'ERR '+(e.stdout||'')+(e.stderr||'');}};

(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 const open=async(file,extra,vp)=>{const ctx=await br.newContext({viewport:vp||{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,acceptDownloads:true});const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(file+': '+e.message));if(extra)await pg.addInitScript(extra);await route(pg);
  await pg.goto('file://'+env.WORK+'/'+file,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.pack&&window.__dojo.gameBookOpen&&window.__bootOK,null,{timeout:240000});await pg.waitForTimeout(600);return[ctx,pg];};
 // 產生頁面，取回：頁數、尺寸、文字紀錄、QR 模組、出處、每頁縮圖
 const make=pg=>pg.evaluate(async()=>{const P=window.__dojo.pack,cvs=await P.make(),info=P.info(),log=P.log(),q=info.qr;let mat=null;
  if(q){const g=cvs[q.page].getContext('2d'),N=q.n,Z=q.quiet,im=g.getImageData(q.x,q.y,(N+2*Z)*q.mod,(N+2*Z)*q.mod);mat=[];
   for(let r=0;r<N;r++){const row=[];for(let c=0;c<N;c++){const px=Math.floor((c+Z+.5)*q.mod),py=Math.floor((r+Z+.5)*q.mod),o=(py*im.width+px)*4;row.push((im.data[o]+im.data[o+1]+im.data[o+2])/3<128?1:0);}mat.push(row);}}
  const pages=cvs.map((c,i)=>({w:c.width,h:c.height,text:log.filter(l=>l.p===i).map(l=>l.t).join('')}));
  return{info,pages,log,mat,src:P.src,url:P.PK.url,short:P.PK.short,app:P.PK.app,pngs:cvs.map(c=>c.toDataURL('image/png'))};});
 const common=(tag,r,brand)=>{const n=r.pages.length;ok(tag+' pages 4-6',n>=4&&n<=6,{pages:n,d:r.info.d});
  ok(tag+' page size 1080 x <=1920',r.pages.every(p=>p.w===1080&&p.h<=1920));ok(tag+' nothing overflows',r.info.over===0,r.info);
  const out=r.log.filter(l=>l.x0<40||l.x1>1080-40).map(l=>l.p+':'+l.t.slice(0,30)+':'+l.x0+'-'+l.x1);ok(tag+' no text past the page margins',out.length===0,out.slice(0,6));
  ok(tag+' brand footer on every page',r.pages.every(p=>p.text.includes(brand)&&p.text.includes('Starlight Studio')&&p.text.includes(r.short)));
  const last=r.pages[n-1].text;ok(tag+' sources page: every title URL',r.src.every(s=>last.includes(s[1])),r.src.filter(s=>!last.includes(s[1])).map(s=>s[1]));
  ok(tag+' sources page: date 2026-12',last.includes('2026-12'));ok(tag+' app link',last.includes(r.short)&&r.url==='https://apps.apple.com/app/id6823452470');
  const dq=r.mat?qrDecode(r.mat):{err:'no qr'};ok(tag+' QR decodes to the App Store link',dq.text===r.url,dq);
  r.pngs.forEach((u,i)=>fs.writeFileSync(path.join(OUT,'t_'+tag+'_'+(i+1)+'.png'),Buffer.from(u.split(',')[1],'base64')));return dq;};
 const RES={};
 if(want('zh')){const[ctx,pg]=await open('test.html');
  const hb=await pg.evaluate(()=>{window.__dojo.gameBookOpen();const h=document.querySelector('#gmBook .gm-bhead'),b=document.getElementById('gmPackBtn'),first=[...h.children].find(c=>c.tagName==='BUTTON');
   const t=h.querySelector('h2.title');const r=b.getBoundingClientRect(),hr=h.getBoundingClientRect();return{has:!!b,text:b&&b.textContent,firstIsClose:first&&first.id==='gmBookX',underHead:h.nextElementSibling&&h.nextElementSibling.contains(b),
    w:Math.round(r.width),h:Math.round(r.height),headH:Math.round(hr.height),right:Math.round(r.right),vw:innerWidth,titleCut:t.scrollWidth>t.clientWidth+1};});
  ok('zh book header area has 出國懶人包 button (right under the title bar)',hb.has&&hb.text==='出國懶人包'&&hb.underHead,hb);ok('zh header: close is still the first button (back gesture)',hb.firstIsClose);
  ok('zh button fits (>=36px tall, inside screen) and the book title is not cut',hb.h>=36&&hb.right<=hb.vw&&!hb.titleCut,hb);
  const r=await make(pg);RES.zh=r.info;common('zh',r,'日本自駕道場：右駕靠左模擬練習');
  const exp=await pg.evaluate(()=>{const D=window.__dojo;let n=0;const FREE=D.IAP_BOOK_FREE||null;for(const c of D.BOOK){let t=c[1].filter(x=>/gm-tw/.test(x)).length;if(t&&FREE&&!FREE.includes(c[0]))t=Math.min(t,2);n+=t||(c[1].length?1:0);}return{rules:n,signs:D.SIGNS.length};});
  ok('zh rules come from BOOK (+TW items, max 2 in paid chapters, 1 per chapter without)',r.info.rules===exp.rules,{drawn:r.info.rules,want:exp.rules});ok('zh all SIGNS drawn',r.info.cells===exp.signs,{drawn:r.info.cells,want:exp.signs});
  const all=r.pages.map(p=>p.text).join('');ok('zh emergency numbers 110 119 #8139 #9910',['110','119','#8139','0570-00-8139','#9910'].every(x=>all.includes(x)));
  ok('zh licence / ETC / accident sections',['日文譯本','國際駕照','時速 20','交通事故証明書'].every(x=>all.includes(x)));
  ok('zh disclaimer',r.pages[r.pages.length-1].text.includes('不是法律意見'));
  // 預覽頁
  await pg.evaluate(()=>document.getElementById('gmPackBtn').click());await pg.waitForFunction(()=>!document.getElementById('gmPackPdf').disabled,null,{timeout:60000});
  const ov=await pg.evaluate(()=>({imgs:document.querySelectorAll('#gmPackPages img').length,lede:document.getElementById('gmPackLede').textContent,book:!document.getElementById('gmBook').hidden}));
  ok('zh sheet shows every page',ov.imgs===r.pages.length&&!ov.book,ov);
  await pg.keyboard.press('Escape');await pg.waitForTimeout(200);ok('zh Esc goes back to the book',await pg.evaluate(()=>document.getElementById('gmPack').hidden&&!document.getElementById('gmBook').hidden));
  await ctx.close();}
 if(want('en')){const[ctx,pg]=await open('en_test.html');const r=await make(pg);RES.en=r.info;common('en',r,'Japan Drive Dojo: Driving Sim');
  const jaOK=await pg.evaluate(()=>window.__dojo.SIGNS.map(s=>String(s[1])));
  const strip=t=>{let x=t;for(const w of OKW)x=x.split(w).join('');return x;};
  const CJ=/[\u3040-\u30ff\u3400-\u9fff「『ー々・]$/,CJ0=/^[\u3040-\u30ff\u3400-\u9fff」』ー々・]/;const J=x=>x.replace(/[「『]?[\u3400-\u9fff\u3040-\u30ffー々〆・]+[」』]?\s*\([^)]*\)/g,'').replace(/\S*[\u3040-\u30ff]\S*/g,'').replace(/\([^)]*[\u3400-\u9fff][^)]*\)/g,'').replace(/「[\u3400-\u9fff]{1,3}」/g,'');const pages={};for(const l of r.log){if(l.ja)continue;const q=pages[l.p];pages[l.p]=q==null?l.t:q+(CJ.test(q)&&CJ0.test(l.t)?'':'\n')+l.t;}const bad=[];for(const p in pages)for(const ln of J(strip(pages[p])).split('\n'))if(HAN.test(ln))bad.push(p+':'+ln);ok('en no untranslated Chinese',bad.length===0,bad.slice(0,12));
  const jaBad=r.log.filter(l=>l.ja&&!jaOK.some(j=>j.includes(l.t))).map(l=>l.t);ok('en Japanese only in sign names',jaBad.length===0,jaBad.slice(0,8));
  await pg.evaluate(()=>{window.__dojo.gameBookOpen();});await pg.waitForTimeout(300);const bt=await pg.evaluate(()=>document.getElementById('gmPackBtn').textContent);ok('en button translated',bt==='Cheat sheet',bt);
  await pg.evaluate(()=>document.getElementById('gmPackBtn').click());await pg.waitForFunction(()=>!document.getElementById('gmPackPdf').disabled,null,{timeout:60000});await pg.waitForTimeout(300);
  const tx=await pg.evaluate(()=>document.querySelector('#gmPack .sheet').innerText);ok('en sheet has no Chinese',!HAN.test(tx),tx.slice(0,200));await ctx.close();}
 if(want('dl')){const[ctx,pg]=await open('test.html');await pg.evaluate(()=>{window.__dojo.gameBookOpen();document.getElementById('gmPackBtn').click();});
  await pg.waitForFunction(()=>!document.getElementById('gmPackPdf').disabled,null,{timeout:60000});
  const[d1]=await Promise.all([pg.waitForEvent('download',{timeout:60000}),pg.click('#gmPackPdf')]);const pf=path.join(OUT,'dl_'+d1.suggestedFilename());await d1.saveAs(pf);const buf=fs.readFileSync(pf);
  const n=await pg.evaluate(()=>window.__dojo.pack.PK.blobs.length);const c=pdfCheck(buf);
  ok('browser PDF download is a valid PDF',c.head&&c.eof&&c.xrefAt&&c.badOffsets===0&&c.pages===n&&c.images===n&&c.badImages===0,Object.assign({file:path.basename(pf),kb:Math.round(buf.length/1024)},c));
  const qc=sh('qpdf --check "'+pf+'" 2>&1');if(!/^ERR/.test(qc)||/No such file|not found/.test(qc))ok('qpdf --check',/No syntax or stream encoding errors/.test(qc),qc.trim().split('\n').slice(-2).join(' | '));
  const pi=sh('pdfinfo "'+pf+'" 2>&1');if(!/not found/.test(pi))ok('pdfinfo pages',new RegExp('Pages:\\s+'+n+'\\b').test(pi),(pi.match(/Pages:.*|Page size:.*|Title:.*/g)||[]).join(' | '));
  const note=await pg.evaluate(()=>document.getElementById('gmPackNote').textContent);ok('browser PDF note',/PDF/.test(note),note);
  const dls=[];pg.on('download',d=>dls.push(d));await pg.click('#gmPackImg');await pg.waitForFunction(n=>document.getElementById('gmPackNote').textContent.includes(String(n)),n,{timeout:60000});await pg.waitForTimeout(800);
  let pngOK=dls.length===n;for(const d of dls.slice(0,1)){const f=path.join(OUT,'dl_'+d.suggestedFilename());await d.saveAs(f);const b=fs.readFileSync(f);pngOK=pngOK&&b.slice(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&b.readUInt32BE(16)===1080&&b.readUInt32BE(20)<=1920;}
  ok('browser PNG downloads valid',pngOK,{n:dls.length,want:n,names:dls.map(d=>d.suggestedFilename()).slice(0,2)});await ctx.close();}
 if(want('app')){const[ctx,pg]=await open('test.html',CAP);await pg.evaluate(()=>{window.__dojo.gameBookOpen();document.getElementById('gmPackBtn').click();});
  await pg.waitForFunction(()=>!document.getElementById('gmPackPdf').disabled,null,{timeout:60000});const n=await pg.evaluate(()=>window.__dojo.pack.PK.blobs.length);
  const a=await pg.evaluate(async()=>{window.__capLog.length=0;document.getElementById('gmPackPdf').click();await new Promise(r=>setTimeout(r,1500));return{log:window.__capLog.slice(),note:document.getElementById('gmPackNote').textContent};});
  ok('app PDF: Filesystem CACHE then Share',a.log.length===2&&/^write:CACHE\/JapanDriveDojo_cheatsheet_zh\.pdf:\d+:JVBERi0xLjQK/.test(a.log[0])&&/^share:\["file:\/\/\/CACHE\/JapanDriveDojo_cheatsheet_zh\.pdf"\]/.test(a.log[1])&&a.log[1].includes('apps.apple.com/app/id6823452470')&&a.note==='完成。',a);
  const b=await pg.evaluate(async()=>{window.__capLog.length=0;document.getElementById('gmPackImg').click();await new Promise(r=>setTimeout(r,2500));return{log:window.__capLog.slice(),note:document.getElementById('gmPackNote').textContent};});
  ok('app images: one PNG per page, one share',b.log.filter(x=>/^write:CACHE\/.*\.png:\d+:iVBORw0KGgo/.test(x)).length===n&&b.log.filter(x=>/^share:/.test(x)).length===1&&(()=>{const m=/^share:(\[.*?\]):/.exec(b.log.find(x=>/^share:/.test(x))||'');return m&&JSON.parse(m[1]).length===n;})(),{n,log:b.log.map(x=>x.slice(0,70))});
  const c=await pg.evaluate(async()=>{const S=window.Capacitor.Plugins.Share.share;window.Capacitor.Plugins.Share.share=()=>Promise.reject(new Error('Share canceled'));document.getElementById('gmPackPdf').click();await new Promise(r=>setTimeout(r,1200));window.Capacitor.Plugins.Share.share=S;return document.getElementById('gmPackNote').textContent;});
  ok('app share cancel handled',c==='已取消。',c);await ctx.close();}
 if(want('grow')){const[ctx,pg]=await open('test.html');   // 另一個分支會加「道路標線」章、號誌增加到約 40 個：資料變多也要 ≤6 頁、放得下
  const g=await pg.evaluate(async()=>{const D=window.__dojo,B0=D.BOOK.slice(),S0=D.SIGNS.slice();
   D.BOOK.push(['道路標線',['路面的白色實線：不能跨越變換車道。<span class="gm-tw">和台灣不同</span>','黃色實線：禁止越線超車與變換車道。<span class="gm-tw">和台灣不同</span>','菱形「◇」：前方有斑馬線。<span class="gm-tw">和台灣不同</span>','「止まれ」路面字：停止線前完全停車。']]);
   for(let i=0;D.SIGNS.length<42;i++){const s=S0[i%S0.length];D.SIGNS.push([s[0],s[1],s[2],s[3],s[4]]);}
   const cv=await D.pack.make(),info=D.pack.info();D.BOOK.length=0;D.BOOK.push(...B0);D.SIGNS.length=0;D.SIGNS.push(...S0);return{info,n:cv.length};});
  ok('grow: 42 signs + new chapter still <=6 pages, nothing overflows',g.n<=6&&g.info.over===0&&g.info.cells===42,g.info);await ctx.close();}
 ok('no page errors',errs.length===0,errs.slice(0,5));
 const f=R.filter(x=>!x[1]);console.log('SUMMARY tpack141 '+(R.length-f.length)+'/'+R.length+' passed'+(f.length?'  FAILED: '+f.map(x=>x[0]).join('; '):''));console.log('info',JSON.stringify(RES));
 await br.close();})().catch(e=>{console.log('FAIL crash '+e.stack);console.log('SUMMARY tpack141 crashed');process.exit(1);});
