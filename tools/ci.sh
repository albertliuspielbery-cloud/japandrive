#!/bin/bash
# [1.8-CI] 雲端長測，一個指令：把目前的 commit 推到 ci/<名稱>（只有這樣會觸發 .github/workflows/tests.yml）→ 等跑完 → 印出彙總表。
# 用法：bash tools/ci.sh [名稱]      名稱不給＝<分支>-<commit 前 7 碼>。同一個指令再下一次＝接著等／再印一次結果，不會重跑。
#   WAIT=秒數（預設 540，剛好在一次前景指令的時間內；還沒跑完就先結束，代碼 3）；LOG=<項目> 印那一項所在機器的紀錄
#   同一個 commit 要重跑：換一個名稱。只推 ci/ 開頭的分支，不會動 main，也不會觸發 iOS 打包。
# 結束代碼：0 全過、1 有沒過的、2 沒辦法開始、3 還在跑
set -u
cd "$(dirname "$0")/.."||exit 2
C=$(git rev-parse HEAD);S=${C:0:7};B=$(git rev-parse --abbrev-ref HEAD);N=${1:-$B-$S};N=${N#ci/};BR=ci/$N
R=$(git remote get-url origin|sed -E 's#(\.git)?/?$##;s#.*[:/]([^/]+/[^/]+)$#\1#')
git cat-file -e "HEAD:.github/workflows/tests.yml" 2>/dev/null||{ echo "這個 commit 裡沒有 .github/workflows/tests.yml（先合併 proto-18-ci）";exit 2;}
[ -z "$(git status --porcelain --untracked-files=no)" ]||echo "注意：有還沒 commit 的改動，雲端只測 commit 過的內容（$S）"
api(){ gh api "repos/$R/$1" "${@:2}" 2>/dev/null;}
runid(){ api "actions/workflows/tests.yml/runs?branch=$BR&head_sha=$C&per_page=1" --jq '.workflow_runs[0].id // empty'||true;}
have=$(git ls-remote origin "refs/heads/$BR"|cut -f1)
if [ "$have" != "$C" ];then git push -q origin "HEAD:refs/heads/$BR" 2>&1|grep -v '^remote:';[ "${PIPESTATUS[0]}" = 0 ]||{ echo "推不上去：$BR 已經有別的內容的話，換一個名稱";exit 2;};echo "已推 $S → $BR";fi
E=$(( $(date +%s)+${WAIT:-540} ));ID=
while :;do [ -n "$ID" ]||ID=$(runid);st=
 if [ -n "$ID" ];then J=$(api "actions/runs/$ID" --jq '[.status,(.conclusion//"-"),.html_url,.run_started_at,.updated_at]|@tsv');IFS=$'\t' read -r st co url t0 t1 <<<"$J";fi
 [ "$st" = completed ]&&break
 if [ "$(date +%s)" -ge $E ];then echo "還在跑：$(api "actions/runs/$ID/jobs?per_page=100" --jq '[.jobs[]|select(.name|startswith("第"))]|"\([.[]|select(.status=="completed")]|length)/\(length) 台跑完"')　$url";echo "再下一次同樣的指令就接著等";exit 3;fi
 sleep 15;done
jobs=$(api "actions/runs/$ID/jobs?per_page=100" --jq '.jobs[]|[.id,.name,.conclusion]|@tsv')
if [ -n "${LOG:-}" ];then while IFS=$'\t' read -r id nm co2;do case $nm in 第*)x=$(api "actions/jobs/$id/logs"|cut -c30-);grep -qF "##[group]$LOG" <<<"$x"&&{ echo "== $nm";awk -v k="##[group]$LOG" '$0==k{f=1} f{print} f&&/^(過|沒過|重跑才過) /{exit}' <<<"$x";};;esac;done <<<"$jobs";exit 0;fi
rep=$(awk -F'\t' '$2=="彙總"{print $1}' <<<"$jobs");tb=
[ -n "$rep" ]&&tb=$(api "actions/jobs/$rep/logs"|cut -c30-|sed -n '/^=====CI-TABLE-BEGIN=====/,/^=====CI-TABLE-END=====/p'|sed '1d;$d')
if [ -n "$tb" ];then echo "$tb";else echo "沒有彙總表（$co）：";awk -F'\t' '{print $3"  "$2}' <<<"$jobs";fi
echo;echo "$S｜$(( ($(date -d "$t1" +%s)-$(date -d "$t0" +%s)+30)/60 )) 分鐘｜$url"
[ "$co" = success ]
