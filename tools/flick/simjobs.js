// [1.8.1-FLICK] 模擬器要做的事（照重要程度排，時間不夠就從後面少做）。一張截圖約 2 秒，16 分鐘大概 350 張
//   參考圖（ref）只在新版拍：舊版、新版都跟它比（同一個亂數、同一格，世界一樣）
const A=['city','hwy','karu','hakkoda','hakone','fuji','right','snownight','city_in'],B=['city','hakkoda'];
module.exports=v=>[{t:'fixed',q:'hi',n:8,sc:A},{t:'cost',q:'hi',sc:['city','karu','hakone','snownight']},{t:'drive',q:'hi',sc:['city','hakkoda'],rec:1,sec:6.5},...(v==='new'?[{t:'fixed',q:'hi',ref:1,n:8,sc:A}]:[]),
 {t:'fixed',q:'ultra',n:8,sc:B},{t:'fixed',q:'std',n:8,sc:B},{t:'drive',q:'ultra',sc:['city'],sec:6},...(v==='new'?[{t:'fixed',q:'ultra',ref:1,n:8,sc:B},{t:'fixed',q:'std',ref:1,n:8,sc:B}]:[])];
