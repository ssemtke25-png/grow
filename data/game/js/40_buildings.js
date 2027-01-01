// 내 땅 키우기 · 건물 · 주소 · 건물번호판 · 사람·일자리·만족도 (10~11)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  10. 건물
// ════════════════════════════════════════════════════════════════
const built=[];
const SLOPE_MAX=PLACE==='ulleung'?.55:.32;   // 2.8.0 : 울릉은 온통 비탈이라 조금 더 가파른 곳에도 지음 (축대 위에)
function dims(k,rot){const b=B[k];return rot%2?[b.d,b.w]:[b.w,b.d];}
function cellsOf(k,i0,j0,rot){const[w,d]=dims(k,rot),c=[];for(let a=0;a<w;a++)for(let e=0;e<d;e++)c.push([i0+a,j0+e]);return c;}
function anchorFor(k,x,z,rot){const[w,d]=dims(k,rot);return[Math.round(x/CS-w/2),Math.round(z/CS-d/2)];}
const FRONT=[[0,1],[-1,0],[0,-1],[1,0]];   // rot → 앞쪽 방향(칸)
function frontCells(k,i0,j0,rot){const[w,d]=dims(k,rot),[fi,fj]=FRONT[rot],c=[];
  if(fj===1)for(let a=0;a<w;a++)c.push([i0+a,j0+d]);if(fj===-1)for(let a=0;a<w;a++)c.push([i0+a,j0-1]);
  if(fi===1)for(let e=0;e<d;e++)c.push([i0+w,j0+e]);if(fi===-1)for(let e=0;e<d;e++)c.push([i0-1,j0+e]);return c;}
function ringCells(k,i0,j0,rot){const[w,d]=dims(k,rot),c=[];for(let a=0;a<w;a++){c.push([i0+a,j0-1],[i0+a,j0+d]);}for(let e=0;e<d;e++){c.push([i0-1,j0+e],[i0+w,j0+e]);}return c;}
const touchesRoad=(cs)=>cs.some(([i,j])=>{const r=roads.get(key(i,j));return r&&!r.tn;});   // 터널 칸은 길가가 아님
// 2.9.3 : 굽은 길은 제 칸 밖으로 조금 나가므로 그려진 차도에 셋 중 하나 넘게 걸리는 칸에는 짓지 못하게 (나무·꽃밭이 찻길 위에 서던 것) · 이미 지은 것은 그대로
function overDrawnRoad(i,j){let n=0;for(const a of[.2,.5,.8])for(const b of[.2,.5,.8])if(RD.zone((i+a)*CS,(j+b)*CS)===2)n++;if(n<3)return false;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const r=roads.get(key(i+a,j+b));if(r&&r.tn&&!RD.open(i+a,j+b))return false;}return true;}
function check(k,i0,j0,rot,skip){const hs=[];let bad='';if(typeof DOKDO!=='undefined'&&DOKDO.near(cx(i0),cz(j0)))return{bad:'독도 둘레 바다에는 지을 수 없어요',hi:0,lo:0};
  for(const[i,j]of cellsOf(k,i0,j0,rot)){const x=cx(i),z=cz(j);
    if(Math.abs(x)>HX-4||Math.abs(z)>HZ-4){bad='지도 끝이에요';break;}
    if(isWater(x,z)){bad='물 위에는 못 지어요';break;}
    {const rr=roads.get(key(i,j));if(rr&&(!rr.tn||RD.open(i,j))){bad='길 위예요';break;}}   // 터널 위에는 지을 수 있음
    const o=occ.get(key(i,j));if(o&&o!==skip){bad='다른 건물이 있어요';break;}
    if(!LOADING&&!roads.has(key(i,j))&&overDrawnRoad(i,j)){bad='굽은 길에 걸려요 · 한 칸 띄워 주세요';break;}
    if(nearDocheong(x,z)){bad=HN+' 마당이에요';break;}
    for(const[a,e]of[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])hs.push(groundAt(x+a*CS,z+e*CS));}
  const[w,d]=dims(k,rot),lo=hs.length?Math.min(...hs):0,hi=hs.length?Math.max(...hs):0;
  if(!bad&&(hi-lo)/(Math.max(w,d)*CS)>SLOPE_MAX)bad='너무 비탈이에요';
  return{bad,lo,hi,x:(i0+w/2)*CS,z:(j0+d/2)*CS};}
