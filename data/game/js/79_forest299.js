// ════════════════════════════════════════════════════════════════
// 79. 산과 들의 나무 (2.9.9) — 드문드문, 크기가 다른 뾰족한 나무 (전나무 · 가을에 노랗게 물드는 낙엽송)
//   자리와 모양은 09_landpaint 의 trees 가 뒤에서 셈해 둠 : 숲에는 작은 무리로, 들과 물가에는 한두 그루
//   둥근 나무를 빽빽이 채우지 않음 (보기 불편하다고 하심)
//   맵 전체가 모형 한 덩어리 : 멀리 있는 나무는 가벼운 단계로 · 건물이나 길이 놓이면 그 자리 나무는 사라지고, 치우면 돌아옴
// ════════════════════════════════════════════════════════════════
let FOREST=null;
const makeForest=D=>{const T=THREE,{n,P,N,lum,trunkC,I,R,V,T4,B:BK}=D,E=[.11,.30],g=new T.BufferGeometry(),four=(a)=>new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a,4),3,0,true),ca=four(new Uint8Array(P.length/3*4));
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',four(N));g.setAttribute('color',ca);const mesh=new T.Mesh(g,VCM);mesh.name='forest299';mesh.userData.own275=1;mesh.raycast=()=>{};mesh.matrixAutoUpdate=false;
 const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u),TONE=LANDPAINT.TONE;
 function leaf(k,c){const S=LP.name,A=LANDPAINT.PAL[S];let q;if(k===2)q=S==='autumn'?mix([206,150,66],[222,180,92],c):S==='winter'?mix([126,142,98],[146,156,112],c):S==='spring'?mix([140,176,94],[166,196,110],c):mix(A[1],A[2],.2+c*.8).map((x,i)=>x*[1,1.06,.94][i]);
  else{const G=LANDPAINT.PAL.summer;q=mix(G[0],G[1],k===0?.10+c*.5:c*.40).map((x,i)=>x*[.90,1,.92][i]*(.94+c*.10));if(S==='winter')q=q.map((x,i)=>x*[.92,.96,1.04][i]);}return q.map((x,i)=>x*TONE[i]*1.10);}
 function paint(){const a=ca.data.array;for(let t=0;t<n;t++){const c=leaf(T4[t*5+3],T4[t*5+4]);for(let q=V[t*2],e=V[t*2+1];q<e;q++){const l=lum[q],o=q*4,p=q*3;if(l>0){a[o]=Math.min(255,c[0]*l);a[o+1]=Math.min(255,c[1]*l);a[o+2]=Math.min(255,c[2]*l);}else{a[o]=trunkC[p];a[o+1]=trunkC[p+1];a[o+2]=trunkC[p+2];}}}ca.data.needsUpdate=true;}
 // 지금 서 있는 나무만 번호표에
 let sig=-1,off=null;const blocked=t=>{const x=T4[t*5],z=T4[t*5+1],s=T4[t*5+2]*.95;if(window.growClear610&&growClear610(x,z))return 1;for(const[a,b]of[[0,0],[s,0],[-s,0],[0,s],[0,-s]]){const k=key(...cellOf(x+a,z+b));if(occ.has(k)||roads.has(k)||UW.has(k))return 1;}return 0;};
 function pack(){const X=I.map(q=>new Uint32Array(q.length)),w=[0,0,0],cells=[];let s=0,st=[0,0,0];for(let k=0;k<=n;k++){if(k===n||BK[k]!==BK[s]){if(w[0]>st[0])cells.push(growLight275.boxOf(P,X[0],st[0]/3,w[0]/3,st.map((a,l)=>[a/3,w[l]/3])));st=w.slice();s=k;}if(k===n)break;if(off[k])continue;for(let l=0;l<3;l++){const a=R[k*6+l*2]*3,b=R[k*6+l*2+1]*3;X[l].set(I[l].subarray(a,b),w[l]);w[l]+=b-a;}}
  const J=X.map((q,l)=>q.slice(0,w[l])),g2=new T.BufferGeometry();for(const k in g.attributes)g2.setAttribute(k,g.attributes[k]);g2.setIndex(new T.BufferAttribute(J[0],1));g2.boundingSphere=new T.Sphere(new T.Vector3(),Math.hypot(HX,HZ)+60);mesh.geometry=g2;mesh.userData.L275={P,I:J,E,cells};}
 const now=()=>built.length*4099+roads.size*31+UW.size*17+(built.length?built[built.length-1].uid:0)*7;
 function ball(k){let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;for(let q=V[k*2]*3;q<V[k*2+1]*3;q+=3){a=Math.min(a,P[q]);d=Math.max(d,P[q]);b=Math.min(b,P[q+1]);e=Math.max(e,P[q+1]);c=Math.min(c,P[q+2]);f=Math.max(f,P[q+2]);}return[(a+d)/2,(b+e)/2,(c+f)/2,Math.hypot(d-a,e-b,f-c)/2+.1];}   // 그 나무 둘레
 function check(){const q=now();if(q===sig)return;sig=q;const o=new Uint8Array(n);let ch=!off;const L=[];for(let k=0;k<n;k++){o[k]=blocked(k);if(off&&o[k]!==off[k]){ch=true;L.push(ball(k));}}off=o;if(ch){pack();if(window.growDirt275)growDirt275(L);}}
 paint();check();scene.add(mesh);let t0=0;const f=fxFrame;fxFrame=function(dt,t){f(dt,t);if(t>t0){t0=t+200;check();}};
 return{mesh,check,season:paint,at:t=>[...T4.subarray(t*5,t*5+5),BK[t]],n,stats:()=>({trees:n,off:off.reduce((a,b)=>a+b,0),verts:P.length/3,tris:I.map(q=>q.length/3)})};};
const FOREST_JOB=LAND_JOB?LAND_JOB.then(r=>new Promise(ok=>{const go=()=>{if(!window.__ready)return setTimeout(go,15);const t=performance.now();landMonth(GD(Math.floor(gameMin/1440)).m);FOREST=makeForest(r.T);r.T=null;FOREST.ms=[Math.round(r.ms),Math.round(performance.now()-t)];ok();};go();})):null;
// 땅과 나무가 다 될 때까지는 첫 장면을 그리지 않음 (여는 화면에 가려져 있어 헛그림이 됨)
if(FOREST_JOB){let hold=true;const r=FX.render,go=()=>{hold=false;};FOREST_JOB.then(go,go);setTimeout(go,8000+performance.now()*.2);let n=0,off=false;FX.render=function(){const b=!off&&document.getElementById('bootScreen');if(!b)off=true;else{if(hold)return;if(n&&window.__bootEnd)window.__bootEnd();n++;}return r.apply(this,arguments);};}   // 3.0 : 첫 장면이 화면에 나온 바로 다음에 여는 화면을 거둠 (전에는 두 번째 장면까지 다 그린 뒤에 거두었음)
