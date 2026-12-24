// 3.1.0 : 고품질 자동차 12대 (경차·승용차·SUV·택시·경찰차·구급차·소방차·버스·통학버스·1톤 트럭·택배차·경운기) — 구운 그림 한 장을 같이 씀
//   · 한 대 2,300면 → 240~450면이라 전보다 가벼움 · 승용차·SUV·경차는 색 다른 것이 여러 가지
//   · 일하는 차가 늘어남 : 경찰 순찰차 · 어린이 통학버스 · 구급차 · 농부의 경운기
const CARS310=(()=>{if(!MINI300||typeof MINI_CARS==='undefined'||!KIT_ON)return null;
 const T=THREE,D=MINI_CARS,BIN=MINI_IMG.bin,F=.8,none=()=>{};
 const M=new T.MeshStandardMaterial({map:MINI300.sheet('cars'),emissiveMap:MINI300.sheet('cars_n'),emissive:new T.Color(0,0,0),roughness:.6});Object.assign(M.userData,{glow310:1,car310:1,growSurface:1,mini310:1});
 M.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=texture2D(emissiveMap,vUv).r*diffuseColor.rgb;');};M.customProgramCacheKey=()=>'glow310';
 const NIGHT=new T.Color(1.9,1.6,1.15),DAY=new T.Color(0,0,0);
 function geo(id,raw){const[k,u0,v0]=D.V[id],[at,n]=D.G[k],p=new Int16Array(BIN,at,n*3),u=new Uint16Array(BIN,at+n*6,n*2),w=new Int8Array(BIN,at+n*10,n*3),P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let lo=1e9,z0=1e9,z1=-1e9;
  for(let i=1;i<n*3;i+=3)if(p[i]<lo)lo=p[i];for(let i=2;i<n*3;i+=3){if(p[i]<z0)z0=p[i];if(p[i]>z1)z1=p[i];}const mz=raw?0:(z0+z1)/2,f=raw?1:F;if(raw)lo=0;
  for(let i=0;i<n;i++){P[i*3]=p[i*3]/2000*f;P[i*3+1]=(p[i*3+1]-lo)/2000*f;P[i*3+2]=(p[i*3+2]-mz)/2000*f;for(let a=0;a<3;a++)N[i*3+a]=w[i*3+a]/127;U[i*2]=u0+u[i*2]/65535*D.s[0];U[i*2+1]=v0+u[i*2+1]/65535*D.s[1];}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.userData.uv310=1;g.computeBoundingSphere();return g;}
 const old={};
 // 종류 → 모형 : 예전 이름은 그대로 두고(저장·고른 차) 모형만 바꿈
 const MAP={sedan:'sedan',suv:'suv','hatchback-sports':'mini',van:'bus',taxi:'taxi',delivery:'parcel',truck:'truck',sedan_w:'sedan_w',sedan_k:'sedan_k',sedan_r:'sedan_r',sedan_s:'sedan_s',suv_w:'suv_w',suv_n:'suv_n',mini_y:'mini_y',mini_p:'mini_p',police:'police',ambul:'ambul',fire:'fire',school:'school',tiller:'tiller'};
 KPRIV.length=0;KPRIV.push('sedan_w','sedan_w','sedan_k','sedan_s','sedan','sedan_r','suv_w','suv','suv_n','hatchback-sports','mini_y','mini_p');
 const inst=(g,cap,add)=>{const m=new T.InstancedMesh(g,M,cap);m.count=0;m.frustumCulled=false;m.castShadow=true;m.setColorAt=none;if(add)scene.add(m);return m;},EMPTY=new T.BufferGeometry();EMPTY.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));EMPTY.setAttribute('normal',new T.BufferAttribute(new Float32Array(9),3));
 for(const t in MAP){const K0=KC[t],g=geo(MAP[t]),pv=KPRIV.includes(t);if(K0){old[t]=K0;for(const m of[K0.a,K0.b,K0.pa,K0.pb])if(m){m.count=0;scene.remove(m);}}
  KC[t]={a:inst(g,CMAX,1),b:inst(EMPTY,1),pa:pv?inst(g,PMAX,1):null,pb:pv?inst(EMPTY,1):null,n:0,pn:0,tex:M};for(const m of[KC[t].b,KC[t].pb])if(m)m.setMatrixAt=none;if(!KCT.includes(t))KCT.push(t);}
 // 주차된 차가 하나도 없는 종류도 세워 둔 차 수를 0으로
 {const f=parkCars;parkCars=function(){for(const t of KCT)if(KC[t].pa)KC[t].pa.count=0;f();};}
 const mesh=(id,s)=>{const m=new T.Mesh(GEO[id]||(GEO[id]=geo(id)),M);m.castShadow=true;m.scale.set(...s);return m;},GEO={};
 // 시내버스 · 소방차 : 움직임은 그대로, 모형만 (바깥에서 주는 배율 .8·1.10·.8 을 되돌림)
 makeBus=function(){const g=new T.Group();g.add(mesh('bus',[.98,.71,.98]));return g;};
 makeTruck=function(){const g=new T.Group();g.add(mesh('fire',[.80,.80,.80]));return g;};
 // 주차장 : 차와 같은 그림 한 장을 씀 (아스팔트·흰 줄·생울타리·관리실) · 차는 주차 칸에 맞춰 다섯 대까지
 {const g=geo('parking',1);MAKE.parking=()=>{const G=new T.Group(),m=new T.Mesh(g,M);m.castShadow=m.receiveShadow=true;G.add(m);G.userData.native222='parking';return G;};}
 // ── 일하는 차 더 ──
 Object.assign(window.CAR_OF,{'경찰 순찰차':'police','통학버스':'school','구급차':'ambul','경운기':'tiller'});
 Object.assign(SVCTXT,{'경찰 순찰차':['🚓','동네를 천천히 돌며 살피는 순찰차예요'],'통학버스':['🚌','어린이를 태우고 학교를 오가요 · 노란 버스를 보면 멈춰 주세요'],'구급차':['🚑','아픈 분을 모시고 병원으로 가요'],'경운기':['🚜','농부가 밭일하러 가는 길이에요']});
 {const f=planSvc;planSvc=function(d){f(d);const R=rng(hashStr('svc310'+d)),all=built.filter(o=>o.door!=null&&!B[o.k].deco),of=ks=>all.filter(o=>ks.includes(o.k)),homes=all.filter(o=>o.people&&o.people.length);if(!homes.length)return;
   const near=(s,L,n,far=1e9)=>{const P=L.filter(o=>o!==s&&d2(o,s)<far&&reach(s,o)),T2=[];let c=s;while(T2.length<n&&P.length){let b=0;const A=Array.from({length:Math.min(12,P.length)},()=>Math.floor(R()*P.length));b=A.reduce((a,q)=>d2(c,P[q])<d2(c,P[a])?q:a,A[0]);c=P.splice(b,1)[0];T2.push(c);}return T2;},add=(t,kind,col,stay,s,L,x)=>{if(L.length)SVC.push(Object.assign({t,kind,col,stay,stops:[s,...L,s]},x));};
   for(const s of of(['police']).slice(0,3))for(const h of[8.5,13,17.5])add((h+R())*60,'경찰 순찰차','#ffffff',2,s,near(s,all,6));
   for(const s of of(['elem','kinder','daycare']).slice(0,5)){add((7.4+R()*.5)*60,'통학버스','#f7c93f',1.5,s,near(s,homes,5,140*140));add((14.2+R()*1.2)*60,'통학버스','#f7c93f',1.5,s,near(s,homes,5,140*140));}
   for(const s of of(['hospital','clinic']).slice(0,3))for(let q=0;q<2;q++)add((9+R()*10)*60,'구급차','#ffffff',6,s,near(s,homes,1));
   const FM=all.filter(o=>FARMK[o.k]);for(let q=0;q<Math.min(4,Math.ceil(FM.length/4));q++){const s=FM[Math.floor(R()*FM.length)];for(const h of[6.5,15.5])add((h+R()*2)*60,'경운기','#3f9a6a',25,s,near(s,all,1,90*90),{vm:.62});}};}
 // ── 골라 타는 차 ──
 {const L=[['sedan','승용차','#5a8fd0'],['suv','캠핑 SUV','#5f8f6a'],['hatchback-sports','경차','#8fd0c2'],['taxi','택시','#f08a3c'],['truck','1톤 트럭','#3a6fc0'],['delivery','택배차','#f4f1ea'],['van','시내버스','#2f9a7a'],['school','통학버스','#f7c93f'],['police','경찰차','#ffffff'],['ambul','구급차','#e8572e'],['fire','소방차','#d6302a'],['tiller','경운기','#3f9a6a']];PCARS.length=0;PCARS.push(...L);
  const pp=document.getElementById('playPick'),row=pp&&pp.querySelectorAll('.row')[1];if(row){row.innerHTML=PCARS.map(([t,n,c])=>`<button data-p="${t}"><i style="background:${c}"></i>${n}</button>`).join('');row.querySelectorAll('button').forEach(b=>b.onclick=()=>{pp.style.display='none';playStart(b.dataset.p);});}}
 // 밤 : 전조등·후미등·택시 등
 let was=null;{const f=chunkTick;chunkTick=function(dt){f(dt);const n=!!lastNight;if(n!==was){was=n;M.emissive.copy(n?NIGHT:DAY);}};}
 return{M,geo,MAP};})();
