// p25a：結果頁下一關／跳過、首頁證書卡、關於頁版本、隱私權連結文字、條款
const L=require('./lib');
const LOC=process.env.LOC||'zh-TW',EN=LOC.startsWith('en');const[VW,VH]=(process.env.SZ||'874x402').split('x').map(Number);const T=LOC.slice(0,2)+'_'+VW+'x'+VH;
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'landscape',season:'winter',tires:'stud'});
const LOG=(k,v)=>console.log(k,typeof v==='string'?v:JSON.stringify(v).slice(0,1500));
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':JSON.stringify(info).slice(0,700));};
const RUN=(k,grade)=>`D.manual=true;D.openMenu();await w(200);D.openBrief(idx('${k}'));await w(500);if(!$('brief').hidden)$('brGo').click();await w(1500);const st0=D.state();
 D.region17.finish({grade:'${grade}',title:'${grade==='X'?'未過':'過關'}',stats:[],lines:['測試一','測試二']});await w(1400);D.manual=false;const nb=$('rsNext');
 return{st0,state:D.state(),result:!$('result').hidden,next:nb.hidden?null:nb.textContent,nextKey:nb.dataset.next,lock:!!nb.querySelector('.iap-lk'),aria:nb.getAttribute('aria-label'),todo:$('rsTodo').textContent}`;