function makeBuilt(k,i0,j0,rot){const r=check(k,i0,j0,rot),g=new THREE.Group(),m=getModel(k);m.rotation.y=-rot*Math.PI/2;g.add(m);varyModel(m,k,i0,j0);if(!m.userData.native222)mergeModel(m);
  if(r.hi-r.lo>.05){const[w,d]=dims(k,rot);const base=new THREE.Mesh(new THREE.BoxGeometry(w*CS,r.hi-r.lo+.4,d*CS),M(k==='millenniumForest'?'#779f60':'#b9ae96'));base.position.y=(r.hi-r.lo)/2-.2;base.receiveShadow=true;g.add(base);m.position.y=r.hi-r.lo;}
  g.position.set(r.x,r.lo,r.z);return{g,m};}
// "길이 없어요" 표시
const noRoadTex=(()=>{const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.fillStyle='#d6202b';c.fillRect(0,0,256,64);c.fillStyle='#fff';c.font='bold 34px "Malgun Gothic", "맑은 고딕", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('길이 없어요',128,34);return new THREE.CanvasTexture(cv);})();
function addBuilt(k,i0,j0,rot,anim=true){const __o=addBuilt0(k,i0,j0,rot,anim);if(!anim)markChunk(__o);else if(__o&&!LOADING){siteFor(__o);sfx('build',__o);}return __o;}
function addBuilt0(k,i0,j0,rot,anim){const{g,m}=makeBuilt(k,i0,j0,rot);const o={k,i0,j0,rot,g,m,t:anim?0:1,uid:++uidN};g.traverse(x=>x.userData.bld=o);
  if(anim)g.scale.setScalar(.01);if(m.userData.bulb&&lastNight)m.userData.bulb.material.emissive.set('#ffe9a0');scene.add(g);built.push(o);for(const[i,j]of cellsOf(k,i0,j0,rot))occ.set(key(i,j),o);refreshAll();return o;}
function removeBuilt(o){const ix=built.indexOf(o);if(ix<0)return;built.splice(ix,1);unchunk(o);for(const[i,j]of cellsOf(o.k,o.i0,o.j0,o.rot))if(occ.get(key(i,j))===o)occ.delete(key(i,j));refreshAll();}

// 주소 : 맞닿은 길 → 시작점에서 몇 칸(20m) → 왼쪽 홀수 · 오른쪽 짝수
function addressOf(o){const cand=frontCells(o.k,o.i0,o.j0,o.rot).concat(ringCells(o.k,o.i0,o.j0,o.rot));
  for(const[i,j]of cand){const r=roads.get(key(i,j));if(!r||r.tn)continue;const R=RR[r.id];if(!R)continue;
    const p=R.path[Math.min(r.idx,R.path.length-1)],q=R.path[Math.min(r.idx+1,R.path.length-1)],pp=R.path[Math.max(0,r.idx-1)];
    let dx=q[0]-p[0],dz=q[1]-p[1];if(!dx&&!dz){dx=p[0]-pp[0];dz=p[1]-pp[1];}
    const cx0=cx(p[0])+(R.w-1)*CS/2,cz0=cz(p[1])+(R.w-1)*CS/2,bx=o.g.position.x,bz=o.g.position.z;
    const left=(dx*(bz-cz0)-dz*(bx-cx0))<0;const no=2*r.idx+(left?1:2);
    return{name:R.name||'이름 없는 길',no,road:R};}
  return null;}

// ════════════════════════════════════════════════════════════════
//  11. 사람·일자리·만족도 (돈은 아직 없음)
// ════════════════════════════════════════════════════════════════
let POP=0,JOB=0,HAP=null;
const FRONT_INFO={},plateTexC={};
// 2.7.7 : 모형에 달린 이름판 자리 [x,y,z,가로,세로] · 없으면 null (전광판·뒤쪽 글씨판은 뺌)
const SIGN_AT={};function signAt(k){if(SIGN_AT[k]!==undefined)return SIGN_AT[k];let best=null;try{const m=getModel(k);m.position.set(0,0,0);m.rotation.y=0;m.updateMatrixWorld(true);const P=new THREE.Vector3(),n=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3();
  m.traverse(o=>{if(!o.isMesh||o.geometry.type!=='PlaneGeometry'||!o.material.map||o.material.isMeshStandardMaterial||o.material.userData.growLED||o.userData.growLEDKind)return;n.set(0,0,1).transformDirection(o.matrixWorld);if(n.z<.9)return;const p=o.geometry.parameters;P.setFromMatrixPosition(o.matrixWorld);const w=a.set(p.width,0,0).applyMatrix4(o.matrixWorld).distanceTo(P),h=b.set(0,p.height,0).applyMatrix4(o.matrixWorld).distanceTo(P);if(!best||w*h>best[3]*best[4])best=[P.x,P.y,P.z,w,h];});}catch(e){}return SIGN_AT[k]=best;}
function frontInfo(k){if(FRONT_INFO[k])return FRONT_INFO[k];const m=getModel(k);m.updateMatrixWorld(true);let best=null;const bb=new THREE.Box3();
  m.traverse(o=>{if(!o.isMesh)return;bb.setFromObject(o);if(bb.max.y>1.6&&bb.min.y<1.0&&bb.max.x-bb.min.x>1.2&&(!best||bb.max.z>best.z))best={z:bb.max.z,x:bb.max.x};});
  return FRONT_INFO[k]=best?{z:best.z+.04,x:Math.max(.35,best.x-.5),wall:1}:{z:B[k].d*CS/2-.35,x:B[k].w*CS/2-.6,wall:0};}
// 건물번호판 : 일반용 = 위가 뾰족한 오각형 · 관공서용·국가유산용 = 네모
// 2.9.6 : 2025년부터 바뀐 규칙 배치로 (청색 바탕 · 위에 건물번호, 아래에 도로명) · 그늘과 밤에도 읽히게 스스로 조금 밝음
function plateTex(name,no,pent){const k=name+'|'+no+'|'+(pent?1:0);if(plateTexC[k])return plateTexC[k];const H=pent?256:190,F='px "Malgun Gothic", "맑은 고딕", "Noto Sans CJK KR", sans-serif',t=lazyTex(320,H,g=>{
  g.fillStyle='#0a56b4';g.fillRect(0,0,320,H);g.strokeStyle='#ffffff';g.lineWidth=6;g.lineJoin='round';
  if(pent){g.beginPath();g.moveTo(160,11);g.lineTo(308,79);g.lineTo(308,244);g.lineTo(12,244);g.lineTo(12,79);g.closePath();g.stroke();}else g.strokeRect(11,11,298,H-22);
  g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';const fit=(t,s,w,y)=>{g.font='bold '+s+F;while(g.measureText(t).width>w&&s>14){s-=2;g.font='bold '+s+F;}g.fillText(t,160,y);};
  fit(String(no),pent?116:92,pent?228:270,pent?108:72);fit(name,pent?70:56,272,pent?200:142);});t.anisotropy=4;return plateTexC[k]=t;}
const plateMatC=new Map(),plateMat=(name,no,pent)=>{const t=plateTex(name,no,pent);let m=plateMatC.get(t);if(!m)plateMatC.set(t,m=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.32,roughness:.5}));return m;};
// 오각형 판 (폭 1.02) : 투명하게 도려내지 않고 모양 그대로
const PENT_GEO=(()=>{const w=1.02,V=[[-.5,-.4],[.5,-.4],[.5,.17],[0,.4],[-.5,.17]],P=[],N=[],U=[];for(let i=1;i<4;i++)for(const j of[0,i,i+1]){const[x,y]=V[j];P.push(x*w,y*w,0);N.push(0,0,1);U.push(x+.5,(y+.4)/.8);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return g;})();
// 번호판 자리는 모형·바라보는 쪽·크기가 같으면 늘 같으므로 한 번 찾은 것을 다시 씀 (집집마다 모형을 훑던 것 → 큰 마을 여는 시간 줄임)
const PLATE_AT=new Map();function plateSig(o,nx,nz,pent){const s=o.m.scale;let k=o.k+'|'+((FRONT.findIndex(([a,b])=>a===nx&&b===nz)-o.rot+4)&3)+'|'+s.x+','+s.y+','+s.z+'|'+(pent?1:0);o.m.traverse(m=>{if(m===o.m)return;const p=m.position,q=m.quaternion,c=m.scale;k+=m.isMesh?'/'+m.geometry.id:'/g';k+=','+p.x.toFixed(4)+','+p.y.toFixed(4)+','+p.z.toFixed(4)+','+q.x.toFixed(4)+','+q.y.toFixed(4)+','+q.z.toFixed(4)+','+q.w.toFixed(4)+','+c.x.toFixed(4)+','+c.y.toFixed(4)+','+c.z.toFixed(4);});if(o.m.isMesh)k+='//'+o.m.geometry.id;return k;}
function setPlate(o){if(o.t<1)return;const b=B[o.k];let want='',ad=null;if(!b.deco&&!b.noPlate&&o.road){ad=addressOf(o);if(ad&&ad.road.name)want=ad.road.name+'|'+ad.no;}
  if(o.plateKey===want)return;if(o.chunked)markChunk(o);if(o.plate){o.plate.parent&&o.plate.parent.remove(o.plate);o.plate=null;}o.plateKey=want;if(!want)return;
  const g=new THREE.Group(),pent=!['pub','edu'].includes(b.cat)&&!b.land,pm=new THREE.Mesh(pent?PENT_GEO:new THREE.PlaneGeometry(1.02,.605),plateMat(ad.road.name,ad.no,pent));
  // Use the actual access side; raycast the built model, not a generic bounding box.
  const [ww,dd]=dims(o.k,o.rot),cx0=o.g.position.x,cz0=o.g.position.z;let best=null;
  for(const [i,j] of frontCells(o.k,o.i0,o.j0,o.rot).concat(ringCells(o.k,o.i0,o.j0,o.rot))){const r=roads.get(key(i,j));if(!r||r.id!==ad.road.id||r.tn)continue;const dx=cx(i)-cx0,dz=cz(j)-cz0;const nx=Math.abs(dx/ww)>Math.abs(dz/dd)?Math.sign(dx):0,nz=nx?0:Math.sign(dz);best={nx,nz};break;}
  if(!best){const [nx,nz]=FRONT[o.rot];best={nx,nz};}
  const {nx,nz}=best,angle=Math.atan2(nx,nz),edge=nx?ww*CS/2:dd*CS/2,span=(nx?dd:ww)*CS/2,side=Math.max(.1,Math.min(span-.5,span*.43));
  o.g.updateMatrixWorld(true);const sy=Math.abs(o.m.scale.y)||1,sx=Math.abs(o.m.scale.x)||1,sz=Math.abs(o.m.scale.z)||1,hs=nx?sz:sx,ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(-nx,0,-nz),0,edge*1.7);
  let pt=null,ratio=1;const base=o.g.position.y+o.m.position.y,FR=FRONT[o.rot],SA=FR[0]===nx&&FR[1]===nz?signAt(o.k):null,sig=plateSig(o,nx,nz,pent),was=PLATE_AT.get(sig);
  if(was){if(was.q){pt=new THREE.Vector3(cx0+nx*was.dep+nz*was.dx,base+was.dy,cz0+nz*was.dep-nx*was.dx);ratio=was.q;}}else{
  for(const q of [1,.73,.55]){if(pt)break;const w=.51*q*hs,h=(pent?.408:.303)*q*sy;
   for(const [dx,dy] of [[side,1.55],[side,1.22],[-side,1.55],[side,.86],[-side,.86],[side,.62]]){if(SA&&Math.abs(dx)-w<SA[3]/2+.04&&Math.abs(dy-SA[1])<SA[4]/2+h+.04||dy-h<.12)continue;let hits=[];   // 이름판을 가리지 않는 자리만 (2.7.7)
    for(const [u,v] of [[0,0],[-w,-h],[-w,h],[w,-h],[w,h]]){ray.ray.origin.set(cx0+nx*(edge+.45)+nz*(dx+u),base+dy+v,cz0+nz*(edge+.45)-nx*(dx+u));const hit=ray.intersectObject(o.m,true).find(h=>h.object.isMesh);if(hit)hits.push(hit.distance);else break;}
    if(hits.length===5&&Math.max(...hits)-Math.min(...hits)<.38){const dep=edge+.45-Math.min(...hits)+.095;pt=new THREE.Vector3(cx0+nx*dep+nz*dx,base+dy,cz0+nz*dep-nx*dx);ratio=q;PLATE_AT.set(sig,{q,dx,dy,dep});break;}
   }
  }
  if(!pt)PLATE_AT.set(sig,{q:0});}
  if(!pt){ratio=.7;const dep=edge-.10;pt=new THREE.Vector3(cx0+nx*dep+nz*side,base+1.35,cz0+nz*dep-nx*side);const pl=o.m.worldToLocal(pt.clone());cyl(g,.035,.045,1.25/sy,'#8a96a6',pl.x,pl.y-.625/sy,pl.z,6);}
  pm.scale.setScalar(ratio);
  pm.position.copy(o.m.worldToLocal(pt));pm.rotation.y=angle+o.rot*Math.PI/2;
  g.add(pm);o.m.add(g);o.plate=g;g.traverse(x=>x.userData.bld=o);}
