#!/bin/bash
# [1.8-CI] 雲端長測，一個指令：把目前的 commit 推到 ci/<名稱>（只有這樣會觸發 .github/workflows/tests.yml）→ 等跑完 → 印出彙總表。
# 用法：bash tools/ci.sh [名稱]      名稱不給＝自己的分支名。同一個 commit 再下一次＝接著等／再印一次結果，不會重跑；有新 commit 再下＝取消同名還在跑的那輪、跑新的。
#   WAIT=秒數（預設 540，剛好在一次前景指令的時間內；還沒跑完就先結束，代碼 3）；LOG=<項目> 印那一項所在機器的紀錄
#   同一個 commit 要重跑：換一個名稱（自己取的名稱如果已經有別人的內容，會停下來，不會蓋掉別人那輪）。只推 ci/ 開頭的分支，不會動 main，也不會觸發 iOS 打包。
#   很多分支同時跑：帳號一次最多 20 台，超過的在 GitHub 排隊，輪到才開始算時間；自己這輪會久一點，不會失敗。
# 結束代碼：0 全過、1 有沒過的、2 沒辦法開始或被新的一輪取消、3 還在跑
set -u
cd "$(dirname "$0")/.."||exit 2
C=$(git rev-parse HEAD);S=${C:0:7};B=$(git rev-parse --abbrev-ref HEAD);[ "$B" = HEAD ]&&B=$S;N=${1:-$B};N=${N#ci/};BR=ci/$N
R=$(git remote get-url origin|sed -E 's#(\.git)?/?$##;s#.*[:/]([^/]+/[^/]+)$#\1#')
git cat-file -e "HEAD:.github/workflows/tests.yml" 2>/dev/null||{ echo "這個 commit 裡沒有 .github/workflows/tests.yml（先合併 proto-18-ci）";exit 2;}
[ -z "$(git status --porcelain --untracked-files=no)" ]||echo "注意：有還沒 commit 的改動，雲端只測 commit 過的內容（$S）"
api(){ gh api "repos/$R/$1" "${@:2}" 2>/dev/null;}
runid(){ api "actions/workflows/tests.yml/runs?branch=$BR&head_sha=$C&per_page=1" --jq '.workflow_runs[0].id // empty'||true;}
have=$(git ls-remote origin "refs/heads/$BR"|cut -f1)
if [ "$have" != "$C" ];then F=()   # 自己分支名的 ci/ 分支可以蓋掉（改寫過 commit 時）；自己取的名稱只能往前推，避免蓋到別人的
 [ "$N" = "$B" ]&&[ -n "$have" ]&&F=(--force-with-lease="refs/heads/$BR:$have")
 git push -q "${F[@]}" origin "HEAD:refs/heads/$BR" 2>&1|grep -v '^remote:';[ "${PIPESTATUS[0]}" = 0 ]||{ echo "推不上去：$BR 已經有別的內容（可能是別人的），換一個名稱";exit 2;};echo "已推 $S → $BR";fi
E=$(( $(date +%s)+${WAIT:-540} ));ID=
while :;do [ -n "$ID" ]||ID=$(runid);st=
 if [ -n "$ID" ];then J=$(api "actions/runs/$ID" --jq '[.status,(.conclusion//"-"),.html_url,.run_started_at,.updated_at]|@tsv');IFS=$'\t' read -r st co url t0 t1 <<<"$J";fi
 [ "$st" = completed ]&&break
 if [ "$(date +%s)" -ge $E ];then echo "還在跑：$(api "actions/runs/$ID/jobs?per_page=100" --jq '[.jobs[]|select(.name|startswith("第"))]|"\([.[]|select(.status=="completed")]|length)/\(length) 台跑完，\([.[]|select(.status=="queued" or .status=="waiting")]|length) 台排隊中"')　$url";echo "再下一次同樣的指令就接著等";exit 3;fi
 sleep 15;done
jobs=$(api "actions/runs/$ID/jobs?per_page=100" --jq '.jobs[]|[.id,.name,.conclusion]|@tsv')
if [ -n "${LOG:-}" ];then while IFS=$'\t' read -r id nm co2;do case $nm in 第*)x=$(api "actions/jobs/$id/logs"|cut -c30-);grep -qF "##[group]$LOG" <<<"$x"&&{ echo "== $nm";awk -v k="##[group]$LOG" '$0==k{f=1} f{print} f&&/^(過|沒過|重跑才過) /{exit}' <<<"$x";};;esac;done <<<"$jobs";exit 0;fi
if [ "$co" = cancelled ]&&[ "$(git ls-remote origin "refs/heads/$BR"|cut -f1)" != "$C" ];then echo "這一輪（$S）被同名的新一輪取消了：$url";exit 2;fi
rep=$(awk -F'\t' '$2=="彙總"{print $1}' <<<"$jobs");tb=
[ -n "$rep" ]&&tb=$(api "actions/jobs/$rep/logs"|cut -c30-|sed -n '/^=====CI-TABLE-BEGIN=====/,/^=====CI-TABLE-END=====/p'|sed '1d;$d')
if [ -n "$tb" ];then echo "$tb";else echo "沒有彙總表（$co）：";awk -F'\t' '{print $3"  "$2}' <<<"$jobs";fi
echo;echo "$S｜$(( ($(date -d "$t1" +%s)-$(date -d "$t0" +%s)+30)/60 )) 分鐘｜$url"
[ "$co" = success ]
