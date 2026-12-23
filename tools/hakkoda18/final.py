# [1.8-HKD] 給使用者核准的 6 張圖：引擎截圖（shots.js … f on 432x708，DPR=2.5）上面加一條標題，1080×1920 → /home/claude/out18/hakkoda/
import os
from PIL import Image,ImageDraw,ImageFont
D=os.path.dirname(os.path.abspath(__file__));R=os.path.join(D,'..','work','hakkoda18','raw');O='/home/claude/out18/hakkoda';os.makedirs(O,exist_ok=True)
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';ix=next(i for i in range(10) if ImageFont.truetype(F,20,index=i).getname()[0].endswith('TC'))
T=[('brief','01_關卡開始頁','關卡開始頁','完整版路線，預設雪胎、固定白天'),
('F2b','02_迴廊入口','雪之迴廊入口','牆開始拉高；陰影裡泛白的是冰'),
('F3b','03_迴廊最高處_車外','迴廊最高處','雪牆約 9 公尺，只剩一條天空'),
('F4a','04_車內看迴廊','車內看迴廊','左邊陰影、右邊太陽，前面有冰'),
('F5','05_對向巴士會車','對向觀光巴士','靠左、放到 20 以下，讓它先過'),
('F6','06_傘松峠景色','傘松峠','牆降下來，八甲田的山一下打開')]
for k,n,a,b in T:
    im=Image.open(os.path.join(R,'f_'+k+'.png')).convert('RGB');assert im.size==(1080,1770),im.size
    S=Image.new('RGB',(1080,1920),(15,21,28));S.paste(im,(0,150));d=ImageDraw.Draw(S);d.rectangle((0,0,14,150),fill=(255,210,31))
    d.text((44,14),a,font=ImageFont.truetype(F,58,index=ix),fill=(255,255,255));d.text((46,92),b,font=ImageFont.truetype(F,36,index=ix),fill=(255,210,31));S.save(os.path.join(O,n+'.png'));print(n,S.size)
