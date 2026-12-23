// [1.8-CI] 雲端長測的設定：留在本機的、已知不穩定的、要拆開跑的。項目清單本身在 tools/long.sh 的 ALL（那邊加一項，雲端就自動多一項）。
module.exports={
 // 同時跑幾台（免費帳號上限 20：留 2 台給上架打包等其他工作）
 shards:18,
 // 留在本機跑：跟這台機器的速度有關，換機器數字就不同，標準不放寬
 local:{},
 // 已知偶爾失敗的檢查：第一次「只」有這些沒過才自動重跑一次，表上標「重跑才過」。其他檢查沒過一律算失敗，不重跑。
 flaky:{t31:['B6-tex'],t36:['spec-phoneBand'],tiap:['purchase'],t37:['v23pre-built'],tdmg:['recycle-restore']},
 // 單項太久的拆成幾段（各段合起來＝原本那一項）
 split:{
  'tregion17':['tregion17+PART=zh,date','tregion17+PART=en,win','tregion17+PART=base,ask,pack,ui,set'],
  'trentfit+HQS=on+CARS=kei,aqua,fit,yaris,prius,forester,freed,sienta':['trentfit+HQS=on+CARS=kei,aqua,fit,yaris','trentfit+HQS=on+CARS=prius,forester,freed,sienta'],
  'trentfit+HQS=on+CARS=noah,serena,alphard,hiace,ryusei,hokushin,ev15':['trentfit+HQS=on+CARS=noah,serena,alphard,hiace','trentfit+HQS=on+CARS=ryusei,hokushin,ev15'],
  'trentfit+HQS=on+CARS=rs15,camper,sed16,suv16,cpe16,keiht,keitr':['trentfit+HQS=on+CARS=rs15,camper,sed16,suv16','trentfit+HQS=on+CARS=cpe16,keiht,keitr'],
  'trentfit+HQS=off+CARS=kei,aqua,fit,yaris,prius,forester,freed,sienta,noah,serena,alphard':['trentfit+HQS=off+CARS=kei,aqua,fit,yaris,prius,forester','trentfit+HQS=off+CARS=freed,sienta,noah,serena,alphard'],
  'trentfit+HQS=off+CARS=hiace,ryusei,hokushin,ev15,rs15,camper,sed16,suv16,cpe16,keiht,keitr':['trentfit+HQS=off+CARS=hiace,ryusei,hokushin,ev15,rs15,camper','trentfit+HQS=off+CARS=sed16,suv16,cpe16,keiht,keitr'],
 },
};
