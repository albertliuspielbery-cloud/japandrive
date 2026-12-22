# [1.6.1-HKV] 改前／改後對照圖（直式 ≤1080×1920，繁中）：python3 tools/hkv/compose.py <raw 資料夾> <輸出資料夾>
import sys,os
from PIL import Image,ImageDraw,ImageFont
RAW=sys.argv[1];OUT=sys.argv[2];os.makedirs(OUT,exist_ok=True)
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def F(sz,b=True):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if b else 'NotoSansCJK-Regular.ttc'),sz,index=2)
def pair(pre,post,title,notes,out,crop=None):
    A=Image.open(os.path.join(RAW,pre)).convert('RGB');B=Image.open(os.path.join(RAW,post)).convert('RGB')
    if crop:A=A.crop(crop);B=B.crop(crop)
    W=520;h=int(A.height*W/A.width);A=A.resize((W,h),Image.LANCZOS);B=B.resize((W,h),Image.LANCZOS)
    top=150;H=top+h+40+len(notes)*46+30;H=min(H,1920)
    C=Image.new('RGB',(1080,H),(246,244,240));d=ImageDraw.Draw(C)
    d.text((540,22),title,font=F(40),fill=(30,30,30),anchor='ma')
    for x,lab,col in[(13,'改前',(120,120,120)),(547,'改後',(196,60,40))]:
        d.rounded_rectangle((x,86,x+W,136),10,fill=col);d.text((x+W//2,111),lab,font=F(32),fill=(255,255,255),anchor='mm')
    C.paste(A,(13,top));C.paste(B,(547,top))
    y=top+h+24
    for n in notes:d.text((30,y),n,font=F(28,False),fill=(40,40,40));y+=46
    C.save(os.path.join(OUT,out),optimize=True);print(out,C.size)
T=sys.argv[3] if len(sys.argv)>3 else 'v'
pair('pre_on_c1.png',T+'_on_c1.png','箱根湯本・出發後 90 m（追尾視角）',
 ['・方塊公寓和大片沙色空地 → 連續的和風店屋、溫泉旅館','・加人行道、路緣石、導盲磚、側溝蓋，右側電線桿與電線','・招牌字都是原創的一般名詞（沒有店名、品牌）'],'1_追尾視角_改前改後.png')
pair('pre_on_k1.png',T+'_on_k1.png','箱根湯本・出發後 90 m（車內視角）',
 ['・兩側店屋貼著人行道，路口號誌、標誌都沒被擋','・後面第二排住宅和杉林，遠看是山腳的溫泉小鎮'],'2_車內視角_改前改後.png')
pair('pre_on_c2.png',T+'_on_c2.png','箱根湯本・第一個路口前（追尾視角）',
 ['・路口前 26 m 不放電線桿，號誌看得清楚','・路口與店家入口不蓋房子、不鋪人行道'],'3_路口前_改前改後.png')
pair('pre_on_top.png',T+'_on_top.png','箱根湯本・俯瞰（出發到第一個路口）',
 ['・護欄管後面 3.95～6.3 m 是人行道，車開不到；房子都在牆後','・高畫質以上才有後面的第二排住宅和杉林'],'4_俯瞰_改前改後.png')
pair('pre_off_c1.png',T+'_off_c1.png','標準畫質・出發後 90 m（追尾視角）',
 ['・標準畫質：店屋、人行道、電線桿一樣有','・省掉第二排住宅、杉林、店頭商品（效能）'],'5_標準畫質_改前改後.png')
