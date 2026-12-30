#!/usr/bin/env python3
"""App Store Connect 送審前的資料：讀目前狀態（MODE=read）或填好（MODE=fill）。
只碰：審查備註、年齡分級裡還沒回答的題目（AGE 指定的那幾題）、這個版本要用的建置版本。
不會送審，也不碰 reviewSubmissions。這個 repo 是公開的，紀錄也是公開的：聯絡人姓名、電話、email、金鑰一律不印，只印「有填／沒填」。"""
import hashlib,json,os,sys,time,urllib.request,urllib.error
import jwt
B='https://api.appstoreconnect.apple.com'
def tok():
    n=int(time.time())
    return jwt.encode({'iss':os.environ['ASC_ISSUER_ID'],'iat':n,'exp':n+900,'aud':'appstoreconnect-v1'},os.environ['ASC_KEY_P8'],algorithm='ES256',headers={'kid':os.environ['ASC_KEY_ID'],'typ':'JWT'})
T=tok()
def call(m,p,body=None,ok404=False):
    r=urllib.request.Request(B+p,method=m,data=json.dumps(body).encode() if body is not None else None,headers={'Authorization':'Bearer '+T,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r,timeout=60) as f:
            s=f.read();return json.loads(s) if s else {}
    except urllib.error.HTTPError as e:
        if ok404 and e.code==404:return None
        try:d=[(x.get('code'),x.get('detail'),(x.get('source') or {}).get('pointer')) for x in json.load(e).get('errors',[])]
        except Exception:d='?'
        raise SystemExit(f'::error::{m} {p.split("?")[0]} → {e.code} {d}')
OUT=[]
def say(*a):
    s=' '.join(str(x) for x in a);OUT.append(s);print(s)
def main():
    mode=os.environ.get('MODE','read');ver=os.environ['APP_VERSION'];bid=os.environ['BUNDLE_ID']
    app=call('GET',f'/v1/apps?filter[bundleId]={bid}')['data'][0]['id']
    vs=[v for v in call('GET',f'/v1/apps/{app}/appStoreVersions?filter[platform]=IOS&limit=10')['data']]
    say('版本：',', '.join(f"{v['attributes']['versionString']}={v['attributes'].get('appVersionState') or v['attributes'].get('appStoreState')}" for v in vs))
    v=next((x for x in vs if x['attributes']['versionString']==ver),None)
    if not v and mode=='read':   # 剛傳上 TestFlight、還沒建立商店版本時：只列建置
        for b in call('GET',f'/v1/builds?filter[app]={app}&filter[preReleaseVersion.version]={ver}&sort=-uploadedDate&limit=5')['data']:
            q=b['attributes'];say('建置',q['version'],q['processingState'],'過期' if q['expired'] else '','加密聲明',q.get('usesNonExemptEncryption'),q['uploadedDate'])
        for b in call('GET',f'/v1/builds?filter[app]={app}&sort=-uploadedDate&limit=3')['data']:
            q=b['attributes'];say('最近的建置',q['version'],q['processingState'],q['uploadedDate'])
        try:   # 傳上去但還沒出現在建置清單：看上傳紀錄的狀態和錯誤
            for u in (call('GET',f'/v1/apps/{app}/buildUploads?limit=5&filter[cfBundleShortVersionString]={ver}',ok404=True) or {}).get('data',[]):
                q=u['attributes'];t=q.get('state') or {};say('上傳紀錄',q.get('cfBundleShortVersionString'),q.get('cfBundleVersion'),t.get('state'),[e.get('code') or e.get('description') for e in (t.get('errors') or [])],[e.get('code') or e.get('description') for e in (t.get('warnings') or [])],q.get('uploadedDate') or q.get('createdDate'))
        except SystemExit as e:say('上傳紀錄讀不到',e)
        say(f'商店還沒有版本 {ver}（上架資料還沒傳）');return
    if not v:raise SystemExit(f'::error::找不到版本 {ver}')
    a=v['attributes'];vid=v['id'];say('發行方式',a.get('releaseType'),'｜版權',a.get('copyright'))
    st=a.get('appVersionState') or a.get('appStoreState')
    # 建置版本
    bl=call('GET',f'/v1/builds?filter[app]={app}&filter[preReleaseVersion.version]={ver}&sort=-uploadedDate&limit=5')['data']
    for b in bl:
        q=b['attributes'];say('建置',q['version'],q['processingState'],'過期' if q['expired'] else '','加密聲明',q.get('usesNonExemptEncryption'),q['uploadedDate'])
    cur=call('GET',f'/v1/appStoreVersions/{vid}/build',ok404=True);cur=(cur or {}).get('data')
    say('目前選的建置：',cur['attributes']['version'] if cur else '還沒選')
    # 審查資料
    rd=call('GET',f'/v1/appStoreVersions/{vid}/appStoreReviewDetail',ok404=True);rd=(rd or {}).get('data');ra=(rd or {}).get('attributes',{})
    say('審查聯絡人：',{k:('有填' if ra.get(k) else '沒填') for k in('contactFirstName','contactLastName','contactPhone','contactEmail')},'需要示範帳號',ra.get('demoAccountRequired'),'備註字數',len(ra.get('notes') or ''))
    # 年齡分級
    infos=call('GET',f'/v1/apps/{app}/appInfos')['data'];ed=[i for i in infos if (i['attributes'].get('state') or i['attributes'].get('appStoreState')) not in('READY_FOR_DISTRIBUTION','READY_FOR_SALE','REPLACED_WITH_NEW_INFO')]
    say('App 資訊：',[(i['attributes'].get('state') or i['attributes'].get('appStoreState'),i['attributes'].get('appStoreAgeRating')) for i in infos])
    ag=call('GET',f"/v1/appInfos/{(ed or infos)[0]['id']}/ageRatingDeclaration")['data'];aa=ag['attributes']
    say('年齡分級：',json.dumps(aa,ensure_ascii=False,sort_keys=True));say('還沒回答：',sorted(k for k,x in aa.items() if x is None))
    # 內購
    for i in call('GET',f'/v1/apps/{app}/inAppPurchasesV2?limit=10')['data']:say('內購',i['attributes']['productId'],i['attributes']['state'])
    for l in call('GET',f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')['data']:
        q=l['attributes'];say(q['locale'],{k:len(q.get(k) or '') for k in('description','keywords','whatsNew','promotionalText')},'支援網址','有' if q.get('supportUrl') else '沒有')
        # 商店截圖：順序、檔名、處理狀態，並用 MD5 跟 appstore/screenshots 的檔案對（傳到一半重試時順序可能亂掉）
        for s in call('GET',f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets?include=appScreenshots&limit=20").get('data',[]):
            sh=call('GET',f"/v1/appScreenshotSets/{s['id']}/appScreenshots?limit=20")['data'];dr=os.path.join('appstore','screenshots',q['locale']);want=sorted(f for f in os.listdir(dr) if f.endswith('.png')) if os.path.isdir(dr) else []
            md=[hashlib.md5(open(os.path.join(dr,f),'rb').read()).hexdigest() for f in want];got=[x['attributes'] for x in sh]
            say('截圖',q['locale'],s['attributes']['screenshotDisplayType'],len(got),'張','順序和內容都對' if [g.get('sourceFileChecksum') for g in got]==md else '跟檔案不一樣',[(g.get('fileName'),(g.get('assetDeliveryState') or {}).get('state')) for g in got])
    sub=call('GET',f'/v1/reviewSubmissions?filter[app]={app}&filter[platform]=IOS&limit=5')['data'];say('送審紀錄：',[x['attributes']['state'] for x in sub])
    if mode!='fill':return
    if st!='PREPARE_FOR_SUBMISSION':raise SystemExit(f'::error::版本 {ver} 狀態是 {st}，不動')
    say('—— 開始填 ——')
    notes=open('appstore/review/notes.txt',encoding='utf8').read().strip()
    if len(notes)>4000:raise SystemExit('::error::審查備註超過 4000 字')
    if not rd:raise SystemExit('::error::這個版本沒有審查資料（聯絡人要本人在網頁填）')
    if (ra.get('notes') or '').strip()!=notes:call('PATCH',f"/v1/appStoreReviewDetails/{rd['id']}",{'data':{'type':'appStoreReviewDetails','id':rd['id'],'attributes':{'notes':notes}}})
    n2=(call('GET',f'/v1/appStoreVersions/{vid}/appStoreReviewDetail')['data']['attributes'].get('notes') or '').strip();say('審查備註：','一致' if n2==notes else '不一致',len(n2),'字')
    want=json.loads(os.environ.get('AGE') or '{}');bad=[k for k in want if k not in aa]
    if bad:raise SystemExit(f'::error::年齡分級沒有這幾題：{bad}')
    todo={k:x for k,x in want.items() if aa[k] is None}   # 只答還沒回答的，不改以前的答案
    if todo:call('PATCH',f"/v1/ageRatingDeclarations/{ag['id']}",{'data':{'type':'ageRatingDeclarations','id':ag['id'],'attributes':todo}})
    a2=call('GET',f"/v1/appInfos/{(ed or infos)[0]['id']}/ageRatingDeclaration")['data']['attributes'];say('年齡分級填了：',todo,'；還沒回答：',sorted(k for k,x in a2.items() if x is None),'；其他答案有變：',[k for k in aa if k not in todo and aa[k]!=a2.get(k)])
    ok=[b for b in bl if b['attributes']['processingState']=='VALID' and not b['attributes']['expired']]
    if not ok:raise SystemExit('::error::還沒有處理好的建置版本')
    if not cur or cur['id']!=ok[0]['id']:call('PATCH',f'/v1/appStoreVersions/{vid}/relationships/build',{'data':{'type':'builds','id':ok[0]['id']}})
    c2=call('GET',f'/v1/appStoreVersions/{vid}/build')['data'];say('選好的建置：',c2['attributes']['version'],c2['attributes']['uploadedDate'])
try:main()
finally:
    t='%0A'.join(s.replace('%','%25') for s in OUT);print('::notice title=送審資料::'+t[:3900])
