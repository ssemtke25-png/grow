// 2.9.6 : 새 집 — 고품질 모형을 면마다 정면에서 찍어 구운 그림을 가벼운 모형(한 채 700~1,060면)에 입힘
//   · 원본은 한 채 12만~25만 면. 창틀·벽돌·커튼·기와·잔디는 그림에 들어 있어서 행망(가속 없음)에서도 예전 집과 속도가 같음
//   · 그림은 index.html 이 미리 받아 둠(MINI_IMG). 못 받으면 예전 집을 그대로 씀
const MINI300=(()=>{const IMG=window.MINI_IMG||{};if(typeof MINI_DATA==='undefined'||!Object.values(MINI_DATA).every(d=>IMG[d.s])||new URLSearchParams(location.search).get('home')==='old')return null;
 const D=MINI_DATA,T=THREE,G={},Mt={},LOT=3.9,Y0=-.045,SC=k=>LOT/D[k].w;
 function mat(s){if(Mt[s])return Mt[s];const t=new T.Texture(IMG[s]);t.needsUpdate=true;if(growSoft275.on)t.minFilter=T.LinearMipmapNearestFilter;t.anisotropy=growSoft275.on?1:4;const m=new T.MeshStandardMaterial({map:t,roughness:.87});m.userData.growSurface=1;return Mt[s]=m;}
 // 이름 뒤의 ~ 는 좌우를 뒤집은 것 (같은 집이 줄지어 있어도 덜 똑같게)
 function geo(id){if(G[id])return G[id];const f=id.endsWith('~'),k=f?id.slice(0,-1):id,d=D[k],g=miniGeo(d.n,d.b),s=SC(k)/2000,n=d.n,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);
  for(let i=0;i<n;i++){const j=f?i-i%3+(2-i%3):i,x=f?-1:1;P[i*3]=g.P[j*3]*s*x;P[i*3+1]=g.P[j*3+1]*s+Y0;P[i*3+2]=g.P[j*3+2]*s;N[i*3]=g.N[j*3]/127*x;N[i*3+1]=g.N[j*3+1]/127;N[i*3+2]=g.N[j*3+2]/127;U[i*2]=d.t[0]+g.U[j*2]/65535*d.t[2];U[i*2+1]=d.t[1]+g.U[j*2+1]/65535*d.t[2];}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(P,3));q.setAttribute('normal',new T.BufferAttribute(N,3));q.setAttribute('uv',new T.BufferAttribute(U,2));q.computeBoundingSphere();return G[id]=q;}
 const base=id=>id.replace('~','');
 function model(id){const g=new T.Group(),m=new T.Mesh(geo(id),mat(D[base(id)].s));m.castShadow=m.receiveShadow=true;g.add(m);g.userData.native222=id;g.userData.mini=id;return g;}
 // 시설물 → 모형들 (자리마다 하나씩 정해짐)
 const PICK={house:['modern','hybrid','modern~','hybrid~'],hanok:['hanok','hanok~','hanok','hanok~'],villa:['piloti']};
 MAKE.hanok0=MAKE.hanok;for(const k in PICK)MAKE[k]=()=>model(PICK[k][0]);
 {const vm=varyModel;varyModel=function(m,k,i,j){if(!m.userData.mini)return vm(m,k,i,j);const L=PICK[k],q=L[(hashStr(k+i+','+j)>>>0)%4%L.length];if(q!==m.userData.mini){const a=model(q);m.clear();for(const x of a.children.slice())m.add(x);m.userData.mini=q;}};}

 // ── 좋아지는 집 : 작은 꽃화분 셋 → 지붕 태양광 (모형 자리 기준) ──
 const POT={modern:[[-1.3,3.15],[-.7,3.15],[-.1,3.15]],hybrid:[[1.7,1.75],[2.3,1.75],[2.9,1.75]],hanok:[[-1.75,1.25],[.65,1.25],[1.3,1.25]],piloti:[[-3.3,4.1],[-2.5,4.1],[-1.7,4.1]]},SUN={modern:[.6,5.12,-.92,3,1.8],hybrid:[1.91,5.05,-1.06,1.9,2.2],piloti:[2.1,7.98,.35,2,1.6]};
 function tier(o,t){const id=o.m.userData.mini,k=base(id),f=id.endsWith('~')?-1:1,s=SC(k),g=new T.Group(),y=.25*s+Y0;POT[k].forEach(([x,z],q)=>{box(g,.15,.10,.15,'#a5633e',x*s*f,y+.05,z*s);sph(g,.085,['#f27a9a','#f2d03a','#e65a5a'][q],x*s*f,y+.15,z*s);});
  const u=SUN[k];if(t>=2&&u){const p=box(g,u[3]*s,.04,u[4]*s,'#1f3d6b',u[0]*s*f,u[1]*s+Y0+.10,u[2]*s);p.rotation.x=.22;}return g;}

 // ── 건물번호판 : 현관(대문) 오른쪽 기둥에 크게 (뒤집힌 집은 왼쪽) ──
 const PW=.88,BACK=new T.MeshStandardMaterial({color:'#f4f6f8',roughness:.6}),POLE=new T.MeshStandardMaterial({color:'#7d8894',roughness:.6});
 function backGeo(w,d){const V=[[-.5,-.4],[.5,-.4],[.5,.17],[0,.4],[-.5,.17]].map(([x,y])=>[x*w,y*w]),P=[],N=[];const put=(p,n)=>{P.push(...p);N.push(...n);};for(let i=1;i<4;i++)for(const j of[0,i+1,i])put([V[j][0],V[j][1],-d],[0,0,-1]);for(let i=0;i<5;i++){const a=V[i],b=V[(i+1)%5],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l,0];for(const[p,z]of[[a,0],[a,-d],[b,-d],[a,0],[b,-d],[b,0]])put([p[0],p[1],z],n);}for(let i=0;i<5;i++){const a=V[i],b=V[(i+1)%5],k=PW/w,c=[a[0]*k,a[1]*k],e=[b[0]*k,b[1]*k];for(const p of[a,b,e,a,e,c])put([p[0],p[1],0],[0,0,1]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g;}
 const BG=backGeo(PW+.07,.05),AT={modern:[4.02,3.35],hybrid:[1.42,3.92],hanok:[2.25,4.42],piloti:[4.55,4.45]},PH=1.08;
 {const sp=setPlate;setPlate=function(o){const id=o.m.userData.mini;if(!id)return sp(o);if(o.t<1)return;let want='',ad=null;if(o.road){ad=addressOf(o);if(ad&&ad.road.name)want=ad.road.name+'|'+ad.no;}if(o.plateKey===want)return;if(o.chunked)markChunk(o);if(o.plate){o.plate.parent&&o.plate.parent.remove(o.plate);o.plate=null;}o.plateKey=want;if(!want)return;
   // 주소를 받은 길 쪽을 바라보게 (앞이 길이면 현관 옆, 옆이 길이면 그쪽 모서리)
   let n=FRONT[o.rot];for(const[i,j]of frontCells(o.k,o.i0,o.j0,o.rot).concat(ringCells(o.k,o.i0,o.j0,o.rot))){const r=roads.get(key(i,j));if(!r||r.id!==ad.road.id||r.tn)continue;const[ww,dd]=dims(o.k,o.rot),dx=cx(i)-o.g.position.x,dz=cz(j)-o.g.position.z;n=Math.abs(dx/ww)>Math.abs(dz/dd)?[Math.sign(dx),0]:[0,Math.sign(dz)];break;}
   const k=base(id),a=Math.atan2(n[0],n[1])+o.rot*Math.PI/2,s=SC(k),f=id.endsWith('~')?-1:1,g=new T.Group();
   if(Math.abs(Math.sin(a))<.1&&Math.cos(a)>0)g.position.set(f*Math.min(AT[k][0]*s,1.95-PW/2+.12),0,Math.min(AT[k][1]*s,1.86));else{const c=Math.cos(a),q=Math.sin(a);g.position.set(q*1.86+c*1.35,0,c*1.62-q*1.2);}g.rotation.y=a;
   const pm=new T.Mesh(PENT_GEO,plateMat(ad.road.name,ad.no,true));pm.scale.setScalar(PW/1.02);pm.position.set(0,PH,.006);const bk=new T.Mesh(BG,BACK);bk.position.set(0,PH,0);const po=new T.Mesh(new T.BoxGeometry(.075,PH-.3,.05),POLE);po.position.set(0,(PH-.3)/2,-.03);g.add(pm,bk,po);o.m.add(g);o.plate=g;g.traverse(x=>x.userData.bld=o);};}

 // ── 밤 : 창문에 불 (그림에서 창 자리만 밝게 한 번 더) · 자정이 지나면 많이 꺼짐 ──
 const NIGHT=new T.Group();NIGHT.visible=false;scene.add(NIGHT);let had=0,nT=0;const NM={};
 const homes=()=>built.filter(o=>o.m&&o.m.userData.mini&&o.t>=1&&!o.dead);
 function lights(){const L=homes(),late=growGlowHour<5?1:0,off=late?74:22;let id=L.length*7+late*3+1;for(const o of L)id=(id*31+o.uid)|0;if(id===had)return;had=id;for(const m of NIGHT.children.slice()){NIGHT.remove(m);m.geometry.dispose();}
  const by={},v=new T.Vector3();for(const o of L){const mid=o.m.userData.mini,k=base(mid),d=D[k],w=d.W,s=SC(k),f=mid.endsWith('~')?-1:1,q=w.length/20,e0=by[d.s]||(by[d.s]={P:[],U:[]});o.g.updateMatrixWorld(true);const M=o.m.matrixWorld;
   for(let i=0;i<q;i++){if((hashStr(o.uid+'w'+i)>>>0)%100<off)continue;const c=[0,1,2,3].map(j=>{const e=(i*4+j)*5;v.set(w[e]*s*f,w[e+1]*s+Y0,w[e+2]*s).applyMatrix4(M);return[v.x,v.y,v.z,d.t[0]+w[e+3]*d.t[2],d.t[1]+w[e+4]*d.t[2]];});for(const j of f>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){e0.P.push(c[j][0],c[j][1],c[j][2]);e0.U.push(c[j][3],c[j][4]);}}}
  for(const s in by){const e=by[s];if(!e.P.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(e.P,3));g.setAttribute('uv',new T.Float32BufferAttribute(e.U,2));const m=new T.Mesh(g,NM[s]||(NM[s]=new T.MeshBasicMaterial({map:mat(s).map,color:new T.Color(1.55,1.22,.78),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})));m.frustumCulled=false;m.raycast=()=>{};NIGHT.add(m);}}
 function tick(){const t=performance.now();if(t-nT<900)return;nT=t;const on=!!lastNight;if(on)lights();if(NIGHT.visible!==on)NIGHT.visible=on;}
 {const f=chunkTick;chunkTick=function(dt){f(dt);tick();};}
 return{D,model,PICK,NIGHT,lights,tier,mat,count:()=>homes().length};})();
