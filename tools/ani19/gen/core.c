// [1.9-ANI] 動物模型產生器的核心（只在做模型時用，不進 App）：距離場、減面、預覽用的軟體繪圖
// 編譯：gcc -O3 -march=native -ffast-math -shared -fPIC -fopenmp core.c -o 暫存/core.so -lm
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef double D;
#define MAXS 24
// 一個零件：type 0 兩端圓的錐桿、1 橢球、2 放樣（沿軸線的截面）；op 0 合併 1 挖掉；mir 1＝左右對稱
typedef struct{int type,op,mir,n;D k,pad;D a[3],b[3],ra,rb,sx,sz;D rot[9];D ox,oy,oz,ca,sa;D st[MAXS][7];}Prim;
static inline D mix(D a,D b,D t){return a+(b-a)*t;}
static D rcone(const D*p,const Prim*q){D sx=q->sx;D px=p[0]/sx-q->a[0]/sx,py=p[1]-q->a[1],pz=p[2]-q->a[2];D bx=(q->b[0]-q->a[0])/sx,by=q->b[1]-q->a[1],bz=q->b[2]-q->a[2];
 D l2=bx*bx+by*by+bz*bz,rr=q->ra-q->rb,a2=l2-rr*rr;D m=sx<1?sx:1;if(l2<1e-12||a2<=0){D d=sqrt(px*px+py*py+pz*pz)-q->ra;return d*m;}D il2=1./l2;
 D y=px*bx+py*by+pz*bz,z=y-l2;D cx=px*l2-bx*y,cy=py*l2-by*y,cz=pz*l2-bz*y,x2=cx*cx+cy*cy+cz*cz,y2=y*y*l2,z2=z*z*l2;D k=(rr>0?1:rr<0?-1:0)*rr*rr*x2;D d;
 if((z>0?1:-1)*a2*z2>k)d=sqrt(x2+z2)*il2-q->rb;else if((y>0?1:-1)*a2*y2<k)d=sqrt(x2+y2)*il2-q->ra;else d=(sqrt(x2*a2*il2)+y*rr)*il2-q->ra;return d*m;}
static D ellip(const D*p,const Prim*q){D x=p[0]-q->a[0],y=p[1]-q->a[1],z=p[2]-q->a[2];const D*R=q->rot;D u=R[0]*x+R[1]*y+R[2]*z,v=R[3]*x+R[4]*y+R[5]*z,w=R[6]*x+R[7]*y+R[8]*z;
 D a=u/q->b[0],b=v/q->b[1],c=w/q->b[2];D k0=sqrt(a*a+b*b+c*c),a2=a/q->b[0],b2=b/q->b[1],c2=c/q->b[2],k1=sqrt(a2*a2+b2*b2+c2*c2);if(k1<1e-9){D m=q->b[0]<q->b[1]?q->b[0]:q->b[1];if(q->b[2]<m)m=q->b[2];return -m;}return k0*(k0-1)/k1;}
static inline D cr(D p0,D p1,D p2,D p3,D t0,D t1,D t2,D t3,D t){ // 不等距的 Catmull-Rom（斜率限幅，不會過頭）
 D h=t2-t1,d1=(p2-p1)/h,m1=t1>t0?((p1-p0)/(t1-t0)*h+d1*(t1-t0))/(t2-t0):d1,m2=t3>t2?(d1*(t3-t2)+(p3-p2)/(t3-t2)*h)/(t3-t1):d1;
 if(t1>t0&&(p1-p0)*(p2-p1)<=0)m1=0;if(t3>t2&&(p3-p2)*(p2-p1)<=0)m2=0;D s=(t-t1)/h,s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*p1+(s3-2*s2+s)*h*m1+(-2*s3+3*s2)*p2+(s3-s2)*h*m2;}
