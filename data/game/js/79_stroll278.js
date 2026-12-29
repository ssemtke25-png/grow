// ════════════════════════════════════════════════════════════════
// GROW 2.7.8 · 거닐기 — 공원·광장·물가·한옥마을 사람들이 스스로 다님
//   전에는 : 정해진 고리 길 하나를 같은 빠르기로 끝없이 돌았음
//   이제는 : 갈림길에서 스스로 고르고 · 벤치에 앉고 · 꽃과 물을 구경하고 · 만나면 이야기하고 · 다 놀면 인도로 나가 집에 감
//            공원에 간 주민(이름·집이 있는 진짜 주민)은 그 공원 안에서 정말로 거닐다가 다음 일정에 나섬
//   사람 모형·그리는 수는 전과 같음
// ════════════════════════════════════════════════════════════════
const growStroll278=(()=>{
 const T=THREE,hy=Math.hypot,PI=Math.PI,rnd=Math.random,up=new T.Vector3(0,1,0),M4=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3();
 const pick=L=>L[Math.floor(rnd()*L.length)],turn=(a,b,k)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+d*Math.min(1,k);};

 // ── 1. 놀이터 모양 : 점(N) · 이음(E) · 머무는 자리(S = [무엇, x, z, 보는 쪽, 붙은 점, 앉는 높이]) · 앞쪽이 +z ──
 const F=0,BK=PI,LT=-PI/2,RT=PI/2;
 const LAY={
  park:{cap:6,h:.145,N:[[0,3.9],[0,1.5],[1.1,1.05],[1.5,0],[1.1,-1.05],[0,-1.5],[-1.1,-1.05],[-1.5,0],[-1.1,1.05],[3.6,0],[-3.6,0],[0,-3.6]],E:'0-1,1-2,2-3,3-4,4-5,5-6,6-7,7-8,8-1,3-9,7-10,5-11',S:[['look',0,1.32,BK,1],['look',1.3,0,LT,3],['look',-1.3,0,RT,7],['look',0,-1.32,F,5],['mat',-1.7,-1.7,.7,6],['mat',2,1.7,-2.4,2],['stretch',-1.9,1.9,.4,8],['look',3.4,.1,.6,9]]},
  parkS:{cap:3,h:.125,N:[[0,1.95],[0,.7],[0,-.2],[-1.6,-.2],[1.6,-.2]],E:'0-1,1-2,2-3,2-4',S:[['seat',.68,-.98,F,2,.45],['seat',1.3,-.98,F,4,.45],['look',-1.5,-.1,.5,3],['stretch',-.5,.9,.3,1]]},
  pond:{cap:3,h:.2,N:[[0,3.9],[0,2.6],[0,1.5]],E:'0-1,1-2',S:[['look',0,1.35,BK,2],['look',.12,2.1,RT,2],['look',-.12,3,LT,1]]},
  picnicLawn:{cap:8,h:.235,N:[[0,3.9],[0,2.9],[0,1.2],[1.2,0],[0,-1.2],[-1.2,0],[3.9,0],[-3.9,0],[0,-3.1],[0,0]],E:'0-1,1-2,2-9,3-9,4-9,5-9,2-3,3-4,4-5,5-2,3-6,5-7,4-8',S:[['seat',-3.68,-1.24,F,7,.49],['seat',-3,-1.24,F,7,.49],['seat',3.68,-1.24,F,6,.49],['seat',3,-1.24,F,6,.49],['mat',-2.78,1.4,RT,5],['mat',-2.05,1.4,LT,5],['mat',1.93,1.6,RT,3],['mat',2.68,1.6,LT,3],['stretch',.6,-2.4,.5,8],['look',0,2.2,.6,1]]},
  hanokSquare:{cap:6,h:.235,N:[[0,3.9],[0,3],[0,1],[-2.9,1.13],[2.9,1.13],[-2.1,-2.3],[2.1,-2.3],[0,0]],E:'0-1,1-2,2-7,3-7,4-7,5-7,6-7,3-2,4-2',S:[['seat',-3,-1.24,F,5,.49],['seat',-2.34,-1.24,F,5,.49],['seat',2.34,-1.24,F,6,.49],['seat',3,-1.24,F,6,.49],['look',.35,.9,BK,2],['stretch',2.7,1.2,-.6,4],['look',-2.6,1.3,2.2,3]]},
  lakeGarden:{cap:7,h:.1,N:[[-4.8,3.1],[-2.6,3.1],[0,3],[2.6,3.1],[4.8,3.1],[2.6,3.9],[-4.2,0],[-1,0],[1,0],[4.2,0],[-1,1.8],[1,1.8]],E:'0-1,1-2,2-3,3-4,3-5,6-7,7-8,8-9,1-10,10-7,3-11,11-8',gate:5,S:[['look',-4,2.6,BK,0],['look',-2,2.6,BK,1],['look',2,2.6,BK,3],['look',4,2.6,BK,4],['look',0,-.75,BK,7],['look',-3.9,-.7,BK,6],['look',3.9,-.7,BK,9],['seat',-3.35,.98,BK,6,.45],['seat',-2.65,.98,BK,7,.45],['seat',2.65,.98,BK,8,.45],['seat',3.35,.98,BK,9,.45],['stretch',4.4,.2,-.8,9]]},
  play:{cap:2,h:.14,N:[[0,1.95],[-.2,1.2],[-.2,.2]],E:'0-1,1-2',S:[['look',-.2,1.05,RT,1],['look',-.24,.2,.9,2],['photo',.05,1.75,-2.6,1]]},
  // 운동장·코트 : 정말로 뛰어놂 (rect = 뛰는 자리)
  field:{cap:8,h:.2,N:[[0,3.9],[0,1.85],[-3.1,1.8],[-3.4,.3],[-2.7,-.72],[-1.1,-.62],[1.1,-1.1],[1.8,-2.2],[.6,-3.4],[-1.1,-3.7],[-2.8,-3.4],[-4,-2.2],[-3.5,-1.1]],E:'0-1,1-2,2-3,3-4,4-5,5-6,6-7,7-8,8-9,9-10,10-11,11-12,12-4',S:[...[[-2.6,-2.6],[-1.6,-1.8],[-.8,-2.6],[.2,-1.9],[.6,-2.6]].map(([x,z])=>['sport',x,z,F,5]),['seat',-3.8,1.12,BK,3,.5],['seat',-3,1.12,BK,3,.5],['stretch',-3.5,.4,.8,3]],rect:[[-3,-2.9,.95,-1.45]]},
  tennis:{cap:4,h:.12,N:[[.7,1.95],[-2.6,1.82],[2.6,1.82],[-.7,1.84]],E:'0-3,3-1,0-2',S:[['sport',-1.9,-.5,RT,1],['sport',-1.5,.7,RT,1],['sport',1.9,.5,LT,2],['sport',1.5,-.7,LT,2],['look',.75,1.8,BK,0]],rect:[[-2.4,-1.35,-.6,1.35],[.6,-1.35,2.4,1.35]]},
  jokgu:{cap:4,h:.12,N:[[.6,1.95],[-1.5,1.82],[1.5,1.82],[-.6,1.84]],E:'0-3,3-1,0-2',S:[['sport',-1.2,-.6,RT,1],['sport',-1,.7,RT,1],['sport',1.2,.6,LT,2],['sport',1,-.7,LT,2]],rect:[[-1.5,-1.35,-.4,1.35],[.4,-1.35,1.5,1.35]]},
  heritagePavilion:{cap:4,h:.2,ray:1,N:[[0,3.9],[0,3.1],[0,1.6],[0,.4]],E:'0-1,1-2,2-3',S:[['mat',-1.1,.2,RT,3],['mat',1.1,.2,LT,3],['mat',0,-1.1,F,3],['look',.4,2.9,.5,1]]}
 };
 // 천년숲 : 둘레길 · 맨발길 · 가운데 꽃밭 둘레 · 나무 사이 오솔길
 function forest(){if(!FOREST_TREES.length)getModel('millenniumForest');const loop=[[-.5,12.7],[-7.5,9.1],[-11.2,3.7],[-10,-4.2],[-6.5,-9.3],[.1,-10.6],[7.8,-7.7],[11,-2.4],[10.3,4.6],[6.2,9.8],[-.5,12.7]],bare=[[-10.9,3.4],[-7.2,1.2],[-4.7,-2.2],[.4,-4.5],[5.9,-3.2],[10.9,-2.1]];
  const cur=(P,n)=>new T.CatmullRomCurve3(P.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal').getSpacedPoints(n).map(p=>[p.x,p.z]),A=cur(loop,30).slice(0,-1),C=cur(bare,11),N=[...A],E=[];for(let i=0;i<A.length;i++)E.push([i,(i+1)%A.length]);
  const near=(x,z,L,o=0)=>{let b=0,d=1e9;for(let i=0;i<L.length;i++){const e=hy(L[i][0]-x,L[i][1]-z);if(e<d){d=e;b=i;}}return b+o;},c0=N.length;N.push(...C);for(let i=1;i<C.length;i++)E.push([c0+i-1,c0+i]);E.push([c0,near(...C[0],A)],[c0+C.length-1,near(...C[C.length-1],A)]);
  const r0=N.length,R=Array.from({length:10},(_,i)=>{const a=i/10*PI*2;return[-.3+4.15*Math.cos(a),3+3.6*Math.sin(a)];});N.push(...R);for(let i=0;i<10;i++)E.push([r0+i,r0+(i+1)%10]);
  const free=(a,b)=>{let m=1e9;for(const[x,z]of FOREST_TREES){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));m=Math.min(m,hy(a[0]+dx*t-x,a[1]+dz*t-z));}return m;};
  const L=[];for(let i=0;i<10;i++)for(let j=0;j<r0;j++){const l=hy(R[i][0]-N[j][0],R[i][1]-N[j][1]);if(l>9)continue;const f=free(R[i],N[j]);if(f>.62)L.push([l,r0+i,j]);}L.sort((a,b)=>a[0]-b[0]);const used=[];for(const[,a,b]of L){if(used.length>=5)break;if(used.some(u=>u[0]===a||hy(N[u[1]][0]-N[b][0],N[u[1]][1]-N[b][1])<4.5))continue;used.push([a,b]);E.push([a,b]);}
  const gate=N.length;N.push([-.5,14.1]);E.push([gate,0]);const at=(x,z)=>near(x,z,N.slice(0,gate)),Sx=[];
  for(const[x,z,a]of[[-8.3,7.8,.5],[-7.1,-5.9,-.6],[8.3,5.9,-.4],[4.1,-8,.2],[3.5,4.2,0]])for(const s of[-.34,.34]){const X=x+Math.cos(a)*s+Math.sin(a)*.04,Z=z-Math.sin(a)*s+Math.cos(a)*.04;Sx.push(['seat',X,Z,a,at(X,Z),.54]);}
  for(let i=0;i<10;i+=1){const a=i/10*PI*2,x=-.3+3.72*Math.cos(a),z=3+3.12*Math.sin(a);Sx.push([i%3===1?'photo':'look',x,z,Math.atan2(-.3-x,3-z),r0+i]);}
  for(const[x,z,a]of[[-7,-8.1,RT],[-5.7,-8.1,LT],[-6.3,-8.8,F]])Sx.push(['mat',x,z,a,at(-7.4,-8.2),.54]);
  for(const[x,z,a]of[[-9.6,3.7,2.6],[9.2,8,-2.4],[-10.6,-.6,1.4],[2.6,-9.6,.2]])Sx.push(['stretch',x,z,a,at(x,z)]);
  return{cap:26,h:.265,N,E,S:Sx,gate,wide:.32,big:1};}
 // 도청 광장 : 분수 둘레 · 계단 위아래 · 앞마당 (경상북도청 자리 기준)
 function plaza(){const N=[[-14,8.9],[-5.5,8.9],[0,8.9],[5.5,8.9],[14,8.9],[-13.5,12.8],[-6,12.6],[6,12.6],[13.5,12.8],[-13.5,15.2],[-5.6,15],[5.6,15],[13.5,15.2],[-13.5,18],[-6,17.5],[6,17.5],[13.5,18],[0,19.7],[-14.5,22],[-7.5,22],[0,22],[7.5,22],[14.5,22],[-8.5,26],[0,26.6],[8.5,26],[0,6.7]],
   NEW=MINI_ON&&DC,E='0-1,1-2,2-3,3-4,0-5,1-6,3-7,4-8,2-6,2-7,5-6,7-8,5-9,6-10,7-11,8-12,9-13,10-14,11-15,12-16,13-14,15-16,14-17,15-17,13-18,14-19,15-21,16-22,17-20,18-19,19-20,20-21,21-22,18-23,19-23,20-24,21-25,22-25,23-24,24-25,'+(NEW?'26-29,29-2,29-27,29-28,29-30,29-31':'26-2,26-1,26-3'),S=[];
  if(NEW){N[26]=[0,-3.4];N.push([-10,2],[10,2],[0,2],[-2.6,-1.6],[2.6,-1.6]);S.push(['photo',-7.2,1.5,BK,27],['look',7,1.6,BK,28],['photo',1.2,.6,BK,29],['look',-10.5,2.4,RT,27],['stretch',10.6,2.3,-.8,28]);}
  for(const x of[-8.1,8.1])for(const z of[10,19])for(const d of[-.39,.39])S.push(['seat',x+d,z+.03,F,z<12?(x<0?1:3):(x<0?14:15),z<12&&!NEW?1.09:.71]);
  for(let i=0;i<8;i++){const a=(i+.5)/8*PI*2,x=3.85*Math.cos(a),z=15+3.85*Math.sin(a);S.push([i%4===1?'photo':'look',x,z,Math.atan2(-x,15-z),z<13?(x<0?6:7):z>17?(x<0?14:15):x<0?10:11]);}
  S.push(['photo',-3.4,24.6,BK,24],['photo',3.2,25,BK,24],['stretch',-9.4,23.6,.6,19],['look',11,23.4,-2.6,22]);return{cap:16,h:0,N,E,S,gate:24,door:26,wide:.5,big:1};}

 // ── 2. 판 만들기 ──
 const AR=new Map();let scanT=0,sigN='',serial=0;const seen=[];let shown=0;
 const list=E=>typeof E==='string'?E.split(',').map(s=>s.split('-').map(Number)):E;
 function make(key,o,L,tf,ang,yf,place){const n=L.N.length,P=L.N.map(p=>{const w=tf(p[0],p[1]);if(p.w)w.w=p.w;return w;}),A=P.map(()=>[]);for(const[a,b]of list(L.E)){const l=hy(P[a][0]-P[b][0],P[a][1]-P[b][1]);A[a].push([b,l]);A[b].push([a,l]);}
  let x0=0,z0=0;for(const p of P){x0+=p[0]/n;z0+=p[1]/n;}const ar={key,o,P,A,S:L.S.map(([k,x,z,h,q,y])=>{const w=tf(x,z);return{k,x:w[0],z:w[1],h:h+ang,n:q,Y:typeof y==='string'?+y.slice(3):y!=null?(o?o.g.position.y+o.m.position.y:dc.position.y)+y:k==='mat'?yf(w[0],w[1])-.02:null,by:null};}),gate:L.gate==null?0:L.gate,door:L.door,wide:L.wide||0,cap:L.cap,big:!!L.big,x:x0,z:z0,r:Math.max(...P.map(p=>hy(p[0]-x0,p[1]-z0))),yf,place,G:[],on:false,ids:new Set(),t:0};
  // 서로 이어진 덩어리 (끊긴 산책로끼리는 건너가지 않음)
  if(L.rect){ar.rect=L.rect;ar.tf=tf;ar.ball=null;}
  ar.C=new Int16Array(n).fill(-1);let c=0;for(let i=0;i<n;i++){if(ar.C[i]>=0)continue;const q=[i];ar.C[i]=c;while(q.length)for(const[v]of A[q.pop()])if(ar.C[v]<0){ar.C[v]=c;q.push(v);}c++;}
  ar.out=outWay(ar);return ar;}
 // 문에서 가까운 인도까지 곧게 갈 수 있는지
 function outWay(ar){const g=ar.P[ar.gate],G=MV.walkGraph();for(const r of ar.big?[4,9,17,26]:[4,7]){const b=G.find(g[0],g[1],r);if(!b)continue;const n=Math.ceil(b.d/.5);let ok=true;for(let i=1;i<n&&ok;i++){const x=g[0]+(b.x-g[0])*i/n,z=g[1]+(b.z-g[1])*i/n,q=occ.get(key(...cellOf(x,z)));if(isWater(x,z)||q&&q!==ar.o)ok=false;}if(ok)return b;}return null;}
 const toWorld=o=>{const a=-o.rot*PI/2,c=Math.cos(a),s=Math.sin(a),p=o.g.position;return(x,z)=>[p.x+x*c+z*s,p.z-x*s+z*c];};
 let forestL=null,plazaL=null;
 // 모형 바닥 높이 재기 (정자처럼 단이 있는 곳)
 function rayY(o){const m=o.m,rc=new T.Raycaster(),memo=new Map();return(x,z,d)=>{const k=Math.round(x*4)+','+Math.round(z*4);let v=memo.get(k);if(v===undefined){rc.set(new T.Vector3(x,o.g.position.y+9,z),new T.Vector3(0,-1,0));const g=new T.Group(),c=getModel(o.k);c.position.copy(o.g.position);c.position.y+=m.position.y;c.rotation.y=-o.rot*PI/2;g.add(c);g.updateMatrixWorld(true);const h=rc.intersectObject(g,true).filter(h=>h.point.y<o.g.position.y+m.position.y+1.1)[0];v=h?h.point.y+.02:d;memo.set(k,v);}return v;};}
 function scan(){const want=new Map();
  for(const o of built){if(o.t<1||!o.g)continue;if(o.k==='millenniumForest')want.set('o'+o.uid,()=>{const b=o.g.position.y+o.m.position.y+.265,GF=typeof GREEN520!=='undefined'?GREEN520:null;return make('o'+o.uid,o,forestL||(forestL=forest()),toWorld(o),-o.rot*PI/2,(x,z)=>GF?GF.forestY(o,x,z)??b:b,'천년숲');});
   else if(LAY[o.k])want.set('o'+o.uid,()=>{const L=LAY[o.k],b=o.g.position.y+o.m.position.y+L.h,y=L.ray?rayY(o):null;return make('o'+o.uid,o,L,toWorld(o),-o.rot*PI/2,y?(x,z)=>y(x,z,b):()=>b,B[o.k].n);});}
  if(typeof growCity268!=='undefined')want.set('gov',()=>make('gov',null,plazaL||(plazaL=plaza()),(x,z)=>[dX+x,dZ+z],0,(x,z)=>{const y=growCity268.surface(x,z);return Number.isFinite(y)?y+.02:groundAt(x,z)+.03;},HN+' 광장'));
  const W=typeof growWaterfront267!=='undefined'?growWaterfront267.rawSegments():[];if(W.length)want.set('shore'+W.length+':'+Math.round(W[0][0].x*10),()=>shore(W));
  if(LANES.lines().length)want.set('lane'+ROADGEN+':'+built.reduce((n,o)=>B[o.k].big2&&o.t>=1?n+o.uid*7+1:n,0),()=>laneArea());
  if(RD.lines.some(L=>L.R.type==='palace'))want.set('muse'+ROADGEN+':'+built.reduce((n,o)=>B[o.k].still&&o.t>=1?n+o.uid*7+1:n,0),()=>museArea());
  const H=built.filter(o=>o.k==='heritageWalk'&&o.t>=1);if(H.length)want.set('her'+H.length+':'+H.reduce((s,o)=>s+o.uid,0),()=>heritage(H));
  for(const[k,a]of AR)if(!want.has(k)){clear(a);AR.delete(k);}
  for(const[k,f]of want)if(!AR.has(k)){try{const a=f();if(a){a.key=k;AR.set(k,a);}}catch(e){console.warn('거닐기 · '+k,e);AR.set(k,{key:k,bad:1,G:[],S:[]});}}}
 // 호민지 물가 : 산책로 토막을 이어 그물로
 function shore(W){const N=[],id=new Map(),E=[],nm=[],nd=p=>{const k=Math.round(p.x*4)+','+Math.round(p.z*4);let i=id.get(k);if(i===undefined){id.set(k,i=N.length);N.push([p.x,p.z]);nm.push([p.nx||0,p.nz||0]);}return i;};for(const[a,b]of W)E.push([nd(a),nd(b)]);
  const S=[],near=(x,z)=>{let b=0,d=1e9;N.forEach((p,i)=>{const e=hy(p[0]-x,p[1]-z);if(e<d){d=e;b=i;}});return b;};for(const s of growWaterfront267.seats())for(const d of[-.3,.3])S.push(['seat',s.x-s.nz*d,s.z+s.nx*d,Math.atan2(-s.nx,-s.nz),near(s.x,s.z),'abs'+s.y]);
  N.forEach((p,i)=>{if(i%4===1){const[nx,nz]=nm[i];S.push([i%12===1?'photo':'look',p[0]-nx*1.3,p[1]-nz*1.3,Math.atan2(-nx,-nz),i]);}});
  const ar=make('shore'+W.length+':'+Math.round(W[0][0].x*10),null,{N,E,S,cap:Math.min(22,Math.max(4,Math.round(N.length*.28))),wide:1.25,big:1,gate:0},(x,z)=>[x,z],0,(x,z)=>{const y=growWaterfront267.walkHeight(x,z);return Number.isFinite(y)?y+.02:groundAt(x,z)+.04;},DEMO_DC&&!growWaterfront267.walks.length?'호민지 산책로':'물가 산책로');
  // 드나드는 곳 : 인도가 가장 가까운 자리
  let b=null;const G=MV.walkGraph();N.forEach((p,i)=>{const f=G.find(p[0],p[1],14);if(f&&(!b||f.d<b.d)){const g=ar.gate;ar.gate=i;const o=outWay(ar);ar.gate=g;if(o)b={d:o.d,i,o};}});if(b){ar.gate=b.i;ar.out=b.o;}else ar.out=null;return ar;}
 // 역사문화마을 : 돌길을 오가며 가게에 들어갔다 나옴
 //   e [문 가로 자리, 문 앞, 마당 가운데] · S 앉는 자리 [종류, x, z, 보는 쪽, 앉는 높이]
 const RING=(x,z)=>[0,1,2].map(q=>{const a=q*2.094+.5;return['seat',x+Math.cos(a)*.56,z+Math.sin(a)*.56,Math.atan2(-Math.cos(a),-Math.sin(a)),.33];});
 const YARD={heritageCoffee:{e:[.35,.1,1.9],S:[...RING(-2.35,1.95),...RING(2.35,2.35)]},heritageBread:{e:[-.35,.15,1.8]},heritageFood:{e:[.35,-.8,1.6],S:[...[[-2.7,1.07,0],[-1.95,1.07,0],[-2.7,1.78,PI],[-2.3,2.04,0],[-1.5,2.04,0],[-2.3,2.76,PI],[-1.5,2.76,PI],[-.45,1.27,0]].map(q=>['seat',...q,.33])]},
  heritageTea:{e:[-.3,-1.0,1.6]},heritageBook:{e:[.2,.35,1.9],S:[['seat',1.9,2.4,-.35,.39],['seat',-2.9,2.98,.25,.38]]},heritageDress:{e:[.8,.6,1.9]},heritageClay:{e:[-1.55,.25,2.3],s:-1,S:[['mat',1.45,2.6,PI/2,.28],['mat',2.0,2.6,-PI/2,.28]]},
  heritageInn:{e:[0,-1.15,1.6],S:[['mat',-.25,.55,PI/2,.27],['mat',.25,.55,-PI/2,.27]]},heritageHouse:{e:[.95,.1,1.6],s:-1},heritageChoga:{e:[.9,.35,1.7],s:-1,S:[['mat',-.6,1.75,PI/2,.27],['mat',-.1,1.75,-PI/2,.27]]},heritageSchool:{e:[0,-.35,1.7]}};
 function heritage(H){const N=[],E=[],S=[],ix=new Map();for(const o of H){ix.set(Math.round(o.g.position.x)+','+Math.round(o.g.position.z),N.length);N.push([o.g.position.x,o.g.position.z]);}
  N.forEach((p,i)=>{for(const[a,b]of[[6,0],[0,6]]){const j=ix.get(Math.round(p[0]+a)+','+Math.round(p[1]+b));if(j!==undefined)E.push([i,j]);}});if(!E.length)return null;const h=(x,z)=>{const y=growHeritage274.height(x,z);return Number.isFinite(y)?y+.02:groundAt(x,z)+.05;};
  // 3.1 : 대문(또는 마당 어귀)으로 들어가 마당을 거쳐 문 앞까지 · 평상과 탁자에도 앉음 (자리는 새 모형 기준 · 뒤집힌 집은 좌우를 바꿈)
  const T0=N.length,lot=(x,z)=>{const o=occ.get(key(...cellOf(x,z)));return o&&/^heritage/.test(o.k)&&!B[o.k].deco?o.g.position.y+o.m.position.y+.085:null;},h1=h,hh=(x,z)=>{const y=lot(x,z);return y==null?h1(x,z):y;};
  for(const o of built){const V=YARD[o.k];if(!V||o.t<1)continue;const id=o.m.userData.mini||'',fl=id.endsWith('~')?-1:1,t0=toWorld(o),tf=(x,z)=>t0(x*fl,z),d=B[o.k].d*CS/2,[ex,ez,iz]=V.e,f=tf(ex,d+.35);let i=0;for(let q=1;q<T0;q++)if(hy(N[q][0]-f[0],N[q][1]-f[1])<hy(N[i][0]-f[0],N[i][1]-f[1]))i=q;if(hy(N[i][0]-f[0],N[i][1]-f[1])>7)continue;
   const a=-o.rot*PI/2,A2=(x,y)=>a+(fl<0?-x:x),g=N.length,p1=[f[0],f[1]],p2=tf(ex,iz),by=o.g.position.y+o.m.position.y;p1.w=.3;p2.w=.22;N.push(p1,p2);E.push([i,g],[g,g+1]);S.push(['shop',...tf(ex,ez),a+PI,g+1],['look',...tf(ex+.45*(V.s||1),iz+.35),a+PI,g+1],['photo',...tf(ex-1.1,d+.45),A2(PI*.92),g]);
   for(const[k,x,z,q,y]of V.S||[])S.push([k,...tf(x,z),A2(q),g+1,y?'abs'+(by+y):null]);}
  const ends=N.map((p,i)=>i).filter(i=>i<T0&&E.filter(e=>(e[0]===i||e[1]===i)&&e[0]<T0&&e[1]<T0).length<2);const ar=make('her'+H.length+':'+H.reduce((s,o)=>s+o.uid,0),null,{N,E,S,cap:QUAL==='low'?16:24,wide:1.5,big:1,gate:ends[0]||0},(x,z)=>[x,z],0,hh,'역사문화마을');for(const i of ends){ar.gate=i;ar.out=outWay(ar);if(ar.out)break;}return ar;}

 // 3.1 : 골목(사람만 다니는 길)을 따라 거닐고, 큰 한옥 마당에 들어가 앉고, 가게에 들어갔다 나옴 (자리는 반 크기 기준)
 const RG=(x,z,q)=>[0,1,2].map(i=>{const a=i*2.094+.5;return['seat',x+Math.cos(a)*.56*q,z+Math.sin(a)*.56*q,Math.atan2(-Math.cos(a),-Math.sin(a)),.068+.262*q];}),SIT=(L,k,y)=>L.map(q=>[k,...q,y]);
 const YARD2={heritageCoffee2:{e:[0,.65,1.35],S:[...RG(-1.75,1.55,.88),...RG(1.8,1.6,.88)]},heritageBread2:{e:[-.1,.55,1.3]},heritageBook2:{e:[0,.55,1.4],S:[['seat',1.45,1.72,-.24,.39]]},heritageClay2:{e:[-1,.5,1.85],s:-1,S:SIT([[1.1,1.7,PI/2],[1.65,1.7,-PI/2]],'mat',.27)},
  heritageFood2:{e:[.2,.1,1.5],S:SIT([[-3.15,.72,0],[-2.4,.72,0],[-3.15,1.43,PI],[-2.75,1.69,0],[-1.95,1.69,0],[-2.75,2.41,PI],[-1.95,2.41,PI],[1.4,1.39,0],[2.1,1.39,0],[1.4,2.11,PI],[2.1,2.11,PI]],'seat',.33)},heritageTea2:{e:[.25,.1,1.3],S:SIT([[-2.25,1.0,PI/2],[-1.65,1.0,-PI/2],[-2.25,1.75,PI/2],[-1.65,1.75,-PI/2],[2,1.15,0],[2,1.75,PI]],'mat',.26)},heritageDress2:{e:[.35,1.0,1.75],S:[['photo',1.2,2.1,1.2,0],['look',-1.0,2.2,-2,0]]},
  heritageInn2:YARD.heritageInn,heritageHouse2:YARD.heritageHouse,heritageChoga2:YARD.heritageChoga,heritageSchool2:YARD.heritageSchool,heritagePond2:{e:[1.6,2.6,2.9],in:1,S:[['mat',1.0,-1.35,PI/2,.52],['mat',2.2,-1.35,-PI/2,.52],['mat',1.6,-2.0,0,.52],['look',1.0,2.3,-PI/2,0],['photo',1.9,1.7,PI,0]]}};
 function laneArea(){const N=[],E=[],S=[],LN=LANES.lines(),Li=[];for(const L of LN){const n=Math.max(1,Math.round((L.len-2.4)/5.5)),w=Math.max(.35,L.hw-1.05);for(let q=0;q<=n;q++){const p=RD.at(L,1.2+(L.len-2.4)*q/n),v=[p.x,p.z];v.w=w;if(q)E.push([N.length-1,N.length]);Li.push(L);N.push(v);}}
  for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++)if(Li[i]!==Li[j]&&hy(N[i][0]-N[j][0],N[i][1]-N[j][1])<Li[i].hw+Li[j].hw+1.4)E.push([i,j]);
  const T0=N.length,h=(x,z)=>{const o=occ.get(key(...cellOf(x,z)));if(o&&B[o.k].big2&&!roads.has(key(...cellOf(x,z)))){const q=MINI300&&MINI300.lot(o,x,z);if(q&&q.in)return q.y;}const st=MINI300?MINI300.stair(x,z):null;return Math.max(surfY(x,z)+.02,st==null?-99:st);};
  for(const o of built){let V=YARD2[o.k];if(!V||o.t<1||!o.m.userData.mini)continue;const id=o.m.userData.mini,V9=MINI300.D[id.replace('~','')].e;if(V9)V={e:V9};const q=MINI300.SC(id.replace('~','')),fl=id.endsWith('~')?-1:1,r=o.m.rotation.y,c=Math.cos(r),s=Math.sin(r),tf=(x,z)=>{x*=q*fl;z*=q;return[o.g.position.x+x*c+z*s,o.g.position.z-x*s+z*c];},hd=B[o.k].d*CS/2/q,[ex,ez,iz]=V.e,p1=tf(ex,hd+.2),p2=tf(ex,iz);let i=-1,bd=9;for(let n=0;n<T0;n++){const d=hy(N[n][0]-p1[0],N[n][1]-p1[1]);if(d<bd){bd=d;i=n;}}if(i<0)continue;
   const g=N.length,A2=x=>r+(fl<0?-x:x),by=o.g.position.y+o.m.position.y;p1.w=.4;p2.w=.35;N.push(p1,p2);E.push([i,g],[g,g+1]);if(!V.in)S.push(['shop',...tf(ex,ez),r+PI,g+1]);S.push(['look',...tf(ex+.4*(V.s||1),iz+.2),r+PI,g+1],['photo',...tf(ex-.9,hd+.25),A2(PI*.92),g]);for(const[k,x,z,a,y]of V.S||[])S.push([k,...tf(x,z),A2(a),g+1,y?'abs'+(by+y*q):null]);}
  const ends=N.map((p,i)=>i).filter(i=>i<T0&&E.filter(e=>(e[0]===i||e[1]===i)&&e[0]<T0&&e[1]<T0).length<2);if(!E.length)return null;
  const ar=make('lane'+ROADGEN+':'+S.length,null,{N,E,S,cap:QUAL==='low'?30:46,wide:1.5,big:1,gate:ends[0]||0},(x,z)=>[x,z],0,h,'역사문화마을');for(const i of ends){ar.gate=i;ar.out=outWay(ar);if(ar.out)break;}return ar;}

 // 8.4.0 : 성 안 박물관 마을 — 성안 돌길을 거닐고, 첨성대 광장을 돌고, 박물관 마당을 지나 안으로 들어갔다 나옴
 function museArea(){const N=[],E=[],S=[],LN=RD.lines.filter(L=>L.R.type==='palace'),Li=[];if(!LN.length)return null;
  for(const L of LN){const n=Math.max(1,Math.round(L.len/5));for(let q=0;q<=n;q++){const p=RD.at(L,Math.min(L.len-.05,Math.max(.05,L.len*q/n))),v=[p.x,p.z];v.w=.42;if(q)E.push([N.length-1,N.length]);Li.push(L);N.push(v);}}
  // 만나는 길끼리 이음 : 끝점은 가까운 길의 가장 가까운 점에
  const T0=N.length;for(let i=0;i<T0;i++)for(let j=i+1;j<T0;j++)if(Li[i]!==Li[j]&&hy(N[i][0]-N[j][0],N[i][1]-N[j][1])<2.9)E.push([i,j]);
  const nearL=(x,z,r)=>{let b=-1,d=r;for(let i=0;i<T0;i++){const e=hy(N[i][0]-x,N[i][1]-z);if(e<d){d=e;b=i;}}return b;};
  const h=(x,z)=>{const c=key(...cellOf(x,z)),o=occ.get(c);if(o&&B[o.k].still&&!roads.has(c)){const q=MINI300&&MINI300.lot(o,x,z);if(q&&q.in)return q.y;}return surfY(x,z)+.02;};
  const W0=(o,q)=>{const r=o.m.rotation.y,c=Math.cos(r),s=Math.sin(r);return(x,z)=>{x*=q;z*=q;return[o.g.position.x+x*c+z*s,o.g.position.z-x*s+z*c];};},ps=(p,w)=>{p.w=w;N.push(p);return N.length-1;};let place='박물관 마을';
  for(const o of built){if(o.t<1||!o.m.userData.mini||!B[o.k].still)continue;const r=o.m.rotation.y,by=o.g.position.y+o.m.position.y;
   if(o.k==='starPlaza'){const f=W0(o,.5),R=[],n=12;for(let i=0;i<n;i++){const a=i/n*PI*2;R.push(ps(f(Math.sin(a)*14.8,Math.cos(a)*14.8),.55));if(i)E.push([R[i-1],R[i]]);}E.push([R[n-1],R[0]]);
    for(let i=0;i<4;i++){const a=i*PI/2,p=f(Math.sin(a)*21.4,Math.cos(a)*21.4),g=ps(p,.5),l=nearL(p[0],p[1],6.5);E.push([g,R[i*3]]);if(l>=0)E.push([g,l]);}
    for(let i=0;i<10;i++){const a=(i+.5)/10*PI*2;S.push([i%3===1?'photo':'look',...f(Math.sin(a)*7.9,Math.cos(a)*7.9),r+a+PI,R[Math.round((i+.5)/10*12)%12]]);}
    S.push(['look',...f(.6,-13.0),r+PI,R[6]],['look',...f(-2.2,-13.2),r+PI,R[6]]);   // 북두칠성 앞
    for(const x of[-1,1])for(const z of[-1,1]){const a=Math.atan2(-x*.785,-z*.62),px=x*11.46,pz=z*9.05,k=Math.round(Math.atan2(px,pz)/(PI/6)+12)%12;for(const d of[-.72,.72])S.push(['seat',...f(px+Math.cos(a)*d,pz-Math.sin(a)*d),r+a,R[k],'abs'+(by+.43)]);}
    S.push(['stretch',...f(16,8),r-2,R[2]],['stretch',...f(-16,6),r+2,R[10]]);continue;}
   if(!/Mus2$/.test(o.k))continue;const q=MINI300.SC(o.m.userData.mini.replace('~','')),f=W0(o,q);
   // 마당 가운데쯤에서 안쪽으로 가장 깊이 들어갈 수 있는 줄을 찾음
   let b=null;for(const x of[0,1.5,-1.5,3,-3,4.5,-4.5,6,-6]){let z=19.6;for(;z>-4;z-=.5){const p=f(x,z),l=MINI300.lot(o,p[0],p[1]);if(!l||l.hit)break;}if(!b||z+Math.abs(x)*.25<b.z+Math.abs(b.x)*.25)b={x,z};}if(!b)continue;
   const p0=f(b.x,20.6),i=nearL(p0[0],p0[1],7);if(i<0)continue;const g=ps(p0,.4),y=ps(f(b.x,Math.min(18,(b.z+20)/2)),.4),d=ps(f(b.x,b.z+1.2),.2);E.push([i,g],[g,y],[y,d]);
   S.push(['shop',...f(b.x,b.z+.6),r+PI,d],['shop',...f(b.x+.5,b.z+.7),r+PI,d],['photo',...f(b.x-1.6,18.6),r+PI*.95,g],['look',...f(b.x+1.8,18.2),r+PI,g],['photo',...f(b.x+2.6,19.4),r,g]);}
  // 꽃나무 아래에서 구경
  for(const o of built){if(o.k!=='heritageBlossom2'||o.t<1)continue;const i=nearL(o.g.position.x,o.g.position.z,3);if(i<0||S.length>70)continue;const dx=N[i][0]-o.g.position.x,dz=N[i][1]-o.g.position.z,l=hy(dx,dz)||1;if(hashStr(o.i0+','+o.j0)%3)continue;S.push([hashStr(o.j0+'')%2?'photo':'look',o.g.position.x+dx/l*1.0,o.g.position.z+dz/l*1.0,Math.atan2(-dx,-dz),i]);}
  const deg=new Uint8Array(N.length);for(const[a,b]of E){deg[a]++;deg[b]++;}const ends=[];for(let i=0;i<T0;i++)if(deg[i]<2)ends.push(i);
  const ar=make('muse'+ROADGEN+':'+S.length,null,{N,E,S,cap:QUAL==='low'?30:46,wide:.5,big:1,gate:ends[0]||0},(x,z)=>[x,z],0,h,place);for(const i of ends){ar.gate=i;ar.out=outWay(ar);if(ar.out)break;}return ar;}

 // ── 3. 사람 ──
 const AGE=[[9,.43],[11,.46],[24,.6],[29,.6],[33,.6],[38,.6],[42,.6],[47,.6],[55,.6],[63,.58],[70,.56],[74,.55]],SAY={seat:'벤치에서 쉬어요',mat:'앉아서 쉬어요',look:'구경하고 있어요',photo:'사진을 찍어요',stretch:'기지개를 켜요',chat:'이야기하고 있어요',wave:'인사하고 있어요',sport:'신나게 운동해요'};
 let clock=0,boat=null;
 function someone(ar,kid){let id='';for(let q=0;q<120;q++){id='park@'+ar.key.replace(/:.*/,'')+'#'+(serial++%120);if(!ar.ids.has(id))break;}ar.ids.add(id);const h=hashStr(id)>>>0,[age,sc]=kid?AGE[h%2]:AGE[2+h%(AGE.length-2)];
  return growSocial273.identity({age,role:'',sc,sp:.85,dog:!kid&&h%8===0?1+h%40:0,R:(h%97)/97,c:[SHIRT[h%SHIRT.length],PANTS[h%PANTS.length],age>=65?'#c9c9c9':HAIR[h%HAIR.length]]},id,ar.place);}
 function add(ar,r,i,o){const P=ar.P[i],a=Object.assign({ar,r,person:r,n:i,x:P[0],z:P[1],y:0,h:rnd()*6.28,path:null,k:0,goal:null,act:'',t:0,st:rnd()*9,sp:(r.age>=65?1.05:r.age<13?1.7:1.35)*(.85+.4*rnd()),off:(rnd()-.5)*2*(ar.wide||.16),cool:6+rnd()*30,until:clock+50+rnd()*170,lead:null,side:1,kid:r.age<13,vis:1,seated:false,status:'',mv:0,ph:rnd()*9,res:!!r.home},o||{});a.y=ar.yf(a.x,a.z);ar.G.push(a);if(a.res)r.ag=a;return a;}
 function gone(a){a.gone=true;if(a.spot){a.spot.by=null;a.spot=null;}if(a.mate){a.mate.by=null;a.mate=null;}const i=a.ar.G.indexOf(a);if(i>=0)a.ar.G.splice(i,1);if(a.res){if(a.r.ag===a)a.r.ag=null;}else a.ar.ids.delete(a.r.id);}
 function clear(ar){for(const a of ar.G.slice()){const f=a.cb;gone(a);if(f)f();}ar.on=false;}
 // 갈림길 고르기 : 갈 때마다 길의 좋아하는 정도가 달라져서 늘 같은 길로 가지 않음
 function route(ar,s,t){if(s===t)return[];const n=ar.P.length,D=new Array(n).fill(1e9),B=new Array(n).fill(-1),ok=new Uint8Array(n),sd=1+Math.floor(rnd()*1e6);D[s]=0;for(let q=0;q<n;q++){let u=-1;for(let i=0;i<n;i++)if(!ok[i]&&D[i]<1e9&&(u<0||D[i]<D[u]))u=i;if(u<0||u===t)break;ok[u]=1;for(const[v,l]of ar.A[u]){const c=D[u]+l*(.6+1.5*MV.hs(sd,u<v?u*997+v:v*997+u));if(c<D[v]){D[v]=c;B[v]=u;}}}if(B[t]<0)return[];const o=[];for(let u=t;u!==s;u=B[u])o.push(ar.P[u]);return o.reverse();}
 const LONG={sport:[40,110],seat:[22,60],mat:[24,65],look:[7,20],photo:[4,9],stretch:[5,10],shop:[8,22]};
 const noSit=r=>typeof PEOPLE314!=='undefined'&&!!PEOPLE314&&PEOPLE314.noSit(r);   // 긴 치마·도포를 입었거나 긴 지팡이를 든 사람은 앉지 않음
 function decide(a){const ar=a.ar;a.ns=noSit(a.r);a.act='';a.seated=false;
  // 3.1.7 : 가던 길에 마음을 바꾸면 지금 있는 자리에서 다시 떠남 (전에는 가려던 자리에서 떠나는 줄 알고 호수를 가로질러 갔음)
  {const p=ar.P[a.n];if(!p||hy(p[0]-a.x,p[1]-a.z)>2.2)a.n=nearN(a);}

  if((a.leave||a.until<clock&&!a.res&&(ar.out||ar.door!=null))&&(a.res||ar.C[a.n]===ar.C[ar.gate])){a.leave=true;const door=ar.door!=null&&!a.res&&(!ar.out||a.ph<4.5),g=door?ar.door:ar.gate;a.goal={t:door?'door':'gate'};a.path=route(ar,a.n,g);if(!door&&ar.out)a.path.push([ar.out.x,ar.out.z]);a.k=0;return;}
  a.leave=false;if(ar.rect&&rnd()<.85&&a.r.age<70){const s=ar.S.find(s=>s.k==='sport'&&!s.by);if(s){s.by=a;a.spot=s;a.goal={t:'spot'};a.path=[...route(ar,a.n,s.n),[s.x,s.z]];a.k=0;a.n=s.n;return;}}
  const F=ar.S.filter(s=>!s.by&&ar.C[s.n]===ar.C[a.n]&&s.k!=='sport'&&(s.k!=='shop'||!a.kid)&&!(a.ns&&(s.k==='seat'||s.k==='mat')));if(!a.jog&&F.length&&rnd()<(a.r.age>=65?.66:.5)){const Z=rnd()<.6?F.filter(s=>s.k==='seat'||s.k==='mat'):F,s=pick(Z.length?Z:F);s.by=a;a.spot=s;a.goal={t:'spot'};a.path=[...route(ar,a.n,s.n),[s.x,s.z]];a.k=0;a.n=s.n;
   const M=a.with;if(M)for(const m of M){if(m.kid||(s.k==='seat'||s.k==='mat')&&noSit(m.r))continue;const q=ar.S.find(x=>!x.by&&x.k===s.k&&hy(x.x-s.x,x.z-s.z)<1.7);if(q){q.by=m;m.mate=q;}}return;}
  let b=-1,bd=-1;for(let q=0;q<5;q++){const j=Math.floor(rnd()*ar.P.length);if(j===a.n||j===ar.door||j===ar.gate||ar.C[j]!==ar.C[a.n])continue;const jx=ar.P[j][0]-a.x,jz=ar.P[j][1]-a.z,jl=hy(jx,jz)||1,d=jl*(.5+rnd())*(1+.75*(jx*Math.sin(a.h)+jz*Math.cos(a.h))/jl);if(d>bd){bd=d;b=j;}}
  if(b<0){a.t=1+rnd()*2;return;}a.goal={t:'roam'};a.path=route(ar,a.n,b);a.k=0;a.n=b;if(rnd()<.4)a.off=(rnd()-.5)*2*(ar.wide||.16);}
 // 길 따라 걷기 : 다 왔으면 true
 // 3.1 : 비켜 걷는 쪽은 그 구간을 나설 때 한 번만 정함 (전에는 첫 구간에서 매 장면 지금 자리로 다시 정해서, 닿을 자리가 계속 옆으로 달아나 갈림길 둘레를 뱅글뱅글 돌았음)
 function walk(a,dt){const P=a.path;if(!P||a.k>=P.length)return true;let[tx,tz]=P[a.k];const last=a.k===P.length-1,q=a.k?P[a.k-1]:null;if(a.lgP!==P||a.lgK!==a.k){a.lgP=P;a.lgK=a.k;a.lgX=q?q[0]:a.x;a.lgZ=q?q[1]:a.z;a.lgT=hy(tx-a.x,tz-a.z)/a.sp*1.8+3;}
  if((a.lgT-=dt)<0){a.k++;return last;}   // 어쩌다 막혀 오래 못 가면 다음 구간으로
  if(!(last&&a.goal&&a.goal.t!=='roam')){const ox=a.lgX,oz=a.lgZ,l=hy(tx-ox,tz-oz)||1,nx=-(tz-oz)/l,nz=(tx-ox)/l,mw=Math.min(last?.2:9,P[a.k].w||9,q&&q.w||9),f=Math.max(-mw,Math.min(mw,a.off));tx+=nx*f;tz+=nz*f;}
  const dx=tx-a.x,dz=tz-a.z,d=hy(dx,dz),s=a.sp*dt;if(d<s+.07){a.k++;if(last){a.x=tx;a.z=tz;return true;}return false;}
  a.x+=dx/d*s;a.z+=dz/d*s;a.st+=s;a.mv=1;a.h=turn(a.h,Math.atan2(dx,dz),dt*7);return false;}
 function start(a,s){a.act=s.k;const L=LONG[s.k]||[4,9];a.t=L[0]+rnd()*(L[1]-L[0]);a.hx=s.h;a.seated=s.k==='seat'||s.k==='mat';a.sy=s.Y;a.sx=s.x;a.sz=s.z;}
 function follow(a,dt){const L=a.lead;if(!L||L.gone){a.lead=null;a.n=nearN(a);return false;}
  if(a.mate){const s=a.mate;if(L.act!==s.k&&!(L.spot&&L.goal&&L.goal.t==='spot')){s.by=null;a.mate=null;a.act='';a.seated=false;}else if(L.act===s.k){const dx=s.x-a.x,dz=s.z-a.z,d=hy(dx,dz);if(a.act===s.k)return true;if(d<.1+a.sp*dt){start(a,s);a.t=99;return true;}const v=Math.min(d,1.9*dt);a.x+=dx/d*v;a.z+=dz/d*v;a.st+=v;a.mv=1;a.h=turn(a.h,Math.atan2(dx,dz),dt*7);return true;}}
  let tx,tz;if(a.kid){a.kt=(a.kt||0)-dt;if(a.kt<=0){const rest=L.t>0;a.kt=rest?2.5+rnd()*4:4+rnd()*5;const r=rest?.7+rnd()*.9:.55+rnd()*.35;a.kq=rest?a.kq==null?rnd()*6.28:a.kq+(rnd()-.5)*2.2:(rnd()<.5?1:-1)*(1.5+rnd()*1.1);a.kr=r;a.krs=rest;if(rest){a.kx=Math.sin(a.kq)*r;a.kz=Math.cos(a.kq)*r;}}if(!a.krs){const q=L.h+a.kq;a.kx=Math.sin(q)*a.kr;a.kz=Math.cos(q)*a.kr;}tx=L.x+a.kx;tz=L.z+a.kz;}else{tx=L.x-Math.cos(L.h)*.46*a.side-Math.sin(L.h)*.08;tz=L.z+Math.sin(L.h)*.46*a.side-Math.cos(L.h)*.08;}
  const dx=tx-a.x,dz=tz-a.z,d=hy(dx,dz),stay=!L.mv&&!a.kid&&hy(L.x-a.x,L.z-a.z)<.95,v=stay?0:Math.min(d,Math.min(a.kid?2.2:L.sp*1.6,d*4)*dt);if(d>.05&&!stay){a.x+=dx/d*v;a.z+=dz/d*v;a.st+=v;a.mv=v>dt*.35?1:0;}a.h=turn(a.h,d>.3&&!stay?Math.atan2(dx,dz):L.h,dt*(stay?3:7));a.vis=L.vis;return true;}
 const nearN=a=>{let b=0,d=1e9;a.ar.P.forEach((p,i)=>{const e=hy(p[0]-a.x,p[1]-a.z);if(e<d&&i!==a.ar.door){d=e;b=i;}});return b;};
 function step(a,dt){a.mv=0;a.cool-=dt;const ar=a.ar;if(a.lead&&follow(a,dt))return;
  if(a.act==='sport'&&a.t>0){a.t-=dt;if(a.leave&&a.t>3)a.t=3*rnd();sport(a,dt);if(a.t>0)return;a.t=.01;}
  if(a.t>0){a.t-=dt;if(a.face)a.h=turn(a.h,Math.atan2(a.face.x-a.x,a.face.z-a.z),dt*7);else if(a.hx!=null)a.h=turn(a.h,a.hx,dt*7);if(a.leave&&a.t>1.5&&a.act!=='chat')a.t=1.5*rnd();if(a.t<=0){a.t=0;a.face=null;a.hx=null;a.vis=1;const was=a.act;a.act='';a.seated=false;if(was==='chat')return;if(a.spot){a.spot.by=null;a.spot=null;const p=ar.P[a.n];a.path=[p];a.k=0;a.goal={t:'roam'};return;}decide(a);}return;}
  if(a.act==='wave')a.act='';
  if(!a.path||walk(a,dt)){const g=a.goal;a.path=null;a.goal=null;if(!g){decide(a);return;}
   if(g.t==='spot'&&a.spot){start(a,a.spot);if(a.act==='shop')a.vis=0;return;}
   if(g.t==='gate'||g.t==='door'){leave(a,g.t);return;}
   if(rnd()<(ar.r<4?.62:.24)&&!a.jog){a.t=(ar.r<4?2.5:1)+rnd()*3;a.act='look';a.hx=a.h+(rnd()-.5)*2;return;}decide(a);return;}
  // 만나면 인사하고 이야기
  if(a.cool<0&&!a.jog&&!a.leave){a.cool=3;for(const b of ar.G)if(b!==a&&!b.lead&&b.lead!==a&&b.cool<0&&!b.t&&b.path&&!b.jog&&!b.leave&&hy(b.x-a.x,b.z-a.z)<1.25){if(rnd()<.4){const t=5+rnd()*8;for(const[p,q]of[[a,b],[b,a]]){p.t=t;p.act='chat';p.face=q;p.cool=30+rnd()*50;}}else a.cool=b.cool=12;break;}}
  if(boat&&a.cool<20&&hy(a.x-boat.x,a.z-boat.z)<12&&rnd()<dt*.12){a.t=1.8;a.act='wave';a.face=boat;}}

 // 운동 : 자기 쪽 안에서 뛰다 멈추다 · 공이 오면 그리로 달려감
 const half=(ar,a)=>{if(ar.rect.length<2)return ar.rect[0];const s=ar.S.indexOf(a.spot);return ar.rect[s<2?0:1];};
 function sport(a,dt){const ar=a.ar;a.qt=(a.qt||0)-dt;if(!a.q||a.qt<=0){const R=half(ar,a),w=ar.tf(R[0]+(R[2]-R[0])*rnd(),R[1]+(R[3]-R[1])*rnd());a.q=w;a.qt=.9+rnd()*2.2;}const dx=a.q[0]-a.x,dz=a.q[1]-a.z,d=hy(dx,dz);if(d>.12){const v=Math.min(d,(a.kid?2.5:2.2)*dt);a.x+=dx/d*v;a.z+=dz/d*v;a.st+=v;a.mv=1;a.h=turn(a.h,Math.atan2(dx,dz),dt*9);}else if(ar.ball)a.h=turn(a.h,Math.atan2(ar.ball.x-a.x,ar.ball.z-a.z),dt*6);}
 const balls=new T.InstancedMesh(new T.SphereGeometry(.085,8,6),new T.MeshStandardMaterial({color:'#fffdf2',roughness:.6}),14);balls.count=0;balls.frustumCulled=false;balls.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(balls);let bn=0;
 function ball(ar,dt){const P=ar.G.filter(a=>a.act==='sport');if(P.length<2){ar.ball=null;return;}const two=ar.rect.length>1,y=ar.yf(0,0);let b=ar.ball;
  if(!b||b.u>=1){const f=b?b.to:P[0],L=P.filter(a=>a!==f&&!a.gone&&(!two||half(ar,a)!==half(ar,f))),t=L.length?pick(L):pick(P),R=half(ar,t),w=two?ar.tf(R[0]+(R[2]-R[0])*(.15+.7*rnd()),R[1]+(R[3]-R[1])*(.15+.7*rnd())):[t.x+(rnd()-.5)*.6,t.z+(rnd()-.5)*.6];t.q=w;t.qt=2.2;ar.ball=b={x0:b?b.x1:f.x,z0:b?b.z1:f.z,x1:w[0],z1:w[1],u:0,T:two?1.05+rnd()*.4:.8+rnd()*.8,h:two?1.05:.3,to:t,x:0,z:0};}
  b.u=Math.min(1,b.u+dt/b.T);b.x=b.x0+(b.x1-b.x0)*b.u;b.z=b.z0+(b.z1-b.z0)*b.u;if(bn<14){M4.makeTranslation(b.x,y+.1+(two?.25:0)+Math.sin(b.u*PI)*b.h,b.z);balls.setMatrixAt(bn++,M4);}}

 // ── 4. 드나들기 : 인도로 나가 어느 집·가게로 들어감 · 새로 오는 사람도 길에서 걸어옴 ──
 function someDoor(x,z){let b=null;for(let q=0;q<26;q++){const o=built[Math.floor(rnd()*built.length)];if(!o||o.door==null||!o.doorPt||B[o.k].deco||LAY[o.k]||o.k==='millenniumForest')continue;const d=Math.abs(hy(o.doorPt[0]-x,o.doorPt[1]-z)-34);if(d<34&&(!b||d<b.d))b={d,o};}return b&&b.o;}
 function leave(a,how){const ar=a.ar,W=[a,...(a.with||[]).filter(m=>!m.gone)];if(how==='gate'&&!a.res&&ar.out){const o=someDoor(ar.out.x,ar.out.z),g=Math.floor(rnd()*1e6);if(o)W.forEach((m,i)=>{const r=m.r;gone(m);MV.guest(r,ar.out,o,'집으로',null,W.length>1?i:null,g);});else{a.leave=false;a.until=clock+40;a.n=ar.gate;}return;}
  for(const m of W){const f=m.cb;gone(m);if(f)f();}}
 function family(ar,i,o){const t=rnd(),L=add(ar,someone(ar),i,o);if(t<.1&&L.r.age<60&&!L.r.dog){L.jog=true;L.sp=2.5+rnd()*.5;return L;}
  if(t<.42){const m=add(ar,someone(ar),i,o);m.lead=L;m.side=1;m.x+=.4;L.with=[m];L.off*=.4;if(t<.22){const c=add(ar,someone(ar,true),i,o);c.lead=L;L.with.push(c);}}return L;}
 function come(ar){ar.inc=(ar.inc||0);if(ar.door!=null&&(!ar.out||rnd()<.5)){family(ar,ar.door,{});return;}if(!ar.out)return;const o=someDoor(ar.out.x,ar.out.z);if(!o)return;const n=rnd()<.35?2:1,W=[],g=Math.floor(rnd()*1e6);let k=0;for(let i=0;i<n;i++)W.push(someone(ar));
  W.forEach((r,i)=>{const ok=MV.guest(r,o,ar.out,ar.place+' 가기',()=>{ar.inc--;if(AR.get(ar.key)!==ar||!ar.on)return ar.ids.delete(r.id);const a=add(ar,r,ar.gate,{x:ar.out.x,z:ar.out.z});a.path=[ar.P[ar.gate]];a.goal={t:'roam'};r.in0=a;if(i&&W[0].in0&&!W[0].in0.gone){a.lead=W[0].in0;(a.lead.with||(a.lead.with=[])).push(a);}},n>1?i:null,g);if(ok){ar.inc++;k++;}else ar.ids.delete(r.id);});}
 const HK=[.05,.04,.04,.05,.12,.35,.6,.75,.85,.95,1,1,1,1,1,1,1,1,.95,.8,.6,.4,.2,.1];
 function seed(ar,n){ar.inc=0;for(const r of RES)if(ar.o&&r.at===ar.o&&!r.run&&!r.ag&&r.age>=3&&ar.G.length<n+4)add(ar,r,Math.floor(rnd()*ar.P.length),{});
  while(ar.G.length<n){let i=Math.floor(rnd()*ar.P.length);if(i===ar.door||i===ar.gate)i=ar.S.length?ar.S[0].n:0;const a=family(ar,i,{});if(rnd()<.4){decide(a);if(a.path&&a.goal&&a.goal.t==='spot'){const s=a.spot;a.x=s.x;a.z=s.z;a.path=null;a.goal=null;start(a,s);a.t*=rnd();if(a.act==='shop')a.vis=0;}}}}
 // 공원에 온 주민 (51_moves 가 알려 줌) · 다음 일정이 되면 문까지 걸어 나와서 출발
 function enter(r){const o=r.at;if(!o||o.k==='play'&&r.age<14)return false;const ar=AR.get('o'+o.uid);if(!ar||ar.bad||!ar.on||r.ag||ar.G.length>ar.cap+5||total>(QUAL==='low'?68:QUAL==='mid'?105:150))return false;const p=ar.out||{x:ar.P[ar.gate][0],z:ar.P[ar.gate][1]},a=add(ar,r,ar.gate,{x:p.x,z:p.z});a.path=[ar.P[ar.gate]];a.goal={t:'roam'};
  if(r.grp){const L=ar.G.find(b=>b!==a&&b.res&&b.r.grp===r.grp&&!b.lead);if(L){a.lead=L;(L.with||(L.with=[])).push(a);a.side=L.with.length%2?1:-1;}}return true;}
 function call(r,f){const a=r.ag;if(!a||a.gone){f();return;}a.cb=f;a.leave=true;if(a.lead){const L=a.lead;a.lead=null;a.n=nearN(a);if(L.with)L.with=L.with.filter(m=>m!==a);if(a.mate){a.mate.by=null;a.mate=null;a.act='';a.seated=false;}}if(!a.t)decide(a);}

 // ── 5. 한 장면 ──
 let last=0,popT=0,total=0;
 function draw(a,now,pose){const r=a.r,ar=a.ar;const sc=(r.sc||.6)*LANES.k(a.x,a.z),k=a.res||!a.fade?1:a.fade,H=sc*1.34*k;let ty=ar.yf(a.x,a.z);if(a.seated&&a.sy!=null){ty=a.sy-H*.59+(a.act==='mat'?.12:0);const q=.2;a.x+=(a.sx-a.x)*q;a.z+=(a.sz-a.z)*q;}a.y+=(ty-a.y)*.35;
  let w=0;if(a.seated)w=3;else if(a.mv)w=Math.sin(a.st*6.2)*.6;else if(a.act==='photo'||a.act==='wave')w=4+Math.sin(now*.011+a.ph)*.3;else if(a.act==='stretch')w=4+Math.sin(now*.0026+a.ph)*.5;else if(a.act==='chat')w=(Math.floor(now/1500+a.ph)%3)?0:4+Math.sin(now*.01+a.ph)*.18;
  Q.setFromAxisAngle(up,a.h);M4.compose(V.set(a.x,a.y+(a.mv?Math.abs(Math.cos(a.st*6.2))*.03:0),a.z),Q,S.set(sc*1.04*k,H,sc*1.04*k));pose(r,w,M4);a.status=a.jog&&a.mv?'달리기를 해요':SAY[a.act]||'산책 중이에요';seen.push(a);if(a.res)drawn.push(a);shown++;
  if(r.dog&&!a.seated&&a.gx===undefined){a.gx=a.x;a.gz=a.z;}if(r.dog){const tx=a.x+Math.sin(a.h)*.6-Math.cos(a.h)*.42,tz=a.z+Math.cos(a.h)*.6+Math.sin(a.h)*.42,dx=tx-a.gx,dz=tz-a.gz,d=hy(dx,dz);if(d>3){a.gx=tx;a.gz=tz;}else{a.gx+=dx*.16;a.gz+=dz*.16;}if(d>.08)a.gh=turn(a.gh||0,Math.atan2(dx,dz),.3);dogAt(r,a.gx,ar.yf(a.gx,a.gz),a.gz,a.gh||a.h,a.mv?a.st*.55:0);}}
 function visitors(now,pose){const dt=Math.min(.12,Math.max(0,(now-last)/1000));last=now;clock+=dt;seen.length=0;shown=0;if(now>scanT){scanT=now+2500;if(committedRoad===RI&&!townTask)scan();}
  boat=typeof grow270!=='undefined'?grow270.stats().boat:null;const C=controls.target,cap=QUAL==='low'?60:QUAL==='mid'?92:130,h=(gameMin/60)%24,k=(HK[Math.floor(h)]||.5)*(WEATHER.rain?.25:1),L=[];
  for(const ar of AR.values()){if(ar.bad)continue;const d=hy(ar.x-C.x,ar.z-C.z)-ar.r;if(d<120)L.push([d,ar]);else if(ar.on&&d>165)clear(ar);}L.sort((a,b)=>a[0]-b[0]);let left=cap;total=0;bn=0;const pop=now>popT;if(pop)popT=now+900;
  for(const[d,ar]of L){const n=Math.max(0,Math.min(left,Math.round(ar.big?ar.cap*k:d<75?ar.cap*.6*k:0)));if(!ar.on){if(left<=0)continue;ar.on=true;seed(ar,n);}
   for(const a of ar.G.slice())if(!a.gone)step(a,dt);
   if(pop&&(ar.big||n>0||ar.G.length)){const m=ar.G.length+(ar.inc||0);if(m<n&&rnd()<(ar.big?.6:.25))come(ar);else if(m>n+3){const a=ar.G.find(a=>!a.res&&!a.lead&&!a.leave);if(a&&rnd()<.35){a.leave=true;if(!a.t&&a.path&&a.goal&&a.goal.t==='roam')a.path=null;}}}
   if(left>-24)for(const a of ar.G){if(!a.vis||hy(a.x-C.x,a.z-C.z)>125)continue;draw(a,now,pose);}if(ar.rect)ball(ar,dt);left-=ar.G.length;total+=ar.G.length;}
  if(balls.count||bn){balls.count=bn;balls.instanceMatrix.needsUpdate=true;}}
 // 주민 명단이 새로 짜이면 (건물을 짓거나 날이 바뀜) 안에 있던 주민을 새 명단에 이어 줌
 function remap(){for(const ar of AR.values())for(const a of ar.G.slice()){if(!a.res)continue;const r=RES_ID.get(a.r.id);a.cb=null;if(!r||r.run||ar.o&&r.at!==ar.o){a.res=false;ar.ids.add(a.r.id);gone(a);if(r)r.ag=null;continue;}a.r=a.person=r;r.ag=a;a.leave=false;}}
 const say=a=>a.act==='seat'?'벤치에 앉아 쉬는 중':a.act==='mat'?'앉아서 쉬는 중':a.act==='chat'?'이야기 나누는 중':a.act==='photo'?'사진 찍는 중':a.act==='stretch'?'기지개 켜는 중':a.act==='look'?'구경하는 중':a.act==='sport'?'운동하는 중':'거니는 중';
 return{LAY,visitors,enter,call,say,remap,seen:()=>seen,has:o=>!!o&&AR.has('o'+o.uid),AR,stats:()=>({areas:AR.size,shown,G:[...AR.values()].map(a=>[a.key,a.G.length,a.on,!!a.out])})};
})();
