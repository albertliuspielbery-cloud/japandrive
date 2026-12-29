// [1.9-TRIP] 不開瀏覽器：把 trip19.js 的規則抓出來，7 個目的地 × 12 個月 × 第一次／開過 × 買／沒買 × 5 種進度全部排一遍。用法：node tools/trip19/plan.js（T=1 另外印每月清單）
// 檢查：3～5 關、不重複、免費至少 2 關、基本關在前、最要緊那關一定在、都有中英文理由；月份和關卡裡的季節合不合（冬天的景只排 12～3 月、八甲田 4～5 月、理由裡寫的月份）
const fs=require('fs'),path=require('path'),src=fs.readFileSync(path.join(__dirname,'trip19.js'),'utf8').split('\n');
const a=src.findIndex(l=>l.startsWith('const TP19={key:')),b=src.findIndex((l,i)=>i>a&&l.startsWith('/* ---------- 存檔'));
const NAMES='rules right18 hwy rain city park start bridge cross white abs mtnsnow down school17 sapporo niseko biei hakkoda hakone fuji nikko nikko2 gifu karuizawa kyoto kyushu aso okinawa'.split(' '),FREE=new Set(['rules','hwy','city','park','rain','start','okinawa','judge3','right18','school17']);
const en={},T=new Function('LEVELS','i18n17','settings',src.slice(a,b).join('\n')+';return{D:TP19_D,ORD:TP19_ORD,plan:tp19Plan,why:tp19Why,snow:tp19Snow,clim:tp19Clim};')(NAMES.map(k=>({key:k})),(t,z,e)=>{en[z]=e;return z;},{season:''});
const WIN=new Set(['sapporo','niseko','biei','gifu','karuizawa','hakone']),ICE=new Set(['bridge','start','cross','white','mtnsnow','down']),bad=[],tab={};let n=0;   // WIN：景是冬天的路線（箱根雖然季節欄寫 autumn，內容是冬天清晨結冰）
for(const d of T.ORD)for(let m=1;m<=12;m++)for(const first of[true,false])for(const own of[true,false])for(const dn of['none','free','basics','all','tech']){n++;const C=T.clim(d,m),S=new Set(dn==='none'?[]:dn==='free'?FREE:dn==='basics'?['rules','right18']:dn==='all'?NAMES:C.t.map(x=>x[0]));
 const p=T.plan(d,m,{first,done:k=>S.has(k),paid:k=>!own&&!FREE.has(k),has:k=>NAMES.includes(k)}),id=[d,m+'月',first?'第一次':'開過',own?'買了':'沒買',dn].join('/'),x=(c,w)=>{if(!c)bad.push(id+' '+w+'：'+p.join(' '));};
 x(p.length>=3&&p.length<=5,'關數');x(new Set(p).size===p.length,'重複');if(!own)x(p.filter(k=>FREE.has(k)).length>=2,'免費不到 2');if(first)x(p[0]==='rules'&&p[1]==='right18','基本關');x(p.includes(C.t[0][0]),'最要緊的不在');
 for(const k of p){const z=T.why(d,m,k),e=en[z]||'';x(z&&e&&!/[{}]|undefined/.test(z+e)&&!/[\u3400-\u9fff]/.test(e),'理由 '+k);if(WIN.has(k))x([12,1,2,3].includes(m)&&T.snow(d,m),'冬天的景排到 '+m+' 月 '+k);if(k==='hakkoda')x(m===4||m===5,'八甲田月份');if(ICE.has(k))x(T.snow(d,m),'結冰的練習排到沒有冰的月份 '+k);const q=/^(\d+)(?:、(\d+))? 月/.exec(z);if(q)x([+q[1],+(q[2]||q[1])].includes(m),'理由裡的月份不對 '+z);}
 if(dn==='none')tab[id]=p.join(' ');}
console.log(n+' 種組合，不合的 '+bad.length);for(const x of bad.slice(0,12))console.log('  '+x);if(process.env.T)for(const k in tab)console.log(k.padEnd(26),tab[k]);
console.log('東京近郊（開過、買了）：'+[...Array(12)].map((_,i)=>(i+1)+'月 '+tab['tokyo/'+(i+1)+'月/開過/買了/none'].split(' ').filter(k=>/fuji|hakone|nikko/.test(k)).join('＋')).join('｜'));process.exit(bad.length?1:0);