// Runtime address/plate work is coalesced and sliced; initial city load stays synchronous.
const platePending=new Set();
function plateTick(){
  const limit=performance.now()+(QUAL==='low'?1.5:4);
  for(const o of platePending){platePending.delete(o);if(occ.get(key(o.i0,o.j0))===o)setPlate(o);if(performance.now()>=limit)break;}
}
let perfBatch=false,perfPending=false;
function refreshAll(){if(LOADING)return;if(perfBatch){perfPending=true;return;}perfPending=false;   // 불러오는 동안은 건물마다 다시 세지 않고 끝나고 한 번만
  POP=0;JOB=0;let hs=0,hw=0;const svc=built.filter(o=>B[o.k].svc&&touchesRoad(ringCells(o.k,o.i0,o.j0,o.rot)));
  for(const o of built){const b=B[o.k],ok=b.deco||b.wild||touchesRoad(ringCells(o.k,o.i0,o.j0,o.rot));o.road=ok;
    if(!b.deco){if(!ok&&!o.flag){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:noRoadTex,depthTest:false}));s.scale.set(4,1,1);s.renderOrder=9;o.flag=s;scene.add(s);}
      if(ok&&o.flag){scene.remove(o.flag);o.flag=null;}
      if(o.flag){const[w,d]=dims(o.k,o.rot);o.flag.position.set(o.g.position.x,o.g.position.y+(b.pop>40?20:b.pop>10?8:5),o.g.position.z);}}
    if(!ok)continue;JOB+=b.job||0;
    if(b.pop){POP+=b.pop;let h=50;const got=new Set();
      for(const s of svc){const kd=SVC_KIND[s.k];if(got.has(kd))continue;if(Math.hypot(s.g.position.x-o.g.position.x,s.g.position.z-o.g.position.z)<=B[s.k].svc*CS){got.add(kd);h+=({쉼터:8,돌봄:5,문화:5,복지:5,교통:4})[kd]||9;}}
      o.hap=Math.min(100,h);o.got=[...got];hs+=o.hap*b.pop;hw+=b.pop;}}
  if(window.__ready){for(const o of built)platePending.add(o);}else{for(const o of built)setPlate(o);}
  noiseHit();hs=0;hw=0;for(const o of built){const b=B[o.k];if(b.pop&&o.road&&o.hap!=null){applyTier(o);hs+=o.hap*b.pop;hw+=b.pop;}}   // 0.7 : 공장 소음 · 좋아지는 집
  HAP=hw?Math.round(hs/hw):null;
  buildZones();updateLevel();
  document.getElementById('sPop').textContent=POP.toLocaleString();document.getElementById('sJob').textContent=JOB.toLocaleString();
  document.getElementById('sHap').textContent=HAP==null?'-':HAP+'점';
  townDirty=true;if(sel&&!sel.res)showInfo(sel);save();}

