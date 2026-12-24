// 3.1.4 : 고품질 주민 — 3D 로 만든 주민(그림 입힌 모형)을 같은 종류의 옛 주민 대신 그림
//   · 종류마다 가까이용(2,500면) · 중간(800면) · 멀리(230면) 세 벌. 옷·바지·머리 색은 사람마다 다르고, 눈을 깜빡이고 가끔 웃음
//   · 자료는 data/game/people (people.json 표 · people.bin 모형 · 이름.jpg 그림 · 이름_mask.png 색 바꿀 자리). 못 받으면 옛 주민을 그대로 씀
//   · 새 주민을 더할 때 : 파일을 넣고 KIND 에 「게임 종류:[이름들]」만 적으면 됨
const PEOPLE314=(()=>{if(new URLSearchParams(location.search).get('people')==='old')return null;
 const T=THREE,KIND={man:['mm1'],man2:['mm1']},U=f=>`data/game/people/${f}?v=${GAME_V}`,soft=typeof growSoft275!=='undefined'?growSoft275.on:true;
 const TOP=['#ee8f94','#f4b27c','#f2d078','#acd6a4','#6fb393','#97d8c6','#7fc4e2','#a3caee','#6f8fc8','#a98fd8','#cdb9ea','#f3a8bc','#f4e9d6','#fbf8f2','#c9a27a'],BOT=['#4b556e','#5d7ba6','#7d99c2','#9a8468','#6a6058','#47485a','#cbb590','#647d6c'],HAIR=['#2a2425','#33241f','#3a2822','#4a2f24','#5c3a2b','#6b4230'],GRAY=['#a7a5b8','#c9c5cc','#e2dee0'];
 const PAL=[...TOP,...BOT,...HAIR,...GRAY].map(c=>{const q=new T.Color(c);return new T.Vector3(q.r,q.g,q.b);}),B0=TOP.length,H0=B0+BOT.length,G0=H0+HAIR.length,NP=PAL.length;
 const LIMB=[[0,0],[.72,0],[-.72,0],[-1,0],[1,0],[0,0]];
 const VHEAD=`attribute vec2 limb;attribute float stride;attribute vec4 look;uniform vec3 pal[${NP}];varying vec3 vT,vB,vH;
 vec3 sw314(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
 float an314(){return stride>3.4?(limb.y>.8&&limb.x<-.1?-2.55+(stride-4.)*1.15:0.):stride>2.?(limb.y>0.&&limb.y<.8?-1.35:0.):stride*limb.x;}\n`;
 const patch=(m,map)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{pal:{value:PAL}},map?{maskMap:{value:map.mask},gain:{value:map.gain}}:{});
   s.vertexShader=(map?'attribute float isFace;':'attribute float slot;varying float vS;')+VHEAD+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=sw314(objectNormal,an314());').replace('#include <begin_vertex>','#include <begin_vertex>\n transformed=sw314(transformed-vec3(0.,limb.y,0.),an314())+vec3(0.,limb.y,0.);vT=pal[int(look.x+.5)];vB=pal[int(look.y+.5)];vH=pal[int(look.z+.5)];'+(map?'':'vS=slot;'));
   if(map)s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vUv.x+=look.w*isFace/3.;');
   s.fragmentShader=(map?'uniform sampler2D maskMap;uniform vec3 gain;':'varying float vS;')+'varying vec3 vT,vB,vH;\n'+(map?s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n vec3 k314=texture2D(maskMap,vUv).rgb;diffuseColor.rgb*=mix(vec3(1.),vT*gain.x,k314.r)*mix(vec3(1.),vB*gain.y,k314.g)*mix(vec3(1.),vH*gain.z,k314.b);'):s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=vS<.5?diffuseColor.rgb:vS<1.5?vT:vS<2.5?vB:vH;'));};
  m.customProgramCacheKey=()=>map?'people314':'people314far';return m;};
 const SETS={};let ready=false,FAR=null;const farM=patch(new T.MeshLambertMaterial({vertexColors:true}),null);
 // 멀리용 : 둥근 조각 몇 개 (색은 사람마다 같은 것)
 function farGeo(){const P=[],N=[],C=[],S=[],L=[],v=new T.Vector3(),c=new T.Color();const ball=(slot,col,x,y,z,a,b,d,l=0,p=0,cap=0)=>{const g=new T.SphereGeometry(1,6,cap?3:4,0,Math.PI*2,0,cap||Math.PI).toNonIndexed(),q=g.attributes.position;c.set(col);for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);P.push(v.x*a+x,v.y*b+y,v.z*d+z);v.set(v.x/a,v.y/b,v.z/d).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b);S.push(slot);L.push(l,p);}g.dispose();};
  for(const s of[-1,1]){ball(2,'#fff',s*.15,.36,0,.15,.26,.17,s,.57);ball(0,'#f4eee8',s*.155,.11,.06,.15,.11,.22,s,.57);ball(1,'#fff',s*.42,.86,0,.16,.24,.16,-s*.72,1.06);ball(0,'#f5c5a2',s*.54,.63,.02,.10,.10,.10,-s*.72,1.06);}
  ball(1,'#fff',0,.82,0,.37,.36,.30);ball(0,'#f5c9a8',0,1.58,.03,.59,.46,.50);ball(3,'#fff',0,1.70,-.05,.64,.56,.55,0,0,Math.PI*.54);const g=new T.BufferGeometry();for(const[k,a,n]of[['position',P,3],['normal',N,3],['color',C,3],['slot',S,1],['limb',L,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.computeBoundingSphere();return g;}
 function batch(g,m){const s=new T.InstancedBufferAttribute(new Float32Array(MAXW),1),l=new T.InstancedBufferAttribute(new Float32Array(MAXW*4),4);s.setUsage(T.DynamicDrawUsage);l.setUsage(T.DynamicDrawUsage);g.setAttribute('stride',s);g.setAttribute('look',l);const q=new T.InstancedMesh(g,m,MAXW);q.count=0;q.frustumCulled=false;q.castShadow=false;q.receiveShadow=false;q.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(q);return{m:q,s,l,n:0,tri:g.attributes.position.count/3};}
 function tex(i){const t=new T.Texture(i);t.flipY=false;t.anisotropy=soft?1:4;if(soft)t.minFilter=T.LinearMipmapNearestFilter;t.needsUpdate=true;return t;}
 const bmp=f=>fetch(U(f)).then(r=>{if(!r.ok)throw f;return r.blob();}).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}));
 async function load(){const[D,bin]=await Promise.all([fetch(U('people.json')).then(r=>{if(!r.ok)throw r.status;return r.json();}),fetch(U('people.bin')).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer();})]);
  const ids=[...new Set(Object.values(KIND).flat())].filter(k=>D[k]);
  for(const id of ids){const d=D[id],im=await Promise.all(['.jpg','_mask.png','_far.jpg','_far_mask.png'].map(x=>bmp(id+x)));
   const L=[0,1].map(j=>{const[at,n]=d.L[j],p=new Int16Array(bin,at,n*3),u=new Uint16Array(bin,at+n*6,n*2),w=new Int8Array(bin,at+n*10,n*3),f=new Uint8Array(bin,at+n*13,n/3),P=new Float32Array(n*3),N=new Float32Array(n*3),X=new Float32Array(n*2),A=new Float32Array(n*2),F=new Float32Array(n);
    for(let i=0;i<n*3;i++){P[i]=p[i]/8000;N[i]=w[i]/127;}for(let i=0;i<n;i++){const q=f[i/3|0],a=q&7;X[i*2]=u[i*2]/65535;X[i*2+1]=u[i*2+1]/65535;A[i*2]=LIMB[a][0];A[i*2+1]=a===1||a===2?d.pivot.arm:a===3||a===4?d.pivot.leg:0;F[i]=q>>3;}
    const g=new T.BufferGeometry();for(const[k,a,n2]of[['position',P,3],['normal',N,3],['uv',X,2],['limb',A,2],['isFace',F,1]])g.setAttribute(k,new T.BufferAttribute(a,n2));g.computeBoundingSphere();
    return batch(g,patch(new T.MeshLambertMaterial({map:tex(im[j*2])}),{mask:tex(im[j*2+1]),gain:new T.Vector3(...d.gain)}));});
   SETS[id]={d,B:[batch(farGeo(),farM),L[1],L[0]]};}
  ready=true;}
 load().catch(e=>console.warn('새 주민을 못 받음',e));
 // 사람마다 정해진 모습 : 이름표(id)로 늘 같은 색
 const LOOK=new WeakMap();function lookOf(r,k){let q=LOOK.get(r);if(!q){const ids=KIND[k],h=n=>(hashStr(r.id+n)>>>0),s=SETS[ids[h('몸')%ids.length]],c=s.d.color;q={s,a:c.top?h('윗옷')%TOP.length:13,b:c.bottom?B0+h('바지')%BOT.length:B0,c:r.age>=60?G0+h('머리')%GRAY.length:H0+h('머리')%HAIR.length,p:h('눈')%997/997};LOOK.set(r,q);}return q;}
 let now=0;
 return{has:k=>ready&&KIND[k]!==undefined&&!!SETS[KIND[k][0]],reset(){now=performance.now()/1000;for(const k in SETS)for(const b of SETS[k].B)b.n=0;},
  put(r,k,level,mat,sw){const q=lookOf(r,k),b=q.s.B[level],n=b.n;if(n>=MAXW)return;b.m.setMatrixAt(n,mat);b.s.array[n]=sw;const a=b.l.array,t=now+q.p*37;let f=0;if(level){f=(t%(3.6+q.p))<.14?2:((t*.11)%1)>.7||sw>3.4?1:0;}a[n*4]=q.a;a[n*4+1]=q.b;a[n*4+2]=q.c;a[n*4+3]=f;b.n++;},
  finish(){for(const k in SETS)for(const b of SETS[k].B){b.m.count=b.n;if(b.n)b.m.instanceMatrix.needsUpdate=b.s.needsUpdate=b.l.needsUpdate=true;}},
  each(f){for(const k in SETS)SETS[k].B.forEach((b,j)=>{if(b.n)f(b.n,b.tri,j);});},sets:SETS,ready:()=>ready};})();