// 截面：t, 頂, 底, 最寬處的高度, 半寬, 上半指數, 下半指數
static D loft(const D*p,const Prim*q){D Y=p[1]-q->oy,Z=p[2]-q->oz;D t=Z*q->ca+Y*q->sa,h=-Z*q->sa+Y*q->ca;int n=q->n;const D(*S)[7]=q->st;D t0=S[0][0],t1=S[n-1][0];D tc=t<t0?t0:t>t1?t1:t;int i=0;while(i<n-2&&tc>S[i+1][0])i++;
 int i0=i>0?i-1:i,i3=i+2<n?i+2:i+1;D v[7];for(int c=1;c<7;c++)v[c]=cr(S[i0][c],S[i][c],S[i+1][c],S[i3][c],S[i0][0],S[i][0],S[i+1][0],S[i3][0],tc);
 D x=fabs(p[0]-q->ox),dy=h-v[3],hh=dy>0?v[1]-v[3]:v[3]-v[2],w=v[4],e=dy>0?v[5]:v[6];if(hh<1e-4)hh=1e-4;if(w<1e-4)w=1e-4;D u=x/w,z=fabs(dy)/hh;D s=pow(pow(u,e)+pow(z,e),1./e);D r=sqrt(x*x+dy*dy),d;D mn=w<hh?w:hh;if(s<1e-5)d=-mn;else{d=r*(1-1/s);if(s<1&&d<-mn)d=-mn;}
 if(t<t0||t>t1){D e2=t<t0?t0-t:t-t1;d=d>0?sqrt(d*d+e2*e2):e2;}return d;}
static D pd(const D*p,const Prim*q){D P[3]={p[0],p[1],p[2]};if(q->mir)P[0]=fabs(P[0]);D d=q->type==0?rcone(P,q):q->type==1?ellip(P,q):loft(P,q);return d-q->pad;}
static D eval(const D*p,const Prim*q,int n,D*out){D d=1e9;for(int i=0;i<n;i++){D e=pd(p,q+i);if(out)out[i]=e;D k=q[i].k;if(q[i].op==0){if(d>1e8)d=e;else if(k<=0)d=d<e?d:e;else{D h=k-fabs(d-e);if(h<0)h=0;h/=k;d=(d<e?d:e)-h*h*k*.25;}}
  else{e=-e;if(k<=0)d=d>e?d:e;else{D h=k-fabs(d-e);if(h<0)h=0;h/=k;d=(d>e?d:e)+h*h*k*.25;}}}return d;}
int prim_size(){return sizeof(Prim);}
void sdf_grid(const Prim*q,int n,const D*o,D v,int nx,int ny,int nz,float*out){
#pragma omp parallel for schedule(dynamic,2)
 for(int i=0;i<nx;i++)for(int j=0;j<ny;j++)for(int k=0;k<nz;k++){D p[3]={o[0]+i*v,o[1]+j*v,o[2]+k*v};out[((size_t)i*ny+j)*nz+k]=(float)eval(p,q,n,0);}}
void sdf_pts(const Prim*q,int n,const D*P,int m,D*d,D*each){
#pragma omp parallel for schedule(static,256)
 for(int i=0;i<m;i++)d[i]=eval(P+3*i,q,n,each?each+(size_t)i*n:0);}
