// 7.0.0 : 가까이 다가간 건물만 최고급 모형으로 — 기와 한 줄, 서까래, 창문 안 방, 화분과 자전거까지
//   · 온 마을은 가벼운 모형 그대로 (행망에서도 속도가 같음) · 최고급 모형이 살짝 더 크게 겹쳐 그려져서 바뀌는 티가 안 남
//   · 모형 자료(hd.bin)와 그림(hd*.jpg)은 문을 연 뒤에, 그 건물 가까이 갔을 때 받음
const HD700=(()=>{if(typeof MINI300==='undefined'||!MINI300||!MINI300.D._hd)return null;
 const M=MINI300,D=M.D,T=THREE,IMG=window.MINI_IMG,X=typeof HDX731!=='undefined'?HDX731:null,SOFT=typeof growSoft275!=='undefined'&&growSoft275.on,ROOT=new T.Group(),LAMP=new T.Group();scene.add(ROOT,LAMP);LAMP.visible=false;
 const N0=SOFT?2:6,R0=SOFT?16:40,RD0=SOFT?42:110,ON=new Map(),v=new T.Vector3(),sp=new T.Sphere(),fr=new T.Frustum(),pm=new T.Matrix4(),nm=new T.Matrix3();let asked=0,t0=0,slow=false,av=.05;   // slow : 움직일 때 많이 느린 PC 는 가장 가까운 한 채만

 function bin(){if(IMG.hd)return true;if(!asked){asked=1;fetch(`data/game/mini/hd.bin?v=${GAME_V}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>{IMG.hd=b;}).catch(()=>setTimeout(()=>{asked=0;},8000));}return false;}
 const OK=new Set(),okImg=s=>{if(OK.has(s))return true;const t=M.sheet(s),i=t.image;if(i&&i.width>8||t.__got){OK.add(s);return true;}return false;};   // 그림은 그래픽 쪽에 올린 뒤 비워지므로 한 번 온 것은 기억
 function make(o){const mid=o.m.userData.mini,fl=mid.endsWith('~')?'~':'',id=D[M.base(mid)].hd,d=D[id],m=new T.Mesh(geo(id,fl),M.mat(d.s));o.m.updateWorldMatrix(true,false);m.matrixAutoUpdate=false;m.matrix.copy(o.m.matrixWorld);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};m.renderOrder=-2;if(SOFT)light(m,id+fl,id);ROOT.add(m);m.updateMatrixWorld(true);return{o,id,m,l:null,k:'',mw:m.matrix.clone()};}
 // 모형 : 꼭짓점을 같이 쓰는 번호표 꼴 (fl 은 좌우를 뒤집은 것)
 const GC={};function geo(id,fl){const k=id+fl;if(GC[k])return GC[k];const d=D[id],n=d.n,b=IMG.hd,p=new Int16Array(b,d.at,n*3),u=new Uint16Array(b,d.at+n*6,n*2),w=new Int8Array(b,d.at+n*10,n*3),s=(d.q||1)/2000,x=fl?-1:1,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),[ia,m,big]=d.i,I=(big?new Uint32Array(b,ia,m):new Uint16Array(b,ia,m)).slice();
  for(let i=0;i<n;i++){P[i*3]=p[i*3]*s*x;P[i*3+1]=p[i*3+1]*s;P[i*3+2]=p[i*3+2]*s;N[i*3]=w[i*3]/127*x;N[i*3+1]=w[i*3+1]/127;N[i*3+2]=w[i*3+2]/127;U[i*2]=u[i*2]/65535;U[i*2+1]=u[i*2+1]/65535;}if(fl)for(let i=0;i<m;i+=3){const t=I[i];I[i]=I[i+2];I[i+2]=t;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();return GC[k]=g;}
 // 가속 없는 PC : 움직이는 동안 서너 점보다 작은 조각은 빼고 그림 (밑에 있는 가벼운 모형에 같은 그림이 있어 티가 안 남) · 멈추면 다 그림
 const E=[.02,.03,.045,.065,.09,.13,.2,.3],LV={};function light(m,k,id){const g=m.geometry;let L=LV[k];if(!L){const I0=g.index.array,n=I0.length/3,C=new Uint8Array(IMG.hd,D[id].c,n),R=E.map((_,e)=>{const src=[];for(let t=0;t<n;t++)if(C[t]>e)src.push(t);const r=new Int32Array(src.length*3);for(let i=0;i<src.length;i++)for(let j=0;j<3;j++)r[i*3+j]=I0[src[i]*3+j];r.src=src;return r;});
   L=LV[k]={P:g.attributes.position.array,I:[I0,...R],E:E.map(v=>v/8),cells:growLight275.runs(g.attributes.position.array,I0,n,R.map(r=>r.src))};}m.userData.L275={...L,cells:L.cells.map(c=>({...c}))};}
 // 밤 : 창마다 켜지고 꺼지는 것은 가벼운 모형과 똑같이
 function lamp(e){const late=growGlowHour<5?1:0,k=late+'';if(e.l&&e.k===k)return;if(e.l){LAMP.remove(e.l);e.l.geometry.dispose();}e.k=k;const d=D[e.id],a=e.m.geometry.attributes,I=new Uint16Array(IMG.hd,d.g[0],d.g[1]),W=new Uint8Array(IMG.hd,d.wi,d.g[1]),off=late?74:22,P=[],N=[],U=[];const ix=e.m.geometry.index.array;nm.getNormalMatrix(e.m.matrix);
  for(let i=0;i<I.length;i++){if(W[i]!==255&&(hashStr(e.o.uid+'w'+W[i])>>>0)%100<off)continue;for(let q=I[i]*3;q<I[i]*3+3;q++){const j=ix[q];v.fromBufferAttribute(a.position,j).applyMatrix4(e.m.matrix);P.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,j).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);U.push(a.uv.getX(j),a.uv.getY(j));}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));e.l=new T.Mesh(g,M.lampMat(d.s));e.l.raycast=()=>{};LAMP.add(e.l);}
 function drop(o){const e=ON.get(o);if(!e)return;if(o.uid>=4550&&M.civic().includes(o))o.m.visible=true;ROOT.remove(e.m);if(e.ext&&X)X.drop(e);if(e.l){LAMP.remove(e.l);e.l.geometry.dispose();}ON.delete(o);}
 // 7.0.1 : 큰 그림을 그래픽 쪽에 올리는 일(0.1초쯤)은 화면이 멈춘 틈에 미리 · 계속 움직이면 4초까지 기다렸다가
 const HOT=new Set(),W8=new Map();function warm(s){if(HOT.has(s))return true;if(!SOFT){HOT.add(s);return true;}const t=performance.now(),w=W8.get(s);if(w===undefined){W8.set(s,t);return false;}if(growLight275.camMoved&&t-w<4000)return false;renderer.initTexture(M.sheet(s));HOT.add(s);return false;}
 function look(){const c=camera.matrixWorld.elements,cx=c[12],cy=c[13],cz=c[14];pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);fr.setFromProjectionMatrix(pm);const L=[];
  const identifier=o=>{const mid=o.m.userData.mini,old=mid&&D[M.base(mid)];if(old&&old.hd)return{id:old.hd,ext:false};const id=X&&X.id(o);return id?{id,ext:true}:null;};
  const add=(o,R,civ)=>{
   if(!civ&&!o.fixedHD){const q=o.g.position,dx=q.x-cx,dz=q.z-cz;if(dx*dx+dz*dz>(R+40)*(R+40))return;}
   const info=identifier(o);if(!info)return;
   let x,y,z,r;
   if(info.ext){
    const d=D[info.id],s=M.SC(info.id),md=X.meta[info.id],h=md[4]*s;
    if(!Number.isFinite(s)||!Number.isFinite(h))return;
    const w=md&&md[3]?md[3]*s:Math.max(4,(d.w||4)*s);
    r=Math.max(2,Math.hypot(w*.72,h*.50));x=o.g.position.x;y=o.g.position.y+md[5]*s;z=o.g.position.z;
    if(o.fixedHD){o.m.updateWorldMatrix(true,false);const p=o.m.matrixWorld.elements;x=p[12];y=p[13]+md[5]*s;z=p[14];}
   }else{
    const q=o.g.position;x=q.x;y=civ?0:q.y+1;z=civ?q.z+M.gov.z0+14:q.z;r=civ?20:4;
   }
   let d=Math.hypot(x-cx,y-cy,z-cz)-(civ?12:info.ext?Math.min(9,r*.35):0),on=ON.has(o);
   if(d>R*(on?1.12:1))return;
   sp.center.set(x,y,z);sp.radius=r;const vis=fr.intersectsSphere(sp);if(!vis&&!on)return;L.push({o,civ,d:d*(on?.85:1)+(vis?0:60),...info});
  };
  for(const o of built){if(!o.m||o.dead||o.t<1)continue;add(o,R0,0);}
  for(const o of M.civic())if(D[o.m.userData.mini].hd)add(o,RD0,1);
  if(X)for(const o of X.fixed())add(o,R0,0);
  if(!L.length){for(const o of [...ON.keys()])drop(o);return;}
  L.sort((a,b)=>a.d-b.d);const W=new Set();let n=0;for(const q of L)if(q.civ||n<(SOFT&&slow?1:N0)){W.add(q.o);if(!q.civ)n++;}
  for(const o of [...ON.keys()])if(!W.has(o))drop(o);
  let made=0;
  for(const q of L){const o=q.o;if(!W.has(o))continue;const e=ON.get(o);
   if(e){o.m.updateWorldMatrix(true,false);if(e.id!==q.id||!e.mw.equals(o.m.matrixWorld))drop(o);else continue;}
   if(made)continue; // one insertion per tick; never rebuild nearby chunks
   if(q.ext){if(!X.ready(o,q.id))continue;const k=X.make(o,q.id,ROOT);if(k){ON.set(o,k);made=1;}continue;}
   if(!bin())continue;
   const sh=D[q.id].s;if(!okImg(sh)||M.NIGHT.visible&&!okImg(sh+'_n'))continue;if(!warm(sh)||M.NIGHT.visible&&!warm(sh+'_n'))continue;
   ON.set(o,make(o));if(q.civ)o.m.visible=false;made=1;
  }
 }
 function tick(){if(window.growHold700)return;const t=performance.now();if(t-t0<(SOFT?320:180))return;t0=t;look();if(SOFT)hole();const nt=M.NIGHT.visible;for(const e of ON.values()){if(e.ext){X.motion(e,typeof growLight275!=='undefined'&&growLight275.camMoved,slow);continue;}if(nt){M.sheet(D[e.id].s+'_n');if(okImg(D[e.id].s+'_n'))lamp(e);}}if(LAMP.visible!==nt)LAMP.visible=nt;}
 {const f=chunkTick;chunkTick=function(dt){f(dt);if(SOFT&&growLight275.camMoved){av+=(Math.min(.3,dt)-av)*.04;if(av>.085)slow=true;else if(av<.06)slow=false;}try{tick();}catch(e){if(!tick.w){tick.w=1;console.warn('가까운 모형',e);}}};}
  window.growHole700=[];const hole=()=>{window.growHole700=[...ON.values()].filter(e=>!e.ext&&e.m.visible&&ROOT.visible&&!M.civic().includes(e.o)).map(e=>({x:e.mw.elements[12],z:e.mw.elements[14]}));};
 return{hole,ON,look,ROOT,LAMP,drop,extension:X};})();