// 그리기 가볍게 : 한 건물 안의 같은 재질 조각을 하나로 합침 (색은 꼭짓점 색으로) · 창문(밤에 불)·전구·글씨판·그림 있는 모형은 그대로
const VCM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});
function mergeModel(m){m.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(m.matrixWorld).invert(),groups={vc:[],win:[]},drop=[];
  m.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o===m.userData.bulb)return;const mt=o.material;if(Array.isArray(mt)||!mt.isMeshStandardMaterial||mt.map||mt.transparent)return;
    const win=mt===winM,geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    for(const a of Object.keys(geo.attributes))if(a!=='position'&&a!=='normal'&&!(a==='color'&&!win))geo.deleteAttribute(a);
    if(!win&&!geo.attributes.color){const c=mt.color,n=geo.attributes.position.count,ca=new Float32Array(n*3);for(let q=0;q<n;q++){ca[q*3]=c.r;ca[q*3+1]=c.g;ca[q*3+2]=c.b;}geo.setAttribute('color',new THREE.BufferAttribute(ca,3));}
    groups[win?'win':'vc'].push(geo);drop.push(o);});
  if(drop.length<3)return;for(const o of drop)o.parent.remove(o);
  for(const gk of['vc','win']){const L=groups[gk];if(!L.length)continue;let n=0;for(const g of L)n+=g.attributes.position.count;
    const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=gk==='vc'?new Float32Array(n*3):null;let at=0;
    for(const g of L){P.set(g.attributes.position.array,at*3);N.set(g.attributes.normal.array,at*3);if(Cc)Cc.set(g.attributes.color.array,at*3);at+=g.attributes.position.count;g.dispose();}
    const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(P,3));out.setAttribute('normal',new THREE.BufferAttribute(N,3));if(Cc)out.setAttribute('color',new THREE.BufferAttribute(Cc,3));out.computeBoundingSphere();
    const mesh=new THREE.Mesh(out,gk==='win'?winM:VCM);mesh.castShadow=mesh.receiveShadow=true;m.add(mesh);}}

