// ════════════════════════════════════════════════════════════════
// 79. 가볍게 그리기 (2.7.5) — 모든 PC 공통 · 보이는 모양은 그대로
//   ① 차   : 화면 밖 차는 빼고, 멀리 있는 차는 「반 픽셀도 안 달라지는」 가벼운 모형으로
//            (전에는 주차된 차 600대가 화면 밖에 있어도 한 대에 삼각형 2,264개씩 늘 그려졌음)
//   ② 건물 : 구역 덩어리에서 똑같은 꼭짓점을 합치고(메모리 줄어듦), 멀리 있는 구역은 반 픽셀 안에서 가벼운 모형으로
//   ③ 숨겨 둔 건물 원본(누르기용) 2만 개의 자리 계산 건너뛰기
//   ④ 도청·기차역·굴 입구처럼 조각이 많은 붙박이는 재질별 한 덩어리로 (원본은 누르기용으로 숨겨 둠)
//   주소 끝에 ?light=0 을 붙이면 모두 끔 (비교용)
// ════════════════════════════════════════════════════════════════
const growLight275=(()=>{
 const T=THREE,ON=new URLSearchParams(location.search).get('light')!=='0';

 // ── 0. 가벼운 모형 만들기 ──
 // 떨어져 있는 조각(섬)마다 따로 줄임 : 상자는 그대로 두고, 공·기둥처럼 잘게 나뉜 것만 오차 e 안에서 꼭짓점을 모음
 // 자리만 모으고 색·면 방향은 원래 꼭짓점 것을 그대로 씀 · 얇은 기둥은 두께 쪽을 두 칸 이상 남겨 사라지지 않게 함
 function simplify(P,N,C,n,errs){
  const Hn=1<<Math.ceil(Math.log2(n*2+16)),H=new Int32Array(Hn).fill(-1),mk=Hn-1,pid=new Int32Array(n),first=new Int32Array(n);let u=0;
  for(let i=0;i<n;i++){const x=Math.round(P[i*3]*1024),y=Math.round(P[i*3+1]*1024),z=Math.round(P[i*3+2]*1024);let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);h=(h^(h>>>13))&mk;
   for(;;){const s=H[h];if(s<0){H[h]=u;pid[i]=u;first[u++]=i;break;}const f=first[s]*3;if(Math.round(P[f]*1024)===x&&Math.round(P[f+1]*1024)===y&&Math.round(P[f+2]*1024)===z){pid[i]=s;break;}h=(h+1)&mk;}}
  const par=new Int32Array(u);for(let i=0;i<u;i++)par[i]=i;
  const find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;};
  for(let t=0;t<n;t+=3){const a=find(pid[t]),b=find(pid[t+1]);if(a!==b)par[a]=b;const c=find(pid[t+2]),d=find(pid[t+1]);if(c!==d)par[c]=d;}
  const id=new Int32Array(u).fill(-1),isl=new Int32Array(u);let m=0;for(let i=0;i<u;i++){const r=find(i);if(id[r]<0)id[r]=m++;isl[i]=id[r];}
  const lo=new Float32Array(m*3).fill(1e9),hi=new Float32Array(m*3).fill(-1e9),cnt=new Int32Array(m);
  for(let i=0;i<u;i++){const s=isl[i]*3,f=first[i]*3;for(let a=0;a<3;a++){const v=P[f+a];if(v<lo[s+a])lo[s+a]=v;if(v>hi[s+a])hi[s+a]=v;}}
  for(let t=0;t<n;t+=3)cnt[isl[pid[t]]]++;
  const head=new Int32Array(u).fill(-1),nxt=new Int32Array(n);for(let i=n-1;i>=0;i--){nxt[i]=head[pid[i]];head[pid[i]]=i;}
  // 2.9.4 : 색이 다른 꼭짓점끼리는 합치지 않음 (빨강·하양 띠처럼 색이 갈리는 모형이 멀리서 번져 보이지 않게) — 그 자리에 닿는 면들의 색 묶음이 같을 때만 한 점으로
  const gid=new Int32Array(u);if(!C)gid.set(isl);else{const G=new Map();for(let r=0;r<u;r++){let h=0,k=0;const s0=[];for(let i=head[r];i>=0;i=nxt[i]){const v=(Math.min(2,C[i*3]*3)|0)*9+(Math.min(2,C[i*3+1]*3)|0)*3+(Math.min(2,C[i*3+2]*3)|0);if(!s0.includes(v)){s0.push(v);h=(h+Math.imul(v+1,40503))>>>0;}}
    k=isl[r]*4294967296+h;let g=G.get(k);if(g===undefined)G.set(k,g=G.size);gid[r]=g;}}
  // 조각마다 겉넓이 : 줄인 뒤 절반 아래로 떨어지면(고리·난간처럼 가는 것이 납작해져 사라짐) 그 조각은 바로 앞 단계 모양으로 묶어 둠
  const area=(a,b,c)=>{a=first[a]*3;b=first[b]*3;c=first[c]*3;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];return Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);};
  const A0=new Float64Array(m),stop=new Uint8Array(m),A1=new Float64Array(m);let last=new Int32Array(u);for(let i=0;i<u;i++)last[i]=i;for(let t=0;t<n;t+=3)A0[isl[pid[t]]]+=area(pid[t],pid[t+1],pid[t+2]);
  const rep=new Int32Array(u);
  return errs.map(e=>{const cell=new Map();
   for(let i=0;i<u;i++){const q=isl[i],s=q*3,ex=hi[s]-lo[s],ey=hi[s+1]-lo[s+1],ez=hi[s+2]-lo[s+2];
    if(ex*ex+ey*ey+ez*ez<e*e){rep[i]=-1;continue;}if(stop[q]){rep[i]=last[i];continue;}   // 통째로 반 픽셀보다 작은 조각
    if(cnt[q]<=12){rep[i]=i;continue;}
    const f=first[i]*3,g=(v,l,w)=>{if(w<1e-4)return 0;const k=Math.max(2,Math.ceil(w/e));return Math.min(k-1,Math.floor((v-l)/w*k));};
    const a=g(P[f],lo[s],ex),b=g(P[f+1],lo[s+1],ey),c=g(P[f+2],lo[s+2],ez),k=((gid[i]*512+a)*512+b)*512+c;
    const dx=P[f]-(lo[s]+hi[s])/2,dy=P[f+1]-(lo[s+1]+hi[s+1])/2,dz=P[f+2]-(lo[s+2]+hi[s+2])/2,d=dx*dx+dy*dy+dz*dz,o=cell.get(k);
    if(!o)cell.set(k,{r:i,d,l:[i]});else{o.l.push(i);if(d>o.d){o.d=d;o.r=i;}}}   // 바깥쪽 꼭짓점을 대표로 (겉모양 유지)
   for(const o of cell.values())for(const i of o.l)rep[i]=o.r;
   A1.fill(0);{const sn=new Set();for(let t=0;t<n;t+=3){const q=isl[pid[t]];if(cnt[q]<=12||stop[q])continue;const a=rep[pid[t]],b=rep[pid[t+1]],c=rep[pid[t+2]];if(a<0||a===b||b===c||a===c)continue;const w=a<b&&a<c?(a*u+b)*u+c:b<a&&b<c?(b*u+c)*u+a:(c*u+a)*u+b;if(sn.has(w))continue;sn.add(w);A1[q]+=area(a,b,c);}}
   for(let q=0;q<m;q++)if(cnt[q]>12&&!stop[q]&&A1[q]<A0[q]*.5)stop[q]=1;for(let i=0;i<u;i++)if(stop[isl[i]]&&rep[i]>=0)rep[i]=last[i];last=rep.slice();for(let i=0;i<u;i++)if(last[i]<0)last[i]=i;
   const out=[],src=[],seen=new Set();
   for(let t=0;t<n;t+=3){const p0=pid[t],p1=pid[t+1],p2=pid[t+2],a=rep[p0],b=rep[p1],c=rep[p2];if(a<0||a===b||b===c||a===c)continue;
    if(a===p0&&b===p1&&c===p2){out.push(t,t+1,t+2);src.push(t/3);continue;}
    const w=a<b&&a<c?(a*u+b)*u+c:b<a&&b<c?(b*u+c)*u+a:(c*u+a)*u+b;if(seen.has(w))continue;seen.add(w);src.push(t/3);
    for(let q=0;q<3;q++){const o=t+q,r=q===0?a:q===1?b:c;if(r===pid[o]){out.push(o);continue;}
     let best=-1,bs=-99;for(let i=head[r];i>=0;i=nxt[i]){let s=N[i*3]*N[o*3]+N[i*3+1]*N[o*3+1]+N[i*3+2]*N[o*3+2];if(C)s-=4*(Math.abs(C[i*3]-C[o*3])+Math.abs(C[i*3+1]-C[o*3+1])+Math.abs(C[i*3+2]-C[o*3+2]));if(s>bs){bs=s;best=i;}}
     out.push(best);}}
   const r=Int32Array.from(out);r.src=src;return r;});}   // src : 줄인 면이 원래 몇 번째 면이었나 (차례는 그대로)

 // 3.1 : 그림을 입힌 모형은 꼭짓점을 모으면 그림이 뒤엉킴 → 떨어져 있는 조각 가운데 오차 e 보다 작은 것만 통째로 뺌
 function dropSmall(P,n,errs){const Hn=1<<Math.ceil(Math.log2(n*2+16)),H=new Int32Array(Hn).fill(-1),mk=Hn-1,pid=new Int32Array(n),par=new Int32Array(n);let u=0;const X=new Int32Array(n*3);
  for(let i=0;i<n;i++){const x=Math.round(P[i*3]*512),y=Math.round(P[i*3+1]*512),z=Math.round(P[i*3+2]*512);let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);h=(h^(h>>>13))&mk;for(;;){const s=H[h];if(s<0){H[h]=u;pid[i]=u;par[u]=u;X[u*3]=x;X[u*3+1]=y;X[u*3+2]=z;u++;break;}if(X[s*3]===x&&X[s*3+1]===y&&X[s*3+2]===z){pid[i]=s;break;}h=(h+1)&mk;}}
  const find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;};for(let t=0;t<n;t+=3){const a=find(pid[t]),b=find(pid[t+1]);if(a!==b)par[a]=b;const c=find(pid[t+2]),d=find(pid[t+1]);if(c!==d)par[c]=d;}
  const lo=new Int32Array(u*3).fill(1e9),hi=new Int32Array(u*3).fill(-1e9);for(let i=0;i<u;i++){const r=find(i)*3;for(let a=0;a<3;a++){const v=X[i*3+a];if(v<lo[r+a])lo[r+a]=v;if(v>hi[r+a])hi[r+a]=v;}}
  const D=new Float32Array(n/3);for(let t=0;t<n;t+=3){const r=find(pid[t])*3;D[t/3]=Math.hypot(hi[r]-lo[r],hi[r+1]-lo[r+1],hi[r+2]-lo[r+2])/512;}
  return errs.map(e=>{const src=[];for(let t=0;t<D.length;t++)if(D[t]>=e)src.push(t);const r=new Int32Array(src.length*3);for(let i=0;i<src.length;i++){r[i*3]=src[i]*3;r[i*3+1]=src[i]*3+1;r[i*3+2]=src[i]*3+2;}r.src=src;return r;});}

 // 똑같은 꼭짓점 합치기 + 면 방향·색은 8비트로 (화면 색은 0~255 라 차이 없음) → 단계마다 번호표만 다르고 꼭짓점은 같이 씀
 function pack(P,N,C,n,sets,sphere){
  const nb=new Int8Array(n*4),cb=new Uint8Array(n*4);
  for(let i=0;i<n;i++){const a=i*3,b=i*4;nb[b]=Math.round(N[a]*127);nb[b+1]=Math.round(N[a+1]*127);nb[b+2]=Math.round(N[a+2]*127);
   if(C){cb[b]=Math.round(Math.min(1,C[a])*255);cb[b+1]=Math.round(Math.min(1,C[a+1])*255);cb[b+2]=Math.round(Math.min(1,C[a+2])*255);}else cb[b]=cb[b+1]=cb[b+2]=255;}
  const PF=P.byteOffset%4===0?P:new Float32Array(P),pu=new Int32Array(PF.buffer,PF.byteOffset,n*3),nu=new Int32Array(nb.buffer),cu=new Int32Array(cb.buffer);
  const Hn=1<<Math.ceil(Math.log2(n*2+16)),H=new Int32Array(Hn).fill(-1),mk=Hn-1,rem=new Int32Array(n),keep=new Int32Array(n);let u=0;
  for(let i=0;i<n;i++){let h=Math.imul(pu[i*3],73856093)^Math.imul(pu[i*3+1],19349663)^Math.imul(pu[i*3+2],83492791)^Math.imul(nu[i],26544357)^Math.imul(cu[i],39916801);h=(h^(h>>>15))&mk;
   for(;;){const s=H[h];if(s<0){H[h]=u;rem[i]=u;keep[u++]=i;break;}const f=keep[s];if(pu[f*3]===pu[i*3]&&pu[f*3+1]===pu[i*3+1]&&pu[f*3+2]===pu[i*3+2]&&nu[f]===nu[i]&&cu[f]===cu[i]){rem[i]=s;break;}h=(h+1)&mk;}}
  const p=new Float32Array(u*3),q=new Int8Array(u*4),c=new Uint8Array(u*4);
  for(let j=0;j<u;j++){const i=keep[j];p[j*3]=P[i*3];p[j*3+1]=P[i*3+1];p[j*3+2]=P[i*3+2];for(let k=0;k<4;k++){q[j*4+k]=nb[i*4+k];c[j*4+k]=cb[i*4+k];}}
  const pa=new T.BufferAttribute(p,3),na=new T.InterleavedBufferAttribute(new T.InterleavedBuffer(q,4),3,0,true),ca=new T.InterleavedBufferAttribute(new T.InterleavedBuffer(c,4),3,0,true);
  return sets.map(L=>{const m=L?L.length:n,ix=u>65535?new Uint32Array(m):new Uint16Array(m);if(L)for(let i=0;i<m;i++)ix[i]=rem[L[i]];else ix.set(rem);
   const g=new T.BufferGeometry();g.setAttribute('position',pa);g.setAttribute('normal',na);g.setAttribute('color',ca);g.setIndex(new T.BufferAttribute(ix,1));g.boundingSphere=sphere;return g;});}
 const soup=g=>{const q=g.index?g.toNonIndexed():g;if(!q.boundingSphere)q.computeBoundingSphere();return{P:q.attributes.position.array,N:q.attributes.normal.array,C:q.attributes.color?q.attributes.color.array:null,n:q.attributes.position.count,s:q.boundingSphere};};

 // ── 1. 화면 1픽셀이 몇 단위인지 · 카메라가 움직였는지 ──
 const fr=new T.Frustum(),pm=new T.Matrix4(),lastCam=new Float32Array(33);let pxs=.001,camMoved=true,cx0=0,cy0=0,cz0=0;
 function look(){camera.updateMatrixWorld();const a=camera.matrixWorld.elements,b=camera.projectionMatrix.elements;let mv=lastCam[32]!==innerHeight;const far=Math.max(1,Math.min(400,camera.position.distanceTo(controls.target)))*1.5e-4;
  for(let i=0;i<16&&!mv;i++)if(Math.abs(lastCam[i]-a[i])>(i>11?far:1.5e-4)||Math.abs(lastCam[16+i]-b[i])>2e-5*Math.max(1,Math.abs(b[i])))mv=true;   // 0.15 픽셀보다 작은 흔들림(스르르 멈출 때)은 멈춘 것으로 봄
  if(mv){for(let i=0;i<16;i++){lastCam[i]=a[i];lastCam[16+i]=b[i];}lastCam[32]=innerHeight;}
  camMoved=mv;cx0=a[12];cy0=a[13];cz0=a[14];pxs=2/(b[5]*Math.max(1,innerHeight*renderer.getPixelRatio()))*(window.growLod610||1);
  fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));}

 // ── 2. 차 : 화면 안에 있는 차만 · 거리마다 가벼운 모형 ──
 const E_CAR=SOFT_ON?[.05,.08,.12,.18,.25,.35,.5,.7,.9,1.3]:[.05,.12,.25,.5,.9],TOL={v:.5},SETS=[];
 function levels(geo){const g=soup(geo),L=simplify(g.P,g.N,g.C,g.n,E_CAR);return pack(g.P,g.N,g.C,g.n,[null,...L],g.s);}
 function mkSet(parts,cap,tag){   // parts : [{geos,mat,col}] · 단계마다 찍어 그리기 한 벌씩
  const lv=parts[0].geos.map((_,k)=>parts.map(p=>{const m=new T.InstancedMesh(p.geos[k],p.mat,cap);m.instanceMatrix.setUsage(T.DynamicDrawUsage);if(p.col){m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);m.instanceColor.setUsage(T.DynamicDrawUsage);}
   m.count=0;m.visible=false;m.frustumCulled=false;m.castShadow=p.shadow!==false;m.userData[tag]=1;scene.add(m);return m;}));
  return{lv,ix:parts[0].ix||null,n:new Int32Array(lv.length)};}
 function spread(S,M,C,n,use){const{lv,n:cn}=S,R=6,pl=fr.planes;cn.fill(0);
  for(let i=0;i<n;i++){const o=i*16,x=M[o+12],y=M[o+13],z=M[o+14];let out=false;for(let q=0;q<6;q++){const p=pl[q],v=p.normal;if(v.x*x+v.y*y+v.z*z+p.constant<-R){out=true;break;}}if(out)continue;
   const d=Math.sqrt((x-cx0)**2+(y-cy0)**2+(z-cz0)**2)-3,tol=TOL.v*Math.max(.5,d)*pxs/1.35;let k=0;while(k<E_CAR.length&&E_CAR[k]<=tol)k++;if(S.ix)k=S.ix[k];
   const j=cn[k]++;for(let q=0;q<lv[k].length;q++){if(use&&!use[q])continue;const m=lv[k][q],A=m.instanceMatrix.array,t=j*16;for(let w=0;w<16;w++)A[t+w]=M[o+w];if(m.instanceColor&&C){const B=m.instanceColor.array;B[j*3]=C[i*3];B[j*3+1]=C[i*3+1];B[j*3+2]=C[i*3+2];}}}
  for(let k=0;k<lv.length;k++)for(let q=0;q<lv[k].length;q++){const m=lv[k][q],c=use&&!use[q]?0:cn[k];m.count=c;m.visible=c>0;if(!c)continue;m.instanceMatrix.updateRange.count=c*16;m.instanceMatrix.needsUpdate=true;if(m.instanceColor){m.instanceColor.updateRange.count=c*3;m.instanceColor.needsUpdate=true;}}}
 let carReady=false,parkDirty=true,parkV=0,own=false;   // own : 가속 없는 브라우저용(79_soft275)이 차를 따로 그림 → 여기서는 밤 불빛만
 // 3.1 : 그림 입힌 차는 세 단계 (다 있음 · 작은 조각 뺌 · 더 뺌)
 const E_TX=[.10,.24];function levelsTx(g){const A=g.attributes,n=A.position.count;if(!g.boundingSphere)g.computeBoundingSphere();const L=[g,...dropSmall(A.position.array,n,E_TX).map(I=>{const q=new T.BufferGeometry();for(const k in A)q.setAttribute(k,A[k]);q.setIndex(new T.BufferAttribute(new Uint16Array(I),1));q.boundingSphere=g.boundingSphere;q.userData=g.userData;return q;})];return{L,ix:[0,...E_CAR.map(e=>E_TX.filter(x=>x<=e*1.4).length)]};}
 function initCars(){if(carReady||typeof KC==='undefined'||!KC.sedan)return;carReady=true;
  for(const t of KCT){const K=KC[t];if(K.tex){const V=levelsTx(K.a.geometry),pt=m=>[{geos:V.L,ix:V.ix,mat:K.tex}];SETS.push({K,li:[],mv:mkSet(pt(),CMAX,'move275'),pk:K.pa?mkSet(pt(),PMAX,'still275'):null});K.a.visible=false;if(K.pa)K.pa.visible=false;continue;}const ga=levels(K.a.geometry),gb=levels(K.b.geometry);
   // 밤에 켜지는 전조등·후미등 묶음 (79_native222) : 차와 같은 자리표를 같이 씀
   const li=scene.children.filter(m=>m.isInstancedMesh&&m!==K.a&&m!==K.b&&m.instanceMatrix===K.a.instanceMatrix);
   const parts=[{geos:ga,mat:K.a.material,col:!!K.a.instanceColor},{geos:gb,mat:K.b.material},...li.map(m=>({geos:levels(m.geometry),mat:m.material,shadow:false}))];
   SETS.push({K,li,mv:mkSet(parts,CMAX,'move275'),pk:K.pa?mkSet([{geos:ga,mat:K.pa.material,col:!!K.pa.instanceColor},{geos:gb,mat:K.pb.material}],PMAX,'still275'):null});
   K.a.visible=K.b.visible=false;if(K.pa)K.pa.visible=K.pb.visible=false;}
  const _pc=parkCars;parkCars=function(){_pc();parkDirty=true;parkV++;};}
 function drawCars(){for(const s of SETS){const K=s.K,night=s.li.length&&s.li[0].count>0&&!!lastNight;for(const m of s.li)m.visible=false;
   const n=K.a.count;if(n||s.had)spread(s.mv,K.a.instanceMatrix.array,K.a.instanceColor&&K.a.instanceColor.array,n,[!own,!own,...s.li.map(()=>night)]);s.had=n;
   if(!own&&(parkDirty||camMoved))parked(s);}
  parkDirty=false;}
 function parked(s){const K=s.K;if(s.pk)spread(s.pk,K.pa.instanceMatrix.array,K.pa.instanceColor&&K.pa.instanceColor.array,K.pa.count);}

 // ── 3. 건물 구역 : 꼭짓점 합치기 + 거리마다 가벼운 번호표 (남는 시간에 조금씩) ──
 const E_BLD=SOFT_ON?[.12,.18,.25,.35,.5,.7,1,1.4]:[.12,.25,.5,1],JOBS=[];
 function boxOf(P,I,a,b,rng){let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(let t=a*3;t<b*3;t++){const i=(I?I[t]:t)*3,x=P[i],y=P[i+1],z=P[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}
  return{x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,hx:(x1-x0)/2,hy:(y1-y0)/2,hz:(z1-z0)/2,r:Math.hypot(x1-x0,y1-y0,z1-z0)/2,rng,k:-1,pl:null};}
 // 차례대로 훑으며 16m 안쪽끼리 한 묶음 · srcs : 가벼운 단계마다 「원래 몇 번째 면」 목록
 function runs(P,I,n,srcs=[],W=16){const out=[],at=srcs.map(()=>0);let s=0,x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;const end=t=>{if(t<=s)return;const rng=[[s,t]];srcs.forEach((S,k)=>{const a=at[k];let b=a;while(b<S.length&&S[b]<t)b++;at[k]=b;rng.push([a,b]);});out.push(boxOf(P,I,s,t,rng));s=t;x0=z0=1e9;x1=z1=-1e9;};
  for(let t=0;t<n;t++){let a0=1e9,b0=1e9,a1=-1e9,b1=-1e9;for(let q=0;q<3;q++){const i=(I?I[t*3+q]:t*3+q)*3,x=P[i],z=P[i+2];if(x<a0)a0=x;if(x>a1)a1=x;if(z<b0)b0=z;if(z>b1)b1=z;}if(t-s>=48&&(Math.max(x1,a1)-Math.min(x0,a0)>W||Math.max(z1,b1)-Math.min(z0,b0)>W))end(t);if(a0<x0)x0=a0;if(a1>x1)x1=a1;if(b0<z0)z0=b0;if(b1>z1)z1=b1;}
  end(n);return out;}let done=0,saved=0;
 window.growChunkBuilt=(c,L)=>{if(c.lod){for(const L of c.lod)for(const g of L.geos)g.dispose();c.lod=null;}c.job=null;if(!ON||!c.g)return;   // 40_buildings 의 rebuildOne 이 구역을 새로 만들 때마다 불러 줌
  const mesh=c.g.children.find(m=>m.userData.cg&&m.material===VCM),rest=c.g.children.filter(m=>m.userData.cg&&m!==mesh&&m.geometry.attributes.position.count>900);
  c.job={c,g:c.g,mesh,rest,L:mesh?L.filter(o=>o.cc&&o.cc.vc.n).map(o=>({o,cc:o.cc})):[],q:0,R:[]};if(!JOBS.includes(c))JOBS.push(c);};
 // 3.0 : 창문·그림 입힌 벽 묶음도 면 방향·색을 8비트로 (건물 덩어리는 전부터 이렇게 함 · 메모리 3분의 1)
 function small8(mesh,g0,A,n){const g=new T.BufferGeometry();g.boundingSphere=g0.boundingSphere;for(const k in A){const a=A[k];if(k!=='normal'&&k!=='color'||a.isInterleavedBufferAttribute||a.itemSize!==3){g.setAttribute(k,a);continue;}const s=a.array,nr=k==='normal',q=nr?new Int8Array(n*4):new Uint8Array(n*4);for(let i=0;i<n;i++)for(let j=0;j<3;j++)q[i*4+j]=nr?Math.round(s[i*3+j]*127):Math.round(Math.min(1,s[i*3+j])*255);g.setAttribute(k,new T.InterleavedBufferAttribute(new T.InterleavedBuffer(q,4),3,0,true));}
  mesh.geometry=g;g0.dispose();}
 function jobStep(c){const J=c.job;if(!J||J.g!==c.g){c.job=null;return true;}
  if(J.q<J.L.length){const V=J.L[J.q++].cc.vc;J.R.push(simplify(V.P,V.N,V.C,V.n,E_BLD));return false;}
  if(J.mesh){const mesh=J.mesh,g0=mesh.geometry,A=g0.attributes;let n=0;for(const x of J.L)n+=x.cc.vc.n;J.mesh=null;if(n!==A.position.count)return false;
   const sets=[null,...E_BLD.map((_,k)=>{let m=0;for(const r of J.R)m+=r[k].length;const S=new Int32Array(m);let at=0,b=0;for(let i=0;i<J.L.length;i++){const r=J.R[i][k];for(let j=0;j<r.length;j++)S[at+j]=r[j]+b;at+=r.length;b+=J.L[i].cc.vc.n;}return S;})];
   const geos=pack(A.position.array,A.normal.array,A.color.array,n,sets,g0.boundingSphere);
   mesh.geometry=geos[0];g0.dispose();(c.lod||(c.lod=[])).push({mesh,geos,s:geos[0].boundingSphere,k:0});done++;
   if(SOFT_ON){const at=E_BLD.map(()=>0),cells=[];let b=0;J.L.forEach((x,i)=>{const V=x.cc.vc,m=V.n/3,rng=[[b,b+m]];b+=m;J.R[i].forEach((r,k)=>{rng.push([at[k],at[k]+r.length/3]);at[k]+=r.length/3;});cells.push(boxOf(V.P,null,0,m,rng));});mesh.userData.L275={P:geos[0].attributes.position.array,I:geos.map(g=>g.index.array),E:E_BLD,cells};}
   saved+=n*36-geos[0].attributes.position.count*20;
   for(const x of J.L)if(x.o.cc===x.cc)x.o.cc=null;   // 합치기 전 원본은 비움 (메모리) · 다시 필요하면 그때 만듦
   return false;}
  const mesh=J.rest.pop();if(!mesh){c.job=null;return true;}
  const g0=mesh.geometry,A=g0.attributes,n=A.position.count;if(!g0.boundingSphere)g0.computeBoundingSphere();   // 창문·빛나는 외벽 : 꼭짓점은 그대로 두고 번호표만 (창문은 하나씩 불을 켜고 끄므로)
  const R=mesh.material.userData.mini310?dropSmall(A.position.array,n,E_BLD):simplify(A.position.array,A.normal.array,A.color?A.color.array:null,n,E_BLD);small8(mesh,g0,A,n);if(R[SOFT_ON?6:3].length>n*.7)return false;   // 거의 안 줄면 그대로 둠
  const g1=mesh.geometry,geos=[g1,...R.map(L=>{const g=new T.BufferGeometry(),B=g1.attributes;for(const k in B)g.setAttribute(k,B[k]);g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(L):new Uint16Array(L),1));g.boundingSphere=g0.boundingSphere;return g;})];
  (c.lod||(c.lod=[])).push({mesh,geos,s:g0.boundingSphere,k:0});if(SOFT_ON)mesh.userData.L275={P:A.position.array,I:geos.map(g=>g.index?g.index.array:null),E:E_BLD,cells:runs(A.position.array,null,n/3,R.map(r=>r.src),mesh.material.userData.hf700?4.6:16)};return false;}
 function runJobs(ms){if(!JOBS.length)return;const lim=performance.now()+ms;while(JOBS.length&&performance.now()<lim){if(jobStep(JOBS[0]))JOBS.shift();}lodDirty=true;}
 let lodDirty=true;
 function pickLod(tol){for(const c of chunks.values()){if(!c.lod)continue;for(const L of c.lod){const s=L.s,e=tol*Math.max(.5,Math.hypot(s.center.x-cx0,s.center.y-cy0,s.center.z-cz0)-s.radius)*pxs;let k=0;while(k<E_BLD.length&&E_BLD[k]<=e)k++;
   if(k!==L.k){L.k=k;L.mesh.geometry=L.geos[k];}}}}

 // ── 4. 숨겨 둔 것의 자리 계산 건너뛰기 ──
 const baseUMW=T.Object3D.prototype.updateMatrixWorld;
 function upd(o,force){if(!o.visible){o.matrixWorldNeedsUpdate=true;return;}   // 다시 보일 때 저절로 새로 계산됨
  if(o.updateMatrixWorld!==baseUMW){o.updateMatrixWorld(force);return;}
  if(o.matrixAutoUpdate)o.updateMatrix();if(o.matrixWorldNeedsUpdate||force){if(o.parent===null)o.matrixWorld.copy(o.matrix);else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);o.matrixWorldNeedsUpdate=false;force=true;}
  const c=o.children;for(let i=0;i<c.length;i++)upd(c[i],force);}
 if(ON)scene.updateMatrixWorld=function(force){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||force){this.matrixWorld.copy(this.matrix);this.matrixWorldNeedsUpdate=false;force=true;}const c=this.children;for(let i=0;i<c.length;i++)upd(c[i],force);};

 // ── 5. 조각이 많은 붙박이 : 재질이 같은 것끼리 한 덩어리 ──
 function mergeStill(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by=new Map(),M=new T.Matrix4();
  g.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.visible||m.children.length||Array.isArray(m.material)||m.material.transparent||m.renderOrder||m.userData.still275)return;M.multiplyMatrices(inv,m.matrixWorld);if(M.determinant()<=0)return;
   const k=m.material.uuid+(m.castShadow?'c':'')+(m.receiveShadow?'r':'');if(!by.has(k))by.set(k,[]);by.get(k).push([m,M.clone()]);});
  let n=0;for(const L of by.values()){if(L.length<2)continue;const mt=L[0][0].material,gs=L.map(([m,x])=>{const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(x);if(!mt.map&&!mt.emissiveMap)q.deleteAttribute('uv');if(!mt.vertexColors)q.deleteAttribute('color');return q;});
   const geo=mergeGeos(gs);gs.forEach(q=>q.dispose());if(!geo)continue;const q=new T.Mesh(geo,mt);q.castShadow=L[0][0].castShadow;q.receiveShadow=L[0][0].receiveShadow;q.userData.still275=1;q.raycast=()=>{};
   for(const[m]of L)m.visible=false;g.add(q);n+=L.length;}
  return n;}
 let merged=false;
 function mergeOnce(){if(merged||!window.__ready)return;merged=true;try{mergeStill(dc);
   const tr=Rail257.trains();if(tr.length){const root=tr[0].cars[0].parent,cars=new Set();for(const t of tr)for(const c of t.cars)cars.add(c);for(const g of root.children.slice())if(g.isGroup&&!cars.has(g)){mergeStill(g);g.userData.stay275=1;}}}catch(e){console.warn('붙박이 합치기',e);}}

 // ── 6. 그리기 직전에 한 번 ──
 if(ON){for(const c of chunks.values())if(c.g)growChunkBuilt(c,built.filter(o=>chunkKey(o)===c.k&&o.t>=1&&!o.dead));}
 let lastT=0;
 function before(tol=.5,car=tol){if(!ON)return;const t=performance.now(),dt=lastT?Math.min(200,t-lastT):16;lastT=t;initCars();mergeOnce();look();TOL.v=car;drawCars();
  runJobs(Math.max(3,Math.min(25,dt*.15)));if(camMoved||lodDirty){pickLod(tol);lodDirty=false;}}
 {const R=FX.render;FX.render=function(){before();R.call(FX);};}
 return{on:ON,_t:{JOBS,SETS,runJobs,drawCars,redo:()=>{parkDirty=true;}},before,look,setTol:t=>{TOL.v=t;},SETS,E_CAR,own:v=>{if(own===v)return;own=v;parkDirty=true;for(const s of SETS){s.had=1;if(v&&s.pk)for(const L of s.pk.lv)for(const m of L){m.count=0;m.visible=false;}}},pickLod,simplify,dropSmall,runs,boxOf,pack,soup,mergeStill,dirty:()=>{lodDirty=true;},get camMoved(){return camMoved;},get parkV(){return parkV;},get pxs(){return pxs;},frustum:fr,
  stats:()=>({jobs:JOBS.length,done,savedMB:+(saved/1048576).toFixed(1),lods:[...chunks.values()].reduce((a,c)=>{if(c.lod)for(const L of c.lod)a[L.k]=(a[L.k]||0)+1;return a;},{})})};
})();
