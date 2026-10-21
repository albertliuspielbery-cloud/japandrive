# 插樁：在 coach() 包一層，把每句教練提示的原文、顯示文字、是否溢出記到 window.__RAW（tc.js／tm.js 讀）。用法：python3 instr.py <index.html 複本>
import sys
p=sys.argv[1];s=open(p,encoding='utf-8').read()
a="{const _co=coach;coach=function(text,kind,hold,pri){if(typeof text==='string'&&gTouchUI())text=gTouchText(text);return _co(text,kind,hold,pri);};}"
assert s.count(a)==1
ins="\n{window.__RAW={};window.__i18nT=i18nT;window.__gTT=gTouchText;window.__i18nC=i18nCoach;window.__i18nClip=i18nClip;const el=document.getElementById('coach');const _c=coach;coach=function(t){const b=el.textContent;const r=_c.apply(this,arguments);if(t&&!el.hidden){const d=el.textContent;const k=String(t);if(!window.__RAW[k]||d!==b){const of=el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2;window.__RAW[k]={d:(window.__RAW[k]&&d===b)?window.__RAW[k].d:d,of,tt:gTouchText(k)};}}return r;};}"
s=s.replace(a,a+ins);open(p,'w',encoding='utf-8').write(s)
