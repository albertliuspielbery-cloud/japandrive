#!/bin/bash
# 合併後的長套（可中斷續跑）：每一項單獨拿瀏覽器鎖（其他代理能穿插），跑完一項就在結果檔記一行；
#   重開後再下同一個指令，就從這版（index.html 的 md5）還沒有結果的項目接著跑。
# 用法：nohup setsid bash tools/long.sh [項目…] >/dev/null 2>&1 &      不給項目＝LIST 全部
#   LIST=1 只列出這版還沒跑的；RETRY=1 連有 FAIL 的也重跑；SAME=<舊 md5 前 8 碼,…> 把那幾版的結果也算數（小修後只補相關項目時用）
#   RES=結果資料夾（預設 /home/claude/wk/res161；summary.txt＝總表，<項目>.txt＝完整輸出）
#   雲端用（tools/ci/）：LISTALL=1 只印出全部項目；NOBUILD=1 開始時不重新打包（已經先打包好）；LOCK=鎖檔、CHROMIUM=瀏覽器、MAX=單項秒數上限
# 項目：套件名｜套件名@en（英文頁）｜套件名+VAR=值（帶環境變數，例 ts19+KEYS=school17）｜h:<harness/p25a 的檔名>:<zh|en>｜tl10n_full｜selftest
#   ｜perf:<hkv|ppl>:<before|after>:<off|on>:<第幾次>（要先有 $RES/www_before、www_after 兩份打包）
# 沒有測試檔的項目記「略過」；逾時、被中斷（exit 124/137/143）不算跑過。
set -u
R=$(cd "$(dirname "$0")/.."&&pwd);T=$R/tools;cd "$R"||exit 1
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
L=${LOCK:-/home/claude/wk/chromium.lock};O=${RES:-/home/claude/wk/res161};S=$O/summary.txt;mkdir -p "$O" "$T/work/hkv" "$T/work/ppl161";touch "$S"
ALL="tghost selftest tbld19 tref19 tsurf19 tdemo19 tflick+ONLY=sh,tint,cull,lod tflick+ONLY=aa,order,ctx,mem,gov tflick+ONLY=tri,flick tmerge17+ONLY=keys,reset,first,ferryask,next,desk,group,menu,hit,brief,refs,notes,nextk tmerge17+ONLY=rescue tmerge17+ONLY=replay,leave tmerge17+ONLY=rent,exlim tmerge17+ONLY=leave,replay+HQ=on tmerge17+ONLY=rent+HQ=on+CARS=yaris,sienta t31 t36 tcrash161 tschool17 tkyt17 tkyt17+ONLY=all,q,res+VP=844x390 tsch17m+ONLY=cull,mirror2,pause,kytmir,kytland tsch17m+ONLY=mem,pose trent17 trentfit+HQS=on+CARS=kei,aqua,fit,yaris,prius,forester,freed,sienta trentfit+HQS=on+CARS=noah,serena,alphard,hiace,ryusei,hokushin,ev15 trentfit+HQS=on+CARS=rs15,camper,sed16,suv16,cpe16,keiht,keitr trentfit+HQS=off+CARS=kei,aqua,fit,yaris,prius,forester,freed,sienta,noah,serena,alphard trentfit+HQS=off+CARS=hiace,ryusei,hokushin,ev15,rs15,camper,sed16,suv16,cpe16,keiht,keitr tfork17 texit17 tnav17 tferry17 tferry17+HQS=on+ONLY=flow,leave tregion17 ttail18 tmerge18+ONLY=files,en,nums,next tmerge18+ONLY=season,flow tmerge18+ONLY=save tmerge18+ONLY=tail,rep,demo tmerge18+ONLY=swap+HQS=off tmerge18+ONLY=swap+HQS=on tmerge18+ONLY=mem tmerge18+ONLY=amb,coach tmerge18+ONLY=touch,tire,narrow tmerge18+ONLY=wall+HQS=off tmerge18+ONLY=wall+HQS=on tmerge18+ONLY=place+HQS=off+PL=0of2 tmerge18+ONLY=place+HQS=off+PL=1of2 tmerge18+ONLY=place+HQS=on+PL=0of2 tmerge18+ONLY=place+HQS=on+PL=1of2 tmerge18+ONLY=climb t181+ONLY=sky+HQ=on t181+ONLY=sky+HQ=off t181+ONLY=shadow,sub t181+ONLY=flick+HQ=on+PART=0of3 t181+ONLY=flick+HQ=on+PART=1of3 t181+ONLY=flick+HQ=on+PART=2of3 t181+ONLY=flick+HQ=ultra+PART=0of3 t181+ONLY=flick+HQ=ultra+PART=1of3 t181+ONLY=flick+HQ=ultra+PART=2of3 t181+ONLY=hud+KEYS=icmiss17+LANGS=zh t181+ONLY=hud+KEYS=icmiss17+LANGS=en t181+ONLY=hud+KEYS=jnav17 t181+ONLY=hud+KEYS=right18+LANGS=zh t181+ONLY=hud+KEYS=right18+LANGS=en t181+ONLY=hud+KEYS=niseko,hakkoda+MAXC=4 tright18+ONLY=drive,ghost+HQX=on tnav17+ONLY=drive,all+HQX=on tmerge18+ONLY=tri+HQS=off tmerge18+ONLY=tri+HQS=on tmerge18+ONLY=tri+HQS=ultra tniseko18+ONLY=build,drive,rest,end,bus,fox,sound,replay tniseko18+ONLY=cars,bad,hit tniseko18+ONLY=ui tniseko18+ONLY=hq,leave
 h:tbuy:zh h:tbuy:en h:vsheet:zh h:vsheet:en h:vmisc:zh h:vmisc:en tiap tview tui13 tui13@en tview@en t30 t35 t37 ts19 ts19+KEYS=school17 thitch13+PART=eq,snd,crash,en thitch13+PART=tun thakone thill161 tmir161 tsel161
 tgnd19 tfixb19+ONLY=fresh,step,small tfixb19+ONLY=power,ctx,drop tfixb19+ONLY=ani tnewcar161k tnewcar161b tcars15 tcars13 tcrash tdmg tnpc16+LV=endless,endless_s,karuizawa,sapporo,biei,gifu,fuji,kyoto tnpc16+LV=okinawa,kyushu,nikko,city,hwy,rain,citysnow,rules,cross,park temg16 trest16 tsvc16 tsnowgap toki16 tmerge13 tkyoto tnikko tfuji tmap13 tpack141 ttrip19+ONLY=rule,ui,flow ttrip19+ONLY=fold,list,en,fit ttrip19+ONLY=res,buy tamb19 tstart19 trate19+ONLY=rule,flow tload20+ONLY=tap,cancel,rm tload20+ONLY=menu tload20+ONLY=menu+T=1 tload20+ONLY=menu+T=2 tload20+ONLY=menu+T=3 tload20+ONLY=menu+T=4 tload20+ONLY=menu+T=5 tload20+ONLY=menu+T=6 tload20+ONLY=flow,same tload20+ONLY=card,endless,lock tload20+ONLY=life,fit tload20+ONLY=tap,menu+HQ=on tspeed20+HQS=on tspeed20+HQS=off,ultra+LV=fuji,rules trule20+ONLY=season,spots,snow,en trule20+ONLY=drive trule20+ONLY=demo trule20+ONLY=hit,sight trule20+ONLY=road,again trule20+ONLY=rev trule20+ONLY=road,again+HQ=on trule20+ONLY=side trule20+ONLY=mark trule20+ONLY=cost trule20+ONLY=hit,sight,snow+HQ=on tetc20 ttips19 trate19+ONLY=buy,web,set tfirst18+ONLY=new,season tfirst18+ONLY=skip,old,pause,stop,fit,desk tfirst18+ONLY=winter tclose t28 t29+ONLY=season thkd18+ONLY=build,drive,wall,ice,play,flow thkd18+ONLY=demo,car thkd18+ONLY=perf,shade,snd+PQ=off,on thkd18+ONLY=rep,leave,en,ui taso19+ONLY=build,drive,demo,play,fence,herd taso19+ONLY=bike,words,tod,warm taso19+ONLY=perf,leave,rep,en,ui taso19+ONLY=car taso19+ONLY=drive,perf+HQ=on+PQ=on tright18+ONLY=build,drive,bad tright18+ONLY=review,ghost,region,en,leave tright18+ONLY=quiz tright18+ONLY=hq+HQS=off tright18+ONLY=hq+HQS=on tright18+ONLY=hq+HQS=ultra tfix18+ONLY=cars,levels+HQS=on tfix18+ONLY=cars,levels+HQS=ultra tfix18+ONLY=text ttree18+ONLY=size+HQS=off ttree18+ONLY=size+HQS=on ttree18+ONLY=clear+HQS=off ttree18+ONLY=clear+HQS=on  ttree18+ONLY=snow ttree18+ONLY=look,gone ttree18+ONLY=tri+HQS=off ttree18+ONLY=tri+HQS=on ttree18+ONLY=hit+HQS=off ttree18+ONLY=hit+HQS=on ttree18+ONLY=time trail19+ONLY=line,hit,mem,top trail19+ONLY=pop,off trail19+ONLY=line,pop+HQ=off tl10n_full tani19+PART=down tani19+PART=night tbear14+HQS=off tmk15+HQS=off"
