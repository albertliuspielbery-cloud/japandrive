// 離線：畫出每個相機位置的可見三角形，評估剔除規則（省多少三角形、少掉多少畫面像素）
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <float.h>
typedef struct{float v[9];float n[3];}Tri;
static Tri*T;static int*mesh;static long N;static int W=390,H=844;static float*zb;static int*ib;
static double cam[3],R[3],U[3],F[3],f;
static int proj(const float*p,double*o){double x=p[0]-cam[0],y=p[1]-cam[1],z=p[2]-cam[2];o[0]=x*R[0]+y*R[1]+z*R[2];o[1]=x*U[0]+y*U[1]+z*U[2];o[2]=x*F[0]+y*F[1]+z*F[2];return 0;}
static void ras(long t){double a[3][3];for(int k=0;k<3;k++)proj(T[t].v+3*k,a[k]);
 // near clip（簡單：有一點在後面就切成多邊形）
 double P[8][3];int n=0;const double zn=.3;for(int k=0;k<3;k++){double*A=a[k],*B=a[(k+1)%3];if(A[2]>zn){memcpy(P[n++],A,24);}if((A[2]>zn)!=(B[2]>zn)){double u=(zn-A[2])/(B[2]-A[2]);for(int j=0;j<3;j++)P[n][j]=A[j]+(B[j]-A[j])*u;n++;}}
 if(n<3)return;double S[8][3];for(int k=0;k<n;k++){S[k][0]=W*.5+P[k][0]/P[k][2]*f;S[k][1]=H*.5-P[k][1]/P[k][2]*f;S[k][2]=1/P[k][2];}
 for(int q=1;q+1<n;q++){double*A=S[0],*B=S[q],*C=S[q+1];double ar=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(fabs(ar)<1e-9)continue;
  int x0=fmax(0,floor(fmin(A[0],fmin(B[0],C[0])))),x1=fmin(W-1,ceil(fmax(A[0],fmax(B[0],C[0])))),y0=fmax(0,floor(fmin(A[1],fmin(B[1],C[1])))),y1=fmin(H-1,ceil(fmax(A[1],fmax(B[1],C[1]))));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){double px=x+.5,py=y+.5;double w0=((B[0]-px)*(C[1]-py)-(C[0]-px)*(B[1]-py))/ar,w1=((C[0]-px)*(A[1]-py)-(A[0]-px)*(C[1]-py))/ar,w2=1-w0-w1;if(w0<-1e-9||w1<-1e-9||w2<-1e-9)continue;
   double z=w0*A[2]+w1*B[2]+w2*C[2];int i=y*W+x;if(z>zb[i]){zb[i]=z;ib[i]=t;}}}}
int main(int c,char**v){// ras <dir> <nmesh> <pts.txt> ; 相機由 stdin： x y z yaw pitch f
 char p[512];int nm=atoi(v[2]);long cap=0;for(int i=0;i<nm;i++){sprintf(p,"%s/%d.bin",v[1],i);FILE*h=fopen(p,"rb");if(!h)continue;fseek(h,0,2);long n=ftell(h)/48;fseek(h,0,0);T=realloc(T,(cap+n)*48);mesh=realloc(mesh,(cap+n)*4);n=fread(T+cap,48,n,h);for(long k=0;k<n;k++)mesh[cap+k]=i;cap+=n;fclose(h);}N=cap;
 zb=malloc(W*H*4);ib=malloc(W*H*4);double yaw,pit;int ci=0;FILE*o=fopen(v[3],"wb");
 while(scanf("%lf %lf %lf %lf %lf %lf",cam,cam+1,cam+2,&yaw,&pit,&f)==6){F[0]=sin(yaw)*cos(pit);F[1]=sin(pit);F[2]=cos(yaw)*cos(pit);R[0]=-cos(yaw);R[1]=0;R[2]=sin(yaw);U[0]=R[1]*F[2]-R[2]*F[1];U[1]=R[2]*F[0]-R[0]*F[2];U[2]=R[0]*F[1]-R[1]*F[0];
  for(int i=0;i<W*H;i++){zb[i]=0;ib[i]=-1;}for(long t=0;t<N;t++)ras(t);fwrite(ib,4,W*H,o);ci++;}
 fclose(o);fprintf(stderr,"tris %ld cams %d\n",N,ci);return 0;}
