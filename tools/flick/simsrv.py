# [1.8.1-FLICK] 模擬器旁邊的小伺服器：/shot 截螢幕、/rec 錄影開關、/info 存數據、/log 紀錄、/left 這個版本還有沒有時間、/done 做完
#   用法：python3 simsrv.py；目前的裝置和輸出資料夾寫在 /tmp/cur.txt（udid 資料夾 截止秒數）
import http.server,urllib.parse,subprocess,os,signal,threading,time
rec={'p':None};pool=threading.BoundedSemaphore(3);lock=threading.Lock()
def cur():return open('/tmp/cur.txt').read().split()
def safe(s):return ''.join(c for c in s if c.isalnum() or c in '_-+')
def conv(p):
    with pool:   # PNG 太大：轉成 JPEG（品質 95，誤差約 ±1～2 階，比閃爍小很多）
        subprocess.run(['sips','-s','format','jpeg','-s','formatOptions','95',p,'--out',p[:-4]+'.jpg'],capture_output=True);os.remove(p)
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        u=urllib.parse.urlparse(self.path);q={k:v[0] for k,v in urllib.parse.parse_qs(u.query).items()};udid,out,end=cur();r='ok'
        try:
            if u.path=='/shot':
                d=f"{out}/frames/{safe(q.get('d','x'))}";os.makedirs(d,exist_ok=True);p=f"{d}/{safe(q.get('n','x'))}.png"
                x=subprocess.run(['xcrun','simctl','io',udid,'screenshot',p],capture_output=True,text=True)
                if x.returncode or not os.path.exists(p):r='ERR '+x.stderr[-120:]
                else:threading.Thread(target=conv,args=(p,)).start()
            elif u.path=='/rec':
                if q.get('on')=='1':
                    os.makedirs(out+'/video',exist_ok=True);rec['p']=subprocess.Popen(['xcrun','simctl','io',udid,'recordVideo','--codec=h264','--force',f"{out}/video/{safe(q.get('n','v'))}.mp4"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                elif rec['p']:rec['p'].send_signal(signal.SIGINT);rec['p'].wait(150);rec['p']=None
            elif u.path=='/info':
                d=f"{out}/info";os.makedirs(d,exist_ok=True);open(f"{d}/{safe(q.get('d','x'))}.json",'w').write(q.get('j','{}'))
            elif u.path=='/left':r='1' if time.time()<float(end) else '0'
            elif u.path=='/log':
                with lock:open(f'{out}/log.txt','a').write(time.strftime('%H:%M:%S ')+q.get('m','')+'\n')
            elif u.path=='/done':open(f'{out}/DONE','w').write('1')
        except Exception as e:r='ERR '+str(e)[:120]
        self.send_response(200);self.send_header('Access-Control-Allow-Origin','*');self.end_headers();self.wfile.write(r.encode())
    def log_message(self,*a):pass
class S(http.server.ThreadingHTTPServer):request_queue_size=64
S(('127.0.0.1',8765),H).serve_forever()
