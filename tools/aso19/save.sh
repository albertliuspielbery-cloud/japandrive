#!/bin/bash
# 存檔：commit＋push（訊息由參數帶入）
cd /home/claude/wk/V19ASO && cp /home/claude/notes19/aso.md tools/aso19/設計.md && git add tools/aso19 index.html $(ls -d app/www 2>/dev/null && git ls-files -m app 2>/dev/null) 2>/dev/null
git commit -q -m "[1.9] $1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_015YexJjYfHq6V6Ci9fFcRY1" && git push -q -u origin proto-19-aso; git log --oneline | head -1