/* ---------- 減面：一次收掉一條邊（收到其中一個頂點上，所以粗的版本用的是細的版本的頂點） ---------- */
typedef struct{D c;int a,b,va,vb;}H;
static H*hp;static int hn,hc;static void hpush(H h){if(hn==hc){hc=hc?hc*2:65536;hp=realloc(hp,hc*sizeof(H));}int i=hn++;while(i){int p=(i-1)/2;if(hp[p].c<=h.c)break;hp[i]=hp[p];i=p;}hp[i]=h;}
static H hpop(){H r=hp[0],l=hp[--hn];int i=0;for(;;){int c=2*i+1;if(c>=hn)break;if(c+1<hn&&hp[c+1].c<hp[c].c)c++;if(hp[c].c>=l.c)break;hp[i]=hp[c];i=c;}hp[i]=l;return r;}
static D qev(const D*q,const D*p){D x=p[0],y=p[1],z=p[2];return q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9];}
// V 頂點、F 三角形（會改）、W 每個頂點的重要度、C 每個頂點的顏色（差很多就不收）、targets 由大到小；outF 依序放每一級的三角形，outN 每一級幾個
int decimate(const D*V,int nv,int*F,int nf,const D*W,const D*C,const int*tg,int nt,int*outF,int*outN){
 D*Q=calloc(nv*10,sizeof(D));int*ver=calloc(nv,sizeof(int));int**adj=calloc(nv,sizeof(int*));int*an=calloc(nv,sizeof(int)),*ac=calloc(nv,sizeof(int));char*dead=calloc(nf,1);hn=0;
 #define ADD(v,f) {if(an[v]==ac[v]){ac[v]=ac[v]?ac[v]*2:8;adj[v]=realloc(adj[v],ac[v]*sizeof(int));}adj[v][an[v]++]=f;}
 for(int f=0;f<nf;f++){int*t=F+3*f;const D*a=V+3*t[0],*b=V+3*t[1],*c=V+3*t[2];D u[3],v[3],n[3];for(int i=0;i<3;i++){u[i]=b[i]-a[i];v[i]=c[i]-a[i];}n[0]=u[1]*v[2]-u[2]*v[1];n[1]=u[2]*v[0]-u[0]*v[2];n[2]=u[0]*v[1]-u[1]*v[0];D l=sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);if(l>1e-15){n[0]/=l;n[1]/=l;n[2]/=l;}D d=-(n[0]*a[0]+n[1]*a[1]+n[2]*a[2]),ar=l*.5;
  D q[10]={n[0]*n[0],n[0]*n[1],n[0]*n[2],n[0]*d,n[1]*n[1],n[1]*n[2],n[1]*d,n[2]*n[2],n[2]*d,d*d};for(int i=0;i<3;i++){for(int j=0;j<10;j++)Q[t[i]*10+j]+=q[j]*ar;ADD(t[i],f)}}
 #define COST(A,B) ({D qq[10];for(int j=0;j<10;j++)qq[j]=Q[(A)*10+j]+Q[(B)*10+j];const D*pa=V+3*(A),*pb=V+3*(B);D e2=(pa[0]-pb[0])*(pa[0]-pb[0])+(pa[1]-pb[1])*(pa[1]-pb[1])+(pa[2]-pb[2])*(pa[2]-pb[2]);D cc=0;for(int j=0;j<3;j++){D x=C[3*(A)+j]-C[3*(B)+j];cc+=x*x;}(qev(qq,pb)+e2*e2*.0015+cc*e2*W[(A)+nv])*W[A]*W[A];})
 #define PUSH(A,B) {H h={COST(A,B),A,B,ver[A],ver[B]};hpush(h);}
 for(int f=0;f<nf;f++)for(int i=0;i<3;i++){int a=F[3*f+i],b=F[3*f+(i+1)%3];PUSH(a,b)}
 int live=nf,lv=0,pos=0,relax=0;
 for(int f=0;f<nf;f++){int*t=F+3*f;if(t[0]==t[1]||t[1]==t[2]||t[0]==t[2]){dead[f]=1;live--;}}
 while(lv<nt){if(!hn&&live>tg[lv]&&relax<3){relax++;for(int f=0;f<nf;f++)if(!dead[f])for(int i=0;i<3;i++){int a=F[3*f+i],b=F[3*f+(i+1)%3];if(a!=b){PUSH(a,b)PUSH(b,a)}}}
  while(lv<nt&&(live<=tg[lv]||!hn)){int c=0;for(int f=0;f<nf;f++)if(!dead[f]){outF[pos++]=F[3*f];outF[pos++]=F[3*f+1];outF[pos++]=F[3*f+2];c++;}outN[lv++]=c;}if(lv>=nt||!hn)break;
  H h=hpop();int a=h.a,b=h.b;if(ver[a]!=h.va||ver[b]!=h.vb||an[a]<0||an[b]<0)continue;
  // 收 a → b：翻面檢查＋共用鄰居不超過 2（保持是好的曲面）
  int ok=1,com=0,nb[256],nn=0;int sh=0;for(int i=0;i<an[a]&&ok;i++){int f=adj[a][i];if(dead[f])continue;int*t=F+3*f;int hasb=t[0]==b||t[1]==b||t[2]==b;for(int j=0;j<3;j++)if(t[j]!=a&&t[j]!=b){int s=0;for(int k=0;k<nn;k++)if(nb[k]==t[j])s=1;if(!s&&nn<256)nb[nn++]=t[j];}if(hasb){sh++;continue;}
   D p[3][3],o[3][3];for(int j=0;j<3;j++){const D*x=V+3*t[j],*y=t[j]==a?V+3*b:x;for(int k=0;k<3;k++){o[j][k]=x[k];p[j][k]=y[k];}}D u[3],v[3],n1[3],n2[3];for(int k=0;k<3;k++){u[k]=o[1][k]-o[0][k];v[k]=o[2][k]-o[0][k];}n1[0]=u[1]*v[2]-u[2]*v[1];n1[1]=u[2]*v[0]-u[0]*v[2];n1[2]=u[0]*v[1]-u[1]*v[0];
   for(int k=0;k<3;k++){u[k]=p[1][k]-p[0][k];v[k]=p[2][k]-p[0][k];}n2[0]=u[1]*v[2]-u[2]*v[1];n2[1]=u[2]*v[0]-u[0]*v[2];n2[2]=u[0]*v[1]-u[1]*v[0];D l1=sqrt(n1[0]*n1[0]+n1[1]*n1[1]+n1[2]*n1[2]),l2=sqrt(n2[0]*n2[0]+n2[1]*n2[1]+n2[2]*n2[2]);if(l2<1e-12||(n1[0]*n2[0]+n1[1]*n2[1]+n1[2]*n2[2])<(relax>1?-.6:relax?-.1:.25)*l1*l2)ok=0;}
  if(!ok)continue;for(int i=0;i<nn;i++){int hit=0;for(int j=0;j<an[b]&&!hit;j++){int f=adj[b][j];if(dead[f])continue;int*t=F+3*f;if(t[0]==nb[i]||t[1]==nb[i]||t[2]==nb[i])hit=1;}com+=hit;}if(com>2||sh==0)continue;
  for(int j=0;j<10;j++)Q[b*10+j]+=Q[a*10+j];
  for(int i=0;i<an[a];i++){int f=adj[a][i];if(dead[f])continue;int*t=F+3*f;if(t[0]==b||t[1]==b||t[2]==b){dead[f]=1;live--;continue;}for(int j=0;j<3;j++)if(t[j]==a)t[j]=b;ADD(b,f)}
  an[a]=-1;ver[a]++;ver[b]++;{int m=0;for(int i=0;i<an[b];i++)if(!dead[adj[b][i]])adj[b][m++]=adj[b][i];an[b]=m;}
  nn=0;for(int i=0;i<an[b];i++){int*t=F+3*adj[b][i];for(int j=0;j<3;j++)if(t[j]!=b){int s=0;for(int k=0;k<nn;k++)if(nb[k]==t[j])s=1;if(!s&&nn<256)nb[nn++]=t[j];}}for(int i=0;i<nn;i++){PUSH(nb[i],b)PUSH(b,nb[i])}}
 for(int i=0;i<nv;i++)free(adj[i]);free(adj);free(an);free(ac);free(Q);free(ver);free(dead);return pos/3;}
