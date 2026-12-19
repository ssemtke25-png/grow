// 내 땅 키우기 · 건물 · 주소 · 건물번호판 · 사람·일자리·만족도 (10~11)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  10. 건물
// ════════════════════════════════════════════════════════════════
const built=[];
function dims(k,rot){const b=B[k];return rot%2?[b.d,b.w]:[b.w,b.d];}
function cellsOf(k,i0,j0,rot){const[w,d]=dims(k,rot),c=[];for(let a=0;a<w;a++)for(let e=0;e<d;e++)c.push([i0+a,j0+e]);return c;}
function anchorFor(k,x,z,rot){const[w,d]=dims(k,rot);return[Math.round(x/CS-w/2),Math.round(z/CS-d/2)];}
const FRONT=[[0,1],[-1,0],[0,-1],[1,0]];   // rot → 앞쪽 방향(칸)
function frontCells(k,i0,j0,rot){const[w,d]=dims(k,rot),[fi,fj]=FRONT[rot],c=[];
  if(fj===1)for(let a=0;a<w;a++)c.push([i0+a,j0+d]);if(fj===-1)for(let a=0;a<w;a++)c.push([i0+a,j0-1]);
  if(fi===1)for(let e=0;e<d;e++)c.push([i0+w,j0+e]);if(fi===-1)for(let e=0;e<d;e++)c.push([i0-1,j0+e]);return c;}
function ringCells(k,i0,j0,rot){const[w,d]=dims(k,rot),c=[];for(let a=0;a<w;a++){c.push([i0+a,j0-1],[i0+a,j0+d]);}for(let e=0;e<d;e++){c.push([i0-1,j0+e],[i0+w,j0+e]);}return c;}
const touchesRoad=(cs)=>cs.some(([i,j])=>{const r=roads.get(key(i,j));return r&&!r.tn;});   // 터널 칸은 길가가 아님
function check(k,i0,j0,rot,skip){const hs=[];let bad='';
  for(const[i,j]of cellsOf(k,i0,j0,rot)){const x=cx(i),z=cz(j);
    if(Math.abs(x)>HX-4||Math.abs(z)>HZ-4){bad='지도 끝이에요';break;}
    if(isWater(x,z)){bad='물 위에는 못 지어요';break;}
    {const rr=roads.get(key(i,j));if(rr&&!rr.tn){bad='길 위예요';break;}}   // 터널 위에는 지을 수 있음
    const o=occ.get(key(i,j));if(o&&o!==skip){bad='다른 건물이 있어요';break;}
    if(nearDocheong(x,z)){bad='도청 마당이에요';break;}
    for(const[a,e]of[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])hs.push(groundAt(x+a*CS,z+e*CS));}
  const[w,d]=dims(k,rot),lo=hs.length?Math.min(...hs):0,hi=hs.length?Math.max(...hs):0;
  if(!bad&&(hi-lo)/(Math.max(w,d)*CS)>.32)bad='너무 비탈이에요';
  return{bad,lo,hi,x:(i0+w/2)*CS,z:(j0+d/2)*CS};}
function makeBuilt(k,i0,j0,rot){const r=check(k,i0,j0,rot),g=new THREE.Group(),m=getModel(k);m.rotation.y=-rot*Math.PI/2;g.add(m);varyModel(m,k,i0,j0);mergeModel(m);
  if(r.hi-r.lo>.05){const[w,d]=dims(k,rot);const base=new THREE.Mesh(new THREE.BoxGeometry(w*CS,r.hi-r.lo+.4,d*CS),M('#b9ae96'));base.position.y=(r.hi-r.lo)/2-.2;base.receiveShadow=true;g.add(base);m.position.y=r.hi-r.lo;}
  g.position.set(r.x,r.lo,r.z);return{g,m};}