// ════════════════════════════════════════════════════════════════
//  0.6 구역별 합쳐 그리기 : 24×24칸(480m) 구역마다 다 지어진 건물을 한 덩어리로 묶어 그림 (그리기 횟수가 크게 줄어듦)
//   · 건물 자체(o.g)는 숨겨 두고 누르기·허물기용으로만 씀 · 짓는 중·허무는 중·마우스 올린 건물은 따로 보임
//   · 간판·번호판·전구는 따로 두되 멀리 있으면 안 그림
// ════════════════════════════════════════════════════════════════
const CHK=8,chunks=new Map(),chunkRoot=new THREE.Group();scene.add(chunkRoot);let chunkT=0,lodT=0;const smallObjs=[];
const chunkKey=o=>Math.floor(o.i0/CHK)+','+Math.floor(o.j0/CHK);
function markChunk(o){if(o)o.cc=null;const k=chunkKey(o);let c=chunks.get(k);if(!c){c={k,g:null,small:[]};chunks.set(k,c);}c.dirty=true;const now=performance.now();c.firstDirty??=now;c.lastDirty=now;}
function unchunk(o){if(o.chunked){o.chunked=false;o.g.visible=true;}markChunk(o);}
// 0.7 : 구역 덩어리 창문 재질 (창문마다 lit 값 0/1 로 밤 불빛 켜고 끔)
const winMC=winM.clone();winMC.onBeforeCompile=sh=>{sh.vertexShader='attribute float lit;\nvarying float vLit;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  vLit=lit;');
  sh.fragmentShader='varying float vLit;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n  totalEmissiveRadiance*=vLit;');};