[ -n "${LISTALL:-}" ]&&{ printf '%s\n' $ALL;exit 0;}
H=$(md5sum index.html|cut -c1-8);C=$(git rev-parse --short HEAD 2>/dev/null)
have(){ local h l;for h in $H ${SAME//,/ };do l=$(grep -F " $h " "$S"|grep -F "| $1 | exit "|tail -1);[ -z "$l" ]&&continue
  grep -qE '\| exit (124|137|143) ' <<<"$l"&&continue;[ -n "${RETRY:-}" ]&&! grep -qF '| 無 FAIL' <<<"$l"&&continue;return 0;done;return 1;}
SAME=${SAME:-};TODO=();for x in ${*:-$ALL};do have "$x"||TODO+=("$x");done
if [ -n "${LIST:-}" ];then echo "$H $C 還沒跑 ${#TODO[@]} 項：${TODO[*]:-}";exit 0;fi
exec 9>"$O/long.pid.lock";flock -n 9||{ echo "已經有一支在跑（$O）";exit 1;}
build(){ python3 app/mkapp.py >/dev/null&&(cd "$T"&&node gen_pages.js >/dev/null);}
[ -n "${NOBUILD:-}" ]||build||{ echo "$(date '+%m-%d %H:%M') $H $C | build | exit 1 | 0s | 打包失敗 | FAIL build">>"$S";exit 1;}   # 上次可能停在自我測試版的打包 → 每次開始都重做
one(){ # one <檔> <指令…>：拿鎖、記開始時間（秒數不含排隊）
 local f=$1;shift;flock "$L" bash -c 'date +%s>"$0.t0";exec "$@"' "$f" timeout "${MAX:-880}" "$@" >"$f" 2>&1 9>&-;}
for x in "${TODO[@]}";do f=$O/${x//[:+=,]/_}.txt;js=$T/suites/${x%@en}.js;unset TF
 [[ $x == tregion17* ]]&&bash "$T/region17/mkbase.sh"
 case $x in
  h:*) IFS=: read -r _ n lg <<<"$x";js=$T/harness/p25a/$n.js;loc=zh-TW;[ "$lg" = en ]&&loc=en-US;[ -f "$js" ]&&one "$f" env LOC=$loc LANGS=$lg node "$js";e=$?;;
  perf:*) IFS=: read -r _ k ba hq n <<<"$x";js=$T/hkv/perf.js;[ "$k" = ppl ]&&js=$T/ppl161/perf.js;one "$f" env APP_HTML="$O/www_$ba/index.html" node "$js" "m161$ba$n" "$hq";e=$?;;
  selftest) js=$T/hq2/selftest_run.js;one "$f" bash -c 'SELFTEST=1 python3 app/mkapp.py >/dev/null&&node tools/hq2/selftest_run.js;e=$?;python3 app/mkapp.py >/dev/null;exit $e';e=$?;build;;
  tl10n_full) one "$f" env TF=en_appT.html node "$js" "$O/l10n_full";e=$?;;
  *+*=*) js=$T/suites/${x%%+*}.js;[ -f "$js" ]&&IFS=+ read -ra V <<<"${x#*+}";one "$f" env "${V[@]}" node "$js";e=$?;;
  *@en) [ -f "$js" ]&&one "$f" env TF=en_test.html node "$js";e=$?;;
  *) [ -f "$js" ]&&one "$f" node "$js";e=$?;;
 esac
 if [ ! -f "$js" ];then echo "$(date '+%m-%d %H:%M') $H $C | $x | exit 0 | 0s | 略過（沒有測試檔） | 無 FAIL">>"$S";continue;fi
 sm=$(grep -aE 'SUMMARY|[0-9]+ ?/ ?[0-9]+ (PASS|pass)|^[a-z0-9]+: [0-9]+/[0-9]+|NG count|^m161|^\{"calls"' "$f"|tail -1|cut -c1-200);[ -z "$sm" ]&&sm=$(grep -av '^\[agent-proxy\]' "$f"|tail -1|cut -c1-200)
 bad=$(grep -aE '^(FAIL|NG|ERR|TIMEOUT|PAGEERROR)\b|^SELFTEST.* FAIL' "$f"|grep -v '^NG count 0 '|cut -c1-110|tr '\n' ';'|cut -c1-600)
 echo "$(date '+%m-%d %H:%M') $H $C | $x | exit $e | $(( $(date +%s)-$(cat "$f.t0" 2>/dev/null||date +%s) ))s | $sm | ${bad:-無 FAIL}">>"$S";rm -f "$f.t0"
done
echo "$(date '+%m-%d %H:%M') $H $C 這一輪跑完">>"$S"
