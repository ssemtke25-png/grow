// GROW 시험 : 고품질 모형을 그림으로 구워 입힌 집 (mini.html 에서만 불러옴 · 원래 게임 파일은 안 바꿈)
const MINI300=(()=>{if(typeof MINI_DATA==='undefined'||new URLSearchParams(location.search).get('mini')!=='1')return null;
 const D=MINI_DATA,T=THREE,G={},Mt={},W3=3.9,SC=k=>W3/D[k].w;
 function mat(k){if(Mt[k])return Mt[k];const im=(window.MINI_IMG||{})[k],t=im?new T.Texture(im):new T.TextureLoader().load('data/game/mini/'+k+'.jpg?v='+MINI_V);if(im)t.needsUpdate=true;t.anisotropy=growSoft275.on?1:4;const m=new T.MeshStandardMaterial({map:t,roughness:.87});m.userData.growSurface=1;return Mt[k]=m;}
 function geo(k){if(G[k])return G[k];const d=D[k],g=miniGeo(d.n,d.b),s=SC(k)/2000,n=d.n,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);for(let i=0;i<n;i++){P[i*3]=g.P[i*3]*s;P[i*3+1]=g.P[i*3+1]*s-.045;P[i*3+2]=g.P[i*3+2]*s;for(let q=0;q<3;q++)N[i*3+q]=g.N[i*3+q]/127;U[i*2]=g.U[i*2]/65535;U[i*2+1]=g.U[i*2+1]/65535;}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(P,3));q.setAttribute('normal',new T.BufferAttribute(N,3));q.setAttribute('uv',new T.BufferAttribute(U,2));q.computeBoundingSphere();return G[k]=q;}
 function model(k){const g=new T.Group(),m=new T.Mesh(geo(k),mat(k));m.castShadow=m.receiveShadow=true;g.add(m);g.userData.native222=k;g.userData.mini=k;return g;}
 // 단독주택은 두 가지(현대식·퓨전), 한옥은 퓨전, 빌라는 필로티
 const PICK={house:['modern','hybrid'],hanok:['hybrid'],villa:['piloti']};
 for(const k in PICK)MAKE[k]=()=>model(PICK[k][0]);
 {const vm=varyModel;varyModel=function(m,k,i,j){if(!m.userData.mini)return vm(m,k,i,j);const L=PICK[k],q=L[(hashStr(k+i+','+j)>>>0)%L.length];if(q!==m.userData.mini){const a=model(q);m.clear();for(const x of a.children.slice())m.add(x);m.userData.mini=q;}};}

 // ── 건물번호판 : 현관(대문) 오른쪽 기둥에 크게 · 2025년 개정 규칙 배치(위 건물번호, 아래 도로명, 청색) ──
 const TX=new Map(),PW=.88,F='"Malgun Gothic","맑은 고딕","Noto Sans CJK KR",sans-serif';
 function tex(name,no){const id=name+'|'+no;if(TX.has(id))return TX.get(id);const c=document.createElement('canvas');c.width=320;c.height=256;const g=c.getContext('2d'),pent=q=>{g.beginPath();g.moveTo(160,q*.9);g.lineTo(320-q,74+q*.42);g.lineTo(320-q,256-q);g.lineTo(q,256-q);g.lineTo(q,74+q*.42);g.closePath();};
  g.fillStyle='#0a56b4';g.fillRect(0,0,320,256);g.strokeStyle='#ffffff';g.lineWidth=6;g.lineJoin='round';pent(12);g.stroke();g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';let s=116;g.font='bold '+s+'px '+F;while(g.measureText(no).width>228){s-=4;g.font='bold '+s+'px '+F;}g.fillText(no,160,108);s=70;g.font='bold '+s+'px '+F;while(g.measureText(name).width>268){s-=2;g.font='bold '+s+'px '+F;}g.fillText(name,160,200);const t=new T.CanvasTexture(c);t.anisotropy=growSoft275.on?1:8;TX.set(id,t);return t;}
 const PG=(()=>{const w=PW,V=[[-.5,-.4],[.5,-.4],[.5,.17],[0,.4],[-.5,.17]],P=[],N=[],U=[];for(let i=1;i<4;i++)for(const j of[0,i,i+1]){const[x,y]=V[j];P.push(x*w,y*w,0);N.push(0,0,1);U.push(x+.5,(y+.4)/.8);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g;})();
 // 판 테두리·뒷면·기둥 (흰 판, 회색 기둥)
 const BACK=new T.MeshStandardMaterial({color:'#f4f6f8',roughness:.6}),POLE=new T.MeshStandardMaterial({color:'#7d8894',roughness:.6});
 function backGeo(w,d){const V=[[-.5,-.4],[.5,-.4],[.5,.17],[0,.4],[-.5,.17]].map(([x,y])=>[x*w,y*w]),P=[],N=[];const put=(p,n)=>{P.push(...p);N.push(...n);};for(let i=1;i<4;i++)for(const j of[0,i+1,i])put([V[j][0],V[j][1],-d],[0,0,-1]);for(let i=0;i<5;i++){const a=V[i],b=V[(i+1)%5],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l,0];for(const[p,z]of[[a,0],[a,-d],[b,-d],[a,0],[b,-d],[b,0]])put([p[0],p[1],z],n);}for(let i=0;i<5;i++){const a=V[i],b=V[(i+1)%5],k=PW/w,c=[a[0]*k,a[1]*k],e=[b[0]*k,b[1]*k];for(const p of[a,b,e,a,e,c])put([p[0],p[1],0],[0,0,1]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g;}
 const BG=backGeo(PW+.07,.05),AT={modern:[4.02,3.35],hybrid:[1.42,3.92],piloti:[4.55,4.45],country:[.58,7.2]};
 {const sp=setPlate;setPlate=function(o){const k=o.m.userData.mini;if(!k)return sp(o);if(o.t<1)return;let want='',ad=null;if(o.road){ad=addressOf(o);if(ad&&ad.road.name)want=ad.road.name+'|'+ad.no;}if(o.plateKey===want)return;if(o.chunked)markChunk(o);if(o.plate){o.plate.parent&&o.plate.parent.remove(o.plate);o.plate=null;}o.plateKey=want;if(!want)return;
   // 주소를 받은 길 쪽을 바라보게 (앞이 길이면 현관 오른쪽 기둥, 옆이 길이면 그쪽 모서리)
   let n=FRONT[o.rot];for(const[i,j]of frontCells(o.k,o.i0,o.j0,o.rot).concat(ringCells(o.k,o.i0,o.j0,o.rot))){const r=roads.get(key(i,j));if(!r||r.id!==ad.road.id||r.tn)continue;const[ww,dd]=dims(o.k,o.rot),dx=cx(i)-o.g.position.x,dz=cz(j)-o.g.position.z;n=Math.abs(dx/ww)>Math.abs(dz/dd)?[Math.sign(dx),0]:[0,Math.sign(dz)];break;}
   // 판은 그늘·밤에도 읽히게 스스로 조금 밝음
   const a=Math.atan2(n[0],n[1])+o.rot*Math.PI/2,s=SC(k),front=Math.abs(Math.sin(a))<.1&&Math.cos(a)>0,g=new T.Group(),h=1.08;
   if(front)g.position.set(Math.min(AT[k][0]*s,1.95-PW/2+.12),0,Math.min(AT[k][1]*s,1.86));else{const c=Math.cos(a),q=Math.sin(a);g.position.set(q*1.86+c*1.35,0,c*1.62-q*1.2);}g.rotation.y=a;
   const tm=tex(ad.road.name,ad.no),pm=new T.Mesh(PG,new T.MeshStandardMaterial({map:tm,emissiveMap:tm,emissive:'#ffffff',emissiveIntensity:.32,roughness:.5}));pm.position.set(0,h,.006);const bk=new T.Mesh(BG,BACK);bk.position.set(0,h,0);const po=new T.Mesh(new T.BoxGeometry(.075,h-.3,.05),POLE);po.position.set(0,(h-.3)/2,-.03);g.add(pm,bk,po);o.m.add(g);o.plate=g;g.traverse(x=>x.userData.bld=o);};}

 // ── 밤 : 창문에 불 (구운 그림에서 창 자리만 밝게) ──
 const NIGHT=new T.Group();NIGHT.visible=false;scene.add(NIGHT);let had=-1;const NM={};
 function lights(){const L=built.filter(o=>o.m&&o.m.userData.mini&&o.t>=1&&!o.dead);let id=L.length*7;for(const o of L)id=(id*31+o.uid)|0;if(id===had)return;had=id;for(const m of NIGHT.children.slice()){NIGHT.remove(m);m.geometry.dispose();}
  const by={};for(const o of L)(by[o.m.userData.mini]||(by[o.m.userData.mini]=[])).push(o);const v=new T.Vector3();
  for(const k in by){const w=D[k].W||[],q=w.length/20,s=SC(k),P=[],U=[];for(const o of by[k]){o.g.updateMatrixWorld(true);const M=o.m.matrixWorld;for(let i=0;i<q;i++){if((hashStr(o.uid+'w'+i)>>>0)%100<22)continue;const c=[0,1,2,3].map(j=>{const e=(i*4+j)*5;v.set(w[e]*s,w[e+1]*s-.045,w[e+2]*s).applyMatrix4(M);return[v.x,v.y,v.z,w[e+3],w[e+4]];});for(const j of[0,1,2,0,2,3]){P.push(c[j][0],c[j][1],c[j][2]);U.push(c[j][3],c[j][4]);}}}
   if(!P.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));const m=new T.Mesh(g,NM[k]||(NM[k]=new T.MeshBasicMaterial({map:mat(k).map,color:new T.Color(1.55,1.22,.78),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})));m.frustumCulled=false;m.raycast=()=>{};NIGHT.add(m);}}
 setInterval(()=>{if(!window.__ready)return;const on=!!lastNight;if(on)lights();if(NIGHT.visible!==on)NIGHT.visible=on;},900);
 return{D,model,PICK,NIGHT,lights};})();