// 1.1.1 : 끊김 줄이기 — 건물마다 합친 모양을 기억해 두고(o.cc), 바뀐 건물만 새로 만듦 · 고칠 구역은 한 장면에 하나씩
function bakeBld(o){const by=o.g.position.y,bulb=o.m.userData.bulb,vc=[],win=[];
  o.g.traverse(m=>{if(!m.isMesh||m.userData.rest313)return;const mt=m.material;
    const plain=!Array.isArray(mt)&&mt.isMeshStandardMaterial&&!mt.map&&!mt.transparent&&m!==bulb;if(!plain)return;
    const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrixWorld);
    if(mt.userData.win){win.push(geo);return;}
    if(!geo.attributes.color){const cc=mt.color,n=geo.attributes.position.count,ca=new Float32Array(n*3),py=geo.attributes.position.array;for(let q=0;q<n;q++){const ao=.6+.4*Math.min(1,Math.max(0,(py[q*3+1]-by)/2.4));ca[q*3]=cc.r*ao;ca[q*3+1]=cc.g*ao;ca[q*3+2]=cc.b*ao;}geo.setAttribute('color',new THREE.BufferAttribute(ca,3));}   // 0.8 : 아래쪽을 살짝 어둡게 (땅에 붙은 느낌)
    vc.push(geo);});
  const cat=(L,col)=>{let n=0;for(const q of L)n+=q.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=col?new Float32Array(n*3):null;let at=0;
    for(const q of L){P.set(q.attributes.position.array,at*3);if(q.attributes.normal)N.set(q.attributes.normal.array,at*3);if(C)C.set(q.attributes.color.array,at*3);at+=q.attributes.position.count;q.dispose();}return{P,N,C,n};};
  const W=cat(win,false),bx=Math.max(1,Math.floor(W.n/36)),rk=[...Array(bx).keys()].sort((a,b)=>hashStr(o.uid+'w'+a)-hashStr(o.uid+'w'+b)),rank=new Array(bx);rk.forEach((b,q)=>rank[b]=q);
  return{vc:cat(vc,true),win:W,bx,rank};}
