# 對照小圖：python3 tools/tree18/sheet.py 輸出.png 關卡_里程 …（上＝改前、下＝改後）
import sys,os
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work','tree18','raw');ks=sys.argv[2:];W,H=360,430;im=Image.new('RGB',(W*len(ks),H*2))
for i,k in enumerate(ks):
    for j,ab in enumerate('ab'):
        p=Image.open(f'{D}/{k}_{ab}.png').convert('RGB');s=p.width/1080;im.paste(p.crop((0,int(300*s),p.width,int(1590*s))).resize((W,H)),(i*W,j*H))
im.save(sys.argv[1])
