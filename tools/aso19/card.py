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
for src,out,a,b in[('F1','1_稜線草原_五岳.png','稜線草原','一出霧就是阿蘇五岳和破火山口，極高畫質'),('F2','2_起霧的彎道.png','起霧的彎道','近光燈＋霧燈，極高畫質'),('F3','3_車內視角_草原.png','車內視角','對著五岳下坡，前面就是大觀峰，極高畫質'),('F4','4_大觀峰停車場.png','大觀峰停車場','停進黃框；巴士旁邊有人，慢慢開。極高畫質')]:
    i=Image.open(D+sys.argv[1]+'_'+src+'.png').convert('RGB');i=i.resize((1080,round(i.height*1080/i.width)));c=Image.new('RGB',(1080,150+i.height),(14,24,33));c.paste(i,(0,150));d=ImageDraw.Draw(c);d.text((36,14),a,font=font(66),fill=(255,255,255));d.text((38,94),b,font=font(36),fill=(255,210,31));c.save(O+out);print(O+out,c.size)
