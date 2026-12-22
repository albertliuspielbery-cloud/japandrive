// [1.7] tregion17 的 PART=win：1.7 新玩法自己的視窗（通學路、KYT、租車、岔路／錯過交流道／日文導航、渡輪、整合段）也不能在別的地區出現「台灣」
//   ① 各段落登記過的每一句（中文經過 REGION 替換後、英文）② 實際打開：說明頁、KYT 開始頁、租車櫃台三題（含答錯、答對的說明）、電動車短卡
//   租車櫃台題原句（台灣版）只有選台灣才會用到，其他地區由 [1.7-MERGE] m17Desk 換掉，所以 ① 不算、② 會看到換過的
module.exports=async({open,ok,want,REG,TWRE,zhLeft})=>{if(!want('win'))return;
 for(const lang of['zh','en']){const en=lang==='en',[ctx,pg]=await open(en?'en_test.html':'test.html');
  for(const r of REG){const o=await pg.evaluate(async([r,en])=>{const D=window.__dojo,R=D.region17,T=s=>en&&D.t?D.t(s):s,W=ms=>new Promise(q=>setTimeout(q,ms)),$=i=>document.getElementById(i),out=[];D.manual=true;R.apply(r,true);await W(en?120:30);
    const desk=new Set();{const K=D.m17.M17.desk0;for(const q of(K||D.r17.R17_DESK.slice(0,2)))for(const s of[...(q.o||[]),q.x,...Object.values(q.xo||{})])desk.add(s);}
    const add=(w,s)=>{if(s&&String(s).trim())out.push([w,String(s).replace(/\s+/g,' ').trim()]);};
    for(const[zh,tag]of D.I18N17)if(tag!=='MERGE')add('str.'+tag,T(R.r17(zh)));
    for(const[k,E]of[['RENT',D.r17.R17_EN],['FERRY',D.fy17.FY_EN]])for(const zh in E)if(!desk.has(zh))add('str.'+k,T(R.r17(zh)));
    const txt=(w,root)=>{if(!root||root.hidden)return;const c=root.cloneNode(true);c.querySelectorAll('[data-noi18n],style,script').forEach(n=>n.remove());document.body.appendChild(c);add(w,c.innerText);c.remove();};
    for(const k of['school17','rent17','jnav17','icmiss17','ferry17']){D.openMenu();const b=D.LEVELS.findIndex(l=>l.key===k);D.r17.openBrief(b);await W(en?160:50);txt('brief.'+k,$('brief'));}
    D.openMenu();if(window.__kyt17Open)window.__kyt17Open();await W(en?200:80);txt('kyt',$('gmKyt'));D.openMenu();
    D.r17.openBrief(D.r17.idx());D.r17.r17Begin('full');await W(60);for(let q=0;q<3;q++){for(const i of q<2?[1,2,0]:[2,0,1]){D.r17.r17DeskPick(i);await W(en?120:15);txt('desk'+q+i,$('r17Sheet'));}if(q<2){D.r17.r17DeskNext();await W(en?120:30);}}
    D.r17.r17Reset();const c0=D.settings.car;D.setCar('ev15');D.r17.openBrief(D.r17.idx());await W(en?160:40);txt('evbrief',$('brief'));D.r17.r17Begin('pick');D.r17.r17EvOpen();for(const b of[...document.querySelectorAll('#r17Sheet .svc-opt')].reverse()){b.click();await W(en?120:15);txt('evcard',$('r17Sheet'));}D.setCar(c0);
    D.r17.r17Reset();D.openMenu();return out;},[r,en]);
   if(r!=='tw')ok(lang+' '+r+' 新玩法視窗沒有「台灣」',o.length>400&&!o.some(x=>TWRE.test(x[1])||/eTag/.test(x[1])),{n:o.length,ex:o.filter(x=>TWRE.test(x[1])||/eTag/.test(x[1])).slice(0,6).map(x=>[x[0],(x[1].match(/.{0,30}(台灣|臺灣|台北|Taiwan|Taipei|eTag).{0,30}/)||[x[1].slice(0,60)])[0]])});
   else ok(lang+' tw 櫃台題是台灣版',o.some(x=>/^desk0/.test(x[0])&&TWRE.test(x[1]))&&o.some(x=>/^desk1/.test(x[0])&&/eTag/.test(x[1])));
   if(en){const b=o.filter(x=>/^(brief|kyt|desk|ev)/.test(x[0])&&zhLeft(x[1]));ok('en '+r+' 新玩法視窗沒有中文殘留',!b.length,b.slice(0,3).map(x=>[x[0],x[1].match(/.{0,20}[\u3400-\u9fff]+.{0,20}/)]));}}
  await ctx.close();}};
