// ════════════════════════════════════════════════════════════════
// 09. 땅 그림 (2.9.9) — 산은 숲, 들은 풀밭, 물가는 모래톱과 얕은 물빛
//   실제 높낮이(DEM)만 보고 정함 : 비탈지거나 둘레 들보다 높은 곳 = 숲 · 평평한 곳 = 들 · 물에서 먼 정도 = 물빛
//   화면에 보이는 그림일 뿐 — 물인지 아닌지(isWater)는 10_world 의 tc 가 그대로 맡음
//   숲은 이끼 덮인 모형 산처럼 부드러운 빛깔로만 (알갱이 무늬 없음) · 낱낱의 나무는 79_forest299.js 가 드문드문 세움
// ════════════════════════════════════════════════════════════════
const LANDPAINT=(()=>{
 const NT=512,MK=NT-1,rnd=(()=>{let s=20261223;return()=>{s=Math.imul(s^s>>>15,2246822519);s=Math.imul(s^s>>>13,3266489917);s^=s>>>16;return(s>>>0)/4294967296;};})();
 const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);};
 // ── 되풀이 무늬 1 : 부드러운 얼룩 (여러 크기) ──
 function field(steps){const o=new Float32Array(NT*NT);for(const[n,a]of steps){const g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=rnd()*2-1;const q=n/NT;for(let y=0;y<NT;y++){const v=y*q,j=v|0,f=v-j,fy=f*f*(3-2*f),a0=(j%n)*n,a1=((j+1)%n)*n;for(let x=0;x<NT;x++){const u=x*q,i=u|0,e=u-i,fx=e*e*(3-2*e),i1=(i+1)%n;o[y*NT+x]+=a*((g[a0+i]*(1-fx)+g[a0+i1]*fx)*(1-fy)+(g[a1+i]*(1-fx)+g[a1+i1]*fx)*fy);}}}return o;}
 let big,mid,fine,soft,lit;
 // ── 되풀이 무늬 2 : 숲결 ── 알갱이가 보이지 않게 : 크고 부드러운 얼룩 + 아주 옅은 결 (다닥다닥한 동그라미는 쓰지 않음)
 function tiles(){if(big)return;big=field([[5,.6],[11,.4]]);mid=field([[24,.55],[52,.45]]);fine=field([[128,.5],[256,.5]]);soft=field([[9,.45],[19,.33],[37,.22]]);lit=new Float32Array(NT*NT);const h=field([[15,.5],[31,.32],[63,.18]]);for(let y=0;y<NT;y++)for(let x=0;x<NT;x++){const a=h[y*NT+((x+2)&MK)]-h[y*NT+((x-2)&MK)],b=h[((y+2)&MK)*NT+x]-h[((y-2)&MK)*NT+x];lit[y*NT+x]=(a*.62+b*.78)*1.15;}}
 // 철마다 나무 빛깔 : [어두운 쪽, 밝은 쪽]  0 솔숲 · 1·2 넓은잎 · 3 드문 나무 · 4 나무 사이 그늘
 const PAL={summer:[[86,122,84],[106,142,86],[128,158,92]],spring:[[90,126,84],[122,156,90],[150,178,104]],autumn:[[112,132,80],[158,156,82],[186,168,88]],winter:[[90,118,90],[108,134,94],[126,148,104]]};
 const TONE=[.80,.79,.86];   // 게임 속 햇빛이 밝아서 그만큼 눌러 줌
 const seasonOf=m=>m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn';
 const tone=name=>PAL[name].map(c=>c.map((v,i)=>v*TONE[i]));

 // ── 이 고장의 자리표 ──  o : {H,W,TEX,HX,HZ,minH,mpp,WM 물인 점,keep(x,z)=숲을 두지 않는 곳} · A0 이미 셈해 둔 자리표
 function make(o,A0){const{W,TEX,HX,HZ,WM}=o,H=o.H,n=W*W,U=2*HX/W,tmp=new Float32Array(n),box=(A,r)=>{const B=new Float32Array(n),w=1/(2*r+1);for(let y=0;y<W;y++){let s=0;const a=y*W;for(let x=-r;x<=r;x++)s+=A[a+Math.max(0,Math.min(W-1,x))];for(let x=0;x<W;x++){tmp[a+x]=s*w;s+=A[a+Math.min(W-1,x+r+1)]-A[a+Math.max(0,x-r)];}}
   for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=tmp[Math.max(0,Math.min(W-1,y))*W+x];for(let y=0;y<W;y++){B[y*W+x]=s*w;s+=tmp[Math.min(W-1,y+r+1)*W+x]-tmp[Math.max(0,y-r)*W+x];}}return B;};
  let F,AO;const G=TEX/2,dU=2*HX/G,mask=A0?A0.mask:new Uint8Array(G*G),D=A0?A0.D:new Float32Array(G*G),wf=A0?A0.wf:new Float32Array(G*G);
  if(A0){F=A0.F;AO=A0.AO;}else{
  // 둘레에서 가장 낮은 들 높이 (성긴 격자로)
  const Hs=box(H,1),q=8,m=Math.ceil(W/q),L0=new Float32Array(m*m).fill(1e9);for(let y=0;y<W;y++)for(let x=0;x<W;x++){const k=(y/q|0)*m+(x/q|0);if(Hs[y*W+x]<L0[k])L0[k]=Hs[y*W+x];}const R=Math.max(2,Math.round(36/U/q)),L1=new Float32Array(m*m);
  for(let y=0;y<m;y++)for(let x=0;x<m;x++){let v=1e9;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){if(a*a+b*b>R*R+1)continue;const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<m&&Y<m&&L0[Y*m+X]<v)v=L0[Y*m+X];}L1[y*m+x]=v;}
  F=new Float32Array(n);const low=(x,y)=>{const u=Math.max(0,Math.min(m-1.001,x/q-.5)),v=Math.max(0,Math.min(m-1.001,y/q-.5)),i=u|0,j=v|0,f=u-i,g=v-j;return(L1[j*m+i]*(1-f)+L1[j*m+i+1]*f)*(1-g)+(L1[(j+1)*m+i]*(1-f)+L1[(j+1)*m+i+1]*f)*g;};
  for(let y=0;y<W;y++){const y0=Math.max(0,y-1)*W,y1=Math.min(W-1,y+1)*W;for(let x=0;x<W;x++){const k=y*W+x,a=(Hs[y*W+Math.min(W-1,x+1)]-Hs[y*W+Math.max(0,x-1)])/(2*o.mpp),b=(Hs[y1+x]-Hs[y0+x])/(2*o.mpp),s=Math.sqrt(a*a+b*b);F[k]=Math.min(1,ss(.10,.24,s)*.62+ss(16,44,Hs[k]-low(x,y))*.72);}}
  F=box(F,2);if(o.keep)for(let y=0;y<W;y++)for(let x=0;x<W;x++){const v=o.keep((x/W-.5)*2*HX,(y/W-.5)*2*HZ);if(v<1)F[y*W+x]*=v;}
  const H12=box(box(H,9),9);AO=new Float32Array(n);for(let k=0;k<n;k++){const d=(H[k]-H12[k])*.011;AO[k]=1+(d<-.13?-.13:d>.10?.10:d);}}
  // 물까지의 거리 (반으로 줄인 판) : + 뭍 · − 물
  function dist(x0,y0,x1,y1,put){for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const p=y*2*TEX+x*2;mask[y*G+x]=WM[p]+WM[p+1]+WM[p+TEX]+WM[p+TEX+1]>1?1:0;}
   const w=x1-x0,h=y1-y0,run=v=>{const A=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)A[y*w+x]=mask[(y+y0)*G+x+x0]===v?0:999;const r=Math.SQRT2;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x;let d=A[k];if(d===0)continue;if(x&&A[k-1]+1<d)d=A[k-1]+1;if(y){if(A[k-w]+1<d)d=A[k-w]+1;if(x&&A[k-w-1]+r<d)d=A[k-w-1]+r;if(x<w-1&&A[k-w+1]+r<d)d=A[k-w+1]+r;}A[k]=d;}
     for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const k=y*w+x;let d=A[k];if(d===0)continue;if(x<w-1&&A[k+1]+1<d)d=A[k+1]+1;if(y<h-1){if(A[k+w]+1<d)d=A[k+w]+1;if(x<w-1&&A[k+w+1]+r<d)d=A[k+w+1]+r;if(x&&A[k+w-1]+r<d)d=A[k+w-1]+r;}A[k]=d;}return A;};
   const a=run(1),b=run(0),S=new Float32Array(w*h),V=new Float32Array(w*h);for(let k=0;k<w*h;k++){const v=(a[k]>0?a[k]-.5:.5-b[k])*dU;S[k]=v>30?30:v<-30?-30:v;}
   const bl=(A,r)=>{const T=new Float32Array(w*h),e=1/(2*r+1);for(let y=0;y<h;y++){let s=0;const o=y*w;for(let x=-r;x<=r;x++)s+=A[o+Math.max(0,Math.min(w-1,x))];for(let x=0;x<w;x++){T[o+x]=s*e;s+=A[o+Math.min(w-1,x+r+1)]-A[o+Math.max(0,x-r)];}}const B=new Float32Array(w*h);for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=T[Math.max(0,Math.min(h-1,y))*w+x];for(let y=0;y<h;y++){B[y*w+x]=s*e;s+=T[Math.min(h-1,y+r+1)*w+x]-T[Math.max(0,y-r)*w+x];}}return B;};
   const s2=bl(bl(S,1),1);for(let y=0;y<h;y++)for(let x=0;x<w;x++)V[y*w+x]=mask[(y+y0)*G+x+x0];const f2=bl(bl(V,7),7);const[a0,b0,a1,b1]=put||[x0,y0,x1,y1];for(let y=Math.max(y0,b0);y<Math.min(y1,b1);y++)for(let x=Math.max(x0,a0);x<Math.min(x1,a1);x++){D[y*G+x]=s2[(y-y0)*w+x-x0];wf[y*G+x]=f2[(y-y0)*w+x-x0];}}
  if(!A0)dist(0,0,G,G);
  const smp=(A,N,x,y)=>{x=Math.max(0,Math.min(N-1.001,x));y=Math.max(0,Math.min(N-1.001,y));const i=x|0,j=y|0,f=x-i,g=y-j,k=j*N+i;return(A[k]*(1-f)+A[k+1]*f)*(1-g)+(A[k+N]*(1-f)+A[k+N+1]*f)*g;};
  const fw=W/TEX;
  let name='summer',L=tone(name);
  // 그림 한 칸 (x0,y0)~(x1,y1) 칠하기
  function paint(d,x0,y0,x1,y1){tiles();const w=x1-x0;for(let y=y0;y<y1;y++){const v=Math.min(W-1.001,y*fw),j=v|0,g=v-j,a0=j*W,a1=a0+W,v2=Math.max(0,Math.min(G-1.001,y*.5-.25)),j2=v2|0,g2=v2-j2,b0=j2*G,b1=b0+G,ty=(y&MK)*NT,ty2=((y+211)&MK)*NT;
    for(let x=x0;x<x1;x++){const e=((y-y0)*w+x-x0)*4,u=Math.min(W-1.001,x*fw),i=u|0,f=u-i,u2=Math.max(0,Math.min(G-1.001,x*.5-.25)),i2=u2|0,f2=u2-i2,t=ty+(x&MK),t2=ty2+((x+157)&MK);
     const w00=(1-f)*(1-g),w10=f*(1-g),w01=(1-f)*g,w11=f*g,ao=AO[a0+i]*w00+AO[a0+i+1]*w10+AO[a1+i]*w01+AO[a1+i+1]*w11,z00=(1-f2)*(1-g2),z10=f2*(1-g2),z01=(1-f2)*g2,z11=f2*g2,dw=D[b0+i2]*z00+D[b0+i2+1]*z10+D[b1+i2]*z01+D[b1+i2+1]*z11;
     let r,G_,b;
     if(dw>-.25){const F0=F[a0+i]*w00+F[a0+i+1]*w10+F[a1+i]*w01+F[a1+i+1]*w11,n1=big[t2],n2=mid[t],n3=fine[t];
      // 들 : 연두와 누런 풀이 섞인 얼룩
      let q=.5+n1*.62+n2*.34;q=q<0?0:q>1?1:q;const s=1+n3*.045+n2*.02;r=(124+30*q)*s;G_=(147+13*q)*s;b=(100+8*q)*s;
      const fe=ss(.20,.62,F0+n2*.10+n3*.05);
      if(fe>0){const q2=soft[t]*.75+big[t2]*.55,m1=ss(-.42,.12,q2),m2=ss(.10,.62,q2+n2*.12),l=1+lit[t]*.62+n3*.050+n2*.045,A=L[0],B=L[1],C=L[2];   // 솔숲 → 넓은잎 숲 → 밝은 숲
       const R1=(A[0]+(B[0]-A[0])*m1)*(1-m2)+C[0]*m2,G1=(A[1]+(B[1]-A[1])*m1)*(1-m2)+C[1]*m2,B1=(A[2]+(B[2]-A[2])*m1)*(1-m2)+C[2]*m2;r+=(R1*l-r)*fe;G_+=(G1*l-G_)*fe;b+=(B1*l-b)*fe;}
      r*=ao;G_*=ao;b*=ao;
      // 물가 : 모래톱 (넓은 물이 휘도는 안쪽일수록 넓음) → 젖은 모래
      const wv=wf[b0+i2]*z00+wf[b0+i2+1]*z10+wf[b1+i2]*z01+wf[b1+i2+1]*z11,na=ss(.10,.26,wv),sw=(.35+.45*na)+n2*.4*na+ss(.34,.62,wv+n1*.10)*(3.4+n1*2.6);
      if(dw<sw+1.1){const s3=1-ss(sw*.62,sw+1.0,dw+n3*.35),wet=1-ss(.05,.75,dw),k=1+n3*.05;let R2=(202-30*wet)*k,G2=(186-28*wet)*k,B2=(150-18*wet)*k;r+=(R2-r)*s3;G_+=(G2-G_)*s3;b+=(B2-b)*s3;}}
     else{r=G_=b=0;}
     if(dw<.25){const wv=wf[b0+i2]*z00+wf[b0+i2+1]*z10+wf[b1+i2]*z01+wf[b1+i2+1]*z11,nr=1-ss(.09,.30,wv),t3=-dw+nr*1.3,n1=mid[t2],n2=fine[t],a=ss(0,2.6,t3+n1*.5),c=ss(2.2,11,t3+n1*1.2);let R2=128+(84-128)*a,G2=180+(152-180)*a,B2=194+(190-194)*a;R2+=(62-R2)*c;G2+=(122-G2)*c;B2+=(172-B2)*c;const s=1+n2*.022+n1*.018;R2*=s;G2*=s;B2*=s;const fo=ss(-.25,.12,t3)*(1-ss(.22,.75,t3+n2*.18))*.5*(1-nr);R2+=(206-R2)*fo;G2+=(216-G2)*fo;B2+=(226-B2)*fo;
      const k=ss(-.25,.2,-dw);r+=(R2-r)*k;G_+=(G2-G_)*k;b+=(B2-b)*k;}
     d[e]=r;d[e+1]=G_;d[e+2]=b;d[e+3]=255;}}}
  return{paint,dist,smp,F,D,wf,G,dU,arrays:()=>({F,AO,mask,D,wf}),season(m){const s=seasonOf(m);if(s===name)return false;name=s;L=tone(s);return true;},get name(){return name;}};}
 // ── 나무 : 자리와 모양 (화면 없이 셈만 — 뒤에서 도는 일꾼이 함) ──  o : {H 자리표들은 LP, HX,HZ,W,TEX,GH,SEG,dX,dZ,name}
 function trees(LP,o){tiles();const{HX,HZ,W,TEX,GH,SEG,dX,dZ}=o,hash=(a,b,c)=>{let h=Math.imul(a+7919,374761393)^Math.imul(b+104729,668265263)^Math.imul(c+31,2246822519);h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>15,2654435769);return((h^h>>>16)>>>0)/4294967296;},TX=x=>(x/(2*HX)+.5)*TEX,TZ=z=>(z/(2*HZ)+.5)*TEX;
 const groundAt=(x,z)=>{const gx=(x+HX)/(2*HX)*SEG,gz=(z+HZ)/(2*HZ)*SEG,i=Math.max(0,Math.min(SEG-1,Math.floor(gx))),j=Math.max(0,Math.min(SEG-1,Math.floor(gz))),fu=Math.min(1,Math.max(0,gx-i)),fv=Math.min(1,Math.max(0,gz-j)),a=GH[j*(SEG+1)+i],b=GH[j*(SEG+1)+i+1],c=GH[(j+1)*(SEG+1)+i],e=GH[(j+1)*(SEG+1)+i+1];return fu+fv<=1?a+(b-a)*fu+(c-a)*fv:e+(c-e)*(1-fu)+(b-e)*(1-fv);};
 // ── 1. 자리 ──
 //   작은 숲(두세 그루~대여섯 그루)과 빈터가 번갈아 — 고르게 흩뿌리면 점처럼 보여서
 const L=[],G=12.5,nx=Math.floor((2*HX-8)/G),nz=Math.floor((2*HZ-8)/G),FQ=(x,z)=>LP.smp(LP.F,W,TX(x)*W/TEX,TZ(z)*W/TEX),DQ=(x,z)=>LP.smp(LP.D,LP.G,TX(x)/2,TZ(z)/2);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=k=>hash(i,j,k),x0=-HX+4+(i+.15+q(1)*.70)*G,z0=-HZ+4+(j+.15+q(2)*.70)*G,X=TX(x0),Y=TZ(z0),F=FQ(x0,z0),d=DQ(x0,z0);
  const n=big[((Y|0)&511)*512+((X|0)&511)],m=mid[((Y|0)&511)*512+((X|0)&511)],p=F>.62?.66+n*.40:F>.30?.74+n*.35:d<6?.24+n*.2:.045+Math.max(0,n)*.08;if(q(3)>p)continue;const cn=F>.30?1+Math.floor(q(9)*q(10)*5.5+(n>.1?1.2:.3)):q(9)<.75?1:2,s0=q(4);
  for(let e=0;e<cn;e++){const w=k=>hash(i*131+e,j*137+e*7,k),an=q(11)*6.283+e*2.4+w(1),rr=e?1.7+Math.sqrt(e)*1.25+w(2)*1.0:0,x=x0+Math.cos(an)*rr,z=z0+Math.sin(an)*rr;if(Math.abs(x)>HX-3||Math.abs(z)>HZ-3||DQ(x,z)<1.5||Math.hypot(x-dX,z-dZ)<36||F>.3&&FQ(x,z)<.22)continue;const s=s0*.8+w(4)*.2,k=s+n*.30<.40?0:s+n*.12<.74?1:2;
  L.push({x,z,k,   // k 0 통통한 전나무 · 1 키 큰 전나무 · 2 낙엽송(가을에 노랗게)
   s:(.74+w(5)*.62)*(e?.70+w(6)*.38:1.10)*(w(9)<.14?.62:1),a:w(7)*6.283,c:Math.min(1,Math.max(0,q(8)*.6+w(8)*.4))});}}
 // ── 2. 모양 ──
 const P=[],N=[],C=[],K=[],I=[[],[],[]];let col=[1,1,1],vary=0;
 const v=(x,y,z,a,b,c,l)=>{const r=Math.hypot(a,b,c)||1;P.push(x,y,z);N.push(a/r,b/r,c/r);C.push(col[0]*l,col[1]*l,col[2]*l);return P.length/3-1;};
 function cone(o,x,y,z,r,h,sg,ph=0){const t=v(x,y+h,z,0,1,0,1.14),b=P.length/3;for(let a=0;a<sg;a++){const g=(a+ph)/sg*6.2832,e=sg>8?1+(hash(a,(x*53|0),(y*97|0))-.5)*.16:1;v(x+Math.cos(g)*r*e,y-(e-1)*h*.35,z+Math.sin(g)*r*e,Math.cos(g)*h,r*1.1,Math.sin(g)*h,.70);}for(let a=0;a<sg;a++)o.push(t,b+(a+1)%sg,b+a);const c=v(x,y+h*.10,z,0,-1,0,.5);for(let a=0;a<sg;a++)o.push(c,b+a,b+(a+1)%sg);}
 function trunk(o,x,y,z,x2,y2,z2,r,r2,sg){const b=P.length/3;for(let a=0;a<sg;a++){const g=a/sg*6.2832,c=Math.cos(g),s=Math.sin(g);v(x+c*r,y,z+s*r,c,0,s,.74);v(x2+c*r2,y2,z2+s*r2,c,0,s,.98);}for(let a=0;a<sg;a++){const p=b+a*2,q=b+((a+1)%sg)*2;o.push(p,p+1,q,q,p+1,q+1);}}
 const BK=[.42,.31,.22],LEAF=[-1,-1,-1];
 function tree(t){const y0=groundAt(t.x,t.z)-.06,{x,z,s,a,k}=t,R=[];
  for(let l=0;l<3;l++){const o=I[l],i0=o.length;
   // 층진 치마를 겹친 뾰족 나무 : [아래 높이, 반지름, 높이] · 끝으로 갈수록 좁게
   const Q=k===0?[[.42,1.08,1.25],[.98,.88,1.15],[1.52,.66,1.05],[2.02,.42,.95]]:k===1?[[.50,.86,1.35],[1.20,.72,1.25],[1.88,.56,1.20],[2.52,.38,1.15]]:[[.62,.78,1.25],[1.30,.62,1.25],[1.98,.42,1.30]],top=Q[Q.length-1],H0=top[0]+top[2];
   if(l<2){col=BK;trunk(o,x,y0,z,x,y0+.62*s,z,.14*s,.11*s,l?3:5);}col=LEAF;
   if(l===0)Q.forEach((q,i)=>cone(o,x,y0+q[0]*s,z,q[1]*s,q[2]*s,9,a+i*.5));else if(l===1){cone(o,x,y0+Q[0][0]*s,z,Q[0][1]*s,H0*.62*s,6,a);cone(o,x,y0+Q[1][0]*1.25*s,z,Q[1][1]*.86*s,(H0-Q[1][0]*1.25)*s,6,a+.5);}else cone(o,x,y0+Q[0][0]*.9*s,z,Q[0][1]*.94*s,(H0-Q[0][0]*.9)*s,4,a);
   R.push([i0/3,o.length/3]);}
  return R;}
 // 가까운 것끼리 묶어 차례로 (묶음마다 보이는지·얼마나 먼지 따로 봄)
 const CEL=26;for(const t of L)t.b=Math.floor((t.z+HZ)/CEL)*1000+Math.floor((t.x+HX)/CEL);L.sort((a,b)=>a.b-b.b);for(const t of L){const a=P.length/3;t.R=tree(t);t.V=[a,P.length/3];}
 const n=P.length/3,lum=new Float32Array(n),trunkC=new Uint8Array(n*3),N8=new Int8Array(n*4),R=new Uint32Array(L.length*6),V=new Uint32Array(L.length*2),T4=new Float32Array(L.length*5),B=new Int32Array(L.length);
 for(let q=0;q<n;q++){for(let e=0;e<3;e++)N8[q*4+e]=Math.round(N[q*3+e]*127);if(C[q*3]<0)lum[q]=-C[q*3];else for(let e=0;e<3;e++)trunkC[q*3+e]=C[q*3+e]*255;}
 L.forEach((t,k)=>{T4.set([t.x,t.z,t.s,t.k,t.c],k*5);B[k]=t.b;V.set(t.V,k*2);t.R.forEach((r,l)=>R.set(r,k*6+l*2));});
 return{n:L.length,P:new Float32Array(P),N:N8,lum,trunkC,I:I.map(q=>Uint32Array.from(q)),R,V,T4,B};}
 return{make,trees,NT,PAL,TONE,seasonOf,ss};
})();
// 뒤에서 도는 일꾼 (화면을 여는 동안 다른 코어에서 셈) — 이 파일을 그대로 씀
if(typeof document==='undefined'&&typeof importScripts==='function')onmessage=e=>{const t0=performance.now(),o=e.data,k=o.keep0;o.keep=(x,z)=>LANDPAINT.ss(30,46,Math.hypot(x-k[0],z-k[1]));const LP=LANDPAINT.make(o);LP.season(o.m);const d=new Uint8ClampedArray(o.TEX*o.TEX*4);LP.paint(d,0,0,o.TEX,o.TEX);const T=LANDPAINT.trees(LP,o),A=LP.arrays();postMessage({d,A,T,ms:Math.round(performance.now()-t0),at:performance.timeOrigin+performance.now()},[d.buffer,...Object.values(A).map(a=>a.buffer),T.P.buffer,T.N.buffer,T.lum.buffer,T.trunkC.buffer,T.R.buffer,T.V.buffer,T.T4.buffer,T.B.buffer,...T.I.map(a=>a.buffer)]);};
