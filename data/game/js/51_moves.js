// ════════════════════════════════════════════════════════════════
// 51. 움직임 (2.7.8) — 차와 주민이 스스로 길을 고르고, 막히면 다른 길로 가고, 목적지에 닿을 때까지 감
//   전에는 : 모두 가장 짧은 길 하나로만 다님 · 시간이 다 되면 길 위에서 사라짐 · 갔던 길로 그대로 돌아옴
//   이제는 : ① 차 길 고르기 = 길 종류 × 운전자마다 다른 취향 × 붐비는 정도   ② 차 = 앞차·신호·건널목·교차로를 보고 스스로 달림
//            ③ 사람 = 인도 줄과 그려진 횡단보도만 이은 길을 걸음 · 빨간불이면 기다림
//   그리는 수는 전과 같음 (모형·화질 그대로)
// ════════════════════════════════════════════════════════════════
const MV=(()=>{
 const hy=Math.hypot,abs=Math.abs,max=Math.max,min=Math.min,fl=Math.floor;
 const kc=(i,j)=>(i+2048)*4096+(j+2048),kp=(x,z)=>kc(fl(x/CS),fl(z/CS));
 // 늘 같은 값이 나오는 제비뽑기 (0~1)
 const hs=(a,b)=>{let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x7f4a7c15,0xc2b2ae35);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return(h>>>0)/4294967296;};

 // ── 1. 길 찾기에 쓰는 순서통 ──
 let HP=new Float64Array(4096),HN=new Int32Array(4096),hn=0;
 function push(p,n){if(hn>=HP.length){const a=new Float64Array(hn*2),b=new Int32Array(hn*2);a.set(HP);b.set(HN);HP=a;HN=b;}let i=hn++;while(i>0){const q=(i-1)>>1;if(HP[q]<=p)break;HP[i]=HP[q];HN[i]=HN[q];i=q;}HP[i]=p;HN[i]=n;}
 let topP=0;function pop(){const r=HN[0];topP=HP[0];const p=HP[--hn],n=HN[hn];let i=0;for(;;){let c=2*i+1;if(c>=hn)break;if(c+1<hn&&HP[c+1]<HP[c])c++;if(HP[c]>=p)break;HP[i]=HP[c];HN[i]=HN[c];i=c;}HP[i]=p;HN[i]=n;return r;}

 // ── 2. 차 길 그물 : 길 칸을 「길 토막」(같은 길·같은 순서)으로 묶음 → 넓은 길도 점 하나라 빠름 ──
 const FAC={blvd:.72,street:1,alley:1.55,dirt:2.2,dirt2:1.9,gravel:2.2,gravel2:1.9,slab:2.4,slab2:2,cobble:2.4,cobble2:2,brick:2.2,brick2:1.8,lane:60,lane2:60,playway:60,playway2:60};
 let CG=null;
 function carGraph(){if(CG&&CG.road===RI)return CG;const n=RC.length,node=new Int32Array(n),ids=new Map(),rep=[],rid=[],sg=[],segs=new Map();
  for(let c=0;c<n;c++){const[i,j]=RC[c],r=roads.get(key(i,j)),R=r&&RR[r.id],k=!r?'x'+c:r.cv?'c'+c:r.id+':'+r.idx;let q=ids.get(k);
   if(q===undefined){ids.set(k,q=rep.length);rep.push(c);rid.push(r?r.id:-1);const s=(r?r.id:-1)+'|'+fl((r?r.idx:0)/8);let m=segs.get(s);if(m===undefined)segs.set(s,m=segs.size);sg.push(m);}
   else if(!r.cv&&R&&R.path&&R.path[r.idx]){const P=R.path[r.idx],w=(R.w-1)/2,d=a=>abs(RC[a][0]-P[0]-w)+abs(RC[a][1]-P[1]-w);if(d(c)<d(rep[q]))rep[q]=c;}node[c]=q;}
  const m=rep.length,X=new Float32Array(m),Z=new Float32Array(m),F=new Float32Array(m),E=Array.from({length:m},()=>[]);
  for(let q=0;q<m;q++){const c=centerOf(rep[q]);X[q]=c.x;Z[q]=c.z;const R=RR[rid[q]];F[q]=FAC[R&&R.type]||1;}
  for(let c=0;c<n;c++)for(const b of NB[c]){const u=node[c],v=node[b];if(u!==v&&!E[u].includes(v))E[u].push(v);}
  let e=0;for(const L of E)e+=L.length;const S=new Int32Array(m+1),T=new Int32Array(e),W=new Float32Array(e);e=0;for(let u=0;u<m;u++){S[u]=e;for(const v of E[u]){T[e]=v;W[e]=max(.5,hy(X[u]-X[v],Z[u]-Z[v]));e++;}}S[m]=e;
  return CG={road:RI,node,rep,rid:Int32Array.from(rid),sg:Int32Array.from(sg),X,Z,F,S,T,W,g:new Float32Array(m),st:new Int32Array(m),dn:new Int32Array(m),pr:new Int32Array(m),stamp:0,load:new Float32Array(segs.size),jam:new Float32Array(segs.size),cap:Float32Array.from({length:segs.size},()=>1),n:m,segs};}
 // 붐비는 정도 : 길을 고를 때마다 그 길에 1 씩 더하고 30분마다 줄임 → 뒤에 나서는 차는 덜 붐비는 길로 감
 let loadT=-1;
 function ease(){const t=fl(gameMin/30);if(t===loadT||!CG)return;const k=Math.pow(.6,min(8,max(1,t-loadT)));loadT=t;const L=CG.load;for(let i=0;i<L.length;i++)L[i]*=k;}
 const crowd=l=>1+min(2.2,l*l/90);
 // 2.9.4 : 길 토막마다 지금 서 있는 차 수 (1분마다 셈) → 밀린 길은 돌아가고, 돌아갈 데가 없으면 그 차는 나서지 않음 → 네거리가 서로 물리지 않음
 const JL=4,BUSY=.28;let jamT=-9,jamMax=0,busy=false;
 function jams(){if(!CG||abs(gameMin-jamT)<1)return;jamT=gameMin;const J=CG.jam;J.fill(0);let n=0,z=0;for(const A of CARS){if(A.hid)continue;n++;if(A.w>5)z++;if(A.w<3)continue;const c=RI.get(key(...cellOf(A.x,A.z)));if(c!==undefined&&CG.node[c]!==undefined)J[CG.sg[CG.node[c]]]++;}busy=z>12&&z>n*BUSY;}
 // 문은 되도록 길 오른쪽으로 : 나설 때·들어갈 때 맞은편 차로를 가로지르면 양쪽이 다 막히므로 한 블록 돌아서라도 문 쪽 차로로 감 (돌아갈 길이 멀면 그냥 가로지름)
 const wrong=(G,o,u,v,at)=>{if(!o||!o.doorPt||o.k==='gate')return 0;const dx=G.X[v]-G.X[u],dz=G.Z[v]-G.Z[u],gx=o.doorPt[0]-G.X[at],gz=o.doorPt[1]-G.Z[at],c=gz*dx-gx*dz,l=hy(dx,dz)*hy(gx,gz);return c<-.5*l?(G.F[at]<.9?150:46)+G.jam[G.sg[at]]*20:0;};
 function carCells(a,b,seed,use=1,big=0,oa=null,ob=null){if(RC[a]&&LANES.foot(...RC[a])||RC[b]&&LANES.foot(...RC[b]))return null;if(a===b)return[a];const G=carGraph();if(ROAD_COMPONENT[a]!==ROAD_COMPONENT[b])return null;const s=G.node[a],t=G.node[b];if(s===t)return[a,b];
  const st=++G.stamp,{X,Z,F,S,T,W,g,pr,rid,sg,load,jam}=G,tx=X[t],tz=Z[t],K=.42;hn=0;g[s]=0;G.st[s]=st;pr[s]=-1;push(0,s);
  while(hn){const u=pop();if(G.dn[u]===st)continue;G.dn[u]=st;if(u===t)break;const gu=g[u],ru=rid[u];
   for(let e=S[u];e<S[u+1];e++){const v=T[e];if(G.dn[v]===st)continue;const rv=rid[v],c=gu+(u===s&&oa?wrong(G,oa,u,v,s):0)+(v===t&&ob?wrong(G,ob,u,v,t):0)+W[e]*F[v]*(big&&F[v]>1.4?4:1)*(.68+.8*hs(rv,seed))*crowd(load[sg[v]]+jam[sg[v]]*1.2)+(ru!==rv?2.6:0);if(G.st[v]!==st||c<g[v]){G.st[v]=st;g[v]=c;pr[v]=u;push(c+hy(X[v]-tx,Z[v]-tz)*K,v);}}}
  if(G.dn[t]!==st)return null;const N=[];for(let u=t;u>=0;u=pr[u])N.push(u);N.reverse();jamMax=0;for(const u of N){const j=jam[sg[u]]*(F[u]<.9?.6:1);if(j>jamMax)jamMax=j;}if(use&&(jamMax<JL||use===2)){let q=-1;for(const u of N)if(sg[u]!==q){q=sg[u];load[q]++;}}
  const o=N.map(u=>G.rep[u]);o[0]=a;o[o.length-1]=b;return o;}

 // ── 3. 줄 위의 자리 ──
 let qx=0,qz=0,qa=0,qb=0,qn=1;   // 자리 x·z · 방향 x·z · 몇째 토막
 function pos(v,s,n){const C=v.cum,P=v.pts,m=C.length-1;n=n>0?min(n,m):1;while(n<m&&C[n]<s)n++;while(n>1&&C[n-1]>s)n--;const a=P[n-1],b=P[n],l=C[n]-C[n-1]||1,u=max(0,min(1,(s-C[n-1])/l));qa=(b[0]-a[0])/l;qb=(b[1]-a[1])/l;qx=a[0]+(b[0]-a[0])*u;qz=a[1]+(b[1]-a[1])*u;qn=n;}

 // ── 4. 차가 달릴 줄 : 오른쪽 차로 가운데 · 모퉁이는 둥글게 · 문 앞에서 나와 문 앞으로 들어감 ──
 const mk=(P,W)=>{const cum=[0];for(let n=1;n<P.length;n++)cum.push(cum[n-1]+hy(P[n][0]-P[n-1][0],P[n][1]-P[n-1][1]));return{pts:P,cum,len:cum[cum.length-1],W};};
 const bz=(a,c,b,t)=>{const u=1-t;return[u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]];};
 function lane(cs,a,b,seed,outer){const C=cs&&centerLine(cs);if(!C||!C.length)return null;const V=[C[0]];for(let q=1;q<C.length;q++)if(hy(C[q].x-V[V.length-1].x,C[q].z-V[V.length-1].z)>.03)V.push(C[q]);if(V.length<2)return null;
  const n=V.length-1,D=[];for(let q=0;q<n;q++){const dx=V[q+1].x-V[q].x,dz=V[q+1].z-V[q].z,l=hy(dx,dz);D.push({a:dx/l,b:dz/l,l,hw:min(V[q].hw,V[q+1].hw),o:0});}
  const tn=q=>q<1||q>=n?0:Math.atan2(D[q-1].a*D[q].b-D[q-1].b*D[q].a,D[q-1].a*D[q].a+D[q-1].b*D[q].b);   // + 오른쪽 · − 왼쪽
  // 대로 : 다음에 오른쪽으로 꺾을 차는 바깥 차로, 왼쪽이면 안쪽 차로
  const base=!outer&&hs(seed,77)<.5?1.22:2.7;for(let q=0;q<n;q++){const d=D[q];if(d.hw<3.9){d.o=max(.25,(d.hw-SIDEW)*.5);continue;}let t=0;for(let k=q+1;k<n;k++){const w=tn(k);if(abs(w)>.5){t=w;break;}if(D[k].hw<3.9)break;}d.o=outer||t>0?2.7:t<0?1.22:base;}
  if(b&&b.k!=='gate'&&b.doorPt&&n>1){const e=V[n],d=D[n-1];if((b.doorPt[1]-e.z)*d.a-(b.doorPt[0]-e.x)*d.b>0)for(let q=n-1;q>=0&&D[q].hw>=3.9;q--){D[q].o=2.7;if(abs(tn(q))>.5)break;}}
  const off=(q,e,s=0)=>{const d=D[q],c=V[q+e];return[c.x-d.b*d.o+d.a*s,c.z+d.a*d.o+d.b*s];},Q=[],W=[],TN=[],add=(p,w,t=0)=>{const l=Q[Q.length-1];if(l&&hy(p[0]-l[0],p[1]-l[1])<.02)return;Q.push(p);W.push(w);TN.push(t);};
  add(off(0,0),D[0].hw);
  for(let q=1;q<n;q++){const A=D[q-1],B2=D[q],t=tn(q),cr=A.a*B2.b-A.b*B2.a,w=min(A.hw,B2.hw);
   if(abs(t)<.2&&abs(A.o-B2.o)>.05){const e=min(2.4,A.l*.42,B2.l*.42);add(off(q-1,1,-e),A.hw);add(off(q,0,e),B2.hw);continue;}
   // 2.9.3 : ㄱ자 모퉁이는 그려진 길처럼 안쪽 모서리를 가운데 삼아 둥글게 돎
   const eb=abs(t)>1.5&&abs(t)<1.65?RD.elbow(V[q].x,V[q].z):undefined;if(eb&&A.l>A.hw*.9&&B2.l>B2.hw*.9){const g=t<0?1:-1,r0=A.hw+g*A.o,r1=B2.hw+g*B2.o;for(let k=0;k<=6;k++){const u=k*Math.PI/12,s=Math.sin(u),c=Math.cos(u),d=r0+(r1-r0)*k/6;add([eb[0]+d*(A.a*s-B2.a*c),eb[1]+d*(A.b*s-B2.b*c)],w);}continue;}
   const p=off(q-1,1),r=off(q,0);if(A.a*B2.a+A.b*B2.b<-.9){for(const h of[p,r])add([h[0]+A.a*.35,h[1]+A.b*.35],w,3);continue;}   // 되돌아가기 (버스)
   if(abs(cr)<.1){add([(p[0]+r[0])/2,(p[1]+r[1])/2],w);continue;}
   const k=((r[0]-p[0])*B2.b-(r[1]-p[1])*B2.a)/cr,m=[p[0]+A.a*k,p[1]+A.b*k];if(hy(m[0]-V[q].x,m[1]-V[q].z)>max(A.o,B2.o)*2.5+2){add(p,A.hw);add(r,B2.hw);}else add(m,w,abs(t)>.32?t:0);}
  add(off(n-1,1),D[n-1].hw);if(Q.length<2)return null;
  const P=[],PW=[],put=(p,w)=>{const l=P[P.length-1];if(l&&hy(p[0]-l[0],p[1]-l[1])<.02)return;P.push(p);PW.push(w);},m=Q.length-1;
  // 문 앞에서 길로 나오기
  const dr=(o,p,q)=>{if(!o||o.k==='gate'||!o.doorPt)return null;const l=hy(q[0]-p[0],q[1]-p[1]),x=(q[0]-p[0])/l,z=(q[1]-p[1])/l,g=o.doorPt,t=(g[0]-p[0])*x+(g[1]-p[1])*z,e=min(t+1.7,l*.46);if(hy(g[0]-p[0]-x*t,g[1]-p[1]-z*t)>9||e<t-.5)return null;const c=max(-.5,min(t+.15,e-.3));return{g,s:[p[0]+x*e,p[1]+z*e],c:[p[0]+x*c,p[1]+z*c]};};
  const I=dr(a,Q[0],Q[1]),O=dr(b,Q[m],Q[m-1]);if(I){put(I.g,W[0]);for(const t of[.3,.55,.8])put(bz(I.g,I.c,I.s,t),W[0]);put(I.s,W[0]);}else put(Q[0],W[0]);
  for(let q=1;q<m;q++){const c=Q[q],t=TN[q];if(!t){put(c,W[q]);continue;}const p=Q[q-1],r=Q[q+1],l0=hy(c[0]-p[0],c[1]-p[1]),l1=hy(r[0]-c[0],r[1]-c[1]),big=min(W[q-1],W[q]),R=min(big<1.5?.9:t>0?1.35:2.5,l0*.47,l1*.47),s=[c[0]-(c[0]-p[0])/l0*R,c[1]-(c[1]-p[1])/l0*R],e=[c[0]+(r[0]-c[0])/l1*R,c[1]+(r[1]-c[1])/l1*R];put(s,W[q-1]);for(const u of[.25,.5,.75])put(bz(s,c,e,u),W[q]);put(e,W[q]);}
  if(O){put(O.s,W[m]);for(const t of[.2,.45,.7])put(bz(O.s,O.c,O.g,t),W[m]);put(O.g,W[m]);}else put(Q[m],W[m]);
  if(P.length<2)return null;const v=mk(P,PW);v.in=I?hy(I.g[0]-I.s[0],I.g[1]-I.s[1]):0;v.out=O?1.4:0;v.ol=O?hy(O.g[0]-O.s[0],O.g[1]-O.s[1]):0;
  const lf=(k,p,q)=>k&&(k.g[1]-p[1])*(q[0]-p[0])-(k.g[0]-p[0])*(q[1]-p[1])<0?1:0;v.ix=lf(I,Q[0],Q[1]);v.ox=lf(O,Q[m-1],Q[m]);return v;}   // ix·ox : 맞은편 차로를 가로질러 드나드는지

 // ── 5. 길에서 살필 것 : 교차로 · 횡단보도 · 회전교차로 (길이 바뀌면 다시) ──
 let JX=new Map(),CX=new Map(),jS=null,jC=null,RG=[],tok=0;
 function roadIndex(){if(jS===SIG&&jC===MIDCW)return;jS=SIG;jC=MIDCW;tok++;JX=new Map();CX=new Map();
  for(const S of SIG){S.occ=new Set();S.want=new Set();for(const k of S.cells){const c=k.indexOf(',');JX.set(kc(+k.slice(0,c),+k.slice(c+1)),S);}}
  for(const m of MIDCW){m.ped=0;for(let a=-1;a<=1;a+=.25)for(const b of[-.35,0,.35]){const k=kp(m.x-m.tz*a*m.hw+m.tx*b,m.z+m.tx*a*m.hw+m.tz*b);let L=CX.get(k);if(!L)CX.set(k,L=[]);if(!L.includes(m))L.push(m);}}
  RG=[];for(const R of Object.values(RR))for(const c of CV(R))if(c.ring)RG.push({x:c.ring[0],z:c.ring[1],r:c.ring[2],hw:R.w*CS/2});}
 function evOf(v){if(v.tk===tok)return v.ev;v.tk=tok;const E=[];let S=null,J=null,m0=null,n=1,rg=null,JL2=null;
  for(let s=0;s<=v.len+.39;s+=.4){pos(v,min(s,v.len),n);n=qn;const k=kp(qx,qz),j=JX.get(k)||null;
   if(j!==S){if(J){J.b=s;const t=Math.atan2(J.da*qb-J.db*qa,J.da*qa+J.db*qb);J.t=t>.6?'R':t<-.6?'L':'S';J.ex=qx;J.ez=qz;JL2=J;}J=null;if(j){const h=abs(qa)>abs(qb);J={k:'J',a:s,b:v.len+9,S:j,ax:h?'h':'v',sg:(h?qa:qb)>0?1:-1,da:qa,db:qb,t:'S',g:v.W[n-1]>=3.9?3:v.W[n-1]>=1.9?2:1};E.push(J);}S=j;}
   const L=CX.get(k);if(L)for(const m of L)if(m!==m0&&abs((qx-m.x)*m.tx+(qz-m.z)*m.tz)<.26&&abs(qa*m.tx+qb*m.tz)>.6){const c={k:'C',a:s,b:s,m};E.push(c);if(JL2&&s-JL2.b<2.2&&!JL2.c)JL2.c=c;m0=m;}
   if(RG.length){let r=null;for(const g of RG)if(abs(hy(qx-g.x,qz-g.z)-g.r)<g.hw-.1){r=g;break;}if(r&&r!==rg&&s>1)E.push({k:'R',a:s,b:s,r});rg=r;}}
  E.sort((a,b)=>a.a-b.a);return v.ev=E;}

 // ── 6. 둘레에 누가 있나 ──
 const GC=4;let GR=new Map();const POOL=[],gk=(i,j)=>(i+2048)*4096+j+2048;
 function gAdd(o){const k=gk(fl(o.x/GC),fl(o.z/GC));let L=GR.get(k);if(!L)GR.set(k,L=POOL.pop()||[]);L.push(o);}
 function gClear(){for(const L of GR.values()){L.length=0;POOL.push(L);}GR.clear();}
 function near(x,z,r,f){const i0=fl((x-r)/GC),i1=fl((x+r)/GC),j0=fl((z-r)/GC),j1=fl((z+r)/GC);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const L=GR.get(gk(i,j));if(L)for(const o of L)if(abs(o.x-x)<=r&&abs(o.z-z)<=r&&f(o))return o;}return null;}
 // 내 길을 따라 D 앞까지 가장 가까운 것과의 빈 거리
 let who=null;function ahead(A,D){let best=1e9;who=null;for(let d=1.5;;d+=1.6){const dd=min(d,D);pos(A.v,A.s+dd,A.n);const X=qx,Z=qz,a=qa,b=qb,past=A.s+dd>A.v.len;
   const i0=fl((X-2.4)/GC),i1=fl((X+2.4)/GC),j0=fl((Z-2.4)/GC),j1=fl((Z+2.4)/GC);
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const L=GR.get(gk(i,j));if(!L)continue;for(const o of L){if(o===A||o===A.ig||o.hid)continue;const rx=o.x-X,rz=o.z-Z,lon=rx*a+rz*b;if(lon>.85||lon<-.8)continue;const c=abs(o.dx*a+o.dz*b),s=abs(o.dx*b-o.dz*a),lat=abs(rz*a-rx*b);if(lat>(o.dx*a+o.dz*b<-.7?(A.hw+o.hw)*.74:A.hw+o.hw*c+o.hl*s+.05))continue;const g=dd+lon-o.hl*c-o.hw*s-A.hl;if(g<best){best=g;who=o;}}}
   if(best<1e9||dd>=D||past)break;}return best;}

 // ── 7. 차 한 대 ──
 const CARS=new Set();let fr=0,cid=0;const ST={arr:0,ghost:0,jam:0,lost:0,made:0,far:0,held:0,van:0};
 const CAP={low:200,mid:270,high:380,ultra:480};
 const drop=A=>{A.dead=1;CARS.delete(A);const E=A.v&&A.v.ev;if(E)for(const e of E)if(e.k==='J'){e.S.occ.delete(A);e.S.want.delete(A);}};
 // 크기 : 길 폭에 맞춤 (전과 같은 셈 · 길이 바뀌면 천천히 바뀜)
 function sizeOf(A,w,dt){const K=A.K;let x=.86,z=.86,hw=.43,hl=.85,y=.86;if(K){if(!K.sz)K.sz=new Map();let q=K.sz.get(w);if(!q&&K.tex){if(!K.tb){K.a.geometry.computeBoundingBox();K.tb=K.a.geometry.boundingBox.getSize(new THREE.Vector3());}const b=K.tb,W=w/(CS/2),ln=max(.46,(W*CS/2-SIDEW)*(W>=4?.56:1)-.06),s=min(W>=4?1.02:W>=2?.88:.78,ln/b.x,3.4/b.z);q=[s,s,s,b.x*s/2,b.z*s/2+.05];K.sz.set(w,q);}if(!q){if(!K.toyBounds){const a=K.a.geometry,b=K.b.geometry;a.computeBoundingBox();b.computeBoundingBox();K.toyBounds=a.boundingBox.clone().union(b.boundingBox).getSize(new THREE.Vector3());}
    const b=K.toyBounds,W=w/(CS/2),ln=max(.46,(W*CS/2-SIDEW)*(W>=4?.56:1)-.12),sx=min(1.32,ln/max(.01,b.x)),sz=min(W>=4?1.30:W>=2?1.13:.94,3.75/max(.01,b.z));q=[sx,1.18,sz,b.x*sx/2,b.z*sz/2];K.sz.set(w,q);}[x,y,z,hw,hl]=q;}
  else if(A.fix)[x,y,z,hw,hl]=A.fix;const k=A.sx?min(1,dt*1.2):1;A.sx=(A.sx||0)+(x-(A.sx||0))*k;A.sz=(A.sz||0)+(z-(A.sz||0))*k;A.sy=y;A.hw=(A.hw||0)+(hw-(A.hw||0))*k;A.hl=(A.hl||0)+(hl-(A.hl||0))*k;}
 function setAt(A){pos(A.v,A.s,A.n);A.n=qn;A.x=qx;A.z=qz;A.dx=qa;A.dz=qb;}
 // 교차로에 들어가도 되나
 function go(A,e,md){const S=e.S;A.rd=0;A.by=null;const st=S.sig?sigOf(e.ax,md):'n';if(st==='r'||st==='y'){A.rd=1;return false;}
  // 나갈 자리 : 같은 데로 나갈 차가 네거리 안에 있으면 그 차 자리까지 비어 있어야 함 (꼬리물기 막기 · 오래 기다렸어도)
  let m=0;for(const o of S.occ)if(o!==A&&!o.dead&&o.je&&o.je.ex!==undefined&&e.ex!==undefined&&abs(o.je.ex-e.ex)<1.1&&abs(o.je.ez-e.ez)<1.1&&o.s<o.je.b+o.hl)m+=o.hl*2+.45;
  for(let d=A.hl+.3;;d=min(d+2.2,A.hl+.3+m)){pos(A.v,min(A.v.len,e.b+d),A.n);const X=qx,Z=qz,a=qa,b=qb,x=near(X,Z,2.8,o=>{if(o===A||o===A.ig||o.ped||o.hid||o.sp>.6)return false;const rx=o.x-X,rz=o.z-Z,c=abs(o.dx*a+o.dz*b),s=abs(o.dx*b-o.dz*a);return abs(rz*a-rx*b)<A.hw+o.hw*c+o.hl*s&&abs(rx*a+rz*b)<A.hl+o.hl*c+o.hw*s+.1;});A.ok=!x;if(x){A.by=x;return false;}if(d>=A.hl+.3+m||e.b+d>=A.v.len)break;}
  if(e.c&&e.t!=='S'&&e.c.m.ped&&A.w<34){A.ok=false;return false;}   // 꺾어 나갈 길에 사람이 건너는 중이면 네거리에 들어가지 않고 정지선에서 기다림
  if(A.w>34)return true;
  for(const o of S.occ){if(o===A||o.dead)continue;const f=o.je;if(!f)continue;if(f.ax!==e.ax?A.w<18&&!(f.t==='R'&&o.s>f.a+1.2):f.sg!==e.sg&&(e.t==='L'||f.t==='L')&&A.w<26){A.by=o;return false;}}
  if(A.w<14)for(const o of S.want){if(o===A||o.dead||o.wf<fr-1||!o.ok)continue;const f=o.we;if(f.ax===e.ax&&f.sg===e.sg)continue;if(S.sig&&st!=='blink'){if(f.ax===e.ax&&(e.t==='L'||f.t==='L')&&o.t0<A.t0)return false;}else if((f.ax!==e.ax||e.t==='L'&&f.t!=='L')&&(f.g>e.g||f.g===e.g&&o.t0<A.t0))return false;}
  return true;}
 // 서로 물고 물린 채 선 것인지
 const loop=A=>{let o=A.by,n=0;while(o&&o!==A&&n++<14)o=o.by;return o===A;};
 // 문 앞에서 차로까지 가는 짧은 길에 다른 차가 서 있는지
 function cutIn(A){for(const f of[.3,.62,1]){pos(A.v,A.v.in*f,1);const X=qx,Z=qz;if(near(X,Z,2.6,o=>{if(o===A||o.hid||o.ped)return false;const rx=X-o.x,rz=Z-o.z;return abs(rx*o.dx+rz*o.dz)<o.hl+.75&&abs(rx*o.dz-rz*o.dx)<o.hw+.6;}))return true;}return false;}
 const SPD=3.5,GONE=5,JAM=[14,12,50];
 function step(A,dt,md){const v=A.v;if(v.tk!==tok){A.i=0;A.je=null;}const E=evOf(v);let lim=1e9,by=null;const s=A.s;if(A.stop!=null)lim=A.stop-s;
  // 문 앞에서 길로 나올 때 : 지나가는 차가 없을 때 나옴 (그때까지는 안 보임)
  if(A.hid){const k=min(v.len,v.in+.4);pos(v,k,1);const X=qx,Z=qz,a=qa,b=qb;if(A.w<12&&near(X,Z,4.4,o=>{if(o===A||o.hid)return false;const rx=o.x-X,rz=o.z-Z,lon=rx*a+rz*b,lat=abs(rz*a-rx*b);return lat<(o.sp>.4?3:1.25)&&lon<2&&lon>-4.2&&(abs(lon)<1.4||(o.dx*a+o.dz*b)*lon<0);})||near(A.x,A.z,v.in?A.hl+1.6:A.hl*2+.8,o=>o!==A&&!o.hid&&!o.ped&&(!v.in||o.v&&(o.s<(o.v.in||0)+.3||o.v.len-o.s<1.8)))||v.in&&A.w<45&&cutIn(A)){A.w+=dt;return;}A.hid=0;A.w=0;gAdd(A);}
  while(A.i<E.length&&s>E[A.i].b+A.hl+.3){const e=E[A.i++];if(e.k==='J'){e.S.occ.delete(A);if(A.je===e)A.je=null;}}
  let red=0;for(let k=A.i;k<E.length;k++){const e=E[k];if(e.a>s+A.hl+6)break;
   if(e.k==='J'){if(s>e.b+A.hl*.5){e.S.occ.delete(A);continue;}if(A.je===e)continue;const d=e.a-.74-A.hl-s;if(d<-.25){A.je=e;e.S.want.delete(A);e.S.occ.add(A);continue;}if(d>3.6)continue;
     if(A.wq!==e){A.wq=e;A.t0=gameMin;}A.we=e;A.wf=fr;const g=go(A,e,md);if(A.rd)A.ok=false;e.S.want.add(A);if(!g){if(d<lim){lim=d;by=A.by;red=A.rd;}}else if(d<.9){A.je=e;e.S.want.delete(A);e.S.occ.add(A);}}
   else if(e.k==='C'){if(!e.m.ped)continue;const d=e.a-.72-A.hl-s;if(d>-.3&&d<lim){lim=max(0,d);by=null;red=1;}}
   else{const d=e.a-.5-A.hl-s;if(d>-.3&&d<lim&&A.w<20){pos(v,min(v.len,e.a+1.1),A.n);const X=qx,Z=qz,o=near(X,Z,4.2,o=>o!==A&&!o.hid&&!o.ped&&abs(hy(o.x-e.r.x,o.z-e.r.z)-e.r.r)<e.r.hw&&(X-o.x)*o.dx+(Z-o.z)*o.dz>-.6);if(o){lim=max(0,d);by=o;}}}}
  A.by=null;pos(v,min(v.len,s+1.6),A.n);const c=qa*A.dx+qb*A.dz,w=v.W[min(v.W.length-1,A.n-1)]||2;let V=SPD*A.vm*(w>=3.9?1.28:w>=1.9?1:.74)*(c>.985?1:c>.88?.8:.58);if(zoneSlow(A))V*=.6;
  const D=min(6.4,2.2+V*dt*1.6),g=ahead(A,D),o=who;let d=V*dt;if(g<1e8){const f=max(0,g-.32),q=f*min(1,dt*2.6+.12);if(q<d){d=q;if(q<lim)by=o;}}if(lim<1e8)d=min(d,max(0,lim)*min(1,dt*3.2+.15));
  const up=A.sp*dt+4.5*dt*dt+.02;if(d>up)d=up;A.sp=dt>0?d/dt:0;
  if(d<.012*min(1,dt*3)){A.w+=dt;A.tw+=dt;A.by=by;if(red||A.stop!=null&&A.stop-s<.1)A.by=null;if(A.by&&A.w>5&&loop(A)){A.ig=A.by;A.ig0=s+4;ST.ghost++;}}else if(A.w>0)A.w=max(0,A.w-dt*3);
  if(A.ig&&s>A.ig0)A.ig=null;
  // 2.9.4 : 그래도 물려서 못 움직이는 차는 문 안으로 들어가듯 작아지며 자리를 비움 (닿은 것으로 침) — 네거리 안·차로를 가로막은 차부터
  A.st=d>.04?0:(A.st||0)+dt;if(A.go)A.go+=dt;else if(A.st>10&&!A.bus&&!A.keep&&A.st>(A.je?JAM[0]:v.ix&&s<v.in-.6||v.ox&&v.len-s<v.ol+.4?JAM[1]:JAM[2])){A.go=.001;ST.van++;}if(A.go>GONE)A.fin=1;
  A.s=min(v.len,s+d);if(d>0){setAt(A);sizeOf(A,w,dt);}}
 // 어린이 보호구역 칸 (숫자로 바꿔 둠)
 let ZS=new Set(),zTok=null;function zoneSlow(A){if(zTok!==zoneMesh){zTok=zoneMesh;ZS=new Set();for(const k of ZONE){const c=k.indexOf(',');ZS.add(kc(+k.slice(0,c),+k.slice(c+1)));}}return ZS.size>0&&ZS.has(kp(A.x,A.z));}

 // ── 8. 하루 일정 굴리기 : 때가 되면 나서고 · 닿으면 다음 일정으로 (늦게 닿으면 다음 일정도 늦춤) ──
 let BK=null,bm=0,R0=null,day0=-1;const RUN=new Set();
 const gone=o=>o&&o.k!=='gate'&&occ.get(key(o.i0,o.j0))!==o;
 function later(r,t){const m=min(1439,max(bm,fl(t)));(BK[m]||(BK[m]=[])).push(r);}
 function next(r,md,T0){const T=r.trips&&r.trips[r.ti];if(!T)return;const gap=T0?max(2,min(80,(T.t-T0.t0-T0.dur)*.6)):2;if(T.t<md+gap)T.t=md+gap+hs(hashStr(r.id),r.ti)*4;if(T.t<1436)later(r,T.t);}
 function finish(r,md){const T=r.run;if(r.guest){const f=r.cb;T.A=T.W=null;r.run=null;r.cb=null;RUN.delete(r);if(f)f();return;}T.st=2;r.at=T.to;r.run=null;T.A=T.W=null;RUN.delete(r);next(r,md,T);if(growStroll278.has(T.to)){r.grp=T.gs||0;growStroll278.enter(r);}}
 function begin(r,md){if(r.run)return;if(r.ag&&!r.ag.gone){growStroll278.call(r,()=>{if(RES_ID.get(r.id)===r)begin(r,gameMin%1440);});return;}   // 공원 안에 있으면 문까지 걸어 나온 뒤 출발
  const T=r.trips&&r.trips[r.ti];if(!T)return;if(T.t>md+1){later(r,T.t);return;}r.ti++;if(T.st===2||gone(T.a)||gone(T.to)){r.at=T.to;next(r,md);return;}T.st=1;T.t0=T.t;if(md-T.t>1)T.t=md;r.run=T;RUN.add(r);}
 // 주민이 새로 짜였거나 날이 바뀜 : 지금 길 위에 있는 사람은 그대로 이어 감
 function setup(day,md){const old=[...RUN];RUN.clear();BK=new Array(1440);bm=fl(md);R0=RES;day0=day;for(const r of RES){r.run=null;r.at=r.home;r.ti=0;}
  for(const o of old){if(o.guest){RUN.add(o);continue;}const T=o.run,r=RES_ID.get(o.id);o.run=null;if(!T)continue;if(!r||r.run||!(T.A||T.W)||gone(T.a)&&gone(T.to)){if(T.A)drop(T.A);if(T.W)T.W.dead=1;T.A=T.W=null;continue;}r.run=T;if(T.A)T.A.r=r;if(T.W)T.W.r=r;RUN.add(r);}
  for(const r of RES){const L=r.trips||[];let i=0;for(;i<L.length;i++){const T=L[i];if(T===r.run){i++;break;}if(T.st===2||!r.run&&md>=T.t+T.dur){T.st=2;r.at=T.to;continue;}if(!r.run&&md>=T.t&&!gone(T.a)&&!gone(T.to)){T.st=1;T.t0=T.t;r.run=T;RUN.add(r);i++;}break;}
   r.ti=i;if(!r.run&&i<L.length)later(r,L[i].t);}growStroll278.remap();}
 // 공원 손님이 오가는 길 (주민 명단에 없는 사람) : a·b = 건물이나 인도 위 한 점
 const spotB=o=>o.doorPt?o:{k:'gate',doorPt:[o.x,o.z],g:{position:{x:o.x,z:o.z}}};
 function guest(r,a,b,why,cb,gi,gs){const A=a.doorPt?doorAt(a):a,Z=b.doorPt?doorAt(b):b;if(!A||!Z||r.run)return false;const w=walkFind(A,Z,gs||fl(Math.random()*1e6));if(!w)return false;const p=spotB(a),q=spotB(b),v=mk([p.doorPt,...w.P,q.doorPt],null);v.cr=w.CR.map(([k,m])=>({a:v.cum[k+1],b:v.cum[min(k+2,v.cum.length-1)],m}));if(v.len<1)return false;
  const md=gameMin%1440,T={t:md,t0:md,dur:v.len/(gi!=null?.8:.9)*1.15,a:p,to:q,why,wp:v,st:1};if(gi!=null){T.gi=gi;T.gs=gs||1;}r.guest=1;r.cb=cb;r.run=T;RUN.add(r);return true;}

 // ── 9. 차 세우기·내보내기 ──
 let bud=0;const sel0=()=>sel&&sel.res;
 function newCar(T,a,b,seed,o){const cs=carCells(a.door,b.door,seed,o.must?2:1,0,a,b);if(cs&&jamMax>=JL&&!o.must){ST.held++;return 0;}const v=cs&&lane(cs,a,b,seed);if(!v||v.len<3){ST.lost++;return null;}
  const A=Object.assign({id:++cid,T,v,s:0,n:1,i:0,sp:0,w:0,tw:0,t0:0,wf:-9,vm:.86+.3*hs(seed,5),hid:1,x:0,z:0,dx:0,dz:1,hw:0,hl:0,y:0},o);setAt(A);sizeOf(A,v.W[0],0);CARS.add(A);ST.made++;return A;}
 // 이미 달리던 중인 차 (처음 열었을 때) : 가운데쯤에서 나타남
 function midway(A,f){A.hid=0;A.s=min(A.v.len-2,max(0,f)*A.v.len);const E=evOf(A.v);while(A.i<E.length&&A.s>E[A.i].b+A.hl)A.i++;for(const e of E)if(e.k==='J'&&A.s>e.a-1&&A.s<e.b)A.s=max(0,e.a-1.2-A.hl);A.n=1;setAt(A);if(near(A.x,A.z,3.4,o=>!o.ped&&!o.hid))return false;gAdd(A);return true;}
 const CAR_OF=window.CAR_OF={};   // 3.1 : 일하는 차 이름 → 모형 (79_cars310)
 function carType(ref){if(ref.svc){const k=ref.svc.kind;return k==='택시'?'taxi':k==='택배차'?'delivery':k==='화물차'?'truck':k==='관광버스'?'van':CAR_OF[k]?CAR_OF[k]:KPRIV[(hashStr(String(ref.svc.t)+k)>>>0)%KPRIV.length];}const r=ref.r;if(r){if(r.ct==null)r.ct=KPRIV[(hashStr(r.id+'ct')>>>0)%KPRIV.length];return r.ct;}return'sedan';}
 const kit=ref=>typeof KC!=='undefined'&&KC[carType(ref)]||null;
 function people(md){const cap=CAP[QUAL]||200,w=watch,s=sel0();
  for(const r of RUN){const T=r.run;if(!T.car){if(T.bus&&md>=T.t+T.dur)finish(r,md);continue;}
   if(T.A){if(T.A.fin){drop(T.A);ST.arr++;finish(r,md);}continue;}if(T.vt){if(md>=T.t+T.dur)finish(r,md);continue;}
   if((busy||CARS.size>=cap)&&r!==w&&r!==s){T.vt=1;ST.far++;continue;}if(performance.now()>bud)continue;
   const f=(md-T.t)/T.dur,A=newCar(T,T.a,T.to,hashStr(r.id+'|'+day0+'|'+r.ti)>>>0,{r,col:r.cc,K:kit({r}),must:r===w||r===s,keep:r===w||r===s});if(!A){T.vt=1;continue;}T.A=A;if(f>.12&&!midway(A,f)){drop(A);T.A=null;T.vt=1;}}}
 // 일하는 차 : 여러 곳을 이어 돎 (택배 = 가게→집 여러 채→가게 · 택시 = 하루 종일 손님 따라 · 화물차 = 바깥→가게들→바깥)
 const LIVE=new Set();let svc0=null;
 function service(md){if(svc0!==SVC){svc0=SVC;const have={};for(const V of LIVE)if(!V.A)LIVE.delete(V);else have[V.kind]=(have[V.kind]||0)+1;
   // 하루 중간에 다시 짜면(건물을 지을 때마다) 벌써 지나간 몫은 건너뛰고, 지금 달리고 있을 차는 길 중간에 놓음
   for(const V of SVC){V.k=0;V.until=V.t;if(!V.stops)V.stops=[V.from,V.to];if(md>V.t+3){const h=hs(V.t,hashStr(V.kind)),on=()=>{if(!(have[V.kind]>0))return false;have[V.kind]--;return true;};
     if(V.more)V.until=md+(on()?60+h*120:h*25);else{let t=V.t,f=-1,d=0;while(V.k+1<V.stops.length){const a=V.stops[V.k],b=V.stops[V.k+1];d=Math.sqrt(d2(a,b))*1.3/2.7+3;if(t+d>md){f=(md-t)/d;break;}t+=d+(V.stay||4);if(++V.k+1<V.stops.length&&t>md)break;}
      if(V.k+1>=V.stops.length)continue;if(f<0)V.until=t;else if(on()){V.k++;V.until=t+d+(V.stay||4);}else{V.until=md;V.f0=f;}}}
    LIVE.add(V);}}
  for(const V of LIVE){if(V.A){if(V.A.fin){drop(V.A);V.A=null;ST.arr++;V.k++;V.until=md+(V.stay||4)*(.7+.6*hs(V.k,hashStr(V.kind+V.t)));}continue;}if(md<V.until||md>1290&&V.kind==='택시')continue;
   if(md>1230&&!V.more&&V.stops.length-V.k>2){V.stops=[V.stops[V.k],V.stops[V.stops.length-1]];V.k=0;}   // 밤에는 남은 곳을 건너뛰고 돌아감
   const a=V.stops[V.k];let b=V.stops[V.k+1];if(!b&&V.more){b=V.more(a);if(b)V.stops[V.k+1]=b;}if(!b||gone(a)||gone(b)||md>1425){LIVE.delete(V);continue;}if(performance.now()>bud||CARS.size>=(CAP[QUAL]||200)+30)continue;if(busy){V.until=md+4+8*Math.random();continue;}
   const T={kind:V.kind,from:a,to:b,t:md,t0:V.t,dur:max(4,roadDist(a,b)/3.2),svc:1};if(T.dur>1e6){V.k++;continue;}const ref={svc:T},A=newCar(T,a,b,hashStr(V.kind+V.t+'|'+V.k)>>>0,{svc:T,col:V.col,K:kit({svc:{kind:V.kind,t:V.t}}),...(V.vm?{vm:V.vm}:0)});if(A===0){V.until=md+6+6*Math.random();continue;}if(!A){V.k++;continue;}if(V.f0){const f=V.f0;V.f0=0;if(f>.08&&!midway(A,f)){drop(A);V.k++;V.until=md+T.dur*(1-f);continue;}}V.A=A;}}

 // ── 10. 버스 (정류장을 차례로 도는 한 바퀴 줄) · 이삿짐차 ──
 function busLoop(route,seed){const cs=[],at=[];for(let k=0;k+1<route.length;k++){const L=carCells(route[k].door,route[k+1].door,seed,0,1);if(!L)return null;for(const x of L)if(cs[cs.length-1]!==x)cs.push(x);at.push(cs.length-1);}
  const v=lane(cs,null,null,seed,1);if(!v||v.len<12)return null;const st=[];let s=0,n=1;for(let k=0;k<at.length;k++){const g=route[k+1].doorPt||[cx(RC[route[k+1].door][0]),cz(RC[route[k+1].door][1])];let b=null;for(let u=s+1;u<=v.len;u+=.5){pos(v,u,n);const d=hy(qx-g[0],qz-g[1]);if(d<7&&(!b||d<b.d-.02))b={d,u,n:qn};else if(b&&u>b.u+14)break;}if(b){st.push({s:b.u,o:route[k+1]});s=b.u;n=b.n;}}
  v.st=st;return v;}
 function buses(dt,md,on){const h=md/60,run=h>=6&&h<23;for(const b of BUSES){let A=b.A;if(!A){if(!on)continue;const v=busLoop(b.route,hashStr(b.route.length+'버스'+(b.route[0].i0||0))>>>0);if(!v){b.m.visible=false;b.A={bad:1};continue;}A=b.A={id:++cid,T:{kind:'버스'},v,s:b.f*v.len,n:1,i:0,sp:0,w:0,tw:0,t0:0,wf:-9,vm:.72,hid:0,x:0,z:0,dx:0,dz:1,fix:[1,1,1,.5,1.42],bus:b,k:0,until:0};while(A.k<v.st.length&&v.st[A.k].s<A.s)A.k++;setAt(A);sizeOf(A,2,0);}
   if(A.bad)continue;const v=A.v;if(!run&&A.s<1){A.hid=1;b.m.visible=false;continue;}if(A.hid){A.hid=0;A.w=0;}
   const S=v.st[A.k];A.stop=S&&A.s<=S.s+.05?S.s:null;if(S&&A.s>S.s-.12){if(!A.until)A.until=md+BUS_STOP;const e=md<A.until&&A.until-md<30;if(!e){A.until=0;A.k++;A.stop=v.st[A.k]?v.st[A.k].s:null;}}}}
 function busDraw(){for(const b of BUSES){const A=b.A;if(!A||A.bad||A.hid)continue;if(A.s>=A.v.len-.05){A.s=0;A.n=1;A.i=0;A.k=0;A.je=null;const E=A.v.ev;if(E)for(const e of E)if(e.k==='J'){e.S.occ.delete(A);e.S.want.delete(A);}setAt(A);}b.m.visible=true;poseMesh(b.m,A);}}
 function poseMesh(m,A){const c=A.hl*.7,y1=surfY(A.x+A.dx*c,A.z+A.dz*c),y0=surfY(A.x-A.dx*c,A.z-A.dz*c);m.position.set(A.x,(y0+y1)/2,A.z);m.rotation.order='YXZ';m.rotation.y=Math.atan2(A.dx,A.dz);m.rotation.x=-Math.atan2(y1-y0,2*c);}
 // 이사 : 새 집까지 스스로 달려가서 짐을 내림
 function mover(G,h){const cs=carCells(G.door,h.door,hashStr('이사'+h.uid)>>>0),v=cs&&lane(cs,G,h,7);if(!v)return null;const A={id:++cid,T:{kind:'이사'},keep:1,v,s:0,n:1,i:0,sp:0,w:0,tw:0,t0:0,wf:-9,vm:.95,hid:1,x:0,z:0,dx:0,dz:1,fix:[1,1,1,.5,1.5]};setAt(A);sizeOf(A,2,0);return A;}
 function movers(){for(let n=MOVERS.length-1;n>=0;n--){const M=MOVERS[n],A=M.A;if(!A)continue;const ok=built.includes(M.h);if(A.s>=A.v.len-.05||!ok){scene.remove(M.m);MOVERS.splice(n,1);drop(A);if(ok)news(`${addrText(M.h)} ${B[M.h.k].n}에 새 가족이 이사 왔어요!`,'🚚',{o:M.h});continue;}M.m.visible=!A.hid;poseMesh(M.m,A);}}

 // ── 11. 그리기 (전과 같은 모형·같은 묶음 · 비탈에서는 앞뒤로 기울임) ──
 const CO=new Map(),colOf=c=>{let q=CO.get(c);if(!q)CO.set(c,q=new THREE.Color(c));return q;};
 function put(A,dt){const K=A.K;if(A.hid)return;const dx=A.dx,dz=A.dz,c=A.hl*.72,y1=surfY(A.x+dx*c,A.z+dz*c),y0=surfY(A.x-dx*c,A.z-dz*c),y=(y0+y1)/2;A.y=A.y&&abs(A.y-y)<1?A.y+(y-A.y)*min(1,.25+dt*2):y;A.pt=A.pt===undefined?(y1-y0)/(2*c):A.pt+((y1-y0)/(2*c)-A.pt)*min(1,.3+dt*2);
  const g=A.v.in?min(1,A.s/1.3):1,h=A.v.out?min(1,(A.v.len-A.s)/1.3):1,k=(.3+.7*max(0,min(g,h)))*(A.go?max(.02,1-A.go/GONE):1),cp=1/hy(1,A.pt),sp=A.pt*cp;drawnCars.push(A);
  if(K&&K.n<CMAX){const m=K.a.instanceMatrix.array,o=K.n*16,X=A.sx*k,Y=A.sy*k,Z=A.sz*k;m[o]=dz*X;m[o+1]=0;m[o+2]=-dx*X;m[o+3]=0;m[o+4]=-sp*dx*Y;m[o+5]=cp*Y;m[o+6]=-sp*dz*Y;m[o+7]=0;m[o+8]=dx*cp*Z;m[o+9]=sp*Z;m[o+10]=dz*cp*Z;m[o+11]=0;m[o+12]=A.x;m[o+13]=A.y;m[o+14]=A.z;m[o+15]=1;
   if(K.tex){K.n++;return;}const b=K.b.instanceMatrix.array;for(let i=0;i<16;i++)b[o+i]=m[o+i];const q=colOf(A.col),C=K.a.instanceColor.array;C[K.n*3]=q.r;C[K.n*3+1]=q.g;C[K.n*3+2]=q.b;K.n++;}
  else if(!K){_q.setFromAxisAngle(UP,Math.atan2(dx,dz));_r.compose(_v.set(A.x,A.y,A.z),_q,_s.setScalar(.72*k));const n=drawnCars.length-1;if(n<CMAX){cBody.setMatrixAt(n,_r);cTop.setMatrixAt(n,_r);cBody.setColorAt(n,_c.set(A.col));}}}

 // ── 12. 한 장면 ──
 let tk0=-1;const PED=[];
 function brokenRoad(A){const v=A.v;let n=A.n;for(let s=A.s+(v.in||0);s<v.len-1.6;s+=1){pos(v,s,n);n=qn;if(!roads.has(key(...cellOf(qx,qz))))return true;}return false;}
 function cars(md,day,dG,safe){fr++;roadIndex();ease();jams();bud=performance.now()+(QUAL==='low'?2:4);
  if(tk0!==tok){tk0=tok;for(const A of CARS)if(brokenRoad(A))A.fin=1;for(const b of BUSES)if(b.A&&!b.A.bad&&brokenRoad(b.A))b.A=null;}
  if(safe&&planOf===day){if(R0!==RES||day0!==day)setup(day,md);while(bm<=md&&bm<1440){const L=BK[bm];if(L){BK[bm]=null;for(const r of L)begin(r,md);}bm++;}people(md);service(md);}
  for(const m of MIDCW){m.ped=m.pn||0;m.pn=0;}
  gClear();for(const A of CARS)if(!A.hid)gAdd(A);buses(dG,md,safe);for(const b of BUSES)if(b.A&&!b.A.bad&&!b.A.hid)gAdd(b.A);for(const M of MOVERS)if(M.A&&!M.A.hid)gAdd(M.A);for(const p of PED)gAdd(p);
  const n=dG>0?min(3,Math.ceil(dG*4.5/1.6)):0,h=n?min(.36,dG/n):0;
  for(let k=0;k<n;k++){for(const A of CARS)if(!A.fin)step(A,h,md);for(const b of BUSES)if(b.A&&!b.A.bad&&!b.A.hid)step(b.A,h,md);for(const M of MOVERS)if(M.A)step(M.A,h,md);}
  for(const A of CARS){if(A.s>=A.v.len-.02)A.fin=1;put(A,dG);}busDraw();movers();return CARS.size;}
 // ════════ 사람 ════════
 // ── 13. 인도 그물 : 길마다 양옆 인도 줄 + 모퉁이 이음 + 그려진 횡단보도 → 사람은 이 위로만 다님 ──
 let WG=null;const SWO=SIDEW/2;
 function walkGraph(){if(WG&&WG.tok===tok&&WG.road===RI)return WG;const G={tok,road:RI,P:[],X:[],Z:[],E:[],K:new Map(),n:0,D:new WeakMap()};WG=G;
  const cellN=(x,z)=>gk(fl(x/2),fl(z/2)),reg=(x,z,p,s)=>{const k=cellN(x,z);let L=G.K.get(k);if(!L)G.K.set(k,L=[]);L.push([x,z,p,s]);};
  const at=(L,sd,s)=>{const q=RD.at(L,L.ring?s:max(0,min(L.len,s))),o=sd*(L.hw-SWO);return[q.x-q.tz*o,q.z+q.tx*o];};
  // 인도 줄 : 다른 길의 차도와 만나는 곳에서 끊김
  for(const L of RD.lines){const st=.5,N=max(1,Math.ceil(L.len/st));for(const sd of[-1,1]){if(L.ring){const a=at(L,sd,0),b=at(L,-sd,0),r=[...L.sh][0].ring;if(r&&hy(a[0]-r[0],a[1]-r[1])<hy(b[0]-r[0],b[1]-r[1]))continue;}
    let cur=null;for(let k=0;k<=N;k++){const s=L.len*k/N,q=at(L,sd,s),ok=RD.zone(q[0],q[1])===1;if(ok){if(!cur){cur={L,sd,a:s,b:s,N:[]};}cur.b=s;}if((!ok||k===N)&&cur){if(cur.b-cur.a>.2)G.P.push(cur);cur=null;}}}}
  G.P.forEach((p,i)=>{p.i=i;p.st=p.L.pts.length===2;for(let s=p.a;;s=min(p.b,s+.8)){const q=at(p.L,p.sd,s);reg(q[0],q[1],p,s);if(s>=p.b)break;}});
  const find=(x,z,r,f)=>{let b=null;const R=Math.ceil(r/2);for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const L=G.K.get(gk(fl(x/2)+i,fl(z/2)+j));if(L)for(const q of L){const d=hy(q[0]-x,q[1]-z);if(d<r&&(!b||d<b.d)&&(!f||f(q[2],q[3])))b={d,x:q[0],z:q[1],p:q[2],s:q[3]};}}return b;};G.find=find;G.at=at;
  const node=(p,s)=>{for(const n of p.N)if(abs(n.s-s)<.12)return n.i;const q=at(p.L,p.sd,s),i=G.n++;G.X.push(q[0]);G.Z.push(q[1]);G.E.push([]);p.N.push({s,i});return i;};
  const link=(a,b,len,o)=>{if(a===b)return;G.E[a].push({v:b,l:len,...o});G.E[b].push({v:a,l:len,...o,rv:1});};
  // 줄 끝끼리 잇기 (모퉁이 · 길과 길이 이어지는 곳) : 사이가 차도면 안 이음
  const clear=(x0,z0,x1,z1)=>{for(let k=1;k<6;k++){const t=k/6;if(RD.zone(x0+(x1-x0)*t,z0+(z1-z0)*t)===2)return false;}return true;};
  for(const p of G.P)for(const s of[p.a,p.b]){const q=at(p.L,p.sd,s),used=new Set([p]);let a=-1;for(let k=0;k<3;k++){const b=find(q[0],q[1],1.5,(o,t)=>!used.has(o));if(!b)break;used.add(b.p);let c=b;for(let t=max(b.p.a,b.s-.8);t<=min(b.p.b,b.s+.8);t+=.1){const w=at(b.p.L,b.p.sd,t),d=hy(w[0]-q[0],w[1]-q[1]);if(d<c.d)c={d,x:w[0],z:w[1],p:b.p,s:t};}if(!clear(q[0],q[1],c.x,c.z))continue;if(a<0)a=node(p,s);link(a,node(c.p,c.s),c.d+.05,{});}}
  for(const p of G.P)if(p.L.ring&&p.a<.01&&p.b>p.L.len-.01)link(node(p,p.a),node(p,p.b),.1,{});
  // 막다른 길 끝은 돌아서 건너편으로
  for(const L of RD.lines)if(!L.ring)for(const e of[0,1]){if(L.e[e].k)continue;const s=e?L.len:0,A=G.P.find(p=>p.L===L&&p.sd===-1&&abs((e?p.b:p.a)-s)<.6),B=G.P.find(p=>p.L===L&&p.sd===1&&abs((e?p.b:p.a)-s)<.6);if(A&&B){const a=node(A,e?A.b:A.a),b=node(B,e?B.b:B.a);link(a,b,2*L.hw,{});}}
  // 횡단보도
  for(const m of MIDCW){const o=m.hw-SWO,a=[m.x+m.tz*o,m.z-m.tx*o],b=[m.x-m.tz*o,m.z+m.tx*o],A=find(a[0],a[1],1.1),B=find(b[0],b[1],1.1);if(!A||!B||A.p===B.p&&abs(A.s-B.s)<.5)continue;const S=JX.get(kp(m.x-m.tx*.9,m.z-m.tz*.9))||JX.get(kp(m.x+m.tx*.9,m.z+m.tz*.9)),sg=S&&S.sig?S:null;m.sg=sg;m.ax=abs(m.tx)>abs(m.tz)?'h':'v';link(node(A.p,A.s),node(B.p,B.s),2*o,{m});}
  for(const p of G.P){p.N.sort((a,b)=>a.s-b.s);for(let k=1;k<p.N.length;k++)link(p.N[k-1].i,p.N[k].i,p.N[k].s-p.N[k-1].s,{p,a:p.N[k-1].s,b:p.N[k].s});}
  G.g=new Float32Array(G.n);G.st=new Int32Array(G.n);G.dn=new Int32Array(G.n);G.pr=new Int32Array(G.n);G.pe=new Array(G.n);G.stamp=0;return G;}
 // 건물 문에서 가장 가까운 인도 자리
 function doorAt(o){const G=walkGraph();let d=G.D.get(o);if(d!==undefined)return d;d=null;if(o.doorPt){const[x,z]=o.doorPt,b=G.find(x,z,2.4);if(b){let c=b;for(let t=max(b.p.a,b.s-.8);t<=min(b.p.b,b.s+.8);t+=.1){const w=G.at(b.p.L,b.p.sd,t),e=hy(w[0]-x,w[1]-z);if(e<c.d)c={d:e,x:w[0],z:w[1],p:b.p,s:t};}d=c;}}G.D.set(o,d);return d;}
 // 두 자리 사이 걷는 길 (사람마다 조금씩 다른 취향 · 건널목은 꼭 필요할 때만)
 function walkFind(A,B,seed,lim=1e9){const G=walkGraph(),{X,Z,E,g,pr,pe}=G;const st=++G.stamp;hn=0;const tx=B.x,tz=B.z;let best=1e9,bn=-1,bs=0;
  const put0=(i,c)=>{if(G.st[i]!==st||c<g[i]){G.st[i]=st;g[i]=c;pr[i]=-1;pe[i]=null;push(c+hy(X[i]-tx,Z[i]-tz)*.86,i);}},side=(p,s,f)=>{let a=null,b=null;for(const n of p.N){if(n.s<=s)a=n;else{b=n;break;}}if(a)f(a.i,s-a.s);if(b)f(b.i,b.s-s);};
  if(A.p===B.p){best=abs(A.s-B.s);bn=-2;}side(A.p,A.s,put0);const EN=new Map();side(B.p,B.s,(i,c)=>EN.set(i,c));
  while(hn){const u=pop();if(topP>=min(best,lim))break;if(G.dn[u]===st)continue;G.dn[u]=st;const gu=g[u],e0=EN.get(u);if(e0!==undefined&&gu+e0<best){best=gu+e0;bn=u;}
   for(const e of E[u]){const v=e.v;if(G.dn[v]===st)continue;const c=gu+e.l*(e.m?1.5:.86+.34*hs(u<v?u*7919+v:v*7919+u,seed))+(e.m?(e.m.sg?3.2:1.6):0);if(G.st[v]!==st||c<g[v]){G.st[v]=st;g[v]=c;pr[v]=u;pe[v]=e;push(c+hy(X[v]-tx,Z[v]-tz)*.86,v);}}}
  if(bn===-1)return null;const W=[];if(bn>=0)for(let u=bn;u>=0;u=pr[u])W.push(u);W.reverse();
  // 줄로 펴기
  const P=[],CR=[],add=(x,z)=>{const l=P[P.length-1];if(l&&hy(l[0]-x,l[1]-z)<.03)return;P.push([x,z]);},run=(p,a,b)=>{if(!p.st){const n=max(1,Math.ceil(abs(b-a)/1.2));for(let k=1;k<n;k++){const q=G.at(p.L,p.sd,a+(b-a)*k/n);add(q[0],q[1]);}}const q=G.at(p.L,p.sd,b);add(q[0],q[1]);};
  add(A.x,A.z);if(bn===-2)run(A.p,A.s,B.s);else{const f=A.p.N.find(n=>n.i===W[0]);run(A.p,A.s,f.s);for(let k=1;k<W.length;k++){const e=pe[W[k]];if(e.p)run(e.p,e.rv?e.b:e.a,e.rv?e.a:e.b);else{if(e.m)CR.push([P.length-1,e.m]);add(X[W[k]],Z[W[k]]);}}const l=B.p.N.find(n=>n.i===W[W.length-1]);run(B.p,l.s,B.s);}
  add(B.x,B.z);return{P,CR,c:best};}
 // 문에서 문까지
 function walkPath(a,b,seed){const A=a.doorPt&&doorAt(a),B=b.doorPt&&doorAt(b);if(!A||!B)return null;const w=walkFind(A,B,seed);if(!w)return null;const Q=[a.doorPt,...w.P,b.doorPt],v=mk(Q,null);v.cr=w.CR.map(([k,m])=>({a:v.cum[k+1],b:v.cum[min(k+2,v.cum.length-1)],m}));return v;}

 // 동네 한 바퀴 : 집에서 나서 두어 곳을 돌아 다른 길로 돌아옴
 function loopPath(a,len,seed){const G=walkGraph(),A=a.doorPt&&doorAt(a);if(!A||!G.n)return null;let b=null;for(let q=0;q<8;q++){const V=[];for(let k=0;k<26&&V.length<2;k++){const p=G.P[fl(hs(seed+q*131,k)*G.P.length)];if(!p.N.length||p.b-p.a<3)continue;const s=p.a+1+(p.b-p.a-2)*hs(seed+k,q),w=G.at(p.L,p.sd,s),d=hy(w[0]-A.x,w[1]-A.z);if(d<len*.18||d>len*.4||V.length&&hy(w[0]-V[0].x,w[1]-V[0].z)<len*.12)continue;V.push({x:w[0],z:w[1],p,s});}
   if(!V.length)continue;const S=[A,...V,A],P=[a.doorPt],CR=[];let ok=true;for(let k=0;k+1<S.length;k++){const w=walkFind(S[k],S[k+1],seed+k*977+q*13);if(!w){ok=false;break;}const o=P.length;for(const c of w.CR)CR.push([o+c[0],c[1]]);P.push(...w.P);}if(!ok)continue;P.push(a.doorPt);const v=mk(P,null),e=abs(v.len-len);v.cr=CR.map(([k,m])=>({a:v.cum[k],b:v.cum[min(k+1,v.cum.length-1)],m}));if(!b||e<b.e)b={e,v};if(e<len*.3)break;}return b&&b.v.len<len*2.2?b.v:null;}

 // ── 14. 걷는 사람 : 인도로만 걷고 · 횡단보도 앞에서 신호와 차를 보고 건넘 · 가게 앞에서 구경 · 아는 사람 만나면 인사 ──
 const WALK=new Set(),WCAP={low:120,mid:260,high:440,ultra:620};let wantT=0,wantM=-9,wRank=null,sayT=0;
 function mayCross(W,m,md){const st=m.sg?sigOf(m.ax,md):'blink',L=2*m.hw;if(st!=='blink'){if(st!=='r')return false;const c=md%SGT,left=m.ax==='h'?SGT-c:SGT/2-c;if(left<L/(W.sp*1.7)+.4)return false;return true;}
  if(m.ped)return true;if(W.wt>7)return true;return !near(m.x,m.z,5.2,o=>{if(o.ped||o.hid||o.sp<.4)return false;const rx=m.x-o.x,rz=m.z-o.z,f=rx*o.dx+rz*o.dz;return f>-.5&&f<1.5+o.sp*1.1&&abs(rx*o.dz-rz*o.dx)<m.hw+.4;});}
 function newWalk(r,T,md){let v=T.wp;if(v===undefined){const sd=(T.gs||hashStr(r.id+'|'+day0+'|'+r.ti))>>>0;v=T.wp=(T.loop?loopPath(T.a,T.dur*(r.sp||.9),sd%1e6):walkPath(T.a,T.to,sd%1e6))||null;}if(!v&&T.loop)return null;if(!v){const p=T.p;if(!p||p.len<1)return null;v={pts:p.pts,cum:p.cum,len:p.len,cr:[],old:1};}
  const f=max(0,min(1,(md-T.t)/T.dur)),h=hashStr(r.id);const W={r,T,v,s:f<.03?0:f*v.len,n:1,ci:0,sp:T.gs?.8:(r.sp||.9)*(.88+.26*hs(h,3)),x:0,z:0,y:0,h:0,k:f<.03?.4:0,wt:0,ps:T.gi>1&&f<.03?fl(T.gi/2)*.62/.8:0,cool:hs(h,day0)*30,off:T.gi!=null?(T.gi%2?.19:-.19):(hs(h,9)-.5)*.15,ph:hs(h,8)*6,hw:.2,hl:.2,dx:0,dz:1,ped:1,face:null,mv:0};
  while(W.ci<v.cr.length&&W.s>v.cr[W.ci].b)W.ci++;const c=v.cr[W.ci];if(c&&W.s>c.a)W.s=c.a;pos(v,W.s,1);W.n=qn;W.h=Math.atan2(qa,qb);WALK.add(W);T.W=W;return W;}
 // 옆에 있는 가게 (구경할 곳)
 function shopBy(x,z,a,b){for(const s of[1,-1]){const o=occ.get(key(...cellOf(x-b*1.7*s,z+a*1.7*s)));if(o&&B[o.k]&&(B[o.k].cat==='shop'||B[o.k].cat==='fun'))return{x:x-b*2*s,z:z+a*2*s,o};}return null;}
 // 횡단보도 앞 줄서기 : 두 줄로 서로 겹치지 않게 (먼저 온 사람이 앞)
 function lineUp(W,c){const m=c.m,p=(m.wq||(m.wq=[[],[]])),e=(qx-m.x)+1.37*(qz-m.z)>0?1:0,L=p[e];let k=0;for(;k<12;k++){const o=L[k];if(!o||o===W||o.sq!==L||o.qi!==k||!WALK.has(o))break;}L[k]=W;W.sq=L;W.qi=k;}
 function stepWalk(W,dt,md){const v=W.v;W.mv=0;W.cool-=dt;if(W.ps>0){W.ps-=dt;if(W.ps<=0){W.face=null;W.act='';}return;}
  const T=W.T;let sp=W.sp*(WEATHER.rain&&noUmb(W.r)?1.75:1),c=v.cr[W.ci];if(c&&W.s>c.b-.02){c=v.cr[++W.ci];W.on=0;}let end=c&&!W.on?c.a:1e9;if(c&&!W.on&&c.a-W.s<2.6){if(!mayCross(W,c.m,md)){if(!W.sq){pos(v,c.a,1);lineUp(W,c);}end=max(W.s,c.a-(W.qi>>1)*.5);if(W.s>=end-.01){W.wt+=dt;W.act='wait';return;}}else if(W.act==='wait')W.act='';}
  if(c&&(W.on||W.s>=c.a-.01)){if(!W.on){W.on=1;W.wt=0;W.act='';W.sq=null;}sp*=1.55;c.m.pn=(c.m.pn||0)+1;}
  let d=sp*dt;if(c&&!W.on&&W.s<end)d=min(d,end-W.s);W.s+=d;W.mv=1;pos(v,W.s,W.n);W.n=qn;W.dx=qa;W.dz=qb;
  if(W.cool<0&&!W.on&&W.s>3&&v.len-W.s>4&&!(c&&c.a-W.s<1.5)){W.cool=26+50*Math.random();if(T.gs)return;if(Math.random()<.5&&!/출근|등교|퇴근/.test(T.why)){const q=shopBy(qx,qz,qa,qb);if(q){W.ps=6+Math.random()*12;W.face=q;W.act='look';}}
   else{const o=near(qx,qz,1.5,o=>o.ped&&o.r&&o!==W&&!o.on&&o.ps<=0&&o.mv);if(o&&o.r){const t=7+Math.random()*8;W.ps=t;o.ps=t;W.face={x:o.x,z:o.z};o.face={x:W.x,z:W.z};W.act=o.act='chat';o.cool=60;const n=performance.now();if(n>sayT&&typeof growSocial273!=='undefined'&&growSocial273.greet){sayT=n+4000;growSocial273.greet(W.r,o.r);}}}}}
 const noUmb=r=>r.R<.3&&r.age<60;   // 4.0.0 : 우산을 깜빡한 사람은 비가 오면 뛰어감
 function walkers(now,md,dG,wet){let on=0;const cap=WCAP[QUAL]||100,VC=controls.target,VR=max(70,min(300,camera.position.distanceTo(VC)*1.8)),w0=watch,s0=sel0(),t=performance.now();
  // 가까운 사람부터 (이미 보이는 사람은 조금 더 멀리까지 남김)
  if(t>wantT||!wRank||abs(md-wantM)>1.5){wantT=t+450;wantM=md;const L=[];for(const r of RUN){const T=r.run;if(!T||T.car||T.bus||T.st!==1)continue;let x,z;if(T.W){x=T.W.x;z=T.W.z;}else{const A=(T.a||r.home).doorPt,Z=T.to.doorPt;if(!A||!Z)continue;const f=max(0,min(1,(md-T.t)/T.dur));x=A[0]+(Z[0]-A[0])*f;z=A[1]+(Z[1]-A[1])*f;}const d=hy(x-VC.x,z-VC.z)*(T.W?.86:1);if(d<VR||r===w0||r===s0)L.push([r===w0||r===s0?-1:d,T]);}L.sort((a,b)=>a[0]-b[0]);wRank=new Set();for(let i=0;i<L.length&&i<cap;i++)wRank.add(L[i][1]);}
  bud=t+(QUAL==='low'?1.5:3);for(const r of RUN){const T=r.run;if(T.car||T.bus)continue;on++;const W=T.W;if(W){if(W.fin){WALK.delete(W);finish(r,md);}continue;}if(md>=T.t+T.dur){finish(r,md);continue;}if(wRank.has(T)&&!T.no&&performance.now()<bud)if(!newWalk(r,T,md))T.no=1;}
  const n=dG>0?min(3,Math.ceil(dG/.6)):0,h=n?min(.6,dG/n):0;for(let k=0;k<n;k++)for(const W of WALK)if(!W.fin&&!W.dead)stepWalk(W,h,md);
  PED.length=0;let nd=0;const rs=min(1,.35+dG*1.1);
  for(const W of WALK){const T=W.T,v=W.v,r=W.r;if(W.dead||T.W!==W){WALK.delete(W);continue;}if(W.s>=v.len-.02){if(T.hold&&!W.held){W.held=1;W.ps=T.hold;W.act='bus';W.cool=99;}else if(!(W.ps>0))W.fin=1;}
   const keep=wRank.has(T)||T.st!==1;if(!keep){W.k-=.12;if(W.k<=0){WALK.delete(W);T.W=null;T.t=md-W.s/v.len*T.dur;continue;}}else if(W.k<1)W.k=min(1,W.k+.12);
   pos(v,W.s,W.n);const a=qa,b=qb,e=min(1,W.s,v.len-W.s),og=W.sq?(W.qi&1?.22:-.22):W.off;W.o=W.o==null?og:W.o+(og-W.o)*min(1,dG*2.2);const x=W.x=qx-b*W.o*e,z=W.z=qz+a*W.o*e,y=surfY(x,z);W.y=W.y&&abs(W.y-y)<.6?W.y+(y-W.y)*.5:y;const th=W.face?Math.atan2(W.face.x-x,W.face.z-z):Math.atan2(a,b);let q=th-W.h;q=Math.atan2(Math.sin(q),Math.cos(q));W.h+=q*rs;
   if(PED.length<400)PED.push(W);if(nd>=MAXW-1)continue;const go2=W.mv,dist=W.s+W.ph,nu=wet&&noUmb(r),sw=go2?Math.sin(dist*(nu?3.6:5))*(nu?.95:.6):0,sc=r.sc*W.k*LANES.k(x,z),door=min(1,.55+.45*min(W.s,v.len-W.s)/.8);
   _q.setFromAxisAngle(UP,W.h);_r.compose(_v.set(x,W.y+(go2?abs(Math.cos(dist*5))*.04:0),z),_q,_s.set(sc*1.04*door,sc*1.34*door,sc*1.04*door));wPose(nd,r,W.act==='chat'?4+Math.sin(now*.011)*.35:sw);
   if(wet){part(wUmb,nd,0,nu?-50:2.2,0);part(wStick,nd,0,nu?-50:1.75,0);wUmb.setColorAt(nd,_c.set(UMB[fl(r.R*UMB.length)]));}
   if(r.dog&&W.s>1&&W.s<v.len-1){const x2=x-a*.75+b*.3,z2=z-b*.75-a*.3;dogAt(r,x2,surfY(x2,z2),z2,Math.atan2(a,b),W.s);}
   drawn.push(W);if(r===s0){mark.position.set(x,W.y+2.2*r.sc*1.52+.45+Math.sin(now/250)*.1,z);mark.visible=true;}nd++;}
  return[on,nd];}
 return{cars,walkers,mover,guest,RUN,CARS,WALK,LIVE,ST,carCells,lane,walkGraph,walkPath,walkFind,doorAt,get graph(){return CG;},pos:(v,s)=>{pos(v,s,1);return[qx,qz,qa,qb];},hs,near,PED,evOf};
})();