const FREE=['rules','hwy','city','park','rain','start','okinawa','judge3','school17','kyt17','icmiss17'];
const w2=pg=>pg.waitForTimeout(300);const AFTER=`$('rsNext').click();await w(900);return{state:D.state(),brief:!$('brief').hidden,iap:!!$('iapSheet')&&!$('iapSheet').hidden,kyt:!!$('gmKyt')&&!$('gmKyt').hidden,lv:D.LEVELS[D.levelIdx?D.levelIdx():0]&&0,briefTitle:!$('brief').hidden&&($('brief').querySelector('h2,.title')||{}).textContent}`;
(async()=>{await L.launch();
 const[ctx,pg]=await L.open(T,{vw:VW,vh:VH,locale:LOC,init:[L.seed({'snowdojo.settings':SET}),L.FAKE({})]});
 // result: start pass -> locked ABS
 let r=await L.ev(pg,RUN('start','A'));await L.shot(pg,'m_'+T+'_start_pass');
 ok('next-skips-locked',r.result&&FREE.includes(r.nextKey)&&!r.lock&&!/完整版|Full Version/.test(r.next),r);   // [1.7-MERGE] 主控決定：下一關一律跳過還鎖著的關（原本標「下一關（完整版）」、點了開解鎖頁）
 let a=await L.ev(pg,AFTER);ok('next-opens-free-brief',(a.brief||a.kyt)&&!a.iap,a);await L.ev(pg,`D.openMenu();await w(300);`);
 // okinawa pass -> locked route
 r=await L.ev(pg,RUN('okinawa','A'));ok('okinawa-next-skips-locked',r.next===null||FREE.includes(r.nextKey)&&!r.lock,r);await L.ev(pg,`D.openMenu();await w(200)`);
 // rules pass -> free next (no lock)
 r=await L.ev(pg,RUN('rules','A'));ok('free-next-unchanged',r.next&&!r.lock&&!/完整版|Full Version/.test(r.next),r);await L.ev(pg,`D.openMenu();await w(200)`);
 // judge3 quiz fail -> skip goes to free item or hidden
 r=await L.ev(pg,RUN('judge3','X'));await L.shot(pg,'m_'+T+'_judge3_fail');
 const nk=r.nextKey;const free=FREE;
 ok('skip-not-paywall',r.next===null||(free.includes(nk)&&!r.lock&&(r.aria==null?nk==='kyt17':EN?/^Skip for now, try: /.test(r.aria):/^先跳過，改練：/.test(r.aria))),r);   // 1.7：一般駕駛題庫的下一個就是免費的危險預知（沒有上鎖）→ 走原本「先跳過這關」，不用改朗讀文字；換成別關時照舊要有
 if(r.next){a=await L.ev(pg,AFTER);ok('skip-opens-free-brief',(a.brief||a.kyt)&&!a.iap,a);await L.shot(pg,'m_'+T+'_judge3_skip_dest');}
 await L.ev(pg,`D.openMenu();await w(200)`);
 // start fail -> skip should not go to ABS paywall
 r=await L.ev(pg,RUN('start','X'));await w2(pg);await L.shot(pg,'m_'+T+'_start_fail');ok('start-fail-skip-free',r.next===null||(free.includes(r.nextKey)&&r.nextKey!=='abs'),r);
 if(r.next){a=await L.ev(pg,AFTER);ok('start-skip-opens-free-brief',(a.brief||a.kyt)&&!a.iap,a);}
 await L.ev(pg,`D.openMenu();await w(200)`);
 // home cert cards: not achieved, then achieved (basic all A) — not purchased
 const cert=`D.openMenu();D.gameMenuTab('home');await w(500);return[...document.querySelectorAll('.gm-certcard')].map(b=>({t:b.innerText.replace(/\\s+/g,' '),lock:!!b.querySelector('.iap-lk'),lockVis:(()=>{const l=b.querySelector('.iap-lk');if(!l)return false;const q=l.getBoundingClientRect(),c=b.getBoundingClientRect();return q.width>0&&q.left>=c.left&&q.right<=c.right&&q.top>=c.top&&q.bottom<=c.bottom;})()}))`;
 let c=await L.ev(pg,cert);LOG('cert before',c);
 await L.ev(pg,`const B=D.best();for(const k of['rules','hwy','city','park','rain'])B[k]='A';D.openMenu();await w(300);`);
 c=await L.ev(pg,cert);await L.ev(pg,`const e=document.querySelector('.gm-certcard');e&&e.scrollIntoView({block:'center'});await w(300)`);await L.shot(pg,'m_'+T+'_home_cert_locked');
 ok('cert-card-full-version',c.length===2&&c.every(x=>x.lock&&x.lockVis)&&c.every(x=>EN?/Full Version/.test(x.t)&&!/Unlocked/.test(x.t):/完整版/.test(x.t)&&!/已解鎖/.test(x.t))&&(EN?/Unlock Full Version to claim/.test(c[0].t):/解鎖完整版即可領取/.test(c[0].t)),c);
 // about page version
 const ab=await L.ev(pg,`D.gameAboutOpen();await w(600);const s=$('gmAbout');const t=s.querySelector('.sheet > .lede').textContent;const b=s.querySelector('.gm-build');const r={lede:t,build:b&&b.textContent,top:s.innerText.slice(0,260)};return r`);
 await L.shot(pg,'m_'+T+'_about');ok('about-version',(EN?/App version 1\.8\.1 · Publisher/.test(ab.lede)&&/^Content version 34(\.0)?$/.test(ab.build):/App 版本 1\.8\.1　·　發行/.test(ab.lede)&&/^內容版本 34(\.0)?$/.test(ab.build))&&!/game v|遊戲 v/.test(ab.top),ab);
 await L.ev(pg,`D.gameAboutClose();await w(300)`);
 // privacy + terms text
 const pv=await L.ev(pg,`D.gameDocOpen('gmPrivacy');await w(600);const el=$('gmPrivacy');const tx=el?el.innerText:'';const li=[...el.querySelectorAll('li,p')].find(x=>x.querySelector('a[href*="privacy"]'));return{line:li&&li.textContent.slice(0,140),any:/Full version:|完整版：/.test(tx)}`);
 ok('privacy-link-label',pv.line&&(EN?/^Full privacy policy: /.test(pv.line):/^完整隱私權政策：/.test(pv.line))&&!pv.any,pv);await L.shot(pg,'m_'+T+'_privacy');
 const tm=await L.ev(pg,`D.gameDocClose();await w(300);D.gameAboutOpen();await w(600);const el=$('gmAbout');const tx=el?el.innerText:'';return{iap:/free to download|本 App 可免費下載/i.test(tx),old:/一經下載即提供|delivered as soon as it is downloaded/.test(tx),ver:/2026-10-21\\.1/.test(tx),snip:(tx.match(/.{0,40}(免費下載|free to download).{0,80}/i)||[''])[0]}`);
 ok('terms-iap-wording',tm.iap&&!tm.old&&tm.ver,tm);
 // 年齡分級：不寫死級別，對齊 App Store（13+）
 const rt=await L.ev(pg,`const r=$('gmAbout')&&$('gmAbout').querySelector('.iap-rating');return r?r.textContent:null`);
 ok('about-rating',EN?rt==='Age rating: see the App Store listing':rt==='年齡分級：依 App Store 標示',rt);
 // buy -> cert card / next button back to normal
 await L.ev(pg,`D.gameAboutClose();await w(300);D.iapOpen();await w(600);$('iapBuy').click();await w(1200);`);
 c=await L.ev(pg,cert);await L.shot(pg,'m_'+T+'_home_cert_owned');
 ok('cert-card-owned-normal',c.every(x=>!x.lock)&&(EN?/Claim your certificate/.test(c[0].t)&&/Unlocked/.test(c[0].t):/領取練習完成證明/.test(c[0].t)&&/已解鎖/.test(c[0].t))&&!/完整版|Full Version/.test(c[0].t),c);
 r=await L.ev(pg,RUN('start','A'));ok('owned-next-normal',r.nextKey==='abs'&&!r.lock&&!/完整版|Full Version/.test(r.next),r);
 r=await L.ev(pg,RUN('judge3','X'));ok('owned-skip-normal',!r.next||(EN?/^Skip this level for now$/.test(r.next):r.next==='先跳過這關')&&!r.aria,r);
 const miss=await pg.evaluate(()=>{try{return window.__dojo.I18N?[...window.__dojo.I18N.miss.keys()].slice(-30):null}catch(e){return 'x'}});if(EN)LOG('i18n miss',miss);
 await ctx.close();
 const f=res.filter(x=>!x[1]);console.log('\nSUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL: '+f.map(x=>x[0]).join(','):'');
 await L.done();})();
