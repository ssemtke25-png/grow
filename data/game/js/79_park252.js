// GROW 2.5.2 — Cheonnyeonsup: a native, buildable large forest park inspired by the supplied map.
// No edits to roads, other facilities, or terrain data.
let FOREST_TREES=[];   // 나무 자리 (거니는 사람이 피해 다님 · 79_stroll278)
(()=>{
const k='millenniumForest';B[k]={cat:'fun',n:'천년숲',ic:'🌳',w:16,d:14,svc:24,noPlate:1,lv:1,info:'대형 숲 공원 · 산책로·맨발길·쉼터'};
SVC_KIND[k]='쉼터';
const lampMat=growGlowMaterial(0xffdf9d,'park');
let cached=null;
MAKE[k]=()=>{
 if(cached)return cached.clone(true);
 const g=new THREE.Group(),W=32,D=28;
 const mats=new Map();
 const mt=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.90}));return mats.get(c);};
 const cube=new THREE.BoxGeometry(1,1,1),trunk=new THREE.CylinderGeometry(.75,1,1,7),leaf=new THREE.IcosahedronGeometry(1,1),rockgeo=new THREE.IcosahedronGeometry(1,0);
 function m(geo,c,x,y,z,sx,sy,sz){const a=new THREE.Mesh(geo,typeof c==='string'?mt(c):c);a.position.set(x,y,z);a.scale.set(sx,sy,sz);g.add(a);return a;}
 const b=(c,x,y,z,w,h,d)=>m(cube,c,x,y,z,w,h,d);
 const ell=(c,x,y,z,w,h,d)=>m(leaf,c,x,y,z,w,h,d);
 b('#779f60',0,.06,0,W-.12,.12,D-.12);
 // Smooth looping path with a separate barefoot branch, both entirely inside the lot.
 const points=[[-.5,12.7],[-7.5,9.1],[-11.2,3.7],[-10,-4.2],[-6.5,-9.3],[.1,-10.6],[7.8,-7.7],[11.0,-2.4],[10.3,4.6],[6.2,9.8],[-.5,12.7]];
 const barefoot=[[-10.9,3.4],[-7.2,1.2],[-4.7,-2.2],[.4,-4.5],[5.9,-3.2],[10.9,-2.1]];
 const tracks=[];
 function makePath(P,w,c,y=.155){const cp=new THREE.CatmullRomCurve3(P.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal');const N=100,ps=cp.getPoints(N);tracks.push({ps,w});const pos=[],idx=[];
  for(let i=0;i<=N;i++){const a=ps[Math.max(0,i-1)],v=ps[Math.min(N,i+1)].clone().sub(a).normalize(),p=ps[i];for(const s of [-1,1])pos.push(p.x-v.z*w*.5*s,y,p.z+v.x*w*.5*s);if(i<N){let x=2*i;idx.push(x,x+1,x+2,x+1,x+3,x+2);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();let material=mt(c);material.side=THREE.DoubleSide;g.add(new THREE.Mesh(geo,material));
 }
 makePath(points,2.05,'#d4c8a3',.175);makePath(barefoot,1.35,'#b88462',.148);
 b('#d4c8a3',-.5,.15,13.1,5.5,.09,1.55);
 // A sunny clearing and small gathering deck.
 const disk=new THREE.CylinderGeometry(1,1,1,28);
 m(disk,'#a8bc76',-.3,.16,2.9,4.3,.09,3.9);m(disk,'#d3c4a4',-.3,.21,3.1,2.25,.08,1.7);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const x=-.3+3.15*Math.cos(a),z=3.1+2.45*Math.sin(a);b('#a89271',x,.22,z,.7,.12,.5);for(let j=0;j<4;j++)ell(['#e89da9','#f3d184','#fff3cc','#c5a3d9'][i%4],x+Math.cos(j*1.57)*.19,.4,z+Math.sin(j*1.57)*.16,.14,.16,.14);}
 for(const x of [-2.1,1.5]){m(trunk,'#69796b',x,.84,10.9,.07,1.55,.07);m(leaf,lampMat,x,1.7,10.9,.20,.23,.20);}
 b('#b59469',-6.4,.23,-8.3,3.9,.2,3.0);
 for(let x=-8;x<=-4.8;x+=.65)b('#a47c54',x,.34,-8.3,.04,.02,2.85);
 // Korean-style rest pavilion.
 const px=-6.3,pz=-8.3;for(const x of [-1.45,1.45])for(const z of [-1,1])b('#926b46',px+x,1.27,pz+z,.19,2,.19);
 b('#ead6ac',px,.42,pz,3.0,.24,2.15);const roofGeo=new THREE.ConeGeometry(1,1,4,1);roofGeo.rotateY(Math.PI/4);m(roofGeo,'#506a60',px,2.69,pz,2.62,.84,1.98);
 for(const s of [-1,1]){b('#805d41',px+s*1.43,1.0,pz,.12,.40,1.95);}
 // Entrance gate and two-facing physical signs.
 for(const x of [-2.8,1.8])b('#89674b',x,1.23,12.65,.22,2.5,.22);
 b('#55774b',-.5,2.18,12.65,5.45,.98,.19);
 function parkSign(text,x,y,z,w,h,rz=0,bg='#426640'){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,512,128);c.strokeStyle='#efdfb0';c.lineWidth=4;c.strokeRect(8,8,496,112);c.font='bold 79px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff8e2';c.fillText(text,256,67,474);const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;const sm=new THREE.MeshBasicMaterial({map:tex,toneMapped:false});sm.userData.growSign=true;const plane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),sm);plane.position.set(x,y,z);plane.rotation.y=rz;g.add(plane);}
 parkSign('천년숲',-.5,2.18,12.83,5.25,.90);
 parkSign('천년숲',-.5,2.18,12.47,5.25,.90,Math.PI);
 b('#977458',-8.8,.78,3.1,.09,1.35,.09);parkSign('맨발산책로',-8.8,1.31,3.26,2.2,.5,0,'#805f46');
 const lampPos=[[-7.4,10.8],[-12.5,3.2],[-11.4,-4.6],[-2,-12],[8.9,-9.4],[12.2,-2.2],[11.5,5.9],[6.5,11.1]];
 for(const [x,z] of lampPos){m(trunk,'#586659',x,1.12,z,.08,2.15,.08);b('#46574e',x,2.20,z,.34,.14,.34);m(leaf,lampMat,x,2.43,z,.22,.27,.22);b(lampMat,x,2.18,z,.55,.05,.55);}
 for(const[x,z,ang]of [[-8.3,7.8,.5],[-7.1,-5.9,-.6],[8.3,5.9,-.4],[4.1,-8,.2],[3.5,4.2,0]]){
  const seat=b('#b98e5d',x,.46,z,1.4,.16,.43);seat.rotation.y=ang;
  const back=b('#a87a4a',x+Math.sin(ang)*-.18,.75,z+Math.cos(ang)*-.18,1.4,.37,.09);back.rotation.y=ang;
  for(const s of [-1,1]){const q=b('#64705b',x+s*Math.cos(ang)*.5,.22,z-s*Math.sin(ang)*.5,.10,.42,.30);q.rotation.y=ang;}
 }
 // 95+ trees, baked as two ordinary opaque meshes by the existing chunk renderer.
 let rngN=252619;const rnd=()=>{rngN=(Math.imul(rngN,1664525)+1013904223)>>>0;return rngN/4294967296;};
 const color=['#447846','#58894f','#669b51','#739d59','#376b45','#729f6a','#8aaf68','#4f8058'];
 let trees=0;FOREST_TREES=[];
 for(let z=-12.6;z<12.7;z+=2.06)for(let x=-14.7;x<14.8;x+=2.09){
  const xx=x+(rnd()-.5)*.8,zz=z+(rnd()-.5)*.7;
  if(tracks.some(({ps,w})=>ps.some(p=>Math.hypot(p.x-xx,p.z-zz)<w/2+.65)))continue;
  if(Math.hypot(xx+.3,zz-3)<4.6||Math.hypot(xx+6.3,zz+8.3)<2.7||Math.abs(xx+.5)<3.0&&zz>10.7)continue;
  if(Math.hypot(xx+8.8,zz-4.1)<1.7)continue;   // 「맨발산책로」 팻말 앞은 비움 (2.7.7)
  if(rnd()<.1)continue;
  const h=2.5+rnd()*1.8,r=.66+rnd()*.41,c=color[Math.floor(rnd()*color.length)];
  m(trunk,'#80634c',xx,h*.33,zz,.16,h*.66,.16);FOREST_TREES.push([xx,zz]);
  if(rnd()<.30){for(let j=0;j<3;j++)ell(c,xx,h*.54+j*.57,zz,r*(1-j*.16),.82,r*(1-j*.16));}
  else{ell(c,xx,h*.69,zz,r,h*.35,r);ell(c,xx+.35*r,h*.91,zz-.19*r,r*.73,r*.9,r*.74);}
  trees++;
  if(rnd()<.28){const j=rnd();ell(j>.7?'#d997a0':'#88aa67',xx+.56,.26,zz-.48,.35,.23,.28);}
 }
 for(let i=0;i<16;i++){const x=(rnd()-.5)*28,z=(rnd()-.5)*23;if(tracks.some(({ps,w})=>ps.some(p=>Math.hypot(p.x-x,p.z-z)<w/2+.35)))continue;m(rockgeo,'#9f9b86',x,.19,z,.3,.23,.28);}
 g.userData.parkTrees=trees;
 // Preserve the one shared lamp material as a small emissive surface; no real point lights.
 // Shared opaque emissive material is chunk-batched.
 mergeModel(g);g.userData.native222=k;cached=g;return g.clone(true);
};
})();
