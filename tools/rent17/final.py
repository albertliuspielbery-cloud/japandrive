# [1.7-RENT] 完成圖：實際遊戲截圖（780×1688）上面加一條繁中標題 → ≤1080×1920 直式
# 用法：python3 tools/rent17/final.py <截圖資料夾> <輸出資料夾>
import sys,os
from PIL import Image,ImageDraw,ImageFont
src,dst=sys.argv[1],sys.argv[2];os.makedirs(dst,exist_ok=True)
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=True):
    for n in(['NotoSansCJK-Bold.ttc','NotoSansCJKtc-Bold.otf'] if bold else ['NotoSansCJK-Regular.ttc']):
        p=os.path.join(FD,n)
        if os.path.exists(p):return ImageFont.truetype(p,sz,index=3 if p.endswith('.ttc') else 0)
    return ImageFont.load_default()
ITEMS=[('1_desk_wrong','1 櫃台','證件選錯：馬上說明，再選一次'),('1_desk_plan','1 櫃台','補償方案：沒有對錯，會影響結算'),
 ('2_walk_trap','2 繞車檢查（新手難度）','找到陷阱點：快門＋閃光，加分'),('2_walk_photos','2 繞車檢查','部位看過 ✓、照片列（拍到的傷）'),
 ('3_sign','2 繞車檢查','在車況確認表上簽名'),('4_cabin','3 車內確認','點左撥桿＝雨刷彩蛋'),('5_fuel','4 開一段＋加滿油','停到油槍旁＝開自助加油畫面'),
 ('6_check','5 還車：店員檢查','照車況確認表一項一項打勾'),('7_settle','5 還車結算（完美）','虛擬金額 ¥0，蓋「完美還車」章'),
 ('6_check_miss','5 還車：漏拍的舊傷','鏡頭轉過去：這道傷不在確認表上'),('7_settle_miss','5 還車結算（漏拍）','沒記錄的舊傷→NOC（模擬）'),
 ('1_desk_full','1 櫃台','選免責＋安心補償：什麼時候才不用付'),('4_ev_card','4 開一段（電動車）','不用加油：一張短卡，不扣分'),('2_walk_keitr','2 繞車檢查（輕卡車）','沒有的部位標出來，總數改成 9')]
for f,t,sub in ITEMS:
    p=os.path.join(src,f+'.png')
    if not os.path.exists(p):print('skip',f);continue
    im=Image.open(p).convert('RGB');W,H=im.size;top=150
    out=Image.new('RGB',(W,H+top),(17,26,36));out.paste(im,(0,top));d=ImageDraw.Draw(out)
    tt='租車到還車｜'+t;z=40
    while d.textlength(tt,font=font(z))>W-56:z-=1   # 標題太長就縮小，不會被切掉
    d.text((28,22),tt,font=font(z),fill=(255,209,0));z=30
    while d.textlength(sub,font=font(z,False))>W-56:z-=1
    d.text((28,86),sub,font=font(z,False),fill=(232,238,243))
    out.save(os.path.join(dst,'租車還車_'+f+'.png'));print('ok',f,out.size)
