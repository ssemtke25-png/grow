// GROW 2.6.7 — Hominji terrain-following promenade and buildable park modules.
// 2.9.8 : 메뉴의 「물가 산책로」 — 호수·연못·강가 어디든 누르면 물가를 따라 같은 산책로가 놓임 (WALKS · 저장 칸 shw)
const growWaterfront267=(()=>{
 const T=THREE,root=new T.Group();root.name='Hominji waterfront';scene.add(root);
 const defs={shoreWalk:{cat:'fun',also:'water',n:'수변 산책 데크',ic:'🌿',w:3,d:2,svc:8,deco:1,lv:0,noPlate:1,info:'나무 산책로 · 안전난간 · 야간 조명'},
 shorePavilion:{cat:'fun',also:'water',n:'물빛 쉼터',ic:'🏡',w:4,d:3,svc:12,deco:1,lv:0,noPlate:1,info:'호숫가 그늘 쉼터 · 벤치 · 야간 조명'},
 shoreView:{cat:'fun',also:'water',n:'호수 전망대',ic:'🔭',w:4,d:3,svc:12,deco:1,lv:0,noPlate:1,info:'넓은 전망 데크 · 안전난간 · 야간 조명'}};
 Object.assign(B,defs);for(const k in defs)SVC_KIND[k]='쉼터';
 B.shoreRing={cat:'water',also:'fun',tool:'shore',n:'물가 산책로',ic:'🌿',img:'data/game/mini/shore.jpg',info:'호수·연못·강가를 누르면 물가를 따라 놓여요'};
 {const K=Object.keys(B),L=K.slice(K.indexOf('waterX')+1).filter(k=>k!=='shoreRing').map(k=>[k,B[k]]);for(const[k]of L)delete B[k];for(const[k,v]of L)B[k]=v;}   // 메뉴 차례 : 메우기 다음
 const glow=growGlowMaterial('#ffe1a5','park'), cache=new Map();
 const stone='#e3d0ad',wood='#a47f61',rail='#536e6b',cream='#f9e6bc';
 const cube=new T.BoxGeometry(1,1,1),cylGeo=new T.CylinderGeometry(1,1,1,8),orb=new T.SphereGeometry(1,10,7);
 const mesh=(g,geo,m,x,y,z,sx,sy,sz)=>{const a=new T.Mesh(geo,typeof m==='string'?M(m):m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);g.add(a);return a;};
 const b=(g,c,x,y,z,w,h,d)=>mesh(g,cube,c,x,y,z,w,h,d);
 function warmLamp(g,x,z,y=0){mesh(g,cylGeo,rail,x,y+.85,z,.07,1.6,.07);b(g,cream,x,y+1.68,z,.29,.09,.29);b(g,glow,x,y+1.84,z,.21,.22,.21);b(g,rail,x,y+1.99,z,.32,.085,.32);}
 function bench(g,x,y,z){b(g,wood,x,y+.46,z,1.7,.11,.49);b(g,wood,x,y+.72,z-.20,1.7,.36,.09);for(const a of [-.65,.65])b(g,rail,x+a,y+.24,z,.11,.42,.37);}
 function model(k){if(cache.has(k))return cache.get(k).clone(true);const g=new T.Group(),w=B[k].w*CS,d=B[k].d*CS;
 b(g,stone,0,.10,0,w-.12,.20,d-.12);b(g,wood,0,.24,0,w-.44,.12,d-.44);
 for(let x=-w/2+.30;x<w/2-.2;x+=.48)b(g,'#ad7950',x,.309,0,.025,.012,d-.5);
 for(let x=-w/2+.35;x<=w/2-.3;x+=.92)b(g,rail,x,.72,-d/2+.30,.11,.89,.11);
 for(const y of [.64,1.09])b(g,rail,0,y,-d/2+.30,w-.55,.075,.08);
 for(const x of [-w/2+.43,w/2-.43]){warmLamp(g,x,-d/2+.65,.30);if(k!=='shoreWalk')bench(g,x*.57,.31,-d/2+1.35);}
 if(k==='shorePavilion'){for(const x of [-1.65,1.65])for(const z of [-1.55,.75])b(g,wood,x,1.52,z,.19,2.42,.19);b(g,'#8fb5b3',0,2.85,-.4,4.25,.22,3.3);b(g,cream,0,2.69,-.4,4.45,.13,3.5);b(g,glow,0,2.58,-.4,1.5,.075,.11);}
 if(k==='shoreView'){const q=mesh(g,cylGeo,rail,0,.84,-.9,.09,1.0,.09);const t=b(g,'#8bb4be',0,1.48,-.9,.52,.33,.9);t.rotation.x=-.18;b(g,cream,0,.34,-.9,1.1,.07,1.1);}
 mergeModel(g);g.userData.native222=k;cache.set(k,g);return g.clone(true);}
 for(const k in defs)MAKE[k]=()=>model(k);
 const pTex=typeof RTEX!=='undefined'&&RTEX.on?RTEX.tex('plank'):null,pMat=new T.MeshStandardMaterial({color:pTex?'#f3ddc2':wood,map:pTex,side:T.DoubleSide,roughness:.86,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const eMat=new T.MeshStandardMaterial({color:stone,side:T.DoubleSide,roughness:.88,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const railMat=M(rail), poleMat=M('#5b7671'), reflectorMat=new T.MeshBasicMaterial({map:growLampTex,color:'#ffd7a0',transparent:true,depthWrite:false,opacity:0,side:T.DoubleSide});
 const capMat=new T.MeshStandardMaterial({color:'#fff1cd',emissive:'#ffcf87',emissiveIntensity:0}),edgeLight=new T.MeshStandardMaterial({color:'#ead2a1',emissive:'#ffbb65',emissiveIntensity:0,roughness:.8});
 const poolMat=new T.MeshBasicMaterial({map:growLampTex,color:'#ffd99d',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});let poolMesh=null;
 let segments=[],seats=[],bins=new Map(),lastSig='',ready=false,base=false,WALKS=[],wid=0,reflector=null,placed=0,lanterns=0,stats={},lotus=[];
 const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z), lerp=(p,q,t)=>({x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t});
 function contour(){const poly=water.polys[2];if(!poly||poly.length<12)return[];let p=poly.map(([u,v])=>{const[x,z]=fromPix(u,v);return{x,z};});
 if(dist(p[0],p[p.length-1])<.01)p.pop();const area=p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-a.z*b.x;},0);if(area<0)p.reverse();
 // Two corner-cutting passes, followed by uniform distance sampling.
 for(let q=0;q<2;q++){const a=[];for(let i=0;i<p.length;i++){const x=p[i],y=p[(i+1)%p.length];a.push(lerp(x,y,.25),lerp(x,y,.75));}p=a;}
 const out=[];let carry=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=dist(a,b);if(!l)continue;for(let s=carry;s<l;s+=1.65)out.push(lerp(a,b,s/l));carry=(carry-l)%1.65;if(carry<0)carry+=1.65;}
 return out.map((p,i)=>{const a=out[(i+out.length-2)%out.length],b=out[(i+2)%out.length],l=dist(a,b)||1;return {...p,nx:(b.z-a.z)/l,nz:-(b.x-a.x)/l};});}
 const even=(p,closed)=>{const out=[],n=p.length,m=closed?n:n-1;let carry=0;for(let i=0;i<m;i++){const a=p[i],b=p[(i+1)%n],l=dist(a,b);if(!l)continue;for(let s=carry;s<l;s+=1.65)out.push(lerp(a,b,s/l));carry=(carry-l)%1.65;if(carry<0)carry+=1.65;}return out;};
 // 누른 곳에서 가까운 물가를 따라감 : 물 칸의 테두리를 한 줄로 이어 부드럽게 · 한 바퀴가 너무 길거나(강·바다) 끊기면 누른 곳 둘레 1.5km 쯤만
 function trace(x0,z0){let w=null,wd=1e9;for(let a=-16;a<=16;a++)for(let b=-16;b<=16;b++){const d=a*a+b*b;if(d<wd&&d<=256&&isWater(x0+a,z0+b)){wd=d;w=[x0+a,z0+b];}}if(!w)return null;
  const H=84,n=H*2+1,ox=Math.round(w[0])-H,oz=Math.round(w[1])-H,G=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=ox+i+.5,z=oz+j+.5;G[j*n+i]=Math.abs(x)>HX-3||Math.abs(z)>HZ-3?2:isWater(x,z)?1:0;}
  const at=(i,j)=>i<0||j<0||i>=n||j>=n?2:G[j*n+i],nx=new Map(),pv=new Map(),V=(i,j)=>j*(n+1)+i,E=[];const add=(a,b,c,d)=>{const p=V(a,b),q=V(c,d);E.push([p,q]);(nx.get(p)||nx.set(p,[]).get(p)).push(q);(pv.get(q)||pv.set(q,[]).get(q)).push(p);};
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(at(i,j)===1){if(!at(i,j-1))add(i,j,i+1,j);if(!at(i+1,j))add(i+1,j,i+1,j+1);if(!at(i,j+1))add(i+1,j+1,i,j+1);if(!at(i-1,j))add(i,j+1,i,j);}
  if(!E.length)return null;const P=v=>({x:ox+v%(n+1),z:oz+Math.floor(v/(n+1))}),c0={x:x0,z:z0};let s=null,sd=1e9;for(const[p]of E){const d=dist(P(p),c0);if(d<sd){sd=d;s=p;}}
  const go=(M,v)=>{const L=[],used=new Set();let c=v,last=null;for(;;){const o=(M.get(c)||[]).filter(q=>!used.has(c+'>'+q));if(!o.length)break;let q=o[0];if(o.length>1&&last!==null){const a=P(last),b=P(c);q=o.sort((u,v)=>{const t=k=>{const e=P(k);return (b.x-a.x)*(e.z-b.z)-(b.z-a.z)*(e.x-b.x);};return t(v)-t(u);})[0];}used.add(c+'>'+q);if(q===v)return{L,closed:true};L.push(q);last=c;c=q;if(L.length>4000)break;}return{L,closed:false};};
  const f=go(nx,s);let p,closed=f.closed;if(closed)p=[s,...f.L];else p=[...go(pv,s).L.reverse(),s,...f.L];p=p.map(P);if(closed&&p.length<18)return null;
  const R=p.length>60?4:2;for(let q=0;q<4;q++){const m=p.length;p=p.map((c,i)=>{if(!closed&&(i<R||i>=m-R))return c;let x=0,z=0;for(let k=-R;k<=R;k++){const e=p[(i+k+m)%m];x+=e.x;z+=e.z;}return{x:x/(2*R+1),z:z/(2*R+1)};});}
  const LEN=p.reduce((a,c,i)=>i?a+dist(c,p[i-1]):0,0);if(!closed||LEN>560){let k=0,b=1e9;p.forEach((c,i)=>{const d=dist(c,c0);if(d<b){b=d;k=i;}});const m=p.length,half=t=>{const L=[];let l=0,i=k;while(l<78){const j=i+t;if(!closed&&(j<0||j>=m)||L.length>=m/2-2)break;const a=p[(i+m)%m],c=p[(j+m)%m];l+=dist(a,c);L.push(c);i=j;}return L;};p=[...half(-1).reverse(),p[k],...half(1)];closed=false;}
  let out=even(p,closed);if(out.length<8)return null;const dir=o=>o.map((c,i)=>{const m=o.length,a=closed?o[(i+m-2)%m]:o[Math.max(0,i-2)],b=closed?o[(i+2)%m]:o[Math.min(m-1,i+2)],l=dist(a,b)||1;return{...c,nx:(b.z-a.z)/l,nz:-(b.x-a.x)/l};});
  let q=dir(out),v=0;for(const c of q)v+=(isWater(c.x-c.nx*2,c.z-c.nz*2)?1:0)-(isWater(c.x+c.nx*2,c.z+c.nz*2)?1:0);if(v<0)q=dir(out.reverse());return{pts:q,closed};}
 function free(x,z){const k=key(...cellOf(x,z));return !isWater(x,z)&&!occ.has(k)&&!roads.has(k)&&!nearDocheong(x,z);}
 function safe(p,w=2.12){return [-w,0,w].every(d=>free(p.x+p.nx*d,p.z+p.nz*d));}
 // 나무 데크라 물 위로 조금 걸치는 것은 괜찮음 · 건물·길·청사 마당은 안 됨
 const open2=(p,w=2.12)=>!isWater(p.x,p.z)&&[-w,-w/2,0,w/2,w].every(d=>{const x=p.x+p.nx*d,z=p.z+p.nz*d,k=key(...cellOf(x,z));return !occ.has(k)&&!roads.has(k)&&!nearDocheong(x,z);});
 function route(points,closed=true){
 // Pick a smooth route through several possible shore setbacks. Missing sections are kept open,
 // never bridged with a path through an occupied lot or road.
 const offsets=[4.5,5.1,5.7,6.8,7.9,9,10.1,11.2,12.3,13.4,14.5,15.6,16.7];
 const sets=points.map(p=>offsets.map((off,j)=>{const q={x:p.x+p.nx*off,z:p.z+p.nz*off,nx:p.nx,nz:p.nz,shore:p,j};return safe(q)?q:null;}).filter(Boolean).concat([null]));
 const can=(a,b)=>{if(!a||!b||dist(a,b)>4.4||Math.abs(ground(a)-ground(b))>1.05)return false;const p={...lerp(a,b,.5),nx:(a.nx+b.nx)/2,nz:(a.nz+b.nz)/2};return safe(p);};
 let prev=sets[0].map(q=>q?q.j*.25:14),back=[];
 for(let i=1;i<sets.length;i++){const cur=[],parents=[];for(const q of sets[i]){let best=Infinity,k=0;sets[i-1].forEach((p,j)=>{const cost=prev[j]+(q?q.j*.25:14)+(can(p,q)?Math.abs(p.j-q.j)*.8+dist(p,q)*.18:18);if(cost<best){best=cost;k=j;}});cur.push(best);parents.push(k);}back.push(parents);prev=cur;}
 let k=prev.indexOf(Math.min(...prev)),nodes=[];for(let i=sets.length-1;i>=0;i--){nodes[i]=sets[i][k];if(i)k=back[i-1][k];}if(!closed)nodes.push(null);return nodes;
 }
 // 이어진 토막마다 : 접힌 데를 펴고(막힌 곳으로는 안 감) → 점 사이를 고르게 → 방향 다시
 function relax(nodes){const n=nodes.length,link=(a,c)=>a&&c&&dist(a,c)<=4.8&&Math.abs(ground(a)-ground(c))<=1.05,R=[];let st=0;while(st<n&&link(nodes[(st+n-1)%n],nodes[st]))st++;const loop=st===n,seq=loop?nodes:nodes.slice(st).concat(nodes.slice(0,st));let cur=[];if(loop)R.push(seq.slice());else{seq.forEach((p,i)=>{if(p&&cur.length&&!link(cur[cur.length-1],p)){R.push(cur);cur=[];}if(p)cur.push(p);else if(cur.length){R.push(cur);cur=[];}});if(cur.length)R.push(cur);}
  const out=[];for(let L of R){if(L.length<5)continue;const nrm=(L,i)=>{const m=L.length,a=loop?L[(i+m-1)%m]:L[Math.max(0,i-1)],b=loop?L[(i+1)%m]:L[Math.min(m-1,i+1)],l=dist(a,b)||1;return{nx:(b.z-a.z)/l,nz:-(b.x-a.x)/l};};
   for(let q=0;q<26;q++){const m=L.length;L=L.map((c,i)=>{if(!loop&&(i<1||i>m-2))return c;const a=L[(i+m-1)%m],b=L[(i+1)%m],t={...c,x:c.x*.4+(a.x+b.x)*.3,z:c.z*.4+(a.z+b.z)*.3,...nrm(L,i)};return open2(t,2.3)&&safe(t,1.3)?t:c;});}
   const E=even(L,loop).map(p=>{let b=L[0],d=1e9;for(const c of L){const e=dist(c,p);if(e<d){d=e;b=c;}}return{...p,shore:b.shore,j:b.j};});if(!loop)E.push(L[L.length-1]);E.forEach((p,i)=>Object.assign(p,nrm(E,i)));out.push(...E);if(!loop)out.push(null);}
  return out;}
 function ground(p){return groundAt(p.x,p.z);}
 function makeSurface(P,material){if(!P.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(P.uv)g.setAttribute('uv',new T.Float32BufferAttribute(P.uv,2));g.computeVertexNormals();const m=new T.Mesh(g,material);m.receiveShadow=true;root.add(m);}
 function edge(p,d,y=.14){const x=p.x+p.nx*d,z=p.z+p.nz*d,h=groundAt(x,z);return [x,(isWater(x,z)?Math.max(h,ground(p)):h)+y,z];}
 function strip(P,a,c,w,y,t=0){const l=dist(a,c),v0=t/1.5,v1=(t+l)/1.5,N=4;if(!P.uv)P.uv=[];for(let k=0;k<N;k++){const u=-w+2*w*k/N,e=-w+2*w*(k+1)/N,p=edge(a,u,y),q=edge(a,e,y),r=edge(c,u,y),s=edge(c,e,y);P.push(...p,...r,...q,...q,...r,...s);const U=u/2+.5,V=e/2+.5;P.uv.push(U,v0,U,v1,V,v0,V,v0,U,v1,V,v1);}}
 const rim=(P,a,c,i,o,y)=>{for(const e of[-1,1]){const u=e<0?-o:i,v=e<0?-i:o,p=edge(a,u,y),q=edge(a,v,y),r=edge(c,u,y),s=edge(c,v,y);P.push(...p,...r,...q,...q,...r,...s);}};
 function batch(geo,mat,L){if(!L.length){geo.dispose();return null;}const m=new T.InstancedMesh(geo,mat,L.length),o=new T.Object3D();for(let i=0;i<L.length;i++){const a=L[i];o.position.set(...a.p);o.scale.set(...a.s);o.quaternion.identity();if(a.q)o.quaternion.copy(a.q);else if(a.rot)o.rotation.y=a.rot;o.updateMatrix();m.setMatrixAt(i,o.matrix);}m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere?.();root.add(m);return m;}
 const beam=(a,b,w,h)=>{const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);return {p:a.map((x,i)=>(x+b[i])/2),s:[w,h,v.length()],q:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),v.normalize())};};
 function placeFacilities(points){const choices=['shorePavilion','shoreView','shoreWalk'];for(let s=0;s<choices.length;s++){const k=choices[s];for(let n=0;n<points.length;n++){const j=(Math.floor(points.length*(s+.15)/3)+n)%points.length,p=points[j],x=p.x+p.nx*13,z=p.z+p.nz*13,rot=Math.abs(p.nx)>Math.abs(p.nz)?(p.nx>0?1:3):(p.nz>0?0:2),[i0,j0]=anchorFor(k,x,z,rot);if(check(k,i0,j0,rot).bad)continue;if(Math.abs(groundAt(x,z)-groundAt(p.x,p.z))>2)continue;addBuilt(k,i0,j0,rot,false);placed++;break;}}}
 function rebuild(){
 for(const m of [...root.children]){root.remove(m);m.geometry?.dispose();}reflector=null;segments=[];seats=[];bins=new Map();lanterns=0;
 const points=base?contour():[],SRC=[];if(base)SRC.push({nodes:relax(route(points))});for(const w of WALKS)SRC.push(w);const nodes=SRC.flatMap(s=>s.nodes),P=[],E=[],posts=[],bars=[],poles=[],heads=[],tops=[],rests=[],ref=[],pools=[],trunks=[],leaves=[],flowers=[],flowers2=[],shrubs=[],edgeLegs=[],edgeBars=[];
 const G5=typeof GREEN520!=='undefined'&&GREEN520,NT=[],TE=[],LO=[],AN=(x,z)=>Math.atan2(-z,x);
 let run=0,len=0,links=0;for(const W0 of SRC){run=0;const nodes=W0.nodes,l0=len;for(let i=0;i<nodes.length;i++){const a=nodes[i],c=nodes[(i+1)%nodes.length];if(!a||!c||dist(a,c)>4.8||Math.abs(ground(a)-ground(c))>1.05){run=0;continue;}
 const mid={...lerp(a,c,.5),nx:(a.nx+c.nx)/2,nz:(a.nz+c.nz)/2};if(!open2(mid)){run=0;continue;}
 const l=dist(a,c);len+=l;segments.push([a,c]);const bk=key(...cellOf(mid.x,mid.z));for(let di=-2;di<=2;di++)for(let dj=-2;dj<=2;dj++){const [bi,bj]=cellOf(mid.x,mid.z),k=key(bi+di,bj+dj);if(!bins.has(k))bins.set(k,[]);bins.get(k).push([a,c,W0]);}
 rim(E,a,c,1.82,2.04,.16);strip(P,a,c,1.85,.15,len);
 if(G5){   // 5.2.0 : 새 난간·등·의자·꽃상자·나무 · 물가에는 갈대와 연꽃
  const p=edge(a,-1.89,.15),q=edge(c,-1.89,.15),L1=Math.hypot(q[0]-p[0],q[2]-p[2])||1;NT.push(['wfRail',(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,AN(q[0]-p[0],q[2]-p[2]),1,1,L1/2,(q[1]-p[1])/L1]);
  const wt=(d,h,m)=>{const x=a.x+a.nx*d,z=a.z+a.nz*d;return free(x,z)&&free(x+a.nx*.8,z+a.nz*.8)&&free(x-a.nz*.7,z+a.nx*.7)&&!nodes.some(p=>p&&dist(p,{x,z})<m)?[x,groundAt(x,z)+h,z]:null;},R=n=>((run*7919+n*104729)%997)/997;
  if(run%7===2){const[x,y,z]=edge(a,1.80,.14),g=AN(-a.nx,-a.nz);NT.push(['wfLamp',x,y,z,g,.84]);heads.push({p:[x-a.nx*.336,y+2.13,z-a.nz*.336],s:[.155,.17,.155]});lanterns++;pools.push({p:edge(a,.48,.177),s:[2.5,1,3.8],rot:Math.atan2(-a.nz,a.nx)});
   const q=a.shore,rx=q.x-q.nx*4.7,rz=q.z-q.nz*4.7;if([2.5,4.7,6.9].every(d=>isWater(q.x-q.nx*d,q.z-q.nz*d)))ref.push({p:[rx,groundAt(rx,rz)+.07,rz],s:[1.05,1,4.1],rot:Math.atan2(q.nx,q.nz)});}
  if(run%11===5){const[x,y,z]=edge(a,1.45,.14);NT.push(['wfBench',x,y-.02,z,Math.atan2(-a.nx,-a.nz),.8]);seats.push({x,z,y:y+.425,nx:a.nx,nz:a.nz});}
  if(run%7===5){const t=wt(3.25,-.03,2.7);if(t)TE.push([['trWillow','trCherry','trMaple','trCherry','trOak'][Math.floor(run/7)%5],...t,R(1)*6.28,.78+R(2)*.24]);}
  if(run%14===8||run%14===2){const t=wt(2.55,-.01,2.3);if(t)NT.push([run%14===8?'wfPlant':'fsBush',...t,Math.atan2(a.nx,a.nz),run%14===8?1:.85]);}
  if(run%7===0){const t=wt(2.5,-.01,2.25);if(t)NT.push(['fsFlower',...t,R(3)*6.28,1.35]);}
  const h=a.shore,wa=(d,e)=>{const x=h.x-h.nx*d-h.nz*e,z=h.z-h.nz*d+h.nx*e;return isWater(x,z)&&isWater(x-h.nx,z-h.nz)?[x,groundAt(x,z)+.02,z]:null;};if(run%4===1){const t=wa(.75+R(4)*.5,R(5)-.5);if(t)NT.push(['wfReed',...t,R(6)*6.28,.8+R(7)*.45]);}if(run%23===9||run%23===11){const t=wa(2.6+R(8)*1.2,R(9)-.5);if(t)LO.push(['wfLotus',...t,R(10)*6.28,1.1+R(11)*.4]);}
  run++;continue;}
 if(run%2===0){const p=edge(a,-1.89,.62);posts.push({p,s:[.10,.95,.10]});}
 for(const h of [.57,.99])bars.push(beam(edge(a,-1.89,h),edge(c,-1.89,h),.075,.075));edgeBars.push(beam(edge(a,-1.89,.995),edge(c,-1.89,.995),.085,.065));
 if(run%5===2){const p=edge(a,1.84,.14),[x,y,z]=p;poles.push({p:[x,y+.82,z],s:[.075,1.64,.075]});heads.push({p:[x,y+1.74,z],s:[.34,.31,.34]});tops.push({p:[x,y+1.93,z],s:[.43,.09,.43]});lanterns++;const q0=edge(a,.48,.177);pools.push({p:q0,s:[2.5,1,3.8],rot:Math.atan2(-a.nz,a.nx)});
 // A translucent vertical-color reflection strip lying directly on water, no mirror render.
 const q=a.shore,rx=q.x-q.nx*4.7,rz=q.z-q.nz*4.7;if([2.5,4.7,6.9].every(d=>isWater(q.x-q.nx*d,q.z-q.nz*d)))ref.push({p:[rx,groundAt(rx,rz)+.07,rz],s:[1.05,1,4.1],rot:Math.atan2(q.nx,q.nz)});}
 if(run%11===5){const p=edge(a,1.45,.14),[x,y,z]=p,ang=Math.atan2(a.nz,-a.nx);rests.push({p:[x,y+.36,z],s:[1.25,.09,.46],rot:ang},{p:[x+a.nx*.24,y+.66,z+a.nz*.24],s:[1.25,.34,.07],rot:ang});for(const e of[-.48,.48])edgeLegs.push({p:[x+a.nz*e,y+.17,z-a.nx*e],s:[.08,.34,.40],rot:ang});seats.push({x,z,y:y+.425,nx:a.nx,nz:a.nz});}
 if(run%5===1){const x=a.x+a.nx*3.15,z=a.z+a.nz*3.15,y=groundAt(x,z);if(free(x,z)&&free(x+a.nx*.8,z+a.nz*.8)&&free(x-a.nz*.7,z+a.nx*.7)&&!nodes.some(p=>p&&dist(p,{x,z})<2.5)){trunks.push({p:[x,y+.63,z],s:[.12,1.26,.12]});const h=1.1+(i%4)*.14;const e=h/1.1;leaves.push({p:[x,y+1.62,z],s:[1.0*e,.86*e,1.0*e]},{p:[x+.52*e,y+1.44,z-.26],s:[.62*e,.54*e,.62*e]},{p:[x-.50*e,y+1.50,z+.30],s:[.66*e,.58*e,.66*e]},{p:[x-.05,y+2.22*e,z+.05],s:[.62*e,.56*e,.62*e]});}}
 if(run%5===3){const x=a.x+a.nx*2.55,z=a.z+a.nz*2.55,y=groundAt(x,z);if(free(x,z)){shrubs.push({p:[x,y+.15,z],s:[.62,.26,.62]});for(let f=0;f<6;f++)(run%2?flowers:flowers2).push({p:[x+Math.sin(f*1.05+run)*.40,y+.33+(f%2)*.06,z+Math.cos(f*1.05+run)*.40],s:[.12,.10,.12]});}}
 run++;}W0.len=len-l0;}
 // Short branches from the new amenity lots to the nearest safe path segment.
 for(const o of built){if(!defs[o.k])continue;const [w,d]=dims(o.k,o.rot),x=o.g.position.x,z=o.g.position.z;
 const ordered=nodes.filter(Boolean).sort((a,c)=>dist(a,{x,z})-dist(c,{x,z}));
 for(const p of ordered.slice(0,12)){const dx=p.x-x,dz=p.z-z,t=Math.min((w*CS/2)/Math.max(.001,Math.abs(dx)),(d*CS/2)/Math.max(.001,Math.abs(dz))),a={x:x+dx*t,z:z+dz*t},l=dist(a,p);if(l>11||l<.1)continue;
 const nx=(p.z-a.z)/l,nz=-(p.x-a.x)/l,parts=[];let ok=true;
 for(let j=0;j<=Math.ceil(l);j++){const q={...lerp(a,p,j/Math.ceil(l)),nx,nz};if(![-.68,0,.68].every(h=>{const X=q.x+nx*h,Z=q.z+nz*h,k=key(...cellOf(X,Z));return !isWater(X,Z)&&!roads.has(k)&&(!occ.has(k)||occ.get(k)===o);})){ok=false;break;}parts.push(q);}
 if(!ok)continue;for(let j=1;j<parts.length;j++){rim(E,parts[j-1],parts[j],.62,.82,.16);strip(P,parts[j-1],parts[j],.65,.15,j);}links++;break;}}
 makeSurface(E,eMat);makeSurface(P,pMat);batch(new T.BoxGeometry(1,1,1),railMat,posts.concat(bars));batch(new T.CylinderGeometry(1,1,1,7),poleMat,poles);batch(new T.BoxGeometry(1,1,1),capMat,heads);batch(new T.BoxGeometry(1,1,1),railMat,tops);batch(new T.BoxGeometry(1,1,1),M(wood),rests);batch(new T.BoxGeometry(1,1,1),edgeLight,edgeBars);batch(new T.CylinderGeometry(1,1,1,6),M('#9e7c56'),trunks);batch(new T.SphereGeometry(1,9,6),M('#7eaa76'),leaves);batch(new T.SphereGeometry(1,7,5),M('#f29a9a'),flowers);batch(new T.SphereGeometry(1,7,5),M('#fff0b8'),flowers2);batch(new T.SphereGeometry(1,8,5),M('#6f9f62'),shrubs);batch(new T.BoxGeometry(1,1,1),railMat,edgeLegs);
 lotus=[];if(G5){for(const m of[...G5.bags(NT,'nat'),...G5.bags(TE,'tree')])root.add(m);lotus=G5.bags(LO,'nat');for(const m of lotus){m.castShadow=false;root.add(m);}}
 poolMesh=batch(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),poolMat,pools);if(poolMesh){poolMesh.visible=false;poolMesh.renderOrder=3;}
 reflector=batch(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),reflectorMat,ref);if(reflector){reflector.visible=false;reflector.renderOrder=3;}
 stats={segments:segments.length,length:Math.round(len),lanterns,reflections:ref.length,placed,links,draws:root.children.length,shorePoints:points.length};
 lastSig=signature();
 }
 function init(){if(base)return;ready=base=true;const points=contour();placeFacilities(points);rebuild();}
 function walkHeight(x,z){const b=bins.get(key(...cellOf(x,z)));if(!b)return -Infinity;for(const [a,c] of b){const dx=c.x-a.x,dz=c.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-a.x-dx*t,z-a.z-dz*t )<1.97)return (isWater(x,z)?Math.max(groundAt(x,z),ground(a)+(ground(c)-ground(a))*t):groundAt(x,z))+.16;}return -Infinity;}
 function signature(){let h=2166136261;if(base)for(let i=-55;i<=15;i++)for(let j=55;j<=105;j++){const k=key(i,j),r=roads.get(k),o=occ.get(k);if(r||o||UW.has(k))h=Math.imul(h^(i*1009+j*17+(r?.id||0)*7+(o?.uid||0)*13+(UW.has(k)?1:0)),16777619);}return h;}
 const wSig=w=>{let h=2166136261;for(const k of w.cells){const r=roads.get(k),o=occ.get(k);if(r||o||UW.has(k))h=Math.imul(h^((r?r.id:0)*7+(o?o.uid:0)*13+(UW.has(k)?1:0)+k.length),16777619);h=Math.imul(h^3,16777619);}return h;};
 function lay(w){const t=trace(w.x,w.z);w.pts=t?t.pts:[];w.closed=!!t&&t.closed;w.nodes=t?relax(route(t.pts,t.closed)):[];w.cells=new Set();for(const p of w.pts)for(let d=-2;d<=18;d+=2)w.cells.add(key(...cellOf(p.x+p.nx*d,p.z+p.nz*d)));w.sig=wSig(w);return w;}
 const runLen=N=>{let l=0;for(let i=0;i<N.length;i++){const a=N[i],c=N[(i+1)%N.length];if(a&&c&&dist(a,c)<=4.8&&Math.abs(ground(a)-ground(c))<=1.05)l+=dist(a,c);}return l;};
 // 놓을 수 있는지 보고 (hover) · 놓기 · 허물기 · 저장
 function plan(x,z){const w=lay({x,z});if(!w.pts.length)return{bad:'호수나 강가를 눌러 주세요'};const l=runLen(w.nodes);if(l<12)return{bad:'물가에 길을 놓을 빈 땅이 모자라요',w};let near=0,all=0;for(const p of w.nodes){if(!p)continue;all++;if(Number.isFinite(walkHeight(p.x,p.z)))near++;}if(near>all*.3)return{bad:'이미 산책로가 있는 물가예요',w};return{w,len:l};}
 function add(x,z,id){const r=plan(x,z);if(r.bad)return r;r.w.id=id||++wid;wid=Math.max(wid,r.w.id);WALKS.push(r.w);ready=true;rebuild();return r;}
 function remove(id){const i=WALKS.findIndex(w=>w.id===id);if(i<0)return null;const[w]=WALKS.splice(i,1);rebuild();return w;}
 const saveW=()=>WALKS.length?WALKS.map(w=>[+w.x.toFixed(1),+w.z.toFixed(1)]):undefined;
 function loadW(L){if(!Array.isArray(L))return;WALKS=[];for(const q of L.slice(0,60))if(Array.isArray(q)&&Number.isFinite(q[0])&&Number.isFinite(q[1]))WALKS.push(lay({x:q[0],z:q[1],id:++wid}));if(WALKS.length){ready=true;rebuild();}}
 function hit(x,z){for(const[a,c,w]of bins.get(key(...cellOf(x,z)))||[]){const dx=c.x-a.x,dz=c.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<2.1)return w;}return null;}
 {const _s=showInfo;showInfo=function(s){if(!s||!s.shore){_s(s);return;}sel=s;const w=s.shore;info.style.display='block';info.classList.remove('wide');if(!mode)paint.visible=false;ring.visible=false;iT.textContent='🌿 물가 산책로';iB.innerHTML=row('길이',Math.round((w.len||0)*10).toLocaleString()+'m')+row('모양',w.closed===false?'물가를 따라 걷는 길':'물가를 한 바퀴 도는 길')+'<div class="why">가까이에 건물이나 길이 생기면 산책로가 알아서 비켜 가요</div>';iA.innerHTML='';if(w.id){const b=document.createElement('button');b.textContent='🚜 허물기';b.onclick=()=>shoreDig(w.id);iA.append(b);}};}
 let next=0;const fx=fxFrame;fxFrame=function(dt,now){fx(dt,now);if(ready&&now>=next){next=now+2000;if(lotus.length){const v=GREEN520.se==='summer'||GREEN520.se==='spring';for(const m of lotus)m.visible=v;}const sig=signature();let ch=sig!==lastSig;for(const w of WALKS)if(wSig(w)!==w.sig){lay(w);ch=true;}if(ch)rebuild();}};
 function light(v){if(poolMesh){poolMesh.visible=v>.03;poolMat.opacity=.48*v;}if(reflector){reflector.visible=v>.03;reflectorMat.opacity=.38*v;}pMat.emissive.setRGB(.22*v,.14*v,.075*v);eMat.emissive.setRGB(.10*v,.065*v,.035*v);capMat.emissiveIntensity=2.0*v;edgeLight.emissiveIntensity=1.65*v;}
 return {init,light,walkHeight,plan,add,remove,hit,save:saveW,load:loadW,seed:()=>{const p=contour()[0];return p?[+p.x.toFixed(1),+p.z.toFixed(1)]:null;},get walks(){return WALKS;},get base(){return base;},segments:()=>segments.map(p=>p.map(q=>({...q}))),seats:()=>seats,rawSegments:()=>segments,stats:()=>({...stats}),root};
})();

