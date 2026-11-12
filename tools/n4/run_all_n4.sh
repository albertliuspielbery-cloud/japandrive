#!/bin/bash
# [1.2-N4] 一次排隊跑完：補拍、極高精簡組、效能、功能、記憶體、回歸測試（每次拿鎖 ≤15 分鐘）
cd /home/claude/wk/N4;B=/home/claude/wk/N4base/www/index.html;W=tools/work/N4;O=$W/res;mkdir -p $O
K(){ flock /home/claude/wk/chromium.lock timeout 880 "$@"; }
step(){ grep -qx "$1" $W/steps.done 2>/dev/null; }
done_(){ echo "$1" >> $W/steps.done; }
step s1 || { K node tools/n4/shots.js new on vbus,vbusrear,vtruck,vstk,vplow,vsalt >> $W/shots_new.txt 2>&1; done_ s1; }
step s2 || { APP_HTML=$B K node tools/n4/shots.js base on vtruck,vstk,vplow,vsalt,vamb,vrules,vbike,vg19,trafcity,trafsnow >> $W/shots_base.txt 2>&1; done_ s2; }
U=deerday,deernight,pedclose,pedrain,vbus,vrules,trafcity
step s3 || { K node tools/n4/shots.js new ultra $U >> $W/shots_new.txt 2>&1; done_ s3; }
step s4 || { APP_HTML=$B K node tools/n4/shots.js base ultra $U >> $W/shots_base.txt 2>&1; done_ s4; }
LV=abs,sapporo,city,citysnow,mtnsnow,rules
for hq in off on ultra; do
 step p_n_$hq || { NS=5 K node tools/hq2/perf_all.js n4new_$hq $hq $LV >> $W/perf.txt 2>&1; done_ p_n_$hq; }
 step p_b_$hq || { APP_HTML=$B NS=5 K node tools/hq2/perf_all.js n4base_$hq $hq $LV >> $W/perf.txt 2>&1; done_ p_b_$hq; }
done
step f1 || { K node tools/n4/func.js > $W/func1.txt 2>&1; done_ f1; }
step m1 || { K node tools/rev/mem.js ultra > $W/mem_ultra.txt 2>&1; done_ m1; }
node tools/gen_pages.js >/dev/null
for t in tcrash t35 tview t20 t33; do step t_$t || { K node tools/suites/$t.js > $O/$t.txt 2>&1; echo "$t exit $?" >> $O/status.txt; done_ t_$t; }; done
step st || { (cd app && SELFTEST=1 python3 mkapp.py | tail -1); K node tools/hq2/selftest_run.js > $O/selftest.txt 2>&1; (cd app && python3 mkapp.py | tail -1); done_ st; }
echo ALLDONE >> $W/steps.done