function rebuildOne(c){c.dirty=false;c.firstDirty=null;c.lastDirty=null;
    if(c.g){chunkRoot.remove(c.g);c.g.traverse(m=>{if(m.userData.cg)m.geometry.dispose();});c.g=null;}
    if(c.small.length){const rm=new Set(c.small);for(let i=smallObjs.length-1;i>=0;i--)if(rm.has(smallObjs[i]))smallObjs.splice(i,1);}c.small=[];
    const L=built.filter(o=>chunkKey(o)===c.k&&o.t>=1&&!o.dead);if(!L.length){if(window.growChunkBuilt)growChunkBuilt(c,L);return;}
    const g=new THREE.Group(), textured=new Map();
    for(const o of L){o.g.visible=true;o.g.updateMatrixWorld(true);if(!o.cc)o.cc=bakeBld(o);const bulb=o.m.userData.bulb;
      o.g.traverse(m=>{if(!m.isMesh||m.userData.rest313)return;const mt=m.material;
        const plain=!Array.isArray(mt)&&mt.isMeshStandardMaterial&&!mt.map&&!mt.transparent&&m!==bulb;if(plain)return;
        if(!Array.isArray(mt)&&mt.userData.growSurface){const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrixWorld);let target=mt;if(mt.userData.growGlow==='sign'){target=growGlowSignBatch;const n=geo.attributes.position.count,ca=new Float32Array(n*3),c=mt.color;for(let i=0;i<n;i++){ca[i*3]=c.r;ca[i*3+1]=c.g;ca[i*3+2]=c.b;}geo.setAttribute('color',new THREE.BufferAttribute(ca,3));}if(!textured.has(target))textured.set(target,[]);textured.get(target).push(geo);return;}
        const cl=new THREE.Mesh(m.geometry,mt);cl.matrixAutoUpdate=false;cl.matrix.copy(m.matrixWorld);cl.castShadow=m.castShadow;g.add(cl);
        const e=m.matrixWorld.elements;const s={m:cl,x:e[12],y:e[13],z:e[14],big:m===bulb,led:!!(mt.userData.growLED||mt.userData.growSign)};c.small.push(s);smallObjs.push(s);});
      o.g.visible=false;o.chunked=true;}
    for(const isW of[false,true]){let n=0;for(const o of L)n+=(isW?o.cc.win:o.cc.vc).n;if(!n)continue;
      const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=isW?null:new Float32Array(n*3),la=isW?new THREE.BufferAttribute(new Float32Array(n).fill(1),1):null;let at=0;
      for(const o of L){const q=isW?o.cc.win:o.cc.vc;if(!q.n)continue;P.set(q.P,at*3);N.set(q.N,at*3);if(Cc)Cc.set(q.C,at*3);
        if(isW)o.winSeg={attr:la,start:at,boxes:o.cc.bx,rank:o.cc.rank,on:-1};at+=q.n;}   // 0.7 : 창문마다 불 켜고 끄기
      const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(P,3));out.setAttribute('normal',new THREE.BufferAttribute(N,3));if(Cc)out.setAttribute('color',new THREE.BufferAttribute(Cc,3));if(la)out.setAttribute('lit',la);out.computeBoundingSphere();
      const mesh=new THREE.Mesh(out,isW?winMC:VCM);mesh.castShadow=mesh.receiveShadow=true;mesh.userData.cg=1;g.add(mesh);}
    for(const [mt,list] of textured){const geo=mergeGeos(list);list.forEach(q=>q.dispose());if(geo){const mesh=new THREE.Mesh(geo,mt);mesh.userData.cg=1;mesh.receiveShadow=true;mesh.castShadow=true;g.add(mesh);}}
    c.g=g;chunkRoot.add(g);if(window.growChunkBuilt)growChunkBuilt(c,L);}   // 2.7.5 : 새로 만든 구역을 남는 시간에 가볍게 정리 (79_light275)
// Runtime: one small chunk per frame; retain original meshes until commit.
const chunkPerf={count:0,max:0,total:0};
function rebuildChunks(runtime=false){let did=0;const now=performance.now();
  for(const c of chunks.values()){if(!c.dirty)continue;
    if(runtime&&now-c.lastDirty<90&&now-c.firstDirty<450)continue;
    const t=performance.now();rebuildOne(c);const ms=performance.now()-t;
    chunkPerf.count++;chunkPerf.total+=ms;chunkPerf.max=Math.max(chunkPerf.max,ms);did++;
    if(runtime)break;
  }
  if(did){lodT=1;if(typeof lightTick==='function')lightTick(true);}}
function chunkTick(dt){for(const c of chunks.values())if(c.dirty){rebuildChunks(true);break;}
  lodT+=dt;if(lodT>.5){lodT=0;const cp=camera.position,R2=110*110,RB=400*400;for(const s of smallObjs){const dd=(s.x-cp.x)**2+(s.y-cp.y)**2+(s.z-cp.z)**2;s.m.visible=dd<(s.led?550*550:s.big?RB:R2);}}}