// ── 도구 : 물가 산책로 (누르면 놓임 · 마우스를 올리면 놓일 자리가 보임) ──
let shoreT=0,shoreAt=null,shorePv=null;
function startShore(){stopAll();shoreAt=shorePv=null;setMode('shore','🌿 물가 산책로 · 호수나 강가를 누르세요');}
function shoreHover(p){const t=performance.now();if(t-shoreT<140||shoreAt&&Math.hypot(p.x-shoreAt.x,p.z-shoreAt.z)<2.5)return;shoreT=t;shoreAt={x:p.x,z:p.z};const r=shorePv=growWaterfront267.plan(p.x,p.z);if(!r.w||!r.w.nodes.some(Boolean)){CVT.show(null);mName.textContent='물가 산책로 · '+(r.bad||'호수나 강가를 누르세요');return;}
  let best=[],cur=[];for(const q of r.w.nodes){if(q)cur.push([q.x,q.z]);else{if(cur.length>best.length)best=cur;cur=[];}}if(cur.length>best.length)best=cur;if(r.w.closed&&best.length===r.w.nodes.length)best=best.concat([best[0]]);CVT.show(best.length>1?best:null,2,!!r.bad,1);mName.textContent=`물가 산책로 ${r.len?Math.round(r.len)*10+'m · ':''}${r.bad||(r.w.closed?'누르면 한 바퀴 놓여요':'누르면 물가를 따라 놓여요')}`;}
function shoreClick(p){const r=growWaterfront267.add(p.x,p.z);if(r.bad)return toast(r.bad);undo.push({t:'shore',id:r.w.id});bUndo.disabled=false;sfx('road');stopAll();toast(`물가 산책로를 놓았어요 (${Math.round(r.len)*10}m)`);if(!DEMO)save();}
function shoreDig(id){const w=growWaterfront267.remove(id);if(!w)return;undo.push({t:'shoreDel',x:w.x,z:w.z});bUndo.disabled=false;sfx('dig');toast('산책로를 허물었어요');closeInfo();if(!DEMO)save();}
