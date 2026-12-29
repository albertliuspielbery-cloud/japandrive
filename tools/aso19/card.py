# [1.9-ASO] 給使用者看的圖：遊戲實拍（1080×1770）上面加一條標題（150）→ /home/claude/out19/aso/
import sys,glob
from PIL import Image,ImageDraw,ImageFont
D='tools/work/aso19/raw/';O='/home/claude/out19/aso/'
F=[f for f in glob.glob('/usr/share/fonts/**/*.[to]t[cf]',recursive=True) if 'CJK' in f and 'Bold' in f and 'Serif' not in f] or [f for f in glob.glob('/usr/share/fonts/**/*.[to]t[cf]',recursive=True) if 'CJK' in f or 'wqy' in f]
def font(z):
    for i in range(10):
        try:
            t=ImageFont.truetype(F[0],z,index=i)
            if 'TC' in t.getname()[0]:return t
        except Exception:break
    return ImageFont.truetype(F[0],z)
C={'F1':('1_稜線草原_五岳.png','稜線草原','一出霧就是阿蘇五岳和破火山口'),'F2':('2_起霧的彎道.png','起霧的彎道','跟著前車尾燈，對向車從霧裡慢慢出現'),'F3':('3_車內視角_草原.png','車內視角','對著五岳下坡，前面就是大觀峰'),'F4':('4_大觀峰停車場.png','大觀峰停車場','停進黃框；巴士旁邊有人，慢慢開'),
 'P5':('5_山腳牧場_乳牛.png','山腳的牧場：乳牛','離機場比較近、還沒上坡的地方'),'P6':('6_稜線_赤牛.png','稜線草原：赤牛','牛都在圍籬裡，會吃草、甩尾、看車'),'P7':('7_車內_牧場.png','車內看牧場','兩邊圍籬裡都是乳牛'),'P8':('8_稜線_自行車.png','稜線上的自行車','留 1 公尺以上再超過去')}
for src,(out,a,b) in[(k,C[k]) for k in(sys.argv[2].split(',') if len(sys.argv)>2 else ['F1','F2','F3','F4'])]:
    i=Image.open(D+sys.argv[1]+'_'+src+'.png').convert('RGB');i=i.resize((1080,round(i.height*1080/i.width)));c=Image.new('RGB',(1080,150+i.height),(14,24,33));c.paste(i,(0,150));d=ImageDraw.Draw(c);d.text((36,14),a,font=font(66),fill=(255,255,255));d.text((38,94),b,font=font(36),fill=(255,210,31));c.save(O+out);print(O+out,c.size)
