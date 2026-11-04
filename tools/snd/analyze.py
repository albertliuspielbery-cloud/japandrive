# 引擎聲錄音分析：基頻、頻譜重心、RMS、音色距離，畫 12 列頻譜對照圖、合成手機聽的 m4a
# 用法：python3 tools/snd/analyze.py <錄音資料夾> [對照資料夾(改前)]
import sys, os, json, subprocess, numpy as np
from scipy import signal
D=sys.argv[1]; REF=sys.argv[2] if len(sys.argv)>2 else None
CARS=['kei','yaris','fit','aqua','prius','forester','freed','sienta','noah','serena','alphard','hiace']
NAME={'kei':'輕自動車','yaris':'小型休旅','fit':'小型掀背','aqua':'小型油電掀背','prius':'油電轎車','forester':'常時四驅休旅',
 'freed':'小型保母車 6–7人','sienta':'小型保母車 7人','noah':'中型保母車 7–8人','serena':'中型保母車 8人','alphard':'大型豪華保母車','hiace':'10人座廂型車'}
SR=44100
def load(d,c): return np.fromfile(os.path.join(d,c+'.f32'),dtype=np.float32).astype(np.float64)
def seg(x,a,b): return x[int(a*SR):int(b*SR)]
def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-9)
def band(x,lo,hi):
    sos=signal.butter(4,[lo,hi],btype='band',fs=SR,output='sos'); return signal.sosfilt(sos,x)
def centroid(x):
    f,P=signal.welch(x,SR,nperseg=4096); m=(f>=40)&(f<=8000); return float((f[m]*P[m]).sum()/P[m].sum())
def f0(x):
    # 自相關找週期（12–400 Hz），先低通 1.2 kHz
    sos=signal.butter(4,1200,fs=SR,output='sos'); y=signal.sosfilt(sos,x); y=y-y.mean()
    n=len(y); r=np.fft.irfft(np.abs(np.fft.rfft(y,2*n))**2)[:n]; r/=r[0]+1e-12
    lo,hi=int(SR/400),int(SR/12); k=lo+np.argmax(r[lo:hi])
    # 取最短的、高度接近最大值的週期（避免抓到倍數週期）
    best=r[k]
    for j in range(lo,hi):
        if r[j]>0.85*best and r[j]>=r[j-1] and r[j]>=r[j+1]: k=j;break
    return SR/k
EDGES=100*2**(np.arange(0,19)/3)  # 1/3 倍頻 100 Hz – 6.4 kHz
def bandvec(x):
    f,P=signal.welch(x,SR,nperseg=4096); v=[]
    for i in range(len(EDGES)-1):
        m=(f>=EDGES[i])&(f<EDGES[i+1]); v.append(10*np.log10(P[m].mean()+1e-14))
    v=np.array(v); return np.maximum(v, v.max()-50)
SEGS=[(0.2,0.95),(2.4,4.4),(4.8,6.4)]
def feats(d):
    out={}
    for c in CARS:
        x=load(d,c); o={}
        o['rms']=rms_db(x); o['rms_ph']=rms_db(band(x,250,4000)); o['rms_acc_ph']=rms_db(seg(band(x,250,4000),2.4,4.4))
        o['rms_idle']=rms_db(seg(x,.2,.95))
        o['cent']=centroid(x); o['cent_idle']=centroid(seg(x,.2,.95)); o['cent_acc']=centroid(seg(x,2.4,4.4))
        o['f0_idle']=f0(seg(x,.2,.95)); o['f0_acc']=f0(seg(x,3.9,4.4))
        ff,PP=signal.welch(seg(x,3.9,4.4),SR,nperseg=8192); mm=(ff>=100)&(ff<=3000); o['pk_acc']=float(ff[mm][np.argmax(PP[mm])])
        vs=[bandvec(seg(x,a,b)) for a,b in SEGS]; o['vec']=np.concatenate([v-v.mean() for v in vs])
        o['peak']=float(np.abs(x).max()); out[c]=o
    for c in CARS:
        ds=[(np.sqrt(np.mean((out[c]['vec']-out[k]['vec'])**2)),k) for k in CARS if k!=c]; ds.sort()
        out[c]['nn']=ds[0]
    return out
A=feats(D); B=feats(REF) if REF else None
tr=json.load(open(os.path.join(D,'trace.json')))
def rpm_at(c,t):
    r=[e for e in tr[c]['tr'] if isinstance(e,list)]; return min(r,key=lambda e:abs(e[0]-t))
