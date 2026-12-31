/* ===== [1.8.1-FLICK] 畫面不要閃：反鋸齒、解析度不來回跳、遠處的雜訊淡掉 =====
   使用者（iPhone 1.8.0）：「有什麼辦法 畫質好 效能也好 畫面都要閃？」原因照閃爍計（tools/flick/）排：
   ⓪ 高畫質、極高：整片路面、草地、房子的顏色每一格在「偏藍／偏黃」之間換一次（1.1 起就有；30 fps 時最明顯）。
      [HQ] 的天空段每格把太陽光、天空光乘上色調，畫完還原；但包在外面的程式是「開始畫之前清單有東西」才還原，清單卻是畫的途中才填的
      → 一格沒還原、下一格乘兩次再一起還原，兩格一循環。→ 畫完一定還原，每一格都只乘一次（原本設計的顏色）。這個修正在 [HQ] 原處（proto-181 1661601），不在這一段。
   ① 手機的標準、高畫質完全沒有反鋸齒（只有極高有）：房子、樹、電線、護欄、車子的邊，車一動就爬動、閃點。
      → 主畫面先畫到自己管的 4x MSAA 畫布外緩衝，解析後貼到畫面。Apple 的 GPU 每個像素只算一次顏色，4x MSAA 多的主要是記憶體頻寬；
        深度不寫回記憶體（invalidate），也不多一份深度貼圖。建不起來就照原本的方式畫。極高（[R1] HQP）本來就有，不動。
   ② 開車中有四個調節器各調各的（QL、V22G、G23P「手機吃力」、30 fps 鎖定），解析度在 1.5／1.25／1.0 之間跳、霧的濃度、樹的數量、陰影也跟著變。
      → 改成一個：連續幾秒真的太慢才降，每次只降 8% 解析度，一趟只降不升；還是不夠就鎖穩定的 30 fps（一趟只鎖一次），霧、樹、陰影不在開車中變。
        下一趟從這次穩定的地方開始；高畫質從 1.5 倍（跟 1.8.0 一樣多的像素）開始，量到有餘裕才在下一趟升到 1.75、2.0。
   ③ 近平面 0.1 m：遠處貼在地上的東西深度分不開 → 車外視角畫的時候用 0.4 m（車內照舊 0.1）。
   ④ 路面細粒、裂縫、骨材凹凸在遠處比一個像素還小 → 依像素大小淡掉（平均亮度不變）。
   ⑤ 樹葉、欄杆這類鏤空貼圖：邊緣改用 alpha to coverage（跟 ① 一起，邊是柔的，不會一格有一格沒有）。
   原始檔 tools/flick/flick.js，python3 tools/flick/inject.py 放進 index.html；量法見 tools/flick/README.md。關掉比對：window.__FLICK_OFF=1（載入前）。 */
const FLK={on:!window.__FLICK_OFF,lift:.008,aa:true,near:.4,noise:true,a2c:true,gov:true,ms:0,dead:'',rt:null,raw:null,w:0,h:0,arm:0,hit:0,n:0,err:0,quad:null,scale:1,mb:0};
function flkLog(e,w){if(FLK.err++<5){console.warn('[1.8.1-FLICK]',w,e);try{__elog(e,'flick '+w);}catch(_){}}}
/* ---------- ① 4x MSAA ---------- */
const FLK_GL2=!!renderer.capabilities.isWebGL2,FLK_CAA=(()=>{try{return !!renderer.getContext().getContextAttributes().antialias;}catch(e){return false;}})();
function flkAA(){return FLK.on&&FLK.aa&&!FLK.dead&&FLK_GL2&&!FLK_CAA&&!HQB.on&&!(HQP.on&&HQP.inst);}   // HQB.on＝第一次開啟的效能測試：門檻是沒有 MSAA 時訂的，測試時照舊
function flkFree(lost){const R=FLK.raw,gl=renderer.getContext();if(!lost&&R)try{const p=renderer.properties.get(FLK.rt);if(p&&p.__webglFramebuffer===R.fb)p.__webglFramebuffer=R.res;gl.deleteFramebuffer(R.fb);gl.deleteRenderbuffer(R.c);gl.deleteRenderbuffer(R.d);}catch(e){}
 if(FLK.rt&&!lost)try{FLK.rt.dispose();}catch(e){}FLK.raw=null;FLK.rt=null;FLK.w=FLK.h=0;FLK.mb=0;}
// three 只看得到一張普通的 render target；它底下的 framebuffer 換成我們的 MSAA 那個，畫完自己解析到貼圖
function flkMake(w,h){flkFree();const R=renderer,gl=R.getContext(),st=R.state,ms=Math.min(4,R.capabilities.maxSamples||gl.getParameter(gl.MAX_SAMPLES)||0);if(ms<2){FLK.dead='samples '+ms;return false;}
 const rt=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false});rt.texture.encoding=THREE.sRGBEncoding;rt.texture.generateMipmaps=false;
 const rt0=R.getRenderTarget();while(gl.getError()!==gl.NO_ERROR&&FLK.n<1e9&&!gl.isContextLost()){}R.setRenderTarget(rt);const p=R.properties.get(rt),res=p.__webglFramebuffer,fb=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer();
 gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,gl.RGBA8,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,gl.DEPTH_COMPONENT24,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
 st.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
 const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE&&gl.getError()===gl.NO_ERROR;FLK.rt=rt;FLK.raw={fb,c,d,res,ms};p.__webglFramebuffer=fb;R.setRenderTarget(null);R.setRenderTarget(rt0);
 if(!ok){flkFree();FLK.dead='fbo';flkLog('msaa '+ms+' '+w+'x'+h,'fbo');return false;}
 FLK.ms=ms;FLK.w=w;FLK.h=h;FLK.mb=+(w*h*(4*ms+4*ms+4)/1048576).toFixed(1);return true;}
const FLK_V=new THREE.Vector2();
function flkBegin(){const R=renderer;R.getDrawingBufferSize(FLK_V);const w=FLK_V.x|0,h=FLK_V.y|0;if(w<8||h<8)return;try{if(R.getContext().isContextLost())return;if((w!==FLK.w||h!==FLK.h||!FLK.rt)&&!flkMake(w,h))return;R.setRenderTarget(FLK.rt);FLK.hit=1;}catch(e){flkLog(e,'begin');FLK.dead='begin';R.setRenderTarget(null);}}
function flkQuad(){return FLK.quad||(FLK.quad=visNoRand(flkQuadMake));}   // visNoRand：建 three 物件會用到 Math.random（編號），不要動到遊戲的亂數
function flkQuadMake(){const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}'}),
 s=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneBufferGeometry(2,2),m);q.frustumCulled=false;s.add(q);s.autoUpdate=false;return{s,m,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1)};}
const FLK_DA=[36096],FLK_CA=[36064];   // DEPTH_ATTACHMENT、COLOR_ATTACHMENT0
function flkEnd(){const R=renderer,gl=R.getContext(),st=R.state,W=FLK.raw;FLK.hit=0;if(!W)return;
 st.bindFramebuffer(gl.READ_FRAMEBUFFER,W.fb);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,FLK_DA);st.bindFramebuffer(gl.DRAW_FRAMEBUFFER,W.res);gl.blitFramebuffer(0,0,FLK.w,FLK.h,0,0,FLK.w,FLK.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,FLK_CA);st.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
 const ar=R.info.autoReset,q=flkQuad();R.info.autoReset=false;try{q.m.uniforms.t.value=FLK.rt.texture;R.setRenderTarget(null);_visRender(q.s,q.cam);}finally{R.info.autoReset=ar;}FLK.n++;}
// 換到自己的畫布：在 three 真的開始畫的那一刻（每幀的更新、解析度調整都做完了；陰影、鏡子、反射各自的圖不受影響）
{const _p=scene.onBeforeRender;scene.onBeforeRender=function(r,sc,cm){if(_p)_p.apply(this,arguments);if(FLK.arm&&cm===camera&&renderer.getRenderTarget()===null){FLK.arm=0;flkBegin();}};}
// 極高：[R1] 後處理包在外面，主畫面是畫進它的 HQP.rt（不是直接畫到畫布）→ 一樣算主畫面：近平面、電線寬度用的解析度都要套；它後面接著算遮蔽（讀深度，要知道畫的時候的近平面）、最後合成到畫布（每格時間量到這裡）
{const _r=renderer.render;renderer.render=function(sc,cm){if(FLK.on&&sc===HQP.aoS&&FLK.hn)HQP.aoM.uniforms.cn.value=FLK.hn;else if(FLK.on&&sc===HQP.cS){const r=_r.apply(this,arguments);if(this.getRenderTarget()===null)flkFence();return r;}
  if(FLK.rt&&sc===scene&&cm===camera&&!flkAA())flkFree();   // 換成極高（自己有 4x MSAA）→ 這張用不到了，馬上放掉
  const T=this.getRenderTarget(),hp=T!==null&&HQP.on&&T===HQP.rt;if(!FLK.on||sc!==scene||cm!==camera||(T!==null&&!hp))return _r.apply(this,arguments);
  /* ③ 近平面：只在畫的時候換，畫完還原（其他程式看到的還是 0.1） */
  const nr=FLK.near>camera.near&&camera.near===.1&&!VIEW.cockpit&&(state==='run'||state==='pause'||state==='menu'||state==='brief'||state==='demoend')?camera.near:0;if(nr){camera.near=FLK.near;camera.updateProjectionMatrix();}FLK.hn=camera.near;
  this.getDrawingBufferSize(FLK_W.res.value);FLK.arm=!hp&&flkAA()?1:0;FLK.hit=0;try{return _r.apply(this,arguments);}finally{FLK.arm=0;if(FLK_I.act.length)flkInEnd();if(FLK.hit)try{flkEnd();}catch(e){flkLog(e,'end');FLK.dead='end';renderer.setRenderTarget(null);}if(nr){camera.near=nr;camera.updateProjectionMatrix();}if(!hp)flkFence();}};}
