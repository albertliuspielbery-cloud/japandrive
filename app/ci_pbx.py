# 雲端上架打包用：只把 App 這個 target 的 Release 設定改成用上架憑證和描述檔（手動簽名）
import os, re
bid = os.environ['BUNDLE_ID']; prof = os.environ['PROFILE_NAME']
p = 'App.xcodeproj/project.pbxproj'; s = open(p).read()
m = re.search(r'/\* Release \*/ = \{\s*isa = XCBuildConfiguration;\s*buildSettings = \{([^}]*?PRODUCT_BUNDLE_IDENTIFIER = ' + re.escape(bid) + r';)', s)
assert m, 'Release config not found (bundle id 對不上？)'
body = m.group(1).replace('CODE_SIGN_STYLE = Automatic;', 'CODE_SIGN_STYLE = Manual;\n\t\t\t\tCODE_SIGN_IDENTITY = "Apple Distribution";\n\t\t\t\t"CODE_SIGN_IDENTITY[sdk=iphoneos*]" = "Apple Distribution";\n\t\t\t\tPROVISIONING_PROFILE_SPECIFIER = "' + prof + '";')
assert body != m.group(1), 'CODE_SIGN_STYLE = Automatic 找不到'
s = s[:m.start(1)] + body + s[m.end(1):]; open(p, 'w').write(s); print('pbxproj signing set')