// "길이 없어요" 표시
const noRoadTex=(()=>{const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.fillStyle='#d6202b';c.fillRect(0,0,256,64);c.fillStyle='#fff';c.font='bold 34px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('길이 없어요',128,34);return new THREE.CanvasTexture(cv);})();
function addBuilt(k,i0,j0,rot,anim=true){const __o=addBuilt0(k,i0,j0,rot,anim);if(!anim)markChunk(__o);else if(__o&&!LOADING){siteFor(__o);sfx('build');}return __o;}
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
function frontInfo(k){if(FRONT_INFO[k])return FRONT_INFO[k];const m=getModel(k);m.updateMatrixWorld(true);let best=null;const bb=new THREE.Box3();
  m.traverse(o=>{if(!o.isMesh)return;bb.setFromObject(o);if(bb.max.y>1.6&&bb.min.y<1.0&&bb.max.x-bb.min.x>1.2&&(!best||bb.max.z>best.z))best={z:bb.max.z,x:bb.max.x};});
  return FRONT_INFO[k]=best?{z:best.z+.04,x:Math.max(.35,best.x-.5),wall:1}:{z:B[k].d*CS/2-.35,x:B[k].w*CS/2-.6,wall:0};}
// 0.9 건물번호판 (주소정보시설규칙 별표 12) : 일반용 = 위가 뾰족한 오각형 · 관공서용·국가유산용 = 네모
function plateTex(name,no,pent){const k=name+'|'+no+'|'+(pent?1:0);if(plateTexC[k])return plateTexC[k];const cv=document.createElement('canvas');cv.width=256;cv.height=pent?200:128;const g=cv.getContext('2d');
  g.fillStyle='#1f4ea3';g.strokeStyle='#fff';g.lineWidth=5;g.textAlign='center';g.textBaseline='middle';
  if(pent){g.beginPath();g.moveTo(4,62);g.lineTo(128,4);g.lineTo(252,62);g.lineTo(252,196);g.lineTo(4,196);g.closePath();g.fill();g.beginPath();g.moveTo(16,68);g.lineTo(128,16);g.lineTo(240,68);g.lineTo(240,184);g.lineTo(16,184);g.closePath();g.stroke();
    g.fillStyle='#fff';let fs=26;g.font=`bold ${fs}px sans-serif`;while(g.measureText(name).width>200&&fs>12){fs-=2;g.font=`bold ${fs}px sans-serif`;}g.fillText(name,128,88);g.font='bold 62px sans-serif';g.fillText(String(no),128,146);}
  else{g.fillRect(0,0,256,128);g.strokeRect(9,9,238,110);g.fillStyle='#fff';let fs=30;g.font=`bold ${fs}px sans-serif`;while(g.measureText(name).width>215&&fs>14){fs-=2;g.font=`bold ${fs}px sans-serif`;}g.fillText(name,128,38);g.font='bold 58px sans-serif';g.fillText(String(no),128,86);}
  return plateTexC[k]=new THREE.CanvasTexture(cv);}
function setPlate(o){const b=B[o.k];let want='',ad=null;if(!b.deco&&!b.noPlate&&o.road){ad=addressOf(o);if(ad&&ad.road.name)want=ad.road.name+'|'+ad.no;}
  if(o.plateKey===want)return;if(o.chunked)markChunk(o);if(o.plate){o.plate.parent&&o.plate.parent.remove(o.plate);o.plate=null;}o.plateKey=want;if(!want)return;
  const f=frontInfo(o.k),g=new THREE.Group(),pent=!['pub','edu'].includes(b.cat)&&!b.land,pm=new THREE.Mesh(new THREE.PlaneGeometry(1.25,pent?.97:.62),new THREE.MeshStandardMaterial({map:plateTex(ad.road.name,ad.no,pent),roughness:.5,transparent:pent,alphaTest:pent?.5:0}));
  if(f.wall)pm.position.set(f.x,1.25,f.z);else{cyl(g,.05,.05,1.6,'#8a96a6',f.x,.8,f.z,5);pm.position.set(f.x,1.65,f.z+.05);}
  g.add(pm);o.m.add(g);o.plate=g;g.traverse(x=>x.userData.bld=o);}
function refreshAll(){if(LOADING)return;   // 불러오는 동안은 건물마다 다시 세지 않고 끝나고 한 번만
  POP=0;JOB=0;let hs=0,hw=0;const svc=built.filter(o=>B[o.k].svc&&touchesRoad(ringCells(o.k,o.i0,o.j0,o.rot)));
  for(const o of built){const b=B[o.k],ok=b.deco||touchesRoad(ringCells(o.k,o.i0,o.j0,o.rot));o.road=ok;
    if(!b.deco){if(!ok&&!o.flag){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:noRoadTex,depthTest:false}));s.scale.set(4,1,1);s.renderOrder=9;o.flag=s;scene.add(s);}
      if(ok&&o.flag){scene.remove(o.flag);o.flag=null;}
      if(o.flag){const[w,d]=dims(o.k,o.rot);o.flag.position.set(o.g.position.x,o.g.position.y+(b.pop>40?20:b.pop>10?8:5),o.g.position.z);}}
    if(!ok)continue;JOB+=b.job||0;
    if(b.pop){POP+=b.pop;let h=50;const got=new Set();
      for(const s of svc){const kd=SVC_KIND[s.k];if(got.has(kd))continue;if(Math.hypot(s.g.position.x-o.g.position.x,s.g.position.z-o.g.position.z)<=B[s.k].svc*CS){got.add(kd);h+=({쉼터:8,돌봄:5,문화:5,복지:5,교통:4})[kd]||9;}}
      o.hap=Math.min(100,h);o.got=[...got];hs+=o.hap*b.pop;hw+=b.pop;}}
  for(const o of built)setPlate(o);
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
const CHK=24,chunks=new Map(),chunkRoot=new THREE.Group();scene.add(chunkRoot);let chunkT=0,lodT=0;const smallObjs=[];
const chunkKey=o=>Math.floor(o.i0/CHK)+','+Math.floor(o.j0/CHK);
function markChunk(o){if(o)o.cc=null;const k=chunkKey(o);let c=chunks.get(k);if(!c){c={k,g:null,small:[]};chunks.set(k,c);}c.dirty=true;chunkT=0;}
function unchunk(o){if(o.chunked){o.chunked=false;o.g.visible=true;}markChunk(o);}
// 0.7 : 구역 덩어리 창문 재질 (창문마다 lit 값 0/1 로 밤 불빛 켜고 끔)
const winMC=winM.clone();winMC.onBeforeCompile=sh=>{sh.vertexShader='attribute float lit;\nvarying float vLit;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  vLit=lit;');
  sh.fragmentShader='varying float vLit;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n  totalEmissiveRadiance*=vLit;');};
