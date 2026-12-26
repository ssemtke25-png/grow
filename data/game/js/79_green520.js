// ════════════════════════════════════════════════════════════════
// 79. 천년숲 (5.2.0) — 소나무 · 참나무 · 단풍 · 자작나무 · 벚나무가 섞인 진짜 숲
//   · 나무 모형은 미리 구운 것 (빛과 그늘이 그림에 들어 있음) · 계절마다 잎 그림을 갈아 끼움
//   · 네모난 판이 아니라 땅과 이어지는 언덕 · 흙길과 황톳길 · 천년나무와 둘레 의자 · 쉼터 · 발 씻는 곳
//   · 고사리·들꽃·버섯·바위 · 나무 사이를 오가는 다람쥐 · 봄 꽃잎과 가을 낙엽
//   · 걷는 길·의자·쉼터 자리는 전과 같음 (79_stroll278 이 쓰는 자리)
// ════════════════════════════════════════════════════════════════
const GREEN520=(()=>{if(typeof MINI300==='undefined'||!MINI300||!MINI300.D.trOak)return null;
 const T=THREE,PI=Math.PI,{sin,cos,hypot,min,max,abs,floor}=Math,ss=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
 // ── 모형 여러 개를 한 덩어리로 ──  L : [이름, x, y, z, 도는 각, 크기, 높이 배율]
 function bag(L,sheet){const G=L.map(q=>MINI300.geo(q[0]));let n=0;for(const g of G)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let k=0;
  L.forEach(([id,x,y,z,a=0,s=1,h=1,sx=1,up=0],q)=>{const g=G[q].attributes,p=g.position.array,w=g.normal.array,m=g.position.count,c=cos(a),d=sin(a);U.set(g.uv.array,k*2);for(let i=0;i<m;i++){const X=p[i*3]*s*sx,Z=p[i*3+2]*s,j=(k+i)*3;P[j]=x+X*c+Z*d;P[j+1]=y+p[i*3+1]*s*h+X*up;P[j+2]=z-X*d+Z*c;N[j]=w[i*3]*c+w[i*3+2]*d;N[j+1]=w[i*3+1];N[j+2]=-w[i*3]*d+w[i*3+2]*c;}k+=m;});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.computeBoundingSphere();const m=new T.Mesh(g,MINI300.mat(sheet));m.castShadow=m.receiveShadow=true;return m;}
 // 길게 이어지는 것은 구역마다 나눔 (안 보이는 구역은 그리지 않음)
 function bags(L,sheet,G=36){const by=new Map();for(const q of L){const k=floor(q[1]/G)+','+floor(q[3]/G);(by.get(k)||by.set(k,[]).get(k)).push(q);}return[...by.values()].map(l=>{const m=bag(l,sheet);m.castShadow=true;m.raycast=()=>{};return m;});}
 // ── 계절 ──
 const nowS=()=>LANDPAINT.seasonOf(GD(floor(gameMin/1440)).m);let SE='';
 function season(){const s=nowS();if(s===SE)return;SE=s;MINI300.season(s);}
 {const f=landMonth;landMonth=function(m){f(m);const s=LANDPAINT.seasonOf(m);SE=s;MINI300.season(s);};}SE=window.TREE0||'';
 // ── 천년숲 자리 (모두 숲 안의 자리) ──
 const W=32,D=28,TOP=.17,LOOP=[[-.5,12.7],[-7.5,9.1],[-11.2,3.7],[-10,-4.2],[-6.5,-9.3],[.1,-10.6],[7.8,-7.7],[11.0,-2.4],[10.3,4.6],[6.2,9.8],[-.5,12.7]],BARE=[[-10.9,3.4],[-7.2,1.2],[-4.7,-2.2],[.4,-4.5],[5.9,-3.2],[10.9,-2.1]];
 const cur=(P,n)=>new T.CatmullRomCurve3(P.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal').getSpacedPoints(n).map(p=>[p.x,p.z]),A=cur(LOOP,72),C=cur(BARE,34);
 const dl=(P,x,z)=>{let d=1e9;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,e]=P[i],u=c-a,v=e-b,t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=min(d,hypot(a+u*t-x,b+v*t-z));}return d;};
 // 나무·풀·바위 놓기 : 늘 같은 자리
 const TR=[],UN=[],LAMP=[[-7.4,10.8],[-12.5,3.2],[-11.4,-4.6],[-2,-12],[8.9,-9.4],[12.2,-2.2],[11.5,5.9],[6.5,11.1]],SEAT=[[-8.3,7.8,.5],[-7.1,-5.9,-.6],[8.3,5.9,-.4],[4.1,-8,.2],[3.5,4.2,0]],GI=[-.3,3];
 {let s=520917;const R=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;},put=(x,z,r)=>{if(abs(x)>15.2||z>13.2||z<-13.2||dl(A,x,z)<1.02+r||dl(C,x,z)<.68+r||hypot(x-GI[0],z-GI[1])<4.75||hypot(x+6.3,z+8.3)<2.9||abs(x+.5)<3.3&&z>10.4||hypot(x+8.8,z-4.1)<1.5||hypot(x+11.9,z-1.6)<1.9)return false;for(const[a,b]of SEAT)if(hypot(x-a,z-b)<1.15)return false;for(const[a,b]of LAMP)if(hypot(x-a,z-b)<.7)return false;return true;};
  // 어떤 나무 : 남서쪽 자작나무, 북동쪽 소나무, 길가와 들머리는 단풍·벚나무, 나머지는 참나무
  const kind=(x,z)=>{const q=R(),d=dl(A,x,z);if(z>8.6&&q<.62)return'trCherry';if(x<-6&&z>-7&&z<8&&q<.62)return'trBirch';if(x+(-z)*.8>10&&q<.72)return q<.4?'trPine':'trPine2';if(d<2.6&&q<.55)return'trMaple';return q<.62?'trOak':q<.78?'trMaple':q<.90?'trPine2':'trBirch';};
  for(let z=-12.7;z<13;z+=2.34)for(let x=-14.8;x<15;x+=2.4){const X=x+(R()-.5)*1.15,Z=z+(R()-.5)*1.05;if(!put(X,Z,.72)){R();R();continue;}if(TR.some(t=>hypot(t[1]-X,t[3]-Z)<1.75))continue;const k=kind(X,Z);TR.push([k,X,TOP-.03,Z,R()*6.283,.80+R()*.36,.94+R()*.16]);}
  const some=(id,n,r,s0,s1)=>{let c=0;for(let q=0;q<n*14&&c<n;q++){const x=(R()-.5)*30,z=(R()-.5)*26;if(!put(x,z,r)||TR.some(t=>hypot(t[1]-x,t[3]-z)<.42)||UN.some(t=>hypot(t[1]-x,t[3]-z)<.62))continue;UN.push([id,x,TOP-.02,z,R()*6.283,s0+R()*(s1-s0)]);c++;}};
  some('fsMush',7,.55,.75,1);some('fsRock',13,.42,.7,1.5);some('fsBush',20,.42,.7,1.1);some('fsFern',30,.25,.7,1.25);
  // 들꽃은 길가 볕 드는 곳에
  for(let q=0,c=0;q<700&&c<30;q++){const x=(R()-.5)*29,z=(R()-.5)*25;if(!put(x,z,.16)||min(dl(A,x,z)-1.02,dl(C,x,z)-.68)>.9||UN.some(t=>hypot(t[1]-x,t[3]-z)<.55))continue;UN.push(['fsFlower',x,TOP-.02,z,R()*6.283,.9+R()*.5]);c++;}
  // 천년나무 둘레 꽃밭
  for(let i=0;i<14;i++){const a=i/14*2*PI+.2;UN.push([i%3===1?'fsBush':'fsFlower',GI[0]+cos(a)*2.55,TOP-.02,GI[1]+sin(a)*2.25,a*3,i%3===1?.62:1.1]);}}
 FOREST_TREES=TR.map(t=>[t[1],t[3]]);FOREST_TREES.push([GI[0],GI[1]]);
 // ── 땅 : 높이 h(x,z) 를 받아 땅 그림을 그대로 이어 붙임 ──
 const landM=land.material.clone();landM.map=land.material.map;landM.vertexColors=true;landM.userData={growSurface:1};landM.color=land.material.color;landM.emissive=land.material.emissive;landM.userData.land520=1;landM.onBeforeCompile=function(s,r){land.material.onBeforeCompile.call(this,s,r);};landM.customProgramCacheKey=()=>'g520'+land.material.customProgramCacheKey();
 const EARTH=new T.MeshStandardMaterial({map:RTEX.on?RTEX.tex('dirt'):null,color:'#f0e2c6',roughness:.95}),CLAY=new T.MeshStandardMaterial({map:RTEX.on?RTEX.tex('dirt'):null,color:'#ef9f74',roughness:.95}),EDGE=new T.MeshStandardMaterial({map:RTEX.on?RTEX.tex('cobble'):null,color:'#efe6d6',roughness:.95}),SLAB=new T.MeshStandardMaterial({map:RTEX.on?RTEX.tex('slab'):null,color:'#e8dfcc',roughness:.95});for(const m of[EARTH,CLAY,EDGE,SLAB])m.userData.growSurface=1;
 const shadeT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(38,58,22,.52)');r.addColorStop(.55,'rgba(42,62,24,.34)');r.addColorStop(1,'rgba(44,64,26,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c);})(),SHADE=new T.MeshBasicMaterial({map:shadeT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const mesh=(P,N,U,X,m,Cc)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(N.length)g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));if(Cc)g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));g.setIndex(X);if(!N.length)g.computeVertexNormals();const q=new T.Mesh(g,m);q.receiveShadow=true;return q;};
 const lampMat=growGlowMaterial(0xffdf9d,'park');
 // h : 숲 자리의 땅 높이(모형 바닥이 0) · uv : 그 자리가 땅 그림의 어디인지 · null 이면 고른 판 (고르는 화면)
 function build(h,uv){const g=new T.Group(),H=h||(()=>TOP),q=1,nx=W/q,nz=D/q,P=[],U=[],X=[],Cc=[],nz1=nz+1,sm=(x,z)=>.5+.5*sin(x*.9+1.3*sin(z*.7))*cos(z*.8+.9*sin(x*.6));
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const x=-W/2+i*q,z=-D/2+j*q,e=min(W/2-abs(x),D/2-abs(z)),k=ss(.2,3.2,e)*(.75+.25*sm(x,z));P.push(x,H(x,z),z);const w=uv?uv(x,z):[.5+x*.004,.5+z*.004];U.push(...w);Cc.push(1-.20*k,1-.075*k,1-.24*k);if(i<nx&&j<nz){const a=i*nz1+j;X.push(a,a+1,a+nz1,a+1,a+nz1+1,a+nz1);}}
  // 테두리를 살짝 땅속으로 (틈이 보이지 않게)
  const RN=[],r0=P.length/3,rim=(x0,z0,x1,z1)=>{const n=Math.round(hypot(x1-x0,z1-z0));for(let i=0;i<n;i++){const a=[x0+(x1-x0)*i/n,z0+(z1-z0)*i/n],b=[x0+(x1-x0)*(i+1)/n,z0+(z1-z0)*(i+1)/n],o=P.length/3;for(const p of[a,b])for(const y of[0,1]){P.push(p[0],H(...p)-(y?h?1.1:.17:0),p[1]);U.push(...(uv?uv(...p):[.5,.5]));const w=!h||abs(p[0]+.5)<4.8&&p[1]>D/2-.1,k=w?(y?.66:.90):1;Cc.push(k,k,k*(w?.92:1));RN.push(w?0:1);}X.push(o,o+1,o+2,o+1,o+3,o+2);}};rim(-W/2,D/2,W/2,D/2);rim(W/2,D/2,W/2,-D/2);rim(W/2,-D/2,-W/2,-D/2);rim(-W/2,-D/2,-W/2,D/2);
  const fl=mesh(P,[],U,X,landM,Cc);{const n=fl.geometry.attributes.normal;RN.forEach((u,i)=>{if(u)n.setXYZ(r0+i,0,1,0);});}g.add(fl);
  // 길 : 가운데 흙, 양옆 작은 돌
  const way=(L,w,m,y,tile)=>{for(const[a,b,mt,dy,tl]of[[-w,w,m,0,tile],[-w-.17,-w+.05,EDGE,.022,1.5],[w-.05,w+.17,EDGE,.022,1.5]]){const P=[],U=[],X=[],N=[],K=mt===m?4:1;let len=0;for(let i=0;i<L.length;i++){const p=L[max(0,i-1)],r=L[min(L.length-1,i+1)],l=hypot(r[0]-p[0],r[1]-p[1])||1,tx=(r[0]-p[0])/l,tz=(r[1]-p[1])/l;if(i)len+=hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);for(let k=0;k<=K;k++){const o=a+(b-a)*k/K,x=L[i][0]-tz*o,z=L[i][1]+tx*o;P.push(x,H(x,z)+y+dy,z);N.push(0,1,0);U.push(o/tl,len/tl);}if(i<L.length-1)for(let k=0;k<K;k++){const s=i*(K+1)+k;X.push(s,s+1,s+K+1,s+1,s+K+2,s+K+1);}}g.add(mesh(P,N,U,X,mt));}};
  way(A,.98,EARTH,.045,3.2);way(C,.62,CLAY,.030,2.6);way([[-.5,12.4],[-.5,13.2],[-.5,14.0]],1.55,EARTH,.040,3.2);
  // 볕 드는 빈터 : 돌바닥과 가운데 흙
  const disc=(x,z,a,b,m,y,tile,n=30)=>{const P=[x,H(x,z)+y,z],N=[0,1,0],U=[x/tile,z/tile],X=[];for(let i=0;i<=n;i++){const t=i/n*2*PI,k=1+.035*sin(t*5+1)+.025*sin(t*8),X0=x+cos(t)*a*k,Z0=z+sin(t)*b*k;P.push(X0,H(X0,Z0)+y,Z0);N.push(0,1,0);U.push(X0/tile,Z0/tile);if(i<n)X.push(0,i+2,i+1);}g.add(mesh(P,N,U,X,m));};
  disc(GI[0],GI[1],4.30,3.92,SLAB,.036,2.6);disc(GI[0],GI[1],2.95,2.62,EARTH,.050,3.0);disc(-6.3,-8.0,2.35,2.1,EARTH,.034,3);disc(-11.95,1.65,1.45,1.35,SLAB,.032,2.2,20);
  // 나무 아래 그늘
  {const P=[],N=[],U=[],X=[];const pad=(x,z,r,y=.022)=>{const o=P.length/3;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x+a*r,H(max(-W/2,min(W/2,x+a*r)),max(-D/2,min(D/2,z+b*r)))+y,z+b*r);N.push(0,1,0);U.push(a*.5+.5,b*.5+.5);}X.push(o,o+2,o+1,o,o+3,o+2);};for(const t of TR)if(abs(t[1])<14.4&&abs(t[3])<12.4)pad(t[1],t[3],1.55*t[5]);pad(...GI,3.5,.062);pad(-6.3,-8.3,2.3,.045);const m=mesh(P,N,U,X,SHADE);m.renderOrder=1;m.raycast=()=>{};g.add(m);}
  const y=(x,z,d=0)=>H(x,z)+d,at=L=>L.map(t=>{const q=t.slice();q[2]=H(t[1],t[3])-.03;return q;});
  g.add(bag([...at(TR),['trGiant',GI[0],y(...GI,.04),GI[1],.4,.93]],'tree'));
  const it=[...at(UN),['fsRing',GI[0],y(...GI,.05),GI[1],-.05,1.06],['fsGate',-.5,y(-.5,12.6),12.65,0],['fsShelter',-6.3,y(-6.3,-8.3),-8.3,0],['fsSign',-8.8,y(-8.8,3.1),3.1,.12],['fsWash',-11.95,y(-11.95,1.65,.02),1.65,PI/2,.88]];
  for(const[x,z,a]of SEAT)it.push(['fsBench',x,y(x,z,.02),z,a]);for(const[x,z]of LAMP){const a=Math.atan2(-z,-x);it.push(['fsLamp',x,y(x,z),z,-a]);}for(const x of[-2.35,1.35])it.push(['fsLamp',x,y(x,10.9),10.9,x<0?0:PI,.86]);
  g.add(bag(it,'nat'));
  // 등불이 켜지는 자리
  const bx=new T.BoxGeometry(1,1,1),gl=(x,y0,z,s=1)=>{const m=new T.Mesh(bx,lampMat);m.position.set(x,y0,z);m.scale.set(.15*s,.23*s,.15*s);g.add(m);};for(const[x,z]of LAMP){const a=Math.atan2(-z,-x);gl(x+.36*cos(a),y(x,z,1.77),z+.36*sin(a));}for(const x of[-2.35,1.35])gl(x+(x<0?.31:-.31),y(x,10.9,1.52),10.9,.86);gl(-6.3,y(-6.3,-8.3,1.80),-8.3,1.2);
  g.traverse(o=>{if(o.isMesh)o.userData.g520=1;});g.userData.native222='millenniumForest';g.userData.parkTrees=TR.length+1;return g;}
 let flat=null;MAKE.millenniumForest=()=>{if(!flat)flat=build(null,null);const g=new T.Group();for(const m of flat.children)g.add(m.clone());g.userData.native222='millenniumForest';g.userData.parkTrees=flat.userData.parkTrees;return g;};
 // ── 실제로 놓을 때 : 가장자리가 땅으로 내려가는 언덕 (들머리만 계단처럼 곧게) ──
 const HF=new WeakMap();
 function hill(x0,z0,y0,rot){const a=-rot*PI/2,c=cos(a),s=sin(a),wx=(x,z)=>x0+x*c+z*s,wz=(x,z)=>z0-x*s+z*c;
  const h=(x,z)=>{const g=groundAt(wx(x,z),wz(x,z))-y0+.012,e=min(W/2-abs(x),D/2-abs(z)),en=ss(4.6,3.0,abs(x+.5))*ss(8,10,z),t=max(en,ss(0,2.5+.6*sin(x*.7+z*.5),e));return g+(TOP-g)*t;};
  return{h,uv:(x,z)=>[wx(x,z)/(2*HX)+.5,.5-wz(x,z)/(2*HZ)]};}
 {const mb=makeBuilt;makeBuilt=function(k,i0,j0,rot){const r=mb(k,i0,j0,rot);if(k!=='millenniumForest')return r;try{for(const c of r.g.children.slice())if(c!==r.m&&c.isMesh&&c.geometry.type==='BoxGeometry')r.g.remove(c);const p=r.g.position,q=hill(p.x,p.z,p.y+r.m.position.y,rot),m=build(q.h,q.uv);r.m.clear();for(const x of m.children.slice())r.m.add(x);HF.set(r.m,q);}catch(e){console.warn('천년숲',e);}return r;};}
 // 비탈에 지은 시설의 높은 축대 : 민벽 대신 돌로 쌓은 모습
 if(RTEX.on&&(window.ROAD_IMG||{}).stone){const mb=makeBuilt,SM=new T.MeshStandardMaterial({map:RTEX.tex('stone'),color:'#e9dfcd',roughness:.95});SM.userData.growSurface=1;makeBuilt=function(k,i0,j0,rot){const r=mb(k,i0,j0,rot);for(const c of r.g.children)if(c!==r.m&&c.isMesh&&c.geometry.type==='BoxGeometry'&&c.geometry.parameters.height>1.05&&!c.material.map){const g=c.geometry,{width:w,height:h,depth:d}=g.parameters,u=g.attributes.uv,q=2.3;for(let i=0;i<24;i++){const f=i>>2,[a,b]=f<2?[d,h]:f<4?[w,d]:[w,h];u.setXY(i,u.getX(i)*a/q,u.getY(i)*b/q);}c.material=SM;}return r;};}
 // 숲 안 (x,z 는 세상 자리) 의 바닥 높이 · 숲이 아니면 null
 function forestY(o,x,z){const q=o&&o.m&&HF.get(o.m);if(!q)return null;const a=-o.rot*PI/2,c=cos(a),s=sin(a),dx=x-o.g.position.x,dz=z-o.g.position.z,lx=dx*c-dz*s,lz=dx*s+dz*c;return o.g.position.y+o.m.position.y+q.h(max(-W/2,min(W/2,lx)),max(-D/2,min(D/2,lz)))+.06;}
 // ── 다람쥐 셋 · 봄 꽃잎 · 가을 낙엽 ──
 const SQ=[],M4=new T.Matrix4(),QT=new T.Quaternion(),ET=new T.Euler(),V=new T.Vector3(),SC=new T.Vector3(),sqM=new T.InstancedMesh(MINI300.geo('squirrel'),MINI300.mat('nat'),3);sqM.count=0;sqM.visible=false;sqM.frustumCulled=false;sqM.raycast=()=>{};scene.add(sqM);
 const LN=26,lfG=new T.PlaneGeometry(.17,.12),lfM=new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide}),lf=new T.InstancedMesh(lfG,lfM,LN),LF=[];lf.count=0;lf.visible=false;lf.frustumCulled=false;lf.raycast=()=>{};scene.add(lf);for(let i=0;i<LN;i++)LF.push({u:Math.random(),x:0,z:0,p:Math.random()*9,r:.6+Math.random()*.5,on:0});
 const COLR={spring:'#f7bccd',autumn:'#ee9a3e'};let cl='';const wd=(o,x,z)=>{const a=-o.rot*PI/2,c=cos(a),s=sin(a);return[o.g.position.x+x*c+z*s,o.g.position.z-x*s+z*c];};
 let fo=null,ft=0,clk=0;function tick(dt,now){if(now>ft){ft=now+1500;season();landM.emissiveIntensity=land.material.emissiveIntensity;fo=null;let b=70*70;for(const o of built)if(o.k==='millenniumForest'&&o.t>=1&&!o.dead&&HF.has(o.m)){const d=(o.g.position.x-camera.position.x)**2+(o.g.position.z-camera.position.z)**2;if(d<b){b=d;fo=o;}}}
  if(!fo){if(sqM.visible){sqM.visible=lf.visible=false;}return;}const d=speed>0?min(.1,max(0,dt)):0;clk+=d;const hr=gameMin/60%24;
  // 다람쥐 : 나무 밑에서 두리번거리다가 다음 나무로 통통
  if(!SQ.length||SQ.o!==fo){SQ.length=0;SQ.o=fo;for(let i=0;i<3;i++){const t=TR[(i*17+5)%TR.length];SQ.push({x:t[1]+.5,z:t[3]+.4,h:i*2,t:i*2+1,g:null,ph:i*2.3});}}
  let n=0;const day=hr>6&&hr<19.5;if(day)for(const q of SQ){if(!q.g){q.t-=d;if(q.t<0){let b=null;for(let k=0;k<9&&!b;k++){const t=TR[floor(Math.random()*TR.length)],e=hypot(t[1]-q.x,t[3]-q.z);if(e>1.5&&e<6.5&&abs(t[1])<13&&abs(t[3])<11)b=[t[1]+.45*sin(k*2+q.ph),t[3]+.45*cos(k*2+q.ph)];}q.g=b;q.t=2+Math.random()*5;}}
    let y=0,rx=0;if(q.g){const dx=q.g[0]-q.x,dz=q.g[1]-q.z,l=hypot(dx,dz),w=Math.atan2(dx,dz)-q.h;q.h+=Math.atan2(sin(w),cos(w))*min(1,d*9);const v=2.3*d;if(l<.15)q.g=null;else{q.x+=dx/l*min(l,v);q.z+=dz/l*min(l,v);}y=abs(sin(clk*9+q.ph))*.16;rx=.35-.25*sin(clk*18+q.ph*2);}else q.h+=sin(clk*.9+q.ph)>.86?d*2.4*(q.ph>2?1:-1):0;
    const[X,Z]=wd(fo,q.x,q.z);sqM.setMatrixAt(n++,M4.compose(V.set(X,forestY(fo,X,Z)-.05+y,Z),QT.setFromEuler(ET.set(rx,q.h-fo.rot*PI/2,0,'YXZ')),SC.set(1.05,1.05,1.05)));}
  sqM.count=n;sqM.visible=n>0;if(n)sqM.instanceMatrix.needsUpdate=true;
  const CO=COLR[SE];if(!CO||!day||(fo.g.position.x-camera.position.x)**2+(fo.g.position.z-camera.position.z)**2>42*42){lf.visible=false;return;}
  if(cl!==SE){cl=SE;lfM.color.set(CO);}
  LF.forEach((q,i)=>{q.u+=d*.11*q.r;if(q.u>1||!q.on){q.on=1;if(q.u>1)q.u=0;const t=TR[floor(Math.random()*TR.length)];q.x=t[1]+(Math.random()-.5)*1.6;q.z=t[3]+(Math.random()-.5)*1.6;}const u=q.u,x=max(-15,min(15,q.x+sin(clk*.9+q.p)*.5+u*1.1)),z=max(-13,min(13,q.z+cos(clk*.7+q.p)*.4)),[X,Z]=wd(fo,x,z),y=forestY(fo,X,Z)+.03+max(0,1-u*1.18)*2.6,k=min(1,u*8)*min(1,(1-u)*8);lf.setMatrixAt(i,M4.compose(V.set(X,y,Z),QT.setFromEuler(ET.set(u>.85?PI/2:clk*1.3*q.r+q.p,q.p+clk*.8,u>.85?0:sin(clk*1.7+q.p)*.8)),SC.set(k,k,k)));});lf.count=LN;lf.visible=true;lf.instanceMatrix.needsUpdate=true;}
 {const f=fxFrame;let er=0;fxFrame=function(dt,now){f(dt,now);try{tick(dt,now);}catch(e){if(er++<2)console.warn('숲',e);}};}
 return{bag,bags,build,forestY,season,TR,UN,get se(){return SE;}};})();
