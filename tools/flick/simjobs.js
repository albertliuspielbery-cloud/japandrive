// [1.8.1-FLICK] 模擬器要做的事（照重要程度排，時間不夠就從後面少做）
const A=['city','hwy','karu','niseko','hakkoda','hakone','fuji','right','snownight','city_in','hakkoda_in','snownight_in'],B=['city','hwy','hakkoda','snownight','hakkoda_in'];
module.exports=[
 {t:'fixed',q:'hi',sc:A},{t:'drive',q:'hi',sc:['city','hakkoda','snownight'],rec:1,sec:6.5},{t:'fixed',q:'hi',ref:1,sc:A},
 {t:'fixed',q:'std',sc:B},{t:'fixed',q:'ultra',sc:B},{t:'drive',q:'std',sc:['city','hakkoda'],sec:6},{t:'drive',q:'ultra',sc:['city','hakkoda'],sec:6},
 {t:'fixed',q:'std',ref:1,sc:B},{t:'fixed',q:'ultra',ref:1,sc:B}];
