# [1.6-EMG] 完成畫面（手機直式，每張 ≤1080×1920）：讀 tools/work/emg16/f_*.png，輸出 /home/claude/out16/emg
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
os.environ['OUT14'] = os.environ.get('OUT16', '/home/claude/out16/emg')
import board
from board import *
from PIL import Image
board.DATE = '2026-12-18'
RAW = os.path.join(HERE, '..', 'work', 'emg16')
def ld(n): return Image.open(os.path.join(RAW, n + '.png')).convert('RGB')
def ui(n):
    im = ld(n); return fitw(im.crop((0, int(im.height*.105), im.width, int(im.height*.895))), W)
r1 = row([tag(crop_h(fitw(ld('f_studio_amb'), 1080), 640, .5), '救護車', 30), tag(crop_h(fitw(ld('f_studio_fire'), 1080), 640, .5), '消防車', 30)])
r2 = row([tag(crop_h(fitw(ld('f_studio_pol'), 1080), 640, .55), '警車', 30), tag(crop_h(fitw(ld('f_studio_amb_r'), 1080), 640, .5), '救護車後面（燈左右交替閃）', 26)])
im = stack([title_bar('完成：讓緊急車輛', '遊戲引擎實際畫面｜救護車／消防車重做、新增警車｜一般白牌、只有文字'), r1, r2,
            tag(crop_h(fitw(ld('f_road_a'), W), 450, .55), '後方鳴笛接近：玩家靠左停，救護車從中線旁過去'),
            tag(crop_h(fitw(ld('f_road_b'), W), 380, .5), '對向車也靠它們的左邊停（沿用原本的車流讓行）'),
            textrows(['三種出現方式：後方接近、路口前（不要進路口，停止線前靠左停）、對向接近。無限路每趟 0～1 次；京都・嵐山、箱根各 1 次。',
                      '判定：靠左＋時速 20 以下＝讓行 ✓；開進路口、停在路口裡、不讓＝違規（結果頁有講評）。車流不會穿過緊急車輛。'], 28), foot()], 6)
save(im, '完成1_讓緊急車輛.png')
im = stack([title_bar('完成：裝雪鏈・事故處理練習', '山路大雪的チェーン着脱場｜大補帖／撞車後結果頁的事故處理練習'),
            tag(crop_h(fitw(ld('f_chain_lot'), W), 330, .5), '「この先 チェーン規制」→ 左邊雪牆開口的チェーン着脱場'),
            tag(ui('f_chain_ui'), '停好 → 7 步卡片（驅動輪照選的車）', 30),
            tag(ui('f_acc_coach'), '事故處理（一般道路，免費）：點錯有教練說明', 30),
            tag(ui('f_acc_res'), '結果：評分、道交法第 72 條、NOC 說明', 30),
            textrows(['高速公路版（發炎筒、三角警示牌、人到護欄外）屬完整版；雪鏈在山路大雪關（完整版）。沒裝雪鏈開進規制區＝違規、不給 A。'], 28), foot()], 6)
save(im, '完成2_雪鏈與事故處理.png')
