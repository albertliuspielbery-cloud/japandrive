# [1.8-HKD] 給使用者核准的 圖（01–06＝核准的 6 張重拍、07–13＝完整版新做的段落）：引擎截圖（DPR=2.5 tools/hakkoda18/go.sh f on 432x708 brief,F2b,…）上面加一條標題，1080×1920 → /home/claude/out18/hakkoda/
import os
from PIL import Image,ImageDraw,ImageFont
D=os.path.dirname(os.path.abspath(__file__));R=os.path.join(D,'..','work','hakkoda18','raw');O='/home/claude/out18/hakkoda';os.makedirs(O,exist_ok=True)
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';ix=next(i for i in range(10) if ImageFont.truetype(F,20,index=i).getname()[0].endswith('TC'))
T=[('brief','01_關卡開始頁','關卡開始頁','完整版路線，預設雪胎、固定白天'),
('F2b','02_迴廊入口','雪之迴廊入口','轉個彎，牆突然拉高；陰影裡泛白的是冰'),
('F3b','03_迴廊最高處_車外','迴廊最高處','雪牆約 9 公尺，車子在影子裡也跟著暗'),
('F4a','04_車內看迴廊','車內看迴廊','左邊陰影、右邊太陽，前面有冰'),
('F5','05_對向巴士會車','對向觀光巴士','靠左、放到 20 以下，讓它先過'),
('F6','06_傘松峠景色','傘松峠','牆降下來，八甲田的山一下打開'),
('ft1','07_春天山麓','八甲田山麓','春天的路，前面那排白山就是目的地'),
('sn2','08_開始有雪','開始有雪','殘雪慢慢連成一片，融雪水流過路面'),
('suk','09_酸ヶ湯','酸ヶ湯','溫泉旅館和管制閘門，雪還不到車窗'),
('pnd2','10_地獄沼','地獄沼','左前方冒煙的熱水池，接兩個急彎'),
('ppl2','11_下車拍照的人','下車拍照的人','旁邊的桿子一格 1 公尺'),
('btn','12_睡蓮沼停車場','睡蓮沼停車場','停好車，按一下拍一張'),
('res','13_結果頁的照片','結果頁','照片可以存起來或分享')]
import sys
ONLY=sys.argv[1].split(',') if len(sys.argv)>1 else None
for k,n,a,b in T:
    if ONLY and k not in ONLY:continue
    im=Image.open(os.path.join(R,'f_'+k+'.png')).convert('RGB');assert im.size==(1080,1770),im.size
    S=Image.new('RGB',(1080,1920),(15,21,28));S.paste(im,(0,150));d=ImageDraw.Draw(S);d.rectangle((0,0,14,150),fill=(255,210,31))
    d.text((44,14),a,font=ImageFont.truetype(F,58,index=ix),fill=(255,255,255));d.text((46,92),b,font=ImageFont.truetype(F,36,index=ix),fill=(255,210,31));S.save(os.path.join(O,n+'.png'));print(n,S.size)