// WebGL 掉了再回來：跟舊 context 綁在一起的都要重拿。multi_draw 是擴充物件，舊的呼叫了不報錯也不畫 → 房子、圍牆整批不見
canvas.addEventListener('webglcontextrestored',()=>{flkFree(true);FLK.quad=null;if(FLK.dead==='begin'||FLK.dead==='end')FLK.dead='';FLK_C.md=undefined;FLK_C.k=0;FLK_G.fbusy=false;FLK_G.gen=(FLK_G.gen||0)+1;if(FLK_I.act.length)flkInEnd();},false);
/* ---------- 解析度：起點跟 1.8.0 一樣（標準、高畫質 1.5 倍、極高 2 倍），倍率由 ② 的調節器決定 ---------- */
// 同一個值再設一次會把畫布清掉重配（白閃一下）→ 一樣就不做
{const _s=renderer.setPixelRatio;renderer.setPixelRatio=function(v){const c=this.domElement,k=Math.min(v,V22G.prCap)*(v>1.01?FLK.scale:1),t=v>1.01?Math.min(Math.max(1,v,DPR),Math.max(1,k)):k;this.getSize(FLK_V);if(FLK.on&&Math.abs(this.getPixelRatio()-t)<1e-4&&c.width===Math.floor(FLK_V.x*t)&&c.height===Math.floor(FLK_V.y*t))return;return _s.call(this,t);};}
/* ---------- ④ 路面雜訊依像素大小淡掉 ---------- */
// [VIS] v22 的路面細節（V22_ROAD_FRAG）改寫：畫面一樣，① 細粒、裂縫、補丁邊、孔蓋格子依像素大小淡掉 ② 用不到的不算：雪路不算柏油的雜訊、裂縫只在會出現的地方算、輪跡紋只在輪跡算
//    ③ 裂縫出現的大範圍遮罩（20 m 一格）改在頂點算。原本每個像素固定算 6～7 次雜訊（每次 4 個 sin）
const FLK_ROAD_FRAG=`
	if(v22R>.5){vec2 q=vUv*4.,fw=fwidth(q);float fg=max(fw.x,fw.y),lum=dot(diffuseColor.rgb,vec3(.3,.59,.11)),snow=smoothstep(.42,.62,lum),asp=1.-snow;float d=q.x,ad=abs(d),s=q.y,k=1.;
	 if(asp>.004){float g1=clamp(1.5-fg*50.,0.,1.),g2=clamp(1.6-fg*9.,0.,1.),gr=.5;if(g1>0.)gr+=(v22h(floor(q*38.))-.5)*.5*g1;if(g2>0.)gr+=(v22n(q*9.)-.5)*.5*g2;k=1.+(gr-.5)*.10*asp;
	  k*=1.+(smoothstep(.45,.25,abs(ad-.75))+smoothstep(.45,.25,abs(ad-2.25)))*asp*.05;
	  vec2 pc=vec2(floor(s/23.),floor(d/3.5));float ph=v22h(pc+7.3);if(ph<.22&&asp>.5){vec2 f=vec2(fract(s/23.),fract(d/3.5)),fe=fw.yx/vec2(23.,3.5)+1e-5;float r=smoothstep(.15-fe.x,.15+fe.x,f.x)*(1.-smoothstep(.4+ph*1.6-fe.x,.4+ph*1.6+fe.x,f.x))*smoothstep(.12-fe.y,.12+fe.y,f.y)*(1.-smoothstep(.88-fe.y,.88+fe.y,f.y));k*=1.-r*(ph<.11?.16:-.07);}
	  float cm=v22S>.5?smoothstep(.82,.95,vCz):smoothstep(.55,.75,vCz);if(cm>0.){float cr=abs(v22n(q*vec2(1.3,.55)+vec2(3.1,0.))-.5),ct=.012+.006*vCz,cw=fg*.8;k*=1.-(1.-smoothstep(0.,ct+cw,cr))*min(1.,ct/max(cw,1e-4)+.12)*(v22S>.5?.07:.38)*asp*cm;}}
	 if(v22S>.5){float pl=smoothstep(.5,.15,abs(ad-.75))+smoothstep(.5,.15,abs(ad-2.25)),st=.5,sf=clamp(1.6-fw.x*26.,0.,1.);if(pl>0.&&sf>0.)st+=(v22n(vec2(d*26.,s*.08))-.5)*sf;k*=(.86+.04*v22n(q*.7))*(1.+pl*(.045+.035*(st-.5)));}
	 float mc=floor(s/31.),mh=v22h(vec2(mc,1.7));if(mh>.45&&asp>.004){float md=(mh>.72?-1.:1.)*1.5,ms=mc*31.+8.+mh*14.;float r=length(vec2(s-ms,d-md));
	  if(r<.36){float ring=smoothstep(.36,.33,r)-smoothstep(.31,.28,r);float grid=mix(.04,step(.5,fract((s+d)*6.))*.08,clamp(1.6-fg*10.,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.13,.14)*(1.+grid)+ring*.08,asp);}}
	 if(snow>.004){float rw=smoothstep(.32,.12,abs(ad-.75))+smoothstep(.32,.12,abs(ad-2.25));if(rw>0.)k*=1.-rw*snow*.08*(.8+.4*v22n(vec2(s*.3,d*4.)));}
	 diffuseColor.rgb*=k;}`;
function flkRoadPatch(sh){if(!sh.fragmentShader.includes(V22_ROAD_FRAG)||!sh.vertexShader.includes('#include <uv_vertex>')){FLK.miss=(FLK.miss||0)+1;return;}
 sh.fragmentShader='varying float vCz;\n'+sh.fragmentShader.replace(V22_ROAD_FRAG,()=>FLK_ROAD_FRAG);sh.vertexShader='varying float vCz;\n'+V22_GLSL+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n\tvCz=v22n(vec2(vUv.y*.2,vUv.x*1.2));');}
/* 地面光層（路燈、車燈、濕路倒影，蓋住半個畫面的半透明層）：太遠、方向差太多的燈，算出來小於 0.01 階，先跳過（原本每個像素都把 16 盞燈、16 個倒影的指數、開根號算完） */
const FLK_GND=[['float a=dot(d.xz,lqd[i]),c=dot(d.xz,vec2(-lqd[i].y,lqd[i].x));\n   float r2=dot(d,d),','float r2=dot(d,d);if(r2>40.*h*h)continue;float a=dot(d.xz,lqd[i]),c=dot(d.xz,vec2(-lqd[i].y,lqd[i].x));\n   float '],
 ['float lbh=length(b.xz);\n   if(lbh<lah+.4)continue;vec2 bh=b.xz/lbh;if(dot(ah,bh)<.95)continue;','float b2=dot(b.xz,b.xz),bc=ah.x*b.z-ah.y*b.x;if(bc*bc>.034*b2||dot(ah,b.xz)<=0.)continue;float lbh=sqrt(b2);\n   if(lbh<lah+.4)continue;vec2 bh=b.xz/lbh;if(dot(ah,bh)<.95)continue;']];
function flkGround(){for(const m of[visGroundMat,HQN.gmat]){if(!m||m.userData.flk===m.uuid)continue;m.userData.flk=m.uuid;/* 記自己的編號：高畫質那份是複製標準那份做的，記號會一起被複製過去 */let f=m.fragmentShader;for(const[a,b]of FLK_GND)if(f.includes(a))f=f.replace(a,()=>b);else if(m===HQN.gmat&&!f.includes(b))FLK.miss=(FLK.miss||0)+1;if(f!==m.fragmentShader){m.fragmentShader=f;m.needsUpdate=true;}}}
// 骨材凹凸（bumpMap）：一個像素比貼圖顆粒大的時候，凹凸只剩雜訊 → 依貼圖密度淡掉。全部的 bump 材質共用這一段
if(FLK.on){const C=THREE.ShaderChunk,a='return vec2( dBx, dBy );';if(C.bumpmap_pars_fragment.includes(a))C.bumpmap_pars_fragment=C.bumpmap_pars_fragment.replace(a,'return vec2( dBx, dBy )*flkB;').replace('vec2 dSTdy = dFdy( vUv );','vec2 dSTdy = dFdy( vUv );float flkB=clamp(1.5-max(length(dSTdx),length(dSTdy))*128.,0.,1.);if(flkB<=0.)return vec2(0.);').replace('texture2D( bumpMap, vUv ).x','texture2D( bumpMap, vUv, 1. ).x').replace('texture2D( bumpMap, vUv + dSTdx ).x','texture2D( bumpMap, vUv + dSTdx, 1. ).x').replace('texture2D( bumpMap, vUv + dSTdy ).x','texture2D( bumpMap, vUv + dSTdy, 1. ).x');else FLK.miss=1;}
function flkRoadHook(m){if(!m||!m.userData.v22||m.userData.flk)return;m.userData.flk=1;const _o=m.onBeforeCompile,_k=m.customProgramCacheKey;m.onBeforeCompile=function(sh){_o.apply(this,arguments);if(FLK.on&&FLK.noise)flkRoadPatch(sh);};m.customProgramCacheKey=function(){return'flk2|'+_k.call(this);};m.needsUpdate=true;}
/* ---------- ⑤ 鏤空貼圖：alpha to coverage ---------- */
if(FLK.on){const C=THREE.ShaderChunk;C.alphatest_fragment='#ifdef ALPHATEST\n\t#ifdef FLK_A2C\n\tdiffuseColor.a=clamp((diffuseColor.a-ALPHATEST)/max(fwidth(diffuseColor.a),1e-4)+.5,0.,1.);if(diffuseColor.a<.01)discard;\n\t#else\n\tif ( diffuseColor.a < ALPHATEST ) discard;\n\t#endif\n#endif';}
function flkMats(){if(!FLK.on||!world)return;flkGround();for(const k of['road','roadGloss','roadWet'])flkRoadHook(MAT[k]);
 const ms=FLK.a2c&&(flkAA()||HQP.on)&&FLK_GL2;scene.traverse(o=>{if(!o.material)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m.alphaTest>0&&!m.transparent&&!m.isShaderMaterial&&!!m.alphaToCoverage!==ms){m.alphaToCoverage=ms;m.defines=Object.assign({},m.defines);if(ms)m.defines.FLK_A2C='';else delete m.defines.FLK_A2C;m.needsUpdate=true;}}});}