lines=[]
hdr='| 車款 | 怠速轉速 | 60km/h 加速轉速 | 點火頻率 怠速/加速 | 加速主峰 | 頻譜重心 怠速/加速/全段 | RMS 全段 | 手機頻段 RMS(加速) | 最像的車（距離 dB） |'
lines.append(hdr); lines.append('|'+'---|'*9)
for c in CARS:
    o=A[c]; ri=rpm_at(c,.9); ra=rpm_at(c,4.4)
    s=f"| {NAME[c]}（{c}） | {ri[1]} | {ra[1]} | {ri[2]:.0f}/{ra[2]:.0f} Hz | {o['pk_acc']:.0f} Hz | {o['cent_idle']:.0f}/{o['cent_acc']:.0f}/{o['cent']:.0f} Hz | {o['rms']:.1f} dB | {o['rms_acc_ph']:.1f} dB | {NAME[o['nn'][1]]} {o['nn'][0]:.1f} |"
    lines.append(s)
def summ(F):
    nn=[F[c]['nn'][0] for c in CARS]; ph=[F[c]['rms_acc_ph'] for c in CARS]
    return min(nn),float(np.mean(nn)),max(ph)-min(ph)
sa=summ(A); lines.append('')
lines.append(f"改後：最近一對的音色距離 {sa[0]:.1f} dB、平均最近距離 {sa[1]:.1f} dB；手機頻段加速響度最大差 {sa[2]:.1f} dB")
if B:
    sb=summ(B); lines.append(f"改前：最近一對的音色距離 {sb[0]:.1f} dB、平均最近距離 {sb[1]:.1f} dB；手機頻段加速響度最大差 {sb[2]:.1f} dB")
    lines.append(''); lines.append('| 車款 | 改前 重心(加速) | 改後 重心(加速) | 改前 最像（距離） | 改後 最像（距離） |'); lines.append('|---|---|---|---|---|')
    for c in CARS:
        lines.append(f"| {NAME[c]} | {B[c]['cent_acc']:.0f} | {A[c]['cent_acc']:.0f} | {NAME[B[c]['nn'][1]]} {B[c]['nn'][0]:.1f} | {NAME[A[c]['nn'][1]]} {A[c]['nn'][0]:.1f} |")
txt='\n'.join(lines); print(txt); open(os.path.join(D,'table.md'),'w').write(txt+'\n')
json.dump({c:{k:(v if not isinstance(v,np.ndarray) else None) for k,v in A[c].items() if k!='vec'} for c in CARS},open(os.path.join(D,'feats.json'),'w'),ensure_ascii=False,default=str,indent=1)
# 頻譜對照圖
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
for p in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc']:
    if os.path.exists(p): fm.fontManager.addfont(p)
plt.rcParams['font.family']=['Noto Sans CJK JP','Noto Sans CJK TC','sans-serif']
fig,ax=plt.subplots(12,1,figsize=(11,22),sharex=True)
for i,c in enumerate(CARS):
    x=load(D,c); f,t,S=signal.spectrogram(x,SR,nperseg=2048,noverlap=1536)
    m=f<=3000; Z=10*np.log10(S[m]+1e-12); Z=np.maximum(Z,Z.max()-60)
    ax[i].pcolormesh(t,f[m],Z,shading='auto',cmap='magma'); ax[i].set_ylabel(NAME[c],rotation=0,ha='right',va='center',fontsize=11)
    ax[i].set_yticks([0,1000,2000,3000]); ax[i].set_yticklabels(['0','1k','2k','3k'],fontsize=7)
    for s in (1.0,4.5): ax[i].axvline(s,color='w',lw=.6,ls='--')
ax[0].set_title('各車引擎聲頻譜（0–3 kHz）：0–1 秒怠速、1–4.5 秒加速到 60 km/h、4.5 秒後鬆油門',fontsize=12)
ax[-1].set_xlabel('秒'); fig.tight_layout(); fig.savefig(os.path.join(D,'spectrogram.png'),dpi=110)
# 合併成一個 m4a：每台 0.5 秒空白隔開
gap=np.zeros(int(.5*SR)); allx=[]
for c in CARS:
    x=load(D,c); allx+= [x,gap]
y=np.concatenate(allx); y=y/max(1e-9,np.abs(y).max())*0.9
raw=os.path.join(D,'_all.f32'); y.astype(np.float32).tofile(raw)
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i',raw,'-c:a','aac','-b:a','160k',os.path.join(D,'all_cars.m4a')],check=True); os.remove(raw)
dur=6.5
with open(os.path.join(D,'order.txt'),'w') as fo:
    for i,c in enumerate(CARS): fo.write(f"{i+1:2d}. {i*(dur+.5):5.1f} 秒  {NAME[c]}（{c}）\n")
