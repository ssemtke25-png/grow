// ════════════════════════════════════════════════════════════════
// 79. 그래픽 가속이 꺼진 브라우저용 그리기 (2.7.5) — 엣지처럼 CPU 로만 그리는 PC 에서만 저절로 켜짐
//   안 움직이는 도시(땅·길·건물·나무·세워 둔 차)는 따로 한 번 그려 두고(정지층),
//   매 장면은 그 그림 위에 움직이는 것(사람·차·기차·구름)만 새로 그림 → 앞뒤 가림은 깊이까지 같이 저장해서 그대로
//   · 카메라가 움직이면 : 도시를 그때그때 빠르게 다시 그림 (느리면 도시 그림만 해상도를 살짝 낮춤)
//   · 카메라가 멈추면   : 지금까지와 똑같은 4배 부드러운 가장자리로, 여러 장면에 나눠 다시 그려 바꿔 끼움
//   · 해 질 녘·비·눈    : 새 빛으로 다시 그린 그림을 천천히 겹쳐 넘김
//   · 짓기·허물기·길 깔기 : 바뀐 순간 바로 다시 그림
//   주소 끝 ?soft=1 억지로 켜기 · ?soft=0 끄기 (비교용) · 그림자를 켠 화질에서는 예전 방식 그대로
// ════════════════════════════════════════════════════════════════
const growSoft275=(()=>{
 const T=THREE,gl=renderer.getContext(),NAME=GL_INFO.n;
 if(!SOFT_ON||!renderer.capabilities.isWebGL2)return{on:false,name:NAME,soft:SOFT_GL,stats:()=>null};

 renderer.debug.checkShaderErrors=false;   // 재질을 처음 쓸 때 검사하느라 멈칫하지 않게
 // ── 1. 그림 판 : A 움직일 때 · F0,F1 멈췄을 때(다듬은 것) · MS 4배 부드러운 판 ──
 const Z=new T.Vector2();let W=0,H=0,A=null,F=[null,null,null],MS=null,DS=null,OUT=null,lost=false;
 function mkRT(){const rt=new T.WebGLRenderTarget(W,H,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,generateMipmaps:false,stencilBuffer:false,depthBuffer:true});rt.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);rt.scissorTest=true;return rt;}
 function mkMS(){const rt=new T.WebGLRenderTarget(W,H,{format:T.RGBAFormat,generateMipmaps:false,stencilBuffer:false,depthBuffer:false});renderer.setRenderTarget(rt);const pr=renderer.properties.get(rt),own=pr.__webglFramebuffer;renderer.setRenderTarget(null);
  const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),f=gl.createFramebuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,W,H);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,W,H);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  if(!ok){gl.deleteFramebuffer(f);gl.deleteRenderbuffer(c);gl.deleteRenderbuffer(d);rt.dispose();return null;}
  gl.deleteFramebuffer(own);pr.__webglFramebuffer=f;return{rt,f,c,d};}
 function drop(){for(const r of[A,...F,OUT])if(r){r.depthTexture.dispose();r.dispose();}for(const q of[MS,DS])if(q){q.rt.dispose();gl.deleteRenderbuffer(q.c);gl.deleteRenderbuffer(q.d);}A=F[0]=F[1]=F[2]=OUT=MS=DS=null;shown=prev=job=null;}
 function resize(){renderer.getDrawingBufferSize(Z);if(Z.x===W&&Z.y===H&&A)return;drop();W=Z.x;H=Z.y;A=mkRT();}
 // 4배 판 → 보통 판 (색 + 깊이)
 function resolve(ms,to,depth){to.scissorTest=false;renderer.setRenderTarget(to);const f=renderer.properties.get(to).__webglFramebuffer;renderer.setRenderTarget(null);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,depth?gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT:gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}

 // ── 2. 그려 둔 도시를 화면에 붙이기 (색 + 깊이) ──
 const qm=new T.ShaderMaterial({uniforms:{tA:{value:null},dA:{value:null},tB:{value:null},sA:{value:new T.Vector4(1,1,1,1)},sB:{value:new T.Vector4(1,1,1,1)},k:{value:1},gain:{value:1}},depthFunc:T.AlwaysDepth,blending:T.NoBlending,fog:false,toneMapped:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform sampler2D tA,tB;uniform highp sampler2D dA;uniform vec4 sA,sB;uniform float k,gain;varying vec2 v;void main(){vec2 a=min(v*sA.xy,sA.zw);vec3 c=texture2D(tA,a).rgb;if(k<.999)c=mix(texture2D(tB,min(v*sB.xy,sB.zw)).rgb,c,k);gl_FragColor=vec4(c*gain,1.);gl_FragDepth=texture2D(dA,a).r;}'});
 const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);{const q=new T.Mesh(new T.PlaneGeometry(2,2),qm);q.frustumCulled=false;qs.add(q);}
 let shown=null,prev=null,fadeT=0,fadeD=0,fadeL=false;   // {rt,m:배율,id,sig}
 function paste(gain){const u=qm.uniforms,set=(v,L)=>v.set(L.mx,L.my,L.mx-.5/W,L.my-.5/H);u.tA.value=shown.rt.texture;u.dA.value=shown.rt.depthTexture;set(u.sA.value,shown);let k=1;
  if(prev){k=Math.min(1,(performance.now()-fadeT)/fadeD);if(k>=1)prev=null;else{u.tB.value=prev.rt.texture;set(u.sB.value,prev);if(!fadeL)k=k*k*(3-2*k);}}
  u.k.value=k;u.gain.value=gain;renderer.render(qs,qc);}
 // 다 그린 그림을 그대로 화면에
 const cm=new T.ShaderMaterial({uniforms:{t:{value:null},s:{value:new T.Vector4(1,1,1,1)}},depthTest:false,depthWrite:false,blending:T.NoBlending,fog:false,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;uniform vec4 s;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,min(v*s.xy,s.zw)).rgb,1.);}'}),cs=new T.Scene();{const q=new T.Mesh(new T.PlaneGeometry(2,2),cm);q.frustumCulled=false;cs.add(q);}
 function toScreen(rt,mx=1,my=1){cm.uniforms.t.value=rt.texture;cm.uniforms.s.value.set(mx,my,mx-.5/W,my-.5/H);renderer.setRenderTarget(null);const a=renderer.autoClear;renderer.autoClear=false;renderer.render(cs,qc);renderer.autoClear=a;}

 // ── 3. 정지층 전용 모형 : 땅은 16×16 조각 · 붙박이 「찍어 그리기」는 구역별 덩어리 (CPU 로 그릴 땐 하나하나 찍는 게 비쌈) ──
 const root=new T.Group();root.name='soft275';root.visible=false;scene.add(root);
 // 땅은 16×16 칸씩 묶음 · A 보통 땅 · B 기차 굴 입구가 있는 묶음 (구멍을 내는 원래 재질로)
 const LR=(()=>{const ix=geo.index.array,st=16,I=new Uint32Array(ix.length),cells=[];const fill=()=>{let w=0;cells.length=0;for(let pj=0;pj<SEG;pj+=st)for(let pi=0;pi<SEG;pi+=st){const a=w/3;for(let j=pj;j<Math.min(SEG,pj+st);j++)for(let i=pi;i<Math.min(SEG,pi+st);i++)for(let q=0;q<6;q++)I[w++]=ix[(j*SEG+i)*6+q];cells.push([a,w/3]);}};
  const mk=()=>{const m=new T.Mesh(geo,land.material);m.matrixWorld=land.matrixWorld;m.userData.far=1e5;return m;},A=mk(),B=mk();let ver=-1,key=null;
  return{A,B,tick(){const P=geo.attributes.position,u=renderer.properties.get(land.material).uniforms,k=u&&u.railCuts?u.railCuts.value:0;if(ver===P.version&&key===k)return;ver=P.version;key=k;fill();const cuts=k||[],a=[],b=[];
   for(const[s,t]of cells){const c=growLight275.boxOf(P.array,I,s,t,[[s,t]]);c.hy+=.2;c.r+=.2;(k&&cuts.some(q=>Math.hypot(q.x-c.x,q.z-c.z)<c.r+18)?b:a).push(c);}
   A.userData.L275={P:P.array,I:[I],E:[],cells:a};B.userData.L275={P:P.array,I:[I],E:[],cells:b};}};})();
 const BAKED=new Map();   // 찍어 그리기 원본 → 덩어리들
 const E_BAKE=[.06,.09,.12,.18,.25,.35,.5,.7,1,1.4];
 function bake(im){const g0=im.geometry,mt=im.material,A0=g0.attributes,src=g0.index?g0.index.array:null,bn=A0.position.count,col=im.instanceColor?im.instanceColor.array:null,uv=mt.map&&A0.uv?A0.uv.array:null,vc=mt.vertexColors&&A0.color?A0.color:null;
  const P=A0.position.array,N=A0.normal.array,E=im.instanceMatrix.array,n=im.count,L=[];
  for(let i=0;i<n;i++)L.push([Math.floor(E[i*16+12]/24)*4096+Math.floor(E[i*16+14]/24),i]);L.sort((a,b)=>a[0]-b[0]);   // 가까이 있는 것끼리 잇달아
  let mat=mt;if(col){mat=mt.clone();mat.vertexColors=true;mat.onBeforeCompile=mt.onBeforeCompile;mat.customProgramCacheKey=mt.customProgramCacheKey;}
  const v=new T.Vector3(),M=im.matrixWorld,NM=new T.Matrix3().getNormalMatrix(M),plain=M.equals(new T.Matrix4()),V=n*bn,p=new Float32Array(V*3),q=new Int8Array(V*4),c=(col||vc)?new Uint8Array(V*4):null,w=uv?new Float32Array(V*2):null,I=src?(V>65535?new Uint32Array(n*src.length):new Uint16Array(n*src.length)):null;let o=0,at=0;
  for(const[,i]of L){const e=i*16,a0=E[e],a1=E[e+1],a2=E[e+2],b0=E[e+4],b1=E[e+5],b2=E[e+6],c0=E[e+8],c1=E[e+9],c2=E[e+10],tx=E[e+12],ty=E[e+13],tz=E[e+14],da=a0*a0+a1*a1+a2*a2||1,db=b0*b0+b1*b1+b2*b2||1,dc2=c0*c0+c1*c1+c2*c2||1;
   if(src)for(let k=0;k<src.length;k++)I[at++]=src[k]+o;
   for(let k=0;k<bn;k++,o++){const x=P[k*3],y=P[k*3+1],z=P[k*3+2];v.set(a0*x+b0*y+c0*z+tx,a1*x+b1*y+c1*z+ty,a2*x+b2*y+c2*z+tz);if(!plain)v.applyMatrix4(M);p[o*3]=v.x;p[o*3+1]=v.y;p[o*3+2]=v.z;
    const nx=N[k*3]/da,ny=N[k*3+1]/db,nz=N[k*3+2]/dc2;v.set(a0*nx+b0*ny+c0*nz,a1*nx+b1*ny+c1*nz,a2*nx+b2*ny+c2*nz);if(!plain)v.applyMatrix3(NM);v.normalize();q[o*4]=Math.round(v.x*127);q[o*4+1]=Math.round(v.y*127);q[o*4+2]=Math.round(v.z*127);
    if(c){const r=col?col[i*3]:1,g=col?col[i*3+1]:1,b=col?col[i*3+2]:1;c[o*4]=Math.min(255,Math.round((vc?vc.getX(k):1)*r*255));c[o*4+1]=Math.min(255,Math.round((vc?vc.getY(k):1)*g*255));c[o*4+2]=Math.min(255,Math.round((vc?vc.getZ(k):1)*b*255));}
    if(w){w[o*2]=uv[k*2];w[o*2+1]=uv[k*2+1];}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(q,4),3,0,true));if(c)g.setAttribute('color',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(c,4),3,0,true));if(w)g.setAttribute('uv',new T.BufferAttribute(w,2));if(I)g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();
  // 멀리 있는 것용 가벼운 단계 : 한 개를 줄여 놓고 번호만 되풀이
  const q0=g0.index?g0.toNonIndexed():g0,nt=(src?src.length:bn)/3;let sc=0;for(let i=0;i<n;i++){const e=i*16;sc=Math.max(sc,Math.hypot(E[e],E[e+1],E[e+2]),Math.hypot(E[e+4],E[e+5],E[e+6]),Math.hypot(E[e+8],E[e+9],E[e+10]));}sc*=M.getMaxScaleOnAxis()||1;
  const lv=nt>12?growLight275.simplify(q0.attributes.position.array,q0.attributes.normal.array,null,nt*3,E_BAKE.map(e=>e/(sc||1))):[],IX=[I],LN=[nt];
  for(const r of lv){const l=r.length,X=new(V>65535?Uint32Array:Uint16Array)(n*l);for(let k=0,w=0;k<n;k++)for(let t=0;t<l;t++)X[w++]=(src?src[r[t]]:r[t])+k*bn;IX.push(X);LN.push(l/3);}
  const cells=[];for(let k=0,s=0;k<=n;k++)if(k===n||L[k][0]!==L[s][0]){cells.push(growLight275.boxOf(p,I,s*nt,k*nt,LN.map(t=>[s*t,k*t])));s=k;}
  const grp=new T.Group(),m=new T.Mesh(g,mat);m.userData.L275={P:p,I:IX,E:lv.length?E_BAKE:[],cells};m.raycast=()=>{};m.renderOrder=im.renderOrder;m.matrixAutoUpdate=false;m.userData.px=canPx(m);m.layers.mask=m.userData.px?1:2;grp.add(m);
  root.add(grp);im.layers.mask=1;BAKED.set(im,{grp,mat,mt,E:im.instanceMatrix.array.slice(0,im.count*16),v:im.instanceMatrix.version,c:im.instanceColor?im.instanceColor.version:0,n});}
 function unbake(im){const b=BAKED.get(im);if(!b)return;BAKED.delete(im);root.remove(b.grp);for(const m of b.grp.children)m.geometry.dispose();if(b.mat!==b.mt)b.mat.dispose();const r=im.__s;if(r){r.t1=performance.now();r.a=0;}}
 function instDiff(im,b){if(!im.parent||im.instanceColor&&im.instanceColor.version!==b.c)return null;const E=im.instanceMatrix.array,n=im.count;if(n===b.n){let q=0;const m=n*16;while(q<m&&E[q]===b.E[q])q++;if(q===m)return[];}
  const key=(A,o)=>Math.round(A[o+12]*50)+'|'+Math.round(A[o+13]*50)+'|'+Math.round(A[o+14]*50)+'|'+Math.round(A[o]*50)+'|'+Math.round(A[o+2]*50)+'|'+Math.round(A[o+5]*50),X=new Map(),B=[],g=im.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const put=(A,o)=>{wbS.copy(g.boundingSphere).applyMatrix4(wbM.fromArray(A,o).premultiply(im.matrixWorld));const c=wbS.center;B.push([c.x,c.y,c.z,wbS.radius+.05]);};
  for(let i=0;i<b.n;i++){const k=key(b.E,i*16);X.set(k,(X.get(k)||0)+1);}for(let i=0;i<n;i++){const k=key(E,i*16),c=X.get(k);if(c)X.set(k,c-1);else{put(E,i*16);if(B.length>120)return null;}}for(let i=0;i<b.n;i++){const k=key(b.E,i*16),c=X.get(k);if(c){X.set(k,c-1);put(b.E,i*16);if(B.length>240)return null;}}return B;}
 // 막 바뀌어 아직 다시 굽지 않은 것이 또 바뀌면 : 그때도 바뀐 것만 (길을 잇달아 깔 때 가로등 수백 개를 매 장면 새로 그리던 것)
 const INS=new Map(),copyI=im=>({E:im.instanceMatrix.array.slice(0,im.count*16),n:im.count,v:im.instanceMatrix.version,c:im.instanceColor?im.instanceColor.version:0});
 function instTick(){for(const[im,b]of INS){if(BAKED.has(im)||!im.parent||!im.__s){INS.delete(im);continue;}if(im.instanceMatrix.version===b.v&&im.count===b.n)continue;const B=instDiff(im,b),r=im.__s;if(!B){INS.delete(im);continue;}INS.set(im,copyI(im));r.skip=1;r.t1=performance.now();if(!B.length)continue;if(canP()&&r.a===layId){DIRT.push(...B);needSync=true;ocDrop();}else why('찍기바뀜');}}
 function bakedTick(){instTick();let ch=false;for(const[im,b]of BAKED){if(im.instanceMatrix.version!==b.v||im.count!==b.n){const B=instDiff(im,b);if(B&&!B.length){b.v=im.instanceMatrix.version;if(im.__s)im.__s.skip=1;}else if(B&&canP()){unbake(im);if(im.__s)im.__s.skip=im.__s.cov=1;INS.set(im,copyI(im));DIRT.push(...B);needSync=true;ocDrop();continue;}}
   if(im.instanceMatrix.version!==b.v||im.count!==b.n||(im.instanceColor?im.instanceColor.version:0)!==b.c||!im.parent){unbake(im);ch=true;continue;}
   if(b.grp.visible!==im.visible){b.grp.visible=im.visible;ch=true;}if(b.mat!==b.mt){b.mat.color.copy(b.mt.color);b.mat.emissive&&b.mat.emissive.copy(b.mt.emissive);b.mat.emissiveIntensity=b.mt.emissiveIntensity;b.mat.opacity=b.mt.opacity;}}return ch;}

 // ── 3-1. 앞면만 골라 그리기 ──
 //   CPU 로 그릴 땐 뒤를 보고 있어 어차피 안 보이는 면도 꼭짓점 셈이 다 들어감 → 카메라 쪽을 보는 면의 번호만 골라 넘김 (그림은 똑같음)
 // 8.8.0 휠 3차. 이동과 바로 뒤의 정지층 갱신에서 큰 묶음만 별도 번호표를 갖는다. 주소에 reuse880=1일 때만 사용.
 // 구역을 새로 고른 뒤 앞쪽 구역의 면 개수와 무관하게 같은 번호표를 재사용한다.
 const reuseOn880=new URLSearchParams(location.search).get('reuse880')==='1'&&T.REVISION==='128';
 const limit880=32*1048576,min880=192;
 let mem880=0,stat880=null;
 const list880=[],levels880=[];
 function begin880(){
  page16=page32=null;
  stat880={active:true,groups:0,hit:0,same:0,changed:0,created:0,writes:0,shared:0,indices:0,
   sharedBytes:0,writeBytes:0,baselineBytes:0,cacheBytes:mem880};
 }
 // 작은 묶음마다 WebGL을 따로 부르지 않는다. 같은 폭의 바뀐 번호표만 한 장에 이어 넣는다.
 // 현재 장면이 참조하는 장은 덮어쓰지 않는다. 세대가 달라진 옛 기록은 무효다.
 const pages880=[];
 let page16=null,page32=null;
 function claim880(Type,n){
  const small=Type===Uint16Array;
  let page=small?page16:page32;
  if(!page||page.used+n>page.index.count){
   const step=small?262144:131072,cap=Math.ceil(n/step)*step,bytes=cap*Type.BYTES_PER_ELEMENT;
   page=null;
   for(const q of pages880){
    if(q.last===faceN||q.index.count<cap||q.small!==small)continue;
    if(q.last===faceN-1&&mem880+bytes<=limit880/2)continue;
    if(!page||q.last<page.last||q.last===page.last&&q.index.count<page.index.count)page=q;
   }
   if(!page){
    if(mem880+bytes>limit880)return null;
    const index=new T.BufferAttribute(new Type(cap),1).setUsage(T.DynamicDrawUsage);
    index.onUpload(function(){this.updateRange.count=-1;});
    page={index,small,gen:0};pages880.push(page);mem880+=bytes;
   }
   page.last=faceN;page.gen++;page.used=0;page.fresh=true;
   if(small)page16=page;else page32=page;
  }
  return page;
 }
 function valid880(r){return r&&r.gen===r.page.gen;}
 function reuseMatch880(r,L,two,x,y,z,n,ver,idx){
  if(!valid880(r)||r.L!==L||r.ver!==ver||r.iv!==(idx?idx.version:-1)||r.two!==two||r.len!==n)return false;
  // 카메라의 묶음 좌표가 같을 때 또는 양면 재질일 때만 앞면 검사를 생략한다.
  if(!two&&(r.x!==x||r.y!==y||r.z!==z))return false;
  for(let j=0;j<n;j++){
   const c=list880[j],l=levels880[j],a=c.rng[l];
   if(r.cells[j]!==c||r.lod[j]!==l||r.src[j]!==L.I[l]||r.lo[j]!==a[0]||r.hi[j]!==a[1])return false;
  }
  return true;
 }
 function remember880(r,L,two,x,y,z,n,ver,idx){
  r.L=L;r.ver=ver;r.iv=idx?idx.version:-1;r.two=two;r.x=x;r.y=y;r.z=z;r.len=n;
  if(r.cells.length>n)r.cells.length=r.lod.length=r.src.length=r.lo.length=r.hi.length=n;
  for(let j=0;j<n;j++){
   const c=list880[j],l=levels880[j],a=c.rng[l];
   if(r.cells[j]!==c||r.lod[j]!==l||r.src[j]!==L.I[l]||r.lo[j]!==a[0]||r.hi[j]!==a[1]){
    r.cells[j]=c;r.lod[j]=l;r.src[j]=L.I[l];r.lo[j]=a[0];r.hi[j]=a[1];
   }
  }
 }
 function write880(p,s,count){
  let r=p.r880;
  if(valid880(r)&&r.count>=count){
   // 길이가 줄어도 앞부분이 모두 같으면 그리는 범위만 조정한다.
   const a=r.page.index.array,b=DI.array,start=r.start;
   let i=0;while(i<count&&a[start+i]===b[s+i])i++;
   if(i===count){r.page.last=faceN;r.count=count;stat880.same++;return r;}
  }
  // 0xffff는 WebGL2의 재시작 값. 정상적인 번호가 65534 이하일 때만 폭을 줄인다.
  const Type=p.pa.count<=65535?Uint16Array:Uint32Array;
  const page=claim880(Type,count);if(!page)return null;
  if(!r)r=p.r880={cells:[],lod:[],src:[],lo:[],hi:[]};
  const a=page.index.array;
  r.start=page.used;r.count=count;r.page=page;r.gen=page.gen;
  a.set(DI.array.subarray(s,s+count),r.start);page.used+=count;
  stat880.changed++;
  return r;
 }
 function commit880(){
  for(const page of pages880)if(page.fresh){
   page.fresh=false;
   const a=page.index;
   a.updateRange.offset=0;a.updateRange.count=page.used;
   stat880.writes++;
   // 처음 등록할 때는 r128이 전체 길이를 보내고, 그 뒤에는 사용한 범위만 보낸다.
   if(!a.version){stat880.created++;stat880.writeBytes+=a.array.byteLength;}
   else stat880.writeBytes+=page.used*a.array.BYTES_PER_ELEMENT;
   a.needsUpdate=true;
  }
  page16=page32=null;
 }
 // 4차 · ?pick880=1. 현재 시야·거리 단계·가림 판정을 마친 셀 안에서만 사용.
 // 셀 기준 카메라 위치를 보존한다. 재사용할 때 중심을 옮기면 오차가 쌓이므로 금지.
 const pickOn880=T.REVISION==='128'&&new URLSearchParams(location.search).get('pick880')==='1';
 let pickStat880=null;
 const pickCache880=pickOn880?(()=>{
  // 한 셀의 여러 거리 단계를 담되, 번호표 저장소는 256KiB씩 최대 24MiB.
  const pages=[],table=new WeakMap();
  let next=0,shortPage=null,longPage=null;
  function store(s,n,small){
   let page=small?shortPage:longPage;
   const Type=small?Uint16Array:Uint32Array,cap=262144/Type.BYTES_PER_ELEMENT;
   if(n>cap)return null;
   if(!page||page.used+n>cap){
    if(pages.length<96){page={data:new Type(cap),gen:0};pages.push(page);}
    else{
     page=pages[next];next=(next+1)%pages.length;
     if(page===shortPage)shortPage=null;
     if(page===longPage)longPage=null;
     if(page.data.constructor!==Type)page.data=new Type(page.data.buffer);
    }
    page.gen++;page.used=0;
    if(small)shortPage=page;else longPage=page;
   }
   if(n)page.data.set(DI.array.subarray(s,s+n),page.used);
   page.used+=n;return page;
  }
  function select(L,c,k,x,y,z,g){
   const range=c.rng[k],a=range[0],b=range[1],n=b-a;
   if(n<96){emit(L,c,k,x,y,z,false);return;}
   const dx=x-c.x,dy=y-c.y,dz=z-c.z,d2=dx*dx+dy*dy+dz*dz;
   if(!(d2>6400&&d2>36*c.r*c.r&&d2<1e12)){emit(L,c,k,x,y,z,false);return;}
   const I=L.I[k],ver=g.attributes.position.version,iv=g.index?g.index.version:-1;
   let slots=table.get(c);
   const st=pickStat880;
   st.eligible+=n;
   if(slots)for(let j=0;j<slots.length;j++){
    const r=slots[j];
    if(r.page.gen!==r.gen||r.L!==L||r.k!==k||r.I!==I||r.a!==a||r.b!==b||r.ver!==ver||r.iv!==iv)continue;
    const u=x-r.x,v=y-r.y,w=z-r.z;
    if(u*u+v*v+w*w>r.limit)continue;
    if(r.count){
     room(r.count);DI.array.set(r.page.data.subarray(r.start,r.start+r.count),dw);dw+=r.count;
    }
    st.hits++;st.skipped+=n;return;
   }
   // plane()의 단위 법선에 대해 부호식의 변화량은 이동 거리 이하이다.
   // Float32 반올림을 감안해 실제 허용 거리보다 약간 더 넓게 채택한다.
   const margin=Math.sqrt(d2)*.035,s=dw;
   emit(L,c,k,x,y,z,false,margin*1.0001+.00001);
   const count=dw-s,page=store(s,count,g.attributes.position.count<=65535);
   st.misses++;
   if(!page)return;
   if(!slots){slots=[];table.set(c,slots);}
   let r;
   if(slots.length===4){r=slots.pop();slots.unshift(r);}else{r={};slots.unshift(r);}
   r.page=page;r.gen=page.gen;r.start=page.used-count;r.count=count;
   r.L=L;r.k=k;r.I=I;r.a=a;r.b=b;r.ver=ver;r.iv=iv;
   r.x=x;r.y=y;r.z=z;r.limit=margin*margin;
  }
  return {select,bytes:()=>pages.length*262144};
 })():null;
 const pxg=new T.Group();root.add(pxg);const PX=new Map();let dw=0,DI=mkDI(2400000);
 function mkDI(n){const a=new T.BufferAttribute(new Uint32Array(n),1);a.setUsage(T.DynamicDrawUsage);return a;}
 function room(n){if(dw+n<=DI.array.length)return;const a=mkDI(Math.ceil((dw+n)*1.5));a.array.set(DI.array.subarray(0,dw));const old=DI;DI=a;for(const L of PX.values())for(const m of L.m)if(m.geometry.index===old)m.geometry.setIndex(DI);}
 function canPx(o){const g=o.geometry,m=o.material;if(!o.isMesh||o.onBeforeRender!==T.Object3D.prototype.onBeforeRender||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(m)||m.side===T.BackSide||m.transparent||m.wireframe||o===sky||o===land)return false;const p=g.attributes.position,d=g.drawRange;
  return !!p&&!p.isInterleavedBufferAttribute&&p.array instanceof Float32Array&&p.itemSize===3&&!d.start&&d.count===Infinity&&(g.index?g.index.count:p.count)>=72&&o.matrixWorld.determinant()>0;}
 // 고른 단계의 면마다 평면식 (묶음마다 지금 쓰는 단계 하나만 가지고 있음)
 function plane(P,I,a,b){const n=b-a,o=new Float32Array(n*4);for(let t=0;t<n;t++){const q=(t+a)*3,i=(I?I[q]:q)*3,j=(I?I[q+1]:q+1)*3,k=(I?I[q+2]:q+2)*3,ax=P[i],ay=P[i+1],az=P[i+2],ux=P[j]-ax,uy=P[j+1]-ay,uz=P[j+2]-az,vx=P[k]-ax,vy=P[k+1]-ay,vz=P[k+2]-az;
   let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z),e=t*4;if(l>1e-12){x/=l;y/=l;z/=l;o[e]=x;o[e+1]=y;o[e+2]=z;o[e+3]=x*ax+y*ay+z*az-.002;}else o[e+3]=1;}return o;}
 function rec(o){const g=o.geometry,A=g.attributes,P=A.position.array;let L=o.userData.L275;if(L&&L.P===P)return L;const I=g.index?g.index.array:null,n=Math.floor((I?I.length:P.length/3)/3);L={P,I:[I],E:[],cells:null};   // 길·바닥은 겹겹이 얇게 깔려 있어 줄이면 뒤섞임 → 모양은 그대로 두고 묶음만
  L.cells=growLight275.runs(P,I,n,[],o.material.userData.hf700?4.6:16);o.userData.L275=L;return L;}
 let plMem=0,plGen=0;   // 기억해 둔 양이 약 48MB 를 넘으면 지금 쓰는 것만 남김
 function emit(L,c,k,x,y,z,two,margin=0){const[a,b]=c.rng[k],n=b-a,I=L.I[k];if(!n)return;if(two){room(n*3);const D=DI.array;let w=dw;if(I)for(let q=a*3;q<b*3;q++)D[w++]=I[q];else for(let q=a*3;q<b*3;q++)D[w++]=q;dw=w;return;}if(c.k!==k){const m=c.pls||(c.pls=[]);if(!m[k]){if(plMem>1.2e7){plMem=0;plGen++;}m[k]=plane(L.P,I,a,b);plMem+=n*4;}c.pl=m[k];c.k=k;}if(c.gen!==plGen){c.gen=plGen;c.pls=[];c.pls[k]=c.pl;}const A=c.pl;room(n*3);const D=DI.array;let w=dw;
  if(I)for(let t=0,e=0,q=a*3;t<n;t++,e+=4,q+=3){if(A[e]*x+A[e+1]*y+A[e+2]*z>A[e+3]-margin){D[w]=I[q];D[w+1]=I[q+1];D[w+2]=I[q+2];w+=3;}}
  else for(let t=0,e=0,q=a*3;t<n;t++,e+=4,q+=3)if(A[e]*x+A[e+1]*y+A[e+2]*z>A[e+3]-margin){D[w]=q;D[w+1]=q+1;D[w+2]=q+2;w+=3;}
  dw=w;}
 function pxItem(o,p,k){let m=p.m[k];if(!m){const g=o.geometry,q=new T.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(DI);m=new T.Mesh(q,o.material);m.frustumCulled=false;m.raycast=()=>{};m.matrixAutoUpdate=false;m.matrixWorld.copy(o.matrixWorld);m.renderOrder=o.renderOrder;m.visible=false;m.layers.mask=2;m.userData.o=o;pxg.add(m);p.m.push(m);}return m;}
 function pxFree(p){for(const m of p.m){pxg.remove(m);m.geometry.attributes={};m.geometry.index=null;m.geometry.dispose();}p.m.length=0;}
 const vv=new T.Vector3(),ss=new T.Sphere();let faceN=0;
 // 지금 카메라로 앞면 번호표 만들기 · maxT : 한 번에 그릴 삼각형 수 (여러 장면에 나눠 그릴 때) → 그릴 모형 목록
 function faces(mtOf,maxT,tol,hide,moving=false){
  const reuse=reuseOn880&&moving&&hide&&maxT===1e9;
  const pick=pickOn880&&moving&&hide&&maxT===1e9;
  pickStat880=pick?{active:true,hits:0,misses:0,eligible:0,skipped:0,triangles:0,cacheBytes:0}:null;
  if(reuse)begin880();else stat880=null;
  dw=0;faceN++;const e=camera.matrixWorld.elements,cx=e[12],cy=e[13],cz=e[14],pl=growLight275.frustum.planes,out=[],tp=tol*growLight275.pxs,oc=OC.ready;let nAll=0,nHid=0;
  const one=(o,mt=mtOf(o.material))=>{const g=o.geometry;let p=PX.get(o);if(p&&p.pa!==g.attributes.position){pxFree(p);p=null;}if(!p){const M=o.matrixWorld,id=M.equals(ID4);p={m:[],pa:g.attributes.position,id,inv:id?null:M.clone().invert(),ms:id?1:M.getMaxScaleOnAxis(),f:0};PX.set(o,p);}p.f=faceN;for(const m of p.m)m.visible=false;
   if(!g.boundingSphere)g.computeBoundingSphere();ss.copy(g.boundingSphere);if(!p.id)ss.applyMatrix4(o.matrixWorld);let cutp=0;for(let i=0;i<6;i++){const d=pl[i].distanceToPoint(ss.center);if(d<-ss.radius)return;if(d<ss.radius)cutp|=1<<i;}
   const q=rec(o),E=q.E,H7=o.material.userData.hf700&&window.growHole700&&growHole700.length?growHole700:null,two=o.material.side===T.DoubleSide;let x=cx,y=cy,z=cz,k=0,s=dw;if(!p.id){vv.set(cx,cy,cz).applyMatrix4(p.inv);x=vv.x;y=vv.y;z=vv.z;}
   const safePick=pick&&!two&&o.material.side===T.FrontSide&&mt.side===T.FrontSide;
   const local=reuse&&(p.r880||p.pa.count>=min880);
   let size=0;
   const close=(index=DI,start=s,count=dw-s)=>{if(!count)return;const m=pxItem(o,p,k++);if(m.geometry.index!==index)m.geometry.setIndex(index);m.geometry.setDrawRange(start,count);m.visible=true;m.material=mt;m.userData.d=o.userData.far||Math.max(.5,ss.center.distanceTo(vv.set(cx,cy,cz))-ss.radius);out.push(m);s=dw;};
   for(const c of q.cells){let X=c.x,Y=c.y,Z=c.z,r=c.r*p.ms;if(H7){let no=false;for(const h of H7)if(Math.abs(X-h.x)<.9&&Math.abs(Z-h.z)<.9){no=true;break;}if(no)continue;}   // 7.0.0 : 최고급 모형이 대신 그려지는 집
if(!p.id){vv.set(X,Y,Z).applyMatrix4(o.matrixWorld);X=vv.x;Y=vv.y;Z=vv.z;}if(cutp){let no=false;for(let i=0;i<6;i++)if(cutp&1<<i){const N=pl[i].normal;if(N.x*X+N.y*Y+N.z*Z+pl[i].constant<-r){no=true;break;}}if(no)continue;}
    let l=0;if(E.length){const e=tp*Math.max(.5,Math.sqrt((X-cx)**2+(Y-cy)**2+(Z-cz)**2)-r)/p.ms;while(l<E.length&&E[l]<=e)l++;}
    if(oc){const n=c.rng[l][1]-c.rng[l][0];nAll+=n;if(p.id?hid(X,Y,Z,c.hx,c.hy,c.hz):hid(X,Y,Z,r,r,r)){nHid+=n;continue;}}
    if(local){list880[size]=c;levels880[size++]=l;}
    else{if(safePick)pickCache880.select(q,c,l,x,y,z,g);else emit(q,c,l,x,y,z,two);if(dw-s>=maxT*3)close();}}
   if(!local){close();return;}
   const old=p.r880,v=g.attributes.position.version;
   if(size&&reuseMatch880(old,q,two,x,y,z,size,v,g.index)){
    stat880.groups++;stat880.hit++;stat880.indices+=old.count;
    old.page.last=faceN;close(old.page.index,old.start,old.count);return;
   }
   if(safePick){for(let i=0;i<size;i++)pickCache880.select(q,list880[i],levels880[i],x,y,z,g);}
   else for(let i=0;i<size;i++)emit(q,list880[i],levels880[i],x,y,z,two);
   const count=dw-s;if(!count)return;
   if(!old&&count<min880){close();return;}
   const r=write880(p,s,count);
   if(!r){close();return;}
   remember880(r,q,two,x,y,z,size,v,g.index);
   stat880.groups++;stat880.indices+=count;dw=s;
   close(r.page.index,r.start,count);};
  for(const o of S){const r=o.__s;if(r.px===undefined)r.px=canPx(o);if(r.px){if(hide)o.layers.mask=1;one(o);}}
  for(const b of BAKED.values())if(b.grp.visible)for(const m of b.grp.children)if(m.userData.px)one(m);
  if(land.visible){LR.tick();one(LR.A);one(LR.B,land.material);}
  for(const[o,p]of PX)if(p.f!==faceN){pxFree(p);PX.delete(o);}
  if(oc&&hide&&nAll){OC.gain=OC.gain*.6+nHid/nAll*.4;if(OC.gain<.08){OC.gain=.3;OC.rest=Math.min(600,(OC.rest||20)*2);OC.off=OC.rest;ocDrop();}else if(OC.gain>.15)OC.rest=20;}   // 하늘에서 내려다볼 땐 가려진 게 거의 없음 → 한동안 쉼
  if(reuse){
   commit880();list880.length=levels880.length=0;
   stat880.shared=dw;stat880.sharedBytes=dw*4;stat880.baselineBytes=(dw+stat880.indices)*4;
   stat880.cacheBytes=mem880;
   stat880.uploadBytes=stat880.sharedBytes+stat880.writeBytes;
   stat880.calls=stat880.writes+(dw?1:0);
  }
  if(pick){pickStat880.triangles=(dw+(reuse?stat880.indices:0))/3;pickStat880.cacheBytes=pickCache880.bytes();}
  if(dw){DI.updateRange.offset=0;DI.updateRange.count=dw;DI.needsUpdate=true;}return out;}
 const ID4=new T.Matrix4();

 // ── 3-1-1. 건물 뒤에 완전히 가려진 것 빼기 (거리에서 볼 때 절반 가까이가 가려져 있음) ──
 //   지난번에 그린 도시의 깊이를 4×4 점마다 「가장 먼 깊이」로 줄여 읽어 두고, 상자가 그보다 뒤에 있으면 안 그림
 //   카메라가 그새 움직인 만큼은 가리는 쪽을 깎아서(erode) 새로 드러날 것까지 넉넉히 그림
 const OB=4,OC={ready:false,gain:.3,off:0,w:0,h:0,L:[],pv:new T.Matrix4(),pos:new T.Vector3(),raw:null,iz:null,f:1,buf:[],wait:null,rt:null,on:true};
 const ocM=new T.ShaderMaterial({defines:{OB},uniforms:{d:{value:null},lim:{value:new T.Vector2()},nf:{value:1}},depthTest:false,depthWrite:false,blending:T.NoBlending,fog:false,toneMapped:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform highp sampler2D d;uniform vec2 lim;uniform float nf;void main(){ivec2 o=ivec2(gl_FragCoord.xy)*OB,m=ivec2(lim);float a=0.,b=1.;for(int j=0;j<OB;j++)for(int i=0;i<OB;i++){float v=texelFetch(d,min(o+ivec2(i,j),m),0).r;a=max(a,v);b=min(b,v);}float v=min(a,.99999994)*256.;vec3 p;p.r=floor(v);v=(v-p.r)*256.;p.g=floor(v);p.b=min(255.,ceil((v-p.g)*256.));gl_FragColor=vec4(p/255.,ceil(sqrt(max(0.,1.-b*nf))*255.)/255.);}'}),ocS=new T.Scene();{const q=new T.Mesh(new T.PlaneGeometry(2,2),ocM);q.frustumCulled=false;ocS.add(q);}
 function ocWant(){if(!OC.on||OC.wait||-camera.matrixWorld.elements[9]<-.42)return false;if(OC.off>0){OC.off--;return false;}return true;}   // 이번 장면에서 깊이를 읽어 둘까
 function ocPass(w,h,src){   // 방금 그린 정지층(A)의 깊이를 줄여서 읽어 오기 시작 (기다리지 않고 다음 장면에 받음)
  const bw=Math.ceil(w/OB),bh=Math.ceil(h/OB);if(!OC.rt||OC.rt.width<bw||OC.rt.height<bh){if(OC.rt)OC.rt.dispose();OC.rt=new T.WebGLRenderTarget(bw,bh,{depthBuffer:false,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});}
  OC.rt.viewport.set(0,0,bw,bh);ocM.uniforms.d.value=src.depthTexture;ocM.uniforms.lim.value.set(w-1,h-1);ocM.uniforms.nf.value=(camera.far-camera.near)/camera.far;renderer.setRenderTarget(OC.rt);renderer.render(ocS,qc);
  const b=OC.buf.pop()||gl.createBuffer(),n=bw*bh*4;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,b);gl.bufferData(gl.PIXEL_PACK_BUFFER,n,gl.STREAM_READ);gl.readPixels(0,0,bw,bh,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);renderer.setRenderTarget(null);
  OC.wait={b,s:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),w:bw,h:bh,fw:w/OB,fh:h/OB,f:camera.projectionMatrix.elements[5]*h/2,near:camera.near,pv:new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),pos:new T.Vector3().setFromMatrixPosition(camera.matrixWorld)};gl.flush();}
 const ocP=new T.Matrix4();function ocDrop(){OC.raw=null;OC.ready=false;if(OC.wait)OC.wait.bad=true;}   // 도시 모양이 바뀌면 옛 깊이는 못 씀
 function ocTake(){const q=OC.wait;if(q){const r=gl.clientWaitSync(q.s,0,0);if(r===gl.ALREADY_SIGNALED||r===gl.CONDITION_SATISFIED){const n=q.w*q.h,p=new Uint8Array(n*4);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,q.b);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,p);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteSync(q.s);OC.buf.push(q.b);OC.wait=null;if(!q.bad){
    const z=new Float32Array(n),iz=new Float32Array(n);for(let i=0,k=0;i<n;i++,k+=4){z[i]=(p[k]*65536+p[k+1]*256+p[k+2]+1)/16777216;const a=p[k+3]/255;iz[i]=a*a/q.near;}
    Object.assign(OC,{raw:z,iz,w:q.w,h:q.h,fw:q.fw,fh:q.fh,f:q.f,near:q.near,er:-1});OC.pv.copy(q.pv);OC.pos.copy(q.pos);}}else if(r===gl.WAIT_FAILED){gl.deleteSync(q.s);OC.wait=null;}}
  OC.ready=false;if(!OC.raw||!OC.on)return;const e=camera.matrixWorld.elements,a=ocP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements,b=OC.pv.elements;OC.turn=false;for(const i of[0,1,2,4,5,6,8,9,10,3,7,11])if(Math.abs(a[i]-b[i])>1e-4)OC.turn=true;const mv=Math.hypot(e[12]-OC.pos.x,e[13]-OC.pos.y,e[14]-OC.pos.z);if(mv>25)return;if(OC.er<0||Math.abs(mv-OC.er)>.02)erode(mv);OC.ready=true;}
 function erode(mv){const{w,h,raw,iz}=OC,L=[new Float32Array(w*h)],E=L[0],k=OC.f*mv/OB;OC.er=mv;
  const X=new Float32Array(w*h),M=new Float32Array(w*h);   // M : 둘레 한 칸까지 가장 먼 깊이
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){let m=raw[i];if(x>0&&raw[i-1]>m)m=raw[i-1];if(x<w-1&&raw[i+1]>m)m=raw[i+1];X[i]=m;}
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){let m=X[i];if(y>0&&X[i-w]>m)m=X[i-w];if(y<h-1&&X[i+w]>m)m=X[i+w];M[i]=m;}
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const q=k*iz[i]-.05;if(q<=1){E[i]=M[i];continue;}const R=Math.ceil(q);if(R>20){E[i]=1;continue;}let m=M[i];for(let v=-R+1;m<1;v+=3){if(v>R-1)v=R-1;const b=Math.max(0,Math.min(h-1,y+v))*w;for(let u=-R+1;;u+=3){if(u>R-1)u=R-1;const z=M[b+Math.max(0,Math.min(w-1,x+u))];if(z>m)m=z;if(u===R-1)break;}if(v===R-1)break;}E[i]=m;}
  for(let a=w,b=h,P=E;a>1||b>1;){const c=(a+1)>>1,d=(b+1)>>1,Q=new Float32Array(c*d);for(let y=0;y<b;y++)for(let x=0;x<a;x++){const i=(y>>1)*c+(x>>1),v=P[y*a+x];if(v>Q[i])Q[i]=v;}L.push(Q);P=Q;a=c;b=d;}OC.L=L;}
 function hid(X,Y,Z,hx,hy,hz){const m=OC.pv.elements,cx=m[0]*X+m[4]*Y+m[8]*Z+m[12],cy=m[1]*X+m[5]*Y+m[9]*Z+m[13],cz=m[2]*X+m[6]*Y+m[10]*Z+m[14],cw=m[3]*X+m[7]*Y+m[11]*Z+m[15],ew=Math.abs(m[3])*hx+Math.abs(m[7])*hy+Math.abs(m[11])*hz;if(cw-ew<=OC.near*1.5)return false;
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,zn=1e9;for(let i=0;i<8;i++){const a=i&1?hx:-hx,b=i&2?hy:-hy,c=i&4?hz:-hz,w=cw+m[3]*a+m[7]*b+m[11]*c,x=(cx+m[0]*a+m[4]*b+m[8]*c)/w,y=(cy+m[1]*a+m[5]*b+m[9]*c)/w,z=(cz+m[2]*a+m[6]*b+m[10]*c)/w;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<zn)zn=z;}
  if(OC.er>.02||OC.turn){if(x0<-1||x1>1||y0<-1||y1>1)return false;}   // 지난번 화면 밖은 모름 → 그림
  const w=OC.w,h=OC.h;let u0=Math.floor((x0*.5+.5)*OC.fw-.02),u1=Math.floor((x1*.5+.5)*OC.fw+.02),v0=Math.floor((y0*.5+.5)*OC.fh-.02),v1=Math.floor((y1*.5+.5)*OC.fh+.02);if(u0<0)u0=0;if(v0<0)v0=0;if(u1>=w)u1=w-1;if(v1>=h)v1=h-1;if(u1<u0||v1<v0)return false;
  const d=zn*.5+.5;let l=0;while(l<OC.L.length-1&&((u1>>l)-(u0>>l)>3||(v1>>l)-(v0>>l)>3))l++;const Q=OC.L[l],a=(w+(1<<l)-1)>>l;for(let v=v0>>l;v<=v1>>l;v++)for(let u=u0>>l;u<=u1>>l;u++)if(Q[v*a+u]>=d)return false;return true;}

 // ── 3-1-2. 차 : 화면 안의 차를 제자리로 옮겨 한 덩어리로 (하나하나 찍으면 비쌈) · 여기도 앞면만 ──
 const CORE=new Map(),E_MOV=[.03,.045,.06,.09,.12,.18,.25,.35,.5];
 const flat3=(a,k)=>{const n=a.count,o=new Float32Array(n*3);if(!a.isInterleavedBufferAttribute&&a.itemSize===3&&!a.normalized&&a.array instanceof Float32Array){o.set(a.array.subarray(0,n*3));return o;}const d=a.normalized?1/k:1;for(let i=0;i<n;i++){o[i*3]=a.getX(i)*d;o[i*3+1]=a.getY(i)*d;o[i*3+2]=a.getZ(i)*d;}return o;};
 function core(g,k=0){const ver=g.attributes.position.version||0;let q=CORE.get(g);if(!q||q.ver!==ver){const A=g.attributes,I=g.index?g.index.array:null,n=I?I.length:A.position.count,p=flat3(A.position,1),m=flat3(A.normal,127),c=A.color?flat3(A.color,255):null,P=new Float32Array(n*3),N=new Float32Array(n*3),C=c?new Float32Array(n*3):null,U=g.userData.uv310?new Float32Array(n*2):null;if(U)for(let i=0;i<n;i++){const s=(I?I[i]:i);U[i*2]=A.uv.getX(s);U[i*2+1]=A.uv.getY(s);}
   for(let i=0;i<n;i++){const s=(I?I[i]:i)*3,t=i*3;for(let w=0;w<3;w++){P[t+w]=p[s+w];N[t+w]=m[s+w];if(C)C[t+w]=c[s+w];}}q={ver,P,N,C,U,n,lv:[],S:null};CORE.set(g,q);}
  if(!q.lv[k]){let L=null;if(k){if(!q.S)q.S=q.U?growLight275.dropSmall(q.P,q.n,E_MOV):growLight275.simplify(q.P,q.N,q.C,q.n,E_MOV);L=q.S[k-1];}const m=L?L.length:q.n,mp=new Map(),p=[],n=[],c=[],i=new Uint16Array(m),uv=[],{P,N,C,U}=q;
   for(let t=0;t<m;t++){const s=(L?L[t]:t)*3,key=P[s]+','+P[s+1]+','+P[s+2]+','+N[s].toFixed(3)+','+N[s+1].toFixed(3)+','+N[s+2].toFixed(3)+(C?','+C[s].toFixed(3)+','+C[s+1].toFixed(3)+','+C[s+2].toFixed(3):'')+(U?','+U[s/3*2].toFixed(5)+','+U[s/3*2+1].toFixed(5):'');let v=mp.get(key);if(v===undefined){v=mp.size;mp.set(key,v);p.push(P[s],P[s+1],P[s+2]);n.push(N[s],N[s+1],N[s+2]);if(C)c.push(C[s]*255,C[s+1]*255,C[s+2]*255);if(U)uv.push(U[s/3*2],U[s/3*2+1]);}i[t]=v;}
   const F=new Float32Array(p);q.lv[k]={p:F,n:new Float32Array(n),c:C?new Float32Array(c):null,u:U?new Float32Array(uv):null,i,nv:mp.size,a:plane(F,i,0,m/3)};}
  return q.lv[k];}
 function mkBatch(mask){const m=new T.Mesh(new T.BufferGeometry(),null);m.frustumCulled=false;m.raycast=()=>{};m.matrixAutoUpdate=false;m.visible=false;m.layers.mask=mask;m.userData.px=true;return{m,mt:null,nv:0,w:0,cap:0,ic:0};}
 function bGrow(B,nv,ni){const cap=Math.ceil(Math.max(nv*1.4,20000)),ic=Math.ceil(Math.max(ni*1.4,60000)),g=new T.BufferGeometry(),P=new Float32Array(cap*3),N=new Int8Array(cap*4),C=new Uint8Array(cap*4),X=new Uint32Array(ic),U=B.uv?new Float32Array(cap*2):null;if(B.cap){if(U)U.set(B.U.subarray(0,B.nv*2));P.set(B.P.subarray(0,B.nv*3));N.set(B.N.subarray(0,B.nv*4));C.set(B.C.subarray(0,B.nv*4));X.set(B.X.subarray(0,B.w));}
  const pa=new T.BufferAttribute(P,3),nb=new T.InterleavedBuffer(N,4),cb=new T.InterleavedBuffer(C,4),xa=new T.BufferAttribute(X,1);for(const a of[pa,nb,cb,xa])a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',pa);g.setAttribute('normal',new T.InterleavedBufferAttribute(nb,3,0,true));g.setAttribute('color',new T.InterleavedBufferAttribute(cb,3,0,true));g.setIndex(xa);let ub=null;if(U){ub=new T.BufferAttribute(U,2);ub.setUsage(T.DynamicDrawUsage);g.setAttribute('uv',ub);}
  const old=B.m.geometry;B.m.geometry=g;old.dispose();Object.assign(B,{sent:0,last:0,P,N,C,X,U,pa,nb,cb,xa,ub,cap,ic});}
 let stamp=1;
 function put(B,q,M,o,tr,tg,tb,cx,cy,cz,vc=true){const a0=M[o],a1=M[o+1],a2=M[o+2],b0=M[o+4],b1=M[o+5],b2=M[o+6],c0=M[o+8],c1=M[o+9],c2=M[o+10],tx=M[o+12],ty=M[o+13],tz=M[o+14],sa=a0*a0+a1*a1+a2*a2,sb=b0*b0+b1*b1+b2*b2,sc=c0*c0+c1*c1+c2*c2;if(!(sa>0&&sb>0&&sc>0))return;
  const dx=cx-tx,dy=cy-ty,dz=cz-tz,x=(dx*a0+dy*a1+dz*a2)/sa,y=(dx*b0+dy*b1+dz*b2)/sb,z=(dx*c0+dy*c1+dz*c2)/sc,A=q.a,I=q.i,nt=I.length/3;if(B.nv+q.nv>B.cap||B.w+I.length>B.ic)bGrow(B,B.nv+q.nv,B.w+I.length);
  const X=B.X,P=B.P,N=B.N,C=B.C,UO=B.U&&q.u?B.U:null,UI=q.u,p=q.p,n=q.n,c=vc?q.c:null,A0=a0/sa,A1=a1/sa,A2=a2/sa,B0=b0/sb,B1=b1/sb,B2=b2/sb,C0=c0/sc,C1=c1/sc,C2=c2/sc,st=q.st||(q.st=new Int32Array(q.nv)),mp=q.mp||(q.mp=new Int32Array(q.nv)),id=++stamp,r=c?tr:tr*255+.5,g=c?tg:tg*255+.5,b=c?tb:tb*255+.5;let w=B.w,nv=B.nv;
  for(let t=0,e=0,k=0;t<nt;t++,e+=4,k+=3){if(!(A[e]*x+A[e+1]*y+A[e+2]*z>A[e+3]))continue;
   for(let h=k;h<k+3;h++){const i=I[h];if(st[i]!==id){st[i]=id;mp[i]=nv;const s=i*3,v=nv*3,u=nv*4,px=p[s],py=p[s+1],pz=p[s+2];nv++;P[v]=a0*px+b0*py+c0*pz+tx;P[v+1]=a1*px+b1*py+c1*pz+ty;P[v+2]=a2*px+b2*py+c2*pz+tz;
     const nx=n[s],ny=n[s+1],nz=n[s+2],l=A0*nx+B0*ny+C0*nz,m=A1*nx+B1*ny+C1*nz,f=A2*nx+B2*ny+C2*nz,d=127/Math.sqrt(l*l+m*m+f*f||1);N[u]=l*d+(l>0?.5:-.5);N[u+1]=m*d+(m>0?.5:-.5);N[u+2]=f*d+(f>0?.5:-.5);
     if(c){C[u]=c[s]*r+.5;C[u+1]=c[s+1]*g+.5;C[u+2]=c[s+2]*b+.5;}else{C[u]=r;C[u+1]=g;C[u+2]=b;}if(UO){UO[(nv-1)*2]=UI[i*2];UO[(nv-1)*2+1]=UI[i*2+1];}}X[w++]=mp[i];}}
  B.w=w;B.nv=nv;}
 // 세워 둔 차는 안 움직이므로 한 번 옮겨 적은 꼭짓점을 계속 쓰고, 매 장면 번호만 고름 (차 자리가 바뀌거나 120만 점을 넘으면 비우고 다시 담음)
 let pool=new Map(),poolV=-1;
 function putStill(B,key,q,M,o,tr,tg,tb,cx,cy,cz){let base=pool.get(key);const I=q.i;
  if(base===undefined){base=B.nv;if(base+q.nv>B.cap)bGrow(B,base+q.nv,B.w+I.length);pool.set(key,base);const c=q.c;B.nv+=q.nv;
   const v=new T.Vector3(),mm=new T.Matrix4().fromArray(M,o),nm=new T.Matrix3().getNormalMatrix(mm);
   for(let i=0;i<q.nv;i++){const s=i*3,t=(base+i)*3,u=(base+i)*4;v.set(q.p[s],q.p[s+1],q.p[s+2]).applyMatrix4(mm);B.P[t]=v.x;B.P[t+1]=v.y;B.P[t+2]=v.z;v.set(q.n[s],q.n[s+1],q.n[s+2]).applyMatrix3(nm).normalize();B.N[u]=Math.round(v.x*127);B.N[u+1]=Math.round(v.y*127);B.N[u+2]=Math.round(v.z*127);B.C[u]=(c?c[s]:255)*tr+.5;B.C[u+1]=(c?c[s+1]:255)*tg+.5;B.C[u+2]=(c?c[s+2]:255)*tb+.5;if(B.U){B.U[(base+i)*2]=q.u[i*2];B.U[(base+i)*2+1]=q.u[i*2+1];}}}
  if(B.w+I.length>B.ic)bGrow(B,B.nv,B.w+I.length);
  const a0=M[o],a1=M[o+1],a2=M[o+2],b0=M[o+4],b1=M[o+5],b2=M[o+6],c0=M[o+8],c1=M[o+9],c2=M[o+10],dx=cx-M[o+12],dy=cy-M[o+13],dz=cz-M[o+14],x=(dx*a0+dy*a1+dz*a2)/(a0*a0+a1*a1+a2*a2),y=(dx*b0+dy*b1+dz*b2)/(b0*b0+b1*b1+b2*b2),z=(dx*c0+dy*c1+dz*c2)/(c0*c0+c1*c1+c2*c2),A=q.a,X=B.X,nt=I.length/3;let w=B.w;
  for(let t=0,e=0,k=0;t<nt;t++,e+=4,k+=3)if(A[e]*x+A[e+1]*y+A[e+2]*z>A[e+3]){X[w]=I[k]+base;X[w+1]=I[k+1]+base;X[w+2]=I[k+2]+base;w+=3;}B.w=w;}
 const PB=mkBatch(2);PB.m.name='parked275';root.add(PB.m);
 function cars(B,tol,still){if(still){B.w=0;if(poolV!==growLight275.parkV||B.nv>1200000){poolV=growLight275.parkV;pool=new Map();B.nv=B.sent=B.last=0;}}const oc=OC.ready,E=growLight275.E_CAR,e=camera.matrixWorld.elements,cx=e[12],cy=e[13],cz=e[14],pl=growLight275.frustum.planes,px=growLight275.pxs;
  for(const s of growLight275.SETS){const K=s.K,a=still?K.pa:K.a,b=still?K.pb:K.b;if(!a||!a.count)continue;if(still&&!B.mt){B.mt=B.m.material=K.tex||b.material;B.uv=!!K.tex;}const M=a.instanceMatrix.array,C=a.instanceColor?a.instanceColor.array:null,lv=s.mv.lv;
   for(let i=0;i<a.count;i++){const o=i*16,x=M[o+12],y=M[o+13],z=M[o+14];let out=false;for(let q=0;q<6;q++){const p=pl[q],v=p.normal;if(v.x*x+v.y*y+v.z*z+p.constant<-4){out=true;break;}}if(out||oc&&hid(x,y+.9,z,2,1.1,2))continue;
    const d=Math.sqrt((x-cx)**2+(y-cy)**2+(z-cz)**2)-3,t=tol*Math.max(.5,d)*px/1.35;let k=0;while(k<E.length&&E[k]<=t)k++;if(s.mv.ix)k=s.mv.ix[k];
    if(still&&K.tex){putStill(B,((growLight275.SETS.indexOf(s)*4096+i)*16+k)*2,core(lv[k][0].geometry),M,o,1,1,1,cx,cy,cz);continue;}if(K.tex){put(B,core(lv[k][0].geometry),M,o,1,1,1,cx,cy,cz);continue;}
    if(still){const key=((growLight275.SETS.indexOf(s)*4096+i)*16+k)*2;putStill(B,key,core(lv[k][0].geometry),M,o,C?C[i*3]:1,C?C[i*3+1]:1,C?C[i*3+2]:1,cx,cy,cz);putStill(B,key+1,core(lv[k][1].geometry),M,o,1,1,1,cx,cy,cz);continue;}
    put(B,core(lv[k][0].geometry),M,o,C?C[i*3]:1,C?C[i*3+1]:1,C?C[i*3+2]:1,cx,cy,cz);put(B,core(lv[k][1].geometry),M,o,1,1,1,cx,cy,cz);}}
  if(still)bDone(B,true);}
 function bDone(B,still){B.m.visible=B.w>0;if(!B.w)return;B.m.geometry.setDrawRange(0,B.w);const up=(a,n)=>{a.updateRange.offset=0;a.updateRange.count=n;a.needsUpdate=true;};up(B.xa,B.w);if(still){if(B.pa.updateRange.count===-1)B.sent=B.last||0;const f=B.sent||0;B.last=B.nv;if(B.nv>f)for(const[a,n]of B.ub?[[B.pa,3],[B.nb,4],[B.cb,4],[B.ub,2]]:[[B.pa,3],[B.nb,4],[B.cb,4]]){a.updateRange.offset=f*n;a.updateRange.count=(B.nv-f)*n;a.needsUpdate=true;}return;}up(B.pa,B.nv*3);up(B.nb,B.nv*4);up(B.cb,B.nv*4);if(B.ub)up(B.ub,B.nv*2);}


 // ── 3-2. 카메라가 움직이는 동안만 쓰는 가벼운 재질 : 빛을 꼭짓점에서 한 번만 계산 (면이 평평한 모형이라 결과가 거의 같음) · 멈추면 원래 재질로 다시 그림
 const LU={uS:{value:new T.Color()},uD:{value:new T.Vector3(0,1,0)},uM:{value:new T.Color()},uN:{value:new T.Vector3(0,1,0)},uG:{value:new T.Color()},uA:{value:new T.Color()},fogColor:{value:new T.Color()},fogNear:{value:1},fogFar:{value:2},snow:{value:0}},FM=new Map();
 const VS=`uniform vec3 uS,uD,uM,uN,uG,uA,diffuse,emi,fogColor;uniform float fogNear,fogFar,snow,dk;varying vec3 vC;
#ifdef TWO
varying vec3 vB;
#endif
#ifdef MAPPED
varying vec2 vU;varying vec3 vF;
#endif
#ifdef LIT
attribute float lit;
#endif
void main(){mat4 w=modelMatrix;
#ifdef USE_INSTANCING
w=modelMatrix*instanceMatrix;
#endif
mat3 wm=mat3(w);vec3 n=normalize(wm*(normal/vec3(dot(wm[0],wm[0]),dot(wm[1],wm[1]),dot(wm[2],wm[2])))),c=diffuse*dk,e=emi;
#ifdef USE_COLOR
c*=color;
#endif
#ifdef USE_INSTANCING_COLOR
c*=instanceColor;
#endif
#ifdef SNOWV
c=mix(c,vec3(.92,.95,.98),snow*smoothstep(.45,.85,n.y)*.83);
#endif
#ifdef LIT
e*=lit;
#endif
#ifdef GLOW3
e*=0.;
#endif
#ifdef SIGNGLOW
e*=color;
#endif
vec3 L=uG+uA*(n.y*.5+.5)+uS*max(0.,dot(n,uD))+uM*max(0.,dot(n,uN));vec4 mv=viewMatrix*(w*vec4(position,1.));float f=smoothstep(fogNear,fogFar,-mv.z);
#ifdef MAPPED
vU=uv;
#ifdef LAND
vC=L*(1.-f);vF=e*(1.-f)+fogColor*f;
#else
#ifdef EMAP
vC=(c*L+e)*(1.-f);vF=fogColor*f;
#else
vC=c*L*(1.-f);vF=e*(1.-f)+fogColor*f;
#endif
#endif
#else
vC=mix(c*L+e,fogColor,f);
#endif
#ifdef TWO
vec3 L2=uG+uA*(.5-n.y*.5)+uS*max(0.,-dot(n,uD))+uM*max(0.,-dot(n,uN));
#ifdef MAPPED
#ifdef EMAP
vB=(c*L2+e)*(1.-f);
#else
vB=c*L2*(1.-f);
#endif
#else
vB=mix(c*L2+e,fogColor,f);
#endif
#endif
gl_Position=projectionMatrix*mv;}`;
 const FS=`varying vec3 vC;
#ifdef GLOW3
uniform sampler2D gmap;uniform vec3 emi;
#endif
#ifdef TWO
varying vec3 vB;
#endif
#ifdef MAPPED
uniform sampler2D map;uniform vec3 diffuse;uniform float snow;varying vec2 vU;varying vec3 vF;
#endif
void main(){
#ifdef MAPPED
vec3 t=texture2D(map,vU).rgb;
#ifdef SRGB
t=t*(t*(t*.305306011+.682171111)+.012522878);
#endif
#ifdef GLOW3
gl_FragColor=vec4(t*(vC+emi*texture2D(gmap,vU).r)+vF,1.);return;
#endif
#ifdef LAND
t*=diffuse;float b=step(t.r*1.14,t.b)*step(t.g*1.04,t.b);t=mix(t,vec3(.82,.88,.94),snow*.64*(1.-b));
#endif

#ifdef TWO
gl_FragColor=vec4(t*(gl_FrontFacing?vC:vB)+vF,1.);
#else
gl_FragColor=vec4(t*vC+vF,1.);
#endif
#else
#ifdef TWO
gl_FragColor=vec4(gl_FrontFacing?vC:vB,1.);
#else
gl_FragColor=vec4(vC,1.);
#endif
#endif
}`;
 let landAn=tex.anisotropy=1;   // 땅 그림은 한 장을 같이 씀 · 비스듬한 면 선명하게 하기만 그때그때 켜고 끔 (3.0 : 전에는 같은 그림을 두 번 보내 두었음)
 function landSharp(n){if(landAn===n)return;landAn=tex.anisotropy=n;const w=renderer.properties.get(tex).__webglTexture;if(!w)return;const e=renderer.extensions.get('EXT_texture_filter_anisotropic');if(!e)return;renderer.state.activeTexture();renderer.state.bindTexture(gl.TEXTURE_2D,w);gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(n,renderer.capabilities.getMaxAnisotropy()));}
 function fast(m,probe=false){let q=FM.get(m);if(q!==undefined)return q;q=m;const L=m===land.material||!!m.userData.land520;
  if(m.isMeshStandardMaterial&&!m.transparent&&!m.alphaTest&&!m.flatShading&&m.side!==T.BackSide&&!m.normalMap){const d={},mp=L?tex:m.map&&m.map!==growGlowTex?m.map:null;
   if(mp){d.MAPPED=1;if(mp.encoding===T.sRGBEncoding)d.SRGB=1;if(m.userData.glow310)d.GLOW3=1;else if(m.emissiveMap)d.EMAP=1;}if(L)d.LAND=1;if(m===winMC)d.LIT=1;if(m===growGlowSignBatch)d.SIGNGLOW=1;if(m===VCM)d.SNOWV=1;if(m.side===T.DoubleSide&&!L)d.TWO=1;
   q=new T.ShaderMaterial({defines:d,uniforms:Object.assign({diffuse:{value:m.color},emi:{value:m.emissive.clone().multiplyScalar(m.emissiveIntensity)},map:{value:mp},gmap:{value:m.userData.glow310?m.emissiveMap:null},dk:{value:1-m.metalness}},LU),vertexShader:VS,fragmentShader:FS,side:m.side,vertexColors:m.vertexColors,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits,depthWrite:m.depthWrite,fog:false,toneMapped:false});}
  if(!probe)FM.set(m,q);return q;}
 function fastLight(){const c=(u,x,k)=>u.value.copy(x).multiplyScalar(k),dir=(u,L)=>u.value.copy(L.position).sub(L.target.position).normalize();c(LU.uS,sun.color,sun.intensity);dir(LU.uD,sun);c(LU.uM,moonL.color,moonL.intensity);dir(LU.uN,moonL);
  c(LU.uG,hemi.groundColor,hemi.intensity);LU.uA.value.copy(hemi.color).multiplyScalar(hemi.intensity).sub(LU.uG.value);const a=amb.color,k=amb.intensity,g=LU.uG.value;g.r+=a.r*k;g.g+=a.g*k;g.b+=a.b*k;
  LU.fogColor.value.copy(scene.fog.color);LU.fogNear.value=scene.fog.near;LU.fogFar.value=scene.fog.far;const sn=renderer.properties.get(VCM).uniforms;LU.snow.value=sn&&sn.growSnow?sn.growSnow.value:0;
  for(const[m,q]of FM)if(q!==m)q.uniforms.emi.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity);landSharp(1);}

 // ── 3-3. 바뀐 자리만 고쳐 그리기 (3.0) ──
 //   카메라가 멈춰 있을 때 집 하나를 짓거나 허물어도, 기차 하나가 움직이기 시작해도 온 도시를 처음부터 다시 그리던 것 → 그 둘레 네모만 곱게(4배) 다시 그려 끼움
 //   DIRT 바로 고칠 자리 · SLOW 조금 뒤에 고쳐도 되는 자리 · GK 구역을 새로 만들며 바뀐 작은 간판·번호판 (같은 자리에 똑같이 다시 생기면 고칠 것 없음)
 const DIRT=[],SLOW=[],GK=new Map(),PATCH=new URLSearchParams(location.search).get('patch')!=='0';let dirtAll=false,patchN=0,lastP=0,patchMs=0,fineWant=false;const PF=[];
 const canP=()=>PATCH&&!!shown&&!shown.all&&!!shown.fine&&!!shown.keep&&!!MS;
 const wbS=new T.Sphere(),wbM=new T.Matrix4();
 // 둘레 : [가운데 x,y,z, 반지름, 반폭 x,y,z]
 const boxB=new T.Box3(),boxC=new T.Box3(),boxV=new T.Vector3(),box7=(B,p=0)=>{if(B.isEmpty())return null;const h=B.getSize(vv).multiplyScalar(.5),x=h.x+p,y=h.y+p,z=h.z+p,c=B.getCenter(boxV);return[c.x,c.y,c.z,Math.hypot(x,y,z),x,y,z];};
 function bound(o){const g=o.geometry;if(!g||!g.attributes.position||o.isSprite||o.isPoints||o.isSkinnedMesh)return null;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;if(!(b.max.x>=b.min.x))return null;
  if(o.isInstancedMesh){if(o.count>300||!o.count)return null;const E=o.instanceMatrix.array;boxB.makeEmpty();for(let i=0;i<o.count;i++)boxB.union(boxC.copy(b).applyMatrix4(wbM.fromArray(E,i*16).premultiply(o.matrixWorld)));return box7(boxB,.02);}
  return box7(boxB.copy(b).applyMatrix4(o.matrixWorld),.02);}
 const bldBound=o=>box7(boxB.setFromObject(o.g),.1);
 const smallKey=o=>{const e=o.matrixWorld.elements;return o.geometry.id+'|'+(Array.isArray(o.material)?0:o.material.id)+'|'+Math.round(e[12]*500)+'|'+Math.round(e[13]*500)+'|'+Math.round(e[14]*500)+'|'+Math.round(e[0]*500)+'|'+Math.round(e[8]*500);};
 const subP=new T.Matrix4();
 // 화면에서 차지하는 네모 [왼,아래,오른,위] (점) · 0 화면 밖 · null 너무 가까워 모름
 function rectOf(L){const m=subP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements,near=camera.near*2,fp=growLight275.frustum.planes;let x0=1,y0=1,x1=-1,y1=-1;
  for(const s of L){if(!s||!s.length)continue;const[X,Y,Z,r]=s,hx=s.length>4?s[4]:r,hy=s.length>4?s[5]:r,hz=s.length>4?s[6]:r;if(fp.some(p=>{const n=p.normal;return n.x*X+n.y*Y+n.z*Z+p.constant<-(Math.abs(n.x)*hx+Math.abs(n.y)*hy+Math.abs(n.z)*hz);}))continue;
   for(let i=0;i<8;i++){const x=X+(i&1?hx:-hx),y=Y+(i&2?hy:-hy),z=Z+(i&4?hz:-hz),w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<near)return null;const a=(m[0]*x+m[4]*y+m[8]*z+m[12])/w,b=(m[1]*x+m[5]*y+m[9]*z+m[13])/w;if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;if(b>y1)y1=b;}}
  if(x1<=x0||y1<=y0)return 0;const X0=Math.max(0,Math.floor((x0*.5+.5)*W)-3),Y0=Math.max(0,Math.floor((y0*.5+.5)*H)-3),X1=Math.min(W,Math.ceil((x1*.5+.5)*W)+3),Y1=Math.min(H,Math.ceil((y1*.5+.5)*H)+3);return X1>X0&&Y1>Y0?[X0,Y0,X1,Y1]:0;}
 // 세워 둔 차 : 정말로 자리가 바뀐 차만
 let park0=new Map();function parkDiff(){const now=new Map(),B=[];growLight275.SETS.forEach((s,q)=>{const a=s.K.pa;if(!a||!a.count)return;const E=a.instanceMatrix.array,C=a.instanceColor?a.instanceColor.array:null;for(let i=0;i<a.count;i++){const o=i*16;now.set(q+'|'+Math.round(E[o+12]*100)+'|'+Math.round(E[o+13]*100)+'|'+Math.round(E[o+14]*100)+'|'+Math.round(E[o]*100)+'|'+Math.round(E[o+8]*100)+'|'+(C?Math.round(C[i*3]*99)+','+Math.round(C[i*3+1]*99)+','+Math.round(C[i*3+2]*99):''),[E[o+12],E[o+13]+.8,E[o+14],2.8]);}});
  for(const[k,b]of now)if(!park0.has(k))B.push(b);for(const[k,b]of park0)if(!now.has(k))B.push(b);park0=now;return B;}
 // 나무 한 덩어리처럼 스스로 바뀐 데를 아는 것이 알려 줌
 window.growDirt275=L=>{if(!L.length)return;L=L.map(b=>Array.isArray(b)?b:[b.x,b.y,b.z,b.r]);   // 8.8.0 : {x,y,z,r} 로 알려 주던 곳(나무 철, 돌담, 독도, 마을길)이 있어 빠른 그리기가 꺼지던 것
  if(canP()){DIRT.push(...L);needSync=true;ocDrop();}else why('나무');};
 const subM=new T.Matrix4();
 function drawPatch(R){const fr=growLight275.frustum,[X0,Y0,X1,Y1]=R,a=X0/W*2-1,b=X1/W*2-1,c=Y0/H*2-1,d=Y1/H*2-1,K=shown.keep,to=shown.rt;
  subP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);subM.set(2/(b-a),0,0,-(a+b)/(b-a),0,2/(d-c),0,-(c+d)/(d-c),0,0,1,0,0,0,0,1).multiply(subP);fr.setFromProjectionMatrix(subM);
  growLight275.pickLod(.5);cars(PB,.6,true);const pick=[],add=o=>{const g=o.geometry;if(!g)return;if(o.frustumCulled){if(!g.boundingSphere)g.computeBoundingSphere();ss.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(!fr.intersectsSphere(ss))return;}pick.push(o);};
  for(const m of faces(m=>m,1e9,.5))pick.push(m);for(const o of S)if(o!==sky&&!o.__s.px)add(o);for(const g of root.children){if(!g.visible||g===pxg||g===PB.m)continue;for(const q of g.children)if(!q.userData.px)add(q);}if(PB.m.visible)pick.push(PB.m);if(seeSky())pick.push(sky);
  const su=snowU(),sv=su?su.value:0,now=keepL(),fg=scene.fog.color.clone(),bg=scene.background.clone();if(su)su.value=K.snow;putL(K.lights);scene.fog.color.copy(K.fog);scene.background.copy(K.bg);
  const old=pick.map(o=>o.layers.mask);for(const o of pick)o.layers.mask=8;root.visible=true;MS.rt.scissor.set(X0,Y0,X1-X0,Y1-Y0);MS.rt.scissorTest=true;renderer.setRenderTarget(MS.rt);clr(true);sky.renderOrder=50;skTo=[W,H,0];draw(8);skTo[0]=0;sky.renderOrder=-10;renderer.setRenderTarget(null);MS.rt.scissorTest=false;root.visible=false;pick.forEach((o,i)=>{o.layers.mask=old[i];});
  if(su)su.value=sv;putL(now);scene.fog.color.copy(fg);scene.background.copy(bg);fr.setFromProjectionMatrix(subP);
  to.scissorTest=false;renderer.setRenderTarget(to);const f=renderer.properties.get(to).__webglFramebuffer;renderer.setRenderTarget(null);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,MS.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f);gl.blitFramebuffer(X0,Y0,X1,Y1,X0,Y0,X1,Y1,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
 // 길을 고치면 온 도시의 길이 새 모형으로 바뀜 → 바둑판(16)마다 면들을 더한 값을 견주어 정말로 달라진 데만 찾음
 const RT={m:null,ok:false,hook:false,ms:0};
 function roadTiles(){const M=new Map(),F=new Float32Array(1),v=new T.Vector3();roadGroup.updateMatrixWorld(true);roadGroup.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;const g=o.geometry,A=g.attributes,P=A.position.array,PI=new Int32Array(P.buffer,P.byteOffset,P.length),I=g.index?g.index.array:null,n=I?I.length:A.position.count,U=A.uv&&A.uv.array instanceof Float32Array?new Int32Array(A.uv.array.buffer,A.uv.array.byteOffset,A.uv.array.length):null,C=A.color&&A.color.array instanceof Float32Array&&A.color.itemSize===3?new Int32Array(A.color.array.buffer,A.color.array.byteOffset,A.color.array.length):null,e=o.matrixWorld.elements,id=o.matrixWorld.equals(ID4),m=Array.isArray(o.material)?0:o.material.id;let salt=Math.imul(m+1,40503)|0;if(!id)for(let i=0;i<16;i++){F[0]=e[i];salt=Math.imul(salt^new Int32Array(F.buffer)[0],16777619);}
   if(o.isInstancedMesh)for(let i=0;i<Math.min(o.count,200)*16;i++)salt=Math.imul(salt^(o.instanceMatrix.array[i]*1000|0),16777619);
   for(let t=0;t<n;t+=3){let h=salt,x=0,y0=1e9,y1=-1e9,z=0,a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let q=0;q<3;q++){const i=I?I[t+q]:t+q,j=i*3;h=Math.imul(h^PI[j],16777619);h=Math.imul(h^PI[j+1],40503);h=Math.imul(h^PI[j+2],73856093);if(U)h=Math.imul(h^U[i*2],19349663)^Math.imul(U[i*2+1],83492791);if(C)h=Math.imul(h^C[j],2654435761);let X=P[j],Y=P[j+1],Z=P[j+2];if(!id){v.set(X,Y,Z).applyMatrix4(o.matrixWorld);X=v.x;Y=v.y;Z=v.z;}x+=X;z+=Z;if(Y<y0)y0=Y;if(Y>y1)y1=Y;if(X<a0)a0=X;if(X>a1)a1=X;if(Z<b0)b0=Z;if(Z>b1)b1=Z;}
    h^=h>>>15;const k=Math.floor(x/24)*4096+Math.floor(z/24);let c=M.get(k);if(!c)M.set(k,c={a:0,b:0,y0:1e9,y1:-1e9,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9});c.a=(c.a+h)|0;c.b=(c.b+Math.imul(h,31)^(h>>>7))|0;if(y0<c.y0)c.y0=y0;if(y1>c.y1)c.y1=y1;if(a0<c.x0)c.x0=a0;if(a1>c.x1)c.x1=a1;if(b0<c.z0)c.z0=b0;if(b1>c.z1)c.z1=b1;}});return M;}
 function roadDiff(){const t=performance.now(),was=RT.m,now=RT.m=roadTiles();RT.ok=false;if(!was||!canP())return;const B=[],add=(c,d)=>{const m=(k,f)=>d?f(c[k],d[k]):c[k],x0=m('x0',Math.min),x1=m('x1',Math.max),y0=m('y0',Math.min),y1=m('y1',Math.max),z0=m('z0',Math.min),z1=m('z1',Math.max),hx=(x1-x0)/2+.05,hy=(y1-y0)/2+.05,hz=(z1-z0)/2+.05;B.push([(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,Math.hypot(hx,hy,hz),hx,hy,hz]);};
  for(const[k,c]of now){const d=was.get(k);if(!d||d.a!==c.a||d.b!==c.b)add(c,d);}for(const[k,d]of was)if(!now.has(k))add(d,null);RT.n=B.length;RT.ms=performance.now()-t;if(B.length>160)return;
  RT.ok=true;roadGroup.traverse(o=>{let v=true,p=o;while(p&&p!==scene){if(!p.visible)v=false;p=p.parent;}if(v)o.userData.rc275=1;});if(B.length){DIRT.push(...B);needSync=true;ocDrop();}}
 const inRoad=o=>{while(o){if(o===roadGroup)return true;o=o.parent;}return false;};
 // 새로 생긴 붙박이는 0.3초쯤 가만히 있는 것을 보고 끼워 넣음 (그동안은 매 장면 위에 덧그림) · 못 고치면 false → 예전처럼 온 도시를 다시 그림
 function tryPatch(now,urgent){const add=[],L=DIRT.slice();if(pend)for(const o of S){const r=o.__s;if(r.a===layId)continue;if(o.userData.cg||r.cov||o.userData.rc275){r.cov=o.userData.rc275=0;add.push(o);continue;}if(o.parent&&o.parent.parent===chunkRoot){const k=smallKey(o);if(GK.has(k)){GK.delete(k);add.push(o);continue;}}else if(now-Math.max(r.t0||0,r.t1)<300)continue;const b=bound(o);if(!b){PF.push('모름 '+tag(o));if(!urgent)fineWant=true;return false;}r.wb=b;add.push(o);L.push(b);}
  for(const b of GK.values())L.push(b);const slow=SLOW.length&&now-lastP>900;if(slow)L.push(...SLOW);if(!urgent&&!add.length&&!L.length)return false;const t=performance.now(),R=rectOf(L);
  if(R===null||R&&(R[2]-R[0])*(R[3]-R[1])>W*H*.24){PF.push((R?'큼 '+R:'가까움')+' '+L.length+'곳');if(!urgent)fineWant=true;return false;}job=null;if(R){const S0=S,A=new Set(add);S=S.filter(o=>o.__s.a===layId||A.has(o));drawPatch(R);S=S0;patchN++;}   // 막 움직이기 시작한 것은 끼워 넣지 않음 (옛 자리에 그림이 남지 않게)
  for(const o of add){const r=o.__s;r.a=layId;if(!r.wb)r.wb=bound(o);LAY.push(o);if(!o.userData.still275)o.layers.mask=3;}pend=0;DIRT.length=0;GK.clear();if(slow)SLOW.length=0;lastP=now;patchMs=performance.now()-t;return true;}

 // ── 4. 무엇이 움직이나 : 장면마다 모든 모형의 자리·모양이 바뀌었는지 보고 저절로 나눔 ──
 let fno=0,layId=0,S=[],D=[],needSync=true,slowV=0,pend=0,parkV=-1;const LAY=[],LIGHTS=[];
 const DYN_HOLD=60000,DYN_AGAIN=15000;
 // 하나가 움직이면 같은 무리(다른 버스·기차 칸·축사 동물)도 움직이는 것으로 : 움직이기 시작할 때마다 도시를 다시 그리지 않게
 const famKey=o=>o.type+(o.isInstancedMesh?'I':'')+('anims' in o.userData?'A':'');
 function family(o){if(o.isInstancedMesh)return;let u=o;while(u.parent&&u.parent!==scene&&u.parent.parent&&u.parent.parent!==scene)u=u.parent;const top=u.parent;if(!top||top===scene||top===chunkRoot||top===roadGroup||top===root)return;
  const k=famKey(u),a=u.matrixWorld.elements,b=u.__fm;let mv=u===o||!b;if(b)for(let i=0;i<16;i++)if(Math.abs(a[i]-b[i])>1e-5){mv=true;break;}
  if(mv){for(const c of top.children)if(famKey(c)===k&&!c.userData.stay275)c.userData.fam275=1;return;}
  // 3.0 : 축사는 그대로 있고 안에 있는 동물만 움직이는 것 → 똑같이 생긴 동물만 식구로 (축사 건물까지 매 장면 새로 그리던 것)
  for(const c of top.children)if(famKey(c)===k)c.traverse(q=>{if(q.isMesh&&q.geometry===o.geometry&&q.material===o.material)q.userData.fam275=1;});}
 // 어느 무리에 든 것인지 처음 볼 때 그 자리를 적어 둠 (통째로 움직였는지 나중에 알아보게)
 function famAt(o){let u=o;while(u.parent&&u.parent!==scene&&u.parent.parent&&u.parent.parent!==scene)u=u.parent;if(u!==o&&!u.__fm)u.__fm=u.matrixWorld.elements.slice();}
 const WHY={},LASTW=[];function why(k,o,b){needSync=true;if(b&&canP())DIRT.push(b);else{dirtAll=true;if(canP())PF.push('자리 모름 '+k+' '+(o?tag(o)+(o.isInstancedMesh?' ×'+o.count+' '+o.instanceMatrix.count+' '+(o.material.color?o.material.color.getHexString():'')+' '+Object.keys(o.userData):''):''));}ocDrop();if(PF.length>60)PF.splice(0,30);WHY[k]=(WHY[k]||0)+1;if(LASTW.push([Math.round(performance.now()/1000),k,o?tag(o):''])>40)LASTW.shift();}
 const tag=o=>{const p=[];let q=o;while(q&&q!==scene&&p.length<4){p.push(q===chunkRoot?'구역':q===roadGroup?'길':q.name||q.type+(q.isInstancedMesh?'I':''));q=q.parent;}while(q&&q.parent&&q.parent!==scene)q=q.parent;return p.join('<')+' '+(o.geometry?o.geometry.type:'')+(q&&q.parent===scene?' #'+scene.children.indexOf(q)+' '+(q===busGroup?'버스':Object.keys(q.userData).slice(0,4).join(',')):'');};
 function kind(o,m){   // 0 붙박이 후보 · 1 늘 새로 그림
  if(o.isSprite||o.isPoints||o.isLine||o.userData.move275||(o.userData.bld&&o.userData.bld.t<1)||o===sHead||(o.isInstancedMesh&&o.instanceMatrix.usage===T.DynamicDrawUsage&&!o.userData.still275)||o.userData.title!==undefined||(o.parent&&o.parent.userData.title!==undefined))return 1;if(o===sky)return 0;if(!m.depthTest)return 1;
  if(m.transparent)return (m.alphaTest>0&&m.depthWrite&&m.opacity===1)||(o.isInstancedMesh&&m.map&&!m.depthWrite&&m.isMeshBasicMaterial&&o.geometry.type==='PlaneGeometry')?0:1;   // 번호판(투명한 곳은 도려냄)·바닥 불빛만 붙박이
  return m.depthWrite?0:1;}   // title 이 있는 것 = 가까운 건물 이름 간판·호수 전광판(79_experience270) : 수시로 새로 만들어지므로 늘 따로 그림
 function later(o,r){if(canP()&&!job&&r.a===layId){if(!r.wb)r.wb=bound(o);if(r.wb){SLOW.push(r.wb);return;}}slowV++;lastSlow=tag(o);}   // 급하지 않은 바뀜 (창문 불빛·간판 그림)
 function visit(o,now,fam){const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||m.visible===false)return;let r=o.__s;const e=o.matrixWorld.elements,g=o.geometry;
  if(!r){r=o.__s={m:new Float64Array(16),g:null,v:0,s:0,mt:null,dyn:false,t1:-1e9,ts:-1e9,seen:-9,a:0,b:0,t0:now,wb:null};r.m.set(e);r.fresh=true;famAt(o);}
  const M=r.m;let ch=false;if(o!==sky)for(let i=0;i<16;i++)if(M[i]!==e[i]){ch=true;M.set(e);break;}
  let v=0,s=0;if(g){const at=g.attributes,p=at.position;v=p?(p.isInterleavedBufferAttribute?p.data.version:p.version):0;if(at.lit)s+=at.lit.version;const dr=g.drawRange;if(dr.start||dr.count!==Infinity)v+=dr.start*7+dr.count*13;}
  if(o.isInstancedMesh)v=o.count?v+o.instanceMatrix.version*3+o.count*101+(o.instanceColor?o.instanceColor.version*5:0):0;if(m.map)s+=m.map.version*17;
  const gid=o.userData.cg||o.userData.own275?1:g;   // 구역 덩어리는 거리에 따라 번호표가 바뀌므로 모양이 바뀐 걸로 안 봄
  if(r.fresh){r.fresh=false;r.g=gid;r.v=v;r.s=s;r.mt=m;r.mp=m.map;}else{if(r.g!==gid){r.g=gid;ch=true;}if(r.v!==v){r.v=v;ch=true;}if(r.mt!==m){r.mt=m;if(o.userData.rd)later(o,r);else ch=true;}
   if(r.s!==s){r.s=s;const mp=r.mp===m.map;r.mp=m.map;if(o===land)why('땅그림');else{if(m.map&&mp&&!o.userData.rd){if(now-r.ts<DYN_AGAIN)r.dyn=true;r.ts=now;if(r.dyn)r.t1=now;}if(!r.dyn)later(o,r);}}}   // 전광판처럼 그림이 자주 바뀌는 것
  if(r.skip){r.skip=0;ch=false;}if(o.userData.still275&&o.isInstancedMesh){r.seen=fno;o.layers.mask=3;return;}if(o.userData.still275){ch=false;r.dyn=false;}else if(o===land){if(ch)why('땅모양');ch=false;}
  if(ch){r.px=undefined;r.cov=0;if(!r.dyn){if(now-r.t1<DYN_AGAIN)r.dyn=true;if(r.a===layId&&shown){r.nst=(r.nst||0)+1;why('움직임시작',o,r.wb);r.a=0;}if(!fam)family(o);}r.t1=now;r.wb=null;}else if(r.dyn&&o.isInstancedMesh&&o.count>40&&(r.nst||0)<3&&now-r.t1>(r.hold||8000)){r.dyn=false;r.hold=Math.min(DYN_HOLD,(r.hold||8000)*2);}   // 많이 찍은 묶음만, 한참 안 움직이면 다시 붙박이로
  r.seen=fno;if(o===land||BAKED.has(o))return;
  if(r.dyn||fam&&!o.isInstancedMesh&&!o.userData.still275||kind(o,m)){D.push(o);o.layers.mask=5;return;}
  S.push(o);if(r.a===layId&&shown)o.layers.mask=3;else{o.layers.mask=7;pend++;}}   // 아직 정지층에 없는 붙박이는 넣을 때까지 매 장면 같이 그림
 function walk(o,now,fam){if(!o.visible||o===root||o===dyn)return;fam=fam||o.userData.fam275===1;if(o.userData.anims&&!o.__an){o.__an=1;for(const a of o.userData.anims)if(a.m)a.m.userData.fam275=1;}   // 축사 동물은 처음부터 움직이는 것으로
  if(o.isLight){if(o.layers.mask!==-1){o.layers.mask=-1;LIGHTS.push(o);why('조명');}}else if(o.isMesh||o.isSprite||o.isPoints||o.isLine)visit(o,now,fam);const c=o.children;for(let i=0;i<c.length;i++)walk(c[i],now,fam);}
 // 구역을 다시 만들 때 : 건물이 줄었으면(허물기) 바로 다시 그리고, 늘었으면 새 덩어리를 위에 덧그리며 천천히 바꿈
 // 3.0 : 구역 안에서 정말로 바뀐 건물만 찾아 그 자리만 고침 (건물을 고칠 때는 늘 markChunk 를 거침 → 그때마다 번호를 올려 둠)
 {const mk=markChunk;markChunk=function(o){if(o){o.mv275=(o.mv275||0)+1;if(canP()&&o.chunked!==undefined){const b=bldBound(o);if(b)(o.wb275||(o.wb275=[])).push(b);}}mk(o);};
  for(const c of chunks.values())if(c.g)c.in275=new Map(built.filter(o=>chunkKey(o)===c.k&&o.t>=1&&!o.dead).map(o=>[o,o.mv275||0]));
  const f=window.growChunkBuilt;window.growChunkBuilt=(c,L)=>{ocDrop();const was=c.in275||new Map(),now=c.in275=new Map();for(const o of L)now.set(o,o.mv275||0);
   if(canP()){let ok=true;const B=[];{for(const o of L)if(was.get(o)!==now.get(o)){const b=bldBound(o);if(b)B.push(b);if(o.wb275)B.push(...o.wb275);o.wb275=null;}for(const o of was.keys())if(!now.has(o)){if(o.wb275)B.push(...o.wb275);else ok=false;o.wb275=null;}}if(ok){if(B.length){DIRT.push(...B);needSync=true;}}else why('허물기');}
   else if(L.length<was.size)why('허물기');f(c,L);};}
 function gone(){if(!shown)return;for(let i=LAY.length-1;i>=0;i--){const o=LAY[i],r=o.__s;if(r.seen===fno)continue;LAY[i]=LAY[LAY.length-1];LAY.pop();if(r.a!==layId)continue;r.a=0;if(o.userData.still275)continue;
   const pr=o.parent,ck=pr&&(pr.parent===chunkRoot||(pr.isGroup&&!pr.parent&&(o.userData.cg||!o.matrixAutoUpdate)));if(ck){if(canP()&&!job){if(!o.userData.cg){const wb=r.wb||bound(o);if(wb)GK.set(smallKey(o),wb);else{slowV++;lastSlow='숨음 '+tag(o);}}}else{slowV++;lastSlow='숨음 '+tag(o);}}else if(!(RT.ok&&canP()&&inRoad(o)))why('사라짐',o,r.wb);}}   // 구역 안 작은 간판은 멀어지면 숨는 것 → 급하지 않음

 // 움직이는 것(차·주민·버스·기차·구름) : 화면 안의 것만 제자리로 옮겨, 겉느낌이 같은 재질끼리 한 덩어리로 (CPU 로 그릴 땐 하나하나 따로 그리는 값이 가장 비쌈)
 const MBS=new Map(),bc0=T.Material.prototype.onBeforeCompile,br0=T.Object3D.prototype.onBeforeRender,ONE=[1];
 const plainTex=m=>!m.map&&!m.emissiveMap&&!m.normalMap&&!m.roughnessMap&&!m.metalnessMap&&!m.aoMap&&!m.bumpMap&&!m.envMap&&!m.alphaMap&&!m.specularMap&&!m.lightMap;
 let walkM=null;   // 걷는 주민 재질 (79_residents256 : 팔다리를 꼭짓점 셈에서 흔듦)
 function mkB(k,mt){const B=mkBatch(4);B.mt=B.m.material=mt;MBS.set(k,B);dyn.add(B.m);return B;}
 const carB=m=>{let B=MBS.get('car310');if(!B){B=mkB('car310',m);B.uv=true;}return B;};   // 3.1 : 그림 입힌 차 (차 그림 한 장을 같이 씀)
 function batchOf(m,o){if(m.userData.car310)return o.geometry.userData.uv310?carB(m):null;const f=m.__b;if(f&&f.r===m.roughness&&f.t===m.metalness&&f.i===m.emissiveIntensity&&(!m.emissive||f.x===m.emissive.r&&f.y===m.emissive.g&&f.z===m.emissive.b)){if(f.o)f.B.mt.opacity=m.opacity;return f.B;}
  const bad=!plainTex(m)||m.alphaTest||m.wireframe||m.side!==T.FrontSide||!m.depthTest||!m.colorWrite||m.polygonOffset||!m.fog||m.clippingPlanes||m.isMeshPhysicalMaterial;if(bad)return null;let B=null,own=false;
  if(m===VCM)B=MBS.get('VCM')||mkB('VCM',VCM);
  else if(m.onBeforeCompile!==bc0&&m!==walkM)return null;
  else if(m.transparent){if(!o.isInstancedMesh||o.count<8)return null;own=true;const c=m.clone();c.vertexColors=true;c.color.set('#ffffff');B=mkB('t'+o.uuid,c);B.m.renderOrder=o.renderOrder;}   // 구름·연기 : 겹치는 차례 그대로 따로 한 덩어리
  else if(!m.depthWrite||m.opacity<1)return null;
  else if(m.isMeshBasicMaterial)B=MBS.get('basic')||mkB('basic',new T.MeshBasicMaterial({vertexColors:true}));
  else if(m.isMeshStandardMaterial){const g=m.emissiveIntensity,k=[m.roughness,m.metalness,m.flatShading,m.emissive.r*g,m.emissive.g*g,m.emissive.b*g].map(x=>typeof x==='number'?x.toFixed(3):x).join();B=MBS.get(k)||mkB(k,new T.MeshStandardMaterial({vertexColors:true,roughness:m.roughness,metalness:m.metalness,flatShading:m.flatShading,emissive:m.emissive.clone(),emissiveIntensity:g}));}
  else return null;
  m.__b={r:m.roughness,t:m.metalness,x:m.emissive?m.emissive.r:0,y:m.emissive?m.emissive.g:0,z:m.emissive?m.emissive.b:0,i:m.emissiveIntensity,B,o:own};return B;}
 function canMv(o){const g=o.geometry,A=g.attributes,p=A.position;if(!o.isMesh||o.isSkinnedMesh||Array.isArray(o.material)||o.renderOrder||o.onBeforeRender!==br0||!p||!A.normal||p.usage===T.DynamicDrawUsage||g.morphAttributes&&g.morphAttributes.position||g.drawRange.start||g.drawRange.count!==Infinity)return false;if(A.limb&&A.stride)return o.isInstancedMesh&&A.limb.itemSize===2?2:false;for(const k in A)if(A[k].isInstancedBufferAttribute)return false;return (g.index?g.index.count:p.count)<30000;}
 // 걷는 주민 : 팔다리마다(같은 축·같은 부호끼리) 나눠 두고, 흔드는 각도만큼 돌려 제자리로
 const LIMB=new Map();
 function limbs(g,k){let q=LIMB.get(g);if(!q){const A=g.attributes,I=g.index?g.index.array:null,n=I?I.length:A.position.count,p=flat3(A.position,1),m=flat3(A.normal,127),c=flat3(A.color,255),H=new Map();
   for(let t=0;t<n;t+=3){const a=I?I[t]:t,key=A.limb.getX(a)+','+A.limb.getY(a);let h=H.get(key);if(!h)H.set(key,h={x:A.limb.getX(a),y:A.limb.getY(a),P:[],N:[],C:[]});for(let w=0;w<3;w++){const s=(I?I[t+w]:t+w)*3;for(let e=0;e<3;e++){h.P.push(p[s+e]);h.N.push(m[s+e]);h.C.push(c[s+e]);}}}
   q=[...H.values()].map(h=>{const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(new Float32Array(h.P),3));G.setAttribute('normal',new T.BufferAttribute(new Float32Array(h.N),3));G.setAttribute('color',new T.BufferAttribute(new Float32Array(h.C),3));return{x:h.x,y:h.y,G};});LIMB.set(g,q);}
  for(const h of q)if(!h.lv||h.lv[k]===undefined)(h.lv||(h.lv=[]))[k]=core(h.G,k);q.k=k;return q;}
 const wM=new Float32Array(16);
 function putWalk(B,q,M,o,st,cx,cy,cz){for(const h of q){const a=st>3.5?(h.y>1&&h.x<-.1?-2.55+(st-4)*1.15:0):st>2?(h.y<.8&&Math.abs(h.x)>.1?-1.35:0):st*h.x,c=Math.cos(a),s=Math.sin(a);   // 자리 = M · (옮기기 y · 돌리기 x축 · 옮기기 -y)
   for(let i=0;i<3;i++){const b=M[o+4+i],d=M[o+8+i];wM[i]=M[o+i];wM[4+i]=b*c+d*s;wM[8+i]=d*c-b*s;wM[12+i]=M[o+12+i]+(b-wM[4+i])*h.y;}
   put(B,h.lv[q.k],wM,0,1,1,1,cx,cy,cz);}}
 const DG={};
 function movers(tol=aaD?.6:.9){for(const B of MBS.values())B.nv=B.w=0;const oc=OC.ready,e=camera.matrixWorld.elements,cx=e[12],cy=e[13],cz=e[14],pl=growLight275.frustum.planes,tp=tol*growLight275.pxs;
  for(const o of D){const r=o.__s;if(r.mv===undefined||r.mg!==o.geometry){r.mg=o.geometry;r.mv=canMv(o);}if(!r.mv)continue;const mt=o.material;if(r.mv===2)walkM=mt;const B=batchOf(mt,o);if(!B)continue;o.layers.mask=1;const g=o.geometry,W=o.matrixWorld.elements,inst=o.isInstancedMesh,n=inst?o.count:1;if(!n)continue;if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere,bx=bs.center.x,by=bs.center.y,bz=bs.center.z;
   if(r.big===undefined)r.big=(g.index?g.index.count:g.attributes.position.count)>108;const id=!inst||W[0]===1&&W[5]===1&&W[10]===1&&W[12]===0&&W[13]===0&&W[14]===0,E=inst?o.instanceMatrix.array:W,ic=inst&&o.instanceColor?o.instanceColor.array:null,c=mt.color,vc=mt.vertexColors===true;
   for(let i=0;i<n;i++){let M=E,q=i*16;if(!id){mw.fromArray(E,q).premultiply(o.matrixWorld);M=mw.elements;q=0;}let s=Math.sqrt(Math.max(M[q]**2+M[q+1]**2+M[q+2]**2,M[q+4]**2+M[q+5]**2+M[q+6]**2,M[q+8]**2+M[q+9]**2+M[q+10]**2)),X=M[q]*bx+M[q+4]*by+M[q+8]*bz+M[q+12],Y=M[q+1]*bx+M[q+5]*by+M[q+9]*bz+M[q+13],Z=M[q+2]*bx+M[q+6]*by+M[q+10]*bz+M[q+14],R=bs.radius*s;
    if(!(s>0))continue;let out=false;for(let w=0;w<6;w++){const p=pl[w],v=p.normal;if(v.x*X+v.y*Y+v.z*Z+p.constant<-R){out=true;break;}}if(out||oc&&hid(X,Y,Z,R,R,R))continue;
    if(r.mv===2){const t=tp*Math.max(.5,Math.sqrt((X-cx)**2+(Y-cy)**2+(Z-cz)**2)-R)/s;let k=0;while(k<E_MOV.length&&E_MOV[k]<=t)k++;putWalk(B,limbs(g,k),M,q,g.attributes.stride.array[i],cx,cy,cz);continue;}
    let k=0;if(r.big){const t=tp*Math.max(.5,Math.sqrt((X-cx)**2+(Y-cy)**2+(Z-cz)**2)-R)/s;while(k<E_MOV.length&&E_MOV[k]<=t)k++;}
    if(ic)put(B,core(g,k),M,q,c.r*ic[i*3],c.g*ic[i*3+1],c.b*ic[i*3+2],cx,cy,cz,vc);else put(B,core(g,k),M,q,c.r,c.g,c.b,cx,cy,cz,vc);}}
  const K=growLight275.SETS[0];if(K){const B=K.K.tex?carB(K.K.tex):batchOf(K.K.b.material,K.K.b);if(B)cars(B,tol,false);}
  for(const B of MBS.values())bDone(B);}

 // 위에서 못 묶는 움직이는 「찍어 그리기」 : 화면 안에 있는 것만 추려서 그림
 const dyn=new T.Group();dyn.name='soft275d';dyn.visible=false;scene.add(dyn);const CUT=new Map(),sph=new T.Sphere(),mw=new T.Matrix4();
 function cut(){const fr=growLight275.frustum,oc=OC.ready;for(const o of D){if(!o.isInstancedMesh||o.layers.mask===1||o.userData.move275||o.count<2)continue;let c=CUT.get(o);
   if(!c){const g=new T.BufferGeometry(),ex=[];for(const k in o.geometry.attributes){const a=o.geometry.attributes[k];if(a.isInstancedBufferAttribute){const b=new T.InstancedBufferAttribute(new Float32Array(a.array.length),a.itemSize);b.setUsage(T.DynamicDrawUsage);g.setAttribute(k,b);ex.push([a,b]);}else g.setAttribute(k,a);}g.setIndex(o.geometry.index);g.setDrawRange(o.geometry.drawRange.start,o.geometry.drawRange.count);
    const m=new T.InstancedMesh(g,o.material,o.instanceMatrix.count);m.instanceMatrix.setUsage(T.DynamicDrawUsage);if(o.instanceColor){m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(o.instanceColor.array.length),3);m.instanceColor.setUsage(T.DynamicDrawUsage);}m.frustumCulled=false;m.matrixAutoUpdate=false;m.layers.mask=4;m.raycast=()=>{};dyn.add(m);if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();c={m,ex,g:o.geometry};CUT.set(o,c);}
   if(c.g!==o.geometry){dyn.remove(c.m);c.m.geometry.dispose();CUT.delete(o);continue;}
   const m=c.m,E=o.instanceMatrix.array,B=m.instanceMatrix.array,bs=o.geometry.boundingSphere,n=o.count,same=o.matrixWorld.equals(m.matrixWorld);if(!same){m.matrix.copy(o.matrixWorld);m.matrixWorld.copy(o.matrixWorld);}
   m.material=o.material;m.renderOrder=o.renderOrder;let j=0;const M=o.matrixWorld.elements,id=M[0]===1&&M[5]===1&&M[10]===1&&M[12]===0&&M[13]===0&&M[14]===0,ms=id?1:o.matrixWorld.getMaxScaleOnAxis();
   for(let i=0;i<n;i++){const e=i*16,bx=bs.center.x,by=bs.center.y,bz=bs.center.z;sph.center.set(E[e]*bx+E[e+4]*by+E[e+8]*bz+E[e+12],E[e+1]*bx+E[e+5]*by+E[e+9]*bz+E[e+13],E[e+2]*bx+E[e+6]*by+E[e+10]*bz+E[e+14]);if(!id)sph.center.applyMatrix4(o.matrixWorld);
    sph.radius=bs.radius*ms*Math.sqrt(Math.max(E[e]**2+E[e+1]**2+E[e+2]**2,E[e+4]**2+E[e+5]**2+E[e+6]**2,E[e+8]**2+E[e+9]**2+E[e+10]**2))*1.6+.3;if(!fr.intersectsSphere(sph)||oc&&hid(sph.center.x,sph.center.y,sph.center.z,sph.radius,sph.radius,sph.radius))continue;
    const t=j*16;for(let w=0;w<16;w++)B[t+w]=E[e+w];if(m.instanceColor&&o.instanceColor){const x=m.instanceColor.array,y=o.instanceColor.array;x[j*3]=y[i*3];x[j*3+1]=y[i*3+1];x[j*3+2]=y[i*3+2];}for(const[a,b]of c.ex)for(let w=0;w<a.itemSize;w++)b.array[j*a.itemSize+w]=a.array[i*a.itemSize+w];j++;}
   m.count=j;m.visible=j>0;m.userData.f=fno;o.layers.mask=1;if(!j)continue;const up=(a,s)=>{a.updateRange.count=j*s;a.needsUpdate=true;};up(m.instanceMatrix,16);if(m.instanceColor)up(m.instanceColor,3);for(const[,b]of c.ex)up(b,b.itemSize);}
  for(const c of CUT.values())if(c.m.userData.f!==fno)c.m.visible=false;}

 // ── 5. 빛이 얼마나 바뀌었나 (해 질 녘·비·눈) ──
 function lightSig(out){let n=0;const c=(x,k)=>{out[n++]=x.r*k;out[n++]=x.g*k;out[n++]=x.b*k;};
  for(const L of LIGHTS){c(L.color,L.intensity);if(L.groundColor)c(L.groundColor,L.intensity);if(L.isDirectionalLight&&L.intensity>.01){const p=L.position,t=L.target.position,d=1/Math.hypot(p.x-t.x,p.y-t.y,p.z-t.z)*.35;out[n++]=(p.x-t.x)*d;out[n++]=(p.y-t.y)*d;out[n++]=(p.z-t.z)*d;}else{n+=3;}}
  c(scene.fog.color,1);c(scene.background,1);c(roadMatA.color,1);c(roadMatA.emissive,1);c(land.material.color,1);c(land.material.emissive,land.material.emissiveIntensity);c(winMC.emissive,winMC.emissiveIntensity);c(lampBulbM.emissive,lampBulbM.emissiveIntensity);c(skyU.top.value,1);c(skyU.glow.value,skyU.gk.value);
  out[n++]=growGlowDark;out[n++]=growGlowSignBatch.emissiveIntensity;out[n++]=lGlow.visible?lGlow.material.opacity:0;const sn=renderer.properties.get(VCM).uniforms;out[n++]=sn&&sn.growSnow?sn.growSnow.value:0;return n;}
 const sigNow=new Float64Array(120);
 function sigDiff(s){const n=lightSig(sigNow);let d=0;for(let i=0;i<n;i++){const x=Math.abs(sigNow[i]-s[i]);if(x>d){d=x;sigAt=i;}}return d;}
 let sigAt=-1,lastSlow='';const FWHY=[];
 // 여러 장면에 나눠 그리는 동안 빛은 시작할 때 것으로 고정
 const keepL=()=>LIGHTS.map(L=>[L,L.color.clone(),L.intensity,L.groundColor?L.groundColor.clone():null,L.position.clone(),L.target?L.target.position.clone():null]);
 function putL(K){for(const[L,c,i,g,p,t]of K){L.color.copy(c);L.intensity=i;if(g)L.groundColor.copy(g);L.position.copy(p);if(t)L.target.position.copy(t);L.updateMatrixWorld();if(t)L.target.updateMatrixWorld();}}

 // ── 6. 정지층 그리기 ──
 // 하늘은 땅 끝 너머로만 보임 → 화면 왼끝·오른끝에서 눈길이 땅에 닿는 가장 높은 줄까지는 하늘이 없음 → 그 위만 칠함 (내려다볼 때는 아예 안 그림)
 const skV=new T.Vector3(),skR=new T.Vector4();let skLow=0,skVer=-1,skTo=[0,0,0];
 function skyRow(){const e=camera.matrixWorld.elements,x=e[12],y=e[13],z=e[14],P=geo.attributes.position;if(Math.abs(x)>HX-2||Math.abs(z)>HZ-2)return 0;
  if(skVer!==P.version){skVer=P.version;skLow=1e9;for(let i=1,a=P.array;i<a.length;i+=3)if(a[i]<skLow)skLow=a[i];}
  if(y<=skLow)return 0;const on=(a,b)=>{skV.set(a,b,.5).unproject(camera);const dx=skV.x-x,dy=skV.y-y,dz=skV.z-z;if(dy>-1e-6)return false;const t=(skLow-y)/dy;return Math.abs(x+dx*t)<HX-2&&Math.abs(z+dz*t)<HZ-2;};
  let r=1;for(const a of[-1,1]){if(on(a,1))continue;if(!on(a,-1))return 0;let lo=-1,hi=1;for(let k=0;k<9;k++){const m=(lo+hi)/2;if(on(a,m))lo=m;else hi=m;}r=Math.min(r,(lo+1)/2);}return r;}   // 0 화면 전체에 보일 수 있음 … 1 전혀 안 보임
 const seeSky=()=>skyRow()<1;
 sky.onBeforeRender=()=>{const[w,h]=skTo;if(!w)return;const y=Math.max(0,Math.floor(skyRow()*h)-2);renderer.state.setScissorTest(true);renderer.state.scissor(skR.set(0,y,w,h-y));};
 sky.onAfterRender=()=>{const[w,h,k]=skTo;if(!w)return;renderer.state.scissor(skR.set(0,0,w,h));renderer.state.setScissorTest(!!k);};
 let bgKeep=null;const clr=v=>{if(v){if(bgKeep){scene.background=bgKeep;bgKeep=null;}renderer.autoClear=true;}else{if(!bgKeep){bgKeep=scene.background;scene.background=null;}renderer.autoClear=false;}};   // 지우지 않고 덧그리기
 function draw(mask){camera.layers.mask=mask;renderer.render(scene,camera);camera.layers.mask=1;}
 const MM=[1,1,1,1],TT=[1.1,1.8,2.75,3.2];let mi=0;   // 움직이는 동안만 : 느린 PC 일수록 뒤 단계 (해상도는 늘 그대로 — 줄여서 늘려 붙이면 차선 같은 가는 줄의 점이 흐트러짐 · 모형을 몇 점까지 어긋나게 해도 되나)
 function clean(){DIRT.length=SLOW.length=0;GK.clear();dirtAll=fineWant=false;}
 function take(id){LAY.length=0;for(const o of S){o.__s.a=id;o.__s.cov=o.userData.rc275=0;o.layers.mask=3;LAY.push(o);}}
 const sw=[];let full=false;
 function toFast(){sw.length=0;if(full)return;const f=o=>{const a=o.material;if(Array.isArray(a))return;const b=fast(a);if(b!==a){sw.push(o,a);o.material=b;}};
  for(const o of S)if(!o.__s.px)f(o);for(const g of root.children)if(g.isGroup&&g!==pxg)for(const q of g.children)if(!q.userData.px)f(q);if(PB.mt)PB.m.material=fast(PB.mt);}
 function unFast(){if(PB.mt)PB.m.material=PB.mt;for(let i=0;i<sw.length;i+=2)sw[i].material=sw[i+1];sw.length=0;}
 function sync(tol,all){   // 움직이는 중 : 한 번에, 가장자리 다듬기 없이
  job=null;const mm=all?MM[mi]:1,w=Math.max(1,Math.round(W*mm)),h=Math.max(1,Math.round(H*mm));A.viewport.set(0,0,w,h);A.scissor.set(0,0,w,h);
  if(!full)fastLight();let t0=performance.now();faces(full?m=>m:fast,1e9,tol,true,all||!!(shown&&shown.all));DG.pick=performance.now()-t0;t0=performance.now();cars(PB,tol,true);DG.parked=performance.now()-t0;
  if(!fineOff){const e=camera.matrixWorld.elements,px=.7*growLight275.pxs/mm;for(const o of S){if(o.__s.px||o===sky||o.isInstancedMesh||!o.frustumCulled)continue;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();ss.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);const c=ss.center,r=ss.radius;if(r<px*Math.hypot(c.x-e[12],c.y-e[13],c.z-e[14])||OC.ready&&hid(c.x,c.y,c.z,r,r,r))o.layers.mask=1;}}   // 점 하나보다 작은 간판·완전히 가려진 작은 것은 건너뜀 (멈추면 다시 그림)
  if(!seeSky())sky.layers.mask=1;
  const oc=ocWant(),to=all&&mm===1&&!oc?null:A;   // 움직이는 장면은 바로 화면에 그림 (따로 그려 옮겨 붙이는 값을 아낌) · 깊이를 읽어 둘 때만 따로 그린 뒤 붙임
  toFast();sky.renderOrder=50;root.visible=true;renderer.setRenderTarget(to);clr(true);skTo=[w,h,to?1:0];draw(2);skTo[0]=0;if(oc)ocPass(w,h,A);renderer.setRenderTarget(null);root.visible=false;sky.renderOrder=-10;
  if(all){movers(tol);cut();for(const B of MBS.values())if(B.m.visible)B.m.material=fast(B.mt);for(const o of D)if(o.layers.mask&4&&!Array.isArray(o.material)&&o.isMesh){const b=fast(o.material);if(b!==o.material){sw.push(o,o.material);o.material=b;}}
   clr(false);renderer.setRenderTarget(to);dyn.visible=true;draw(4);dyn.visible=false;renderer.setRenderTarget(null);clr(true);for(const B of MBS.values())B.m.material=B.mt;}
  unFast();   // 하늘은 맨 나중에 (가려진 곳은 안 칠하게)
  layId++;take(layId);pend=0;shown={rt:A,all,here:!to,mx:w/W,my:h/H,id:layId,sig:sigNow.slice(0,lightSig(sigNow)),slow:slowV};prev=null;needSync=false;syncs++;clean();}
 // 멈췄을 때 : 4배 부드러운 판에 여러 장면으로 나눠 그림
 let job=null,restT=0,lastFine=0,dtN=16,dtRest=40,syncs=0,fines=0,fineMs=0;
 const cost=o=>{const g=o.geometry,n=g.index?g.index.count:g.attributes.position?g.attributes.position.count:0;return n/3*(o.isInstancedMesh?o.count*1.5:1)+(o.isInstancedMesh?o.count*60:0)+350;};
 function startFine(kindOf){const to=[0,1,2].find(i=>!F[i]||F[i]!==shown.rt&&!(prev&&F[i]===prev.rt));if(!F[to])F[to]=mkRT();if(!MS){MS=mkMS();if(!MS){fineOff=true;return;}}
  growLight275.pickLod(.5);cars(PB,.6,true);const fr=growLight275.frustum,sp=new T.Sphere(),L=[],late=[],cp=camera.position;const add=(o,ld)=>{const g=o.geometry;if(!g)return;if(o.frustumCulled){if(!g.boundingSphere)g.computeBoundingSphere();sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(!fr.intersectsSphere(sp))return;}
   const d=o.frustumCulled?Math.max(.5,sp.center.distanceTo(cp)-sp.radius):500;let c=cost(o);if(ld){const px=sp.radius/Math.max(1,d)/growLight275.pxs;c+=Math.min(W*H*.6,px*px*1.2)*.25;}((Array.isArray(o.material)?o.material[0]:o.material).transparent?late:L).push({o,d:ld?d+1e5:d,c});};
  const set=S.slice();for(const m of faces(m=>m,7000,.5))L.push({o:m,d:m.userData.d,c:m.geometry.drawRange.count/3*1.6+350});for(const o of set)if(o!==sky&&!o.__s.px)add(o,false);
  for(const g of root.children){if(!g.visible||g===pxg||g===PB.m)continue;for(const q of g.children)if(!q.userData.px)add(q,false);}if(PB.m.visible)L.push({o:PB.m,d:1,c:PB.w/3*1.6+350});
  L.sort((a,b)=>a.d-b.d);if(seeSky())L.push({o:sky,c:30000,d:0});const list=[...L,...late.sort((a,b)=>b.d-a.d)];   // 하늘은 다른 것 다음에 (가려진 곳은 안 칠하게)
  let sum=0;for(const q of list)sum+=q.c;
  job={snow:snowU()?snowU().value:0,to,list,i:0,set,wb:PATCH?set.map(o=>{const r=o.__s;return r.wb||(r.wb=bound(o));}):null,step:sum/(kindOf==='light'?26:16),nL:L.length,lights:keepL(),fog:scene.fog.color.clone(),bg:scene.background.clone(),sig:sigNow.slice(0,lightSig(sigNow)),slow:slowV,t0:performance.now(),kind:kindOf,n:0};}
 const snowU=()=>{const u=renderer.properties.get(VCM).uniforms;return u&&u.growSnow;};   // 쌓인 눈도 그리기 시작할 때 것으로 고정
 // 7.9.2 : 눈이 쌓이거나 해가 뜨고 질 때 = 1초마다 덜컥 밝아지던 것 → 다음 그림을 미리 그려 두었다가, 앞 그림이 다 스며든 바로 그때 이어서 고르게 스며듦 (밝기가 멈췄다 갔다 하지 않게)
 function stepFine(){const J=job;if(J.wait){if(!prev)endFine(J);return;}const su=snowU(),sv=su?su.value:0;if(su)su.value=J.snow;let c=0;const pick=[];while(J.i<J.list.length&&(c<J.step||!pick.length)){if(J.i===J.nL&&pick.length)break;const q=J.list[J.i++],rs=J.wb&&(q.o.userData.o||q.o).__s;if(!q.o.visible||rs&&rs.t1>J.t0)continue;pick.push(q.o);c+=q.c;}   // 반투명은 맨 마지막에
  const now=keepL(),fg=scene.fog.color.clone(),bg=scene.background.clone();putL(J.lights);scene.fog.color.copy(J.fog);scene.background.copy(J.bg);
  const old=pick.map(o=>o.layers.mask);for(const o of pick)o.layers.mask=8;root.visible=true;renderer.setRenderTarget(MS.rt);clr(J.n===0);skTo=[W,H,0];draw(8);skTo[0]=0;renderer.setRenderTarget(null);root.visible=false;clr(true);pick.forEach((o,i)=>{o.layers.mask=old[i];});
  if(su)su.value=sv;putL(now);scene.fog.color.copy(fg);scene.background.copy(bg);J.n++;
  if(J.i>=J.list.length){if(prev&&J.kind==='light')J.wait=true;else endFine(J);}}
 function endFine(J){{resolve(MS,F[J.to],true);if(!OC.raw&&ocWant())ocPass(W,H,F[J.to]);const was=shown;layId++;LAY.length=0;clean();J.set.forEach((o,i)=>{const r=o.__s;r.a=layId;r.cov=o.userData.rc275=0;LAY.push(o);
    // 나눠 그리는 사이에 움직이기 시작했거나 없어진 것 : 옛 자리에 그림이 남지 않게 그 자리를 고침
    if(PATCH&&(r.t1>J.t0||r.seen<fno)){if(J.wb[i])DIRT.push(J.wb[i]);else dirtAll=true;needSync=true;r.a=0;}else if(PATCH&&!r.wb)r.wb=J.wb[i];
    if(r.dyn||o.layers.mask===5||BAKED.has(o))return;o.layers.mask=3;});
   shown={rt:F[J.to],mx:1,my:1,id:layId,sig:J.sig,slow:J.slow,fine:true,keep:{lights:J.lights,fog:J.fog,bg:J.bg,snow:J.snow}};prev=was;fadeT=performance.now();fadeL=J.kind==='light';fadeD=fadeL?Math.max(700,Math.min(3600,(J.n+3)*dtRest*1.12)):180;fines++;fineMs=fadeT-J.t0;lastFine=fadeT;job=null;}}

 // 안 움직이는 「찍어 그리기」는 한 덩어리로 구움
 function bakeSome(now,max){let nb=0;for(const o of S){if(nb>=max)break;const g=o.geometry;if(o.userData.still275||BAKED.has(o)||now-o.__s.t1<2500||Array.isArray(o.material))continue;const t=(g.index?g.index.count:g.attributes.position.count)/3;
   if(o.isInstancedMesh){if(o.count<20||t>220||t*o.count>160000)continue;bake(o);nb++;}}
  if(nb)S=S.filter(o=>!BAKED.has(o));return nb;}

 const T275={MM,TT,skyRow,get A(){return A;},get MS(){return MS;},toScreen,noBatch:false,tolX:-1,movers,cut,rest0:()=>{restT=-1e9;lastFine=-1e9;},noFade:()=>{prev=null;},hold:()=>{lastFine=performance.now();restT=performance.now();},faces,PX,MBS,PB,batchOf,get dynG(){return dyn;},pxg,fast,get dw(){return dw;},get DI(){return DI;},get reuse880(){return stat880;},get pick880(){return pickStat880;},LASTW,FWHY,get S(){return S;},get D(){return D;},BAKED,LR,OC,hid,ocTake,root,get job(){return job;},get shown(){return shown;},force:()=>{why('직접');},get patchN(){return patchN;},PF,RT,get mi(){return mi;},set mi(v){mi=v;moveN=0;},set full(v){full=v;},FM,toFast,unFast,set aa(v){aaD=v;aaHold=v?0:1e12;}};   // 시험용 손잡이
 // 8.8.0 실험 1 · 첫 축소에 대비해 화면 밖의 가까운 건물 꼭짓점만 한 번 분산 전송.
 // ?warm880=1 로만 켬. 이동 중에는 순서와 남은 시간을 보존한다.
 const warm880=(()=>{
  const MiB=1048576,limit=96*MiB,perFrame=1.5*MiB;
  const info={state:'wait',oversizeCount:0,oversizeBytes:0,largestBytes:0,overBudgetCount:0,overBudgetBytes:0,pauses:0,meshes:0,bytes:0,peakBytes:0,peakMs:0};
  const queue=[];
  let finished=false,start=0,last=0,spent=0,paused=false,quiet=0,scan=null,at=0,pass=null,since=0,slow=0;
  const events=['wheel','pointerdown','touchstart','keydown'];
  function pause(){
   quiet=performance.now()+750;
   if(!paused){paused=true;info.pauses++;}
  }
  function stop(state){
   finished=true;info.state=state;scan=pass=null;queue.length=0;
   for(const name of events)window.removeEventListener(name,pause,true);
  }
  function begin(t){
   if(T.REVISION!=='128'||
      window.matchMedia('(any-pointer: coarse)').matches){stop('off');return;}
   start=last=t;quiet=t+750;info.state='idle';
   for(const name of events)window.addEventListener(name,pause,{capture:true,passive:true});
  }
  // 휠 1~4칸의 중앙 축소를 예측. 실제 카메라와 현재 장면은 건드리지 않는다.
  function prepare(){
   const fr=[],view=new T.Matrix4(),pv=new T.Matrix4(),eye=new T.Vector3();
   const dist=camera.position.distanceTo(controls.target);
   for(let k=1;k<=4;k++){
    const scale=Math.min(1.5**k,controls.maxDistance/Math.max(.001,dist));
    if(scale<=1)break;
    eye.copy(camera.position).sub(controls.target).multiplyScalar(scale).add(controls.target);
    view.copy(camera.matrixWorld).setPosition(eye).invert();
    fr.push(new T.Frustum().setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,view)));
    if(dist*scale>=controls.maxDistance)break;
   }
   scan={it:chunks.values(),fr,s:new T.Sphere()};info.state='scan';
  }
  function collect(t){
   for(let i=0;i<32&&performance.now()-t<1;i++){
    const next=scan.it.next();
    if(next.done){scan=null;queue.sort((a,b)=>a.rank-b.rank||a.d-b.d);info.state='upload';return;}
    const c=next.value;
    if(!c.g||!c.g.visible||c.job||c.dirty)continue;
    const list=c.g.children;
    for(let j=0;j<list.length;j++){
     const o=list[j],g=o.geometry;
     if(!o.userData.cg||!o.visible||!o.__s||!o.__s.px||!g||!g.boundingSphere)continue;
     const s=scan.s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
     if(growLight275.frustum.intersectsSphere(s))continue;
     const rank=scan.fr.findIndex(f=>f.intersectsSphere(s));if(rank<0)continue;
     let bytes=0;
     for(const a of Object.values(g.attributes))bytes+=(a.isInterleavedBufferAttribute?a.data:a).array.byteLength;
     if(bytes>perFrame){info.oversizeCount++;info.oversizeBytes+=bytes;info.largestBytes=Math.max(info.largestBytes,bytes);continue;}
     if(bytes>0)queue.push({key:c.k,j,id:o.id,gid:g.id,rank,d:s.center.distanceToSquared(controls.target),bytes});
    }
   }
  }
  function upload(t){
   // 동봉된 Three r128은 재질 표시 검사 전에 geometry.attributes를 등록한다.
   // 별도 장면에 기존 geometry를 잠시 참조. 그리기·지우기·색인 교체·새 복사본 없음.
   if(!pass){pass=new T.Scene();pass.autoUpdate=false;}
   let bytes=0,n=0;
   while(at<queue.length&&n<8&&performance.now()-t<1){
    const q=queue[at];if(bytes+q.bytes>perFrame)break;at++;
    if(info.bytes+bytes+q.bytes>limit){info.overBudgetCount++;info.overBudgetBytes+=q.bytes;continue;}
    const c=chunks.get(q.key),o=c&&c.g&&c.g.children[q.j];
    if(!o||o.id!==q.id||c.dirty||c.job||!c.g.visible||!o.visible||
       !o.geometry||o.geometry.id!==q.gid||!o.__s||!o.__s.px)continue;
    let m=pass.children[n];
    if(!m){m=new T.Mesh(o.geometry,new T.MeshBasicMaterial({visible:false}));m.frustumCulled=false;pass.add(m);}
    m.geometry=o.geometry;m.visible=true;bytes+=q.bytes;n++;
   }
   if(n){
    const clear=renderer.autoClear;
    try{renderer.autoClear=false;renderer.render(pass,qc);}
    finally{renderer.autoClear=clear;for(const m of pass.children){m.visible=false;m.geometry=null;}}
    info.meshes+=n;info.bytes+=bytes;info.peakBytes=Math.max(info.peakBytes,bytes);
    const ms=performance.now()-t;info.peakMs=Math.max(info.peakMs,ms);
    since=t+(ms>3?350:dtN>80?100:30);
    if(ms>5)slow++;
    if(ms>12||slow>=3){stop('slow');return;}
   }
   if(at>=queue.length)stop('done');
  }
  function step(t,busy,reserved){
   if(!window.__ready||document.body.classList.contains('booting')||document.hidden)return;
   if(!start){begin(t);return;}
   const elapsed=Math.max(0,Math.min(400,t-last));last=t;
   if(busy){pause();return;}
   if(t<quiet||reserved)return;
   paused=false;spent+=elapsed;
   if(spent>30000){stop('timeout');return;}
   if(t<since||job||!shown||shown.all||stillN<5||dtN>180||
      renderer.getRenderTarget()||renderer.info.autoReset||performance.now()-t>Math.max(16,Math.min(40,dtN*.6)))return;
   if(navigator.scheduling?.isInputPending?.({includeContinuous:true}))return;
   const now=performance.now();
   if(info.state==='idle'){
    // 거리 단계가 정리되기 전의 임시 모형은 피한다.
    if(t-start<5000&&growLight275._t.JOBS.length)return;
    prepare();
   }
   if(scan)collect(now);else upload(now);
  }
  if(new URLSearchParams(location.search).get('warm880')!=='1'){info.state='off';finished=true;}
  return {info,stop,run(t,busy,reserved){
   if(finished)return;
   try{step(t,busy,reserved);}catch(e){stop('error');console.warn('건물 사전 전송 중단',e);}
  }};
 })();
 // 8.8.0 실험 2 · ?shader880=1. Three r128의 동기 compile은 중간에 끊을 수 없다.
 // 실장면은 그리지 않고, 정지한 동안 한 장면에 한 종류만 준비한다.
 const shader880=(()=>{
  const enabled=new URLSearchParams(location.search).get('shader880')==='1'&&T.REVISION==='128';
  const info={state:enabled?'wait':'off',variants:0,tried:0,fastNew:0,ocNew:0,cached:0,peakMs:0,totalMs:0,lastKind:'',lastMs:0};
  const events=['wheel','pointerdown','touchstart','keydown'];
  const keys=new Set(),queue=[],holds=[];
  let running=enabled,ready=false,quiet=0,next=0,phase=0,index=0,iter=null,seen=null;
  function pause(){quiet=performance.now()+750;}
  function stop(state){
   if(!running&&state!=='lost')return;
   if(ready)for(const name of events)window.removeEventListener(name,pause,true);
   ready=running=false;iter=seen=null;queue.length=0;keys.clear();
   if(state==='lost')holds.length=0;
   if(enabled)info.state=state;
  }
  function add(o,m){
   if(!o||!o.isMesh||!m||!m.isMeshStandardMaterial||!o.geometry||full)return;
   // 원래 fast의 분기를 그대로 사용하되, 미리 본 재질은 게임의 FM에 등록하지 않는다.
   let q=seen.get(m);
   if(!q){q=fast(m,true);seen.set(m,q);}
   if(q===m||q.vertexShader!==VS||q.fragmentShader!==FS)return;
   const inst=!!o.isInstancedMesh,ic=inst&&!!o.instanceColor;
   const a=o.geometry.attributes.color,rgba=!!(q.vertexColors&&a&&a.itemSize===4);
   const key=[JSON.stringify(q.defines),q.side,q.vertexColors,inst,ic,rgba].join('|');
   if(keys.has(key))return;
   keys.add(key);info.variants++;
   queue.push({defines:{...q.defines},side:q.side,vc:q.vertexColors,inst,ic,rgba});
  }
  // 이동층 묶음, 개별 이동체, 고정물, 찍어 놓은 모형 순. 매 장면의 배열을 오래 붙잡지 않는다.
  function collect(){
   const until=performance.now()+1.5;
   for(let i=0;i<512&&performance.now()<until;i++){
    if(phase===0){
     if(PB.mt)add(PB.m,PB.mt);add(land,land.material);
     iter=MBS.values();phase=1;
    }else if(phase===1){
     const b=iter.next();if(b.done){iter=null;phase++;continue;}
     add(b.value.m,b.value.mt);
    }else if(phase===2||phase===3){
     const a=phase===2?D:S;
     if(index>=a.length){index=0;phase++;continue;}
     const o=a[index++];if(o&&(phase===3||o.layers.mask&4))add(o,o.material);
    }else if(phase===4){
     if(!iter)iter=BAKED.values();
     const b=iter.next();if(b.done){iter=null;phase++;continue;}
     for(const o of b.value.grp.children)add(o,o.material);
    }else break;
   }
   if(phase===5){seen=null;info.state='compile';}
  }
  function compileFast(v){
   // 같은 fog·광원·인스턴스 조건으로 캐시 키를 맞춘다. 실제 재질·카메라·광원은 변경하지 않는다.
   const pass=new T.Scene();pass.fog=scene.fog;pass.environment=scene.environment;
   for(const l of LIGHTS){
    let p=l;while(p&&p!==scene&&p.visible)p=p.parent;
    if(p===scene&&l.layers.mask&6)pass.add(l.clone(false));
   }
   const m=new T.ShaderMaterial({defines:v.defines,vertexShader:VS,fragmentShader:FS,
    fog:false,toneMapped:false,side:v.side,vertexColors:v.vc});
   const g=new T.BufferGeometry();
   if(v.rgba)g.setAttribute('color',new T.BufferAttribute(new Float32Array(4),4));
   const o=v.inst?new T.InstancedMesh(g,m,1):new T.Mesh(g,m);
   if(v.ic)o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3),3);
   pass.add(o);
   renderer.compile(pass,camera);
   // 기존 프로그램은 추가 참조 해제. 새 프로그램만 이 도시의 첫 사용에 대비해 유지.
   const prog=renderer.properties.get(m).currentProgram;
   if(prog&&prog.usedTimes>1)m.dispose();else holds.push(m);
  }
  function step(t,busy){
   if(!window.__ready||document.body.classList.contains('booting')||document.hidden)return false;
   if(!ready){
    if(window.matchMedia('(any-pointer: coarse)').matches||!renderer.compile){stop('off');return false;}
    for(const name of events)window.addEventListener(name,pause,{capture:true,passive:true});
    ready=true;pause();info.state='idle';return false;
   }
   if(busy){pause();return false;}
   if(t<quiet||t<next||job||!shown||shown.all||stillN<5||renderer.getRenderTarget()||
      renderer.info.autoReset||navigator.scheduling?.isInputPending?.({includeContinuous:true}))return false;
   if(info.state==='idle'){
    if(OC.on)queue.push({oc:true});
    seen=new WeakMap();info.state='scan';
   }
   if(phase<5){collect();if(!queue.length&&phase<5)return true;}
   if(!queue.length){stop('done');return false;}
   if(navigator.scheduling?.isInputPending?.({includeContinuous:true}))return true;
   const v=queue.shift(),before=renderer.info.programs.length,start=performance.now();
   info.lastKind=v.oc?'ocPass':'fast';info.tried++;
   if(v.oc)renderer.compile(ocS,qc);else compileFast(v);
   const ms=performance.now()-start,n=renderer.info.programs.length-before;
   if(n>0)info[v.oc?'ocNew':'fastNew']+=n;else info.cached++;
   info.lastMs=ms;info.totalMs+=ms;info.peakMs=Math.max(info.peakMs,ms);
   next=performance.now()+Math.min(1500,Math.max(100,ms*3));
   if(phase===5&&!queue.length)stop('done');
   return true;
  }
  // 성능 기록이 켜졌을 때만, 직전 기록 이후 새로 관찰한 프로그램을 분류한다.
  let high=-1,sampled=false,movingFast=0,movingOc=0,movingOther=0;
  const fastKey=FS+',',ocKey=ocM.fragmentShader+',';
  function diag(){
   let fast=0,oc=0,other=0,max=high;
   for(const p of renderer.info.programs||[]){
    if(p.id<=high)continue;
    max=Math.max(p.id,max);
    const k=p.cacheKey||'';
    if(k.startsWith(fastKey))fast++;else if(k.startsWith(ocKey))oc++;else other++;
   }
   // 첫 표본에는 진단을 켜기 전의 프로그램이 섞이므로 이동 누계에 넣지 않는다.
   if(sampled&&DG.move){movingFast+=fast;movingOc+=oc;movingOther+=other;}
   high=max;sampled=true;
   return {...info,movingFast,movingOc,movingOther,observedFast:fast,observedOc:oc,observedOther:other};
  }
  return {info,stop,diag,run(t,busy){
   if(!running)return false;
   try{return step(t,busy);}catch(e){stop('error');console.warn('셰이더 사전 준비 중단',e);return true;}
  }};
 })();
 const prep880=warm880.info.state!=='off'||shader880.info.state!=='off';
 function idle880(t,busy){
  const reserved=shader880.run(t,busy);
  warm880.run(t,busy,reserved);
 }
 // ── 7. 한 장면 ──
 let aaD=false,aaSum=0,aaN=0,aaHold=0;
 let baked1=false,fineOff=false,lastT=0,bakeT=0,moveN=0,moveAvg=0,stillN=0;
 function plain(){landSharp(8);resize();if(!MS)MS=mkMS();if(!OUT)OUT=mkRT();root.visible=dyn.visible=false;for(const o of CUT.keys())o.layers.mask=1;growLight275.own(false);growLight275.before(.5);scene.updateMatrixWorld();camera.layers.mask=1;clr(true);renderer.setRenderTarget(MS?MS.rt:null);renderer.render(scene,camera);renderer.setRenderTarget(null);if(MS){resolve(MS,OUT,false);toScreen(OUT);}}
 function frame(){if(lost)return;pickStat880=stat880=null;if(renderer.shadowMap.enabled){if(shown)shown=prev=job=null;renderer.info.autoReset=true;plain();return;}
  const now=performance.now();dtN=lastT?Math.min(400,now-lastT):16;lastT=now;renderer.info.autoReset=false;renderer.info.reset();
  resize();growLight275.own(true);growLight275.before(1,.6);if(parkV!==growLight275.parkV){parkV=growLight275.parkV;const b=parkDiff();if(!canP())why('주차');else if(b.length){DIRT.push(...b);needSync=true;ocDrop();}}const moved=growLight275.camMoved||!shown;
  scene.autoUpdate=false;scene.updateMatrixWorld();fno++;S=[];D=[];pend=0;if(!RT.hook){RT.hook=true;const f=rebuildRoads;rebuildRoads=function(){const r=f.apply(this,arguments);try{roadDiff();}catch(e){RT.m=null;RT.ok=false;}return r;};RT.m=roadTiles();
   busGroup.userData.fam275=1;try{for(const t of Rail257.trains())for(const c of t.cars)c.userData.fam275=1;}catch(e){}}   // 버스와 기차는 처음부터 움직이는 것으로
  if(bakedTick())slowV+=3,why('찍기풀림');walk(scene,now,false);gone();
  if(!moved&&shown&&shown.all)needSync=true;if(!moved&&!dirtAll&&canP()&&(needSync||!job)&&tryPatch(now,needSync))needSync=false;ocTake();let g=1;const fl=flash,did=moved||needSync;   // 멈춘 첫 장면 : 사람·차를 뺀 도시만 다시
  if(moved||needSync){   // 카메라가 움직였거나 도시 모양이 바뀜
   if(!baked1){baked1=true;bakeSome(now,99);}
   if(moved){moveAvg=moveN?moveAvg*.75+dtN*.25:dtN;moveN++;if(moveN>3&&localStorage.getItem('grow_sharp270')!=='1'){if(moveAvg>58&&mi<MM.length-1){mi++;moveN=1;}else if(moveAvg<30&&mi>0&&moveN>30){mi--;moveN=1;}}}
   if(localStorage.getItem('grow_sharp270')==='1')mi=0;const tol=T275.tolX>=0?T275.tolX:TT[moved?mi:0];growLight275.pickLod(tol);sync(tol,moved);restT=now;stillN=0;if(shown.all){if(prep880)idle880(now,true);if(!shown.here)toScreen(A,shown.mx,shown.my);aaSum=aaN=0;return;}
  }else{if(stillN===0)lodT=1;moveN=Math.min(moveN,1);stillN++;if(!job)dtRest=dtRest*.9+dtN*.1;
   if(job)stepFine();   // 멈춘 뒤 16장면(빛 바뀜은 26장면)에 나눠 다듬음
   else if(!fineOff&&(!prev||fadeL)&&now-restT>140&&fl<=0){const d=sigDiff(shown.sig),light=d>.006;
    if(!shown.fine)startFine('sharp');else if((light||!prev&&(shown.slow!==slowV||(canP()?fineWant:pend)))&&now-lastFine>(light?120:900)){FWHY.push([Math.round(now/1000),light?'빛 '+d.toFixed(3)+' @'+sigAt:'',shown.slow!==slowV?'그림 '+(slowV-shown.slow)+' '+lastSlow:'',pend?'새것 '+pend:'']);startFine(light?'light':'sharp');}}
   if(now-bakeT>400&&stillN>4)bakeSome(now,3);}
  if(fl>0&&!did)g=1+fl*.75;   // 번개 : 정지층은 밝기만 잠깐 올림
  if(!T275.noBatch)movers();else for(const B of MBS.values())B.m.visible=false;cut();const aa=aaD&&(DS||(DS=mkMS()));if(aa&&!OUT)OUT=mkRT();clr(false);if(aa)renderer.setRenderTarget(DS.rt);paste(g);dyn.visible=true;draw(4);dyn.visible=false;
  if(aa){resolve(DS,OUT,false);toScreen(OUT);}clr(true);
  if(prep880)idle880(now,did);
  if(!did&&!job){aaSum+=dtN;if(++aaN>=24){const a=aaSum/aaN;aaSum=aaN=0;if(aaD&&a>40){aaD=false;aaHold=now+45000;}else if(!aaD&&a<21&&now>aaHold)aaD=true;}}else{aaSum=aaN=0;}}   // 초당 48장 넘게 여유 있으면 켜고, 25장 아래로 떨어지면 끔
 // 혹시 여기서 오류가 나도 게임은 멈추지 않게 : 예전 그리기로 되돌아감
 const oldR=FX.render,oldA=FX.adapt;let bad=0,dead=0;function safe(){if(dead)return oldR.apply(FX,arguments);DG.pick=DG.parked=0;const f0=fines,y0=syncs,j0=!!job;try{frame();DG.move=!!(shown&&shown.all);DG.redraw=syncs>y0;DG.refine=j0||fines>f0;DG.scale=DG.move?MM[mi]:1;DG.tol=TT[mi];}catch(e){console.warn('빠른 그리기 끔',e);if(++bad<3){ocDrop();shown=prev=job=null;unFast();return;}
   try{unFast();drop();}catch(_){}clr(true);renderer.setRenderTarget(null);renderer.info.autoReset=true;scene.autoUpdate=true;camera.layers.mask=1;root.visible=dyn.visible=false;sky.renderOrder=-10;scene.traverse(o=>{if(o.layers.mask!==-1)o.layers.mask|=1;});growLight275.own(false);growSoft275.failed=String(e&&e.message);dead=1;FX.adapt=oldA;}}   // 8.8.0 : 뒤에 덧씌운 것(건물 안, 배 안 화면)을 지우지 않고 도시 그리기만 예전 방식으로
 FX.render=typeof DIAG!=='undefined'?DIAG.wrap('renderCPU',safe):safe;FX.adapt=()=>{};
 // 사진은 늘 예전 방식(전체를 4배로) 그대로 찍음
 {const tb=canvas.toBlob;canvas.toBlob=function(...a){if(!lost){plain();shown=prev=job=null;}return tb.apply(this,a);};}
 canvas.addEventListener('webglcontextlost',()=>{lost=true;warm880.stop('lost');shader880.stop('lost');});canvas.addEventListener('webglcontextrestored',()=>{lost=false;A=F[0]=F[1]=F[2]=OUT=MS=DS=null;W=H=0;CUT.clear();for(const o of D)if(o.material&&o.material.__b)o.material.__b=null;MBS.clear();dyn.clear();shown=prev=job=null;});
 return{on:true,diag:()=>Object.assign({},DG,{warm880:{...warm880.info},shader880:shader880.diag(),pick880:pickStat880?{...pickStat880}:{active:false,enabled:pickOn880},reuse880:stat880?{...stat880}:{active:false,enabled:reuseOn880},pick:+DG.pick.toFixed(1),parked:+DG.parked.toFixed(1)}),name:NAME,soft:SOFT_GL,frame,plain,_t:T275,
  stats:()=>({layer:shown?(shown.fine?'다듬음':'움직임'):'-',scale:MM[mi],aa:aaD,still:S.length,moving:D.length,baked:BAKED.size,syncs,fines,patches:patchN,patchMs:Math.round(patchMs),fineMs:Math.round(fineMs),pend,why:WHY})};
})();