// 1.1.1 : 끊김 줄이기 — 건물마다 합친 모양을 기억해 두고(o.cc), 바뀐 건물만 새로 만듦 · 고칠 구역은 한 장면에 하나씩
function bakeBld(o){const by=o.g.position.y,bulb=o.m.userData.bulb,vc=[],win=[];
  o.g.traverse(m=>{if(!m.isMesh)return;const mt=m.material;
    const plain=!Array.isArray(mt)&&mt.isMeshStandardMaterial&&!mt.map&&!mt.transparent&&m!==bulb;if(!plain)return;
    const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrixWorld);
    if(mt.userData.win){win.push(geo);return;}
    if(!geo.attributes.color){const cc=mt.color,n=geo.attributes.position.count,ca=new Float32Array(n*3),py=geo.attributes.position.array;for(let q=0;q<n;q++){const ao=.6+.4*Math.min(1,Math.max(0,(py[q*3+1]-by)/2.4));ca[q*3]=cc.r*ao;ca[q*3+1]=cc.g*ao;ca[q*3+2]=cc.b*ao;}geo.setAttribute('color',new THREE.BufferAttribute(ca,3));}   // 0.8 : 아래쪽을 살짝 어둡게 (땅에 붙은 느낌)
    vc.push(geo);});
  const cat=(L,col)=>{let n=0;for(const q of L)n+=q.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=col?new Float32Array(n*3):null;let at=0;
    for(const q of L){P.set(q.attributes.position.array,at*3);if(q.attributes.normal)N.set(q.attributes.normal.array,at*3);if(C)C.set(q.attributes.color.array,at*3);at+=q.attributes.position.count;q.dispose();}return{P,N,C,n};};
  const W=cat(win,false),bx=Math.max(1,Math.floor(W.n/36)),rk=[...Array(bx).keys()].sort((a,b)=>hashStr(o.uid+'w'+a)-hashStr(o.uid+'w'+b)),rank=new Array(bx);rk.forEach((b,q)=>rank[b]=q);
  return{vc:cat(vc,true),win:W,bx,rank};}
