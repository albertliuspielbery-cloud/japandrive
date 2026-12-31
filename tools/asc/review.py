# 只讀：查「解鎖完整版」內購的優惠代碼設定。只用 GET；內容加密後才印（這個專案的執行紀錄是公開的），不改任何東西
import os,time,json,base64,urllib.request,urllib.error,jwt
from cryptography.hazmat.primitives import serialization,hashes
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.fernet import Fernet
PUB=open(os.path.join(os.path.dirname(__file__),'oc_pub.pem'),'rb').read()
def tok():
    n=int(time.time());return jwt.encode({'iss':os.environ['ASC_ISSUER_ID'],'iat':n,'exp':n+600,'aud':'appstoreconnect-v1'},os.environ['ASC_KEY_P8'],algorithm='ES256',headers={'kid':os.environ['ASC_KEY_ID']})
def get(p):
    r=urllib.request.Request('https://api.appstoreconnect.apple.com'+p,headers={'Authorization':'Bearer '+tok()},method='GET')
    try:
        with urllib.request.urlopen(r,timeout=60) as f:return json.load(f)
    except urllib.error.HTTPError as e:return{'http':e.code,'body':e.read().decode(errors='replace')[:800]}
out={};iap='6825171294'
o=get(f'/v2/inAppPurchases/{iap}/offerCodes?limit=200');out['offers']=o
for d in o.get('data',[]):
    i=d['id'];out[i]={'custom':get(f'/v1/inAppPurchaseOfferCodes/{i}/customCodes?limit=200'),'one':get(f'/v1/inAppPurchaseOfferCodes/{i}/oneTimeUseCodes?limit=200'),'price':get(f'/v1/inAppPurchaseOfferCodes/{i}/prices?include=territory,pricePoint&limit=200')}
k=Fernet.generate_key();c=Fernet(k).encrypt(json.dumps(out,ensure_ascii=False).encode())
e=serialization.load_pem_public_key(PUB).encrypt(k,padding.OAEP(padding.MGF1(hashes.SHA256()),hashes.SHA256(),None))
print('OCK '+base64.b64encode(e).decode());s=c.decode()
for n in range(0,len(s),900):print('OCD '+s[n:n+900])
