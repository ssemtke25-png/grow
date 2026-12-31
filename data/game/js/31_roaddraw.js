// ════════════════════════════════════════════════════════════════
// 31. 길 그리기 (2.7.7) — 길 면·인도·차선·횡단보도·화단·다리·터널·가로등 자리를 여기 한 곳에서
//   전에는 : 길 면(30) · 차선(30 과 73 두 군데) · 횡단보도(30) · 곡선 띠(30)가 따로따로 높이와 경계를 잡음
//            → 중앙선 세 줄 · 비탈에 묻힌 횡단보도 · 이음새 네모 · 끊긴 인도
//   이제는 : ① 길을 「모양」으로 바꾸고(곧은 길 = 네모, 굽은 길·회전교차로 = 띠) ② 겹친 모양은 하나로 보고 경계를 구하고
//            ③ 모든 면은 같은 높이 H(x,z) 위에 놓음 ④ 교차로는 실제로 겹친 자리에서 찾음
//   도로망 자료(roads · RR)와 저장 내용은 그대로 · 그리는 법만 바꿈
// ════════════════════════════════════════════════════════════════
const RD=(()=>{
 const T=THREE,SW=SIDEW,TOP=.11,fl=Math.floor,hy=Math.hypot,abs=Math.abs,max=Math.max,min=Math.min;
 const CURB=[.72,.69,.63],SKIRT=[.62,.60,.55],YEL=[1,.75,.08],WHT=[.97,.97,.94],GRASS=[.44,.66,.36],STONE=[.80,.77,.70],CAPC=[.88,.85,.78];
 const RANK={blvd:3,street:2,alley:1},KD=id=>roadKind(RR[id]),topOf=id=>KD(id).top,WHITE=[1,1,1],WOOD=[.50,.35,.22],WOOD2=[.62,.45,.29],kc=(i,j)=>(i+2048)*4096+(j+2048);
 let CEL=new Map(),OWN=new Map(),PC=new Map(),HM=new Map(),LF=new Map(),TRN=new Map(),DK=new Map(),NM=new Map(),RCN=new Set(),CLS=new Set(),OPN=new Set(),DKC=new Set(),EX=new Map(),EXC=new Map(),HI=new Map(),NI=new Map(),GR=new Map(),GX=new Map();   // GR : 고른 길 높이 (모서리) · GX : 제 칸 밖 모서리 (길마다) · HI · NI : 굴 둘레 모서리의 높이와 면 방향 (길마다 다름)
  // OPN : 아주 짧고 얕은 굴 → 굴 대신 깎은 길로
 let SH=[],LN=[],JN=[],XC=new Set(),CUTS=[],TL=new Map(),OUT=null,LAMPS=[],CROSS=[];
 const safe=(n,f)=>{try{f();}catch(e){console.warn('길 그리기 · '+n,e);}};

 // ── 1. 칸 · 터널 앞 깎은 길 ──
 let HB=false;   // 다리 칸이 있는지
 function prep(){HG++;HB=false;CEL=new Map();OWN=new Map();PC=new Map();HM=new Map();LF=new Map();TRN=new Map();DK=new Map();NM=new Map();RCN=new Set();CLS=new Set();OPN=new Set();DKC=new Set();EX=new Map();EXC=new Map();HI=new Map();NI=new Map();GR=new Map();GX=new Map();SH=[];LN=[];MED=[];JN=[];ELB=new Map();ARC=new Set();XC=new Set();CUTS=[];TL=new Map();LAMPS=[];CROSS=[];EDG=[];DID=new Map();
  for(const[k,r]of roads){const c=k.indexOf(','),i=+k.slice(0,c),j=+k.slice(c+1),o={r,i,j,k:kc(i,j),key:k,isl:ISL.has(k)};if(r.br)HB=true;CEL.set(o.k,o);let L=OWN.get(r.id);if(!L)OWN.set(r.id,L=[]);L.push(o);}}
 const cel=(x,z)=>CEL.get(kc(fl(x/CS),fl(z/CS)));
 // 터널 들머리 : 땅이 길보다 높은 곳은 길을 산속으로 비스듬히 내려 깎음 (전에는 땅 위로 올라갔다가 갑자기 땅속으로 떨어졌음)
 // 2.9.1 : 굴 안 기울기를 그대로 이어 나와 땅과 만나게 함 (굴 앞에서 길이 불룩 솟았다 떨어지던 것) · 굽은 길은 칸 번호가 건너뛰므로 실제로 이어진 칸을 차례로 봄
 const GAPT=5;
 function trenches(){for(const R of Object.values(RR)){const L=OWN.get(R.id);if(!L||!R.path)continue;const ix=new Map();let any=false;
   for(const c of L){const n=c.r.idx;if(!ix.has(n))ix.set(n,[]);ix.get(n).push(c);if(c.r.tn)any=true;}
   if(!any)continue;
   const S=[...ix.keys()].sort((p,q)=>p-q),X=S.map(n=>ix.get(n)),avg=(C,g)=>C.reduce((s,c)=>s+g(c),0)/C.length,tv=X.map(C=>{const T0=C.filter(c=>c.r.tn);return T0.length?avg(T0,c=>c.r.tn):0;}),gs=C=>C.map(c=>gY(cx(c.i),cz(c.j)));   // 길은 그 자리에서 가장 높은 땅에 맞춰 놓이므로 높은 쪽을 봄

   const next=(p,d)=>{const q=p+d,u=R.path[S[p]],v=R.path[S[q]];return v&&u&&hy(u[0]-v[0],u[1]-v[1])<=R.w*.75+2.2?q:-1;},side=C=>C.some(c=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const q=CEL.get(kc(c.i+a,c.j+b));return q&&q.r.id!==R.id&&!q.r.tn;}));
   for(let p=0;p<S.length;p++){if(!tv[p])continue;let a=p,b=p,q;while((q=next(a,-1))>=0&&tv[q])a=q;while((q=next(b,1))>=0&&tv[q])b=q;
     if(S[b]-S[a]<=3){let ok=true;for(let m=a;m<=b&&ok;m++)ok=X[m].every(c=>c.r.tn&&!occ.has(c.key)&&gY(cx(c.i),cz(c.j))-c.r.tn<3.7);if(ok){for(const c of X[p]){OPN.add(c.k);TRN.set(c.k,c.r.tn);}continue;}}
     const f=max(.36,1-.17*(min(S[p]-S[a],S[b]-S[p])+.5));for(const c of X[p])DK.set(c.k,f);}
   for(let p=0;p<S.length;p++)if(tv[p])for(const d of[-1,1]){let q=next(p,d);if(q>=0&&tv[q])continue;
     const y0=tv[p],G=[];let to=null,end=q<0,deck=false;
     for(;q>=0;q=next(q,d)){const C=X[q],k=abs(S[q]-S[p]);if(k>16)break;if(tv[q]){to=[k,tv[q]];break;}if(C.some(c=>TRN.has(c.k))){to=[k,avg(C.filter(c=>TRN.has(c.k)),c=>TRN.get(c.k))];break;}
       const Z=gs(C),g=max(...Z),br=C.filter(c=>c.r.br);if(br.length){const h=avg(br,c=>c.r.br);if(g<h+.02){to=[k,h];break;}deck=true;}else if(deck){to=[k,g];break;}else if(side(C)){to=[k,g];break;}G.push({C,k,g,lo:min(...Z)});if(next(q,d)<0)end=true;}
     if(to&&q>=0&&tv[q]&&G.length&&G.length<=GAPT&&d>0&&G.every(e=>e.C.every(c=>!c.r.br&&!TRN.has(c.k)))){const y1=tv[q];for(const e of G)for(const c of e.C){TRN.set(c.k,y0+(y1-y0)*e.k/to[0]);CLS.add(c.k);DK.set(c.k,.5);}continue;}
     if(!G.length)continue;const back=next(p,-d),inn=back>=0&&tv[back]?max(-.45,min(.45,(y0-tv[back])/abs(S[p]-S[back]))):0;let best=null;
     if(to&&(deck||G.every(e=>y0+(to[1]-y0)*e.k/to[0]<e.g-.03)))best={s:(to[1]-y0)/to[0],n:G.length};
     else for(let m=-8;m<=16&&!(best&&m>8);m++){const s=m*.05;for(let n=0;n<G.length;n++){const e=G[n];if(y0+s*e.k<e.g-.03)continue;const o=G[n+1],out=o?(o.g-e.g)/(o.k-e.k):s,v=abs(s-inn)+abs(s-out)+e.k*.02;if(!best||v<best.v)best={s,n,v};break;}}
     if(!best)best=to?{s:(to[1]-y0)/to[0],n:G.length}:{s:end?inn:TSLOPE,n:end?G.length:min(9,G.length)};
     for(let n=0;n<best.n;n++){const e=G[n],y=y0+best.s*e.k;if(y<e.g-.03||deck)for(const c of e.C)TRN.set(c.k,y);}
     // 길이 산속에서 끝나면 막힌 굴로
     if(end&&!to&&best.n===G.length){const e=G[G.length-1];if(e.C.every(c=>TRN.has(c.k))&&e.lo-(y0+best.s*e.k)>2.9+R.w*CS*.09)for(const u of G)for(const c of u.C){CLS.add(c.k);DK.set(c.k,.36);}}}}}

 // ── 2. 높이 : 칸 모서리 높이를 이어 칸마다 삼각형 두 장 (모든 길 그림이 이 면 위에 놓임) ──
 // 굽은 길은 가장자리가 제 칸 밖으로 조금 나감 → 굴·깎은 길에서는 그 바깥 모서리도 길 높이를 따라가게 (땅 높이를 따라가 길 가장자리가 뾰족하게 솟던 것)
 function edges(){const add=(c,h)=>{const id=c.r.id,has=(a,b)=>{const q=CEL.get(kc(a,b));return q&&q.r.id===id;};for(let I=c.i-1;I<=c.i+2;I++)for(let J=c.j-1;J<=c.j+2;J++){if(has(I-1,J-1)||has(I,J-1)||has(I-1,J)||has(I,J))continue;const k=kc(I,J),d=(I-c.i-.5)**2+(J-c.j-.5)**2,w=1/(d*d);let m=EX.get(k);if(!m)EX.set(k,m=new Map());const e=m.get(id)||[0,0];e[0]+=h*w;e[1]+=w;m.set(id,e);}
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=kc(c.i+a,c.j+b);if(!CEL.has(k))EXC.set(k,id);}};
  for(const c of CEL.values()){const h=TRN.get(c.k)||c.r.tn;if(h)add(c,h);}for(const m of EX.values())for(const[id,e]of m)m.set(id,e[0]/e[1]);HG++;}
 // HM 에는 어느 길이든 높이가 같은 모서리만 담음 → 거의 모든 모서리는 한 번 찾아보고 끝남 (길마다 다른 모서리는 EX·GX·HI)
 const XK=k=>EX.has(k)||GX.has(k);
 function corner(I,J,id){const k=kc(I,J);let v=HM.get(k);if(v!==undefined)return v;if(EX.size){const m=EX.get(k);if(m){const e=m.get(id);if(e!==undefined)return e;}}if(GX.size){const m=GX.get(k);if(m){const e=m.get(id);if(e!==undefined)return e+(LF.get(k)||0);}}const kk=k*4096+(id||0);v=HI.get(kk);if(v!==undefined)return v;v=GR.get(k);if(v!==undefined){v+=LF.get(k)||0;if(XK(k))HI.set(kk,v);else HM.set(k,v);return v;}const x=I*CS,z=J*CS,g=gY(x,z),L=[];let own=false,mix=false;
  for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++){const c=CEL.get(kc(I+a,J+b));if(!c)continue;const u=c.r.tn||TRN.has(c.k);if(u){mix=true;if(c.r.id===id)own=true;}L.push(c);}
  let t=0,n=0,any=false;for(const c of L){const u=c.r.tn||TRN.has(c.k);if(own?c.r.id!==id:u)continue;const f=TRN.get(c.k)||c.r.br||c.r.tn;if(f){any=true;t+=f;}else t+=g;n++;}   // 굴속 길은 그 길끼리만 이어짐
  v=(any?own?t/n:max(t/n,g-.05):g)+(own?0:LF.get(k)||0);(mix||XK(k)?HI.set(kk,v):HM.set(k,v));return v;}
 // 3.0 : 같은 칸을 잇달아 물으므로 칸마다 네 모서리의 높이·면 방향을 적어 두고 다시 씀 (셈 결과는 그대로 · 길을 고칠 때 멈칫하는 시간 줄임) · 모서리 값이 바뀌는 때마다 HG 를 올려 새로 적게 함
 const HN=4096,HK=new Float64Array(HN).fill(-1),HV=new Float64Array(HN*4),HS=new Array(HN*4).fill(null);let HG=0;const HGn=new Int32Array(HN).fill(-1);
 function slot(i,j,id){const k=kc(i,j)*4096+(id||0),n=(i*73+j*1021+(id||0)*7)&(HN-1);if(HK[n]===k&&HGn[n]===HG)return n;const o=n*4;const a=corner(i,j,id),b=corner(i+1,j,id),c=corner(i,j+1,id),d=corner(i+1,j+1,id);HK[n]=k;HGn[n]=HG;HV[o]=a;HV[o+1]=b;HV[o+2]=c;HV[o+3]=d;HS[o]=null;return n;}
 function H(x,z,id){const i=fl(x/CS),j=fl(z/CS);if(id===undefined){const c=CEL.get(kc(i,j));id=c?c.r.id:0;}const u=x/CS-i,v=z/CS-j,o=slot(i,j,id)*4,a=HV[o],d=HV[o+3];
  if(u>=v){const b=HV[o+1];return a+(b-a)*u+(d-b)*v;}const c=HV[o+2];return a+(d-c)*u+(c-a)*v;}
 // 2.9.3 : 길 고르기 — 비탈을 가로지르는 길은 옆기울기를 눕히고, 길이 방향으로 매끈하게 (전에는 땅 높이를 칸마다 그대로 따라가 길이 옆으로 기울고 가장자리가 톱니처럼 출렁였음)
 //   땅은 그대로 두고 길만 다듬음 · 길은 늘 땅 위에 놓임(낮은 쪽은 돌벽) · 큰길부터 차례로 → 뒤에 하는 길은 먼저 고른 길 높이에 맞춰 이어짐 · 굴과 깎은 길은 그대로
 function grade(){GRD.clear();CTC.clear();const O5=[-1,-.5,0,.5,1],O7=[-1,-.67,-.33,0,.33,.67,1];
  const ext=(L,e)=>L.ring?0:L.e[e]&&L.e[e].k==='open'&&L.e[e].x||0;   // 굽은 길·곧은 길 끝을 만나는 길 안으로 늘려 그린 길이
  // 회전교차로는 통째로 한 판에 놓음 (비탈에서 접시가 휜 것처럼 보이던 것) · 이어지는 길은 이 높이에 맞춤
  const RZ=[];for(const L of LN){if(!L.ring)continue;HG++;const id=L.id,hw=L.hw,sh=[...L.sh].find(s=>s.ring);if(!sh)continue;const[x0,z0,r0]=sh.ring,N=max(24,Math.round(L.len)),P=[];let ok=true;
   for(let k=0;k<N&&ok;k++){const q=at(L,L.len*k/N),c=cel(q.x,q.z);if(c&&(c.r.tn||TRN.has(c.k)))ok=false;for(const o of O5){const x=q.x-q.tz*o*hw,z=q.z+q.tx*o*hw;P.push([x-x0,z-z0,H(x,z,id),groundAt(x,z)+(isWater(x,z)?1.6:0)]);}}
   if(!ok)continue;let y=0,xx=0,zz=0,xy=0,zy=0;for(const p of P){y+=p[2];xx+=p[0]*p[0];zz+=p[1]*p[1];xy+=p[0]*p[2];zy+=p[1]*p[2];}y/=P.length;let a=xy/(xx||1),b=zy/(zz||1);const m=hy(a,b),g=max(m<=.04?m:.04+.05*(1-Math.exp(-(m-.04)/.05)),m-.8/(2*(r0+hw)));if(m>1e-4){a*=g/m;b*=g/m;}
   let v=0;for(const p of P)v=max(v,p[3]+.1-y-a*p[0]-b*p[1]);y+=max(0,v-.9);sh.pl=v>.02?(x,z)=>y+a*(x-x0)+b*(z-z0):null;const R=r0+hw+2.9;   // 높은 쪽은 .9 까지 깎고, 모자란 만큼만 올림
   for(let I=Math.ceil((x0-R)/CS);I*CS<=x0+R;I++)for(let J=Math.ceil((z0-R)/CS);J*CS<=z0+R;J++){const x=I*CS-x0,z=J*CS-z0,d=hy(x,z);if(d>R||d<r0-hw-2.9)continue;const k=kc(I,J),h=y+a*x+b*z;let own=false,mix=false,oth=false;for(let u=-1;u<=0;u++)for(let w=-1;w<=0;w++){const c=CEL.get(kc(I+u,J+w));if(!c)continue;if(c.r.tn||TRN.has(c.k))mix=true;if(c.r.id===id)own=true;else oth=true;}if(mix)continue;
    if(sh.pl&&d<r0+hw+1.6)for(let u=-1;u<=0;u++)for(let w=-1;w<=0;w++)CTC.add(kc(I+u,J+w));if(own||oth&&d<r0+hw+1){GR.set(k,h);HM.delete(k);}else if(!oth){let q=GX.get(k);if(!q)GX.set(k,q=new Map());if(!q.has(id))q.set(id,h);HM.delete(k);}}
   RZ.push([x0,z0,r0+hw+.5,(x,z)=>y+a*(x-x0)+b*(z-z0),a,b]);GRD.add(id);}
  for(const L of LN.slice().sort((a,b)=>b.g-a.g||b.w-a.w||b.len-a.len||a.id-b.id)){const id=L.id,hw=L.hw,OK=hw>2.5?O7:O5;if(L.ring||L.len<3)continue;HG++;
   const S0=-ext(L,0),LT=L.len-S0+ext(L,1),N=max(2,Math.round(LT)),st=LT/N,Q=[],A=[],B=[],F=[],V=[],U=[];
   for(let n=0;n<=N;n++){const s=S0+st*n,q=at(L,s),c=cel(q.x-q.tz*.02,q.z+q.tx*.02),out=s<0||s>L.len;let fix=c?c.r.id!==id&&!(out&&!GRD.has(c.r.id)):!out,t=0,u=0,d=0,dig=!!c&&(!!c.r.tn||TRN.has(c.k));
    if(!fix)for(const o of[-.92,-.5,.5,.92]){const e=cel(q.x-q.tz*o*hw,q.z+q.tx*o*hw);if(!e)continue;if(e.r.id!==id){if(GRD.has(e.r.id))fix=true;}else if(e.r.tn||TRN.has(e.k))dig=true;}
    const rz=RZ.length?RZ.find(([x,z,r])=>hy(q.x-x,q.z-z)<r):null;if(rz&&!(c&&(c.r.tn||TRN.has(c.k)))){Q.push(q);A.push(rz[3](q.x,q.z));B.push(rz[5]*q.tx-rz[4]*q.tz);F.push(2);U.push(false);continue;}   // 회전교차로 안 : 그 판 높이 그대로
    if(!fix)for(const v of L.iv)if(s>v.s0-.3&&s<v.s1+.3&&[...v.ids].some(i=>i!==id&&GRD.has(i)))fix=true;
    for(const o of OK){const y=H(q.x-q.tz*o*hw*.98,q.z+q.tx*o*hw*.98,id);t+=y;u+=y*o*hw;d+=o*o*hw*hw;}
    Q.push(q);A.push(t/OK.length);B.push(u/d);F.push(fix);U.push(dig);}
   // 굴에서 가까운 정도 (1 바로 옆 → 0) : 가까울수록 비탈 높은 쪽을 깎고 들어감 (굴을 나오자마자 길이 불룩 올라가던 것)
   const NR=new Array(N+1).fill(0),DP=Q.map((q,n)=>F[n]&&O5.some(o=>A[n]+B[n]*o*hw<groundAt(q.x-q.tz*o*hw,q.z+q.tx*o*hw)-.02));if(U.some(Boolean)||DP.some(Boolean))for(const d of[1,-1]){let k=0;for(let n=d>0?0:N;n>=0&&n<=N;n+=d){if(U[n]||DP[n]){k=1;continue;}if(F[n]||isWater(Q[n].x,Q[n].z)){k=0;continue;}k=max(0,k-st/CUTN);NR[n]=max(NR[n],k);}}
   for(let n=0;n<=N;n++)if(NR[n]>0||U[n])for(const u of n<N&&Q[n].tx*Q[n+1].tx+Q[n].tz*Q[n+1].tz<.99?[Q[n],at(L,S0+st*(n+.5))]:[Q[n]])for(let o=-hw-.9;o<=hw+.95;o+=.9){const[x,z]=off(u,o),c=cel(x,z);if(!c||c.r.id===id)CTC.add(kc(fl(x/CS),fl(z/CS)));}
   L.cz=null;for(let n=0;n<=N;n++)if(NR[n]>0){let e=n;while(e<N&&NR[e+1]>0)e++;(L.cz||(L.cz=[])).push([S0+st*(n-1),S0+st*(e+1)]);n=e;}   // 땅을 깎아도 되는 구간 (터널을 그릴 때 땅이 길보다 높은 데를 도려냄)
   // 옆기울기 눕히기 : 높은 쪽 가장자리는 그대로 두고 낮은 쪽을 올림 (낮은 쪽에 건물이 붙어 있으면 조금만)
   for(let n=0;n<=N;n++){if(F[n]||U[n])continue;const b=B[n],m=abs(b),sg=b<0?-1:1,q=Q[n];let g=m<=.06?m:.06+.08*(1-Math.exp(-(m-.06)/.08)),lim=max(1.3,hw*.6);if(m>.06){const[x,z]=off(q,-sg*(hw+1));if(occ.has(key(fl(x/CS),fl(z/CS))))lim=.3;}
    g=max(g,m-lim/(2*hw));A[n]+=(m-g)*hw*(1-NR[n]);B[n]=sg*g;}
   const A0=A.slice(),even=(m,ok)=>{for(let it=0;it<m;it++)for(const Y of[A,B]){let p=Y[0];for(let n=1;n<N;n++){const c=Y[n];if(ok(n))Y[n]=(p+2*c+Y[n+1])/4;p=c;}}};even(14,n=>!F[n]);
   // 먼저 고른 길·회전교차로가 땅보다 높으면 그쪽으로 천천히 올라감 (갑자기 치솟지 않게)
   {const C=Q.map(q=>groundAt(q.x,q.z)+.14),W=new Array(N+1).fill(0);let any=false;for(let n=0;n<=N;n++)if(F[n]&&!U[n]&&!isWater(Q[n].x,Q[n].z)){W[n]=max(0,A[n]-C[n]);if(W[n]>.2)any=true;}
    if(any){for(let n=1;n<=N;n++)if(!F[n])W[n]=max(W[n],W[n-1]-.1*st);for(let n=N-1;n>=0;n--)if(!F[n])W[n]=max(W[n],W[n+1]-.1*st);for(let n=0;n<=N;n++)if(!F[n]&&!U[n]&&W[n]>0)A[n]=max(A[n],C[n]+W[n]);even(8,n=>!F[n]);}}
   // 굴 어귀는 더 길게 고름 : 굴에서 곧장 올라왔다가 다시 내려가던 혹을 폄 (굴 안은 산 위로 솟지 않게 조금만 올림)
   if(NR.some(Boolean)){const Z=NR.map(v=>v>0);for(let n=0;n<=N;n++)if(NR[n]>0)for(const d of[1,-1])for(let k=n+d,m=0;m<CUTN/st&&k>=0&&k<=N&&U[k];k+=d,m++)Z[k]=true;even(80,n=>Z[n]&&!F[n]);for(let n=0;n<=N;n++)if(U[n])A[n]=min(A[n],A0[n]+.4);}
   // 땅이 길 위로 나오지 않게 : 모자란 만큼 둘레까지 부드럽게 올림
   for(let n=0;n<=N;n++){let v=0;if(!F[n]&&!U[n]){const q=Q[n];for(const o of OK)v=max(v,groundAt(q.x-q.tz*o*hw,q.z+q.tx*o*hw)+.09-A[n]-B[n]*o*hw);}if(NR[n])v=max(0,v-1.6*NR[n]);V.push(v);}
   const D=V.map((v,n)=>{let m=0;for(let k=max(0,n-2);k<=min(N,n+2);k++)m=max(m,V[k]);return m;});let E=D;for(let it=0;it<2;it++)E=E.map((v,n)=>((E[max(0,n-1)]+2*v+E[min(N,n+1)])/4));for(let n=0;n<=N;n++)if(!F[n])A[n]+=U[n]?E[n]*.5:max(E[n],V[n]);
   // 모서리 높이로
   // 급하게 도는 데서는 바깥쪽으로 갈수록 자리가 벌어지므로 그만큼 넓게 봄 (모퉁이 바깥 가장자리가 땅으로 꺼지던 것)
   const KP=Q.map((q,n)=>{const a=Q[max(0,n-1)],b=Q[min(N,n+1)],x=a.tx*b.tz-a.tz*b.tx,d=a.tx*b.tx+a.tz*b.tz;return Math.atan2(x,d)/(st*(min(N,n+1)-max(0,n-1)));});
   const S=new Map(),R=hw+2.9;for(let n=0;n<=N;n++){const q=Q[n],kp=KP[n];for(let I=Math.ceil((q.x-R)/CS);I*CS<=q.x+R;I++)for(let J=Math.ceil((q.z-R)/CS);J*CS<=q.z+R;J++){const x=I*CS-q.x,z=J*CS-q.z,d=x*q.tx+z*q.tz,o=-x*q.tz+z*q.tx,sp=st*max(1,min(3.5,1-kp*o));if(abs(d)>=sp*1.02||abs(o)>R)continue;const w=(1.02-abs(d)/sp)/(1+.05*max(0,abs(o)-hw)),k=kc(I,J);let e=S.get(k);if(!e)S.set(k,e=[0,0,0,I,J]);e[0]+=w*(A[n]+B[n]*o);e[1]+=w;if(F[n]===true)e[2]+=w;}}
   for(const[k,[v,w,fx,I,J]]of S){if(w<.3||fx>w*.99)continue;let own=false,mix=false,oth=false;for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++){const c=CEL.get(kc(I+a,J+b));if(!c)continue;if(c.r.tn||TRN.has(c.k))mix=true;if(c.r.id===id)own=true;else oth=true;}if(mix&&!own)continue;
    const x3=EX.get(k);if(x3&&x3.has(id)){x3.set(id,v/w);HM.delete(k);continue;}if(!mix&&GR.has(k))continue;if(own&&!mix){GR.set(k,v/w);HM.delete(k);}else if(mix||!oth){let m=GX.get(k);if(!m)GX.set(k,m=new Map());if(!m.has(id))m.set(id,v/w);HM.delete(k);}}
   GRD.add(id);}
  HM.clear();HI.clear();NM.clear();NI.clear();HG++;}
 const GRD=new Set(),CTC=new Set(),CUTN=14;   // CTC : 굴 어귀라 땅을 깎고 들어가도 되는 칸 (들어 올리지 않음)
 // 땅이 길 위로 삐져나오지 않게 : 모자란 만큼 그 칸 모서리를 들어 올림 (이웃 칸과 같은 모서리를 쓰므로 틈이 안 생김)
 const nearB3=(i,j)=>{if(!HB)return false;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=CEL.get(kc(i+a,j+b));if(q&&q.r.br)return true;}return false;};
 function lifts(){const gs=2*HX/SEG,need=new Map();
  for(const[k,q]of PC){if(!q.o.length)continue;const i=fl(k/4096)-2048,j=k%4096-2048;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])RCN.add(kc(i+a,j+b));const c=CEL.get(k),dp=!!c&&!!c.r.tn&&!OPN.has(k),PO=dp?q.o.filter(p=>p.s.id!==c.r.id):q.o;if(dp?!PO.length:CTC.has(k)||(c?TRN.has(k):EXC.get(k)===q.o[0].s.id))continue;   // 굴 위를 지나는 길도 들어 올림
   const x0=i*CS,z0=j*CS,f=(x,z)=>{const u=(x+HX)/gs,v=(z+HZ)/gs;return fl(u)*7919+fl(v)*2+((u%1)+(v%1)>1?1:0);},t0=f(x0,z0),id=dp?PO.reduce((m,p)=>p.s.ord>m.s.ord?p:m).s.id:c?c.r.id:q.o[0].s.id;if(!(c&&(c.r.br||nearB3(i,j)))&&t0===f(x0+CS,z0)&&t0===f(x0,z0+CS)&&t0===f(x0+CS,z0+CS)&&(!GR.size||[[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>corner(i+a,j+b,id)>=groundAt(x0+a*CS,z0+b*CS)+.05)))continue;   // 땅 삼각형 하나 안에 든 칸은 꺾임이 없음
   // 2.9.2 : 굴·깎은 길로 이어지는 칸은 땅을 도려내므로 들어 올리지 않음 · 굽은 길 가장자리 칸은 길이 실제로 덮는 데만 봄 (칸 끝의 높은 비탈까지 따라가 길 옆이 솟던 것)
   if(EX.size&&[[0,0],[1,0],[0,1],[1,1]].some(([a,b])=>{const m=EX.get(kc(i+a,j+b));return m&&m.has(id);}))continue;const part=(dp||!c||c.r.cv||ARC.has(k))&&!PO.some(p=>p.b&&p.b[0]<=x0+1e-4&&p.b[1]<=z0+1e-4&&p.b[2]>=x0+CS-1e-4&&p.b[3]>=z0+CS-1e-4);
   const a=corner(i,j,id),b=corner(i+1,j,id),d=corner(i+1,j+1,id),e=corner(i,j+1,id);let m=0;for(let p=0;p<=6;p++)for(let q2=0;q2<=6;q2++){const u=p/6,v=q2/6,h=u>=v?a+(b-a)*u+(d-b)*v:a+(d-e)*u+(e-a)*v,o=groundAt(x0+u*CS,z0+v*CS)+.05-h;if(o>m&&!(part&&!PO.some(o=>inP(o,x0+u*CS,z0+v*CS,.22))))m=o;}
   if(m>0)for(const[a2,b2]of[[0,0],[1,0],[0,1],[1,1]]){const kk=kc(i+a2,j+b2);if(!(need.get(kk)>=m))need.set(kk,m);}}
  LF=need;HM.clear();HI.clear();NM.clear();NI.clear();HG++;}
 // 면 방향은 이웃 모서리까지 보고 매끈하게 (칸마다 밝기가 달라 누더기로 보이던 것)
 function slope(I,J,id){const k=kc(I,J);let v=NM.get(k);if(v!==undefined)return v;const m=EX.size?EX.get(k):null,m2=GX.size?GX.get(k):null,ex=!!m&&m.has(id)||!!m2&&m2.has(id),kk=k*4096+(id||0);v=NI.get(kk);if(v!==undefined)return v;const e=(a,b)=>RCN.has(kc(I+a,J+b)),h=corner(I,J,id),l=e(-1,0),r=e(1,0),u=e(0,-1),d=e(0,1);
  const sx=l||r?((r?corner(I+1,J,id):h)-(l?corner(I-1,J,id):h))/(CS*(l&&r?2:1)):0,sz=u||d?((d?corner(I,J+1,id):h)-(u?corner(I,J-1,id):h))/(CS*(u&&d?2:1)):0,n=hy(sx,1,sz);v=[-sx/n,1/n,-sz/n];if(!ex&&HM.has(k))NM.set(k,v);else NI.set(kk,v);return v;}
 function nrm(x,z,id){const i=fl(x/CS),j=fl(z/CS),u=x/CS-i,v=z/CS-j,o=slot(i,j,id)*4;if(HS[o]===null){HS[o]=slope(i,j,id);HS[o+1]=slope(i+1,j,id);HS[o+2]=slope(i,j+1,id);HS[o+3]=slope(i+1,j+1,id);}const a=HS[o],b=HS[o+1],c=HS[o+2],d=HS[o+3],w0=(1-u)*(1-v),w1=u*(1-v),w2=(1-u)*v,w3=u*v;return[a[0]*w0+b[0]*w1+c[0]*w2+d[0]*w3,a[1]*w0+b[1]*w1+c[1]*w2+d[1]*w3,a[2]*w0+b[2]*w1+c[2]*w2+d[2]*w3];}
 function dkC(I,J,id){let t=0,n=0;for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++){const c=CEL.get(kc(I+a,J+b));if(c&&c.r.id===id){t+=DK.get(c.k)||1;n++;}}return n?t/n:1;}
 function dark(x,z,id){if(!DK.size)return 1;const i=fl(x/CS),j=fl(z/CS);if(!DKC.has(kc(i,j)))return 1;const u=x/CS-i,v=z/CS-j;return(dkC(i,j,id)*(1-u)+dkC(i+1,j,id)*u)*(1-v)+(dkC(i,j+1,id)*(1-u)+dkC(i+1,j+1,id)*u)*v;}

 // ── 3. 볼록 다각형 셈 ──
 function cut(q,a,b,k){const o=[],n=q.length;if(n<3)return o;const dx=b[0]-a[0],dz=b[1]-a[1],D=c=>(dx*(c[1]-a[1])-dz*(c[0]-a[0]))*k;let p=q[n-1],pd=D(p);
  for(let i=0;i<n;i++){const c=q[i],d=D(c);if((d>=0)!==(pd>=0)){const t=pd/(pd-d);o.push([p[0]+(c[0]-p[0])*t,p[1]+(c[1]-p[1])*t]);}if(d>=0)o.push(c);p=c;pd=d;}return o;}
 const area=q=>{let s=0;for(let i=0,j=q.length-1;i<q.length;j=i++)s+=q[j][0]*q[i][1]-q[i][0]*q[j][1];return s/2;};
 const pos=q=>area(q)<0?q.slice().reverse():q;
 function and(q,K){for(let i=0,j=K.length-1;i<K.length&&q.length>2;j=i++)if(abs(K[i][0]-K[j][0])+abs(K[i][1]-K[j][1])>1e-6)q=cut(q,K[j],K[i],1);return q.length>2&&area(q)>2e-5?q:null;}
 function minus(L,K){const out=[];for(const q0 of L){let q=q0;const P=[];for(let i=0,j=K.length-1;i<K.length&&q.length>2;j=i++){if(abs(K[i][0]-K[j][0])+abs(K[i][1]-K[j][1])<1e-6)continue;const o=cut(q,K[j],K[i],-1);if(o.length>2&&area(o)>2e-5)P.push(o);q=cut(q,K[j],K[i],1);}
   if(q.length<3||area(q)<=2e-5)out.push(q0);else out.push(...P);}return out;}
 const boxP=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
 function inP(p,x,z,e=0){if(p.b){const b=p.b;return x>=b[0]-e&&x<=b[2]+e&&z>=b[1]-e&&z<=b[3]+e;}const q=p.p;for(let n=0,m=q.length-1;n<q.length;m=n++){const a=q[m],b=q[n],dx=b[0]-a[0],dz=b[1]-a[1];if(dx*(z-a[1])-dz*(x-a[0])<-e*hy(dx,dz)-1e-9)return false;}return true;}
 function put(f,p){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const[x,z]of p.p){if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}for(let i=fl((x0+1e-4)/CS);i<=fl((x1-1e-4)/CS);i++)for(let j=fl((z0+1e-4)/CS);j<=fl((z1-1e-4)/CS);j++){const k=kc(i,j);let q=PC.get(k);if(!q)PC.set(k,q={o:[],c:[],a:[]});q[f].push(p);}}
 // 이 자리는 무엇인가 : 0 길 아님 · 1 인도 · 2 차도
 const topAt=(x,z)=>{const c=cel(x,z);return c?topOf(c.r.id):TOP;};
 function zone(x,z){const q=PC.get(kc(fl(x/CS),fl(z/CS)));if(!q)return 0;for(const p of q.c)if(inP(p,x,z))return 2;for(const p of q.o)if(inP(p,x,z))return 1;return 0;}

 // ── 4. 길 → 모양 ──
 // 곧은 토막 : 길 순서대로 곧게 이어지는 블록(폭×폭 칸) · 다른 길과 겹친 가운데는 이어진 것으로 봄
 function runs(R){const P=R.path,N=P.length,w=R.w,ok=[],own=[],cv=[],out=[];
  for(let n=0;n<N;n++){const[pi,pj]=P[n];let a=true,o=false,v=false;for(let x=0;x<w;x++)for(let y=0;y<w;y++){const c=CEL.get(kc(pi+x,pj+y));if(!c||c.isl){a=false;continue;}if(c.r.id===R.id){if(c.r.cv)v=true;else o=true;}}ok.push(a);own.push(a&&o&&!v);cv.push(v);}
  for(let n=0;n<N;n++){if(own[n])continue;let e=n;while(e<N&&!own[e])e++;if(n>0&&e<N){const A=P[n-1],Z=P[e],sx=A[0]===Z[0],sz=A[1]===Z[1];let all=sx||sz;for(let q=n;q<e&&all;q++)if(!ok[q]||cv[q]||(sx?P[q][0]!==A[0]:P[q][1]!==A[1]))all=false;if(all)for(let q=n;q<e;q++)own[q]=true;}n=e;}
  for(let n=0;n<N;){if(!own[n]){n++;continue;}let e=n;while(e+1<N&&own[e+1]){const a=abs(P[e+1][0]-P[e][0]),b=abs(P[e+1][1]-P[e][1]);if(a&&b||a+b>w)break;e++;}
   for(let s=n;s<=e;){let ax=null,t=s;while(t+1<=e){const h=P[t+1][0]!==P[t][0],v=P[t+1][1]!==P[t][1];if(!h&&!v){t++;continue;}const q=h?'h':'v';if(!ax)ax=q;if(q!==ax)break;t++;}
    const A=P[s],Z=P[t];ax=ax||R.dirs[s]||'h';const h=ax==='h',a0=h?A[0]:A[1],a1=h?Z[0]:Z[1],c=(h?A[1]:A[0])*CS,lo=min(a0,a1)*CS,hi=(max(a0,a1)+w)*CS,sg=a1>=a0?1:-1,b0=s>n,b1=t<e,hw=w*CS/2,mid=q=>(q+w/2)*CS,pt=u=>h?[u,c+hw]:[c+hw,u];
    out.push({t:0,n0:s,n1:t,R,id:R.id,w,hw,g:RANK[R.type]||(isOldRoad(R.type)?1:2),h,lo,hi,c0:c,c1:c+w*CS,sg,cA:pt(mid(a0)),cZ:pt(mid(a1)),p0:b0?pt(mid(a0)):pt(sg>0?lo:hi),p1:b1?pt(mid(a1)):pt(sg>0?hi:lo),e:[{k:b0?'bend':''},{k:b1?'bend':''}],mate:new Set()});
    if(t>=e)break;s=t;}
   n=e+1;}
  for(let n=1;n<out.length;n++)if(out[n].e[0].k==='bend'){out[n].mate.add(out[n-1]);out[n-1].mate.add(out[n]);}
  if(out.length>1){const B=s=>s.h?[s.lo,s.c0,s.hi,s.c1]:[s.c0,s.lo,s.c1,s.hi];return out.filter((s,n)=>{if(s.mate.size)return true;const b=B(s);return!out.some((o,m)=>{if(o===s)return false;const a=B(o);return a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3]&&(m<n||a[0]<b[0]||a[1]<b[1]||a[2]>b[2]||a[3]>b[3]);});});}   // 이어 깔다 겹쳐 적힌 토막은 한 번만 (가운데 줄이 두 번 그어지던 것)
  return out;}
 // 2.9.3 : ㄱ자로 꺾이는 모퉁이는 안쪽 모서리를 가운데 삼아 둥글게 돌아 나감 (난간·돌벽·굴이 모퉁이를 비스듬히 가로지르던 것) · 다른 길이 닿은 모퉁이와 길 폭보다 짧게 어긋난 길은 그대로 네모
 let ELB=new Map(),ARC=new Set();
 function elbows(R,RS){const out=[],P=R.path,w=R.w,W=w*CS,hw=W/2,L0=RS.map(s=>s.hi-s.lo);
  for(let n=1;n<RS.length;n++){const a=RS[n-1],b=RS[n];if(a.e[1].k!=='bend'||b.e[0].k!=='bend'||!b.mate.has(a)||a.h===b.h||(a.e[0].k==='joint'||a.e[0].k==='bend')&&L0[n-1]<2*W-.01||b.e[1].k==='bend'&&L0[n]<2*W-.01||a.hi-a.lo<W-.01||b.hi-b.lo<W-.01)continue;
   const[bi,bj]=P[b.n0],A=a.h?[a.sg,0]:[0,a.sg],B=b.h?[b.sg,0]:[0,b.sg];let ok=true;
   for(let x=-1;x<=w&&ok;x++)for(let y=-1;y<=w;y++){const c=CEL.get(kc(bi+x,bj+y)),u=x<0?-1:x<w?0:1,v=y<0?-1:y<w?0:1;if(!u&&!v?!c||c.isl||c.r.cv||c.r.id!==R.id:c&&(c.r.id!==R.id||c.isl||!(u*v)&&(u*A[0]+v*A[1]>0||u*B[0]+v*B[1]<0))){ok=false;break;}}
   const cx0=(bi+w/2)*CS,cz0=(bj+w/2)*CS;if(!ok||R3.some(g=>hy(cx0-g[0],cz0-g[1])<g[2]+W+2))continue;
   const I=[cx0-A[0]*hw+B[0]*hw,cz0-A[1]*hw+B[1]*hw],N=w>2?12:w>1?10:8,pts=[];for(let k=0;k<=N;k++){const q=Math.PI/2*k/N,c=k===N?0:Math.cos(q),s=k?Math.sin(q):0;pts.push([I[0]+hw*(A[0]*s-B[0]*c),I[1]+hw*(A[1]*s-B[1]*c)]);}
   const E=pts[0],F=pts[N],u=a.h?E[0]:E[1],v=b.h?F[0]:F[1];if(a.sg>0)a.hi=u;else a.lo=u;a.p1=E;if(b.sg>0)b.lo=v;else b.hi=v;b.p0=F;a.e[1].k=b.e[0].k='joint';
   const S={t:1,R,id:R.id,w,hw,g:RANK[R.type]||(isOldRoad(R.type)?1:2),pts,ring:null,arc:1,e:[{k:'joint'},{k:'joint'}],mate:new Set([a,b]),te:[A,B]};a.mate.add(S);b.mate.add(S);out.push(S);ELB.set(kc(cx0,cz0),I);for(let x=0;x<w;x++)for(let y=0;y<w;y++)ARC.add(kc(bi+x,bj+y));}
  return out;}
 const smooth=(p,j)=>{for(let it=0;it<5;it++){const q=p.map(v=>v);for(let n=max(1,j-6);n<=min(p.length-2,j+6);n++)q[n]=[(p[n-1][0]+2*p[n][0]+p[n+1][0])/4,(p[n-1][1]+2*p[n][1]+p[n+1][1])/4];for(let n=0;n<p.length;n++)p[n]=q[n];}};
 // 굽은 토막 : 이어진 곡선은 하나로 · 이음새 꺾임은 펴고 · 곧은 길 끝에서 시작하면 그 길 가운데에 딱 맞춤
 function chains(R,RS){const out=[];for(const c of CV(R)){const s=curvePts(c);if(c.ring){out.push({pts:s,ring:c.ring,J:[]});continue;}const d=(a,b)=>hy(a[0]-b[0],a[1]-b[1]);
    let q=out.find(o=>!o.ring&&d(o.pts[o.pts.length-1],s[0])<.4);if(q){q.J.push(q.pts.length-1);q.pts.push(...s.slice(1));continue;}
    q=out.find(o=>!o.ring&&d(o.pts[0],s[s.length-1])<.4);if(q){q.J=q.J.map(j=>j+s.length-1);q.J.push(s.length-1);q.pts.unshift(...s.slice(0,-1));continue;}out.push({pts:s.slice(),ring:null,J:[]});}
  const cutp=c=>{if(c.ring)return[c];const o=[],p=c.pts,on=p.map(q=>!!cel(q[0],q[1])),RG=R3.filter(g=>g[3]!==R.id);for(let a=0;a<p.length;){let b=a;while(b<p.length&&on[b]===on[a])b++;if(!on[a]){let l=0;for(let q=a+1;q<b;q++)l+=hy(p[q][0]-p[q-1][0],p[q][1]-p[q-1][1]);if(l<1.1)for(let q=a;q<b;q++)on[q]=true;}a=b;}if(RG.length)p.forEach((q,n)=>{if(RG.some(g=>hy(q[0]-g[0],q[1]-g[1])<g[2]))on[n]=false;});
   let s=-1;for(let n=0;n<=p.length;n++){if(n<p.length&&on[n]){if(s<0)s=n;}else if(s>=0){if(n-s>2)o.push({pts:p.slice(s,n),ring:null,J:[]});s=-1;}}return o;};   // 가운데를 허문 굽은 길은 거기서 끊어 그림
  return out.filter(c=>c.pts.length>1).map(c=>{for(const j of c.J)smooth(c.pts,j);return c;}).flatMap(cutp).map(c=>{const S={t:1,R,id:R.id,w:R.w,hw:R.w*CS/2,g:RANK[R.type]||(isOldRoad(R.type)?1:2),pts:c.pts,ring:c.ring,e:[{k:c.ring?'ring':''},{k:c.ring?'ring':''}],mate:new Set()};
   if(!c.ring)for(const e of[0,1]){const p=S.pts,E=e?p[p.length-1]:p[0],F=e?p[max(0,p.length-4)]:p[min(3,p.length-1)];let l=hy(F[0]-E[0],F[1]-E[1])||1;const tx=(F[0]-E[0])/l,tz=(F[1]-E[1])/l;let best=null;
     for(const r of RS)for(const q of[0,1]){if(r.e[q].k)continue;const C=q?r.cZ:r.cA,s=(q?1:-1)*r.sg,ox=r.h?s:0,oz=r.h?0:s,d=hy(C[0]-E[0],C[1]-E[1]);if(d<=R.w*.75+.6&&tx*ox+tz*oz>.35&&(!best||d<best.d))best={r,q,C,d};}
     if(!best)continue;const{r,q,C}=best,vx=C[0]-E[0],vz=C[1]-E[1],n=p.length;if(best.d>.001){const o=p.map(v=>v);let a=0;for(let m=0;m<n;m++){const i=e?n-1-m:m;if(m){const b=e?i+1:i-1;a+=hy(o[i][0]-o[b][0],o[i][1]-o[b][1]);}const t=min(1,a/8),f=(1-t)*(1-t)*(1+2*t);if(f<=0)break;p[i]=[o[i][0]+vx*f,o[i][1]+vz*f];}}
     swing(p,e,(q?1:-1)*r.sg,r.h);(S.te||(S.te=[]))[e]=[ox0(r,q,e),oz0(r,q,e)];S.e[e].k='joint';r.e[q].k='joint';S.mate.add(r);r.mate.add(S);const u=r.h?C[0]:C[1];if((q?1:-1)*r.sg>0)r.hi=u;else r.lo=u;if(q)r.p1=C;else r.p0=C;}
   return S;});}
 // 2.9.3 : 곧은 길 끝에서 굽은 길이 다른 쪽을 보고 시작하면 바깥쪽이 쐐기처럼 벌어졌음 → 곧은 길 방향에서 부드럽게 돌아 나오게
 const ox0=(r,q,e)=>r.h?(q?1:-1)*r.sg*(e?-1:1):0,oz0=(r,q,e)=>r.h?0:(q?1:-1)*r.sg*(e?-1:1);   // 이음새에서는 곧은 길과 똑같은 쪽을 보고 자름 (실금이 안 생기게)
 function swing(p,e,sg,h){const n=p.length,I=m=>e?n-1-m:m,ox=h?sg:0,oz=h?0:sg;if(n<3)return;const E=p[I(0)],F=p[I(min(3,n-1))],l=hy(F[0]-E[0],F[1]-E[1])||1,th=Math.acos(max(-1,min(1,((F[0]-E[0])*ox+(F[1]-E[1])*oz)/l)));if(th<.035)return;
  const LL=max(3,min(9,3.4/th)),A=[0];let m=0;while(m<n-1&&A[m]<LL){const a=p[I(m)],b=p[I(m+1)];A.push(A[m]+hy(b[0]-a[0],b[1]-a[1]));m++;}if(m<2)return;
  const P=p[I(m)],G=m<n-1?p[I(m+1)]:P,K=m<n-1?P:p[I(m-1)],g=hy(G[0]-K[0],G[1]-K[1])||1,tx=(G[0]-K[0])/g,tz=(G[1]-K[1])/g,D=A[m]*min(1.4,1+th*.12);
  for(let k=1;k<m;k++){const t=A[k]/A[m],t2=t*t,t3=t2*t,a=2*t3-3*t2+1,b=t3-2*t2+t,c=3*t2-2*t3,d=t3-t2;p[I(k)]=[a*E[0]+b*D*ox+c*P[0]+d*D*tx,a*E[1]+b*D*oz+c*P[1]+d*D*tz];}}
 // 점 줄이기 : 거의 곧은 곳은 성기게
 function thin(p,tol,L,closed){const o=[p[0]];let s=0;while(s<p.length-1){let e=s+1;while(e+1<p.length){const a=p[s],b=p[e+1],dx=b[0]-a[0],dz=b[1]-a[1],l=hy(dx,dz)||1;if(l>L)break;let bad=false;for(let q=s+1;q<=e;q++)if(abs(dx*(p[q][1]-a[1])-dz*(p[q][0]-a[0]))/l>tol){bad=true;break;}if(bad)break;e++;}o.push(p[e]);s=e;}return o;}
 // 띠 : 점마다 옆 방향 · 안쪽으로 너무 굽은 곳은 모서리를 한 점으로 모음
 function sideP(p,off,closed,te){const n=p.length,o=[];for(let s=0;s<n;s++){const a=s?p[s-1]:closed?p[n-2]:p[0],b=s<n-1?p[s+1]:closed?p[1]:p[n-1];let tx=b[0]-a[0],tz=b[1]-a[1];const l=hy(tx,tz)||1;tx/=l;tz/=l;const E=te&&(s?s===n-1?te[1]:0:te[0]);if(E){tx=E[0];tz=E[1];}o.push([p[s][0]-tz*off,p[s][1]+tx*off]);}
  for(let s=1;s<n;s++){const dx=p[s][0]-p[s-1][0],dz=p[s][1]-p[s-1][1];if((o[s][0]-o[s-1][0])*dx+(o[s][1]-o[s-1][1])*dz<=0)o[s]=o[s-1];}return o;}
 const quads=(A,B)=>{const o=[];for(let s=0;s<A.length-1;s++){const q=pos([A[s],A[s+1],B[s+1],B[s]]);if(abs(area(q))>1e-5)o.push(q);}return o;};
 function other(x,z,sh){const q=PC.get(kc(fl(x/CS),fl(z/CS)));if(!q)return null;for(const p of q.o)if(p.s!==sh&&!sh.mate.has(p.s)&&inP(p,x,z,.002))return p.s;return null;}
 // 끝이 다른 길에 닿는가 → 그 길 안으로 다 들어갈 때까지 늘림 (비스듬히 만나는 틈도 메워짐)
 function reach(sh,P,D){let near=false;for(const c of OWN.get(sh.id)||[]){if(hy(cx(c.i)-P[0],cz(c.j)-P[1])>sh.hw+3.2)continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=CEL.get(kc(c.i+a,c.j+b));if(q&&!q.r.tn&&(q.r.id!==sh.id||abs(q.r.idx-c.r.idx)>sh.w*3+4)){near=true;break;}}if(near)break;}
  if(!near)return null;const N=[-D[1],D[0]],hw=sh.hw,ts=[-hw+.03,-hw/2,0,hw/2,hw-.03],ids=new Set();let dc=-1,oh=1;
  for(let d=.04;d<=hw*1.2+3;d+=.15){let n=0,c=null;for(const t of ts){const s=other(P[0]+D[0]*d+N[0]*t,P[1]+D[1]*d+N[1]*t,sh);if(s){n++;ids.add(s.id);if(!t)c=s;}}
   if(c&&dc<0){dc=d;oh=c.hw;}if(n===5)return{d:d+SW+.1,all:true,ids};if(dc>=0&&d-dc>oh)break;}
  return dc>=0?{d:dc,all:false,ids}:null;}
 function shapes(){for(const R of Object.values(RR)){if(!R.path||!R.path.length||!OWN.has(R.id))continue;const RS=runs(R),C=chains(R,RS),K=elbows(R,RS);if(C.length)CVP.set(R.id,C.map(c=>{const p=c.pts.slice();p.ring=!!c.ring;return p;}));for(const s of RS)if(s.hi-s.lo>.05)SH.push(s);SH.push(...C,...K);}
  // 회전교차로 안쪽으로 들어온 곧은 길 끝은 둘레 길 가운데까지만
  const RG=SH.filter(s=>s.ring);for(const s of SH)if(!s.t)for(const g of RG){if(g.id===s.id)continue;const[x,z,r]=g.ring,c=(s.c0+s.c1)/2,o=s.h?z:x,m=s.h?x:z,d=abs(c-o);if(d>=r)continue;const k=Math.sqrt(r*r-d*d);if(s.hi>m-k&&s.hi<m+k)s.hi=m-k;if(s.lo<m+k&&s.lo>m-k)s.lo=m+k;const f=q=>s.h?[q,c]:[c,q];if(s.sg>0){s.p0=s.e[0].k==='bend'?s.p0:f(s.lo);s.p1=s.e[1].k==='bend'?s.p1:f(s.hi);}else{s.p0=s.e[0].k==='bend'?s.p0:f(s.hi);s.p1=s.e[1].k==='bend'?s.p1:f(s.lo);}}
  SH=SH.filter(s=>s.t||s.hi-s.lo>.05);
  for(const s of SH){if(s.t)s.th=s.arc?s.pts:thin(s.pts,.012,2,s.ring);for(const p of rawO(s))put('o',{s,p});}
  for(const s of SH)if(!s.ring)for(const e of[0,1]){if(s.e[e].k)continue;let P,D;if(s.t){const p=s.th;P=e?p[p.length-1]:p[0];const q=e?p[p.length-2]:p[1],l=hy(P[0]-q[0],P[1]-q[1])||1;D=[(P[0]-q[0])/l,(P[1]-q[1])/l];}else{const q=(e?1:-1)*s.sg;D=s.h?[q,0]:[0,q];P=e?s.p1:s.p0;}
    const r=reach(s,P,D);s.e[e].D=D;if(!r)continue;s.e[e].ids=r.ids;if(r.all){s.e[e].k='open';s.e[e].x=r.d;}else if(s.t){s.e[e].k='open';s.e[e].x=r.d+.9;}else{s.e[e].k='part';s.e[e].x=0;}}
  SH.sort((a,b)=>a.g-b.g||(a.ring?1:0)-(b.ring?1:0)||b.id-a.id);PC=new Map();
  SH.forEach((s,n)=>{s.ord=n;s.col=ROADCOL[s.R.type]||ROADCOL.street;if(s.t){const p=s.th;for(const e of[0,1])if(s.e[e].x){const E=s.e[e],P=e?p[p.length-1]:p[0],q=[P[0]+E.D[0]*E.x,P[1]+E.D[1]*E.x];if(e)p.push(q);else p.unshift(q);}
     s.A=sideP(p,-s.hw,s.ring,s.te);s.B=sideP(p,s.hw,s.ring,s.te);s.a=sideP(p,-s.hw+SW,s.ring,s.te);s.b=sideP(p,s.hw-SW,s.ring,s.te);for(const q of quads(s.A,s.B))put('o',{s,p:q});
     const lane=s.ring?p:trimEnds(p,s.e[0].k?0:SW,s.e[1].k?0:SW);for(const q of quads(sideP(lane,-s.hw+SW,s.ring,s.te),sideP(lane,s.hw-SW,s.ring,s.te)))put('c',{s,p:q});
     const t=s.arc?p:thin(p,.13,3,s.ring);for(const q of quads(sideP(t,-s.hw+.14,s.ring,s.te),sideP(t,s.hw-.14,s.ring,s.te)))put('a',{s,p:q});}
    else{for(const e of[0,1])if(s.e[e].x){if((e?1:-1)*s.sg>0)s.hi+=s.e[e].x;else s.lo-=s.e[e].x;}
     const B=(l,h,a,b)=>s.h?[l,a,h,b]:[a,l,b,h],o=B(s.lo,s.hi,s.c0,s.c1),kl=s.e[s.sg>0?0:1].k,kh=s.e[s.sg>0?1:0].k,op=k=>k==='open'||k==='joint',c=B(s.lo+(op(kl)?0:SW),s.hi-(op(kh)?0:SW),s.c0+SW,s.c1-SW);const P={s,b:o,p:boxP(...o)};put('o',P);const oa=B(s.lo+(op(kl)?0:.14),s.hi-(op(kh)?0:.14),s.c0+.14,s.c1-.14);put('a',{s,b:oa,p:boxP(...oa)});if(c[2]>c[0]&&c[3]>c[1])put('c',{s,b:c,p:boxP(...c)});}});
  // 폭이 다른 길이 반만 겹쳐 만나는 끝 : 겹친 만큼만 턱을 틈
  const lane=(x,z,s)=>{const q=PC.get(kc(fl(x/CS),fl(z/CS)));return!!q&&q.c.some(p=>p.s!==s&&!p.x&&inP(p,x,z));};
  for(const s of SH)if(!s.t)for(const e of[0,1]){if(s.e[e].k!=='part')continue;const up=(e?1:-1)*s.sg>0,u=up?s.hi:s.lo,d=up?1:-1,at=(q,t)=>s.h?[q,t]:[t,q];let a=null;const flush=b=>{if(a!==null&&b-a>.7){const l=min(u-d*(SW+.02),u+d*(SW+.12)),h=max(u-d*(SW+.02),u+d*(SW+.12)),c=s.h?[l,a,h,b]:[a,l,b,h];put('c',{s,x:1,b:c,p:boxP(...c)});}a=null;};
     for(let t=s.c0+SW+.02;t<=s.c1-SW;t+=.05){const[x,z]=at(u+d*(SW+.08),t);if(lane(x,z,s)){if(a===null)a=t;}else flush(t);}flush(s.c1-SW-.02);}
  // 어느 모양에도 안 든 낱칸(일부만 허문 길) : 칸 하나짜리 네모
  for(const c of CEL.values()){if(c.isl||c.r.cv||ARC.has(c.k))continue;const x=cx(c.i),z=cz(c.j),q=PC.get(c.k);if(q&&q.o.some(p=>inP(p,x,z)))continue;const R=RR[c.r.id];if(!R||R3.some(g=>g[3]!==R.id&&hy(x-g[0],z-g[1])<g[2]))continue;const n=(a,b)=>{const t=CEL.get(kc(c.i+a,c.j+b));return!!t&&!t.isl&&!t.r.tn===!c.r.tn;},X=c.i*CS,Z=c.j*CS,b=[X,Z,X+CS,Z+CS];
    const s={t:0,loose:1,R,id:c.r.id,w:1,hw:CS/2,g:RANK[R.type]||(isOldRoad(R.type)?1:2),h:true,ord:-1,col:ROADCOL[R.type]||ROADCOL.street,lo:X,hi:X+CS,c0:Z,c1:Z+CS,sg:1,e:[{k:'x'},{k:'x'}],mate:new Set(),sd:[n(-1,0),n(1,0),n(0,-1),n(0,1)]};const l=[X+(s.sd[0]?-SW-.05:SW),Z+(s.sd[2]?-SW-.05:SW),X+CS-(s.sd[1]?-SW-.05:SW),Z+CS-(s.sd[3]?-SW-.05:SW)];
    SH.push(s);const P={s,b,p:boxP(...b)};put('o',P);put('a',P);put('c',{s,b:l,p:boxP(...l)});}
  fillets();}
 const rawO=s=>s.t?quads(sideP(s.th,-s.hw,s.ring,s.te),sideP(s.th,s.hw,s.ring,s.te)):[boxP(...(s.h?[s.lo,s.c0,s.hi,s.c1]:[s.c0,s.lo,s.c1,s.hi]))];
 function trimEnds(p,a,b){p=p.slice();for(const e of[0,1]){let l=e?b:a;if(!l)continue;if(e)p.reverse();while(p.length>1){const d=hy(p[1][0]-p[0][0],p[1][1]-p[0][1]);if(d>l){p[0]=[p[0][0]+(p[1][0]-p[0][0])*l/d,p[0][1]+(p[1][1]-p[0][1])*l/d];break;}l-=d;p.shift();}if(e)p.reverse();}return p;}
 // 네거리 모퉁이 인도는 둥글게 (모퉁이 점에서 인도 폭만큼)
 function fillets(){const HS=SH.filter(s=>!s.t&&!s.loose&&s.h),VS=SH.filter(s=>!s.t&&!s.loose&&!s.h);
  for(const a of HS)for(const b of VS){if(b.c1<a.lo||b.c0>a.hi||a.c1<b.lo||a.c0>b.hi)continue;
   for(const[sx,x]of[[-1,b.c0],[1,b.c1]])for(const[sz,z]of[[-1,a.c0],[1,a.c1]]){if(!(sx<0?a.lo<x-.5:a.hi>x+.5)||!(sz<0?b.lo<z-.5:b.hi>z+.5))continue;const Q=pos([[x,z],[x-sx*SW,z],[x-sx*SW,z-sz*SW],[x,z-sz*SW]]),P=k=>[x-sx*SW*Math.cos(k*Math.PI/6),z-sz*SW*Math.sin(k*Math.PI/6)],m=[x-sx*SW,z-sz*SW];
    for(let k=0;k<3;k++){const A=P(k),B=P(k+1),s=(B[0]-A[0])*(m[1]-A[1])-(B[1]-A[1])*(m[0]-A[0])>0?1:-1,q=cut(Q,A,B,s);if(q.length>2&&area(q)>1e-5)put('c',{s:a,x:1,p:q});}}}}

 // ── 5. 면 만들기 : 16 단위 묶음마다 모아 두었다가 한 덩어리로 (화면 밖 묶음은 빨리 거르게) ──
 const WAS=new Map();   // 지난번에 이 묶음에 점이 몇 개였나 → 처음부터 그만큼 넉넉히
 function bag(f,x,z){const k=kc(fl(x/16),fl(z/16));let t=TL.get(k);if(!t)TL.set(k,t={});return t[f]||(t[f]=box0(k,f));}
 function box0(k,f){const w=WAS.get(k),m=Math.max(126,Math.ceil((w&&w[f]||0)*1.08/3)*3);return{n:0,m,P:new Float64Array(m),N:new Float32Array(m),C:new Float32Array(m),U:[]};}
 function more(b){b.m*=2;for(const k of['P','N','C']){const a=b[k],c=new a.constructor(b.m);c.set(a);b[k]=c;}}
 function v9(b,x,y,z,nx,ny,nz,r,g,l){let n=b.n;if(n+3>b.m)more(b);const P=b.P,N=b.N,C=b.C;P[n]=x;N[n]=nx;C[n++]=r;P[n]=y;N[n]=ny;C[n++]=g;P[n]=z;N[n]=nz;C[n++]=l;b.n=n;}
 const vx=(b,p,n,c,f=1)=>v9(b,p[0],p[1],p[2],n[0],n[1],n[2],c[0]*f,c[1]*f,c[2]*f);
 const FV=new Float64Array(7*64);
 function fan(f,q,dy,col,id){const b=bag(f,q[0][0],q[0][1]),tx=f.length>1,m=q.length,r=col[0],g=col[1],l=col[2];for(let k=0,o=0;k<m;k++,o+=7){const x=q[k][0],z=q[k][1],n=nrm(x,z,id);FV[o]=x;FV[o+1]=H(x,z,id)+dy;FV[o+2]=z;FV[o+3]=n[0];FV[o+4]=n[1];FV[o+5]=n[2];FV[o+6]=dark(x,z,id)*(tx?RTEX.vary(x,z):1);}
  for(let k=1;k<m-1;k++)for(let t=0;t<3;t++){const o=t===0?0:t===1?(k+1)*7:k*7,e=FV[o+6];v9(b,FV[o],FV[o+1],FV[o+2],FV[o+3],FV[o+4],FV[o+5],r*e,g*e,l*e);}}
 // 세운 면 : (x0,z0)→(x1,z1) 위 높이 t · 아래 높이 b · 보이는 쪽 (nx,nz)
 function wall(f,x0,z0,x1,z1,t0,t1,b0,b1,nx,nz,col,d0=1,d1=1){const b=bag(f,x0,z0),n=[nx,0,nz],A=[x0,t0,z0],B=[x1,t1,z1],C=[x1,b1,z1],D=[x0,b0,z0],s=(z1-z0)*nx-(x1-x0)*nz>0,Q=s?[[A,d0],[B,d1],[C,d1],[A,d0],[C,d1],[D,d0]]:[[A,d0],[C,d1],[B,d1],[A,d0],[D,d0],[C,d1]];for(const[p,d]of Q)vx(b,p,n,col,d);}
 // 아무 네모 (네 점) : toward 쪽을 보게
 function quad(f,a,b,c,d,col,to,fa=1,fb=1,fc=1,fd=1){const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],wx=d[0]-b[0],wy=d[1]-b[1],wz=d[2]-b[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=hy(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const s=nx*to[0]+ny*to[1]+nz*to[2]>=0;if(!s){nx=-nx;ny=-ny;nz=-nz;}const n=[nx,ny,nz],g=bag(f,a[0],a[2]),Q=s?[[a,fa],[b,fb],[c,fc],[a,fa],[c,fc],[d,fd]]:[[a,fa],[c,fc],[b,fb],[a,fa],[d,fd],[c,fc]];for(const[p,k]of Q)vx(g,p,n,col,k);}
 // 그림 입힌 면 : 점마다 그림 자리(u,v)와 밝기를 따로 줌
 function quadU(f,V,UV,col,to,F){const[a,b,c,d]=V,ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],wx=d[0]-b[0],wy=d[1]-b[1],wz=d[2]-b[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=hy(nx,ny,nz)||1,s=nx*to[0]+ny*to[1]+nz*to[2]>=0?1:-1,n=[nx/l*s,ny/l*s,nz/l*s],g=bag(f,a[0],a[2]);for(const k of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){vx(g,V[k],n,col,F?F[k]:1);if(UV)g.U.push(UV[k][0],UV[k][1]);}}
 // 길 면 · 길가 띠에 쓸 그림 고르기 (굴 속은 예전처럼 한 가지 색)
 const skin=(f,n,plain)=>f==='S'||!RTEX.on?[f,plain]:['T'+n,RTEX.tint(n)];
 const planked=(x,z,id)=>{if(!HB||!KD(id).old)return false;const c=cel(x,z);return!!c&&!!c.r.br&&over(x,z,H(x,z,id));};
 function plank(q,dy,id){const c=cel((q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2),h=!c||c.r.dir==='h',b=bag('Tplank',q[0][0],q[0][1]),V=q.map(([x,z])=>[[x,H(x,z,id)+dy,z],nrm(x,z,id),RTEX.vary(x,z),h?[z/2,x/1.5]:[x/2,z/1.5]]);for(let k=1;k<V.length-1;k++)for(const v of[V[0],V[k+1],V[k]]){vx(b,v[0],v[1],WHITE,v[2]);b.U.push(v[3][0],v[3][1]);}}
 function topS(f,q,s){const id=s.id,K=roadKind(s.R),mx=(q[0][0]+q[2][0])/2,mz=(q[0][1]+q[2][1])/2;if(RTEX.on&&f!=='S'&&planked(mx,mz,id))return plank(q,0,id);const[k,c]=skin(f,K.surf,s.col);fan(k,q,0,c,id);}
 function sideS(q,id){const f=TF(q,id),K=KD(id);if(RTEX.on&&f!=='S'&&planked((q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2,id))return plank(q,K.top,id);const[k,c]=skin(f,K.side,K.old?GRASS:SIDECOL);fan(k,q,K.top,c,id);}
 // 그 자리 맨 위에 깔린 길
 const who=(x,z)=>{const q=PC.get(kc(fl(x/CS),fl(z/CS)));let b=null;if(q)for(const p of q.a)if(inP(p,x,z,.02)){if(b&&roadKind(b.R).surf!==roadKind(p.s.R).surf)return null;if(!b||p.s.g>b.g||p.s.g===b.g&&p.s.ord>b.ord)b=p.s;}return b;};
 const over=(x,z,h)=>isWater(x,z)||h-groundAt(x,z)>1.5;   // 다리로 떠 있는 자리인지
 const deckO=(x,z,id,nx,nz)=>{const c=cel(x-nx*.3,z-nz*.3);if(!c||!c.r.br)return false;const h=H(x,z,id);return over(x,z,h)||over(x-nx*.6,z-nz*.6,h);},deckB=(x,z,id,on)=>{const h=H(x,z,id);return on?h-.42:max(h-5,min(h-.12,groundAt(x,z)-.12));};   // 인도 바깥 옆면이 내려가는 깊이 : 물 위는 상판 두께만큼 · 땅 위는 땅까지
 // 턱 : 경계석(줄눈이 있는 돌) + 턱 아래 그늘 · 옛길은 낮은 돌 한 줄, 흙길·자갈길은 턱 없음
 const curbIn=(a,b,nx,nz,id)=>{const K=KD(id),t=K.top,f=TF([a,a,b],id),h0=H(a[0],a[1],id),h1=H(b[0],b[1],id),d0=dark(a[0],a[1],id),d1=dark(b[0],b[1],id),pl=K.old&&planked((a[0]+b[0])/2-nx*.1,(a[1]+b[1])/2-nz*.1,id);
  if(f!=='S'&&RTEX.on&&K.old&&!K.edge&&!pl)return;
  if(f==='S'||!RTEX.on||K.old&&!K.edge||pl)return wall(f,a[0],a[1],b[0],b[1],h0+t,h1+t,h0-.03,h1-.03,nx,nz,pl?WOOD:K.old?K.rut?[.52,.42,.29]:[.5,.47,.4]:CURB,d0,d1);
  const l=hy(b[0]-a[0],b[1]-a[1]);if(l<.004)return;const dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,ed=!!K.edge,k=ed?'Tedge':'Tcurb',tl=ed?1.5:1.9,y=ed?t+.045:t+.006,w=ed?.135:.085,A=[a[0]-nx*w,a[1]-nz*w],Bq=[b[0]-nx*w,b[1]-nz*w],hA=H(A[0],A[1],id),hB=H(Bq[0],Bq[1],id),u0=(a[0]*dx+a[1]*dz)/tl,u1=u0+l/tl,c=RTEX.tint(ed?'edge':'curb'),U=[0,1,0],N3=[nx,0,nz];
  quadU(k,[[a[0],h0+y,a[1]],[b[0],h1+y,b[1]],[b[0],h1-.03,b[1]],[a[0],h0-.03,a[1]]],[[u0,.42],[u1,.42],[u1,.04],[u0,.04]],c,N3,[d0,d1,d1*.72,d0*.72]);
  quadU(k,[[a[0],h0+y,a[1]],[b[0],h1+y,b[1]],[Bq[0],hB+y,Bq[1]],[A[0],hA+y,A[1]]],[[u0,.42],[u1,.42],[u1,.96],[u0,.96]],c,U,[d0*1.05,d1*1.05,d1*1.05,d0*1.05]);
  if(ed)quadU(k,[[A[0],hA+y,A[1]],[Bq[0],hB+y,Bq[1]],[Bq[0],hB+t-.01,Bq[1]],[A[0],hA+t-.01,A[1]]],[[u0,.3],[u1,.3],[u1,.04],[u0,.04]],c,[-nx,0,-nz],[d0*.8,d1*.8,d1*.6,d0*.6]);
  const S=who((a[0]+b[0])/2+nx*.1,(a[1]+b[1])/2+nz*.1);if(S&&l>.05){const q=.2,sf=roadKind(S.R).surf,c2=RTEX.tint(sf),m=[(a[0]+b[0])/2+nx*q,(a[1]+b[1])/2+nz*q];if(planked(m[0],m[1],S.id))return;const P=(p,o,h)=>[p[0]+nx*o,H(p[0]+nx*o,p[1]+nz*o,S.id)+h,p[1]+nz*o];if(abs((P(a,0,0)[1]+P(b,0,0)[1])/2-H((a[0]+b[0])/2,(a[1]+b[1])/2,S.id))>.012)return;
   quadU('O'+sf,[P(a,0,.01),P(b,0,.01),P(b,q,.01),P(a,q,.01)],null,c2,U,[.6*d0*RTEX.vary(...a),.6*d1*RTEX.vary(...b),d1*RTEX.vary(b[0]+nx*q,b[1]+nz*q),d0*RTEX.vary(a[0]+nx*q,a[1]+nz*q)]);}};
 const curbOut=(a,b,nx,nz,id)=>{if(abs(a[0]-b[0])+abs(a[1]-b[1])<.004)return;if(DK.size){const c=cel((a[0]+b[0])/2-nx*.2,(a[1]+b[1])/2-nz*.2);if(c&&c.r.id===id&&c.r.tn&&!OPN.has(c.k)&&min(groundAt(a[0],a[1])-H(a[0],a[1],id),groundAt(b[0],b[1])-H(b[0],b[1],id))>.9)return;}const on=HB&&(deckO(a[0],a[1],id,nx,nz)||deckO(b[0],b[1],id,nx,nz));let ya=deckB(a[0],a[1],id,on),yb=deckB(b[0],b[1],id,on);
  if(CTC.size||TRN.size){const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,k=kc(fl((mx-nx*.2)/CS),fl((mz-nz*.2)/CS)),q=cel(mx+nx*.25,mz+nz*.25);if(CTC.has(k)||TRN.has(k))EDG.push([a,b,nx,nz,id,k]);if(q&&q.r.id!==id&&!(q.r.tn&&!OPN.has(q.k))){ya=min(ya,H(a[0],a[1],q.r.id)-.1);yb=min(yb,H(b[0],b[1],q.r.id)-.1);}}   // 바로 옆에 더 낮은 길이 있으면 그 길까지 (사이로 하늘이 비치던 것)
  const K=KD(id),t=K.top;if(K.old&&!on){const ha=H(a[0],a[1],id)+t,hb=H(b[0],b[1],id)+t,ga=groundAt(a[0],a[1]),gb=groundAt(b[0],b[1]);
   if(RTEX.on&&ha-ga<.5&&hb-gb<.5&&ha-ga>-.25&&hb-gb>-.25&&![.12,.3].some(o=>[.08,.5,.92].some(u=>zone(a[0]+(b[0]-a[0])*u+nx*o,a[1]+(b[1]-a[1])*u+nz*o)))){const P=(p,h)=>{const r=.12+.22*wob(p[0]*1.3,p[1]*1.3),x=p[0]+nx*r,z=p[1]+nz*r;return[x,max(groundAt(x,z)+.012,min(h,groundAt(x,z)+.02)),z];},l=hy(b[0]-a[0],b[1]-a[1]),n=max(1,Math.ceil(l/.45));let A=a,Ha=ha;
     for(let k=1;k<=n;k++){const u=k/n,Bq=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],Hb=H(Bq[0],Bq[1],id)+t;quadU('Tverge',[[A[0],Ha,A[1]],[Bq[0],Hb,Bq[1]],P(Bq,Hb),P(A,Ha)],null,RTEX.tint('verge'),[0,1,0],[1,1,.95,.95]);A=Bq;Ha=Hb;}return wall('A',a[0],a[1],b[0],b[1],ha-.03,hb-.03,min(ya,ga-.05),min(yb,gb-.05),nx,nz,[.47,.47,.30]);}
   return wall('A',a[0],a[1],b[0],b[1],ha,hb,min(ya,ga-.05),min(yb,gb-.05),nx,nz,max(ha-ga,hb-gb)>.5?STONE:[.47,.44,.28]);}
  wall('A',a[0],a[1],b[0],b[1],H(a[0],a[1],id)+t,H(b[0],b[1],id)+t,ya,yb,nx,nz,K.old?WOOD:SKIRT);};
 // 부드럽게 오르내리는 값 0~1 (풀섶 가장자리)
 const hsh=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-fl(v);},wob=(x,z)=>{const i=fl(x),j=fl(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(hsh(i,j)*(1-a)+hsh(i+1,j)*a)*(1-b)+(hsh(i,j+1)*(1-a)+hsh(i+1,j+1)*a)*b;};   // 물가에서 옆면이 톱니처럼 내려오지 않게 한 조각은 한 가지로
 // 산속에 있는 길 면·인도는 앞으로 당겨 그리지 않음 (비스듬히 보면 산비탈 위로 가는 점선이 비쳐 나오던 것)
 const TF=(q,id)=>{if(!DK.size)return'A';const c=cel((q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2);return c&&c.r.id===id&&(c.r.tn||CLS.has(c.k))&&!OPN.has(c.k)?'S':'A';};
 // 길 면
 function asphalt(){for(const[k,q]of PC){if(!q.a.length)continue;const i=fl(k/4096)-2048,j=k%4096-2048,c=CEL.get(k),un=c&&(c.r.tn||TRN.has(k)),X=i*CS,Z=j*CS;
   for(const lay of un?[1,0]:[0]){const A=un?q.a.filter(p=>(p.s.id===c.r.id)===!!lay):q.a;if(!A.length)continue;let full=null,top=0;for(const p of A){if(p.s.g>top)top=p.s.g;if(p.b&&p.b[0]<=X+1e-4&&p.b[1]<=Z+1e-4&&p.b[2]>=X+CS-1e-4&&p.b[3]>=Z+CS-1e-4&&(!full||p.s.g>full.s.g))full=p;}
    const g2=g=>g>1?2:g,id=lay?c.r.id:(full||A[0]).s.id,cell=boxP(X,Z,X+CS,Z+CS);if(c&&(!un||lay))DID.set(k,id);
    if(!full){for(const s of new Set(A.filter(p=>p.s.t).map(p=>p.s))){const O=q.o.filter(p=>p.s===s);if([[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5],[.5,.5]].every(([u,v])=>O.some(p=>inP(p,X+u*CS,Z+v*CS,-.02)||inP(p,X+u*CS,Z+v*CS,.001)&&u===.5&&v===.5))){full={s};break;}}}
    if(full&&g2(top)<=g2(full.s.g)){topS(un?TF(cell,id):'A',cell,full.s);continue;}
    const flat=abs(corner(i,j,id)+corner(i+1,j+1,id)-corner(i+1,j,id)-corner(i,j+1,id))<.004;let rest=flat?[cell]:[[cell[0],cell[1],cell[2]],[cell[0],cell[2],cell[3]]];
    for(const p of A.slice().sort((a,b)=>b.s.g-a.s.g||b.s.ord-a.s.ord)){if(!rest.length)break;for(const r of rest){const x=and(r,p.p);if(x)topS(un?TF(cell,id):'A',x,{id,R:p.s.R,col:p.s.col});}rest=minus(rest,p.p);}}}}
 // 높이가 다른 두 길이 맞닿은 데 : 높은 길 옆에 세운 면 (굴 어귀에서 만나는 길 사이로 하늘이 비치던 것)
 function step(a,b,nx,nz,id){const x=(a[0]+b[0])/2+nx*.03,z=(a[1]+b[1])/2+nz*.03,k=kc(fl(x/CS),fl(z/CS)),q=PC.get(k);if(!q)return;const l=layer(k,id);let o=null;for(const p of q.o)if(p.s.id!==id&&same(l,k,p)&&(!o||p.s.ord>o.ord)&&inP(p,x,z,.002))o=p.s;if(!o)return;const h0=H(a[0],a[1],id),h1=H(b[0],b[1],id),g0=H(a[0],a[1],o.id),g1=H(b[0],b[1],o.id);if(h0-g0<.06&&h1-g1<.06)return;wall('A',a[0],a[1],b[0],b[1],h0+topOf(id),h1+topOf(id),min(h0,g0)-.06,min(h1,g1)-.06,nx,nz,SKIRT);}
 // 깎은 길이 다른 길과 만나는 칸 금 : 두 면 높이가 조금 달라 실틈으로 하늘이 비치던 것 → 같은 색으로 메움
 let DID=new Map();
 function seams(){if(!TRN.size&&!CTC.size)return;const deep=u=>(!!u.r.tn||CLS.has(u.k))&&!OPN.has(u.k);for(const k of new Set([...TRN.keys(),...CTC])){const c=CEL.get(k);if(!c||deep(c))continue;const X=c.i*CS,Z=c.j*CS;for(const[a,b,p,q]of[[1,0,[1,0],[1,1]],[-1,0,[0,0],[0,1]],[0,1,[0,1],[1,1]],[0,-1,[0,0],[1,0]]]){const d=CEL.get(kc(c.i+a,c.j+b));if(!d||deep(d))continue;const ci=DID.get(k)||c.r.id,di=DID.get(d.k)||d.r.id;if(ci===di)continue;const u=[c.i+p[0],c.j+p[1]],v=[c.i+q[0],c.j+q[1]],h0=corner(...u,ci),h1=corner(...v,ci),g0=corner(...u,di),g1=corner(...v,di);if(abs(h0-g0)<.02&&abs(h1-g1)<.02)continue;const s=h0+h1>g0+g1?1:-1,A=[u[0]*CS,u[1]*CS],B=[v[0]*CS,v[1]*CS];quad('S',[A[0],max(h0,g0),A[1]],[B[0],max(h1,g1),B[1]],[B[0],min(h1,g1)-.06,B[1]],[A[0],min(h0,g0)-.06,A[1]],ROADCOL.street,[a*s,0,b*s]);}}}
 // 인도 : 길마다 가장자리 띠 − 다른 길 차도 → 남은 조각에 윗면·턱·바깥 옆면
 // 산속 굴 위를 지나는 길 : 굴 길과는 층이 다르므로 서로 자르지 않음 (굴 위에서 인도가 사라지던 것)
 const layer=(k,id)=>{const c=CEL.get(k);return c&&c.r.tn&&!OPN.has(k)?(id===c.r.id?1:2):0;},same=(l,k,p)=>!l||(p.s.id===CEL.get(k).r.id)===(l===1);
 function zoneOf(x,z,id){const k=kc(fl(x/CS),fl(z/CS)),q=PC.get(k);if(!q)return 0;const l=layer(k,id);if(!l)return zone(x,z);for(const p of q.c)if(same(l,k,p)&&inP(p,x,z))return 2;for(const p of q.o)if(same(l,k,p)&&inP(p,x,z))return 1;return 0;}
 function piece(q,id){sideS(q,id);for(let n=0,m=q.length-1;n<q.length;m=n++){const a=q[m],b=q[n],dx=b[0]-a[0],dz=b[1]-a[1],l=hy(dx,dz);if(l<.012)continue;const nx=dz/l,nz=-dx/l,k=zoneOf((a[0]+b[0])/2+nx*.03,(a[1]+b[1])/2+nz*.03,id);if(k===2)curbIn(a,b,nx,nz,id);else if(!k)curbOut(a,b,nx,nz,id);if(k&&(CTC.size||TRN.size))step(a,b,nx,nz,id);}}
 function trimmed(q,sh){q=pos(q);let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const[x,z]of q){x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z);}const K=new Set();for(let i=fl(x0/CS);i<=fl(x1/CS);i++)for(let j=fl(z0/CS);j<=fl(z1/CS);j++){const k=kc(i,j),c=PC.get(k);if(!c)continue;const l=layer(k,sh.id);for(const p of c.c)if((p.s!==sh||p.x)&&same(l,k,p))K.add(p);for(const p of c.o)if(p.s!==sh&&p.s.ord>sh.ord&&same(l,k,p))K.add(p);}
  let L=[q];for(const p of K){if(!L.length)break;L=minus(L,p.p);}for(const r of L)piece(r,sh.id);}
 const alone=(x,z,sh)=>{const q=PC.get(kc(fl(x/CS),fl(z/CS)));if(!q)return true;for(const p of q.o)if(p.s!==sh)return false;for(const p of q.c)if(p.s!==sh||p.x)return false;return true;};
 function walks(){for(const s of SH){const id=s.id;
   if(s.t){const p=s.th,n0=p.length;for(const[O0,I0]of[[s.A,s.a],[s.B,s.b]]){
    // 2.9.2 : 길 면이 꺾이는 데서는 반 칸씩 나눠 면을 따라가게 (넓은 한 장으로 놓아 차도가 인도 위로 까맣게 비쳐 나오던 것)
    const O=[],I=[];for(let k=0;k<n0;k++){O.push(O0[k]);I.push(I0[k]);if(k===n0-1)break;const l=max(hy(O0[k+1][0]-O0[k][0],O0[k+1][1]-O0[k][1]),hy(I0[k+1][0]-I0[k][0],I0[k+1][1]-I0[k][1]));if(l<.7)continue;const at2=(A,u)=>[A[k][0]+(A[k+1][0]-A[k][0])*u,A[k][1]+(A[k+1][1]-A[k][1])*u];let bumpy=false;for(const A of[O0,I0]){const h0=H(...A[k],id),h1=H(...A[k+1],id);for(const u of[.25,.5,.75])if(abs(H(...at2(A,u),id)-h0-(h1-h0)*u)>.03)bumpy=true;}
     if(bumpy)for(let m=1,c=Math.ceil(l/.5);m<c;m++){O.push(at2(O0,m/c));I.push(at2(I0,m/c));}}
    const n=O.length;for(let k=0;k<n-1;k++){const q=pos([O[k],O[k+1],I[k+1],I[k]]);if(abs(area(q))<1e-4)continue;const pts=[...q,[(q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2]];if(pts.every(([x,z])=>alone(x,z,s))&&s.e[0].k!==''&&s.e[1].k!==''||pts.every(([x,z])=>alone(x,z,s))&&k>0&&k<n-2){sideS(q,id);const ox=(O[k][0]+O[k+1][0]-I[k][0]-I[k+1][0]),oz=(O[k][1]+O[k+1][1]-I[k][1]-I[k+1][1]),l=hy(ox,oz)||1;curbIn(I[k],I[k+1],-ox/l,-oz/l,id);curbOut(O[k],O[k+1],ox/l,oz/l,id);}else trimmed(q,s);}}const n=n0;
    for(const e of[0,1])if(!s.e[e].k){const A=e?s.A[n-1]:s.A[0],B=e?s.B[n-1]:s.B[0],E=e?p[n-1]:p[0],F=e?p[n-2]:p[1],l=hy(F[0]-E[0],F[1]-E[1])||1,dx=(F[0]-E[0])/l*SW,dz=(F[1]-E[1])/l*SW,a=e?s.a[n-1]:s.a[0],b=e?s.b[n-1]:s.b[0];trimmed([a,b,[b[0]+dx,b[1]+dz],[a[0]+dx,a[1]+dz]],s);}
    continue;}
   if(s.loose){const X=s.lo,Z=s.c0,Y=X+CS,W=Z+CS;if(!s.sd[0])trimmed(boxP(X,Z,X+SW,W),s);if(!s.sd[1])trimmed(boxP(Y-SW,Z,Y,W),s);if(!s.sd[2])trimmed(boxP(X+(s.sd[0]?0:SW),Z,Y-(s.sd[1]?0:SW),Z+SW),s);if(!s.sd[3])trimmed(boxP(X+(s.sd[0]?0:SW),W-SW,Y-(s.sd[1]?0:SW),W),s);continue;}
   const at=(u,o)=>s.h?[u,o]:[o,u],kl=s.e[s.sg>0?0:1].k,kh=s.e[s.sg>0?1:0].k;
   for(const sd of[0,1]){const o=sd?s.c1:s.c0,d=sd?-SW:SW,nx=s.h?0:(sd?1:-1),nz=s.h?(sd?1:-1):0;let run=null;
    const emit=()=>{if(!run)return;const U=run,dk=HB?U.map(u=>deckO(...at(u,o),id,nx,nz)):null;run=null;for(let a=0;a<U.length-1;){let b=a+1;while(b+1<U.length&&U[b+1]-U[a]<=8.01){let bad=!!dk&&dk[b+1]!==dk[a];for(const f of[o,o+d]){const g=u=>{const[x,z]=at(u,f);return H(x,z,id);},h0=g(U[a]),h1=g(U[b+1]);for(let m=a+1;m<=b;m++)if(abs(g(U[m])-(h0+(h1-h0)*(U[m]-U[a])/(U[b+1]-U[a])))>.012){bad=true;break;}if(bad)break;}if(bad)break;b++;}
       const A=at(U[a],o),B=at(U[b],o),C=at(U[b],o+d),D=at(U[a],o+d);sideS(pos([A,B,C,D]),id);curbIn(D,C,-nx,-nz,id);curbOut(A,B,nx,nz,id);a=b;}};
    for(let u=s.lo;u<s.hi-1e-4;){const v=min(s.hi,(fl(u/CS+1e-4)+1)*CS),[x,z]=at((u+v)/2,o+d/2);if(alone(x,z,s)){if(!run)run=[u];run.push(v);}else{emit();const A=at(u,o),B=at(v,o),C=at(v,o+d),D=at(u,o+d);trimmed([A,B,C,D],s);}u=v;}emit();for(const[k,u,g]of[[kl,s.lo,-1],[kh,s.hi,1]]){if(k==='open'||k==='joint'||k==='bend')continue;if(!zone(...at(u+g*.03,o+d/2)))curbOut(at(u,o),at(u,o+d),s.h?g:0,s.h?0:g,id);}}   // 막다른 끝 : 양 귀퉁이 인도에도 옆면 (까맣게 비치던 것)
   for(const[k,a,b]of[[kl,s.lo,s.lo+SW],[kh,s.hi-SW,s.hi]]){if(k==='open'||k==='joint')continue;for(let t=s.c0+SW;t<s.c1-SW-1e-4;){const v=min(s.c1-SW,(fl(t/CS+1e-4)+1)*CS),A=at(a,t),C=at(b,v);trimmed(boxP(min(A[0],C[0]),min(A[1],C[1]),max(A[0],C[0]),max(A[1],C[1])),s);t=v;}}}}

 // ── 6. 가운데 줄 : 한 길의 곧은 토막·굽은 토막을 이어 한 줄로 → 차선·화단·가로등·다리·터널이 모두 이 줄을 따라감 ──
 function lines(){const by=new Map();for(const s of SH){if(s.loose)continue;if(!by.has(s.id))by.set(s.id,[]);by.get(s.id).push(s);}
  for(const[id,L]of by){let Q=L.map(s=>s.t?{pts:s.ring?s.th.slice():s.th.slice(s.e[0].x?1:0,s.e[1].x?-1:undefined),e:[s.e[0],s.e[1]],sh:[s],ring:!!s.ring}:{pts:[s.p0,s.p1],e:[s.e[0],s.e[1]],sh:[s],ring:false}).filter(q=>q.pts.length>1&&(q.ring||hy(q.pts[0][0]-q.pts[q.pts.length-1][0],q.pts[0][1]-q.pts[q.pts.length-1][1])>.02||q.pts.length>2));
   const eq=(a,b)=>hy(a[0]-b[0],a[1]-b[1])<.06,rev=q=>({pts:q.pts.slice().reverse(),e:[q.e[1],q.e[0]],sh:q.sh,ring:false});
   for(let go=true;go;){go=false;for(let a=0;a<Q.length&&!go;a++)for(let b=0;b<Q.length&&!go;b++){if(a===b||Q[a].ring||Q[b].ring)continue;let A=Q[a],B=Q[b];const J=e=>e.k==='bend'||e.k==='joint';if(!J(A.e[1]))continue;if(J(B.e[0])&&eq(A.pts[A.pts.length-1],B.pts[0])){}else if(J(B.e[1])&&eq(A.pts[A.pts.length-1],B.pts[B.pts.length-1]))B=rev(B);else continue;
      Q=Q.filter(q=>q!==Q[a]&&q!==Q[b]);Q.push({pts:A.pts.concat(B.pts.slice(1)),e:[A.e[0],B.e[1]],sh:A.sh.concat(B.sh),ring:false});go=true;}}
   const R=RR[id];for(const q of Q){const cum=[0];for(let n=1;n<q.pts.length;n++)cum.push(cum[n-1]+hy(q.pts[n][0]-q.pts[n-1][0],q.pts[n][1]-q.pts[n-1][1]));LN.push({R,id,w:R.w,hw:R.w*CS/2,g:RANK[R.type]||(isOldRoad(R.type)?1:2),pts:q.pts,cum,len:cum[cum.length-1],e:q.e,ring:q.ring,sh:new Set(q.sh),iv:[],gap:[]});}}}
 function at(L,s){const c=L.cum,p=L.pts;let a=0,b=c.length-1;if(L.ring)s=((s%L.len)+L.len)%L.len;while(b-a>1){const m=(a+b)>>1;if(c[m]<=s)a=m;else b=m;}const l=c[b]-c[a]||1,tx=(p[b][0]-p[a][0])/l,tz=(p[b][1]-p[a][1])/l,u=s-c[a];return{x:p[a][0]+tx*u,z:p[a][1]+tz*u,tx,tz,k:a};}
 const off=(q,o)=>[q.x-q.tz*o,q.z+q.tx*o];

 // ── 7. 교차로 : 가운데 줄을 따라가며 다른 길과 실제로 겹친 구간을 찾음 → 서로 겹친 구간끼리 한 교차로 ──
 function junctions(){const IV=[];
  for(const L of LN){const ts=[-1,-.5,0,.5,1].map(t=>t*(L.hw-SW)),hit=s=>{const q=at(L,s);let o=null;for(const t of ts){const[x,z]=off(q,t),k=kc(fl(x/CS),fl(z/CS)),c=PC.get(k);if(!c||c.o.length<2&&(!c.o.length||L.sh.has(c.o[0].s)))continue;const e=CEL.get(k);if(e&&e.r.tn)continue;for(const p of c.o)if(!L.sh.has(p.s)&&!p.s.loose&&inP(p,x,z)){(o||(o=new Set())).add(p.s.id);}}return o;};
   let cur=null;const D=.25,N=Math.ceil(L.len/D),fine=(a,b,on)=>{for(let n=0;n<7;n++){const m=(a+b)/2;if(!!hit(m)===on)b=m;else a=m;}return(a+b)/2;};
   for(let n=0;n<=N;n++){const s=min(L.len,n*D),h=hit(s);if(h){if(!cur)cur={L,s0:n?fine(s-D,s,true):0,s1:s,ids:new Set(h)};cur.s1=s;for(const i of h)cur.ids.add(i);}else if(cur){cur.s1=fine(s-D,s,false);IV.push(cur);cur=null;}}
   if(cur){cur.s1=L.len;IV.push(cur);}
   if(L.ring){const M=IV.filter(v=>v.L===L);if(M.length>1&&M[0].s0<.01&&M[M.length-1].s1>L.len-.01){const z=M[M.length-1];M[0].s0=z.s0-L.len;for(const i of z.ids)M[0].ids.add(i);IV.splice(IV.indexOf(z),1);}}
   else for(const e of[0,1]){const E=L.e[e];if(!E.ids||!E.ids.size)continue;const s=e?L.len:0,v=IV.find(v=>v.L===L&&(e?v.s1>s-.3:v.s0<.3));if(v){for(const i of E.ids)v.ids.add(i);if(e)v.s1=s;else v.s0=0;}else IV.push({L,s0:s,s1:s,ids:new Set(E.ids)});}}
  for(const v of IV){const q=at(v.L,(v.s0+v.s1)/2);v.x=q.x;v.z=q.z;v.r=(v.s1-v.s0)/2+v.L.hw;v.u=v;}
  const root=v=>{while(v.u!==v)v=v.u=v.u.u;return v;},join=(a,b)=>{a=root(a);b=root(b);if(a!==b)a.u=b;};
  const byId=new Map();for(const v of IV){if(!byId.has(v.L.id))byId.set(v.L.id,[]);byId.get(v.L.id).push(v);}
  for(const a of IV)for(const id of a.ids)for(const b of byId.get(id)||[])if(a!==b&&b.ids.has(a.L.id)&&hy(a.x-b.x,a.z-b.z)<a.r+b.r+.8)join(a,b);
  // 한 길에서 바로 이웃한 두 교차로(횡단보도 둘이 들어갈 자리가 없음)는 하나로
  for(const L of LN){L.iv=IV.filter(v=>v.L===L).sort((a,b)=>a.s0-b.s0);const o=[];for(const v of L.iv){const p=o[o.length-1];if(p&&v.s0-p.s1<2.6){p.s1=max(p.s1,v.s1);for(const i of v.ids)p.ids.add(i);join(p,v);v.dead=true;}else o.push(v);}L.iv=o;}
  const G=new Map();for(const v of IV){const r=root(v);if(!G.has(r))G.set(r,[]);if(!v.dead)G.get(r).push(v);}
  for(const V of G.values()){if(!V.length)continue;const J={V,arms:[],ring:V.some(v=>v.L.ring)};for(const v of V){v.J=J;if(v.L.ring){J.arms.push({ring:1},{ring:1});continue;}for(const e of[0,1]){const s=e?v.s1:v.s0;if((e?v.L.len-s:s)<1.1)continue;J.arms.push({v,L:v.L,s,e});}}
   J.cross=J.arms.length>=3;
   if(!J.cross&&J.arms.length===2&&!J.ring){const[a,b]=J.arms,p=at(a.L,a.s),q=at(b.L,b.s),d=(p.tx*q.tx+p.tz*q.tz);if(abs(d)>.95&&abs(-(q.x-p.x)*p.tz+(q.z-p.z)*p.tx)<.7)J.pass=true;}
   J.sig=J.cross&&!J.ring&&J.arms.every(a=>a.L.g>1&&(()=>{const q=at(a.L,a.s);return abs(q.tx)>.999||abs(q.tz)>.999;})())&&V.every(v=>v.L.g>1);JN.push(J);}}

 // ── 8. 칠 : 길 면을 그대로 따라 붙는 얇은 띠 (비탈에서 묻히거나 뜨지 않게 칸 경계·꺾임마다 나눔) ──
 const DY=.022;
 function lay(a,b,c,d,col,id){const mx0=(a[0]+d[0])/2,mz0=(a[1]+d[1])/2,mx1=(b[0]+c[0])/2,mz1=(b[1]+c[1])/2,dx=mx1-mx0,dz=mz1-mz0,ts=[0];   // a→b 왼쪽 줄 · d→c 오른쪽 줄
  for(const[p,q]of[[mx0,dx],[mz0,dz],[mx0-mz0,dx-dz]]){if(abs(q)<1e-6)continue;const lo=min(p,p+q),hi=max(p,p+q);for(let k=Math.ceil(lo/CS-1e-6);k*CS<=hi+1e-6;k++){const t=(k*CS-p)/q;if(t>.004&&t<.996)ts.push(t);}}
  ts.push(1);ts.sort((p,q)=>p-q);const E=(p,q,t)=>{const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;return[x,H(x,z,id),z];},A=ts.map(t=>E(a,b,t)),B=ts.map(t=>E(d,c,t)),len=hy(dx,dz);
  for(let s=0;s<ts.length-1;){let e=s+1;while(e+1<ts.length&&(ts[e+1]-ts[s])*len<=10){let bad=false;for(const Q of[A,B])for(let m=s+1;m<=e;m++)if(abs(Q[m][1]-(Q[s][1]+(Q[e+1][1]-Q[s][1])*(ts[m]-ts[s])/(ts[e+1]-ts[s])))>.008){bad=true;break;}if(bad)break;e++;}
   const g=bag('B',A[s][0],A[s][2]),V=[A[s],A[e],B[e],B[s]].map(p=>[[p[0],p[1]+DY,p[2]],nrm(p[0],p[2],id),dark(p[0],p[2],id)]);for(const k of[0,2,1,0,3,2])vx(g,V[k][0],V[k][1],col,V[k][2]);s=e;}}
 // 줄 L 의 s0~s1 구간에 옆으로 o 만큼 떨어진 폭 w 띠 (꺾인 곳은 두 줄이 만나는 점까지)
 function stroke(L,s0,s1,o,w,col){if(s1-s0<.03)return;const K=[s0];if(!L.ring||s0>=0&&s1<=L.len)for(let n=1;n<L.cum.length-1;n++)if(L.cum[n]>s0+.01&&L.cum[n]<s1-.01)K.push(L.cum[n]);if(L.ring&&!(s0>=0&&s1<=L.len))for(let s=s0+1;s<s1-.2;s+=1)K.push(s);K.push(s1);
  const N=K.map((s,n)=>{const a=at(L,n?s-.005:s),b=at(L,n<K.length-1?s+.005:s),q=at(L,s);let nx=-a.tz-b.tz,nz=a.tx+b.tx;const l=hy(nx,nz)||1;nx/=l;nz/=l;const c=min(2.5,1/max(.4,nx*-a.tz+nz*a.tx));return[q.x,q.z,nx*c,nz*c];}),P=(n,d)=>[N[n][0]+N[n][2]*d,N[n][1]+N[n][3]*d];
  for(let n=0;n<K.length-1;n++)lay(P(n,o-w/2),P(n+1,o-w/2),P(n+1,o+w/2),P(n,o+w/2),col,L.id);}
 const bar=(x,z,tx,tz,l,w,col,id)=>{const nx=-tz*w/2,nz=tx*w/2,a=tx*l/2,b=tz*l/2;lay([x-a-nx,z-b-nz],[x+a-nx,z+b-nz],[x+a+nx,z+b+nz],[x-a+nx,z-b+nz],col,id);};
 const XL=.78,XO=.42,ST=.28;   // 횡단보도 길이 · 교차로 밖으로 나오는 만큼 · 정지선까지 틈
 // 횡단보도 하나 : 차도 폭에 꼭 맞게 고르게 · 길 폭 따라 줄 수만 달라짐
 function zebra(L,s,mid){const q=at(L,s),span=L.hw-SW-.08,ws=.21,n=max(3,Math.round((2*span+.2)/.43)),st=(2*span-ws)/(n-1);for(let k=0;k<n;k++){const[x,z]=off(q,-span+ws/2+st*k);bar(x,z,q.tx,q.tz,XL,ws,WHT,L.id);}
  for(let a=-1;a<=1;a+=.25)for(const b of[-.4,0,.4]){const[x,z]=off({x:q.x+q.tx*b,z:q.z+q.tz*b,tx:q.tx,tz:q.tz},a*L.hw);XC.add(kc(fl(x/CS),fl(z/CS)));}
  const M={x:q.x,z:q.z,tx:q.tx,tz:q.tz,hw:L.hw,id:L.id};if(!mid)M.j=1;MIDCW.push(M);CROSS.push({x:q.x,z:q.z,tx:q.tx,tz:q.tz,L,s});return M;}
 const stopLine=(L,s,dir,yieldL)=>{const q=at(L,s),a=.15,b=L.hw-SW-.17;if(b-a<.4)return;if(yieldL){for(let t=a+.12;t<b;t+=.42){const[x,z]=off(q,dir*t);bar(x,z,q.tx,q.tz,.13,.24,WHT,L.id);}return;}const[x,z]=off(q,dir*(a+b)/2);bar(x,z,-q.tz,q.tx,b-a,.14,WHT,L.id);};
 const GAP=XO+ST+.07;
 const nearB=(i,j)=>{for(let a=-5;a<=5;a+=2)for(let b=-5;b<=5;b+=2)if(occ.has(key(i+a,j+b)))return true;return false;};   // 둘레에 건물이 있는지 (바깥길의 가로등·길 가운데 횡단보도는 사는 곳 가까이만)
 function crossings(){MIDCW=[];MIDR=new Map();
  for(const J of JN){if(!J.cross)continue;for(const a of J.arms){if(a.ring||roadKind(a.L.R).old)continue;const L=a.L,o=a.e?1:-1;zebra(L,a.s+o*(XO-XL/2));if(L.g>1)stopLine(L,a.s+o*(XO+ST),-o,J.ring);}}
  // 직접 칠한 횡단보도 : 그 자리 길 폭 전체에 하나
  const C=new Map();for(const c of CEL.values())if(c.r.cw&&!c.isl&&!c.r.tn){const k=c.r.id+'|'+c.r.idx;if(!C.has(k))C.set(k,[0,0,0,c.r.id]);const v=C.get(k);v[0]+=cx(c.i);v[1]+=cz(c.j);v[2]++;}
  const mids=[];for(const[X,Z,n,id]of C.values()){let b=null;for(const L of LN)if(L.id===id){const p=near(L,X/n,Z/n);if(!b||p.d<b.d)b={L,s:p.s,d:p.d};}if(b&&b.d<b.L.hw+1&&!b.L.iv.some(v=>b.s>v.s0-1.7&&b.s<v.s1+1.7)&&!mids.some(m=>m.L===b.L&&abs(m.s-b.s)<1.6))mids.push(b);}
  // 길 중간 횡단보도 : 교차로에서 120m 넘게 떨어진 곳에 약 200m 마다
  for(const L of LN){if(L.g<2||L.ring||L.len<12)continue;const E=[];let a=0;for(const v of[...L.iv,null]){const b=v?v.s0:L.len;E.push([a,b,a>0||L.iv.some(q=>q.s0<=0),!!v]);a=v?v.s1:0;}
   for(const[a,b,ja,jb]of E){const l=a+(ja?12:6),h=b-(jb?12:6);if(h<l)continue;const n=max(1,Math.round((h-l)/24)+(h-l>30?1:0)),st=n>1?(h-l)/(n-1):0;for(let k=0;k<n;k++){const s0=n>1?l+st*k:(l+h)/2,s=[0,2,-2,4,-4,6,-6].map(d=>s0+d).find(s=>{const p=at(L,s-2.2),q=at(L,s+2.2);return s>a+2&&s<b-2&&p.tx*q.tx+p.tz*q.tz>.93;});if(s===undefined||mids.some(m=>m.L===L&&abs(m.s-s)<9))continue;const q=at(L,s),c=cel(q.x+q.tz*.2,q.z+q.tx*.2);if(!c||c.r.id!==L.id||c.r.br||c.r.tn||TRN.has(c.k)||nearBr(c.i,c.j)||[-1.3,0,1.3].some(d=>zone(...off(at(L,s+d),0))!==2))continue;
     if(R3.some(([x,z,r])=>hy(q.x-x,q.z-z)<r+8)||L.R.gate&&!nearB(c.i,c.j))continue;mids.push({L,s,auto:c});}}}
  for(const m of mids){const M=zebra(m.L,m.s,true);if(m.L.g>1){stopLine(m.L,m.s-XL/2-ST,1);stopLine(m.L,m.s+XL/2+ST,-1);}(m.L.mid||(m.L.mid=[])).push(m.s);if(m.auto){M.k=m.auto.key;if(!MIDR.has(m.L.id))MIDR.set(m.L.id,[]);MIDR.get(m.L.id).push(M.k);}}}
 let R3=[];
 function near(L,x,z){let b={d:1e9,s:0};for(let n=0;n<L.pts.length-1;n++){const p=L.pts[n],q=L.pts[n+1],dx=q[0]-p[0],dz=q[1]-p[1],l2=dx*dx+dz*dz||1,t=max(0,min(1,((x-p[0])*dx+(z-p[1])*dz)/l2)),d=hy(p[0]+dx*t-x,p[1]+dz*t-z);if(d<b.d)b={d,s:L.cum[n]+t*(L.cum[n+1]-L.cum[n])};}return b;}
 // 비어 있는 구간 : 교차로·횡단보도·막다른 끝을 뺀 나머지 → 차선은 여기에만
 function spans(L){const G=[];for(const v of L.iv){if(v.J.pass)continue;const c=v.J.cross&&!roadKind(L.R).old?GAP:0;G.push([v.s0-c,v.s1+c]);}for(const s of L.mid||[])G.push([s-XL/2-ST-.07,s+XL/2+ST+.07]);
  if(!L.ring){if(!L.e[0].k)G.push([-1,SW+.3]);if(!L.e[1].k)G.push([L.len-SW-.3,L.len+1]);}G.sort((a,b)=>a[0]-b[0]);const o=[];let s=0;for(const[a,b]of G){if(a-s>.35)o.push([s,a]);s=max(s,b);}if(L.len-s>.35)o.push([s,L.len]);return o;}
 function marks(deco){for(const L of LN){L.free=spans(L);if(L.g<2)continue;const e=L.hw-SW-.12;
   if(L.ring){if(L.g>2)for(const[a,b]of L.free)for(let s=a+.4;s+1.2<b;s+=2.2)stroke(L,s,s+1.2,0,.09,WHT);continue;}
   for(const[a,b]of L.free){for(const o of[-e,e])stroke(L,a,b,o,.05,WHT);
    if(L.g===2){for(const o of[-.09,.09])stroke(L,a,b,o,.07,YEL);continue;}
    // 대로 : 가운데는 화단(짧은 토막은 겹 중앙선) · 한쪽 두 차로를 흰 점선으로 나눔
    const m=(.42+e)/2;for(let s=a+.25;s+1.3<=b;s+=2.1)for(const o of[-m,m])stroke(L,s,s+1.3,o,.10,WHT);
    const p=a+2.0,q=b-2.0;let G=[];if(q-p>3){let s=p,on=null;for(let u=p;u<=q+.01;u+=.5){const w=at(L,u),c=cel(w.x+.01,w.z+.01),ok=c&&!c.r.br&&!c.r.tn&&!TRN.has(c.k)&&zone(w.x,w.z)===2;if(ok&&on===null)on=u;if((!ok||u+.5>q+.01)&&on!==null){if(u-on>3)G.push([on,ok?q:u-.5]);on=null;}}}
    let s=a;for(const[x,y]of G){for(const o of[-.09,.09])stroke(L,s,x-.5,o,.07,YEL);for(const o of[-.46,.46])stroke(L,x-.35,y+.35,o,.06,YEL);median(L,x,y,deco);s=y+.5;}for(const o of[-.09,.09])stroke(L,s,b,o,.07,YEL);}}}
 // 옛길 꾸미기 : 바퀴 자국 · 구불구불한 풀 가장자리 · 가운데 풀 · 길가 풀포기와 들꽃·돌멩이 (자리마다 정해져 있어 다시 그려도 그대로)
 function ribbon(f,L,a,b,n,row,y){const ti=RTEX.tint(f.slice(1));let P=null;const m=max(1,Math.ceil((b-a)/.42));for(let k=0;k<=m;k++){const s=a+(b-a)*k/m,q=at(L,s),R=row(s,q,k===0||k===m);if(!R){P=null;continue;}const C=R.map(([o,t])=>{const[x,z]=off(q,o);return[[x,H(x,z,L.id)+y,z],t*RTEX.vary(x,z)];});if(P)for(let c=0;c<C.length-1;c++)quadU(f,[P[c][0],C[c][0],C[c+1][0],P[c+1][0]],null,ti,[0,1,0],[P[c][1],C[c][1],C[c+1][1],P[c+1][1]]);P=C;}}
 function tuft(x,z,y,r){const g=bag('P',x,z),C=[[.36,.50,.20],[.45,.60,.25],[.55,.68,.31]],n=[0,1,0];for(let k=0;k<3;k++){const a=r*6.28+k*2.1,h=.07+.08*hsh(x*31+k,z*17),w=.02,dx=Math.cos(a),dz=Math.sin(a),bx=x+dx*.02,bz=z+dz*.02,A=[bx-dz*w,y,bz+dx*w],B2=[bx+dz*w,y,bz-dx*w],T3=[bx+dx*h*.55,y+h,bz+dz*h*.55],c=C[k];for(const V of[[A,B2,T3],[A,T3,B2]])for(const v of V)vx(g,v,n,c,v===T3?1.12:.72);}}
 function bud(x,z,y,c,r){const g=bag('P',x,z),h=y+.13,w=.032,P=[[x+w,h,z],[x,h,z+w],[x-w,h,z],[x,h,z-w]],t=[x,h+.035,z],n=[0,1,0];for(let k=0;k<4;k++){for(const v of[t,P[(k+1)%4],P[k]])vx(g,v,n,c,v===t?1.1:.9);}const s=.008,A=[x-s,y,z],B2=[x+s,y,z],C=[x,h,z];for(const V of[[A,B2,C],[A,C,B2]])for(const v of V)vx(g,v,n,[.40,.55,.24]);}
 function pebble(x,z,y,r){const g=bag('P',x,z),w=.03+.045*r,P=[0,1,2,3,4].map(k=>{const a=k*1.2566+r*6;return[x+Math.cos(a)*w*(.8+.4*hsh(k,r*99)),y-.01,z+Math.sin(a)*w*(.8+.4*hsh(r*77,k))];}),t=[x,y+w*.75,z],c=r>.5?[.66,.63,.57]:[.56,.54,.50];for(let k=0;k<5;k++){const a=P[k],b=P[(k+1)%5],mx=(a[0]+b[0])/2-x,mz=(a[2]+b[2])/2-z,l=hy(mx,mz)||1;for(const v of[t,b,a])vx(g,v,[mx/l*.7,.7,mz/l*.7],c);}}
 function oldEdges(){if(!RTEX.on)return;const FL=[[1,.86,.30],[1,1,.96],[.93,.55,.72],[.66,.55,.92],[.98,.62,.35]];
  for(const L of LN){const K=roadKind(L.R);if(!K.old)continue;const e=L.hw-SW,dry=(s,q)=>{const c=cel(q.x+.01,q.z+.01);return c&&c.r.id===L.id&&!c.r.tn&&!TRN.has(c.k)&&!(c.r.br&&planked(q.x,q.z,L.id));};
   for(const[a,b]of L.free){if(K.rut){const R=L.w>1?[-1.12,-.5,.5,1.12]:[-.27,.27];for(const o of R)ribbon('O'+K.surf,L,a,b,3,(s,q,end)=>dry(s,q)?[[o-.15,1],[o,end?1:.80-.06*wob(s,o*3)],[o+.15,1]]:null,.011);
      for(const o of L.w>1?[0]:[0])ribbon('Overge',L,a,b,2,(s,q,end)=>{const w=end?0:max(0,wob(q.x*.55+7,q.z*.55)-.36)*(L.w>1?.34:.22);return dry(s,q)&&w>.004?[[o-w,.94],[o+w,.94]]:null;},.014);}
     if(K.soft)for(const sd of[-1,1])ribbon('Overge',L,a,b,2,(s,q,end)=>{const w=end?0:K.soft*(.12+.88*wob(q.x*1.25+sd*3.1,q.z*1.25));return dry(s,q)?sd>0?[[e-w,.92],[e+.01,1]]:[[-e-.01,1],[-e+w,.92]]:null;},.018);}
   for(const sd of[-1,1])for(let s=.35;s<L.len-.3;s+=.62){const q=at(L,s),r=hsh(q.x*7.3+sd,q.z*5.1),r2=hsh(q.z*9.7,q.x*3.3+sd),o=sd*(L.hw-.03-r*(K.edge?.20:.34)),[x,z]=off(q,o);if(r2<.18||!dry(s,q)||zone(x,z)!==1)continue;const c=cel(x,z);if(!c||c.r.id!==L.id)continue;const y=H(x,z,L.id)+K.top;if(r2<.72)tuft(x,z,y-.01,r);else if(r2<.86)pebble(x,z,y,r);else{tuft(x,z,y-.01,r);const c2=FL[fl(hsh(fl(q.x/9),fl(q.z/9))*5)];bud(x+.05,z+.02,y,c2,r);bud(x-.04,z+.05,y-.03,c2,r);}}}}
 // 요즘 길 잔손질 : 맨홀 · 빗물받이 · 덧댄 자리 · 차로 화살표 · 횡단보도 앞 점자블록
 const DU=(u,v,w,h)=>[[u,v],[u+w,v],[u+w,v+h],[u,v+h]].map(([a,b])=>[a/2,1-b/2]);
 function decal(q,o,hl,hw2,uv,y=.02){const c=(a,b)=>{const[x,z]=off({x:q.x+q.tx*a,z:q.z+q.tz*a,tx:q.tx,tz:q.tz},o+b);return[x,H(x,z,q.id)+y,z];};quadU('Ddecal',[c(-hl,-hw2),c(hl,-hw2),c(hl,hw2),c(-hl,hw2)],uv,WHITE,[0,1,0]);}
 function manhole(q,o,r,k){const g=bag('Ddecal',q.x,q.z),[x,z]=off(q,o),P=n=>{const a=n/12*6.28319;return[x+Math.cos(a)*r,z+Math.sin(a)*r,(k?1.5:.5)+Math.cos(a)*.496,.5+Math.sin(a)*.496];},v=([x,z,u,w])=>{vx(g,[x,H(x,z,q.id)+.02,z],nrm(x,z,q.id),WHITE);g.U.push(u/2,1-w/2);};for(let n=0;n<12;n++){v([x,z,k?1.5:.5,.5]);v(P(n+1));v(P(n));}}
 function arrow(L,s,dir,o,turn){const q=at(L,s);const f=(a,b)=>off({x:q.x+q.tx*a*dir,z:q.z+q.tz*a*dir,tx:q.tx*dir,tz:q.tz*dir},b),w=.035;lay(f(-.36,o*dir-w),f(.10,o*dir-w),f(.10,o*dir+w),f(-.36,o*dir+w),WHT,L.id);
  if(!turn)lay(f(.08,o*dir-.11),f(.34,o*dir-.004),f(.34,o*dir+.004),f(.08,o*dir+.11),WHT,L.id);else{const t=turn;lay(f(.04,o*dir),f(.10,o*dir),f(.10,o*dir+t*.12),f(.04,o*dir+t*.12),WHT,L.id);lay(f(-.03,o*dir+t*.11),f(.17,o*dir+t*.11),f(.075,o*dir+t*.25),f(.065,o*dir+t*.25),WHT,L.id);}}
 function details(){if(!RTEX.on)return;for(const L of LN){if(roadKind(L.R).old||L.ring)continue;const e=L.hw-SW,ok=(q,o)=>{const[x,z]=off(q,o),c=cel(x,z);if(!c||c.r.id!==L.id||c.r.tn||c.r.br||TRN.has(c.k)||zone(x,z)!==2)return false;const s=who(x,z);return!!s&&s.id===L.id;};
   for(const[a,b]of L.free){if(b-a<1.6)continue;for(let s=a+.8;s<b-.6;s+=3.1){const q=at(L,s);q.id=L.id;const r=hsh(q.x*3.7,q.z*4.9),r2=hsh(q.z*2.3,q.x*8.1),sd=r2<.5?-1:1;
      if(r<.34){const o=L.g<2?sd*.2:sd*e*(L.g>2?.66:.52);if(ok(q,o)&&ok(at(L,s+.2),o))manhole(q,o,L.g<2?.10:.125,r<.17?1:0);}
      else if(r<.56&&L.g>1){const o=sd*e*(.3+.35*r2),l=.35+.5*r2,w=.16+.14*hsh(r*91,r2*57);if(ok(at(L,s-l),o)&&ok(at(L,s+l),o)){const t=.80*RTEX.tint('asphalt')[0],c=(a2,b2)=>{const[x,z]=off(at(L,s+a2),o+b2);return[x,H(x,z,L.id)+.012,z];};quadU('Oasphalt',[c(-l,-w),c(l,-w),c(l,w),c(-l,w)],null,[t,t,t*1.02],[0,1,0]);}}
      if(L.g>1||r>.6)for(const d of[-1,1]){const o=d*(e-.055),p=at(L,s+.9+d*.5);p.id=L.id;if(s+.9+d*.5>b-.3||!ok(p,o)||hsh(p.x*5.1,p.z*6.3)<.3)continue;decal(p,o,.15,.042,DU(0,1,1,.5),.019);}}
    // 교차로 앞 차로 화살표 (오른쪽 통행)
    if(L.g>1)for(const d of[-1,1]){const s=d>0?b-.62:a+.62,v=L.iv.find(v=>v.J.cross&&!v.J.ring&&abs((d>0?v.s0-GAP:v.s1+GAP)-(d>0?b:a))<.05);if(!v||b-a<2.4)continue;const q=at(L,s);if(!ok(q,d*e*.5))continue;if(L.g>2){const m=(.42+e)/2;arrow(L,s,d,d*(.42+m)/2+0*d,-1);arrow(L,s,d,d*(m+e)/2,0);}else arrow(L,s,d,d*e*.52,0);}}}
  // 점자블록 : 횡단보도 양 끝 인도
  for(const m of CROSS){const L=m.L;if(L.g<2)continue;const q=at(L,m.s);q.id=L.id;for(const d of[-1,1]){const n=3,l=XL/n/2;for(let k=0;k<n;k++){const p=at(L,m.s-XL/2+l+k*2*l);p.id=L.id;const o=d*(L.hw-SW+.17),[x,z]=off(p,o),[x2,z2]=off(p,d*(L.hw-SW+.03));if(zone(x,z)!==1||zone(x2,z2)!==1)continue;const c=cel(x,z);if(!c||c.r.id!==L.id)continue;decal(p,o,l,.07,DU(1,1,1,.55),topOf(L.id)+.008);}}}}

 // 대로 가운데 화단 : 양 끝이 둥근 돌 테두리 + 잔디 · 나무는 60m 마다
 let MED=[];function median(L,a,b,deco){MED.push([L,a,b]);const w=.33,h=.26,K=[];const ring=(s,k)=>{const q=at(L,s),r=w*Math.sqrt(max(0,1-k*k));K.push([s,r]);};for(const k of[-1,-.8,-.5,0])ring(a+w+k*w,k);for(let s=a+w+1;s<b-w-.3;s+=1.5)K.push([s,w]);for(const k of[0,.5,.8,1])ring(b-w+k*w,k);
  const P=K.map(([s,r])=>{const q=at(L,s),f=(o,y)=>{const[x,z]=off(q,o);return[x,H(x,z,L.id)+y,z];};return{l:f(-r,h),r:f(r,h),l0:f(-r,0),r0:f(r,0),li:f(-max(0,r-.09),h+.015),ri:f(max(0,r-.09),h+.015),n:[-q.tz,0,q.tx]};}),U=[0,1,0];
  for(let n=0;n<P.length-1;n++){const p=P[n],q=P[n+1];quad('A',p.l,q.l,q.l0,p.l0,CURB,[-p.n[0],0,-p.n[2]]);quad('A',p.r,q.r,q.r0,p.r0,CURB,p.n);quad('A',p.l,q.l,q.r,p.r,CAPC,U);quad('A',p.li,q.li,q.ri,p.ri,GRASS,U);}
  for(let s=a+1.6;s<b-1.2;s+=6){const q=at(L,s),t=new T.Group();treeAt(t,0,0,.8,'#3f8f3f',L.id);t.position.set(q.x,H(q.x,q.z,L.id)+h,q.z);deco.add(t);}}

 // 회전교차로 가운데 섬 : 턱 안쪽을 낮은 잔디 둔덕으로 채우고 나무 하나 · 둘레에 꽃
 function islands(deco){for(const s of SH){if(!s.ring)continue;const[x,z,r]=s.ring,R0=r-s.hw+.02,n=28,id=s.id,P=(q,h)=>Array.from({length:n+1},(_,k)=>{const a=k/n*Math.PI*2,X=x+Math.cos(a)*R0*q,Z=z+Math.sin(a)*R0*q;return[X,(q>.99?H(X,Z,id):H(x+Math.cos(a)*R0,z+Math.sin(a)*R0,id)*q+max(groundAt(x,z)+.14,H(x+R0,z,id)-.2)*(1-q))+h,Z];}),A=P(1,TOP-.01),B=P(.72,.22),C=P(.3,.34),top=[x,max(groundAt(x,z),C[0][1]-.34)+.38,z],U=[0,1,0];
   for(let k=0;k<n;k++){quad('A',A[k],A[k+1],B[k+1],B[k],GRASS,U);quad('A',B[k],B[k+1],C[k+1],C[k],GRASS,U);quad('A',C[k],C[k+1],top,top,GRASS,U);}
   const t=new T.Group();treeAt(t,0,0,1.3,'#3f8f3f',id);t.position.set(x,top[1]-.04,z);deco.add(t);const F=['#f2a0b4','#ffd76a','#ffffff'];for(let k=0;k<12;k++){const a=(k+.5)/12*Math.PI*2,X=x+Math.cos(a)*R0*.66,Z=z+Math.sin(a)*R0*.66,g=new T.Group();sph(g,.17,'#6fae5a',0,.05,0,1,.7,1);sph(g,.10,F[k%3],0,.18,0);g.position.set(X,B[Math.round((k+.5)/12*n)%n][1]-.02,Z);deco.add(g);}}}

 // ── 9. 신호등 자리 · 가로등 자리 ──
 function signals(){SIG=[];SIGCELL.clear();sigPhase='';let np=0;const Q=new T.Quaternion(),S1=new T.Vector3(1,1,1),M=new T.Matrix4(),V=new T.Vector3();
  for(const J of JN){if(!J.cross||J.ring)continue;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9,ok=true;for(const v of J.V){const L=v.L;for(const s of[v.s0,v.s1]){const q=at(L,s);if(abs(q.tx)<.999&&abs(q.tz)<.999)ok=false;for(const o of[-L.hw,L.hw]){const[x,z]=off(q,o);x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z);}}}
   if(!ok)continue;const S={cells:new Set(),i0:Math.round(x0/CS),i1:Math.round(x1/CS)-1,j0:Math.round(z0/CS),j1:Math.round(z1/CS)-1,app:[],n:SIG.length,sig:J.sig,poles:[]};for(let i=S.i0;i<=S.i1;i++)for(let j=S.j0;j<=S.j1;j++){const c=CEL.get(kc(i,j));if(c&&!c.r.tn){S.cells.add(c.key);if(J.sig)SIGCELL.set(c.key,S);}}SIG.push(S);
   if(J.sig)for(const[x,z,ax]of[[x0+.2,z0+.2,'v'],[x1-.2,z0+.2,'h'],[x1-.2,z1-.2,'v'],[x0+.2,z1-.2,'h']]){if(np>=SMAX||zone(x,z)!==1)continue;M.compose(V.set(x,H(x,z)+topAt(x,z)-.03,z),Q,S1);sPole.setMatrixAt(np,M);sHead.setMatrixAt(np,M);S.poles.push([np,ax]);np++;}}
  sPole.count=sHead.count=np;sPole.instanceMatrix.needsUpdate=sHead.instanceMatrix.needsUpdate=true;signalTick(true);}
 function lamps(){let n=0,nm=0,no=0;const OS=new T.Vector3(1,1,1);const LS=new T.Vector3(.8,.8,.8),GS=new T.Vector3(),Q=new T.Quaternion(),M=new T.Matrix4(),V=new T.Vector3();   // 바깥길은 마을 근처에만
  for(const L of LN){let side=0;for(let s0=3;s0<L.len-.6;s0+=6){const sd=side++%2?1:-1;for(const d of[0,1,-1,2,-2]){const s=s0+d;if(s<.6||s>L.len-.6)continue;const q=at(L,s),[x,z]=off(q,sd*(L.hw-.1)),[xi,zi]=off(q,sd*(L.hw-.3));if(zone(x,z)!==1||zone(xi,zi)!==1)continue;const c=cel(q.x+.01,q.z+.01);if(!c||c.r.tn||DK.size&&[-2,2].some(d=>{const w=at(L,s+d),e=cel(w.x+.01,w.z+.01);return e&&e.r.tn&&e.r.id===L.id;}))continue;if(L.R.gate&&!nearB(c.i,c.j))break;if(CROSS.some(m=>abs(m.x-x)<1&&abs(m.z-z)<1)||n>=LMAX)continue;
     const nx=-q.tz*sd,nz=q.tx*sd,y=H(x,z,L.id)+topOf(L.id)-.02;Q.setFromAxisAngle(UPL,Math.atan2(nz,-nx));if(roadKind(L.R).old){M.compose(V.set(x,y,z),Q,OS);lOld.setMatrixAt(no,M);lOldB.setMatrixAt(no++,M);}else{M.compose(V.set(x,y,z),Q,LS);lPole.setMatrixAt(nm,M);lArm.setMatrixAt(nm,M);lBulb.setMatrixAt(nm++,M);}
     GS.set(max(.34,min(1.15,L.w*.44)),1,1);if(c.r.br||TRN.has(c.k)||abs(H(q.x+q.tx*4,q.z+q.tz*4,L.id)-H(q.x-q.tx*4,q.z-q.tz*4,L.id))>.18)GS.set(0,0,0);const gd=min(L.hw*.8,1.4);M.compose(V.set(x-nx*gd,H(x-nx*gd,z-nz*gd,L.id)+.06,z-nz*gd),Q,GS);lGlow.setMatrixAt(n,M);LAMPS.push([x,z]);n++;break;}}}
  for(const[m,c]of[[lPole,nm],[lArm,nm],[lBulb,nm],[lOld,no],[lOldB,no],[lGlow,n]]){m.count=c;m.instanceMatrix.needsUpdate=true;}}
 // 도로명판 자리 : 길 순서 n 번째 칸 가까이 인도 위 (횡단보도·가로등·다른 명판을 피함)
 // 도로명판끼리 서로 꽂혀 X 자로 겹치지 않게 : 이미 세운 판(선분)과 만나는지 봄
 function signHit(used,x,z,tx,tz,h){const a=[x-tx*h,z-tz*h],b=[x+tx*h,z+tz*h],sd=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]),pd=(p,q,r)=>{const dx=q[0]-p[0],dz=q[1]-p[1],t=max(0,min(1,((r[0]-p[0])*dx+(r[1]-p[1])*dz)/(dx*dx+dz*dz||1)));return hy(p[0]+dx*t-r[0],p[1]+dz*t-r[1]);};
  for(const[c,d]of used){if(abs(c[0]-x)+abs(c[1]-z)>9)continue;if(sd(a,b,c)*sd(a,b,d)<0&&sd(c,d,a)*sd(c,d,b)<0)return true;if(min(pd(a,b,c),pd(a,b,d),pd(c,d,a),pd(c,d,b))<.3)return true;}used.add([a,b]);return false;}
 // 목록에서 둘레 8 단위 안에 있는 것만 훑음 (전에는 온 도시의 가로등을 자리마다 다 훑었음)
 const NEARBY=new WeakMap();function around(L,x,z,ok){let g=NEARBY.get(L);if(!g||g.n!==L.length){g={n:L.length,m:new Map()};for(const e of L){const a=e.length?e[0]:e.x,b=e.length?e[1]:e.z,k=kc(fl(a/8),fl(b/8));let q=g.m.get(k);if(!q)g.m.set(k,q=[]);q.push(e);}NEARBY.set(L,g);}const i=fl(x/8),j=fl(z/8);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=g.m.get(kc(i+a,j+b));if(q)for(const e of q)if(ok(e))return true;}return false;}
 function signSite(R,n,used){const P=R.path[n];if(!P)return null;const X=(P[0]+R.w/2)*CS,Z=(P[1]+R.w/2)*CS;let b=null;for(const L of LN)if(L.id===R.id){const p=near(L,X,Z);if(!b||p.d<b.d)b={L,s:p.s,d:p.d};}if(!b||b.d>R.w*CS+3)return null;const L=b.L;
  for(const d of[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6]){const s=L.ring?b.s+d:max(.5,min(L.len-.5,b.s+d)),q=at(L,s);for(const sd of[-1,1]){const[x,z]=off(q,sd*(L.hw-.2)),[a,c]=off(q,sd*(L.hw-.36));if(zone(x,z)!==1||zone(a,c)!==1)continue;const e=cel(x,z);if(e&&(e.r.tn||e.r.br||e.r.id!==R.id))continue;if(around(LAMPS,x,z,([u,v])=>hy(u-x,v-z)<.7)||around(CROSS,x,z,m=>hy(m.x-x,m.z-z)<L.hw+.2&&abs((x-m.x)*m.tx+(z-m.z)*m.tz)<.9))continue;if(signHit(used,x,z,q.tx,q.tz,min(3.3,max(2.4,R.w*CS-.4))/2))continue;return{x,z,tx:q.tx,tz:q.tz,y:H(x,z,R.id)+TOP};}}return null;}

 // ── 10. 다리 : 상판 밑면 · 난간 · 교각 (물 위 구간 전체에 한 줄로) ──
 function bridges(){for(const c of CEL.values())if(c.r.br&&!c.isl){const id=c.r.id,X=c.i*CS,Z=c.j*CS,y=(I,J)=>corner(I,J,id)-.42;if(![[0,0],[1,0],[0,1],[1,1]].some(([a,b])=>over(X+a*CS,Z+b*CS,y(c.i+a,c.j+b)+.42)))continue;quad('A',[X,y(c.i,c.j),Z],[X+CS,y(c.i+1,c.j),Z],[X+CS,y(c.i+1,c.j+1),Z+CS],[X,y(c.i,c.j+1),Z+CS],SKIRT,[0,-1,0],.8,.8,.8,.8);if([[.03,.03],[.97,.03],[.03,.97],[.97,.97]].every(([a,b])=>zone(X+a*CS,Z+b*CS)))quad('S',[X,y(c.i,c.j)+.32,Z],[X+CS,y(c.i+1,c.j)+.32,Z],[X+CS,y(c.i+1,c.j+1)+.32,Z+CS],[X,y(c.i,c.j+1)+.32,Z+CS],ROADCOL.street,[0,1,0]);}
  const CON=[.86,.85,.81],PIER=[.68,.67,.64];
  for(const L of LN){const N=Math.ceil(L.len/.5),wet=s=>{const q=at(L,s),c=cel(q.x+.01,q.z+.01);return c&&c.r.br&&[-.9,-.45,0,.45,.9].some(t=>{const[x,z]=off(q,t*L.hw);return isWater(x,z);});};let a=null,G=[];for(let n=0;n<=N;n++){const s=min(L.len,n*.5);if(wet(s)){if(a===null)a=s;}else if(a!==null){G.push([max(0,a-1.6),min(L.len,s+1.6)]);a=null;}}if(a!==null)G.push([max(0,a-1.6),L.len]);
   const M=[];for(const g of G){const p=M[M.length-1];if(p&&g[0]-p[1]<4)p[1]=g[1];else M.push(g);}
   const inM=s=>M.some(([a,b])=>s>a-.6&&s<b+.6);if(!L.ring)for(const sd of[-1,1]){const n=Math.ceil(L.len),st=L.len/n,hi=[];for(let k=0;k<=n;k++){const s=st*k;let ok=s>.6&&s<L.len-.6;if(ok&&inK(L,s,sd)){hi.push(null);continue;}if(ok){const q=at(L,s),[x,z]=off(q,sd*(L.hw+.35)),[u,v]=off(q,sd*(L.hw-.2));if(!(H(u,v,L.id)+TOP-groundAt(x,z)>.72)||inM(s)){hi.push(false);continue;}const c=cel(q.x+.01,q.z+.01),I=fl((q.x-q.tz*sd*(L.hw+3))/CS),J=fl((q.z+q.tx*sd*(L.hw+3))/CS);ok=!!c&&c.r.id===L.id&&!c.r.tn&&!TRN.has(c.k)&&zone(u,v)===1&&!zone(x,z);if(ok)for(let a=-2;a<=2&&ok;a++)for(let b=-2;b<=2;b++)if(occ.has(key(I+a,J+b))){ok=false;break;}}hi.push(ok);}
     for(let k=0;k<=n;k++)if(hi[k]===null){let e=k;while(e<n&&hi[e+1]===null)e++;const v=k>0&&!!hi[k-1]&&e<n&&!!hi[e+1];for(let m=k;m<=e;m++)hi[m]=v;k=e;}   // 모퉁이 안쪽은 앞뒤가 다 이어질 때만
     for(let k=1;k<n;k++)if(!hi[k]&&hi[k-1]&&(hi[k+1]||hi[k+2])&&!inM(st*k)){const q=at(L,st*k),[x,z]=off(q,sd*(L.hw+.35)),[u,v]=off(q,sd*(L.hw-.2));if(zone(u,v)===1&&!zone(x,z))hi[k]=true;}
     for(let k=0;k<=n;k++){if(!hi[k])continue;let e=k;while(e<n&&hi[e+1])e++;if((e-k)*st>4.9)rail(L,Array.from({length:e-k+1},(_,m)=>st*(k+m)),sd,CON);k=e;}}
   for(const[s0,s1]of M){for(const sd of[-1,1]){let run=[],hold=[];const end=()=>{if(run.length>1&&run[run.length-1]-run[0]>min(2.4,(s1-s0)*.6))rail(L,run,sd,CON);run=[];};const st=(s1-s0)/Math.ceil((s1-s0)/1);for(let s=s0;s<=s1+.001;s+=st){const q=at(L,s),o=off(q,sd*(L.hw-.2)),w=off(q,sd*(L.hw+.12)),ok=zone(...o)===1&&zone(...w)===0;if(ok){if(run.length&&hold.length&&hold[0]>run[run.length-1])run.push(...hold);hold=[];run.push(s);}else if(run.length&&inK(L,s,sd))hold.push(s);else{hold=[];end();}}end();}
    for(let s=s0+3;s<s1-2;s+=6){const q=at(L,s);if(!isWater(q.x,q.z))continue;const y=H(q.x,q.z,L.id)-.42,gx=L.hw<1.5?[0]:L.hw<3?[-1,1]:[-2.6,0,2.6];
     const PC2=KD(L.id).old?WOOD:PIER;block(q,0,y-.16,L.hw-.25,.16,PC2===WOOD?.10:.26,PC2);for(const o of gx){const[x,z]=off(q,o),b=min(groundAt(x,z),ground0(x,z)-.6)-.3;if(y-.3>b)block({x,z,tx:q.tx,tz:q.tz},0,(y-.32+b)/2,.24,(y-.32-b)/2,.24,PC2);}}}}}
 function block(q,o,y,hx,h,hz,col,under,f='A'){const c=(a,b,d)=>{const[x,z]=off({x:q.x+q.tx*d,z:q.z+q.tz*d,tx:q.tx,tz:q.tz},o+a);return[x,b,z];},n=[-q.tz,0,q.tx],t=[q.tx,0,q.tz],ng=v=>v.map(e=>-e);
  quad(f,c(-hx,y+h,-hz),c(hx,y+h,-hz),c(hx,y-h,-hz),c(-hx,y-h,-hz),col,ng(t));quad(f,c(-hx,y+h,hz),c(hx,y+h,hz),c(hx,y-h,hz),c(-hx,y-h,hz),col,t);quad(f,c(-hx,y+h,-hz),c(-hx,y+h,hz),c(-hx,y-h,hz),c(-hx,y-h,-hz),col,ng(n));quad(f,c(hx,y+h,-hz),c(hx,y+h,hz),c(hx,y-h,hz),c(hx,y-h,-hz),col,n);
  quad(f,c(-hx,y+h,-hz),c(hx,y+h,-hz),c(hx,y+h,hz),c(-hx,y+h,hz),col,[0,1,0]);if(under)quad(f,c(-hx,y-h,-hz),c(hx,y-h,-hz),c(hx,y-h,hz),c(-hx,y-h,hz),col,[0,-1,0],.8,.8,.8,.8);}
 // 네모로 남은 모퉁이(다른 길이 닿은 곳) : 옆으로 떨어진 줄은 두 변이 만나는 점에서 꺾음
 const kinks=L=>L.kk||(L.kk=(()=>{const o=[],p=L.pts;if(!L.ring)for(let n=1;n<p.length-1;n++){const a=p[n-1],b=p[n],c=p[n+1],l=hy(b[0]-a[0],b[1]-a[1])||1,m=hy(c[0]-b[0],c[1]-b[1])||1,ax=(b[0]-a[0])/l,az=(b[1]-a[1])/l,bx=(c[0]-b[0])/m,bz=(c[1]-b[1])/m,d=ax*bx+az*bz,x=ax*bz-az*bx;if(d<.82&&d>-.9)o.push({s:L.cum[n],g:x>0?1:-1,r:abs(x)/(1+d),x:b[0],z:b[1],nx:-(az+bz)/(1+d),nz:(ax+bx)/(1+d)});}return o;})());
 const inK=(L,s,sd)=>kinks(L).some(k=>k.g===sd&&abs(k.s-s)<k.r*L.hw+.35);
 // 난간 : 낮은 벽 + 손잡이 · 양 끝에 기둥
 function rail(L,S,sd,col){const h=.34,w=.13,KK=kinks(L).filter(k=>k.s>S[0]&&k.s<S[S.length-1]);let T=S.map(s=>{const q=at(L,s);return{s,x:q.x,z:q.z,nx:-q.tz,nz:q.tx};});if(KK.length){T=T.filter(v=>!KK.some(k=>abs(k.s-v.s)<(k.g===sd?k.r*L.hw+.02:.05)));for(const k of KK){const i=T.findIndex(v=>v.s>k.s);if(i<0)T.push(k);else T.splice(i,0,k);}}
  const f=(v,o,y)=>{const e=sd*(L.hw-o),x=v.x+v.nx*e,z=v.z+v.nz*e;return[x,H(x,z,L.id)+topOf(L.id)+y,z];};if(KD(L.id).old){   // 나무다리 난간 : 기둥 + 가로대 둘
   for(let n=0;n<T.length;n++){const v=T[n],b=T[n+1],e=sd*(L.hw-.10),x=v.x+v.nx*e,z=v.z+v.nz*e;block({x,z,tx:v.nz,tz:-v.nx},0,H(x,z,L.id)+topOf(L.id)+.21,.04,.25,.04,WOOD);if(!b)break;for(const y of[.17,.36]){const g=(v,o,d)=>f(v,o,y+d);quad('A',g(v,.075,.028),g(b,.075,.028),g(b,.075,-.028),g(v,.075,-.028),WOOD2,[v.nx*sd,0,v.nz*sd]);quad('A',g(v,.125,.028),g(b,.125,.028),g(b,.125,-.028),g(v,.125,-.028),WOOD2,[-v.nx*sd,0,-v.nz*sd]);quad('A',g(v,.075,.028),g(b,.075,.028),g(b,.125,.028),g(v,.125,.028),WOOD2,[0,1,0]);}}return;}
  for(let n=0;n<T.length-1;n++){const a=T[n],b=T[n+1],p=f(a,.02,h),q=f(b,.02,h),l=hy(q[0]-p[0],q[2]-p[2]);if(l<.01)continue;const O=[-(q[2]-p[2])/l*sd,0,(q[0]-p[0])/l*sd],I=O.map(v=>-v);
   quad('A',f(a,.02,h),f(b,.02,h),f(b,.02,-TOP),f(a,.02,-TOP),col,O);quad('A',f(a,.02+w,h),f(b,.02+w,h),f(b,.02+w,-.02),f(a,.02+w,-.02),col,I);quad('A',f(a,.02,h),f(b,.02,h),f(b,.02+w,h),f(a,.02+w,h),CAPC,[0,1,0]);}
  for(const s of[S[0],S[S.length-1]]){const q=at(L,s),[x,z]=off(q,sd*(L.hw-.085));block({x,z,tx:q.tx,tz:q.tz},0,H(x,z,L.id)+TOP+.24,.12,.26,.12,CAPC);}}

 // ── 11. 터널 : 깎은 길 옆 돌벽 → 둥근 입구 → 산속 굴 (안에도 길·벽·등이 있음) · 입구 위는 땅과 같은 풀로 덮음 ──
 //   땅 그림(지형)은 그대로 두고 길 폭만큼만 도려냄 → 입구 안으로 풀밭이 비치지 않음
 const RAIL=[];   // 철도 터널 (79_rail257 이 한 번 넣음)
 function uvG(b,x,z){b.U.push((x+HX)/(2*HX),1-(z+HZ)/(2*HZ));}
 function landN(x,z){const e=1.2,sx=(groundAt(x+e,z)-groundAt(x-e,z))/(2*e),sz=(groundAt(x,z+e)-groundAt(x,z-e))/(2*e),l=hy(sx,1,sz);return[-sx/l,1/l,-sz/l];}
 // 풀 덮개 세모 : 점마다 [자리, 면 방향] · 산자락은 땅과 같은 방향이라 이음새가 안 보임
 function turf(a,b,c,up){const A=a[0],B=b[0],C=c[0],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],wx=C[0]-A[0],wy=C[1]-A[1],wz=C[2]-A[2],n=[uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx];if(hy(...n)<1e-6)return;const g=bag('G',A[0],A[2]);for(const[p,m]of n[0]*up[0]+n[1]*up[1]+n[2]*up[2]<0?[a,c,b]:[a,b,c]){vx(g,p,m,WHT);uvG(g,p[0],p[2]);}}
 // 굴 위를 지나는 길의 높이 (흙 덮개가 그 길 위로 솟지 않게)
 const above=(x,z,id)=>{let m=1e9;for(const[a,b]of[[0,0],[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]]){const X=x+a,Z=z+b,k=kc(fl(X/CS),fl(Z/CS)),q=PC.get(k);if(!q||!q.o.length)continue;const c=CEL.get(k),deep=c&&c.r.tn&&!OPN.has(k);for(const p of q.o)if(p.s.id!==id&&!(deep&&p.s.id===c.r.id)&&inP(p,X,Z)){m=min(m,H(X,Z,p.s.id)-.16);break;}}return m;};
 const C9=[-1,-.75,-.5,-.25,0,.25,.5,.75,1];
 function tube(o){const{at:f,y,a,b,la,lb,hw,yw,yt}=o,K=9,yo=o.yo||((s,c)=>y(s)),GF=(s,o2)=>{const q=f(s);return groundAt(q.x-q.tz*o2,q.z+q.tx*o2);},arch=(r,t)=>{const L=[[-hw-r,-.4],[-hw-r,yw]];for(let k=1;k<K;k++){const g=Math.PI*(1-k/K);L.push([(hw+r)*Math.cos(g),yw+(yt-yw+r)*Math.sin(g)]);}L.push([hw+r,yw],[hw+r,-.4]);return L;},IN=arch(0),EX=arch(.42);
  const P=(s,[o1,h])=>{const q=f(s);return[q.x-q.tz*o1,y(s)+h,q.z+q.tx*o1];},fd=s=>max(.34,1-.085*max(0,min(s-a,b-s)));
  if(o.rail){const n=max(1,Math.ceil((lb-la)/2)),G=[.58,.56,.52];for(let k=0;k<n;k++){const s=la+(lb-la)*k/n,t=la+(lb-la)*(k+1)/n,m=(s+t)/2,d=o.open?1:fd(m)*(m>a&&m<b?1:1);quad('S',P(s,[-hw-.1,-.36]),P(s,[hw+.1,-.36]),P(t,[hw+.1,-.36]),P(t,[-hw-.1,-.36]),G,[0,1,0],d,d,d,d);}}
  // roof : 땅이 굴 천장보다 얼마나 높은지 (0보다 작으면 굴 안으로 비쳐 나오므로 도려내고 흙으로 덮음)
  const cutW=hw+.16,roof=(s,c)=>{const q=f(s);return groundAt(q.x-q.tz*c*cutW,q.z+q.tx*c*cutW)-y(s)-yt-.55;};
  if(!o.open){
  const S=[a-.45];for(let s=a;s<b-.5;s+=2)S.push(s);S.push(b,b+.45);const TILE=[.90,.88,.82],CEIL=[.66,.66,.65];
  for(let n=0;n<S.length-1;n++){const s=S[n],t=S[n+1],c=P((s+t)/2,[0,yw*.6]);for(let k=0;k<IN.length-1;k++){const PB=(s,v)=>{const p=P(s,v);if(v[1]===-.4)p[1]=min(p[1],yo(s,v[0]<0?-hw:hw)-.45);return p;},p=PB(s,IN[k]),q=PB(s,IN[k+1]),r=PB(t,IN[k+1]),u=PB(t,IN[k]);quad('S',p,q,r,u,k===0||k===IN.length-2?TILE:CEIL,[c[0]-(p[0]+r[0])/2,c[1]-(p[1]+r[1])/2,c[2]-(p[2]+r[2])/2],fd(s),fd(s),fd(t),fd(t));}}
  for(let s=a+1.5;s<b-.8;s+=3.2){const q=f(s),h=y(s)+yt-.05,m=(d,l)=>[q.x-q.tz*d+q.tx*l,h,q.z+q.tx*d+q.tz*l];quad('L',m(-.32,-.5),m(.32,-.5),m(.32,.5),m(-.32,.5),[1,.95,.78],[0,-1,0]);}
  const Wh=hw+1.05;let eA=a,eB=b;
  // 흙 덮개가 산속으로 다 들어갔는지 · 굴 천장 위 흙이 얇은지
  const hidAt=(s,top)=>{const p=f(s),Y2=y(s);for(const c2 of[-1,-.5,0,.5,1]){const o2=c2*(Wh+.3);if(groundAt(p.x-p.tz*o2,p.z+p.tx*o2)<Y2+top+.16)return false;}return true;},thin2=s=>[-1,-.5,0,.5,1].some(c=>roof(s,c)<0);
  const earth=(ss,top,d,front)=>{const SE=ss.map((s,n0)=>{const p=f(s),Y2=y(s),ld=front&&!n0?d*.5:0,W=e=>{let D=.3;for(let i=0;i<6;i++){const o2=e*(Wh+D);D=max(.05,D*.4+.6*(Y2+top-groundAt(p.x-p.tz*o2,p.z+p.tx*o2))*.85);}return D;},cap=(e,D)=>{if(o.rail)return 1e9;let m=1e9;for(let u=.05;u<=D+.3;u+=.25){const x=p.x-p.tz*e*(Wh+u)+p.tx*ld*u,z=p.z+p.tx*e*(Wh+u)+p.tz*ld*u;if(zone(x,z)&&trench(x,z)!==2){m=max(.05,u-.3);break;}}return m;},D=[W(-1),W(1)];return{p,Y2,D,M:[cap(-1,D[0]),cap(1,D[1])]};});   // 입구 바로 앞에서 굽는 길은 덮지 않음
   for(let it=0;it<3;it++)for(const e of[0,1]){const D=SE.map(v=>v.D[e]);SE.forEach((v,n)=>{if(n&&n<SE.length-1)v.D[e]=(D[n-1]+2*D[n]+D[n+1])/4;v.D[e]=min(v.D[e],v.M[e]);});}
   const UP=[0,1,0],SN=(x,z)=>{const m=landN(x,z),a=m[0]*.85,b=m[1]*.85+.15,c=m[2]*.85,l=hy(a,b,c);return[a/l,b/l,c/l];},sec=(v,lead)=>{const{p,Y2,D}=v,at2=(o2,l)=>[p.x-p.tz*o2+p.tx*l,p.z+p.tx*o2+p.tz*l],foot=e=>{const[x,z]=at2((e?1:-1)*(Wh+D[e]),lead?d*D[e]*.5:0);return[[x,min(groundAt(x,z)-.05,above(x,z,o.id)),z],landN(x,z)];},mid=e=>{const[x,z]=at2((e?1:-1)*(Wh+D[e]*.45),lead?d*D[e]*.12:0),g=groundAt(x,z);return[[x,min(max(g-.05,Y2+top-(Y2+top-g)*.42),above(x,z,o.id)),z],SN(x,z)];},cr=c=>{const[x,z]=at2(c*(Wh-.02),0);return[[x,min(Y2+top+(1-abs(c))*.14,above(x,z,o.id)),z],SN(x,z)];};return[foot(0),mid(0),cr(-1),cr(-.5),cr(0),cr(.5),cr(1),mid(1),foot(1)];};
   let prev=null;SE.forEach((v,n)=>{const c=sec(v,front&&!n);if(prev)for(let k=0;k<c.length-1;k++){turf(prev[k],prev[k+1],c[k+1],UP);turf(prev[k],c[k+1],c[k],UP);}
    else if(front)for(const[k,m,q2]of[[0,1,2],[8,7,6]]){const q=f(ss[0]),F=[q.tx*d,0,q.tz*d],b3=P(ss[0]+d*.06,[(k?1:-1)*Wh,-.6]);b3[1]=groundAt(b3[0],b3[2])-.1;const B3=[b3,landN(b3[0],b3[2])];turf(c[k],c[m],B3,F);turf(c[m],c[q2],B3,F);}prev=c;});};
  for(const[s0,d]of[[a,-1],[b,1]]){const G5=[-1,-.5,0,.5,1].map(c=>max(GF(s0,c*(hw+.16)),GF(s0-d*.3,c*(hw+.16)))-y(s0)),dead=(d<0?a-la:lb-b)<.5,yh=max(yt+.86,...dead?[]:G5.map(v=>v+.12)),q=f(s0),F=[q.tx*d,0,q.tz*d],s1=s0+d*.45;
   if(dead&&(d<0?o.e0:o.e1)&&min(...G5)>yh+.1){for(let k=1;k<IN.length-1;k++)quad('S',P(s0,IN[0]),P(s0,IN[k]),P(s0,IN[k+1]),P(s0,IN[k+1]),STONE,[-F[0],0,-F[2]],.36,.36,.36,.36);continue;}   // 산속에서 끝난 굴 : 안쪽만 막음   // d : 바깥쪽
   for(let k=0;k<IN.length-1;k++){quad('S',P(s1,IN[k]),P(s1,IN[k+1]),P(s1,EX[k+1]),P(s1,EX[k]),CAPC,F);const c=[(EX[k][0]+EX[k+1][0])/2,(EX[k][1]+EX[k+1][1])/2-yw*.7],v=[-q.tz*c[0],c[1],q.tx*c[0]];quad('S',P(s1,EX[k]),P(s1,EX[k+1]),P(s0,EX[k+1]),P(s0,EX[k]),STONE,v);}   // 둥근 테
   const low=e=>min(-.6,GF(s0,e*Wh)-y(s0)-.35,GF(s0+d*.5,e*Wh)-y(s0)-.35),C=[[-Wh,low(-1)],[-Wh,yh],[Wh,yh],[Wh,low(1)],...EX.slice().reverse()],I=T.ShapeUtils.triangulateShape(C.map(([x,z])=>new T.Vector2(x,z)),[]),g=bag('S',q.x,q.z);
   for(const t of I){let p=t.map(k=>P(s0+d*.02,C[k]));const u=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],w=[p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(n[0]*F[0]+n[2]*F[2]<0)p=[p[0],p[2],p[1]];for(const v of p)vx(g,v,F,STONE);}   // 앞벽
   if(min(low(-1),low(0),low(1))<-.61){const s2=s0+d*.02,X2=hw+.42,L2=[-1,0,1].map(low);for(const e of[-1,1])quad('S',P(s2,[0,-.36]),P(s2,[e*X2,-.36]),P(s2,[e*Wh,L2[e+1]]),P(s2,[0,L2[1]]),STONE,F);
     for(const e of[-1,1]){const w=L2[e+1];if(w>-.61)continue;const x=e*X2;quad('S',P(s1,[e*hw,-.4]),P(s1,[x,-.4]),P(s1,[x,w]),P(s1,[e*hw,w]),CAPC,F);quad('S',P(s1,[x,-.4]),P(s0,[x,-.4]),P(s0,[x,w]),P(s1,[x,w]),STONE,[-q.tz*e,0,q.tx*e]);}}   // 낮은 비탈에 선 입구 : 길 밑과 둥근 테의 다리도 땅까지 (그 사이로 하늘이 비치던 것)
   const Y=y(s0);block({x:q.x-F[0]*.12,z:q.z-F[2]*.12,tx:q.tx,tz:q.tz},0,Y+yh+.09,Wh+.12,.1,.3,CAPC,1,'S');for(const e of[-1,1]){const x=e*Wh,n=[-q.tz*e,0,q.tx*e];quad('S',P(s0,[x,yh]),P(s0-d*.4,[x,yh]),P(s0-d*.4,[x,low(e)]),P(s0,[x,low(e)]),STONE,n);}
   if(o.name&&OUT){const w=min(2.6,1.5+hw*.5),m=f(s1),b2=txtPlane(OUT,o.name,w,w/4.6,'#24523f','#fff8e4',m.x,Y,m.z,Math.atan2(m.tx*d,m.tz*d));b2.position.set(m.x+m.tx*d*.09,y(s1)+yt+.34,m.z+m.tz*d*.09);}
   // 흙 덮개 : 앞벽 꼭대기에서 산비탈로 이어짐 (옆 비탈은 이웃과 고르게 다듬음)
   const top=yh-.1,ss=[];let e=null,s=s0-d*.06;for(let n=0;n<90;n++){ss.push(s);if(hidAt(s,top)){e=s;break;}const q2=s-d*1.6;if(d<0?q2>b-.4:q2<a+.4)break;s=q2;}
   earth(ss,top,d,true);if(d<0)eA=e===null?b:e;else eB=e===null?a:e;}
  // 굴 가운데에 흙이 얇은 곳 : 거기도 흙을 덮어 줌 (전에는 땅만 도려내고 덮지 않아 구멍이 났음)
  for(let s=eA;s<eB;s+=.8){if(!thin2(s))continue;let u0=s,u1=s;while(u0>eA&&!hidAt(u0,yt+.76))u0-=.8;while(u1<eB&&(thin2(u1)||!hidAt(u1,yt+.76)))u1+=.8;const n=max(1,Math.ceil((u1-u0)/1.6));earth(Array.from({length:n+1},(_,k)=>u0+(u1-u0)*k/n),yt+.76,-1,false);s=u1;}
  }
  // 땅을 도려낸 자리의 길 밑에 같은 색 깔개 (조각 이음새로 하늘이 점점이 비치던 것)
  if(!o.rail){const n=max(1,Math.ceil((lb-la)/1.2)),e2=s=>{const q=f(s);return[-1,0,1].map(e=>[q.x-q.tz*e*(hw-.05),yo(s,e*(hw-.05))-.2,q.z+q.tx*e*(hw-.05)]);};let u=e2(la);for(let k=1;k<=n;k++){const s=la+(lb-la)*k/n,v=e2(s),d=!o.open&&s>a&&s<b?.45:1;for(const i of[0,1])quad('S',u[i],u[i+1],v[i+1],v[i],ROADCOL.street,[0,1,0],d,d,d,d);u=v;}}
  // 깎은 길 옆 돌벽 · 땅 도려내기
  const low2=(s,c,s2=s)=>{const q=f(s);return yo(s2,c*hw)-(o.rail?.42:.12)-groundAt(q.x-q.tz*c*cutW,q.z+q.tx*c*cutW);},need=(s,e)=>(e?[e*.75,e]:[-1,-.5,0,.5,1]).some(c=>low2(s,c)<0);
  const sideRoad=(s,e)=>{const Q=f(s);return zone(Q.x-Q.tz*e*(hw+.3),Q.z+Q.tx*e*(hw+.3))>0;};   // 옆에서 길이 이어지는 자리에는 벽을 세우지 않음
  for(const[p,q]of o.open?[[la,lb]]:[[la,a],[b,lb]]){const n=max(1,Math.ceil((q-p)/1)),ND=new Map(),nd=(j,e)=>{let v=ND.get(j*2+(e>0?1:0));if(v===undefined){const s=p+(q-p)*j/n,Q=f(s),g=o2=>groundAt(Q.x-Q.tz*o2,Q.z+Q.tx*o2);v=o.side&&e!==o.side||max(g(e*(hw+.3)),g(e*(hw+.05)))+.1<yo(s,e*hw)+(o.rail?-.3:TOP)+.05;ND.set(j*2+(e>0?1:0),v);}return v;},wl=(k,e)=>k>=0&&k<n&&!(nd(k,e)&&nd(k+1,e));for(let k=0;k<n&&q-p>.05;k++){const sa=p+(q-p)*k/n,sb=p+(q-p)*(k+1)/n;for(const e of[-1,1]){let s=sa,t=sb;if(o.side&&e!==o.side)continue;if(!o.rail){const ra=sideRoad(s,e),rb=sideRoad(t,e);if(ra&&rb)continue;if(ra||rb){let x=ra?s:t,y=ra?t:s;for(let i=0;i<7;i++){const m=(x+y)/2;if(sideRoad(m,e))x=m;else y=m;}if(ra)s=y;else t=y;}}const A=f(s),B=f(t),g=(Q,o2)=>groundAt(Q.x-Q.tz*o2,Q.z+Q.tx*o2),pt=(Q,o2,h)=>[Q.x-Q.tz*o2,h,Q.z+Q.tx*o2],ta=o.side&&e!==o.side?-1e9:max(g(A,e*(hw+.3)),g(A,e*(hw+.05)))+.1,tb=o.side&&e!==o.side?-1e9:max(g(B,e*(hw+.3)),g(B,e*(hw+.05)))+.1,ya=yo(s,e*hw)+(o.rail?-.3:TOP),yb=yo(t,e*hw)+(o.rail?-.3:TOP);if(ta<ya+.05&&tb<yb+.05){if(![-1,-.5,0,.5,1,1.5,2].some(w=>{const u=max(0,s+(t-s)*w);return low2(u,e*.75)<1.6||low2(u,e)<1.6;}))continue;const G=(Q,o2)=>{const r=pt(Q,o2,g(Q,o2)+.03);return[r,landN(r[0],r[2])];},p0=G(A,e*(hw-.04)),p1=G(B,e*(hw-.04)),p2=G(B,e*(hw+.36)),p3=G(A,e*(hw+.36));turf(p0,p1,p2,[0,1,0]);turf(p0,p2,p3,[0,1,0]);continue;}const u=max(ta,ya),v=max(tb,yb),i=hw+(o.rail?.02:-.012),x=hw+.3,I=[A.tz*e,0,-A.tx*e],O=[-A.tz*e,0,A.tx*e];
      quad('S',pt(A,e*i,u),pt(B,e*i,v),pt(B,e*i,yb-.3),pt(A,e*i,ya-.3),STONE,I);quad('S',pt(A,e*i,u),pt(B,e*i,v),pt(B,e*x,v),pt(A,e*x,u),CAPC,[0,1,0]);quad('S',pt(A,e*x,u),pt(B,e*x,v),pt(B,e*x,g(B,e*x)-.4),pt(A,e*x,g(A,e*x)-.4),STONE,O);for(const[Q,h,yy,m]of[[A,u,ya,-1],[B,v,yb,1]])if(!wl(k+m,e)||(m<0?s!==sa:t!==sb))quad('S',pt(Q,e*i,h),pt(Q,e*x,h),pt(Q,e*x,min(h,g(Q,e*x))-.4),pt(Q,e*i,yy-.4),STONE,[Q.tx*m,0,Q.tz*m]);}}}
  // 길이 구덩이에서 끝나면 끝에도 돌벽
  const EW=[0,0];for(const[e0,d,on]of[[la,-1,o.e0],[lb,1,o.e1]]){if(!on||!o.open&&(d<0?a-la:lb-b)<.5)continue;const K=[-1,-.5,0,.5,1].map(c=>c*(hw+.3)),YK=K.map(k=>yo(e0,max(-hw,min(hw,k)))),H1=K.map(k=>max(GF(e0+d*.02,k),GF(e0+d*.32,k))+.1);if(H1.every((h,k)=>h<YK[k]+TOP+.12))continue;EW[d<0?0:1]=.17;const q=f(e0),I=[-q.tx*d,0,-q.tz*d],W=(s,k,h)=>{const r=f(s);return[r.x-r.tz*k,h,r.z+r.tx*k];};
   const no=k=>k<0||k>3||H1[k]<YK[k]-.24&&H1[k+1]<YK[k+1]-.24;for(let k=0;k<4;k++){if(no(k))continue;for(const[m,g]of[[k,-1],[k+1,1]])if(no(k+g)){const h=max(H1[m],YK[m]+TOP),b2=min(YK[m],GF(e0+d*.3,K[m]))-.45;quad('S',W(e0-d*.02,K[m],h),W(e0+d*.3,K[m],h),W(e0+d*.3,K[m],b2),W(e0-d*.02,K[m],b2),STONE,[-q.tz*g,0,q.tx*g]);}const p=max(H1[k],YK[k]+TOP),r=max(H1[k+1],YK[k+1]+TOP),u=e0-d*.02;quad('S',W(u,K[k],p),W(u,K[k+1],r),W(u,K[k+1],YK[k+1]-.45),W(u,K[k],YK[k]-.45),STONE,I);quad('S',W(u,K[k],p),W(u,K[k+1],r),W(e0+d*.3,K[k+1],r),W(e0+d*.3,K[k],p),CAPC,[0,1,0]);quad('S',W(e0+d*.3,K[k],p),W(e0+d*.3,K[k+1],r),W(e0+d*.3,K[k+1],GF(e0+d*.3,K[k+1])-.4),W(e0+d*.3,K[k],GF(e0+d*.3,K[k])-.4),STONE,I.map(v=>-v));}}
  // 땅 도려내기 : 굴에서는 땅이 천장보다 낮은 데, 깎은 길에서는 땅이 길보다 높은 데만 (비탈 아래쪽까지 도려내 길 옆에 구멍이 나던 것)
  const C5=hw>2.5?C9:[-1,-.5,0,.5,1],M5=C5.length-1,carve=(p,r,val)=>{const N=Math.ceil((r-p)/.8),row=(s,pv)=>{const q=f(s);let bent=false;const o2=C5.map((c,k)=>{const x=q.x-q.tz*c*cutW,z=q.z+q.tx*c*cutW,w=val(s,c),b=pv&&pv[k];if(b&&(x-b[0])*q.tx+(z-b[1])*q.tz<=0){bent=true;return[b[0],b[1],w];}return[x,z,w];});o2.bent=bent;return o2;};let u=row(p);   // 급한 굽이의 안쪽은 한 점에 모음 (네모가 꼬여 땅이 안 도려지던 것)
   for(let n=0;n<N;n++){const v=row(p+(r-p)*(n+1)/N,u),all=u.concat(v);
    if(!u.bent&&!v.bent&&all.every(p=>p[2]<0))CUTS.push(pos([u[0],u[M5],v[M5],v[0]].map(p=>[p[0],p[1]])));
    else if(all.some(p=>p[2]<0))for(let k=0;k<M5;k++)for(const T3 of[[u[k],u[k+1],v[k+1]],[u[k],v[k+1],v[k]]]){const o2=[];for(let i=0,j=2;i<3;j=i++){const A=T3[j],B=T3[i];if((A[2]<0)!==(B[2]<0)){const w=A[2]/(A[2]-B[2]);o2.push([A[0]+(B[0]-A[0])*w,A[1]+(B[1]-A[1])*w]);}if(B[2]<0)o2.push([B[0],B[1]]);}if(o2.length>2){const c2=pos(o2);if(area(c2)>.004)CUTS.push(c2);}}
    u=v;}};
  if(!o.open)carve(a,b,roof);for(const[p,r]of o.open?[[la,lb]]:[[la,a],[b,lb]])if(r-p>=.01)carve(p-(p===la?EW[0]:0),r+(r===lb?EW[1]:0),(s,c)=>low2(s,c,max(la,min(lb,s)))-(o.rail||abs(c)>.9?0:.18));}   // 끝벽이 선 데는 벽 밑까지 (벽 앞에 땅이 실처럼 남던 것)
 const YO=L=>(u,c)=>{const q=at(L,u);return H(q.x-q.tz*c,q.z+q.tx*c,L.id);};
 function tunnels(){for(const L of LN){const X0=L.cz&&!L.ring&&L.e[0].k==='open'&&L.e[0].x||0,X1=L.cz&&!L.ring&&L.e[1].k==='open'&&L.e[1].x||0,mine=s=>{const q=at(L,s);if(s<0||s>L.len)return zone(q.x,q.z)?{r:{id:L.id},k:-1}:null;for(const o of[.3,-.3,L.hw*.55,-L.hw*.55]){const c=cel(q.x-q.tz*o,q.z+q.tx*o);if(c&&c.r.id===L.id)return c;}return null;},   // 굽은 길은 가운데 줄이 제 칸을 잠깐 벗어나기도 함 → 옆 칸도 봄 (굴이 둘로 끊겨 보이던 것)
    tn=s=>{const c=mine(s);return!!c&&(!!c.r.tn&&!OPN.has(c.k)||CLS.has(c.k));},tr=s=>{const c=mine(s);return!!c&&TRN.has(c.k);},edge=(a,b,on)=>{for(let n=0;n<12;n++){const m=(a+b)/2;if(tn(m)===on)b=m;else a=m;}return(a+b)/2;};
   // 깎은 길이 끝나는 자리에서 보통 길과 만날 때까지 조금 더 도려냄 (다른 길이나 다리 앞에서는 멈춤)
   const up=u=>{const q=at(L,u);return(L.hw>2.5?C9:[-1,-.5,0,.5,1]).some(c=>{const o=c*(L.hw+.16);return groundAt(q.x-q.tz*o,q.z+q.tx*o)>H(q.x-q.tz*c*L.hw,q.z+q.tx*c*L.hw,L.id)-(abs(c)>.9?.12:.3);});},more=(s,d)=>{let e=0,z=0;while(e<CUTN+2){const u=s+d*(e+.4);if(u<-X0||u>L.len+X1||L.iv.some(v=>L.cz?u>v.s0+.5&&u<v.s1-.5:u>v.s0-.6&&u<v.s1+.6))break;const c=mine(u);if(!c||tn(u)||c.r.br&&!up(u))break;e+=.4;if(up(u))z=e;else if(e-z>3)break;}return s+d*min(e,z+.8);};
   let a=null;const D=.4,done=[];for(let s=0;s<=L.len+D;s+=D){const o=s<=L.len&&tn(s);if(o&&a===null)a=s?edge(s-D,s,true):0;else if(!o&&a!==null){const b=s>L.len?L.len:edge(s-D,s,false);let la=a,lb=b;while(la>.3&&(tr(la-.2)||a-la<1.2))la-=.4;while(lb<L.len-.3&&(tr(lb+.2)||lb-b<1.2))lb+=.4;
      la=more(la,-1);lb=more(lb,1);if(la<.7&&!L.ring&&!(L.e[0].ids&&L.e[0].ids.size))la=0;if(lb>L.len-.7&&!L.ring&&!(L.e[1].ids&&L.e[1].ids.size))lb=L.len;const hw=L.hw,nm=(L.R.name||'').replace(/(대로|로|길)$/,'');tube({id:L.id,at:u=>at(L,u),y:u=>{const q=at(L,u);return H(q.x,q.z,L.id);},yo:YO(L),a,b,la:max(0,la),lb:min(L.len,lb),e0:la<=0&&!L.ring&&!(L.e[0].ids&&L.e[0].ids.size),e1:lb>=L.len&&!L.ring&&!(L.e[1].ids&&L.e[1].ids.size),hw,yw:1.2,yt:2.28+hw*.18,name:nm?nm+' 터널':'터널'});done.push([la,lb]);a=null;}}
   if(OPN.size||L.cz)for(let s=-X0,o=null,e=0,k=0;s<=L.len+X1+D;s+=D){const on=s<=L.len+X1&&!done.some(([p,q])=>s>=p-.01&&s<=q+.01),q1=on&&OPN.size>0&&tr(s);if(q1||on&&L.cz&&L.cz.some(([p,q])=>s>p&&s<q)&&!L.iv.some(v=>s>v.s0+.4&&s<v.s1-.4)&&up(s)){if(o===null){o=s;k=0;}e=s;if(q1)k++;}else if(o!==null){let u=more(o,-1),v=more(e,1);const f0=!L.ring&&!(L.e[0].ids&&L.e[0].ids.size),f1=!L.ring&&!(L.e[1].ids&&L.e[1].ids.size);if(f0&&u<.7)u=0;if(f1&&v>L.len-.7)v=L.len;if(!k||e-o>.9)done.push([u,v]);if(!k||e-o>.9)tube({id:L.id,e0:f0&&u<=0,e1:f1&&v>=L.len,at:w=>at(L,w),y:w=>{const q=at(L,w);return H(q.x,q.z,L.id);},yo:YO(L),a:u,b:v,la:u,lb:v,hw:L.hw,yw:1.2,yt:2.28+L.hw*.18,open:true});o=null;}}}
  for(const L of LN){const sh=L.ring&&[...L.sh].find(s=>s.pl);if(!sh)continue;const[x0,z0,r0]=sh.ring,q=at(L,0),side=hy(q.x-q.tz-x0,q.z+q.tx-z0)>r0?1:-1;
   tube({at:s=>at(L,s),y:s=>{const q=at(L,s);return H(q.x,q.z,L.id);},yo:YO(L),a:0,b:L.len,la:0,lb:L.len,hw:L.hw,yw:1.2,yt:2.6,open:true,side});
   // 가운데 섬 자리 : 섬 풀밭이 덮으므로 솟은 땅만 도려냄
   const R=r0-L.hw+.3,n=28,m=max(3,Math.ceil(R/2)),pt=(i,k)=>{const a=k/n*Math.PI*2,x=x0+Math.cos(a)*R*i/m,z=z0+Math.sin(a)*R*i/m;return[x,z,sh.pl(x,z)-.1-groundAt(x,z)];};
   for(let i=0;i<m;i++)for(let k=0;k<n;k++){const V=[pt(i,k),pt(i+1,k),pt(i+1,k+1),pt(i,k+1)];if(V.some(p=>p[2]<0)){const c2=pos(V.map(p=>[p[0],p[1]]));if(area(c2)>.004)CUTS.push(c2);}}}
  for(const o of RAIL)tube(o);}

 // 깎는 줄이 닿지 않아 땅이 아직 길을 덮는 칸 (굴 어귀에서 만나는 네거리 등) : 길 모양만큼 도려내고 둘레에 돌벽
 let EDG=[];
 function mend(){if(!CTC.size&&!TRN.size)return;const by=new Map(),BAD=new Set();for(const q of CUTS){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const[x,z]of q){x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z);}for(let i=fl(x0/CS);i<=fl(x1/CS);i++)for(let j=fl(z0/CS);j<=fl(z1/CS);j++){const k=kc(i,j);let L=by.get(k);if(!L)by.set(k,L=[]);L.push({p:q});}}
  for(const k of new Set([...CTC,...TRN.keys()])){const q=PC.get(k);if(!q||!q.o.length)continue;const c=CEL.get(k);const deep=u=>!!u&&(!!u.r.tn||CLS.has(u.k))&&!OPN.has(u.k);if(deep(c))continue;const i=fl(k/4096)-2048,j=k%4096-2048;if(!c){let t=false;for(let a=-1;a<=1&&!t;a++)for(let b=-1;b<=1;b++)if(deep(CEL.get(kc(i+a,j+b)))){t=true;break;}if(t)continue;}const X=i*CS,Z=j*CS,id=c?c.r.id:q.o[0].s.id,N=4,h=CS/N,G=[],L=by.get(k)||[];let bad=false;
   for(let a=0;a<=N;a++)for(let b=0;b<=N;b++){const x=X+a*h,z=Z+b*h,x2=max(X+.02,min(X+CS-.02,x)),z2=max(Z+.02,min(Z+CS-.02,z)),g=groundAt(x,z),y=H(x2,z2,id);G.push([x,z,y-.3-g]);if(!bad&&g>y+.02&&q.o.some(p=>inP(p,x2,z2,-.02))&&!L.some(p=>inP(p,x2,z2,.02)))bad=true;}
   if(!bad)continue;BAD.add(k);for(let a=0;a<N;a++)for(let b=0;b<N;b++){const A=G[a*(N+1)+b],B=G[(a+1)*(N+1)+b],C=G[(a+1)*(N+1)+b+1],D=G[a*(N+1)+b+1];for(const T3 of[[A,B,C],[A,C,D]]){if(T3.every(p=>p[2]>=0))continue;const o=[];for(let n=0,m=2;n<3;m=n++){const P=T3[m],Q=T3[n];if((P[2]<0)!==(Q[2]<0)){const w=P[2]/(P[2]-Q[2]);o.push([P[0]+(Q[0]-P[0])*w,P[1]+(Q[1]-P[1])*w]);}if(Q[2]<0)o.push([Q[0],Q[1]]);}if(o.length<3)continue;const u=pos(o);for(const p of q.o){const v=and(u,p.p);if(v&&area(v)>.002)CUTS.push(v);}}}}
  if(BAD.size)for(const[a,b,nx,nz,id,k]of EDG){if(!BAD.has(k))continue;const l=hy(b[0]-a[0],b[1]-a[1]),n=max(1,Math.ceil(l/1.1)),P=m=>{const t=m/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=H(x-nx*.01,z-nz*.01,id)+TOP;return{x,z,y,g:max(groundAt(x+nx*.05,z+nz*.05),groundAt(x+nx*.3,z+nz*.3))+.1};};
   for(let m=0;m<n;m++){const p=P(m),q=P(m+1);if(p.g<p.y+.05&&q.g<q.y+.05)continue;const u=max(p.g,p.y),v=max(q.g,q.y),at2=(w,o,y)=>[w.x+nx*o,y,w.z+nz*o];quad('S',at2(p,-.01,u),at2(q,-.01,v),at2(q,-.01,q.y-.4),at2(p,-.01,p.y-.4),STONE,[-nx,0,-nz]);quad('S',at2(p,-.01,u),at2(q,-.01,v),at2(q,.3,v),at2(p,.3,u),CAPC,[0,1,0]);quad('S',at2(p,.3,u),at2(q,.3,v),at2(q,.3,min(v,groundAt(q.x+nx*.3,q.z+nz*.3))-.4),at2(p,.3,min(u,groundAt(p.x+nx*.3,p.z+nz*.3))-.4),STONE,[nx,0,nz]);}}}

 // ── 12. 땅 도려내기 : 터널 자리에 걸친 땅 삼각형만 잘라 남은 조각을 다시 붙임 (땅 높이·색은 그대로) ──
 let IX0=null,DEL=[],cutKey='';
 function cutLand(){const k=CUTS.map(q=>q.map(p=>p.map(v=>v.toFixed(2)).join()).join('|')).join('/')+'#'+(geo.attributes.position.userVer275||0);const ix=geo.index.array;
  if(k!==cutKey){for(const t of DEL)for(let q=0;q<3;q++)ix[t*3+q]=IX0[t*3+q];if(!IX0&&CUTS.length)IX0=ix.slice();const had=DEL.length;DEL=[];cutKey=k;
   const by=new Map(),n=SEG+1,P=geo.attributes.position.array;for(const c of CUTS){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const[x,z]of c){x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z);}const g=(v,h)=>max(0,min(SEG-1,fl((v+h)/(2*h)*SEG)));for(let j=g(z0,HZ);j<=g(z1,HZ);j++)for(let i=g(x0,HX);i<=g(x1,HX);i++)for(let q=0;q<2;q++){const t=(j*SEG+i)*2+q;if(!by.has(t))by.set(t,[]);by.get(t).push(c);}}
   for(const[t,C]of by){const V=[0,1,2].map(q=>IX0[t*3+q]),tri=pos(V.map(v=>[P[v*3],P[v*3+2]]));let L=[tri];for(const c of C){if(!L.length)break;L=minus(L,c);}if(L.length===1&&L[0]===tri)continue;DEL.push(t);for(let q=0;q<3;q++)ix[t*3+q]=V[0];}
   LEFT=DEL.map(t=>[t,by.get(t)]);if(had||DEL.length){geo.index.needsUpdate=true;geo.attributes.position.needsUpdate=true;}}
  if(!LEFT.length)return;const P=geo.attributes.position.array,N=geo.attributes.normal.array;
  for(const[t,C]of LEFT){const V=[0,1,2].map(q=>IX0[t*3+q]),tri=pos(V.map(v=>[P[v*3],P[v*3+2]]));let L=[tri];for(const c of C)L=minus(L,c);const[a,b,c]=V,ax=P[a*3],az=P[a*3+2],bx=P[b*3]-ax,bz=P[b*3+2]-az,qx=P[c*3]-ax,qz=P[c*3+2]-az,D=bx*qz-bz*qx,W=(x,z)=>{const u=((x-ax)*qz-(z-az)*qx)/D,v=(bx*(z-az)-bz*(x-ax))/D;return[1-u-v,u,v];},mix=(A,w,k)=>A[a*3+k]*w[0]+A[b*3+k]*w[1]+A[c*3+k]*w[2];
   for(const q of L){const g=bag('G',q[0][0],q[0][1]),X=q.map(([x,z])=>{const w=W(x,z);return[[x,mix(P,w,1),z],[mix(N,w,0),mix(N,w,1),mix(N,w,2)]];});for(let k=1;k<X.length-1;k++)for(const p of[X[0],X[k+1],X[k]]){vx(g,p[0],p[1],WHT);uvG(g,p[0][0],p[0][2]);}}}}
 let LEFT=[];const RD0=/[?&]rd0/.test(location.search);
 const lampM=new T.MeshBasicMaterial({color:'#fff1c4',side:T.DoubleSide});
 // 2.9.7 : 잔손질(풀포기·맨홀·턱 그늘)은 64 단위로 나눠 가까울 때만 그림 (멀면 한두 점이라 안 보임)
 const FINE=f=>f==='P'?50:f[0]==='O'||f[0]==='D'?74:0;let NEARM=[],FLATM=[],flatOn=false,nearT=0;
 function flush(){const K0=[...TL.keys()].sort((a,b)=>a-b),FX2=new Set();for(const t of TL.values())for(const f in t)if(f.length>1||f==='P')FX2.add(f);const VIS=new Set(NEARM.filter(([m])=>m.visible).map(([m])=>m.userData.vk));NEARM=[];FLATM=[];   // 보이던 잔손질은 새로 만들어도 그대로 보이게
 
  for(const[f,mat]of[['A',roadMatA],['S',roadMatS],['B',roadMatB],['G',land.material],['L',lampM],...[...FX2].sort().map(f=>[f,f==='P'?roadMatA:RTEX.mat(f)])]){const tx=f.length>1,tl=1/(RTEX.tile[f.slice(1)]||1),far=FINE(f),GP2=new Map();
   if(!far)GP2.set(0,K0);else for(const k of K0){if(!TL.get(k)[f])continue;const r=(fl(k/4096)>>2)*4096+((k%4096)>>2);if(!GP2.has(r))GP2.set(r,[]);GP2.get(r).push(k);}
   for(const[gk,K]of GP2){let n=0;for(const k of K){const b=TL.get(k)[f];if(b)n+=b.n;}if(!n)continue;const P=new Float32Array(n),N=new Float32Array(n),C=f!=='G'&&f!=='L'?new Float32Array(n):null,U=f==='G'||tx?new Float32Array(n/3*2):null;let o=0;
    for(const k of K){const b=TL.get(k)[f];if(!b)continue;P.set(b.P.subarray(0,b.n),o);N.set(b.N.subarray(0,b.n),o);if(C)C.set(b.C.subarray(0,b.n),o);if(U){if(b.U.length)U.set(b.U,o/3*2);else for(let q=0,w=o/3*2;q<b.n;q+=3){U[w++]=b.P[q]*tl;U[w++]=b.P[q+2]*tl;}}o+=b.n;}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));if(C)g.setAttribute('color',new T.BufferAttribute(C,3));if(U)g.setAttribute('uv',new T.BufferAttribute(U,2));g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.receiveShadow=f!=='L';m.userData.batched=1;m.userData.rd=f;roadGroup.add(m);if(far){g.computeBoundingBox();m.userData.vk=f+'|'+gk;m.visible=VIS.has(m.userData.vk);NEARM.push([m,far]);}else if(f[0]==='T'&&RTEX.flat(f))FLATM.push([m,f]);}}
  WAS.clear();for(const[k,t]of TL){const w={};for(const f in t)w[f]=t[f].n;WAS.set(k,w);}TL=new Map();nearT=0;seen();}
 function seen(){const t=performance.now();if(t<nearT)return;nearT=t+160;const c=camera.position;for(const[m,d]of NEARM){const b=m.geometry.boundingBox,o=(v,l,h)=>v<l?l-v:v>h?v-h:0,q=hy(o(c.x,b.min.x,b.max.x),o(c.y,b.min.y,b.max.y),o(c.z,b.min.z,b.max.z)),v=q<(m.visible?d+8:d);if(m.visible!==v)m.visible=v;}
  const h=camera.position.distanceTo(controls.target),far=PLAY.on?false:h>(flatOn?88:98);flatOn=far;for(const[m,f]of FLATM){const w=far?RTEX.flat(f):RTEX.mat(f);if(m.material!==w)m.material=w;}}
 function build(deco){OUT=deco;prep();R3=[];for(const R of Object.values(RR))for(const c of CV(R))if(c.ring)R3.push([...c.ring,R.id]);
  safe('터널 들머리',trenches);safe('굴 가장자리',edges);for(const k of DK.keys()){const i=fl(k/4096)-2048,j=k%4096-2048;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)DKC.add(kc(i+a,j+b));}   // 어두워지는 칸 둘레 (그 밖은 셈하지 않음)
  safe('모양',shapes);safe('가운데 줄',lines);safe('교차로',junctions);if(!RD0)safe('길 고르기',grade);safe('높이',lifts);safe('길 면',asphalt);safe('인도',walks);safe('길 이음새',seams);safe('횡단보도',crossings);safe('차선',()=>marks(deco));safe('옛길',oldEdges);safe('길 잔손질',details);safe('섬',()=>islands(deco));safe('신호등',signals);safe('가로등',lamps);safe('다리',bridges);safe('터널',tunnels);safe('덮인 길',mend);safe('땅',cutLand);flush();}
 function clear(){prep();SIG=[];SIGCELL.clear();MIDR=new Map();MIDCW=[];sPole.count=sHead.count=0;safe('땅',()=>{for(const o of RAIL)tube(o);cutLand();});flush();}
 // 어린이 보호구역처럼 차도 일부를 다른 색으로 : 그 칸 안 차도 모양 그대로 (차선 아래에 깔림)
 function pave(keys){const P=[],N=[];for(const k of keys){const[i,j]=k.split(',').map(Number),q=PC.get(kc(i,j)),c=CEL.get(kc(i,j));if(!q||!c)continue;const id=c.r.id,b=boxP(i*CS,j*CS,(i+1)*CS,(j+1)*CS);let rest=[[b[0],b[1],b[2]],[b[0],b[2],b[3]]];for(const p of q.c){const nx=[];for(const r of rest){const x=and(r,p.p);if(x){const V=x.map(([x,z])=>[[x,H(x,z,id)+.008,z],nrm(x,z,id)]);for(let k2=1;k2<V.length-1;k2++)for(const v of[V[0],V[k2+1],V[k2]]){P.push(...v[0]);N.push(...v[1]);}}}rest=minus(rest,p.p);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g;}
 // 밟는 높이 : 차도 = 길 면 · 인도 = 턱만큼 위 · 길 밖 = 땅
 function foot(x,z){const k=zone(x,z);return k?H(x,z)+(k===1?topAt(x,z):0):groundAt(x,z);}
 // 「주민 되어 보기」로 터널에 들어갔을 때 : 벽을 못 뚫게 · 카메라는 굴 안에 머물게
 const trench=(x,z)=>{const c=cel(x,z);return c?OPN.has(c.k)?1:c.r.tn||CLS.has(c.k)?2:TRN.has(c.k)||CTC.has(c.k)&&groundAt(x,z)>H(x,z)+.35?1:0:0;},ceil=(x,z)=>{const c=cel(x,z),R=c&&RR[c.r.id];return H(x,z)+2.28+(R?R.w*CS/2:1)*.18;};
 const under=p=>{const t=trench(p.x,p.z);return t===1?p.y<groundAt(p.x,p.z)-.1||p.y<H(p.x,p.z)+.6:t===2&&abs(p.y-H(p.x,p.z))<abs(p.y-groundAt(p.x,p.z));};
 function canStep(p,x,z){const t=trench(x,z);if(under(p)){const k=zone(x,z);if(trench(p.x,p.z)===2||t===2)return k>0&&zone(x+(x-p.x)*2,z+(z-p.z)*2)>0;return k>0||groundAt(x,z)-p.y<.7;}return!(t===1&&p.y-H(x,z)>.9);}
 function camIn(a,b){let o=null;for(let t=.08;t<=1.001;t+=.04){const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t,c=cel(x,z),k=trench(x,z);const ok=k===2&&y<groundAt(x,z)-.2?zone(x,z)>0&&y<ceil(x,z)-.3:k===1?zone(x,z)>0||y>groundAt(x,z)+.2:y>groundAt(x,z)+.2;if(!ok)break;o={x,y,z,t};}return o&&o.t<.99?o:null;}
 return{build,clear,seen,H,open:(i,j)=>OPN.size>0&&OPN.has(kc(i,j)),zone,foot,at,near,signSite,pave,RAIL,under,canStep,camIn,get lines(){return LN;},get medians(){return MED;},get shapes(){return SH;},get joints(){return JN;},get cuts(){return CUTS;},get cells(){return PC;},trench,elbow:(x,z)=>ELB.size?ELB.get(kc(Math.round(x),Math.round(z))):undefined,onCross:(x,z)=>XC.has(kc(fl(x/CS),fl(z/CS)))};
})();
