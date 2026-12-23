#!/bin/bash
# [1.8-CI] 雲端用的瀏覽器外殼，參數跟本機一樣：字不做微調、不用彩色邊；WebGL 用 Mesa 的軟體繪圖（lavapipe，本機也是），其他畫面照一般方式畫
#   GL_SW=1 改用瀏覽器內建的 SwiftShader；LVP_THREADS＝繪圖執行緒數（預設 2：4 核機器上比 0、照核心數都快；auto＝照核心數）
a=();for x;do case $x in --use-angle=*|--use-gl=*|--disable-dev-shm-usage);;*)a+=("$x");;esac;done
if [ -z "${GL_SW:-}" ];then unset VK_DRIVER_FILES;export VK_ICD_FILENAMES=${LVP_ICD:?先跑 tools/ci/setup.sh} GALLIVM_PERF=no_aos_sampling LP_PERF=no_rast_linear
 if [ "${LVP_THREADS:-2}" = auto ];then unset LP_NUM_THREADS;else export LP_NUM_THREADS=${LVP_THREADS:-2};fi
 a=(--use-angle=vulkan --ignore-gpu-blocklist --disable-gpu-compositing --disable-gpu-rasterization --disable-accelerated-2d-canvas --disable-accelerated-video-decode --disable-accelerated-video-encode --disable-gpu-watchdog "${a[@]}");fi
exec "${CHROMIUM_BIN:?先跑 tools/ci/setup.sh}" --font-render-hinting=none --disable-lcd-text --force-color-profile=srgb "${a[@]}"
