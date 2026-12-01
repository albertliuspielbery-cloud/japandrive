# [1.3-UI] 設計稿 vs 實作 對照圖（直式手機看）→ /home/claude/out13/ui/實作/
# 用法：python3 tools/mock13/make_impl.py <設計稿 v2/> <實作截圖 impl/> <輸出資料夾>
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
MK, IM, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
sys.argv = sys.argv[:1] + [IM, MK, OUT]
import compose as C
j = os.path.join

def board(fn, num, title, sub, pairs, wides, notes):
    b = C.Board()
    C.title_block(b, num, title, sub)
    C.spacer(b, 20)
    for a, c, la in pairs:
        C.pair(b, j(MK, a), j(IM, c), lb='設計稿', la=la)
    for w, lab in wides:
        C.wide(b, j(IM, w), lab)
    C.bullets(b, notes, head='跟設計稿不一樣的地方', numbered=False, color=C.MUT)
    b.render(j(OUT, fn))

board('2_結果頁_設計稿對實作.png', '②', '結果頁（實作）', '中文、直拿與橫拿。縮圖是出事後下一幀從畫面縮的；點縮圖或紅鈕從出事前 2 秒慢動作重播。',
      [('res_A_p.png', 'p_result.png', '實作（直拿）'), ('res_A_p_open.png', 'p_result_open.png', '實作：展開其他資訊')],
      [('l_result.png', '實作（橫拿）')],
      ['三個數字直接用這一關結果的前三項數據（每關不同），不是另外算的「反應時間／拿 A 要／跑掉幾公尺」。',
       '標題寫失誤種類＋遊戲原本的失誤說明（例：撞擊：撞到鹿了）；「下次」一句用原本的「下次這樣做」。',
       '橫拿時數據條、進度那一行、「從失誤前重練／看教練怎麼做」先收起來（展開「其他資訊」看得到），讓紅色主按鈕留在第一屏。',
       '這裡的截圖是用程式快轉跑完的，縮圖是結算那一幀；實際開的時候是出事後下一幀（看得到車和鹿）。'])
board('3_駕駛畫面自訂_設計稿對實作.png', '③', '駕駛畫面配置（實作）', '設定 → 操作 →「駕駛畫面配置」。直拿、橫拿各存一套，重開 App 保留；拖到角落也會停在安全區內。',
      [('hud_A_entry_p.png', 'p_settings_row.png', '實作：設定入口'), ('hud_A_p.png', 'p_editor.png', '實作：配置畫面（直拿）')],
      [('l_editor.png', '實作：配置畫面（橫拿）'), ('l_editor_lh.png', '實作：左手模式')],
      ['原本的「方向盤靈敏度」滑桿搬進配置畫面；「踏板左右對調」保留在設定頁（左手模式會一起鏡像）。',
       '截圖是剛打開的狀態（還沒拖），所以沒有虛線的預設位置。'])
board('4_關卡地圖_設計稿對實作.png', '④', '關卡地圖（實作）', '關卡頁預設顯示地圖，可切換列表。基礎 5 關＋題庫 3 套＋暖身掛在「東京・出發前」。',
      [('map_A_p.png', 'p_map.png', '實作（直拿）'), ('map_A_p_sheet.png', 'p_map_sheet.png', '實作：點北海道')],
      [('l_map.png', '實作（橫拿）'), ('l_map_sheet.png', '實作（橫拿）：點北海道')],
      ['照使用者決定：「出發前」不放卡片，改成東京的圖釘（引線指到東京）。',
       '截圖裡的成績是假設的（交通規則 A、高速公路 B、雪坡起步 A、ABS B、路口鏡面冰 C、新千歲→札幌 A、成田→輕井澤 B）。'])
