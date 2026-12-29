// 閃爍計的場景：lv＝關卡 key、s＝里程、kmh、snow＝雪季、tod、wx、ck＝車內
const SC={
 city:{lv:'city',s:120,kmh:35,tod:'day'},
 hwy:{lv:'hwy',s:900,kmh:80,tod:'day'},
 karu:{lv:'karuizawa',s:2600,kmh:45,snow:1,tod:'day'},
 niseko:{lv:'niseko',s:2200,kmh:45,snow:1,tod:'day'},
 hakkoda:{lv:'hakkoda',s:2000,kmh:35,snow:1,tod:'day'},
 hakone:{lv:'hakone',s:1500,kmh:35,tod:'dawn'},
 fuji:{lv:'fuji',s:2600,kmh:45,tod:'day'},
 right:{lv:'right18',s:420,kmh:30,tod:'day'},
 snownight:{lv:'citysnow',s:300,kmh:30,snow:1,tod:'night'},
 aso:{lv:'aso',s:2215,kmh:38,tod:'day'},      // [1.9-ASO] 稜線草原（圍籬、鐵線、牛、遠景）
 asoup:{lv:'aso',s:1000,kmh:32,tod:'day'},   // [1.9-ASO] 上坡彎道（杉林）
};
for(const k of Object.keys(SC))SC[k+'_in']=Object.assign({},SC[k],{ck:1});
const NR="try{G19.rain.m.material.visible=false;}catch(e){}try{V19_RAIN.material.visible=false;}catch(e){}";   // 雨絲每次拍的位置不同，會被當成閃 → 藏起來只量路面和車
if(process.env.REF19)Object.assign(SC,{rain:{lv:'rain',s:640,kmh:40,tod:'night',mid:NR},wet70:{lv:'endless',s:2541,kmh:30,tod:'night',pre:'endlessSeedNext=70',mid:NR}});   // [1.9-REF] 雨夜（平常不列，編號不變）
module.exports={SC};
