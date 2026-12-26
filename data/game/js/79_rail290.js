// ════════════════════════════════════════════════════════════════
// 79. 시군을 잇는 철도 (2.9.0) — 역 하나를 두 노선이 함께 씀 : 가선 서쪽 ↔ 북쪽 · 나선 남쪽 ↔ 동쪽
//   자리는 33_net.js 가 미리 찾아 net_<맵>.json 에 적어 둠 · 높이는 여기서 한 번 정해 저장에 함께 적음 (나중에 길을 깔아도 안 바뀜)
//   길 위로는 고가, 산은 굴 · 고가 아래로는 길을 깔 수 있고 집은 못 지음 · 굴 위에는 집도 지을 수 있음
// ════════════════════════════════════════════════════════════════
const RAIL290=(()=>{
 const T=THREE,hy=Math.hypot,PI=Math.PI,abs=Math.abs,max=Math.max,min=Math.min,ST=NET.RAILST,GAL=11,CARL=7.3,NCAR=4;
 const root=new T.Group();root.name='철길';scene.add(root);let PLAN=null,LINES=[],CELL=new Map(),H0=0,pierMesh=null,pierKey='',pierKit=[];
 const AC=['#2d6a96','#b8542f'],SIDES={A:['W','N'],B:['S','E']};

 // ── 1. 노선 모양 : 끝 → 역 → 반대쪽 끝 ──
 function mkLine(n){const R=PLAN[n]||{},h=PLAN.ax==='h',[tx,tz]=PLAN.t,g=(n==='A'?-1:1)*ST.gap,E=h?[[tx-ST.half,tz+g],[tx+ST.half,tz+g]]:[[tx+g,tz-ST.half],[tx+g,tz+ST.half]],d=(p,q)=>hy(p[0]-q[0],p[1]-q[1]);
  const a=R.a&&R.a.length>1?R.a:null,b=R.b&&R.b.length>1?R.b:null;if(!a&&!b)return null;
  const i=a?(d(a[0],E[0])<d(a[0],E[1])?0:1):(d(b[0],E[0])<d(b[0],E[1])?1:0),A=E[i],Z=E[1-i],l=2*ST.half,u=[(Z[0]-A[0])/l,(Z[1]-A[1])/l],P=a?a.slice(1).reverse().concat([A]):[[A[0]-u[0]*12,A[1]-u[1]*12],A];
  for(let k=1;k<8;k++)P.push([A[0]+u[0]*l*k/8,A[1]+u[1]*l*k/8]);P.push(Z);if(b)P.push(...b.slice(1));else P.push([Z[0]+u[0]*12,Z[1]+u[1]*12]);
  const D=NET.dense(P,1),N=D.length,L={n,N,x:new Float32Array(N),z:new Float32Array(N),y:new Float32Array(N),tx:new Float32Array(N),tz:new Float32Array(N),py:new Float32Array(N),g:new Float32Array(N),end:[a?SIDES[n][0]:null,b?SIDES[n][1]:null]};let len=0;
  D.forEach((p,k)=>{L.x[k]=p[0];L.z[k]=p[1];if(k)len+=hy(p[0]-D[k-1][0],p[1]-D[k-1][1]);});L.len=len;L.st=len/(N-1);
  for(let k=0;k<N;k++){const p=D[max(0,k-2)],q=D[min(N-1,k+2)],m=hy(q[0]-p[0],q[1]-p[1])||1;L.tx[k]=(q[0]-p[0])/m;L.tz[k]=(q[1]-p[1])/m;L.g[k]=groundAt(L.x[k],L.z[k]);}
  const nr=p=>{let b2=0,m=1e9;for(let k=0;k<N;k++){const v=hy(L.x[k]-p[0],L.z[k]-p[1]);if(v<m){m=v;b2=k;}}return b2;};L.i0=nr(A);L.i1=nr(Z);L.mid=(L.i0+L.i1)/2*L.st;return L;}
 const at=(L,s)=>{if(L.closed)s=(s%L.len+L.len)%L.len;const f=max(0,min(L.N-1.0001,s/L.st)),i=Math.floor(f),t=f-i,m=(A)=>A[i]+(A[i+1]-A[i])*t;let tx=m(L.tx),tz=m(L.tz);const l=hy(tx,tz)||1;return{x:m(L.x),y:m(L.y),z:m(L.z),tx:tx/l,tz:tz/l};};

 // ── 내가 놓은 철길 (2.9.7) : MY = [{id, p 누른 자리들, c 한 바퀴인지, k 기차 종류, y 높이, nm 이름}] ──
 let MY=[],myId=1;
 function mkMy(R){const c=new T.CatmullRomCurve3(R.p.map(p=>new T.Vector3(p[0],0,p[1])),!!R.c,'centripetal'),l0=c.getLength(),n=max(8,Math.round(l0)),N=n+1,A=()=>new Float32Array(N),L={n:'m'+R.id,my:R,kind:R.k==='steam'?'steam':'ktx',closed:!!R.c,N,x:A(),z:A(),y:A(),tx:A(),tz:A(),py:A(),g:A(),end:[null,null],i0:1e9,i1:-1e9,mid:0};c.arcLengthDivisions=n*2;c.updateArcLengths();
  for(let k=0;k<N;k++){const p=c.getPointAt(k/n);L.x[k]=p.x;L.z[k]=p.z;L.g[k]=groundAt(p.x,p.z);}for(let k=0;k<N;k++){let a=max(0,k-2),b=min(n,k+2);let x0=L.x[a],z0=L.z[a],x1=L.x[b],z1=L.z[b];if(R.c&&(k<2||k>n-2)){const q=((k-2)%n+n)%n,r=(k+2)%n;x0=L.x[q];z0=L.z[q];x1=L.x[r];z1=L.z[r];}const m=hy(x1-x0,z1-z0)||1;L.tx[k]=(x1-x0)/m;L.tz[k]=(z1-z0)/m;}
  let len=0;for(let k=1;k<N;k++)len+=hy(L.x[k]-L.x[k-1],L.z[k]-L.z[k-1]);L.len=len;L.st=len/n;return L;}
 // 한 바퀴 도는 길은 두 바퀴를 셈해서 가운데 한 바퀴만 씀 (이음매가 안 어긋나게)
 function profileMy(L,others){if(!L.closed)return profile(L,others);const n=L.N-1,h=n>>1,m=n+2*h+1,W={N:m,st:L.st,len:(m-1)*L.st,i0:1e9,i1:-1e9,my:1};for(const k of['x','z','tx','tz']){const a=new Float32Array(m);for(let i=0;i<m;i++)a[i]=L[k][((i-h)%n+n)%n];W[k]=a;}const Y=profile(W,others),q=Y.length-1,f=i=>{const u=i/(m-1)*q,a=min(q-1,Math.floor(u));return Y[a]+(Y[a+1]-Y[a])*(u-a);},K=max(4,Math.round(L.len/8)),o=[];for(let k=0;k<=K;k++)o.push(f(h+k/K*n));const d=o[K]-o[0],c=min(K,12);for(let k=0;k<=c;k++)o[K-c+k]-=d*k/c;L.bad=W.bad;return o.map(v=>Math.round(v*20)/20);}
 // 놓을 수 있는지
 function badMy(p,c){if(p.length<2)return'지나갈 곳을 두 군데 넘게 눌러 주세요';const L=mkMy({id:0,p,c,k:'ktx'});if(L.len<70)return'조금 더 길게 놓아 주세요 (700m 넘게)';const n=L.N;
  for(let i=0;i<n;i++){if(abs(L.x[i])>HX-4||abs(L.z[i])>HZ-4)return'맵 끝에 너무 가까워요';}
  for(let i=6;i<n-6;i+=2){const d=L.tx[i-6]*L.tx[i+6]+L.tz[i-6]*L.tz[i+6],a=Math.acos(max(-1,min(1,d)));if(12*L.st/max(.001,a)<15)return'너무 급하게 꺾여요 · 더 크게 돌아 주세요';}
  for(let i=0;i<n;i+=2)for(const o of[-1.9,0,1.9]){const x=L.x[i]-L.tz[i]*o,z=L.z[i]+L.tx[i]*o,b=occ.get(key(...cellOf(x,z)));if(b)return`${B[b.k].n} 자리예요 · 비켜서 놓아 주세요`;if(nearDocheong(x,z))return HN+' 마당이에요 · 비켜서 놓아 주세요';}
  for(const M of LINES)for(let i=0;i<n;i+=3)for(let k=0;k<M.N;k+=3)if(hy(M.x[k]-L.x[i],M.z[k]-L.z[i])<5&&abs(M.tx[k]*L.tx[i]+M.tz[k]*L.tz[i])>.93)return'다른 철길과 너무 붙어 있어요';
  if(PLAN)for(let i=0;i<n;i+=2){const h=PLAN.ax==='h',u=h?L.x[i]-PLAN.t[0]:L.z[i]-PLAN.t[1],w=h?L.z[i]-PLAN.t[1]:L.x[i]-PLAN.t[0];if(abs(u)<38&&abs(w)<13)return'기차역을 비켜서 놓아 주세요';}
  for(let i=0;i<n;i+=3)for(let k=i+24;k<n;k+=3){if(c&&n-k+i<24)continue;if(hy(L.x[k]-L.x[i],L.z[k]-L.z[i])<5)return'제 길과 겹쳐요';}
  return'';}
 const keepT=()=>{const o={};for(const t of TRAINS)o[t.ln.n+t.kind]=t;return o;};
 function addMy(p,c,k){const b=badMy(p,c);if(b)return{bad:b};const R={id:myId++,p:p.map(q=>q.map(v=>Math.round(v*10)/10)),c:c?1:0,k,nm:''};MY.push(R);build();const L=LINES.find(L=>L.my===R);if(L&&L.bad>1){MY.pop();build();rebuildRoads();return{bad:'길이나 다른 철길과 높이가 안 맞는 곳이 있어요 · 조금 비켜서 놓아 주세요'};}rebuildRoads();return{R,L};}
 function putMy(R){MY.push({...R});build();rebuildRoads();}
 function nameMy(id,v){const R=MY.find(R=>R.id===id);if(R){R.nm=v;const t=TRAINS.find(t=>t.ln.my===R);if(t)t.name=v||TRAIN297.KIND[t.kind].n+' '+(t.closed?'순환선':'노선');}}
 function removeMy(id){const i=MY.findIndex(R=>R.id===id);if(i<0)return;MY.splice(i,1);build();rebuildRoads();}
 function setKind(n,k){if(n==='A'||n==='B'){if(!PLAN)return;PLAN.tk[n]=k;}else{const R=MY.find(R=>'m'+R.id===n);if(!R)return;R.k=k;}build();rebuildRoads();}
 function loadMy(a){MY=(a||[]).map(R=>({...R}));myId=1+MY.reduce((m,R)=>max(m,R.id),0);if(MY.length)try{build();}catch(e){console.warn('내 철길',e);MY=[];build();}}

 // ── 2. 높이 : 땅 위 5.2 넘게(고가) 아니면 땅속 4.6 아래(굴) · 비탈은 100분의 5 까지 · 길과 만나는 곳은 꼭 비켜 감 ──
 function stationLevel(){const r=check('cityStation',PLAN.i0,PLAN.j0,PLAN.rot);let h=r.hi+5.6;const o=PLAN.ax==='h';for(let u=-ST.half;u<=ST.half;u+=2)for(const w of[-6,-2.4,2.4,6]){const x=PLAN.t[0]+(o?u:w),z=PLAN.t[1]+(o?w:u);h=max(h,groundAt(x,z)+(abs(u)<34?2.2:1));const q=roads.get(key(...cellOf(x,z)));if(q&&!q.tn&&abs(w)<5)h=max(h,(q.br||gY(x,z))+5.7);}return Math.round(h*20)/20;}
 function profile(L,others){const K=Math.round(L.len/4)+1,ds=L.len/(K-1),q=.1,ix=k=>min(L.N-1,Math.round(k*ds/L.st)),gh=new Float32Array(K),gl=new Float32Array(K),wet=new Uint8Array(K),fix=new Uint8Array(K),BD=[],HB=L.my?groundAt(L.x[0],L.z[0])+5.8:H0;let lo=HB,hi=HB;
  for(let k=0;k<K;k++){const c=ix(k),B1=[];let a=-1e9,b=1e9;fix[k]=c>=L.i0-3&&c<=L.i1+3;for(const e of[-2,0,2]){const i=max(0,min(L.N-1,c+e));for(const o of[-2.2,-1.1,0,1.1,2.2]){const x=L.x[i]-L.tz[i]*o,z=L.z[i]+L.tx[i]*o,g=groundAt(x,z),r=roads.get(key(...cellOf(x,z)));a=max(a,g);b=min(b,g);if(isWater(x,z))wet[k]=1;
     if(r){if(r.tn)B1.push([r.tn-4.6,r.tn+4.4]);else if(r.br)B1.push([g-4.4,r.br+5.7]);else B1.push([g-4.5,g+6.1]);}}}
   if(!fix[k])for(const M of others)for(let i=0;i<M.N;i+=2){if(i>M.i0-14&&i<M.i1+14||hy(M.x[i]-L.x[c],M.z[i]-L.z[c])>4.6)continue;if(abs(M.tx[i]*L.tx[c]+M.tz[i]*L.tz[c])<.93)B1.push([M.y[i]-5.7,M.y[i]+5.7]);}
   gh[k]=a;gl[k]=b;BD.push(B1);lo=min(lo,b-9);hi=max(hi,a+16);}
  const n=Math.ceil((hi-lo)/q)+2,h0=Math.round((HB-lo)/q);lo=HB-h0*q;const pick=new Int8Array(K*n);let C=new Float64Array(n),D=new Float64Array(n);
  const cost=(k,l)=>{if(fix[k])return l===h0?0:1e7;const h=lo+l*q,u=h-gh[k],d=gl[k]-h;let c;if(u>=5.2)c=.0035*(u-5.8)**2+.06*max(0,u-13);else if(d>=4.6)c=.42+(wet[k]?4:0)+.004*max(0,d-14);else c=1.7+(wet[k]?30:0)+.12*min(u+4.6,5.2-u);for(const b of BD[k])if(h>b[0]&&h<b[1]){c+=70;break;}return c;};
  for(let l=0;l<n;l++)C[l]=cost(0,l);
  for(let k=1;k<K;k++){for(let l=0;l<n;l++){let b=1e12,t0=0;for(let t=-2;t<=2;t++){const p=l-t;if(p<0||p>=n)continue;const v=C[p]+abs(t)*.03;if(v<b){b=v;t0=t;}}D[l]=b+cost(k,l);pick[k*n+l]=t0;}[C,D]=[D,C];}
  let l=0;for(let i=1;i<n;i++)if(C[i]<C[l])l=i;const Y=new Float64Array(K);for(let k=K-1;k>=0;k--){Y[k]=lo+l*q;if(k)l-=pick[k*n+l];}
  for(let t=0;t<3;t++){const s=Y.slice();for(let k=1;k<K-1;k++)if(!fix[k])Y[k]=(s[k-1]+2*s[k]+s[k+1])/4;}
  L.bad=0;for(let k=0;k<K;k++)for(const b of BD[k])if(Y[k]>b[0]+.35&&Y[k]<b[1]-.35){L.bad++;break;}const m=Math.round(L.len/8),o=[];for(let i=0;i<=m;i++){const f=i/m*(K-1),a=min(K-2,Math.floor(f));o.push(Math.round((Y[a]+(Y[a+1]-Y[a])*(f-a))*20)/20);}return o;}
 // 적어 둔 높이(80m 마다) → 촘촘하게
 function lay(L,Y){const m=Y.length-1;for(let i=0;i<L.N;i++){const f=i/(L.N-1)*m,k=min(m-1,Math.floor(f)),t=f-k,p0=Y[max(0,k-1)],p1=Y[k],p2=Y[k+1],p3=Y[min(m,k+2)];L.y[i]=.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t);if(i>=L.i0-2&&i<=L.i1+2)L.y[i]=H0;}
  for(let r=0;r<2;r++){const s=L.y.slice();for(let i=3;i<L.N-3;i++){if(i>=L.i0-2&&i<=L.i1+2)continue;let v=0;for(let e=-3;e<=3;e++)v+=s[i+e];L.y[i]=v/7;}}
  if(L.closed)L.y[L.N-1]=L.y[0];for(let i=0;i<L.N;i++)L.py[i]=(L.y[min(L.N-1,i+2)]-L.y[max(0,i-2)])/(L.st*(min(L.N-1,i+2)-max(0,i-2)));}

 // ── 3. 철길이 차지하는 칸 : up 고가 아래(길만 됨) · low 낮은 곳(아무것도 안 됨) · deep 굴 위(다 됨) ──
 function cells(){CELL=new Map();const put=(k,d,y)=>{const e=CELL.get(k);if(e){e.lo=min(e.lo,d);e.hi=max(e.hi,d);}else CELL.set(k,{lo:d,hi:d,y});};
  for(const L of LINES)for(let i=0;i<L.N;i++){const[a,b]=cellOf(L.x[i],L.z[i]);for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){const x=cx(a+u),z=cz(b+v);if(hy(x-L.x[i],z-L.z[i])<3.15)put(key(a+u,b+v),L.y[i]-groundAt(x,z),L.y[i]);}}
  if(PLAN)for(let u=-34,h=PLAN.ax==='h';u<=34;u+=1)for(let w=-9.4;w<=8;w+=1){const x=PLAN.t[0]+(h?u:w*PLAN.b),z=PLAN.t[1]+(h?w*PLAN.b:u),[a,b]=cellOf(x,z);put(key(a,b),H0-groundAt(cx(a),cz(b)),H0);}
  for(const e of CELL.values())e.k=e.lo>=4.3?'up':e.hi<=-3.9?'deep':'low';}
 {const _c=check;check=function(k,i0,j0,rot,skip){const r=_c(k,i0,j0,rot,skip);if(!r.bad&&CELL.size&&k!=='cityStation')for(const[i,j]of cellsOf(k,i0,j0,rot)){const e=CELL.get(key(i,j));if(e&&e.k!=='deep'){r.bad='철길이 지나는 자리예요';break;}}return r;};
  const _s=checkStroke;checkStroke=function(st){const b=_s(st);if(b||!CELL.size)return b;const pf=tunnelProfile(st);for(const c of st.cells.values()){const e=CELL.get(key(c.i,c.j));if(!e)continue;if(pf.tn[c.idx]){if(e.k==='deep'&&abs(e.y-pf.e[c.idx])<5)return'땅속에 철도 굴이 있어요';}else if(e.k==='low')return'철길이 낮게 지나는 자리예요';}return'';};}

 // ── 4. 모양 만들기 : 재질 하나(꼭짓점 색)로 구역마다 한 덩어리 ──
 const col=c=>{const n=parseInt(c.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255];},BAG=new Map();
 function bag(x,z){const k=Math.floor(x/110)+','+Math.floor(z/110);let b=BAG.get(k);if(!b)BAG.set(k,b={P:[],N:[],C:[]});return b;}
 function quad(b,A,B1,C,D,c,n){const u=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],v=[D[0]-B1[0],D[1]-B1[1],D[2]-B1[2]];let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];const l=hy(nx,ny,nz);if(l<1e-7)return;nx/=l;ny/=l;nz/=l;const f=nx*n[0]+ny*n[1]+nz*n[2]<0;if(f){nx=-nx;ny=-ny;nz=-nz;}for(const p of f?[A,C,B1,A,D,C]:[A,B1,C,A,C,D]){b.P.push(p[0],p[1],p[2]);b.N.push(nx,ny,nz);b.C.push(c[0],c[1],c[2]);}}
 // 틀 안에서 상자 : o 원점 · ux 옆 방향 · uz 앞 방향 (둘 다 땅 위 단위벡터)
 const frame=(o,ux,uz)=>(x,y,z)=>[o[0]+ux[0]*x+uz[0]*z,o[1]+y,o[2]+ux[1]*x+uz[1]*z];
 function box3(b,F,ux,uz,x,y,z,w,h,d,c,o={}){const X=[x-w/2,x+w/2],Y=[y-h/2,y+h/2],Z=[z-d/2,z+d/2],p=(i,j,k)=>F(X[i],Y[j],Z[k]);const V=(a,s)=>[a[0]*s,0,a[1]*s];
  if(!o.noTop)quad(b,p(0,1,0),p(1,1,0),p(1,1,1),p(0,1,1),o.top||c,[0,1,0]);if(o.bot)quad(b,p(0,0,0),p(1,0,0),p(1,0,1),p(0,0,1),c,[0,-1,0]);
  quad(b,p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),c,V(uz,1));quad(b,p(0,0,0),p(1,0,0),p(1,1,0),p(0,1,0),c,V(uz,-1));quad(b,p(1,0,0),p(1,0,1),p(1,1,1),p(1,1,0),c,V(ux,1));quad(b,p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0),c,V(ux,-1));}
 const CON=col('#cfc8b9'),CON2=col('#b9b2a2'),UND=col('#8f897c'),BAL=col('#8d8375'),SLP=col('#6d6052'),IRON=col('#9aa3aa'),IRON2=col('#5d656c'),DARK=col('#25282c'),STO=col('#a9a08d');
 // 굽은 곳은 촘촘히, 곧은 곳은 성기게
 function knots(L){const o=[0];let a=0;for(let i=1;i<L.N;i++){const t=L.tx[a]*L.tx[i]+L.tz[a]*L.tz[i],s=(i-a)*L.st,dp=abs(L.py[i]-L.py[a]);if(t<.9985||s>=14||dp>.012||L.lv[i]!==L.lv[a]){if(i-a>1&&L.lv[i]===L.lv[a]){o.push(i);a=i;}else{o.push(i);a=i;}}}if(o[o.length-1]!==L.N-1)o.push(L.N-1);return o;}
 function track(L){const N=L.N,g=(i,o)=>groundAt(L.x[i]-L.tz[i]*o,L.z[i]+L.tx[i]*o);L.lv=new Int8Array(N);   // 0 굴·깎은 곳 · 1 낮은 둑 · 2 고가
  for(let i=0;i<N;i++){const m=max(g(i,0),g(i,-1.95),g(i,1.95)),lo=min(g(i,0),g(i,-1.95),g(i,1.95)),y=L.y[i];L.lv[i]=m-y>.02?0:y-lo<2.5?1:2;}
  // 2.9.3 : 땅이 철길을 살짝 덮는 짧은 자리도 깎음 (전에는 짧다고 건너뛰어 선로 한쪽이 풀밭에 묻혔음)
  for(let i=1;i<N;i++)if(L.lv[i]!==L.lv[i-1]){let j=i;while(j<N&&L.lv[j]===L.lv[i])j++;if(j-i<3){if(!L.lv[i])for(let k=max(0,i-1);k<min(N,j+1);k++)L.lv[k]=0;else for(let k=i;k<j;k++)L.lv[k]=L.lv[i-1];}i=j-1;}
  if(RAILKIT.on){RAILKIT.track(L,knots(L),m=>m>=L.i0+12&&m<=L.i1-12);RAILKIT.wires(L,L.closed?0:L.end[0]?GAL+5:6,L.closed?L.len:L.len-(L.end[1]?GAL+5:6),m=>m>=L.i0-3&&m<=L.i1+3);return;}   // 2.9.7 : 그림을 입힌 길
  const pt=(i,o,h)=>[L.x[i]-L.tz[i]*o,L.y[i]+h,L.z[i]+L.tx[i]*o],K=knots(L);
  for(let q=0;q<K.length-1;q++){const i=K[q],j=K[q+1],m=i+j>>1,b=bag(L.x[m],L.z[m]),R=[-L.tz[m],0,L.tx[m]],Lf=[L.tz[m],0,-L.tx[m]],UP=[0,1,0],lv=L.lv[m],Q=(o1,h1,o2,h2,c,n)=>quad(b,pt(i,o1,h1),pt(j,o1,h1),pt(j,o2,h2),pt(i,o2,h2),c,n);
   Q(-1.28,0,1.28,0,BAL,UP);Q(1.28,0,1.76,-.3,BAL,[R[0],1,R[2]]);Q(-1.28,0,-1.76,-.3,BAL,[Lf[0],1,Lf[2]]);
   for(const e of[-1,1]){const n=e>0?R:Lf;Q(e*.62-.055,.17,e*.62+.055,.17,IRON,UP);Q(e*(.62+.055),.17,e*(.62+.055),.02,IRON2,n);Q(e*(.62-.055),.17,e*(.62-.055),.02,IRON2,e>0?Lf:R);}
   if(!lv)continue;const st=m>=L.i0+12&&m<=L.i1-12;
   for(const e of[-1,1]){const n=e>0?R:Lf,k=e>0?Lf:R;if(st&&(PLAN.ax==='h'?1:1)){Q(e*1.76,-.3,e*1.98,-.3,CON,UP);}else{Q(e*1.76,-.3,e*1.76,.34,CON2,k);Q(e*1.76,.34,e*1.98,.34,CON,UP);}
    const top=st?-.3:.34;if(lv===2){Q(e*1.98,top,e*1.98,-.72,CON,n);Q(e*1.98,-.72,e*1.15,-1.18,UND,[n[0],-1,n[2]]);}
    else{const gi=g(i,e*1.98)-L.y[i]-.5,gj=g(j,e*1.98)-L.y[j]-.5;quad(b,pt(i,e*1.98,top),pt(j,e*1.98,top),pt(j,e*1.98,min(top,gj)),pt(i,e*1.98,min(top,gi)),CON,n);}}
   if(lv===2)Q(-1.15,-1.18,1.15,-1.18,UND,[0,-1,0]);}
  // 침목
  for(let s=.7;s<L.len-.5;s+=1.3){const p=at(L,s),i=Math.round(s/L.st),b=bag(p.x,p.z),o=(a,l)=>[p.x-p.tz*a+p.tx*l,p.y+.03+L.py[i]*l,p.z+p.tx*a+p.tz*l];quad(b,o(-1.04,-.15),o(1.04,-.15),o(1.04,.15),o(-1.04,.15),SLP,[0,1,0]);}
  // 고가가 땅·굴과 만나는 곳 : 옹벽 앞면
  for(let i=1;i<N;i++){const a=L.lv[i-1],c=L.lv[i];if(a===c||!(a===2||c===2))continue;const f=c===2?1:-1,b=bag(L.x[i],L.z[i]),n=[L.tx[i]*f,0,L.tz[i]*f];quad(b,pt(i,-1.98,-.3),pt(i,1.98,-.3),pt(i,1.98,min(-.3,g(i,1.98)-L.y[i]-.5)),pt(i,-1.98,min(-.3,g(i,-1.98)-L.y[i]-.5)),CON2,n);}}
 // 굴 : 길 터널과 같은 방법 (입구·돌벽·땅 도려내기)
 function bores(L){const N=L.N,u=i=>groundAt(L.x[i],L.z[i])-L.y[i],U=L.lv,step=L.st;for(let i=0;i<N;i++){if(U[i])continue;let j=i;while(j+1<N&&!U[j+1])j++;let a=i,b=j;while(a<j&&u(a)<2.2)a++;while(b>a&&u(b)<2.2)b--;
   const e0=i===0&&u(0)>4,e1=j===N-1&&u(N-1)>4,la=e0?0:max(0,(i-5)*step),lb=e1?L.len:min(L.len,(j+5)*step);RD.RAIL.push({rail:1,r290:1,open:(b-a)*step<6,at:s=>at(L,s),y:s=>at(L,s).y-.05,a:e0?0:a*step,b:e1?L.len:b*step,la,lb,e0,e1,hw:1.95,yw:1.9,yt:3.75,name:'철도 터널'});i=j;}}
 // 맵 끝 : 철길을 덮는 통로 · 기차는 이 안에서 나타나고 사라짐
 function buffer(L,e){const s=e?L.len-.4:.4,f=e?1:-1,p=at(L,s),b=bag(p.x,p.z),ux=[-p.tz,p.tx],uz=[p.tx*f,p.tz*f],F=frame([p.x,p.y,p.z],ux,uz);box3(b,F,ux,uz,0,-.45,.3,3.96,1.6,.7,CON);for(const k of[-.62,.62])box3(b,F,ux,uz,k,.6,-.1,.2,1.2,.2,IRON2);for(let k=0;k<5;k++)box3(b,F,ux,uz,-1.04+k*.52,1.02,-.3,.52,.44,.2,k%2?col('#f6f2e6'):col('#c23b2e'));}
 function gallery(L,e){if(L.closed)return;const side=L.end[e];if(!side)return buffer(L,e);const N=L.N,i=e?N-1:0;if(groundAt(L.x[i],L.z[i])-L.y[i]>4)return;const s0=e?L.len-GAL:GAL,s1=e?L.len:0,p=at(L,s0),q=at(L,s1),f=e?1:-1,b=bag(p.x,p.z),R=[-p.tz,0,p.tx],pt=(s,o,h)=>{const v=at(L,s);return[v.x-v.tz*o,v.y+h,v.z+v.tx*o];},IN=[-p.tx*f,0,-p.tz*f],OT=[p.tx*f,0,p.tz*f];
  const c1=col('#d9d2c2'),c2=col(AC[L.n==='A'?0:1]);const H1=4.25,W=2.62,w=2.06,lo=o=>min(-1.2,groundAt(...((v)=>[v[0],v[2]])(pt(s0,o,0)))-p.y-.4),Q=(o1,h1,o2,h2,c,n)=>quad(b,pt(s0,o1,h1),pt(s1,o1,h1),pt(s1,o2,h2),pt(s0,o2,h2),c,n);
  for(const k of[-1,1]){const n=k>0?R:R.map(v=>-v),m=n.map(v=>-v),g0=min(-1.2,groundAt(pt(s0,k*W,0)[0],pt(s0,k*W,0)[2])-p.y-.4),g1=min(-1.2,groundAt(pt(s1,k*W,0)[0],pt(s1,k*W,0)[2])-q.y-.4);const up=L.y[i]-groundAt(L.x[i],L.z[i])>2.6;
   quad(b,pt(s0,k*W,H1),pt(s1,k*W,H1),pt(s1,k*W,up?-1.2:g1),pt(s0,k*W,up?-1.2:g0),c1,n);Q(k*w,H1-.35,k*w,-.3,DARK,m);quad(b,pt(s0,k*W,H1),pt(s0,k*w,H1),pt(s0,k*w,-.3),pt(s0,k*W,up?-1.2:g0),c1,IN);}
  Q(-W,H1,W,H1,c2,[0,1,0]);Q(-w,H1-.35,w,H1-.35,DARK,[0,-1,0]);Q(-W,-1.2,W,-1.2,UND,[0,-1,0]);quad(b,pt(s0,-W,H1+1.15),pt(s0,W,H1+1.15),pt(s0,W,H1-.35),pt(s0,-W,H1-.35),c2,IN);const s2=s0+f*.35;quad(b,pt(s2,-W,H1+1.15),pt(s2,W,H1+1.15),pt(s2,W,H1),pt(s2,-W,H1),c2,OT);quad(b,pt(s0,-W,H1+1.15),pt(s0,W,H1+1.15),pt(s2,W,H1+1.15),pt(s2,-W,H1+1.15),c2,[0,1,0]);for(const k of[-1,1])quad(b,pt(s0,k*W,H1+1.15),pt(s2,k*W,H1+1.15),pt(s2,k*W,H1),pt(s0,k*W,H1),c2,k>0?R:R.map(v=>-v));
  quad(b,pt(s1,-w,H1-.35),pt(s1,w,H1-.35),pt(s1,w,-.3),pt(s1,-w,-.3),col('#0d0f12'),IN);quad(b,pt(s1,-W,H1),pt(s1,W,H1),pt(s1,W,-1.2),pt(s1,-W,-1.2),c1,OT);
  for(let d=1.4;d<GAL-.6;d+=2.35){const v=at(L,s0+f*d),F=frame([v.x,v.y,v.z],[-v.tz,v.tx],[v.tx,v.tz]);for(const k of[-1,1])box3(b,F,[-v.tz,v.tx],[v.tx,v.tz],k*(W+.1),1.52,0,.26,5.4,.42,c2);box3(b,F,[-v.tz,v.tx],[v.tx,v.tz],0,H1+.12,0,2*W+.46,.26,.42,c1);}
  const t=pt(s0-f*.06,0,H1+.4);txtPlane(root,dirName(side)+' 방향',4.7,1.02,AC[L.n==='A'?0:1],'#ffffff',t[0],t[1],t[2],Math.atan2(IN[0],IN[2]));}

 // ── 5. 고가 기둥 : 길이 바뀌면 자리를 다시 고름 ──
 function piers(){const P=[],ok=(x,z)=>{for(const[a,b]of[[0,0],[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]]){const k=key(...cellOf(x+a,z+b));if(roads.has(k)&&!roads.get(k).tn)return false;}return true;};
  const ok2=(x,z,tx,tz)=>{for(const o of[-1.95,-1,0,1,1.95])for(const a of[-.6,.6]){const k=key(...cellOf(x-tz*o+tx*a,z+tx*o+tz*a));if(roads.has(k)&&!roads.get(k).tn)return false;}return true;};let PL=[];if(RAILKIT.on)for(const L of LINES)PL.push(...RAILKIT.pick(L,(x,z,tx,tz)=>L.kind==='steam'?ok2(x,z,tx,tz):ok(x,z),i=>i>L.i0+8&&i<L.i1-8));
  else for(const L of LINES){let last=-99;for(let i=2;i<L.N-2;i++){const s=i*L.st;if(L.lv[i]!==2||i>L.i0+8&&i<L.i1-8)continue;const run=L.lv[max(0,i-4)]!==2||L.lv[min(L.N-1,i+4)]!==2;if(s-last<(last<0?0:14)||run)continue;if(!ok(L.x[i],L.z[i])){if(s-last<26)continue;}const g=groundAt(L.x[i],L.z[i]);if(!ok(L.x[i],L.z[i]))continue;P.push([L.x[i],L.z[i],L.y[i],g,L.tx[i],L.tz[i],0]);last=s;}}
  if(PLAN)for(let u=-30,h=PLAN.ax==='h',b=PLAN.b;u<=30;u+=10)for(const w of[-6.1,6.1]){for(const du of[0,2,-2,4,-4]){const x=PLAN.t[0]+(h?u+du:w*b),z=PLAN.t[1]+(h?w*b:u+du);if(!ok(x,z))continue;P.push([x,z,H0,groundAt(x,z),h?1:0,h?0:1,1]);break;}}
  const k=P.map(p=>p.slice(0,2).map(v=>v.toFixed(1)).join()).join(';')+PL.map(p=>p.L.n+p.i+p.L.kind[0]).join();if(k===pierKey)return;pierKey=k;if(pierMesh){root.remove(pierMesh);pierMesh.geometry.dispose();pierMesh=null;}for(const m of pierKit){root.remove(m);m.geometry.dispose();}pierKit=[];if(PL.length){RAILKIT.piers(PL);pierKit=RAILKIT.flush();for(const m of pierKit)root.add(m);}if(!P.length)return;
  const B0={P:[],N:[],C:[]};for(const[x,z,y,g,tx,tz,st]of P){const F=frame([x,0,z],[-tz,tx],[tx,tz]),ux=[-tz,tx],uz=[tx,tz],top=y-(st?.5:1.18),lo=g-.7;if(top-lo<.6)continue;const big=top-lo>17?1.35:1;
    if(st){box3(B0,F,ux,uz,0,(top-.3+lo)/2,0,.85,top-.3-lo,.85,CON2,{noTop:1});box3(B0,F,ux,uz,0,top-.15,0,3.2,.5,1.1,CON);continue;}
    const hh=min(1.1,(top-lo)*.4);box3(B0,F,ux,uz,0,(top-hh+lo)/2,0,1.25*big,top-hh-lo,.95*big,CON2,{noTop:1});
    const a=.62*big,c=1.32,d=.55*big;for(const e of[-1,1]){quad(B0,F(-a,top-hh,e*d),F(a,top-hh,e*d),F(c,top,e*d),F(-c,top,e*d),CON,[uz[0]*e,0,uz[1]*e]);quad(B0,F(e*a,top-hh,-d),F(e*a,top-hh,d),F(e*c,top,d),F(e*c,top,-d),CON2,[ux[0]*e,-.5,ux[1]*e]);}quad(B0,F(-c,top,-d),F(c,top,-d),F(c,top,d),F(-c,top,d),CON,[0,1,0]);}
  pierMesh=toMesh(B0);root.add(pierMesh);}
 function toMesh(b){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(b.N),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(b.C),3));g.computeBoundingSphere();const m=new T.Mesh(g,VCM);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;m.raycast=()=>{};return m;}
 const flush=()=>{for(const b of BAG.values())if(b.P.length)root.add(toMesh(b));BAG.clear();for(const m of RAILKIT.flush())root.add(m);};

 // ── 6. 타는 곳 : 두 노선 양쪽 승강장 · 비 가림 지붕 · 역 이름판 (역 건물은 cityStation) ──
 const RT=[['#35606b','#a9cdd0'],['#7d4a38','#dcae90'],['#3d5576','#a9bdd8'],['#4c6a4d','#b3cda6'],['#6d5a3c','#dcc79a'],['#4a5560','#b9c4cc']],TONE=()=>RT[max(0,GROW.list.indexOf(GP))%RT.length],STN=()=>(DC?'경북도청':GP.s)+'역';
 const cos5=Math.cos,sin5=Math.sin;function platforms(){const h=PLAN.ax==='h',b=PLAN.b,[tx,tz]=PLAN.t,ux=h?[1,0]:[0,1],uw=h?[0,b]:[b,0],F=frame([tx,H0,tz],ux,uw),B0=bag(tx,tz),bx=(u,y,w,lu,hh,lw,c,o)=>box3(B0,F,ux,uw,u,y,w,lu,hh,lw,typeof c==='string'?col(c):c,o||{}),[T1,T2]=TONE(),R=col(T1),GL=col('#a9c9ce'),FL=col('#ddd5c4'),PST=col('#eee7d8');
  bx(0,-.46,0,2*ST.half-20,.32,.86,CON2);
  for(const e of[1,-1]){bx(0,.12,e*6.1,64,1,3.9,CON,{top:FL,bot:1});bx(0,.635,e*4.32,64,.03,.24,'#f6f2e6');bx(0,.637,e*4.86,63,.03,.24,'#e6bd4b');
   for(const[u,l]of e<0?[[0,64]]:[[-23.2,17.6],[23.2,17.6]]){bx(u,1.2,e*7.94,l,1.1,.1,GL);bx(u,1.8,e*7.94,l,.12,.2,PST);}
   if(typeof STATION520!=='undefined'&&STATION520){   // 5.2.0 : 새 지붕 · 긴 의자 · 이름판
    const cg=new T.Group(),an=Math.atan2(-uw[1]*e,uw[0]*e);for(const u of[-18,-6,6,18]){const p=F(u,.62,e*6.35);cg.add(GREEN520.bag([['stCan',p[0],p[1],p[2],an,1]],'stn3'));const L0=(lx,ly,lz)=>[p[0]+lx*cos5(an)+lz*sin5(an),p[1]+ly,p[2]-lx*sin5(an)+lz*cos5(an)],q=L0(.64,1.80,-5.05);STATION520.plate(cg,STN(),1.5,.46,q[0],q[1],q[2],an-PI/2,'#fffaf0','#24506b');}{const d=STATION520.deck(3.9,64),c=F(0,.628,e*6.1);d.position.set(...c);d.rotation.y=an;d.receiveShadow=true;cg.add(d);}root.add(cg);
   }else{
   bx(0,4.5,e*6.05,46,.22,4.5,PST,{top:R,bot:1});for(let u=-21;u<=21;u+=7)bx(u,2.5,e*6.7,.24,3.8,.24,PST);
   for(const u of[-17.5,-3.5,3.5,17.5]){bx(u,1.02,e*7.05,2.3,.13,.62,'#a8793f');bx(u,1.36,e*7.33,2.3,.4,.1,'#a8793f');for(const q of[-.9,.9])bx(u+q,.8,e*7.05,.12,.36,.5,'#5d656c');}
   for(const u of[-10.5,10.5]){const p=F(u,2.35,e*6.95),q=F(u,2.35,e*7.06),ry=Math.atan2(-uw[0]*e,-uw[1]*e);txtPlane(root,STN(),3.7,.98,'#ffffff','#2b3a42',p[0],p[1],p[2],ry);bx(u,2.35,e*7.12,3.9,1.16,.1,R);bx(u-1.6,1.4,e*7.12,.1,1.6,.1,'#7d868c');bx(u+1.6,1.4,e*7.12,.1,1.6,.1,'#7d868c');}
   }
   for(const u of[-29.5,29.5]){bx(u,2.4,e*7.5,.14,3.6,.14,'#6d767c');bx(u,4.2,e*7,.2,.14,1.2,'#6d767c');bx(u,4.06,e*6.6,.34,.12,.5,'#fff3cf');}}
  // 선로 위를 덮는 둥근 지붕 세 조각 (사이로 기차가 보임)
  const NEW5=typeof STATION520!=='undefined'&&STATION520;for(const u0 of[-9.4,0,9.4]){const n=12,rx=8.5,ry=3.9,y0=4.6,p=(k,u,d)=>{const a=PI*k/n;return F(u,y0+Math.sin(a)*(ry-d),-Math.cos(a)*(rx-d));};for(let k=0;k<n;k++){const a=PI*(k+.5)/n,o=[-Math.cos(a)*uw[0],Math.sin(a)*1.6,-Math.cos(a)*uw[1]],L1=u0-2.7,L2=u0+2.7,c=NEW5?(k===0||k===n-1||k%3===0?col('#5b6d7e'):col('#c3dade')):k%4===1||k%4===2?R:PST;quad(B0,p(k,L1,0),p(k+1,L1,0),p(k+1,L2,0),p(k,L2,0),c,o);quad(B0,p(k,L1,.26),p(k+1,L1,.26),p(k+1,L2,.26),p(k,L2,.26),PST,o.map(v=>-v));for(const[l,s]of[[L1,-1],[L2,1]])quad(B0,p(k,l,0),p(k+1,l,0),p(k+1,l,.26),p(k,l,.26),PST,[ux[0]*s,0,ux[1]*s]);}}
  // 건너편 승강장으로 오르내리는 탑
  for(const u of[-27,27]){const c=F(u,0,-9.7),g=groundAt(c[0],c[2]),q=roads.get(key(...cellOf(c[0],c[2])));if(q||isWater(c[0],c[2])||occ.has(key(...cellOf(c[0],c[2]))))continue;const lo=g-H0-.6;bx(u,(3.4+lo)/2,-9.5,3,3.4-lo,3,GL);for(const x of[-1.5,1.5])for(const z of[-1.5,1.5])bx(u+x,(3.5+lo)/2,-9.5+z,.26,3.5-lo,.26,PST);bx(u,3.6,-9.5,3.6,.26,3.6,R);for(let y=lo+3;y<3;y+=3)bx(u,y,-9.5,3.1,.16,3.1,PST);}}

 // ── 7. 기차 : 네 칸 · 앞뒤가 같은 모양 · 역에 서고 맵 끝 통로로 사라졌다가 돌아옴 ──
 const TRAINS=[],GEO={};
 function carGeo(kind,tone){const id=kind+tone;if(GEO[id])return GEO[id];const A={P:[],N:[],C:[]},W={P:[],N:[],C:[]},c=col(tone),CR=col('#f4f0e7'),RF=col('#c4c9cd'),SK=col('#58616b'),GLS=col('#26343f'),F=(x,y,z)=>[x,y,z];
  const ring=(z,w,t)=>[[w*.92,.26],[w,.6],[w,.96],[w,t*.735],[w*.86,t*.915],[w*.5,t],[-w*.5,t],[-w*.86,t*.915],[-w,t*.735],[-w,.96],[-w,.6],[-w*.92,.26]].map(([x,y])=>[x,min(y,t),z]),CL=[SK,c,CR,CR,RF,RF,RF,CR,CR,c,SK];
  const S=kind==='head'?[[-3.45,1.18,2.86],[1.45,1.18,2.86],[2.35,1.14,2.5],[2.95,1.02,1.9],[3.38,.88,1.28]]:[[-3.45,1.18,2.86],[3.45,1.18,2.86]];
  for(let i=0;i<S.length-1;i++){const p=ring(...S[i]),q=ring(...S[i+1]);for(let k=0;k<p.length-1;k++){const m=[(p[k][0]+p[k+1][0])/2,(p[k][1]+p[k+1][1])/2-1.3];quad(A,p[k],p[k+1],q[k+1],q[k],kind==='head'&&(i===1||i===2)&&k>=3&&k<=7?GLS:i>0&&k>=2&&k<=8?c:CL[k],[m[0],m[1],i>1?.6:0]);}}
  for(const[i,n]of[[0,-1],[S.length-1,1]]){const r=ring(...S[i]),z=r[0][2];for(let k=0;k<5;k++)quad(A,r[k],r[k+1],r[10-k],r[11-k],n>0&&kind==='head'?(k?c:SK):col('#dcd7cb'),[0,0,n]);}
  const w=1.194,win=(z,l,y0,y1,b,cc)=>{for(const e of[-1,1])quad(b,[e*w,y0,z-l/2],[e*w,y0,z+l/2],[e*w,y1,z+l/2],[e*w,y1,z-l/2],cc,[e,0,0]);},Z=kind==='head'?[-2.05,-.95,.15]:[-1.65,-.55,.55,1.65];
  for(const z of Z)win(z,.86,1.2,1.9,W,CR);const dz=kind==='head'?[1.02]:[-2.75,2.75];for(const z of dz){win(z,.62,.62,2.05,A,col('#e2dccd'));for(const e of[-1,1])quad(W,[e*(w+.01),1.3,z-.17],[e*(w+.01),1.3,z+.17],[e*(w+.01),1.88,z+.17],[e*(w+.01),1.88,z-.17],CR,[e,0,0]);}
  if(kind==='head'){for(const e of[-1,1])quad(W,[e*.44,.98,3.392],[e*.74,.98,3.392],[e*.7,1.14,3.392],[e*.44,1.14,3.392],CR,[0,0,1]);box3(A,F,[1,0],[0,1],0,2.95,-1.4,1,.2,1.9,RF);}
  else{box3(A,F,[1,0],[0,1],0,2.95,0,1.1,.2,3.4,RF);for(const e of[-1,1]){quad(A,[-.55,3.02,e*.2],[.55,3.02,e*.2],[.55,3.5,e*.95],[-.55,3.5,e*.95],IRON2,[0,1,0]);}}
  for(const z of[-2.3,2.3])box3(A,F,[1,0],[0,1],0,.2,z>0&&kind==='head'?1.9:z,1.7,.36,1.5,col('#3b4148'),{noTop:1});
  const gm=(b,cl)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(b.N),3));if(cl)g.setAttribute('color',new T.BufferAttribute(new Float32Array(b.C),3));g.computeBoundingSphere();return g;};return GEO[id]=[gm(A,1),gm(W)];}
 // n 칸짜리 기차 모형 (2.9.1 : 본보기 도청신도시의 순환선·외곽선도 같은 모형)
 function carSet(n,tone){const o=[];for(let k=0;k<n;k++){const g=new T.Group(),[a,w]=carGeo(k===0||k===n-1?'head':'mid',tone),q=new T.Group();for(const m of[new T.Mesh(a,VCM),new T.Mesh(w,winM)]){m.castShadow=true;m.raycast=()=>{};q.add(m);}if(k===n-1)q.rotation.y=PI;g.add(q);g.rotation.order='YXZ';o.push(g);}return o;}
 function mkTrain(L,i){const kd=L.kind,KD=TRAIN297.KIND[kd],cars=TRAIN297.set(kd,KD.cars);for(const g of cars){g.visible=false;root.add(g);}
  const v=u=>{const p=at(L,u*L.len);return new T.Vector3(p.x,p.y,p.z);},t={L:L.len,ln:L,cars,dist:0,stationD:[L.mid],wait:0,lastStop:-1,dir:1,q:0,v:0,away:0,done:false,vmax:KD.v,acc:KD.a,kind:kd,n:cars.length,sp:(cars.length-1)/2*CARL,closed:!!L.closed,stops:[],name:L.my?(L.my.nm||KD.n+' '+(L.closed?'순환선':'노선')):nameOf(L),path:{getPointAt:v,getTangentAt:u=>{const p=at(L,u*L.len);return new T.Vector3(p.tx,0,p.tz);},getLength:()=>L.len}};return t;}
 const dirName=s=>DC?{W:'문경·상주',N:'예천·영주',E:'안동',S:'의성·구미'}[s]:GATE_NAME[s].replace(/ 방향$/,''),nameOf=L=>STN()+' · '+(L.end[0]&&L.end[1]?dirName(L.end[0])+' ↔ '+dirName(L.end[1]):dirName(L.end[0]||L.end[1])+' 가는 기차');
 const SP=(NCAR-1)/2*CARL,_p=new T.Vector3();
 // q : 가고 있는 쪽으로 잰 맨 앞 칸의 자리
 const open=(t,d)=>!!t.ln.end[d>0?1:0],stopQ=t=>(t.dir>0?t.ln.mid:t.L-t.ln.mid)+(t.sp||SP);
 function place(t){const L=t.ln;for(let k=0;k<t.n;k++){const c=t.q-k*CARL,g=t.cars[k],vis=t.away<=0&&(c>(open(t,-t.dir)?3.7:-1)&&c<t.L-(open(t,t.dir)?3.7:-1));g.visible=vis;if(!vis)continue;const f=s=>at(L,t.dir>0?s:t.L-s),a=f(c+2.3),b=f(c-2.3),dx=a.x-b.x,dz=a.z-b.z,l=hy(dx,dz)||1;g.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);const fc=g.userData.face;g.rotation.y=Math.atan2(dx,dz)+(fc<0?PI:0);g.rotation.x=-Math.atan2(a.y-b.y,l)*fc;}}
 function flip(t){t.q=t.L-(t.q-(t.n-1)*CARL);t.dir=-t.dir;t.cars.reverse();for(const g of t.cars)g.userData.face*=-1;}
 // 안 보일 때 : 기관차를 다시 맨 앞으로
 const tidy=t=>{if(t.kind==='steam'&&t.cars[0].userData.face<0){t.cars.reverse();for(const g of t.cars)g.userData.face*=-1;}};
 let stT=0;function tick(dt){if(!TRAINS.length)return;if(MY.length&&(stT-=dt)<=0){stT=1.2;stops();}const k=dt*speed;for(const t of TRAINS){
   if(t.ln.my){TRAIN297.run(t,k,s=>at(t.ln,s));continue;}
   if(t.away>0){t.away-=k;if(t.away<=0){t.away=0;tidy(t);t.dir=-t.dir;t.q=0;t.v=t.vmax*.8;t.done=false;}place(t);continue;}
   if(t.wait>0){t.wait-=k;if(t.wait<=0){t.wait=0;t.done=true;if(!open(t,t.dir)){flip(t);t.done=true;}}place(t);continue;}
   const sq=stopQ(t),d=sq-t.q,A=t.acc;let v=t.vmax;if(!t.done&&d>-.5){v=min(v,Math.sqrt(2*A*max(0,d-.02))+.12);if(d<.12&&t.v<1.2){t.q=sq;t.v=0;t.wait=t.hold||6;t.lastStop=0;place(t);continue;}}
   t.v+=max(-A*1.5*k,min(A*.55*k,v-t.v));if(t.v>v)t.v=v;t.q+=t.v*k;t.dist=t.dir>0?t.q:t.L-t.q;
   if(t.q-(t.n-1)*CARL>t.L-2){const H=gameMin/60%24;t.away=(18+hashN(Math.floor(gameMin/10)+(t.ln.n==='A'?3:8))%26)*(H<5?3:1);t.v=0;}
   place(t);}}

 // ── 8. 역 건물 (허물 수 없음) · 역앞길 ──
 B.cityStation={cat:'fix',n:'기차역',ic:'🚉',w:ST.bw,d:ST.bd,job:14,svc:22,lv:0,fix:1};SVC_KIND.cityStation='교통';
 MAKE.cityStation=()=>stationHall(PLAN?H0-(PLAN.b0==null?H0-5.6:PLAN.b0):5.6);
 function stationHall(lv){if(typeof STATION520!=='undefined'&&STATION520){const g=STATION520.city(lv,STN());box(g,20,.4,1.2,'#ddd5c4',0,lv+.42,-9.6);return g;}
  const g=new T.Group(),[T1,T2]=TONE(),stone='#f2ebdd',cap='#dccfb6',H=max(5.6,lv)+4.1,nm=STN();
  box(g,28,.34,20,'#d3c9b7',0,.17,0);box(g,27.4,.06,7.6,'#e3dac8',0,.37,5.9);
  // 본채 : 앞뒤 유리 + 돌 기둥 · 승강장 높이에서 뒤로 이어짐
  box(g,20.4,H,9.6,stone,0,H/2+.3,-4.6);hallGlass(g,16.6,H-2.1,0,.7,.26,3,8,'#f6f1e6');for(const e of[-1,1]){box(g,1.5,H+.3,10.1,cap,e*9.9,H/2+.4,-4.6);hallGlass(g,6.4,2.6,e*10.72,H-4.2,-4.6,1,4,'#f6f1e6',e*PI/2);}
  // 물결 지붕 : 앞으로 길게 나온 처마
  {const n=9,P=[];for(let k=0;k<=n;k++){const z=-10+k*(14.6/n);P.push([z,H+1.15+Math.sin((k/n)*PI)*1.25+(k/n)*.55]);}for(let k=0;k<n;k++){const[a,y]=P[k],[b,w]=P[k+1],l=hy(b-a,w-y),m=new T.Mesh(new T.BoxGeometry(23.6,.34,l+.05),M(T1));m.position.set(0,(y+w)/2,(a+b)/2);m.rotation.x=-Math.atan2(w-y,b-a);m.castShadow=true;g.add(m);}
   for(const e of[-1,1])box(g,.4,.62,14.6,cap,e*11.6,H+1.5,-2.7);box(g,23.9,.5,.3,cap,0,P[n][1],4.72);for(const x of[-10.6,-3.6,3.6,10.6])cyl(g,.2,.27,P[n][1]-.5,'#eee6d6',x,(P[n][1]-.5)/2+.3,3.6,10);}
  {const y=H+2.55;txtPlane(g,nm,nm.length>4?11.6:8.4,1.95,T1,'#fff8e6',0,y+.72,4.98);txtPlane(g,nm,nm.length>4?11.6:8.4,1.95,T1,'#fff8e6',0,y+.72,4.7,PI);box(g,(nm.length>4?11.6:8.4)+.5,2.35,.2,'#f4eddd',0,y+.72,4.84);for(const x of[-2.6,2.6])box(g,.2,1.2,.2,'#7d868c',x,y-.6,4.8);}
  // 시계
  {const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');c.fillStyle='#fffaf0';c.beginPath();c.arc(48,48,45,0,7);c.fill();c.strokeStyle='#3c4a52';c.lineWidth=5;c.stroke();for(let k=0;k<12;k++){c.save();c.translate(48,48);c.rotate(k*PI/6);c.fillStyle='#3c4a52';c.fillRect(-2,-39,4,k%3?6:11);c.restore();}c.lineCap='round';c.lineWidth=6;c.beginPath();c.moveTo(48,48);c.lineTo(48-16,48-14);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(48,48);c.lineTo(48+18,48-26);c.stroke();const m=new T.Mesh(new T.CircleGeometry(.95,20),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)}));m.position.set(0,H-.35,.56);g.add(m);cyl(g,1.08,1.08,.1,cap,0,H-.35,.48,20).rotation.x=PI/2;}
  // 드나드는 곳 : 차양 · 계단 · 자동문
  box(g,9.4,.24,2.5,cap,0,3.55,1.5);for(const x of[-4.4,4.4])box(g,.22,3.2,.22,'#8d969b',x,1.95,2.5);box(g,5.2,2.7,.16,'#7fa5ac',0,1.75,.36);for(const x of[-2.6,-.9,.9,2.6])box(g,.14,2.8,.2,'#eee6d6',x,1.8,.42);txtPlane(g,'타는 곳',3,.66,'#fff8e6',T1,0,3.0,2.79);for(let k=0;k<3;k++)box(g,11-k*.5,.1,.5,'#e9e1d0',0,.42+k*.02,3.2-k*.5);
  // 양옆 낮은 채 : 가게 · 택시 타는 곳
  for(const e of[-1,1]){box(g,3.6,3.7,8.4,stone,e*12.1,2.15,-4.9);box(g,3.9,.3,8.8,T2,e*12.1,4.1,-4.9);hallGlass(g,2.8,2.2,e*12.1,.75,-.64,1,2,'#f6f1e6');box(g,3.4,.16,1.5,T1,e*12.1,3.2,-.05);}
  txtPlane(g,'빵집',1.5,.5,'#fff8e6','#7a4b3a',-12.1,3.6,-.62);txtPlane(g,'편의점',1.9,.5,'#fff8e6','#2f6f78',12.1,3.6,-.62);
  // 앞마당 : 화단 · 나무 · 긴 의자 · 가로등 · 택시·버스 표지
  for(const e of[-1,1]){box(g,5.2,.42,1.7,'#b9ae96',e*9.9,.55,7.6);box(g,4.9,.2,1.4,'#7fa968',e*9.9,.8,7.6);for(const x of[-1.5,1.5]){cyl(g,.13,.17,1.5,'#7b5b3e',e*9.9+x,1.5,7.6,7);sph(g,.95,'#86b36d',e*9.9+x,2.75,7.6);sph(g,.7,'#95c07b',e*9.9+x+.35,3.3,7.4);}
   box(g,2.3,.14,.6,'#a8793f',e*5.6,.85,6.6);for(const q of[-.9,.9])box(g,.12,.4,.5,'#5d656c',e*5.6+q,.6,6.6);cyl(g,.08,.11,4.2,'#6d767c',e*4.1,2.4,8.6,8);sph(g,.32,'#fff1c4',e*4.1,4.6,8.6);}
  cyl(g,.06,.06,2.6,'#6d767c',-13.1,1.6,8.7,6);txtPlane(g,'택시',1.15,.62,'#e6a93b','#3a2d12',-13.1,2.75,8.78);cyl(g,.06,.06,2.6,'#6d767c',13.1,1.6,8.7,6);txtPlane(g,'버스',1.15,.62,'#2f6f9a','#ffffff',13.1,2.75,8.78);
  // 승강장으로 건너가는 바닥 (뒤)
  box(g,20,.4,1.2,'#ddd5c4',0,lv+.42,-9.6);return g;}

 // ── 9. 놓기 · 되살리기 ──
 function build(){const old=keepT();LINES=[];BAG.clear();while(root.children.length){const m=root.children[0];root.remove(m);}TRAINS.length=0;pierMesh=null;pierKit=[];pierKey='';stopKey='';for(let i=RD.RAIL.length-1;i>=0;i--)if(RD.RAIL[i].r290)RD.RAIL.splice(i,1);
  if(PLAN){const r=check('cityStation',PLAN.i0,PLAN.j0,PLAN.rot);PLAN.b0=r.hi;H0=PLAN.h!=null?PLAN.h:(PLAN.h=stationLevel());
   PLAN.tk=PLAN.tk||{A:'ktx',B:'steam'};for(const n of['A','B']){const L=mkLine(n);if(!L)continue;L.kind=PLAN.tk[n]==='steam'?'steam':'ktx';const R=PLAN[n];if(!R.y||R.y.length<3)R.y=profile(L,LINES);lay(L,R.y);LINES.push(L);}}
  for(const R of MY){const L=mkMy(R);if(!R.y||R.y.length<3)R.y=profileMy(L,LINES);lay(L,R.y);LINES.push(L);}
  cells();for(const L of LINES){track(L);bores(L);gallery(L,0);gallery(L,1);}if(PLAN)platforms();flush();
  LINES.forEach((L,i)=>{const t=mkTrain(L,i),o=old[L.n+t.kind];if(L.my){t.dist=o?o.dist:0;t.v=o?o.v:0;}else{t.dir=i?-1:1;if(!open(t,-t.dir))t.dir=-t.dir;t.q=i?stopQ(t)-150:stopQ(t)-60;t.v=t.vmax*.7;if(o){for(const k of['q','dir','v','wait','away','done','hold'])t[k]=o[k];}place(t);}TRAINS.push(t);});stops();}
 // 가까이 지은 역(철도역·간이역·화물역)에 서기 : 역에서 제일 가까운 자리 + 타는 곳
 let stopKey='';const STK=new T.Group();
 function stops(){const L2=LINES.filter(L=>L.my);const near=[];for(const o of built)if(['railStation','railHalt','railFreight'].includes(o.k)&&!o.dead){let b=null;for(const L of L2)for(let i=0;i<L.N;i+=2){const d=hy(L.x[i]-o.g.position.x,L.z[i]-o.g.position.z);if(d<30&&(!b||d<b.d)&&(L.closed||i*L.st>32&&(L.N-i)*L.st>32))b={o,L,i,d};}if(b&&L2.length)near.push(b);}
  const k=near.map(b=>[b.L.n,b.L.kind,b.i,b.o.uid,b.o.customName||''].join()).join(';')+L2.map(L=>L.n+L.kind).join();if(k===stopKey&&STK.parent)return;stopKey=k;root.add(STK);while(STK.children.length){const m=STK.children[0];STK.remove(m);m.geometry.dispose();}
  for(const t of TRAINS)if(t.ln.my){const S=near.filter(b=>b.L===t.ln).map(b=>b.i*b.L.st);t.stops=S.length||!t.closed?S:[0];t.stationD=t.stops;t.names=near.filter(b=>b.L===t.ln).map(b=>b.o.customName||B[b.o.k].n);}
  for(const b of near)platMy(b);for(const q of BAG.values())if(q.P.length)STK.add(toMesh(q));BAG.clear();}
 function platMy({o,L,i}){const p={x:L.x[i],y:L.y[i],z:L.z[i],tx:L.tx[i],tz:L.tz[i]},ox=o.g.position.x-p.x,oz=o.g.position.z-p.z;if(L.lv[i]===0)return;let e=(-p.tz*ox+p.tx*oz)>=0?1:-1;const free=e=>{for(let a=-13;a<=13;a+=2)for(const w of[2.6,4.2]){const k=key(...cellOf(p.x-p.tz*w*e+p.tx*a,p.z+p.tx*w*e+p.tz*a)),q=occ.get(k);if(q&&q!==o)return false;}return true;};if(!free(e)){if(free(-e))e=-e;else return;}
  const F=(a,h,w)=>[p.x-p.tz*w*e+p.tx*a,p.y+h,p.z+p.tx*w*e+p.tz*a],B0=bag(p.x,p.z),ux=[p.tx,p.tz],uw=[-p.tz*e,p.tx*e],bx=(a,h,w,la,hh,lw,c,q)=>box3(B0,F,ux,uw,a,h,w,la,hh,lw,typeof c==='string'?col(c):c,q||{}),PST=col('#eee7d8'),[T1]=TONE(),R=col(T1);let turn=0;for(const a of[-13,13]){const s=i*L.st+a,q=at(L,s);turn=max(turn,abs((q.x-p.x)*-p.tz+(q.z-p.z)*p.tx));}const w0=1.52+turn;
  bx(0,.16,w0+1.25,26,.62,2.5,CON,{top:col('#ddd5c4'),bot:1});bx(0,.475,w0+.12,26,.03,.24,'#f6f2e6');bx(0,.477,w0+.62,25,.03,.2,'#e6bd4b');bx(0,1.0,w0+2.42,26,1.0,.08,col('#a9c9ce'));bx(0,1.5,w0+2.42,26,.09,.14,PST);
  bx(0,3.62,w0+1.2,15,.18,2.7,PST,{top:R,bot:1});for(const a of[-6,0,6])bx(a,2.0,w0+2.05,.18,3.1,.18,PST);for(const a of[-3.4,3.4]){bx(a,.86,w0+1.9,2.0,.10,.5,'#a8793f');bx(a,1.14,w0+2.12,2.0,.34,.08,'#a8793f');for(const q of[-.8,.8])bx(a+q,.66,w0+1.9,.10,.34,.4,'#5d656c');}
  const g0=c=>groundAt(c[0],c[2]);for(const a of[-10,-3.4,3.4,10]){const c=F(a,0,w0+1.6),r=roads.get(key(...cellOf(c[0],c[2])));if(r&&!r.tn||p.y-g0(c)<1)continue;const lo=g0(c)-p.y-.5;bx(a,(-.15+lo)/2,w0+1.6,.6,-.15-lo,.6,CON2);}
  const c=F(11.2,0,w0+3.6),lo=g0(c)-p.y-.5;if(!occ.has(key(...cellOf(c[0],c[2])))&&!roads.has(key(...cellOf(c[0],c[2])))){const GL=col('#a9c9ce');bx(11.2,(2.9+lo)/2,w0+3.6,2.2,2.9-lo,2.2,GL);for(const x of[-1.1,1.1])for(const z of[-1.1,1.1])bx(11.2+x,(3.0+lo)/2,w0+3.6+z,.2,3.0-lo,.2,PST);bx(11.2,3.1,w0+3.6,2.7,.2,2.7,R);}
  const nm=(o.customName||B[o.k].n),h=F(0,2.55,w0+2.0),ry=Math.atan2(-uw[0],-uw[1]);txtPlane(STK,nm,min(5,1.2+nm.length*.62),.8,'#ffffff','#2b3a42',h[0],h[1],h[2],ry);const h2=F(0,2.55,w0+2.12);txtPlane(STK,nm,min(5,1.2+nm.length*.62),.8,'#ffffff','#2b3a42',h2[0],h2[1],h2[2],ry+PI);}
 const copy=p=>JSON.parse(JSON.stringify(p));
 function restore(p){if(!p||!p.t)return false;try{PLAN=copy(p);build();return true;}catch(e){console.warn('철길',e);PLAN=null;LINES=[];CELL=new Map();TRAINS.length=0;return false;}}
 // 새로 놓기 : 철길 → 역앞길 → 역 건물 (rebuildRoads 는 부른 쪽에서)
 function setup(p){if(!restore(p))return false;const st=strokeCells(PLAN.ac[0],PLAN.ac[1],B.street.road);if(!checkStroke(st)){const{id,added}=addStroke('street',st,{noJoin:true,name:'역앞길'});if(added)RR[id].gate=3;}return true;}
 function ensure(){for(const o of built.filter(o=>o.k==='cityStation'))if(!PLAN||o.i0!==PLAN.i0||o.j0!==PLAN.j0||o.rot!==PLAN.rot){removeBuilt(o);scene.remove(o.g);}if(!PLAN||built.some(o=>o.k==='cityStation'))return;const r=check('cityStation',PLAN.i0,PLAN.j0,PLAN.rot);if(r.bad){console.warn('역',r.bad);return;}addBuilt('cityStation',PLAN.i0,PLAN.j0,PLAN.rot,false);}
 {const _r=rebuildRoads;rebuildRoads=function(){_r();if(LINES.length)try{piers();}catch(e){console.warn('기둥',e);}};}

 // 누른 자리 (정보창)
 function trainHit(r){let b=null;const v=new T.Vector3();for(const t of TRAINS)for(const c of t.cars){if(!c.visible)continue;v.copy(c.position);v.y+=1.5;if(r.distanceSqToPoint(v)<7.5){const d=v.distanceTo(r.origin);if(!b||d<b.d)b={t,d};}}return b;}
 function lineHit(r){let b=null;const v=new T.Vector3();for(const t of TRAINS){const L=t.ln;if(!L.my)continue;for(let i=0;i<L.N;i+=2){v.set(L.x[i],L.y[i]+.2,L.z[i]);if(L.lv[i]===0&&groundAt(v.x,v.z)>v.y+.6)continue;if(r.distanceSqToPoint(v)<3.6){const d=v.distanceTo(r.origin);if(!b||d<b.d)b={t,d};}}}return b;}
 function stationHit(r){if(!PLAN)return null;const h=PLAN.ax==='h',o=[(h?r.origin.x-PLAN.t[0]:r.origin.z-PLAN.t[1]),r.origin.y-H0,(h?r.origin.z-PLAN.t[1]:r.origin.x-PLAN.t[0])],d=[h?r.direction.x:r.direction.z,r.direction.y,h?r.direction.z:r.direction.x],R=[33,0,9];let a=0,b=1e9;for(let i=0;i<3;i++){const lo=i===1?-1.2:-R[i],hi=i===1?5:R[i];if(abs(d[i])<1e-6){if(o[i]<lo||o[i]>hi)return null;continue;}let p=(lo-o[i])/d[i],q=(hi-o[i])/d[i];if(p>q)[p,q]=[q,p];a=max(a,p);b=min(b,q);}return a<=b?a:null;}
 return{addMy,putMy,nameMy,lineHit,removeMy,setKind,loadMy,badMy,mkMy,get my(){return MY;},setup,restore,ensure,tick,tidy,carSet,trainHit,stationHit,trains:()=>TRAINS,get plan(){return PLAN;},get lines(){return LINES;},get cells(){return CELL;},get level(){return H0;},root,at,open,place,stopQ,flip,_k:{quad,box3,frame,col,toMesh},AC,CARL,NCAR,GAL,ST,STN,SP,dirName};
})();