/* ---------- ⑥ 電線：0.02 m 粗，30 m 外就不到一個像素，再多取樣也會斷成一節一節 → 街景裡的電線抽出來，畫成永遠至少 1.2 像素寬、依真正的粗細變淡的細帶（三角形是原本的四分之一） ---------- */
const FLK_W={on:true,segs:[],hz:new Set(),ms:[],mat:null,res:{value:new THREE.Vector2(400,800)},col:null};
function flkWireCol(c){if(!c||c.length<3)return false;const W=FLK_W.col||(FLK_W.col=[v21sCol('#25282b'),stc('#24272a')]);for(let i=0;i<2;i++){const w=W[i];if(Math.abs(c[0]-w[0])<1e-6&&Math.abs(c[1]-w[1])<1e-6&&Math.abs(c[2]-w[2])<1e-6)return true;}return false;}
// 一條電線＝一片直的長條（2e 寬），有的再交叉一片橫的：直的那片記成一段；橫的只記下位置（畫的時候要知道有沒有）
const flkWireKey=(x,y,z)=>Math.round(x*40)+','+Math.round(y*40)+','+Math.round(z*40);
function flkWireQuad(a,b,c,d,col){if(!FLK.on||!FLK_W.on||!FLK_W.rec||!flkWireCol(col))return false;const tx=d[0]-a[0],ty=d[1]-a[1],tz=d[2]-a[2],t=Math.hypot(tx,ty,tz);if(t>.12||t<.01||Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])<1.5)return false;
 if(Math.abs(ty)>t*.9)FLK_W.segs.push((a[0]+d[0])/2,(a[1]+d[1])/2,(a[2]+d[2])/2,(b[0]+c[0])/2,(b[1]+c[1])/2,(b[2]+c[2])/2,t/2);else FLK_W.hz.add(flkWireKey((a[0]+b[0]+c[0]+d[0])/4,(a[1]+b[1]+c[1]+d[1])/4,(a[2]+b[2]+c[2]+d[2])/4));return true;}
{const _q=v21sQuad;v21sQuad=function(B,a,b,c,d,col){if(flkWireQuad(a,b,c,d,col))return;return _q.apply(this,arguments);};}
{const _q=stQuad;stQuad=function(B,a,b,c,d,col){if(flkWireQuad(a,b,c,d,col))return;return _q.apply(this,arguments);};}
function flkWireMat(){if(FLK_W.mat)return FLK_W.mat;const c=v21sCol('#25282b'),m=new THREE.MeshLambertMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide});m.color.setRGB(c[0],c[1],c[2]);m.userData.shared=true;m.customProgramCacheKey=()=>'flkwire';
 m.onBeforeCompile=sh=>{sh.uniforms.fres=FLK_W.res;sh.vertexShader='attribute vec3 wo;attribute vec2 wr;uniform vec2 fres;varying float vWA;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
	{vec4 A=gl_Position,B=projectionMatrix*(modelViewMatrix*vec4(wo,1.));vec3 p=position;if(A.w<.05&&B.w>.05){float t=(.05-A.w)/(B.w-A.w);A=mix(A,B,t);p=mix(p,wo,t);}else if(B.w<.05&&A.w>.05)B=mix(B,A,(.05-B.w)/(A.w-B.w));
	 vec2 a=A.xy/A.w*fres*.5,d=B.xy/B.w*fres*.5-a;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);vec2 n=vec2(-d.y,d.x);
	 vec4 U=projectionMatrix*(modelViewMatrix*vec4(p+vec3(0.,wr.x,0.),1.));float px=abs(dot(U.xy/max(U.w,.05)*fres*.5-a,n));   // 寬度＝原本那片長條投影到畫面上的寬度（直的一片，或直的、橫的取大的）
	 if(abs(wr.y)<1.5){vec3 h=cross(vec3(0.,1.,0.),wo-position);U=projectionMatrix*(modelViewMatrix*vec4(p+h*wr.x/max(length(h),1e-4),1.));px=max(px,abs(dot(U.xy/max(U.w,.05)*fres*.5-a,n)));}
	 float w=max(px,.6);vWA=px/w;gl_Position=A;gl_Position.xy+=n*sign(wr.y)*w*2./fres*A.w;}`);
  sh.fragmentShader='varying float vWA;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n\tdiffuseColor.a*=vWA;');};return FLK_W.mat=m;}
// 照地方（60 m 一格）排好，合成一個網格：多畫一次就好；鏡頭外的由 ⑨ 挑掉
function flkWireBuild(){const S=FLK_W.segs;FLK_W.ms.length=0;FLK_W.n=S.length/7;if(!S.length||!world)return;const G=new Map();for(let i=0;i<S.length;i+=7){const k=Math.floor((S[i]+S[i+3])/120)+','+Math.floor((S[i+2]+S[i+5])/120);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(i);}
 for(const a of[[].concat(...G.values())]){const n=a.length,P=new Float32Array(n*12),O=new Float32Array(n*12),R=new Float32Array(n*8),N=new Float32Array(n*12),I=[];a.forEach((i,j)=>{const x=FLK_W.hz.has(flkWireKey((S[i]+S[i+3])/2,(S[i+1]+S[i+4])/2,(S[i+2]+S[i+5])/2))?1:2;for(let v=0;v<4;v++){const e=v>>1,s=v&1?1:-1,q=j*4+v;for(let k=0;k<3;k++){P[q*3+k]=S[i+e*3+k];O[q*3+k]=S[i+(1-e)*3+k];}R[q*2]=S[i+6];R[q*2+1]=(e?-s:s)*x;N[q*3]=.6;N[q*3+1]=.8;}const b=j*4;I.push(b,b+1,b+2,b+2,b+1,b+3);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('wo',new THREE.BufferAttribute(O,3));g.setAttribute('wr',new THREE.BufferAttribute(R,2));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(I);g.computeBoundingSphere();
  const m=new THREE.Mesh(g,flkWireMat());m.name='flkWire';m.userData.flkWire=n;m.userData.lbNoRecv=1;world.add(m);FLK_W.ms.push(m);}S.length=0;FLK_W.hz.clear();}
// 要包在最外面（別的段落有些是 queueMicrotask 才包 buildWorld，樹和電線是那時候才放的）
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{const _b=buildWorld;buildWorld=function(){FLK_W.segs.length=0;FLK_W.hz.clear();FLK_W.rec=true;let r;try{r=_b.apply(this,arguments);}finally{FLK_W.rec=false;}if(FLK.on)try{visNoRand(()=>{flkWireBuild();flkMats();flkDecals();flkClInit();});if(car)car.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.receiveShadow&&o.geometry&&!Array.isArray(o.material)&&!o.material.transparent)flkShAsk(o.geometry);});}catch(e){flkLog(e,'world');}return r;};}))));
/* ---------- ⑧ 路面貼片（補丁、裂縫、人孔蓋）和白線 ----------
   貼片比白線低 1.7 cm，靠 polygonOffset 往前推，推多少跟距離有關 → 近的時候白線在上面、遠了變貼片蓋住白線，交界跟著車子一直移動。
   貼片又是水平的一整片（四個角同高），坡道上有一半埋在路面下。→ 沿路每 1 m 切一段、每個角貼著路面，高度固定在路面和白線中間（白線永遠在上面＝原本近看的樣子），不再往前推。 */
function flkDecals(){const m=ST.dec;if(!m||!m.isMesh||m.userData.flk)return;m.userData.flk=1;const g=m.geometry,A=g.attributes,S=m.userData.st13.S,nm=Object.keys(A),out={},S2=[];for(const k of nm)out[k]=[];let h=0;
 const q=[0,1,2,5],loc=i=>{const l=locate(A.position.getX(i),A.position.getZ(i),h);h=l.i;return l.s;};
 for(let n=0;n<S.length;n++){const b=n*6,s=q.map(i=>loc(b+i)),e1=Math.abs(s[0]-s[1]),e3=Math.abs(s[0]-s[3]),al=e1>=e3,K=Math.max(1,Math.min(24,Math.ceil(Math.max(e1,e3)-.01)));
  for(let c=0;c<K;c++){const t0=c/K,t1=(c+1)/K,W=al?[[0,1,t0],[0,1,t1],[3,2,t1],[3,2,t0]]:[[0,3,t0],[1,2,t0],[1,2,t1],[0,3,t1]];for(const v of[0,1,2,0,2,3]){const[i,j,t]=W[v];for(const k of nm){const a=A[k],z=a.itemSize,x=a.array;for(let e=0;e<z;e++)out[k].push(x[(b+q[i])*z+e]*(1-t)+x[(b+q[j])*z+e]*t);}}S2.push(S[n]);}}
 const P=out.position;h=0;for(let i=0;i<P.length;i+=3){const l=locate(P[i],P[i+2],h);h=l.i;P[i+1]=posAt(l.s,l.d).y+.018+FLK.lift;}
 for(const k of nm)g.setAttribute(k,new THREE.Float32BufferAttribute(out[k],A[k].itemSize));g.computeBoundingSphere();g.setDrawRange(0,Infinity);m.userData.st13.S=new Float32Array(S2);ST.lastS=-1e9;ST.dmat.polygonOffset=false;}
/* ---------- ⑦ 省：太陽陰影原本每個像素取 17 點 → 先取中心＋四個角，全亮或全暗就不用再取（大部分像素），邊緣照舊 17 點 ---------- */
if(FLK.on){const C=THREE.ShaderChunk,a='shadow = (',i=C.shadowmap_pars_fragment.indexOf(a);if(i>0)C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.slice(0,i)+'float flkS=texture2DCompare(shadowMap,shadowCoord.xy,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx0,dy0),shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx1,dy0),shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx0,dy1),shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx1,dy1),shadowCoord.z);\n\t\t\tif(flkS<.5)shadow=0.;else if(flkS>4.5)shadow=1.;else '+C.shadowmap_pars_fragment.slice(i);else FLK.miss=(FLK.miss||0)+1;}
/* ---------- ⑭ 影子邊緣不要一格一格、不要抖 ----------
   使用者（1.9.2，白川鄉）：「下面和左側陰影邊緣抖動 網狀」。
   a. 梳齒：太陽陰影原本把 17 個「是／不是」直接平均，邊緣只有 17 階、跟著陰影圖的格子（4.7 公分，太陽低的時候拉長好幾倍）變成一格一格。
      → 看周圍 4×4 格、照離格子中心的距離加權（三次 B 樣條，加起來剛好是 1），邊緣是連續變化的。取 16 點（原本 17 點），全亮全暗照 ⑦ 只取 5 點。
   b. 整條邊每格都在抖：格子對齊的是地面，車每格前進好幾格又零點幾格 → 自己車的輪廓每次落在不同的格子上。整張改成對齊車的話，換成路邊停著的車、行人的影子抖（審查抓到的）。
      → 陰影圖右邊多半格寬，自己的車單獨畫在那裡（9 公尺見方、一格 1.8 公分），那一塊跟著車走 → 直走時每一格都一模一樣；其他東西照舊畫在左邊、對齊地面，不動的就是不動。
      兩塊的方向、深度一樣，只差橫移 → 著色器只要多知道車那一塊的中心在哪裡：借用 shadowBias、shadowRadius 這兩個本來是固定值的欄位帶進去（原本的 -.0006 直接寫在著色器裡）。
      車那一塊以外的像素只多一次比較；車只畫一次（左邊那塊不畫車），畫的次數不變。 */
const FLK_CS={on:false,w:9,cam:null,use:false,ch:null,car:null,n:0,P:new THREE.Vector3(),X:new THREE.Vector3(),Y:new THREE.Vector3(),M:new THREE.Matrix4(),h:0};
if(FLK.on&&FLK.sh!==false){const C=THREE.ShaderChunk,k='shadowmap_pars_fragment',S0=C[k],a='vec2 texelSize = vec2( 1.0 ) / shadowMapSize;',b=') * ( 1.0 / 17.0 );',g='float getShadow( sampler2D shadowMap',z='shadowCoord.z += shadowBias;',i=S0.indexOf(a),j=S0.indexOf(b),S=sun.shadow;
 if(i>0&&j>i&&S0.includes(g)&&S0.split(z).length===2&&S.getViewportCount&&S._viewports&&S._frameExtents&&S.updateMatrices){
  // 兩塊各先取 5 點（flk5）；只有邊緣才取 16 點（flk16），而且整段只寫一份：著色器短，編譯才不會變慢（每一塊各寫一份的話，第一次進關要多等兩成）
  const fn=`float flk5(sampler2D m,vec2 p,vec2 r,float z){return texture2DCompare(m,p*r,z)+texture2DCompare(m,(p+vec2(-1.,-1.))*r,z)+texture2DCompare(m,(p+vec2(1.,-1.))*r,z)+texture2DCompare(m,(p+vec2(-1.,1.))*r,z)+texture2DCompare(m,(p+vec2(1.,1.))*r,z);}
