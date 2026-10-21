# 把 en.lproj／zh-Hant.lproj 的 InfoPlist.strings 加進 Xcode 專案（PBXVariantGroup），並在 knownRegions 加上 zh-Hant。
# 可以重複執行（已經加過就不動）。用法：在 app/ios/App 底下執行 python3 ../../ci_l10n.py
import re, sys
p = sys.argv[1] if len(sys.argv) > 1 else 'App.xcodeproj/project.pbxproj'
s = open(p, encoding='utf-8').read()
if 'InfoPlist.strings' in s:
    print('pbxproj: InfoPlist.strings already present'); sys.exit(0)
G = '5A7E1C0D2F00000000000010'   # PBXVariantGroup InfoPlist.strings
BF = '5A7E1C0D2F00000000000011'  # PBXBuildFile（Resources）
EN = '5A7E1C0D2F00000000000012'  # en.lproj/InfoPlist.strings
ZH = '5A7E1C0D2F00000000000013'  # zh-Hant.lproj/InfoPlist.strings
def ins(after, text):
    global s
    i = s.index(after) + len(after); s = s[:i] + text + s[i:]
ins('/* Begin PBXBuildFile section */\n', f'\t\t{BF} /* InfoPlist.strings in Resources */ = {{isa = PBXBuildFile; fileRef = {G} /* InfoPlist.strings */; }};\n')
ins('/* Begin PBXFileReference section */\n',
    f'\t\t{EN} /* en */ = {{isa = PBXFileReference; lastKnownFileType = text.plist.strings; name = en; path = en.lproj/InfoPlist.strings; sourceTree = "<group>"; }};\n'
    f'\t\t{ZH} /* zh-Hant */ = {{isa = PBXFileReference; lastKnownFileType = text.plist.strings; name = "zh-Hant"; path = "zh-Hant.lproj/InfoPlist.strings"; sourceTree = "<group>"; }};\n')
# App 群組：放在 Info.plist 後面
m = re.search(r'(\t+)504EC3131FED79650016851F /\* Info\.plist \*/,\n', s); assert m, 'Info.plist group entry not found'
i = m.end(); s = s[:i] + f'{m.group(1)}{G} /* InfoPlist.strings */,\n' + s[i:]
# Resources build phase
m = re.search(r'/\* Resources \*/ = \{\s*isa = PBXResourcesBuildPhase;\s*buildActionMask = \d+;\s*files = \(\n', s); assert m, 'Resources phase not found'
i = m.end(); s = s[:i] + f'\t\t\t\t{BF} /* InfoPlist.strings in Resources */,\n' + s[i:]
# Variant group
ins('/* Begin PBXVariantGroup section */\n',
    f'\t\t{G} /* InfoPlist.strings */ = {{\n\t\t\tisa = PBXVariantGroup;\n\t\t\tchildren = (\n\t\t\t\t{EN} /* en */,\n\t\t\t\t{ZH} /* zh-Hant */,\n\t\t\t);\n\t\t\tname = InfoPlist.strings;\n\t\t\tsourceTree = "<group>";\n\t\t}};\n')
# knownRegions
m = re.search(r'knownRegions = \(\n((?:\t+[^\n]*,\n)*)\t+\);', s); assert m, 'knownRegions not found'
if '"zh-Hant"' not in m.group(1):
    ind = re.match(r'\t+', m.group(1)).group(0)
    s = s[:m.end(1)] + f'{ind}"zh-Hant",\n' + s[m.end(1):]
open(p, 'w', encoding='utf-8').write(s); print('pbxproj: InfoPlist.strings (en, zh-Hant) added')
