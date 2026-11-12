#!/bin/bash
# 跑全部回歸測試（一次只開一個瀏覽器，依序執行）。全部跑完約 2～3 小時。
# 用法：bash tools/run_all.sh
#   只跑部分：SUITES="t2 t36" ENSUITES="t36" bash tools/run_all.sh
#   略過：NOL10N=1（tl10n_full）、NOHARNESS=1（p25a／p25b）
# 結果：tools/work/results/<名稱>.txt，總表 tools/work/results/status.txt（exit 0＝腳本正常結束；
#       是否通過要看各檔最後的 PASS/FAIL、SUMMARY 行，對照 README 的「已知問題」）
set -u
T=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$T")
export WORK=${WORK:-$T/work}; O=${RES:-$WORK/results}; mkdir -p "$O"; : > "$O/status.txt"
run(){ name=$1; shift; s=$(date +%s); env "$@" > "$O/$name.txt" 2>&1; echo "$name exit $? $(( $(date +%s)-s ))s" | tee -a "$O/status.txt"; }

node "$T/gen_pages.js" || exit 1
(cd "$R/app" && python3 mkapp.py | tail -1) || exit 1   # App 打包 app/www（tl10n_full 不用；p25a／p25b 用）

for t in ${SUITES-t2 t11 t15 t20 t21 t22 t23 t24 t25 t26 t27 t28 t29 t30 t31 t32 t33 t35 t36 t37 ts1 ts19 tview tap2 tapp tfx tclose t23ui tiap tcrash tmerge tnav}; do
  run $t timeout 1800 node "$T/suites/$t.js"; done
for t in ${ENSUITES-t23ui t30 t31 t32 t35 t36 t37 tclose tiap tview tcrash tmerge tnav}; do
  run $t@en TF=en_test.html timeout 1800 node "$T/suites/$t.js"; done
[ -z "${NOL10N:-}" ] && run tl10n_full TF=en_appT.html timeout 3000 node "$T/suites/tl10n_full.js" "$O/l10n_full"

if [ -z "${NOHARNESS:-}" ]; then
  P=$T/harness/p25a
  run p25a_tiap timeout 1200 node "$P/tiap.js"
  run p25a_vsheet_zh LOC=zh-TW timeout 1800 node "$P/vsheet.js"
  run p25a_vsheet_en LOC=en-US timeout 1800 node "$P/vsheet.js"
  for x in zh-TW:874x402 zh-TW:375x667 en-US:874x402 en-US:375x667 en-US:667x375 en-US:402x874; do
    run p25a_vmisc_${x/:/_} LOC=${x%%:*} SZ=${x##*:} timeout 900 node "$P/vmisc.js"; done
  P=$T/harness/p25b
  run p25b_tv timeout 1800 node "$P/tv.js"
  run p25b_tsw timeout 1800 node "$P/tsw.js"
  A=$(bash "$T/build_instr.sh" | tail -1); export "$A"   # tc／tm 需要插樁版
  run p25b_tc timeout 3600 node "$P/tc.js"
  run p25b_tm_std timeout 1800 node "$P/tm.js"
  run p25b_tm_xl FS=xl timeout 1800 node "$P/tm.js"
  unset APP_HTML
fi
echo ALLDONE | tee -a "$O/status.txt"
