# [1.2-N5] 把 tools/n5/section.js 寫回 index.html 的 [1.2-N5] 段落
import re,sys
p='index.html';s=open(p).read();sec=open('tools/n5/section.js').read()
a=s.index('/* ===== [1.2-N5]');b=s.index('/* [1.2-N5] end */')+len('/* [1.2-N5] end */\n')
s=s[:a]+sec+s[b:];open(p,'w').write(s);print('synced',len(sec))
