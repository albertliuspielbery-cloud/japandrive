#!/bin/bash
# [1.8-CI] 在 GitHub 的 Ubuntu 24.04 機器上裝成跟本機一樣：字型（中文、日文）＋字型對應、無頭瀏覽器、WebGL 軟體繪圖（Mesa lavapipe）、playwright-core。只在雲端用。
# 瀏覽器版本、檔案雜湊都釘死；字型裝完由 fontcheck.js 跟本機量到的字寬逐項比對（fontref.json），不一樣就停。
set -euo pipefail
CI=$(cd "$(dirname "$0")"&&pwd);D=${CI_TMP:-${RUNNER_TEMP:-/tmp}}/jdd;mkdir -p "$D"
V=158.0.8127.88;VS=63401333cc587645bfaeea7f0c90958b327d249251e23954a47f30112ca23d5b   # Chrome for Testing 官方下載檔
T0=$SECONDS;say(){ echo "$1 好了（$((SECONDS-T0)) 秒）";}
# 每個會連網路的指令都有時間上限、卡住就重來（實測過一次 apt 卡 30 分鐘，那台分到的項目全部沒跑到）
APT=(sudo env DEBIAN_FRONTEND=noninteractive NEEDRESTART_SUSPEND=1 timeout -k 10);AO=(-qq -o Acquire::Retries=3 -o Acquire::http::Timeout=20 -o Acquire::https::Timeout=20 -o DPkg::Lock::Timeout=60)
PK="fontconfig fonts-noto-cjk fonts-noto-cjk-extra fonts-noto-color-emoji fonts-inter fonts-ipafont-gothic fonts-wqy-zenhei fonts-dejavu fonts-liberation fonts-liberation-sans-narrow
 fonts-texgyre fonts-unifont fonts-freefont-ttf fonts-crosextra-carlito fonts-crosextra-caladea mesa-vulkan-drivers qpdf poppler-utils"
fonts(){ sudo rm -f /var/lib/man-db/auto-update   # 不用重建 man 頁索引，省時間
 for k in 1 2 3;do "${APT[@]}" 60 apt-get "${AO[@]}" update&&"${APT[@]}" 120 apt-get "${AO[@]}" install -y -d --no-install-recommends $PK >/dev/null&&"${APT[@]}" 180 apt-get "${AO[@]}" install -y --no-install-recommends $PK >/dev/null&&break
  echo "字型第 $k 次沒裝好";[ $k = 3 ]&&exit 1;"${APT[@]}" 120 dpkg --configure -a||true;sleep 5;done
 sudo install -m644 "$CI/fonts-sans.conf" /etc/fonts/conf.d/56-jdd-sans.conf;sudo install -m644 "$CI/fonts-cjk.conf" /etc/fonts/conf.d/63-jdd-cjk.conf;sudo timeout 120 fc-cache -f;say 字型;}
browser(){ curl -fsSL --retry 3 --retry-all-errors --connect-timeout 15 --max-time 120 -o "$D/chs.zip" "https://storage.googleapis.com/chrome-for-testing-public/$V/linux64/chrome-headless-shell-linux64.zip";echo "$VS  $D/chs.zip"|sha256sum -c --quiet
 (cd "$D"&&rm -rf chrome-headless-shell-linux64&&unzip -q chs.zip);"$D/chrome-headless-shell-linux64/chrome-headless-shell" --version;say 瀏覽器;}
pw(){ for k in 1 2 3;do (cd "$CI/.."&&timeout -k 5 60 npm install --no-audit --no-fund --no-package-lock --ignore-scripts --silent)&&{ say playwright-core;return 0;};sleep 5;done;return 1;}
fonts >"$D/fonts.log" 2>&1 & a=$!;browser >"$D/browser.log" 2>&1 & b=$!;pw >"$D/npm.log" 2>&1 & c=$!
r=0;for p in $a $b $c;do wait $p||r=1;done;tail -n 20 "$D"/*.log;[ $r = 0 ]||{ echo "::error::安裝失敗（字型／瀏覽器／playwright-core，看上面的紀錄）";exit 1;}
if [ -n "${GITHUB_ENV:-}" ];then { echo "CHROMIUM=$CI/chromium.sh";echo "CHROMIUM_BIN=$D/chrome-headless-shell-linux64/chrome-headless-shell";echo "LVP_ICD=$(ls /usr/share/vulkan/icd.d/lvp_icd*.json|head -1)";}>>"$GITHUB_ENV";fi
