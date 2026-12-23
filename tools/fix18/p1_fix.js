/* ===== [1.8-FIX] 1.7 就有的兩個小問題（使用者 2026-12-24 同意修） =====
   1 高畫質／極高：遠處車子的輪子會繞著車身轉。
     車流的輪子是四個合成一個網格，shader 靠每個頂點的 wz（這個輪子中心在車身前後的位置）讓各輪原地轉（hq2SpinMat）；
     [1.6.1-CAR] 的遠景輪子（c161WheelSet，約 20 公尺外換上）沒有帶 wz，GPU 當成 0 → 輪子繞著車子中心轉。補上 wz，形狀、面數、材質都不變。
   2 講評出現「違規：違規：…」「直接看失誤重播：違規・違規：…」。
     事件文字本身帶「違規：」（重播時間軸要用），結果頁、重點卡、小地圖、重播列又各自在前面加一次種類。
     這四個地方的文字都從 ui23Mistakes() 來 → 在那裡拿掉跟種類重複的字，其他（撞擊、煞車…）不變。
   包一層，不改原函式。測試 tools/suites/tfix18.js；原始檔 tools/fix18/。 */
{const _ws=c161WheelSet;c161WheelSet=function(g){const mg=_ws.apply(this,arguments);try{if(mg&&!mg.attributes.wz){const W=g.userData.wheels,p=mg.attributes.position,a=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){let bd=1e9;for(const w of W){const d=Math.hypot(p.getX(i)-w.position.x,p.getZ(i)-w.position.z);if(d<bd){bd=d;a[i]=w.position.z;}}}mg.setAttribute('wz',new THREE.BufferAttribute(a,1));}}catch(e){__elog(e,'fix18 wheel');}return mg;};}
// 英文：拿掉「違規：」以後要翻得出來；只登記過整句的，就翻整句再拿掉 Violation:
function fix18Txt(t){const s=String(t||''),x=s.replace(/^(?:違規|Violations?)[：:]\s*/,'');if(x===s||!I18N.on)return x;const han=/[\u3400-\u9fff]/;if(!han.test(i18nT(x)))return x;const w=i18nT('違規：'+x).replace(/^Violations?:\s*/,'');return han.test(w)?x:w;}
{const _mi=ui23Mistakes;ui23Mistakes=function(){const M=_mi.apply(this,arguments);try{for(const m of M)if(m.kind==='rule'&&m.txt)m.txt=fix18Txt(m.txt);}catch(e){__elog(e,'fix18 txt');}return M;};}
/* ===== [1.8-FIX] end ===== */
