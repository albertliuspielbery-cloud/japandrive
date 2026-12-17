# [1.6-EMG] 模型升級預覽（手機直式 ≤1080×1920）：讀 tools/work/emg16/m_*.png、f_road_*.png、m_info_*.json
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
os.environ['OUT14'] = os.environ.get('OUT16', '/home/claude/out16/emg')
import board
from board import *
from PIL import Image
board.DATE = '2026-12-18'
RAW = os.path.join(HERE, '..', 'work', 'emg16')
def ld(n): return Image.open(os.path.join(RAW, n + '.png')).convert('RGB')
hi = json.load(open(os.path.join(RAW, 'm_info_ultra.json'))); lo = json.load(open(os.path.join(RAW, 'm_info_off.json')))
def pair(a, b, ta, tb, h=280):
    return row([tag(crop_h(fitw(ld(a), 1080), h * 2, .55).resize((540, h)), ta, 26), tag(crop_h(fitw(ld(b), 1080), h * 2, .55).resize((540, h)), tb, 26)])
im = stack([title_bar('緊急車輛模型升級（預覽）', '遊戲引擎實際渲染｜車身改用跟玩家租車同一套參數化車殼'),
            pair('m_ultra_amb_f', 'm_ultra_amb_r', '救護車：高頂、圓潤車頭', '後門窗、踏階、直立尾燈'),
            pair('m_ultra_fire_f', 'm_ultra_fire_r', '消防車：雙排駕駛艙', '捲門器材櫃、梯子、水帶捲、吸水管'),
            pair('m_ultra_pol_f', 'm_ultra_pol_r', '警車：上白下黑轎車', '分段燈條、格柵、尾燈'),
            tag(crop_h(fitw(ld('m_ultra_group'), W), 380, .55), '跟玩家車（紅色）同框比例'),
            tag(crop_h(fitw(ld('f_road_a'), W), 300, .55), '在路上：救護車從玩家旁邊過'),
            textrows(['三角形（極高／標準）：救護車 %s／%s、消防車 %s／%s、警車 %s／%s；玩家車 %s。每台 13 個 draw call。' % (
                format(hi['amb']['tri'], ','), format(lo['amb']['tri'], ','), format(hi['fire']['tri'], ','), format(lo['fire']['tri'], ','),
                format(hi['pol']['tri'], ','), format(lo['pol']['tri'], ','), format(hi['player']['tri'], ',')),
                      '只有「救急」「消防」「警察」文字、一般白牌；原創車形，不像任何真實車款。'], 26), foot()], 6)
save(im, '模型升級預覽.png')