function rebuildOne(c){c.dirty=false;
    if(c.g){chunkRoot.remove(c.g);c.g.traverse(m=>{if(m.userData.cg)m.geometry.dispose();});c.g=null;}
    if(c.small.length){const rm=new Set(c.small);for(let i=smallObjs.length-1;i>=0;i--)if(rm.has(smallObjs[i]))smallObjs.splice(i,1);}c.small=[];
    const L=built.filter(o=>chunkKey(o)===c.k&&o.t>=1&&!o.dead);if(!L.length)return;
    const g=new THREE.Group();
    for(const o of L){o.g.visible=true;o.g.updateMatrixWorld(true);if(!o.cc)o.cc=bakeBld(o);const bulb=o.m.userData.bulb;
      o.g.traverse(m=>{if(!m.isMesh)return;const mt=m.material;
        const plain=!Array.isArray(mt)&&mt.isMeshStandardMaterial&&!mt.map&&!mt.transparent&&m!==bulb;if(plain)return;
        const cl=new THREE.Mesh(m.geometry,mt);cl.matrixAutoUpdate=false;cl.matrix.copy(m.matrixWorld);cl.castShadow=m.castShadow;g.add(cl);
        const e=m.matrixWorld.elements;const s={m:cl,x:e[12],y:e[13],z:e[14],big:m===bulb};c.small.push(s);smallObjs.push(s);});
      o.g.visible=false;o.chunked=true;}
    for(const isW of[false,true]){let n=0;for(const o of L)n+=(isW?o.cc.win:o.cc.vc).n;if(!n)continue;
      const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=isW?null:new Float32Array(n*3),la=isW?new THREE.BufferAttribute(new Float32Array(n).fill(1),1):null;let at=0;
      for(const o of L){const q=isW?o.cc.win:o.cc.vc;if(!q.n)continue;P.set(q.P,at*3);N.set(q.N,at*3);if(Cc)Cc.set(q.C,at*3);
        if(isW)o.winSeg={attr:la,start:at,boxes:o.cc.bx,rank:o.cc.rank,on:-1};at+=q.n;}   // 0.7 : 창문마다 불 켜고 끄기
      const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(P,3));out.setAttribute('normal',new THREE.BufferAttribute(N,3));if(Cc)out.setAttribute('color',new THREE.BufferAttribute(Cc,3));if(la)out.setAttribute('lit',la);out.computeBoundingSphere();
      const mesh=new THREE.Mesh(out,isW?winMC:VCM);mesh.castShadow=mesh.receiveShadow=true;mesh.userData.cg=1;g.add(mesh);}
    c.g=g;chunkRoot.add(g);}
function rebuildChunks(){let did=0;const t0=performance.now();
  for(const c of chunks.values()){if(!c.dirty)continue;if(did&&!LOADING&&c.g&&performance.now()-t0>4)continue;rebuildOne(c);did++;}   // 처음 만드는 구역·불러올 때는 한꺼번에, 놀면서 고칠 때는 4ms 넘으면 다음 장면으로
  if(did){lodT=1;if(typeof lightTick==='function')lightTick(true);}}
function chunkTick(dt){let d=false;for(const c of chunks.values())if(c.dirty){d=true;break;}if(d){chunkT+=dt;if(chunkT>.25||LOADING)rebuildChunks();}
  lodT+=dt;if(lodT>.5){lodT=0;const cp=camera.position,R2=110*110,RB=400*400;for(const s of smallObjs){const dd=(s.x-cp.x)**2+(s.y-cp.y)**2+(s.z-cp.z)**2;s.m.visible=dd<(s.big?RB:R2);}}}
// ── 1.1.2+ 아파트·건물 기단 정리 패치 (40_buildings.js 끝부분에 추가) ──
(function enhanceBuildingPodiums(){
  const _makeBuilt = makeBuilt;
  makeBuilt = function(k, i0, j0, rot){
    const res = _makeBuilt(k, i0, j0, rot);
    const b = B && B[k];
    if (!b || b.deco) return res;

    const isApt = /apt|tower|flat|condo|villa/i.test(k) || (b.pop && b.pop >= 30);
    if (!isApt) return res;

    const [w, d] = dims(k, rot);
    const padH = 0.45;
    const podium = new THREE.Mesh(
      new THREE.BoxGeometry(w * CS * 0.94, padH, d * CS * 0.94),
      M('#d8d0c1')
    );
    podium.position.set(0, padH * 0.5 - 0.15, 0);
    podium.castShadow = podium.receiveShadow = true;
    res.g.add(podium);

    // 옥상 난간/화단 느낌의 얇은 크림 띠(실루엣 유지)
    const box = new THREE.Box3().setFromObject(res.m);
    if (isFinite(box.max.y) && box.max.y > 5) {
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(w * CS * 0.72, 0.22, d * CS * 0.72),
        M('#ece6da')
      );
      cap.position.set(0, box.max.y + 0.08, 0);
      res.g.add(cap);
    }
    return res;
  };
})();

