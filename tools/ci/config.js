// [1.8-CI] 雲端長測的設定：留在本機的、已知不穩定的、要拆開跑的。項目清單本身在 tools/long.sh 的 ALL（那邊加一項，雲端就自動多一項）。
module.exports={
 // 同時跑幾台（免費帳號上限 20：留 2 台給上架打包等其他工作）
 shards:18,
 // 留在本機跑（拆段以後的名稱）：直接量「幾毫秒」的檢查。雲端機器快約 2 倍、每次分到的機器也不同，本機會抓到的變慢在雲端可能抓不到；標準不放寬，所以不放雲端。
 //   本機一次跑完：bash tools/long.sh $(LOCAL=1 node tools/ci/plan.js)
 local:{'thitch13+PART=eq,snd,crash,en':'撞擊那一幀的毫秒數','thitch13+PART=tun':'出隧道每一幀的毫秒數','tcrash161+PART=perf':'撞擊前後每一幀的毫秒數'},
 // 已知偶爾失敗的檢查：第一次「只」有這些沒過才自動重跑一次，表上標「重跑才過」。其他檢查沒過一律算失敗，不重跑。
 //   t37 shadow-same-karuizawa：本機舊紀錄 13 次有 5 次沒過（差的畫素一樣是 1 萬 2 千多點、每點 ≤12），見 1a1724e「1.4.1 版也時好時壞」
 flaky:{t31:['B6-tex'],t36:['spec-phoneBand'],tiap:['purchase'],t37:['v23pre-built','shadow-same-karuizawa'],tdmg:['recycle-restore']},
 // 單項太久的拆成幾段（各段合起來＝原本那一項）
 split:{
  'trest16':['trest16+ONLY=summer,route','trest16+ONLY=rest,perf'],
  'tcrash161':['tcrash161+PART=mat,dmg,same,drive,review,rv17,steps,state,en','tcrash161+PART=perf'],
  'tregion17':['tregion17+PART=zh,date','tregion17+PART=en,win','tregion17+PART=base,ask,pack,ui,set'],
  'trentfit+HQS=on+CARS=kei,aqua,fit,yaris,prius,forester,freed,sienta':['trentfit+HQS=on+CARS=kei,aqua,fit,yaris','trentfit+HQS=on+CARS=prius,forester,freed,sienta'],
  'trentfit+HQS=on+CARS=noah,serena,alphard,hiace,ryusei,hokushin,ev15':['trentfit+HQS=on+CARS=noah,serena,alphard,hiace','trentfit+HQS=on+CARS=ryusei,hokushin,ev15'],
  'trentfit+HQS=on+CARS=rs15,camper,sed16,suv16,cpe16,keiht,keitr':['trentfit+HQS=on+CARS=rs15,camper,sed16,suv16','trentfit+HQS=on+CARS=cpe16,keiht,keitr'],
  'trentfit+HQS=off+CARS=kei,aqua,fit,yaris,prius,forester,freed,sienta,noah,serena,alphard':['trentfit+HQS=off+CARS=kei,aqua,fit,yaris,prius,forester','trentfit+HQS=off+CARS=freed,sienta,noah,serena,alphard'],
  'trentfit+HQS=off+CARS=hiace,ryusei,hokushin,ev15,rs15,camper,sed16,suv16,cpe16,keiht,keitr':['trentfit+HQS=off+CARS=hiace,ryusei,hokushin,ev15,rs15,camper','trentfit+HQS=off+CARS=sed16,suv16,cpe16,keiht,keitr'],
 },
};
