#!/bin/bash
# 放進 index.html、檢查撞名、重做打包和測試頁
cd "$(dirname "$0")/../.."&&python3 tools/load20/inject.py&&node tools/m17/dup.js&&python3 app/mkapp.py&&(cd tools&&node gen_pages.js)