/* ---------- 預覽：軟體繪圖（只算每個像素是哪個三角形、哪個位置） ---------- */
void raster(const D*S,const int*F,int nf,int W,int Hh,float*zb,int*id,float*ba){ // S＝螢幕 x,y＋1/w
 for(int f=0;f<nf;f++){const D*a=S+3*F[3*f],*b=S+3*F[3*f+1],*c=S+3*F[3*f+2];if(a[2]<=0||b[2]<=0||c[2]<=0)continue;D ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabs(ar)<1e-9)continue;D x0=fmin(a[0],fmin(b[0],c[0])),x1=fmax(a[0],fmax(b[0],c[0])),y0=fmin(a[1],fmin(b[1],c[1])),y1=fmax(a[1],fmax(b[1],c[1]));
  int X0=x0<0?0:(int)x0,X1=x1>W-1?W-1:(int)x1+1,Y0=y0<0?0:(int)y0,Y1=y1>Hh-1?Hh-1:(int)y1+1;if(X1>W-1)X1=W-1;if(Y1>Hh-1)Y1=Hh-1;for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){D px=x+.5,py=y+.5;D u=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/ar,v=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/ar,w=1-u-v;if(u<0||v<0||w<0)continue;
   D z=u*a[2]+v*b[2]+w*c[2];size_t i=(size_t)y*W+x;if(z>zb[i]){zb[i]=z;id[i]=f*2+(ar>0);ba[2*i]=u*a[2]/z;ba[2*i+1]=v*b[2]/z;}}}}