float flk16(sampler2D m,vec2 p,vec2 r,float z){
	vec2 q=p-.5,f=fract(q),i=1.-f,b=floor(q)-.5;
	vec4 X=vec4(i.x*i.x*i.x,(3.*f.x-6.)*f.x*f.x+4.,(3.*i.x-6.)*i.x*i.x+4.,f.x*f.x*f.x)/6.,Y=vec4(i.y*i.y*i.y,(3.*f.y-6.)*f.y*f.y+4.,(3.*i.y-6.)*i.y*i.y+4.,f.y*f.y*f.y)/6.;
	float s=0.;for(int y=0;y<4;y++)for(int x=0;x<4;x++)s+=X[x]*Y[y]*texture2DCompare(m,(b+vec2(float(x),float(y)))*r,z);
	return s;}
`;
  const body=`{vec2 flkR=1./(shadowMapSize*vec2(1.5,1.)),flkU=shadowCoord.xy*shadowMapSize,flkQ=(shadowCoord.xy-vec2(shadowBias,shadowRadius))*${((S.camera.right-S.camera.left)/FLK_CS.w).toFixed(6)}+.5,flkV=vec2(shadowMapSize.x,0.)+flkQ*shadowMapSize*.5;
			float flkA=5.,flkC=5.;if(flkU.x<shadowMapSize.x-2.5)flkA=flk5(shadowMap,flkU,flkR,shadowCoord.z);
			if(flkQ.x>.01&&flkQ.x<.99&&flkQ.y>.01&&flkQ.y<.99)flkC=flk5(shadowMap,flkV,flkR,shadowCoord.z);
			if(min(flkA,flkC)<.5)shadow=0.;else if(min(flkA,flkC)<4.5){bool flkK=flkC<4.5;shadow=flk16(shadowMap,flkK?flkV:flkU,flkR,shadowCoord.z);if(flkK)shadow*=flkA*.2;}}`;
  C[k]=(S0.slice(0,i)+body+S0.slice(j+b.length)).replace(g,()=>fn+g).replace(z,()=>'shadowCoord.z += '+S.bias.toFixed(6)+';');
  // 右下角 1/2×1/2 是自己的車（先畫），左邊整格是其他東西（後畫：陰影矩陣要留這一次的）
  if(S.map){S.map.dispose();S.map=null;}S._frameExtents.set(1.5,1);S._viewports=[new THREE.Vector4(1,0,.5,.5),new THREE.Vector4(0,0,1,1)];S._viewportCount=2;S.bias=-9;S.radius=-9;FLK_CS.on=true;FLK_CS.h=(S.camera.right-S.camera.left)/2;
  // 車那一塊用自己的相機：three 換了相機物件（或著色器）才會重送投影矩陣，兩塊共用一台的話，後畫的普通車會沿用 9 公尺的投影 → 路上別的車影子不見或變成放大 5 倍（審查抓到的）
  const up=S.updateMatrices,K=FLK_CS,M0=S.camera,done=()=>{S.camera=M0;if(K.ch){scene.children=K.ch;K.ch=null;}if(K.car){K.car.visible=true;K.car=null;}};
  {const c=K.cam=visNoRand(()=>M0.clone()),h=K.w/2;c.left=c.bottom=-h;c.right=c.top=h;c.updateProjectionMatrix();}
  S.updateMatrices=function(light,vp){if(vp!==0){done();if(K.use){car.visible=false;K.car=car;}return up.call(this,light);}
   const ci=car&&car.userData.visCast;K.use=!!(FLK.on&&K.on&&ci&&car.visible&&car.parent===scene&&ci.cast.some(m=>m.castShadow));this.bias=this.radius=-9;K.ch=scene.children;scene.children=K.use?[car]:[];if(!K.use)return;
   const c=this.camera=K.cam;up.call(this,light);const e=c.matrixWorld.elements,P=car.getWorldPosition(K.P);P.y+=.9;P.sub(c.position);const X=K.X.set(e[0],e[1],e[2]),Y=K.Y.set(e[4],e[5],e[6]),x=P.dot(X),y=P.dot(Y);
   this.bias=x/(2*K.h)+.5;this.radius=y/(2*K.h)+.5;c.position.addScaledVector(X,x).addScaledVector(Y,y);c.updateMatrixWorld();this._frustum.setFromProjectionMatrix(K.M.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));K.n++;};
  // 畫完（或中途出錯）一定還原。context 掉了再回來時 three 會換一個新的 shadowMap → 再包一次
  const wrap=()=>{done();const SM=renderer.shadowMap;if(SM.flkCS)return;SM.flkCS=1;const _r=SM.render;SM.render=function(){try{return _r.apply(this,arguments);}finally{done();}};};wrap();canvas.addEventListener('webglcontextrestored',wrap,false);}
 else FLK.miss=(FLK.miss||0)+1;}
/* 車頭燈的光束（發亮的透明圓錐，長 27 公尺）、光暈原本也被當成實體畫進陰影圖：黃昏開著燈時，路面上多一大片三角形的假影子（1.9.2 以前就有）。發光的東西沒有影子 → 不列入。自己的車、路上的車都一樣。 */
if(FLK.on){const G=m=>[].concat(m.material).some(x=>x&&x.blending===THREE.AdditiveBlending),_v=visCasterInfo;visCasterInfo=function(o){const had=o.userData.visCast,c=_v.apply(this,arguments);if(!had&&c&&c.cast){for(const m of c.cast)if(G(m))m.castShadow=false;c.cast=c.cast.filter(m=>!G(m));}return c;};
 for(const o of[car,...TR.cars.map(t=>t.obj)]){const c=o&&o.userData.visCast;if(c&&c.cast){for(const m of c.cast)if(G(m))m.castShadow=false;c.cast=c.cast.filter(m=>!G(m));}}}
/* ---------- ⑮ 極高的暗角（環境光遮蔽）不要有網紋 ----------
   每個像素只取 6 點，靠每個像素轉不同角度再抹平；原本角度的排法沒有固定週期，抹平又只抹 2×2 → 車尾下方、雪牆腳留下一片斜斜的網紋，車一動就在爬。
   → 角度和半徑改成 4×4 一組、剛好 16 種，合成時正好把 4×4 平均掉（一樣讀 4 次，每次讀在四格中間＝四格平均），雜點剛好抵消。取樣數、畫的次數都不變。 */
function flkAoPatch(){const A=HQP.aoM,M=HQP.cM;if(!FLK.on||FLK.ao===false||!A||!M||A.userData.flk)return;const rp=(m,a,b)=>{if(m.fragmentShader.includes(a)){m.fragmentShader=m.fragmentShader.replace(a,()=>b);m.needsUpdate=true;return true;}FLK.miss=(FLK.miss||0)+1;return false;};A.userData.flk=1;
 if(!rp(A,'float ang=6.2831853*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy*.5),vec2(.06711056,.00583715))));','vec2 fkG=mod(floor(gl_FragCoord.xy),4.),fkH=floor(fkG*.5);fkG=mod(fkG,2.);float fkK=4.*mod(2.*fkG.x+3.*fkG.y,4.)+mod(2.*fkH.x+3.*fkH.y,4.),ang=.3926991*fkK,fkJ=(mod(fkK*7.,16.)+.5)/16.;'))return;
 for(const n of['float(AON)','10.'])if(A.fragmentShader.includes('float t=(float(i)+.5)/'+n+';')){rp(A,'float t=(float(i)+.5)/'+n+';','float t=(float(i)+fkJ)/'+n+';');break;}
 rp(M,'float a=.25*(texture2D(tA,vUv+vec2(-.5,-.5)*apx).r+texture2D(tA,vUv+vec2(.5,-.5)*apx).r+texture2D(tA,vUv+vec2(-.5,.5)*apx).r+texture2D(tA,vUv+vec2(.5,.5)*apx).r);','vec2 fkC=floor(vUv/apx+.5);float a=.25*(texture2D(tA,(fkC+vec2(-1.,-1.))*apx).r+texture2D(tA,(fkC+vec2(1.,-1.))*apx).r+texture2D(tA,(fkC+vec2(-1.,1.))*apx).r+texture2D(tA,(fkC+vec2(1.,1.))*apx).r);');}
{const _h=hqPostInstall;hqPostInstall=function(){const r=_h.apply(this,arguments);try{flkAoPatch();}catch(e){flkLog(e,'ao');}return r;};try{flkAoPatch();}catch(e){}}
/* ---------- ⑪ 省：白天頭燈是「亮度 0」但一直開著（切換會重編著色器），每個像素、每個頂點照樣算一盞聚光燈；發光貼圖白天也是乘 0 → 亮度 0、背光面直接跳過，結果一模一樣 ---------- */
if(FLK.on){const C=THREE.ShaderChunk,rp=(k,a,b)=>{if(C[k]&&C[k].includes(a))C[k]=C[k].replace(a,()=>b);else FLK.miss=(FLK.miss||0)+1;};
 rp('lights_pars_begin','vec3 lVector = spotLight.position - geometry.position;','if(spotLight.color.r+spotLight.color.g+spotLight.color.b<=0.){directLight.color=vec3(0.);directLight.direction=vec3(0.,1.,0.);directLight.visible=false;return;}\n\t\tvec3 lVector = spotLight.position - geometry.position;');
 rp('lights_phong_pars_fragment','vec3 irradiance = dotNL * directLight.color;','vec3 irradiance = dotNL * directLight.color;if(irradiance.r+irradiance.g+irradiance.b<=0.)return;');
 rp('lights_physical_pars_fragment','vec3 irradiance = dotNL * directLight.color;','if(directLight.color.r+directLight.color.g+directLight.color.b<=0.)return;vec3 irradiance = dotNL * directLight.color;');
 rp('emissivemap_fragment','vec4 emissiveColor = texture2D( emissiveMap, vUv );','if(totalEmissiveRadiance.r+totalEmissiveRadiance.g+totalEmissiveRadiance.b>0.){vec4 emissiveColor = texture2D( emissiveMap, vUv );');
 rp('emissivemap_fragment','totalEmissiveRadiance *= emissiveColor.rgb;','totalEmissiveRadiance *= emissiveColor.rgb;}');}
/* ---------- ⑨ 省：看不到的三角形不送 ----------
   街景、地形、路面是一整塊一整塊（200～400 m）畫的：只要露出一點，整塊都送去算頂點；直拿時左右只看得到 31 度，大半是鏡頭外、後面、霧後面。
   → 每塊照順序切成一小段一小段（128 個三角形以上），各記一個包圍球；畫主畫面時只送「球碰到視野」的那幾段。畫面一模一樣（球只會多包、不會少包），材質、貼圖、順序不變。
   好幾段用 WEBGL_multi_draw 一次送（最多 16 段；中間只隔 128 個三角形就連起來，多一段的代價比那幾個三角形高；沒有這個擴充就分幾次送，最多 4 次）；影子、鏡子、反射照原本。原本的分級（drawRange）照樣有效。頂點被改過（雪牆凹痕）就重算，常常改的就不切。 */
const FLK_C={on:true,gap:384,lim:16,rg:0,m:new WeakMap(),n:0,cut:0,md:undefined,f0:null,c0:null,k:0,fr:new THREE.Frustum(),pm:new THREE.Matrix4(),pv:new THREE.Matrix4(),pf:-1,ms:0};
function flkClBuild(g,mar){const P=g.attributes.position,I=g.index;if(!P||P.itemSize!==3||!(P.isBufferAttribute||P.isInterleavedBufferAttribute))return null;const D=P.data||P,A=D.array,st=P.data?D.stride:3,of=P.data?P.offset:0,ix=I?I.array:null,nv=I?I.count:P.count,T=Math.floor(nv/3);if(T<600)return null;
 const K=mar>9?Math.max(24,Math.ceil(T/400)):Math.max(128,Math.ceil(T/400)),n=Math.ceil(T/K),S=new Float32Array(n*4);for(let c=0;c<n;c++){let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;const e=Math.min(T,(c+1)*K)*3;for(let i=c*K*3;i<e;i++){const j=(ix?ix[i]:i)*st+of,x=A[j],y=A[j+1],z=A[j+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}
  const r=Math.hypot(x1-x0,y1-y0,z1-z0)/2;S[c*4]=(x0+x1)/2;S[c*4+1]=(y0+y1)/2;S[c*4+2]=(z0+z1)/2;S[c*4+3]=r===r&&r<1e8?r+mar:1e9;}
 return{S,n,K,ver:D.version,iver:I?I.version:0,re:0,mar,f:new Int32Array(n),c:new Int32Array(n)};}
function flkClReg(root,mar){root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||!o.geometry||o.geometry.isInstancedBufferGeometry||o.geometry.userData.schCull||o===VISG.mesh)return;const m=o.material;if(!m||m.wireframe||(m.isShaderMaterial&&!mar)||FLK_C.m.has(o.geometry))return;
   const c=flkClBuild(o.geometry,mar||.8);if(c){FLK_C.m.set(o.geometry,c);FLK_C.n++;}});}
function flkClInit(){const t=performance.now();FLK_C.n=0;try{if(world)flkClReg(world,0);flkClReg(sky,80);}catch(e){flkLog(e,'cluster');}FLK_C.ms=+(performance.now()-t).toFixed(1);}
// 回傳要畫的段數；C.f0／C.c0＝每段的起點、頂點數（照 drawRange 裁過）；-1＝照原本整個畫
function flkClPick(o,g,cm){const C=FLK_C,q=C.m.get(g);if(!q)return-1;const P=g.attributes.position,iv=g.index?g.index.version:0;if((P.data||P).version!==q.ver||iv!==q.iver){if(q.re>=3){C.m.set(g,null);return-1;}const c=flkClBuild(g,q.mar);if(!c){C.m.set(g,null);return-1;}c.re=q.re+1;C.m.set(g,c);return flkClPick(o,g,cm);}
 const E=C.fr.setFromProjectionMatrix(C.pm.multiplyMatrices(C.pv,o.matrixWorld)).planes,S=q.S,K3=q.K*3,a=g.drawRange.start,tot=g.index?g.index.count:P.count,b=Math.min(tot,g.drawRange.count===Infinity?tot:a+g.drawRange.count);let k=0,end=-9;const F=q.f,N=q.c;C.want=Math.max(0,b-a);let got=0;
 for(let c=Math.floor(a/K3),e=Math.ceil(b/K3);c<e;c++){const i=c*4,x=S[i],y=S[i+1],z=S[i+2],r=-S[i+3];let vis=true;for(let p=0;p<6;p++){const L=E[p],w=L.normal;if(w.x*x+w.y*y+w.z*z+L.constant<r){vis=false;break;}}if(!vis)continue;
  const s0=Math.max(a,c*K3),s1=Math.min(b,(c+1)*K3);if(s1<=s0)continue;got+=s1-s0;if(k&&s0-end<=C.gap){got+=s0-end;N[k-1]=s1-F[k-1];}else{F[k]=s0;N[k]=s1-s0;k++;}end=s1;}
 const lim=C.md?C.lim:4;while(k>lim){let bi=1,bg=1e9;for(let i=1;i<k;i++){const gp=F[i]-F[i-1]-N[i-1];if(gp<bg){bg=gp;bi=i;}}got+=bg;N[bi-1]=F[bi]+N[bi]-F[bi-1];for(let i=bi;i<k-1;i++){F[i]=F[i+1];N[i]=N[i+1];}k--;}
 C.f0=F;C.c0=N;C.got=got;return k;}
{const R=renderer,_b=R.renderBufferDirect,gl=R.getContext(),dA=gl.drawArrays,dE=gl.drawElements,C=FLK_C;
 const ext=()=>{if(C.md===undefined){try{C.md=gl.getExtension('WEBGL_multi_draw')||null;}catch(e){C.md=null;}}return C.md;};
 if(FLK.on){gl.drawArrays=function(m,f,c){if(!C.k)return dA.call(gl,m,f,c);const k=C.k;C.k=0;if(C.md)C.md.multiDrawArraysWEBGL(m,C.f0,0,C.c0,0,k);else for(let i=0;i<k;i++)dA.call(gl,m,C.f0[i],C.c0[i]);};
  gl.drawElements=function(m,c,t,o){if(!C.k)return dE.call(gl,m,c,t,o);const k=C.k,z=t===gl.UNSIGNED_INT?4:t===gl.UNSIGNED_SHORT?2:1;C.k=0;if(C.md){for(let i=0;i<k;i++)C.f0[i]*=z;C.md.multiDrawElementsWEBGL(m,C.c0,0,t,C.f0,0,k);}else for(let i=0;i<k;i++)dE.call(gl,m,C.c0[i],t,C.f0[i]*z);};}
 R.renderBufferDirect=function(cm,sc,g,m,o,grp){if(!FLK.on||!C.on||cm!==camera||grp||!C.m.has(g)||!o.isMesh||o.isInstancedMesh)return _b.apply(this,arguments);ext();const k=flkClPick(o,g,cm);if(k<0)return _b.apply(this,arguments);if(k===0){C.cut+=C.want/3;return;}
  C.rg+=k;const D=g.drawRange,a=D.start,n=D.count;C.cut+=(C.want-C.got)/3;if(k===1){D.start=C.f0[0];D.count=C.c0[0];try{return _b.apply(this,arguments);}finally{D.start=a;D.count=n;}}
  C.k=k;const w=C.want,h=C.got;try{return _b.apply(this,arguments);}finally{if(C.k)C.k=0;else R.info.render.triangles-=(w-h)/3;}};}
{const _p=scene.onBeforeRender;scene.onBeforeRender=function(r,sc,cm){if(_p)_p.apply(this,arguments);if(cm===camera){FLK_C.pv.multiplyMatrices(cm.projectionMatrix,cm.matrixWorldInverse);FLK_C.cut=0;FLK_C.rg=0;}};}
/* ---------- ⑩ 省：成批的樹（一次畫幾十棵）也一棵一棵挑 ----------
   山坡、沿路的樹是 150 m 一組：露出一棵就整組都送。→ 畫主畫面前把看得到的那幾棵排進另一份清單（同樣的順序），畫完馬上換回來；
   多留一圈（半徑＋3 m＋距離的 5%），車子往前時不用每格重排，也不會晚出現。
   遊戲原本整組 110 m 外才換粗一點的樹，近的那一組裡 110 m 外的樹也用細的 → 標準畫質、省得多的時候拆成兩批，遠的用粗的（跟原本遠處的樹一樣）。會投影子的、常常在動的（行人、機車）照原本。 */
const FLK_I={on:true,lod:110,L:[],w:null,nc:-1,act:[],n:0,cut:0,rp:0};
// 自己的東西放這一組（在 scene 底下，不在 world 裡；平常都看不見）
function flkGrp(){let g=FLK_I.grp;if(!g){g=FLK_I.grp=visNoRand(()=>new THREE.Group());g.name='flk';g.userData={g8:true,flk:1};scene.add(g);}return g;}
function flkInReg(){const I=FLK_I;I.w=world;I.nc=world.children.length;const old=new Map(I.L.map(q=>[q.o,q]));I.L=[];world.traverse(o=>{if(!o.isInstancedMesh||o.userData.lbSh||Array.isArray(o.material)||!o.geometry)return;const q=old.get(o);old.delete(o);I.L.push(q||{o,sv:-1,S:null,pk:null,n:0,P:null,k:0,at:0,g:new Map(),A:null,chg:0,seen:0});});for(const q of old.values())flkInFree(q,true);}
// 只放掉自己的：共用的頂點資料先拿掉再釋放
function flkInFree(q,all){for(const G of q.g.values()){G.index=null;G.attributes=Object.assign({},q.A&&q.A.at);G.dispose();}q.g.clear();q.A=null;q.pk=null;if(q.lo&&all){q.lo.parent&&q.lo.parent.remove(q.lo);q.lo.dispose();q.lo=null;}}
function flkInSph(q,o,g){const N=o.instanceMatrix.count,a=o.instanceMatrix.array,vt=g.attributes.vtp&&g.attributes.vtp.itemSize===4&&g.attributes.vtp.isInstancedBufferAttribute?g.attributes.vtp:null;if(!q.S||q.S.length<N*4){q.S=new Float32Array(N*4);q.P=new Uint8Array(N);q.pk=null;}
 let R=q.R;if(!R||q.Rg!==g){const P=g.attributes.position;let r2=0,y1=0;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);r2=Math.max(r2,x*x+y*y+z*z);y1=Math.max(y1,y);}R=q.R=Math.max(q.R||0,Math.sqrt(r2));q.Rg=g;}
 for(let i=0,j=0;i<N;i++,j+=16){const s=Math.sqrt(Math.max(a[j]*a[j]+a[j+1]*a[j+1]+a[j+2]*a[j+2],a[j+4]*a[j+4]+a[j+5]*a[j+5]+a[j+6]*a[j+6],a[j+8]*a[j+8]+a[j+9]*a[j+9]+a[j+10]*a[j+10]));let f=1;if(vt){const z=vt.getZ(i);f=Math.max(1,z<1?1:Math.floor(z)/100,vt.getW(i)||1);}
  q.S[i*4]=a[j+12];q.S[i*4+1]=a[j+13];q.S[i*4+2]=a[j+14];q.S[i*4+3]=s<1e-6?-1:s*f*R*1.12+.6;}
 q.sv=o.instanceMatrix.version;q.pk=null;}
function flkInBegin(cm){const I=FLK_I;if(I.act.length)flkInEnd();if(!I.on||!world)return;if(I.w!==world||I.nc!==world.children.length)flkInReg();I.cut=0;I.rp=0;I.n++;const c=cm.matrixWorld.elements,cx=c[12],cy=c[13],cz=c[14];
 for(const q of I.L){const o=q.o,g=o.geometry;if(!o.visible||o.castShadow||o.count<6||!g||!o.instanceMatrix)continue;const nt=(g.index?g.index.count:g.attributes.position.count)/3;if(nt*o.count<1200)continue;
  q.seen++;if(o.instanceMatrix.version!==q.sv||!q.S){if(q.sv>=0)q.chg++;if(q.chg>20&&q.chg*4>q.seen)continue;flkInSph(q,o,g);}else if(q.Rg!==g)flkInSph(q,o,g);
  const E=FLK_C.fr.setFromProjectionMatrix(FLK_C.pm.multiplyMatrices(FLK_C.pv,o.matrixWorld)).planes,S=q.S,n=Math.min(o.count,o.instanceMatrix.count),P=q.P;let re=!q.pk||q.n!==n||q.cv!==(o.instanceColor?o.instanceColor.version:-1)||I.n-q.at>45,any=0;
  if(!re)for(let i=0,j=0;i<n;i++,j+=4){if(P[i]||S[j+3]<0)continue;let v=true;for(let p=0;p<6;p++){const L=E[p],w=L.normal;if(w.x*S[j]+w.y*S[j+1]+w.z*S[j+2]+L.constant<-S[j+3]){v=false;break;}}if(v){re=true;break;}}
  if(re)flkInPack(q,o,g,n,E,cx,cy,cz);if(q.pk==='all')continue;
  let G=q.g.get(g);if(!G){G=visNoRand(()=>new THREE.BufferGeometry());for(const k in g.attributes)G.attributes[k]=g.attributes[k].isInstancedBufferAttribute?q.A.at[k]||g.attributes[k]:g.attributes[k];Object.assign(G.attributes,{flkM:q.A.at.flkM},q.A.at.flkC?{flkC:q.A.at.flkC}:{});G.userData={flk:1};q.g.set(g,G);}
  G.index=g.index;G.boundingSphere=g.boundingSphere;G.boundingBox=g.boundingBox;G.groups=g.groups;G.drawRange=g.drawRange;
  I.act.push(o,g,o.instanceMatrix,o.instanceColor,o.count);I.cut+=(o.count-q.k-q.k2)*nt;if(q.k2){const l=q.lo;l.geometry=q.lg;l.material=o.material;l.receiveShadow=o.receiveShadow;l.renderOrder=o.renderOrder;l.count=q.k2;l.visible=true;I.cut+=q.k2*(nt-q.ln);I.act.push(l,q.lg,null,null,-3);}o.geometry=G;o.instanceMatrix=q.A.at.flkM;if(o.instanceColor)o.instanceColor=q.A.at.flkC;o.count=q.k;if(!q.k)o.visible=false;}}
function flkInPack(q,o,g,n,E,cx,cy,cz){const S=q.S,P=q.P;let k=0;P.fill(0);for(let i=0,j=0;i<n;i++,j+=4){if(S[j+3]<0)continue;const x=S[j],y=S[j+1],z=S[j+2],r=-(S[j+3]+3+.05*Math.sqrt((x-cx)*(x-cx)+(z-cz)*(z-cz)));let v=true;for(let p=0;p<6;p++){const L=E[p],w=L.normal;if(w.x*x+w.y*y+w.z*z+L.constant<r){v=false;break;}}if(v){P[i]=1;k++;}}
 const vis=k,u=o.userData.f24||o.userData.s2t,lg=u&&hqLevel()<1&&u.hi===g&&u.lo&&u.lo!==g?u.lo:null;q.k2=0;if(lg){let far=0;const D2=FLK_I.lod*FLK_I.lod,F=(i,j)=>(S[j]-cx)*(S[j]-cx)+(S[j+2]-cz)*(S[j+2]-cz)>D2,c=x=>(x.index?x.index.count:x.attributes.position.count)/3;for(let i=0,j=0;i<n;i++,j+=4)if(P[i]&&F(i,j))far++;q.ln=c(lg);if(far*(c(g)-q.ln)>2500){for(let i=0,j=0;i<n;i++,j+=4)if(P[i]&&F(i,j))P[i]=2;q.k2=far;q.lg=lg;k-=far;}}
 q.n=n;q.at=FLK_I.n;q.cv=o.instanceColor?o.instanceColor.version:-1;FLK_I.rp++;if(!q.k2&&vis>n*.92){q.pk='all';q.k=n;return;}q.pk='part';q.k=k;
 let A=q.A;const N=o.instanceMatrix.count;if(A&&(A.N<N||(!!o.instanceColor)!==(!!A.at.flkC))){flkInFree(q);A=null;}
 if(!A){const mk=s=>new THREE.InstancedBufferAttribute(new Float32Array(N*s),s).setUsage(THREE.DynamicDrawUsage),at={flkM:mk(16)};if(o.instanceColor)at.flkC=mk(3);A=q.A={N,at,ex:[]};}
 for(const nm in g.attributes){const s=g.attributes[nm];if(s.isInstancedBufferAttribute&&!A.at[nm])A.at[nm]=new THREE.InstancedBufferAttribute(new s.array.constructor(N*s.itemSize),s.itemSize,s.normalized).setUsage(THREE.DynamicDrawUsage);}
 for(const nm in A.at){const d=A.at[nm],s=nm==='flkM'?o.instanceMatrix:nm==='flkC'?o.instanceColor:g.attributes[nm];if(!s)continue;const z=d.itemSize,a=s.array,b=d.array;let m=0;for(let i=0;i<n;i++)if(P[i]===1){for(let e=0;e<z;e++)b[m+e]=a[i*z+e];m+=z;}d.updateRange.offset=0;d.updateRange.count=Math.max(z,m);d.needsUpdate=true;}
 if(!q.k2)return;let l=q.lo;if(!l||l.instanceMatrix.count<N){if(l){l.parent&&l.parent.remove(l);l.dispose();}l=q.lo=visNoRand(()=>{const l=new THREE.InstancedMesh(lg,o.material,N);if(o.instanceColor)l.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);l.frustumCulled=false;l.visible=false;l.matrixAutoUpdate=false;l.name='flkTreeLo';l.userData={g8:true,lbNo:1,flk:1};return l;});flkGrp().add(l);}
 l.matrix.copy(o.matrixWorld);l.matrixWorld.copy(o.matrixWorld);
 for(const[d,s]of[[l.instanceMatrix,o.instanceMatrix],[l.instanceColor,o.instanceColor]]){if(!d||!s)continue;const z=d.itemSize,a=s.array,b=d.array;let m=0;for(let i=0;i<n;i++)if(P[i]===2){for(let e=0;e<z;e++)b[m+e]=a[i*z+e];m+=z;}d.updateRange.offset=0;d.updateRange.count=Math.max(z,m);d.needsUpdate=true;}}
function flkInEnd(){const A=FLK_I.act;for(let i=0;i<A.length;i+=5){const o=A[i];o.geometry=A[i+1];if(A[i+4]===-2)A[i+1].drawRange.count=A[i+3];if(A[i+4]===-3)o.visible=false;if(A[i+4]<0)continue;o.instanceMatrix=A[i+2];o.instanceColor=A[i+3];o.count=A[i+4];o.visible=true;}A.length=0;}
{const _p=scene.onBeforeRender,_a=scene.onAfterRender;scene.onBeforeRender=function(r,sc,cm){if(_p)_p.apply(this,arguments);if(FLK.on&&cm===camera&&!FLK_I.act.length&&world){try{flkInBegin(cm);}catch(e){flkInEnd();FLK_I.on=false;flkLog(e,'inst');}try{FLK_C.fr.setFromProjectionMatrix(FLK_C.pv);flkLodBegin(cm);}catch(e){flkInEnd();FLK_L.on=false;flkLog(e,'lod');}}};
 scene.onAfterRender=function(r,sc,cm){if(FLK_I.act.length&&cm===camera)flkInEnd();if(_a)_a.apply(this,arguments);};
 const _d=disposeWorld;disposeWorld=function(){try{flkInEnd();for(const q of FLK_I.L)flkInFree(q,true);FLK_I.L=[];FLK_I.w=null;for(const q of FLK_L.L)flkLodFree(q);FLK_L.L=[];FLK_L.w=null;}catch(e){flkLog(e,'inst');}return _d.apply(this,arguments);};}
/* ---------- ⑫ 省：遠處的路面、地形用粗一點的格子，標準畫質遠處街景只畫必要的 ----------
   路面每 1 m 一排、橫的 49 格；170 m 外一格不到一個像素，算了也看不出來。→ 遠的那幾塊換成「縱向 2 排取 1、橫向 3 格取 1」（左右邊線、頭尾那排不動，顏色取平均），
   地形 230 m 外只有縱向 2 排取 1。畫主畫面前換上、畫完換回來；第一次用到才算，顏色改過就重算。 */
const FLK_L={on:true,L:[],w:null,nc:-1,n:0,cut:0,road:170,terr:230,far:180};
function flkLodReg(){const Q=FLK_L;Q.w=world;Q.nc=world.children.length;const old=new Map(Q.L.map(q=>[q.o,q]));Q.L=[];for(const g of world.children){if(!g.isGroup)continue;for(const o of g.children){if(!o.isMesh||o.isInstancedMesh)continue;const m=o.material,k=m===MAT.terrain?2:m===MAT.road||m===MAT.roadGloss||m===MAT.roadWet?1:0;if(!k)continue;if(old.has(o)){Q.L.push(old.get(o));old.delete(o);continue;}
   const g0=o.geometry,I=g0.index;if(!I||!g0.boundingSphere)continue;const a=I.array,c=a[1]-a[0],r=a.length/6/(c-1);if(c<9||a[2]!==a[0]+1||r!==Math.floor(r)||r<12||a[a.length-1]!==a[0]+r*c+c-1)continue;Q.L.push({o,k,g:g0,a0:a[0],c,r:r+1,kc:k===1&&(c-1)%3===0&&c>=25?3:1,G:null,ver:-1,re:0});}}for(const q of old.values())flkLodFree(q);}
function flkLodFree(q){if(q.G){q.G.dispose();FLK_C.m.delete(q.G);q.G=null;}}
function flkLodBuild(q){const g=q.g,A=g.attributes,rs=[],cs=[];for(let r=0;r<q.r-1;r+=2)rs.push(r);rs.push(q.r-1);for(let c=0;c<q.c;c+=q.kc)cs.push(c);const n=rs.length*cs.length,G=q.G||new THREE.BufferGeometry();
 for(const k in A){const s=A[k];if(!s.isBufferAttribute||s.isInstancedBufferAttribute)return false;const z=s.itemSize,a=s.array,d=G.attributes[k]?G.attributes[k].array:new a.constructor(n*z);let j=0;const avg=k==='color';
  for(let ri=0;ri<rs.length;ri++)for(let ci=0;ci<cs.length;ci++,j+=z){const r=rs[ri],c=cs[ci],p=(q.a0+r*q.c+c)*z;if(!avg){for(let e=0;e<z;e++)d[j+e]=a[p+e];continue;}
   const r0=Math.max(0,r-(ri&&ri<rs.length-1?1:0)),r1=Math.min(q.r-1,r+(ri&&ri<rs.length-1?1:0)),h=q.kc>>1,c0=Math.max(0,c-h),c1=Math.min(q.c-1,c+h);let w=0;for(let e=0;e<z;e++)d[j+e]=0;for(let y=r0;y<=r1;y++){const wy=y===r?2:1;for(let x=c0;x<=c1;x++){const t=(q.a0+y*q.c+x)*z;w+=wy;for(let e=0;e<z;e++)d[j+e]+=a[t+e]*wy;}}for(let e=0;e<z;e++)d[j+e]/=w;}
  if(G.attributes[k])G.attributes[k].needsUpdate=true;else G.attributes[k]=new THREE.BufferAttribute(d,z,s.normalized);}
 if(!G.index){const C=cs.length,R=rs.length,ix=new Uint16Array((R-1)*(C-1)*6);let j=0;for(let r=0;r<R-1;r++)for(let c=0;c<C-1;c++){const a=r*C+c;ix[j++]=a;ix[j++]=a+C;ix[j++]=a+1;ix[j++]=a+1;ix[j++]=a+C;ix[j++]=a+C+1;}G.index=new THREE.BufferAttribute(ix,1);}
 G.boundingSphere=g.boundingSphere;G.boundingBox=g.boundingBox;G.userData={flk:1};q.G=G;q.ver=flkLodVer(g);const cl=flkClBuild(G,.8);if(cl)FLK_C.m.set(G,cl);return true;}
function flkLodVer(g){let v=0;for(const k in g.attributes)v+=g.attributes[k].version;return v;}
function flkLodBegin(cm){const Q=FLK_L;Q.cut=0;if(!Q.on)return;if(Q.w!==world||Q.nc!==world.children.length)flkLodReg();const e=cm.matrixWorld.elements,k=Math.max(.7,renderer.getPixelRatio()/1.5)*(cm.zoom||1);
 for(const q of Q.L){const o=q.o,bs=q.g.boundingSphere,c=bs.center;if(o.geometry!==q.g||!o.visible||q.re>6)continue;const m=o.matrixWorld.elements,d=Math.hypot(c.x+m[12]-e[12],c.y+m[13]-e[13],c.z+m[14]-e[14])-bs.radius;if(d<(q.k===1?Q.road:Q.terr)*k)continue;
  if(!FLK_C.fr.intersectsSphere(flkSph.copy(bs).applyMatrix4(o.matrixWorld)))continue;if(!q.G||q.ver!==flkLodVer(q.g)){if(q.G)q.re++;if(!visNoRand(()=>flkLodBuild(q))){q.re=99;continue;}}
  FLK_I.act.push(o,q.g,null,null,-1);Q.cut+=(q.g.index.count-q.G.index.count)/3;o.geometry=q.G;}
 // 標準畫質：180 m 外的街景只畫必要的（房子、樹、牆；草叢、花、小配件那時候不到兩個像素）。街景每 200 m 一塊，本來就分三級，只換要畫幾個
 if(hqLevel()<1)for(const o of V21S.chunks){const u=o.userData,g=o.geometry,t=u.v21s&&u.v21s.cut,bs=g.boundingSphere;if(!t||u.r2||!bs||!o.visible||g.drawRange.start||!(g.drawRange.count>t[0])||t[0]<30)continue;const m=o.matrixWorld.elements,c=bs.center,d=Math.hypot(c.x+m[12]-e[12],c.y+m[13]-e[13],c.z+m[14]-e[14])-bs.radius;if(d<Q.far*k)continue;FLK_I.act.push(o,g,null,g.drawRange.count,-2);Q.cut+=(Math.min(g.drawRange.count,t[2])-t[0])/3;g.drawRange.count=t[0];}}
const flkSph=new THREE.Sphere();
/* ---------- ⑬ 省：影子用簡化的車身 ----------
   陰影圖一格 4.7 公分，車身 8～9 千個三角形、輪子每顆 1 千多個，畫成影子分不出來 → 影子那一趟改用 [1.6.1-CAR] 的簡化（二次誤差，留外形），約五分之一。
   不收影子的東西才換（自己不會照到自己）。簡化要幾十毫秒：不在開車的時候才做（首頁、出發前的說明畫面），做好了才換上。 */
const FLK_S={on:true,m:new WeakMap(),q:[],t:0,n:0,ms:0,cut:0,mat:null,nw:0};
function flkShTri(g){return(g.index?g.index.count:g.attributes.position?g.attributes.position.count:0)/3;}
function flkShAsk(g){if(FLK_S.m.has(g))return;const P=g.attributes.position;FLK_S.m.set(g,null);if(flkShTri(g)<1000||!P||P.itemSize!==3||!P.isBufferAttribute||g.isInstancedBufferGeometry||Object.keys(g.morphAttributes||{}).length)return;FLK_S.q.push(g);if(!FLK_S.t)FLK_S.t=setTimeout(flkShWork,200);}
function flkShWork(all){FLK_S.t=0;while(FLK_S.q.length&&FLK_S.on){if(all!==true&&state==='run'){FLK_S.t=setTimeout(flkShWork,1500);return;}const g=FLK_S.q.shift(),t=performance.now();try{visNoRand(()=>flkShMake(g));}catch(e){flkLog(e,'shlod');}FLK_S.ms+=performance.now()-t;if(all!==true&&FLK_S.q.length){FLK_S.t=setTimeout(flkShWork,60);return;}}}
function flkShMake(g){const P=g.attributes.position.array,I=g.index&&g.index.array,n=flkShTri(g)*3,A=new Float32Array(n*3);for(let i=0;i<n;i++){const j=(I?I[i]:i)*3;A[i*3]=P[j];A[i*3+1]=P[j+1];A[i*3+2]=P[j+2];}const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.BufferAttribute(A,3));
 const G=c161Qem(t,Math.max(450,Math.min(1800,Math.round(n/3*.2))),false);G.userData={shared:true,flk:1};if(!FLK_S.mat){FLK_S.mat=new THREE.MeshBasicMaterial();FLK_S.mat.visible=false;FLK_S.mat.userData.shared=true;}
 const m=new THREE.Mesh(G,FLK_S.mat);m.frustumCulled=false;m.matrixAutoUpdate=false;m.name='flkShadowLod';m.userData={g8:true,lbNo:1,flk:1};flkGrp().add(m);FLK_S.m.set(g,G);FLK_S.n++;FLK_S.nw=1;}   // 材質不畫；掛在場景裡 three 才會把頂點傳上去（context 掉了回來也會重傳）
{const R=renderer,_b=R.renderBufferDirect;R.renderBufferDirect=function(cm,sc,g,m,o,grp){if(cm===camera||!FLK.on||!FLK_S.on||grp||!m||!m.isMeshDepthMaterial||cm!==sun.shadow.camera||o.isInstancedMesh||o.isSkinnedMesh||o.receiveShadow||o.customDepthMaterial||g.drawRange.count!==Infinity)return _b.apply(this,arguments);
  const G=FLK_S.m.get(g);if(G===undefined)flkShAsk(g);if(!G||!G.userData.ok)return _b.apply(this,arguments);FLK_S.cut+=flkShTri(g)-flkShTri(G);return _b.call(this,cm,sc,G,m,o,grp);};
 const _p=scene.onBeforeRender;scene.onBeforeRender=function(r,sc,cm){if(_p)_p.apply(this,arguments);if(cm===camera){FLK_S.cut=0;if(FLK_S.nw&&FLK_I.grp){FLK_S.nw=0;for(const c of FLK_I.grp.children)if(c.material===FLK_S.mat)c.geometry.userData.ok=1;}}};}
/* ---------- ② 一個調節器（自動、手動選畫質都用同一個；省電模式照舊） ----------
   開車中：只降不升，一次約 8% 解析度 → 還不夠才鎖 30 fps（一趟只鎖一次，不會 60／30 來回）→ 很舊的手機最後才動霧、樹、陰影。
   下一趟開始時（同一次開 App 之內）：這一趟降過就從降完的地方開始；沒有掉格（趕得上目標張數）就往上一格，鎖過 30 fps 的先解開。升上去又掉下來，之後每次多等一趟再試（最多等 5 趟）。
   關掉 App 重開：一律從預設開始（標準、高畫質 1.5 倍、極高 2 倍、不鎖 30）；只記高畫質「證明有餘裕」（量到的每格時間 95% 在預算的 65% 以內）升上去的 1.75、2.0。手機熱過一次不會從此變糊。 */
const FLK_K={hi:[1.3334,1.1667,1,.92,.84,.75,.6667],k:[1,.92,.84,.75,.6667],ul:[1,.92,.84,.77,.7,.63]};   // 標準、高畫質最低剛好 1.0 倍（再低會被擋在 1.0，回升時白走好幾趟）；極高從 2 倍算，最低 1.26
const FLK_G={K:FLK_K.k,i:0,i0:0,t:0,n:0,buf:new Float32Array(240),slow:0,cool:0,lock:false,run:0,good:0,bad:0,ev:[],key:'snowdojo.flk2',mem:null,fs:new Float32Array(400),fn:0,fk:0,ft:0,fbusy:false};
function flkGovOn(){return FLK.on&&FLK.gov&&settings.lowpower!=='on'&&!(G23P.on&&G23P.reason==='battery')&&!(window.__dojo&&window.__dojo.manual&&!FLK_G.sim);}
const flkMan=()=>GQ_TIER[settings.quality]!=null;   // 流暢度手動選了高／中／低：等級固定，只有解析度和 30 fps 鎖定照這裡
function flkMem(){if(!FLK_G.mem){try{FLK_G.mem=JSON.parse(localStorage.getItem(FLK_G.key)||'null');}catch(e){}if(!FLK_G.mem||typeof FLK_G.mem!=='object'||Array.isArray(FLK_G.mem))FLK_G.mem={};}return FLK_G.mem;}
// 記在手機裡的只有「高畫質可以升到哪一格」u 和「升失敗後先別試」no；舊版存的 i、l（降到哪、鎖 30）不採用，壞掉的資料當沒有
function flkPer(M,k,base){const q=M[k],n=(v,lo,hi,d)=>typeof v==='number'&&isFinite(v)?Math.max(lo,Math.min(hi,Math.floor(v))):d,o=q&&typeof q==='object'?q:{};return M[k]={u:n(o.u!==undefined?o.u:o.i,0,base,base),no:n(o.no,0,6,0)};}
// 解析度最低到第幾格還有用：實際倍率碰到 1.0 就到底（流暢度手動選低、QL 降級時，後面幾格都是 1.0）
function flkTop(){const K=FLK_G.K;let i=0;while(i<K.length-1&&QL.pr*K[i]>1.01)i++;return i;}
function flkSave(){try{localStorage.setItem(FLK_G.key,JSON.stringify(FLK_G.mem));}catch(e){}}
function flkEv(k,v,why){const E=FLK_G.ev;E.push([Math.round(FLK_G.t*10)/10,k,v,why]);if(E.length>20)E.shift();}
function flkStep(i,why){const G=FLK_G;i=Math.max(0,Math.min(G.K.length-1,i));if(i===G.i)return false;G.i=i;FLK.scale=G.K[i];flkEv('pr',i,why);renderer.setPixelRatio(QL.pr);return true;}
function flkMed(a,n,q){const S=FLK_G.S||(FLK_G.S=new Float32Array(400));for(let i=0;i<n;i++)S[i]=a[i];for(let i=n;i<400;i++)S[i]=1e9;S.sort();return S[Math.min(n-1,Math.floor(q*n))];}
/* 每 1.5 秒看一次：去掉最慢的 10%（載入、GC 那種偶爾一下不算），平均還是比目標慢 18% 以上，連續兩次才動作 */
function flkGov(raw){const G=FLK_G;if(raw>.25||!(raw>0))return;G.t+=raw;G.run+=raw;G.buf[G.n%240]=raw;G.n++;G.acc=(G.acc||0)+raw;if(G.acc<1.5)return;const n=Math.min(G.n,240);G.acc=0;G.n=0;if(G.cool>0){G.cool-=1.5;return;}if(n<8)return;
 let s=0,k=0;const lim=flkMed(G.buf,n,.9);for(let i=0;i<n;i++)if(G.buf[i]<=lim){s+=G.buf[i];k++;}const avg=s/k,tg=perfCapWanted()||PERF2.saver?1/30:QL.target;G.avg=avg;
 if(avg<=tg*1.18){G.slow=0;G.good++;return;}G.bad++;if(++G.slow<2)return;G.slow=0;G.cool=3;
 if(G.i<flkTop()){flkStep(Math.min(flkTop(),avg>tg*1.7?G.i+2:G.i+1),Math.round(avg*1000));return;}
 if(!G.lock&&settings.fpsCap==='auto'&&!perfCapWanted()){if(avg<=tg*1.32)return;   // 只差一點（45 fps 以上）：不鎖，鎖了反而每秒少 15 格
  G.lock=true;PERF.cap=true;flkEv('30fps',G.i,Math.round(avg*1000));return;}
 if(avg>tg*1.35&&QL.lvl<2&&!flkMan()){QL.apply(2);flkEv('ql',2,Math.round(avg*1000));}}   // 鎖 30 還跟不上（很舊的手機）：最後才動霧、樹、陰影，一趟一次
{const _s=QL.sample;QL.sample=function(raw){if(!flkGovOn())return _s.apply(this,arguments);if(flkMan())gameQualityApply();else if(this.warm.length<90)return _s.apply(this,arguments);return flkGov(raw);};}
{const _v=v22Gov;v22Gov=function(now){if(flkGovOn()){V22G.last=now;V22G.hiT=V22G.loT=0;return;}return _v.apply(this,arguments);};}
{const _p=g23PowerFrame;g23PowerFrame=function(){if(flkGovOn())return;return _p.apply(this,arguments);};}
{const _r=g24PerfRelease;g24PerfRelease=function(){if(flkGovOn())return;return _r.apply(this,arguments);};}   // 鎖了 30 fps 就到這一趟結束
// iPhone 低耗電模式／過熱時系統鎖 30 Hz：原本馬上跳到 QL 1（解析度、陰影、樹一起變）→ 改成目標 30 fps、解析度慢慢降兩格
{const _p=perf2Saver;perf2Saver=function(){if(!flkGovOn()||state!=='run')return _p.apply(this,arguments);const hot=G24P.vsOK&&G24P.vs>25;if(hot&&!PERF2.saver){PERF2.saver=true;PERF2.saverN++;}else if(!hot&&PERF2.saver)PERF2.saver=false;
  if(hot&&FLK_G.i<Math.min(flkTop(),FLK_G.K===FLK_K.hi?4:2)&&FLK_G.t-FLK_G.hotT>4){FLK_G.hotT=FLK_G.t;flkStep(FLK_G.i+1,'hot');}};}
// 畫質自動降一級（極高→高畫質）：開車中不換，等暫停、回選單、下一關
{const _h=hqRefresh;hqRefresh=function(defer){if(defer&&FLK.on&&FLK.gov&&state==='run'){const n=Math.max(0,hqBase()-(settings.hq==='auto'?HQL.drop:0));if(n<HQL.eff){HQL.pend=true;try{hqUiSync();}catch(e){}return;}}return _h.apply(this,arguments);};}
/* 每格真正花多久：畫面更新是一格一格的（16.7 ms 的倍數），看不出還剩多少餘裕 → 每 15 格一次，在這一格最後放一個 fence，GPU 做完的時間減掉這一格開始的時間（CPU＋GPU）。
   輪詢用 setTimeout，會多算 0～4 ms（偏保守）；沒有 WebGL2 或拿不到就不升解析度 */
function flkFence(){const G=FLK_G;if(!FLK_GL2||G.fbusy||state!=='run'||!flkGovOn()||++G.fk%15)return;const gl=renderer.getContext();let sy=null;try{sy=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();}catch(e){return;}if(!sy)return;G.fbusy=true;const t0=G.ft,ge=G.gen;let n=0;
 const poll=()=>{if(G.gen!==ge)return;let d=true;try{d=gl.isContextLost()||gl.getSyncParameter(sy,gl.SYNC_STATUS)===gl.SIGNALED;}catch(e){}const ms=performance.now()-t0;if(!d&&ms<60&&++n<60){setTimeout(poll,0);return;}G.fbusy=false;try{gl.deleteSync(sy);}catch(e){}if(state==='run'&&ms>0){G.fs[G.fn%400]=Math.min(ms,60);G.fn++;}};setTimeout(poll,0);}
{const _f=frame;frame=function(now){FLK_G.ft=performance.now();return _f.apply(this,arguments);};}
function flkP(q){const G=FLK_G,n=Math.min(G.fn,400);return n<20?-1:flkMed(G.fs,n,q);}
// 每一趟開始：看上一趟（開超過 30 秒才算；掉過的 10 秒就算）決定這一趟從哪一格開始。ses＝這次開 App 的狀態：i 哪一格、l 鎖 30、w 還要等幾趟才再試、n 試失敗幾次
{const _s=startRun;startRun=function(){const G=FLK_G,M=flkMem(),k='q'+HQL.eff;let l30=false;try{if(FLK.on&&FLK.gov){G.K=HQL.eff===1?FLK_K.hi:HQL.eff>=2?FLK_K.ul:FLK_K.k;const base=HQL.eff===1?2:0,S=G.ses||(G.ses={}),q=flkPer(M,k,base),o=S[k]||(S[k]={i:q.u,l:0,w:0,n:0});let up=0;
   if(G.hk===k){const drop=G.i>G.i0||(G.lock&&!G.l0),bad=G.bad/Math.max(1,G.bad+G.good),hot=G24P.vsOK&&G24P.vs>25;up=G.tried;
    if(drop&&G.run>10){up=0;o.i=G.i;o.l=G.lock?1:0;if(G.tried===1){o.n=Math.min(5,o.n+1);o.w=o.n;}else if(G.tried===2)q.no=6;q.u=Math.min(base,Math.max(q.u,G.i));}
    else if(!drop&&G.run>30&&bad<=.1){up=0;if(G.tried)o.n=0;q.u=Math.min(q.u,G.i,base);
     if(hot){}else if(o.l||G.i>base){if(o.w>0)o.w--;else{if(o.l)o.l=0;else o.i=G.i-1;up=1;}}   // 比預設低、鎖 30：沒掉格就往回升一格
     else if(q.no>0)q.no--;else{const p=flkP(.95);if(G.run>60&&bad<=.02&&p>0&&p<=1000/60*.65&&!G.lock&&G.i>0){o.i=G.i-1;up=2;}}}
    else if(!drop&&G.run>30)up=0;
    flkSave();}
   o.i=Math.max(0,Math.min(flkTop(),o.i));G.tried=up;G.hk=k;G.n=G.acc=G.slow=G.good=G.bad=G.run=G.t=G.fn=G.fk=0;G.cool=2;G.hotT=-9;G.ev=[];l30=!!o.l&&settings.fpsCap==='auto';G.lock=G.l0=l30;
   if(QL.lvl>0&&!flkMan()&&settings.lowpower!=='on'&&QL.floor===0)QL.apply(0);G.i=G.i0=o.i;FLK.scale=G.K[o.i];renderer.setPixelRatio(QL.pr);}}catch(e){flkLog(e,'start');}
  const r=_s.apply(this,arguments);if(l30)PERF.cap=true;return r;};}
{const _a=hqApplyAll;hqApplyAll=function(o,n){const r=_a.apply(this,arguments);try{flkMats();}catch(e){flkLog(e,'mats2');}return r;};}
/* ---------- 效能紀錄多記幾個欄位、測試掛勾 ---------- */
function flkStat(){return{aa:flkAA()?FLK.ms||4:HQP.on?HQP.ms:FLK_CAA?4:0,dead:FLK.dead,w:FLK.w,h:FLK.h,mb:FLK.mb,scale:FLK.scale,step:FLK_G.i,lock:FLK_G.lock,ev:FLK_G.ev.slice(-8),cost:[Math.min(FLK_G.fn,400),+flkP(.5).toFixed(1),+flkP(.95).toFixed(1)],miss:FLK.miss||0,cl:[FLK_C.n,FLK_C.md?1:0,Math.round(FLK_C.cut),FLK_C.ms,FLK_C.rg],inst:[FLK_I.L.length,Math.round(FLK_I.cut),FLK_I.rp],lod:[FLK_L.L.length,Math.round(FLK_L.cut)],sh:[FLK_S.n,Math.round(FLK_S.cut),Math.round(FLK_S.ms),FLK_S.q.length]};}
{const _p=plogRec;plogRec=function(){const r=_p.apply(this,arguments);try{if(r&&r.q){const H=PLOG.hist,b=[0,0,0,0,0,0],E=[14,18,26,35,52];for(let i=0;i<PLOG_HB;i++){let k=0;while(k<5&&i>=E[k])k++;b[k]+=H[i];}const S=flkStat();r.q.aa=S.aa;r.q.aaErr=S.dead;r.q.rt=[S.w,S.h,S.mb];r.q.scale=S.scale;r.q.drops=FLK_G.ev.length;r.q.dropEv=S.ev;r.q.cost=S.cost;r.q.ms=b;}}catch(e){}return r;};}   // ms＝每格時間分布：<14、14–18、18–26、26–35、35–52、>52 毫秒各幾格
window.__flick={FLK,G:FLK_G,stat:flkStat,gov:flkGov,mats:flkMats};if(window.__dojo)window.__dojo.flick=window.__flick;
try{if(world)flkMats();}catch(e){flkLog(e,'init');}
/* ===== [1.8.1-FLICK] end ===== */
