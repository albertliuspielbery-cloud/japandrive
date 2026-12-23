#!/bin/bash
# [1.8-CI] 雲端用的瀏覽器外殼：參數跟本機那支一樣（字不做微調、不用彩色邊、只有 WebGL 走軟體繪圖，其他畫面照一般方式畫）
a=();for x;do case $x in --use-angle=swiftshader*|--use-gl=*|--disable-dev-shm-usage);;*)a+=("$x");;esac;done
exec "${CHROMIUM_BIN:?先跑 tools/ci/setup.sh}" --font-render-hinting=none --disable-lcd-text --force-color-profile=srgb "${a[@]}"
