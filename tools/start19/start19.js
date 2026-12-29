/* ===== [1.9-START] 雪坡起步：起點後面也有路 =====
   原本起點在 s=6，路和雪牆從 s=0 才開始。一直不踩油門，車子每秒往後滑 20 公分，約 28 秒後就滑到沒有路的地方；排 R 可以一直退到幾百公尺外。
   現在整關往前移 60 公尺（起點 66、終點 145，關卡資料在 LEVELS 的 'start'）：
   ・起點後面 18 公尺一樣是 4% 薄冰坡，不踩油門滑 50 秒（約 10 公尺）的過程跟以前完全相同；再往後慢慢變平，車子會自己停。
   ・平地後面用一道除雪堆把路封住：看得到、撞得到同一條線（ST19.wall）。
   起點到終點的坡度、冰的長度、距離、時間、評分都沒有動。
   原始碼 tools/start19/start19.js，python3 tools/start19/inject.py 放進 index.html。測試 tools/suites/tstart19.js。 */
const ST19={key:'start',wall:28.4,mesh:null};
// 雪堆剖面：[離擋住的線幾公尺（往後）, 高度]；0.5 公尺高的地方＝擋住的線，跟路邊雪牆（3.95 公尺處高 0.5）一樣
const ST19_P=[[-.45,.03],[-.2,.24],[0,.5],[.3,.95],[.8,1.24],[1.7,1.34],[2.9,1.2],[4.1,.72],[5,.2],[5.4,.02]],ST19_D=[-4.35,-3.95,-3.3,-2.5,-1.7,-.85,0,.85,1.7,2.5,3.3,3.95,4.35];
function st19Pile(){const nr=ST19_P.length,nc=ST19_D.length,R=rng(1919);
 const m=gridMesh(nr,nc,(r,c)=>{const q=ST19_P[nr-1-r],d=ST19_D[c],e=Math.abs(d)>4?.62:1,s=ST19.wall-q[0]+(q[1]>.6?.16*Math.sin(d*1.9+1):0),p=posAt(s,0);
  const h=q[1]*e*(q[1]>.6?1+.07*Math.sin(d*2.3+q[0]*1.7):1),n=.955+R()*.035;
  return{x:p.x+d*Math.cos(p.h),y:p.y+h,z:p.z-d*Math.sin(p.h),c:[n,n*1.008,n*1.022],u:d/3,v:(q[0]+q[1])/3};},MAT.terrain);
 let rs=false;world.traverse(o=>{if(o.isMesh&&o.material===MAT.terrain&&o.receiveShadow)rs=true;});m.receiveShadow=rs;m.name='st19pile';world.add(m);ST19.mesh=m;}
function st19Wall(s,d){if(s>=ST19.wall)return null;WA.ax=1;WA.sgn=-1;WA.p=ST19.wall-s;WA.kind='snow';return true;}   // 車角退過這條線＝推進雪堆
{const _b=buildWorld;buildWorld=function(lv){const r=_b.apply(this,arguments);try{ST19.mesh=null;if(lv&&lv.key===ST19.key&&world){st19Pile();const g=lv.gameWall;if(!g||!g._st19){const f=function(s,d){return st19Wall(s,d)||(g?g(s,d):null);};f._st19=true;lv.gameWall=f;}}}catch(e){__elog(e,'start19');}return r;};}
// 目標：原本寫「開到 85 公尺處」，畫面左上角的剩餘距離卻是 79 公尺（起點 66 → 終點 145）→ 數字從關卡資料算，兩邊一樣
{const lv=LEVELS.find(l=>l.key===ST19.key);if(lv){const n=Math.round(lv.finishS-lv.startS);lv.goal='往前開 '+n+' 公尺到終點。'+lv.goal.replace(/^.*?。/,'');i18n17('START',lv.goal,'Drive '+n+' m to the finish. Wheelspin plus TRC intervention under 2 seconds is an A, under 8 seconds is a B.');}}
try{if(L&&L.key===ST19.key&&world)buildWorld(L);}catch(e){__elog(e,'start19 init');}
if(window.__dojo)window.__dojo.start19={ST19,wall:st19Wall,wallAt:(s,d)=>{const r=wallAt(s,d);return r?{ax:WA.ax,p:WA.p,sgn:WA.sgn,kind:WA.kind}:null;}};
/* ===== [1.9-START] end ===== */
