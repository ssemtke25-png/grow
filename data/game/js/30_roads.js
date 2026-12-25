// 0.7 : 길 재질은 하나로 같이 씀 → 밤에 가로등 켜지면 길 전체가 은은하게 빛남 (동그란 빛 원판은 없앰)
const roadMatA=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,emissive:'#000000'}),roadMatB=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-4,emissive:'#000000'}),roadMatS=roadMatA.clone();roadMatS.color=roadMatA.color;roadMatS.emissive=roadMatA.emissive;roadMatS.polygonOffsetFactor=roadMatS.polygonOffsetUnits=0;   // S 굴·돌벽 (앞으로 당겨 그리지 않음 : 비스듬히 보면 터널 이름판 위로 비쳐 보이던 것) · A 길 면·인도 · B 차선·횡단보도 (2.7.7 : 모양은 31_roaddraw.js 가 만듦)
// 내 땅 키우기 · 길 · 다리 · 터널 · 가로등 · 도로명판 (9)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  9. 길 : 칸마다 {id(길 번호), idx(시작점에서 몇 번째 칸), dir('h'|'v'), cw(횡단보도)}
// ════════════════════════════════════════════════════════════════
const roads=new Map();             // 칸 → 길 칸
const RR={};let nextRoad=1;        // 길 번호 → {id,name,type,w,path:[[i,j]...],parent}
const occ=new Map();               // 칸 → 건물
const roadGroup=new THREE.Group();scene.add(roadGroup);
const ROADCOL={alley:[.30,.32,.34],street:[.30,.32,.34],blvd:[.30,.32,.34],bridge:[.55,.56,.58]};
// 2.7.7 : 화면에 그려진 길 면과 똑같은 높이 (터널 칸은 산 위 땅 높이)
function roadY(i,j,x,z){const r=roads.get(key(i,j));return r&&r.tn&&!RD.open(i,j)?groundAt(x,z)+.14:RD.H(x,z);}
// 다리·비탈 둘레 칸인지
function nearBr(i,j){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=roads.get(key(i+a,j+b));if(q&&q.br)return true;}return false;}
function gY(x,z){return Math.max(groundAt(x,z),ground0(x,z)-.4)+.14;}
function cellBridge(i,j){return isWater(cx(i),cz(j))||isWater(cx(i)-.8,cz(j))||isWater(cx(i)+.8,cz(j))||isWater(cx(i),cz(j)-.8)||isWater(cx(i),cz(j)+.8);}
// 1.0.3 : 회전교차로 가운데 섬 안으로 지나가는 곧은 길 칸 = 그리지도 · 다니지도 않음 (섬은 풀밭 그대로)
let ISL=new Set();function islandCells(){ISL=new Set();for(const R of Object.values(RR))for(const c of CV(R)){if(!c.ring)continue;const[x,z,r]=c.ring,rin=r-R.w*CS/2-.3;
    for(const[k,q]of roads){if(q.id===R.id)continue;const[i,j]=k.split(',').map(Number);if(Math.hypot(cx(i)-x,cz(j)-z)<rin)ISL.add(k);}}}
let ROADGEN=0;function rebuildRoads(){ROADGEN++;islandCells();growSignUsed.clear();
  while(roadGroup.children.length){const m=roadGroup.children.pop();m.geometry&&m.geometry.dispose();}
  indexRoads();
  if(!roads.size){for(const m of[lPole,lArm,lBulb,lGlow,lOld,lOldB])m.count=0;RD.clear();refreshAll();return;}
  const deco=new THREE.Group();roadGroup.add(deco);
  RD.build(deco);   // 길 면 · 인도 · 차선 · 횡단보도 · 신호등 · 화단 · 다리 · 터널 · 가로등 (31_roaddraw.js)
  roadSigns(deco);gateDeco(deco);bakeDeco(deco);refreshAll();}
// 도로명판 : 길 시작 「1→끝번호」 · 끝 「1←끝번호」 · 중간 교차로 양방향 (왼쪽 직전 번호 · 오른쪽 직후 번호) · 판은 길과 나란히, 앞뒤 두 장
const growSignUsed=new Set();
function roadSigns(deco){for(const id in RR){const R=RR[id];if(!R.name||!R.path||!R.path.length)continue;const w=R.w,L=R.path.length-1,NE=2*L+2,ring=CV(R).some(c=>c.ring),spots=ring?[[0,'s']]:[[0,'s'],[L,'e']];if(!L)spots.length=1;if(/^playway/.test(R.type)&&L)spots.shift();if(/^playway/.test(R.type)&&L<5)continue;
    if(!ring&&!/^playway/.test(R.type)){let lastJ=-99;for(let n=3;n<L-2;n++){if(n-lastJ<8)continue;const[pi,pj]=R.path[n];let J=false;for(let a=-1;a<=w&&!J;a++)for(let c=-1;c<=w&&!J;c++){if(a>=0&&a<w&&c>=0&&c<w)continue;const q=roads.get(key(pi+a,pj+c));if(q&&q.id!==R.id&&!q.tn)J=true;}if(J){spots.push([n,'m']);lastJ=n;}}}
    for(const[n,kind]of spots){const S=RD.signSite(R,n,growSignUsed);if(!S)continue;const nb=R.path[Math.min(L,n+1)],pb=R.path[Math.max(0,n-1)];let tx=S.tx,tz=S.tz;if((nb[0]-pb[0])*tx+(nb[1]-pb[1])*tz<0){tx=-tx;tz=-tz;}   // (tx,tz) : 번호가 커지는 쪽
      const sw=Math.min(3.3,Math.max(2.4,w*CS-.4)),g2=new THREE.Group(),no=2*n+2,ry0=Math.atan2(-tz,tx);cyl(g2,.09,.09,3.29,'#8a96a6',0,1.645,0,6);
      for(let side=0;side<2;side++){const back=!!side;let tex;   // 앞 : 판 오른쪽이 번호 커지는 쪽 · 뒤 : 반대
        if(kind==='m')tex=back?roadSignTex(R.name,'B',no+2,no-2):roadSignTex(R.name,'B',no-2,no+2);
        else{const inc=kind==='s',kd=inc!==back?'R':'L';tex=inc?roadSignTex(R.name,kd,1,NE):roadSignTex(R.name,kd,NE,1);}
        const pl=new THREE.Mesh(new THREE.PlaneGeometry(sw,sw/4),new THREE.MeshBasicMaterial({map:tex,alphaTest:.5}));pl.rotation.y=ry0+(back?Math.PI:0);pl.position.set(Math.sin(pl.rotation.y)*.105,3.7,Math.cos(pl.rotation.y)*.105);g2.add(pl);}
      g2.position.set(S.x,S.y-.02,S.z);deco.add(g2);}}}
// 자동 가로등 묶음 (한 번에 그리기)
// Feathered, elongated falloff, without sharp-edged overlapping light circles.
const growLampTex=(()=>{const cv=document.createElement('canvas');cv.width=64;cv.height=128;const c=cv.getContext('2d'),d=c.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const u=(x/63*2-1),v=(y/127*2-1),a=Math.pow(Math.max(0,1-u*u),2.5)*Math.pow(Math.max(0,1-v*v),1.8),i=(y*64+x)*4;d.data[i]=255;d.data[i+1]=246;d.data[i+2]=216;d.data[i+3]=Math.round(255*a);}c.putImageData(d,0,0);return new THREE.CanvasTexture(cv);})();
const LMAX=3000,UPL=new THREE.Vector3(0,1,0),lampBulbM=new THREE.MeshStandardMaterial({color:'#fff7d0',emissive:'#000000'});
const lPole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.08,3,6).translate(0,1.5,0),M('#5a6270'),LMAX),
  lArm=new THREE.InstancedMesh(new THREE.BoxGeometry(.75,.08,.1).translate(.33,2.95,0),M('#5a6270'),LMAX),
  lBulb=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,8,6).translate(.65,2.85,0),lampBulbM,LMAX),
  lGlow=new THREE.InstancedMesh(new THREE.PlaneGeometry(3.0,9.8).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:growLampTex,color:'#ffe2ae',transparent:true,opacity:.0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),LMAX);
for(const m of[lPole,lArm,lBulb,lGlow]){m.count=0;m.frustumCulled=false;scene.add(m);}lPole.castShadow=true;lGlow.visible=false;lGlow.renderOrder=2;
// 끌어 그리기 : 시작 칸 → 끝 칸 (ㄱ자) · 폭 w 칸
function strokeCells(a,b,w,turn=false){const path=[],dirs=[];let[i,j]=a;const di=Math.sign(b[0]-a[0]),dj=Math.sign(b[1]-a[1]);
  const hFirst=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1])!==turn;   // turn : 짧은 쪽부터 가서 꺾음
  const push=(d)=>{path.push([i,j]);dirs.push(d);};
  if(hFirst){while(i!==b[0]){push('h');i+=di;}push(b[1]!==j?'v':'h');while(j!==b[1]){j+=dj;push('v');}}
  else{while(j!==b[1]){push('v');j+=dj;}push(b[0]!==i?'h':'v');while(i!==b[0]){i+=di;push('h');}}
  // 폭 : 진행 방향 오른쪽으로 넓힘 → 끝까지 같은 쪽
  const cells=new Map();path.forEach(([pi,pj],n)=>{for(let a2=0;a2<w;a2++)for(let b2=0;b2<w;b2++){const k=key(pi+a2,pj+b2);if(!cells.has(k))cells.set(k,{i:pi+a2,j:pj+b2,idx:n,dir:dirs[n]});}});
  return {path,dirs,cells,w};}
const TSLOPE=.4,TDEEP=1.5;   // 한 칸(20m)에 4m까지 오르내림 · 땅속 15m 넘으면 터널
function tunnelProfile(st){if(st.prof)return st.prof;const w=st.pw||st.w||1,N=st.path.length;
  const h=st.path.map(([i,j])=>{for(let a=0;a<w;a++)for(let b=0;b<w;b++)if(cellBridge(i+a,j+b))return null;return ground0((i+w/2)*CS,(j+w/2)*CS);});
  const e=h.slice();let p=null;for(let n=0;n<N;n++){if(e[n]==null){p=null;continue;}if(p!=null)e[n]=Math.min(e[n],p+TSLOPE);p=e[n];}
  p=null;for(let n=N-1;n>=0;n--){if(e[n]==null){p=null;continue;}if(p!=null)e[n]=Math.min(e[n],p+TSLOPE);p=e[n];}
  const tn=h.map((v,n)=>v!=null&&n>0&&n<N-1&&v-e[n]>TDEEP);
  return st.prof={h,e,tn,len:tn.filter(Boolean).length};}
function checkStroke(st){let bad='';const hs=[],pf=tunnelProfile(st);
  {const BP=bridgeProfile(st.path,st.w);for(const c of st.cells.values()){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k2=key(c.i+a,c.j+b);if(st.cells.has(k2))continue;const q=roads.get(k2);if(!q)continue;const Rq=RR[q.id],end=Rq&&(q.idx<=Rq.w||q.idx>=Rq.path.length-1-Rq.w);}}}
  for(const c of st.cells.values()){const x=cx(c.i),z=cz(c.j);
    if(Math.abs(x)>HX-4||Math.abs(z)>HZ-4){bad='지도 끝이에요';break;}
    if(occ.has(key(c.i,c.j))&&!pf.tn[c.idx]){bad='건물이 있어요';break;}
    if(nearDocheong(x,z)){bad=HN+' 마당이에요';break;}}
  // 2.9.3 : 산속을 지나는 굴이 이미 있는 길을 가로지르면 굴 입구가 그 길 한가운데에 서므로 놓지 못하게 (길 끝에서 만나는 것은 두 길 높이가 비슷하면 됨)
  if(!bad&&pf.len){const N=st.path.length,w=(st.pw||st.w||1)+1;const near=n=>pf.tn[n]||pf.tn[n-1]||pf.tn[n+1]||pf.tn[n-2]||pf.tn[n+2];for(const c of st.cells.values()){const dp=pf.h[c.idx]==null?0:pf.h[c.idx]-pf.e[c.idx];if(dp<=.9&&!near(c.idx))continue;const q=roads.get(key(c.i,c.j));if(q&&(q.tn?pf.tn[c.idx]:dp>.9||c.idx>w&&c.idx<N-1-w)){bad='산속에서 다른 길과 만나요 · 비켜서 놓아 주세요';break;}}}
  // 얕은 굴 위 : 굴을 덮은 흙이 새 길을 묻으므로 지붕이 충분히 깊은 데서만 건너감
  if(!bad)for(const c of st.cells.values()){const q=roads.get(key(c.i,c.j)),R=q&&RR[q.id];if(q&&q.tn&&R&&!pf.tn[c.idx]&&ground0(cx(c.i),cz(c.j))-q.tn<3.6+R.w*CS*.09){bad='얕은 터널 위로는 못 지나가요 · 비켜서 놓아 주세요';break;}}
  if(!bad)for(let n=1;n<st.path.length;n++){if(pf.h[n]==null||pf.h[n-1]==null||pf.tn[n]||pf.tn[n-1])continue;
    if(Math.abs(pf.h[n]-pf.h[n-1])>1.0){bad='너무 비탈이에요 (절벽)';break;}}
  return bad;}
function addStroke(type,st,opts={}){if(opts.cont)return extendRoad(opts.cont,st);   // 2.7.7 : 고른 길 끝에 바로 이어 붙이기
  if(!opts.id&&!opts.noJoin&&!st.curves&&!(st.curve&&st.curve.ring)){const cj=findContinue(st,type);if(cj)return extendRoad(cj,st);}   // 길 끝에서 이어 깔면 같은 길
  const id=opts.id||nextRoad++;nextRoad=Math.max(nextRoad,id+1);
  // 다리 높이 : 물 칸은 양쪽 기슭 높이에 맞춤
  const BP=bridgeProfile(st.path,st.w);
  // 다른 길에서 갈라졌는지 (○○로 ○번길 추천용)
  let parent=opts.parent||null;if(!parent){const[i0,j0]=st.path[0];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const r=roads.get(key(i0+a,j0+b));if(r&&r.id!==id){parent={id:r.id,i:i0+a,j:j0+b};break;}}}
  RR[id]={id,name:opts.name||'',type,w:B[type].road,path:st.path,dirs:st.dirs,parent};if(st.curve)RR[id].curves=[st.curve];if(st.curves)RR[id].curves=st.curves.slice();
  const pf=tunnelProfile(st);let added=0;for(const[k,c]of st.cells){if(roads.has(k))continue;const r={id,idx:c.idx,dir:c.dir,cw:false};if(st.curve||st.curves)r.cv=1;if(BP[c.idx]!=null)r.br=BP[c.idx];else if(pf.tn[c.idx])r.tn=pf.e[c.idx]+.14;roads.set(k,r);added++;}
  return {id,added};}

// ── 곡선길 : 시작 a · 휘는 곳 c(곡선이 c 를 지남) · 끝 b / 회전교차로 : ring [가운데 x, z, 반지름] ──
const bez=(a,p,b,t)=>[(1-t)*(1-t)*a[0]+2*(1-t)*t*p[0]+t*t*b[0],(1-t)*(1-t)*a[1]+2*(1-t)*t*p[1]+t*t*b[1]];
function curvePts(cv){const out=[];
  if(cv.ring){const[x,z,r]=cv.ring,n=Math.max(24,Math.ceil(2*Math.PI*r/.5));for(let k=0;k<=n;k++){const a=k/n*Math.PI*2;out.push([x+Math.cos(a)*r,z+Math.sin(a)*r]);}return out;}
  const{a,c,b}=cv,p1=[2*c[0]-(a[0]+b[0])/2,2*c[1]-(a[1]+b[1])/2];let L=0,pv=a;for(let k=1;k<=24;k++){const q=bez(a,p1,b,k/24);L+=Math.hypot(q[0]-pv[0],q[1]-pv[1]);pv=q;}
  const n=Math.max(2,Math.ceil(L/.5));for(let k=0;k<=n;k++)out.push(bez(a,p1,b,k/n));return out;}   // 0.5 단위(5m) 마다 한 점
function curveCells(cv,w){const pts=curvePts(cv),hw=w*CS/2,path=[],dirs=[],cells=new Map(),sIdx=[];let last=null;
  for(const p of pts){const c=cellOf(p[0],p[1]);if(last&&c[0]===last[0]&&c[1]===last[1]){sIdx.push(path.length-1);continue;}
    if(last&&c[0]!==last[0]&&c[1]!==last[1])path.push([c[0],last[1]]);   // 대각선으로 건너뛰면 사이 칸을 넣어 이어지게
    path.push(c);last=c;sIdx.push(path.length-1);}
  path.forEach((c,n)=>{const q=path[Math.min(path.length-1,n+1)],o=path[Math.max(0,n-1)];dirs.push(Math.abs(q[0]-o[0])>=Math.abs(q[1]-o[1])?'h':'v');});
  const RA=Math.ceil(hw/CS)+1,lim=Math.max(hw+.3,1.05);   // 인도에 걸치는 칸까지 길로 (옆 건물이 인도를 밟고 서지 않게)
  
  pts.forEach((p,s)=>{const[ci,cj]=cellOf(p[0],p[1]);for(let a=-RA;a<=RA;a++)for(let b=-RA;b<=RA;b++){const i=ci+a,j=cj+b,k=key(i,j);if(cells.has(k))continue;
    if(Math.hypot(cx(i)-p[0],cz(j)-p[1])<=lim)cells.set(k,{i,j,idx:sIdx[s],dir:dirs[sIdx[s]]});}});
  path.forEach((c,n)=>{const k=key(...c);if(!cells.has(k))cells.set(k,{i:c[0],j:c[1],idx:n,dir:dirs[n]});});
  return {path,dirs,cells,w,pw:1,curve:cv,pts};}
// 인도 폭 · 색
const SIDEW=.42,SIDECOL=[.76,.69,.58];
// 길 끝 붙이기 : 끝 칸이 다른 길에서 2칸 안이면 그 길까지 늘려 이어 줌
function snapRoad(i,j,rad=2){if(roads.has(key(i,j)))return[i,j];let best=null,bd=1e9;
  for(let a=-rad;a<=rad;a++)for(let b=-rad;b<=rad;b++){const r=roads.get(key(i+a,j+b));if(!r||r.tn)continue;const d=a*a+b*b;if(d<bd){bd=d;best=[i+a,j+b];}}return best||[i,j];}
function snapEnd(a,b,w){if(a[0]===b[0]&&a[1]===b[1])return b;const h=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]),d=h?[Math.sign(b[0]-a[0]),0]:[0,Math.sign(b[1]-a[1])];
  for(let k=1;k<=3;k++){const c=[b[0]+d[0]*k,b[1]+d[1]*k];for(let s=0;s<w;s++){const t=h?[c[0],c[1]+s]:[c[0]+s,c[1]];const r=roads.get(key(...t));if(r&&!r.tn)return c;}}return b;}
// 길 하나 통째로 지우기 (회전교차로 허물기) · 되돌리기 가능
function removeRoad(id){const R=RR[id];if(!R)return;const cells=[...roads].filter(([k,r])=>r.id===id);for(const[k]of cells)roads.delete(k);delete RR[id];
  undo.push({t:'roadDel',R,cells});bUndo.disabled=false;rebuildRoads();const c=(CV(R).find(q=>q.ring)||{}).ring;if(c)puff(c[0],groundAt(c[0],c[1]),c[1],10);toast(`${c?'회전교차로':'길'} 허물었어요`);}
function ringAt(x,z){for(const R of Object.values(RR)){const c=(CV(R).find(q=>q.ring)||{}).ring;if(c&&Math.hypot(x-c[0],z-c[1])<=c[2]+R.w*CS/2)return R;}return null;}

// 곡선 조각 목록 (한 길에 곧은 칸 + 곡선 여러 개가 이어질 수 있음) · 예전 저장의 R.curve 도 읽음
const CV=R=>R.curves||(R.curve?[R.curve]:[]);
function CVL(){const L=[];for(const id in RR)for(const c of CV(RR[id]))L.push([RR[id],c]);return L;}
// 이어 깔기 : 새 길의 시작이 같은 종류 길의 끝(또는 시작) 칸 근처면 → 그 길에 붙임 (도로명·번호가 이어짐)
function findContinue(st,type){const s0=st.path[0];let best=null;
  for(const R of Object.values(RR)){if(R.type!==type||!R.path||!R.path.length||CV(R).some(c=>c.ring))continue;
    for(const atEnd of[true,false]){const e=atEnd?R.path[R.path.length-1]:R.path[0],d=Math.abs(e[0]-s0[0])+Math.abs(e[1]-s0[1]);if(d<=R.w&&(!best||d<best.d))best={R,atEnd,d};}}
  return best;}
function extendRoad({R,atEnd},st){const snap={path:R.path.slice(),dirs:R.dirs.slice(),curves:CV(R).slice()},N=st.path.length,L0=R.path.length;
  const BP=bridgeProfile(st.path,st.w);
  const pf=tunnelProfile(st),same=(p,q)=>p[0]===q[0]&&p[1]===q[1];let shift=0,map,nw=N;for(const[k,c]of st.cells)if(!roads.has(k)&&c.idx<nw)nw=c.idx;if(nw>=N)nw=0;   // nw : 처음으로 새 칸이 나오는 자리 (그 앞은 이미 깔린 길과 겹친 부분)
  if(atEnd){const skip=Math.max(nw,same(st.path[0],R.path[L0-1])?1:0);map=n=>Math.max(L0-1,L0-skip+n);R.path=R.path.concat(st.path.slice(skip));R.dirs=R.dirs.concat(st.dirs.slice(skip));}
  else{const rp=st.path.slice().reverse(),rd=st.dirs.slice().reverse(),skip=Math.max(nw,same(rp[N-1],R.path[0])?1:0);shift=N-skip;map=n=>Math.min(shift,N-1-n);
    for(const r of roads.values())if(r.id===R.id)r.idx+=shift;R.path=rp.slice(0,N-skip).concat(R.path);R.dirs=rd.slice(0,N-skip).concat(R.dirs);}
  const nc=st.curves||(st.curve?[st.curve]:null);if(nc){R.curves=CV(R).concat(nc);delete R.curve;}
  const keys=[];for(const[k,c]of st.cells){if(roads.has(k))continue;const r={id:R.id,idx:map(c.idx),dir:c.dir,cw:false};if(nc)r.cv=1;
    if(BP[c.idx]!=null)r.br=BP[c.idx];else if(pf.tn[c.idx])r.tn=pf.e[c.idx]+.14;roads.set(k,r);keys.push(k);}
  return {id:R.id,added:keys.length,ext:{snap,keys,shift}};}

// ════════════════════════════════════════════════════════════════
//  0.7 신호등 : 골목 아닌 길끼리 세 갈래 이상 만나는 곳에 저절로 (자리는 31_roaddraw.js) · 밤 11시~아침 6시 노란불 깜빡
// ════════════════════════════════════════════════════════════════
let SIG=[];const SIGCELL=new Map();let sigPhase='';
const SMAX=1200,sPole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.08,2.6,6).translate(0,1.3,0),M('#3d434c'),SMAX),
  sHead=new THREE.InstancedMesh(new THREE.BoxGeometry(.42,.42,.42).translate(0,2.8,0),new THREE.MeshBasicMaterial({color:'#ffffff'}),SMAX);
sHead.setColorAt(0,new THREE.Color('#ffffff'));   // 색 버퍼는 개수 0 으로 줄이기 전에 만들어야 함
for(const m of[sPole,sHead]){m.count=0;m.frustumCulled=false;scene.add(m);}sPole.castShadow=true;
let MIDR=new Map(),MIDCW=[];
// 신호 : 24분 한 바퀴 (가로 초록 10 · 노랑 2 · 세로 초록 10 · 노랑 2) · 밤엔 노란불 깜빡
const SGT=24;
function sigOf(ax,md){const h=md/60;if(h>=23||h<6)return'blink';const c=md%SGT,H=SGT/2;if(ax==='h')return c<H-2?'g':c<H?'y':'r';return c<H?'r':c<SGT-2?'g':'y';}
const SIGCOL={g:new THREE.Color('#33d17a'),y:new THREE.Color('#ffc23a'),r:new THREE.Color('#ff4a3d'),o:new THREE.Color('#3a3a3a')};
function signalTick(force){if(!SIG.length)return;const md=gameMin%1440,bl=Math.floor(performance.now()/500)%2,ph=sigOf('h',md)+sigOf('v',md)+(sigOf('h',md)==='blink'?bl:'');if(ph===sigPhase&&!force)return;sigPhase=ph;
  for(const S of SIG)for(const[n,ax]of S.poles||[]){const s=sigOf(ax,md);sHead.setColorAt(n,s==='blink'?(bl?SIGCOL.y:SIGCOL.o):SIGCOL[s]);}if(sHead.instanceColor)sHead.instanceColor.needsUpdate=true;}

// ════════════════════════════════════════════════════════════════
//  0.7 모서리 둥글게 : 한 길의 꺾인 칸을 누르면 양쪽 k칸을 곡선으로 바꿈 (도로명·번호는 그대로)
// ════════════════════════════════════════════════════════════════
function bendAt(i,j){for(const R of Object.values(RR)){if(!R.path||CV(R).some(c=>c.ring))continue;const w=R.w;
    for(let n=1;n<R.path.length-1;n++){const[pi,pj]=R.path[n];if(i<pi||j<pj||i>=pi+w||j>=pj+w)continue;const a=R.path[n-1],b=R.path[n+1],d1=[pi-a[0],pj-a[1]],d2=[b[0]-pi,b[1]-pj];
      if(d1[0]!==d2[0]||d1[1]!==d2[1])return{R,n};}}return null;}
function roundCorner(R,n,want=3,quiet=false){const w=R.w,P=R.path,mine=k=>{const r=roads.get(k);return r&&r.id===R.id&&!r.cv&&!r.tn&&!r.br;};
  const other=(i,j)=>{for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=roads.get(key(i+a,j+b));if(q&&q.id!==R.id)return true;}return false;};
  const cellsOf=m=>{const o=[];const[pi,pj]=P[m];for(let a=0;a<w;a++)for(let b=0;b<w;b++)o.push([pi+a,pj+b]);return o;};
  const okEnd=m=>m>=0&&m<P.length&&cellsOf(m).every(([i,j])=>mine(key(i,j))),okIn=m=>okEnd(m)&&cellsOf(m).every(([i,j])=>!other(i,j));   // 끝 칸은 남고 · 사이 칸은 다른 길과 안 닿아야 함
  const dirOf=(m,s)=>{const a=P[m],b=P[m+s];return b?[b[0]-a[0],b[1]-a[1]]:null;};
  let k=0;const d0=dirOf(n,-1),d1=dirOf(n,1);
  while(k<want){const m1=n-(k+1),m2=n+(k+1);if(!okEnd(m1)||!okEnd(m2)||!okIn(n)||!okIn(m1+1)||!okIn(m2-1))break;const e1=dirOf(m1,1),e2=dirOf(m2,-1);   // 양쪽이 곧게 이어진 만큼만
    if(!e1||!e2||e1[0]!==-d0[0]||e1[1]!==-d0[1]||e2[0]!==-d1[0]||e2[1]!==-d1[1])break;k++;}
  if(k<1){if(!quiet)toast('둥글게 할 곧은 길이 모자라요 (꺾인 곳 양쪽이 곧아야 해요)');return false;}
  const ctr=m=>[(P[m][0]+w/2)*CS,(P[m][1]+w/2)*CS],A=ctr(n-k),Bp=ctr(n+k),K=ctr(n),cv={a:A,b:Bp,c:[(A[0]+2*K[0]+Bp[0])/4,(A[1]+2*K[1]+Bp[1])/4]};
  const st=curveCells(cv,w);for(const c of st.cells.values()){const kk=key(c.i,c.j);if(occ.has(kk)&&!roads.has(kk)){if(!quiet)toast('곡선 자리에 건물이 있어요');return false;}const q=roads.get(kk);if(q&&q.id!==R.id){if(!quiet)toast('다른 길과 겹쳐요');return false;}}
  const removed=[];for(let m=n-k+1;m<=n+k-1;m++)for(const[i,j]of cellsOf(m)){const kk=key(i,j);if(roads.has(kk)){removed.push([kk,roads.get(kk)]);roads.delete(kk);}}
  const added=[],L=st.path.length-1||1;for(const c of st.cells.values()){const kk=key(c.i,c.j);if(roads.has(kk))continue;roads.set(kk,{id:R.id,idx:Math.round(n-k+c.idx/L*2*k),dir:c.dir,cw:false,cv:1});added.push(kk);}
  R.curves=CV(R).concat([cv]);delete R.curve;
  undo.push({t:'round',id:R.id,cv,removed,added});bUndo.disabled=false;rebuildRoads();if(!quiet)toast(`모서리를 둥글게 했어요 (${k*20}m)`);return true;}
// 손으로 그리기 : 끈 자국을 다듬어 짧은 곡선 여러 개로 이음 (32_curves.js)
function freeStroke(raw,w){if(raw.length<2)return null;const g=(p)=>({k:'',x:p[0],z:p[1]});return CVT.stroke(CVT.fit(CVT.tidy(raw,g(raw[0]),g(raw[raw.length-1]),w)),w);}

// 0.7 : 길 장식(화단·나무·다리 기둥·난간·터널 입구)을 한 덩어리로 합쳐 그리기 횟수를 줄임
function bakeDeco(deco){deco.updateMatrixWorld(true);const L=[],drop=[];
  deco.traverse(m=>{if(!m.isMesh)return;const mt=m.material;if(Array.isArray(mt)||!mt.isMeshStandardMaterial||mt.map||mt.transparent||mt===roadMatA||mt===roadMatB||mt===roadMatS)return;
    let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrixWorld);const vc=mt.vertexColors&&g.attributes.color;for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal'&&!(vc&&a==='color'))g.deleteAttribute(a);   // 1.0.7 : 색칠된 모형(KayKit 나무)은 제 색 그대로 (흰 나무로 나오던 것)
    if(!vc){const n=g.attributes.position.count,ca=new Float32Array(n*3),c=mt.color;for(let q=0;q<n;q++){ca[q*3]=c.r;ca[q*3+1]=c.g;ca[q*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(ca,3));}L.push(g);drop.push(m);});
  if(!L.length)return;let n=0;for(const g of L)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let at=0;
  for(const g of L){P.set(g.attributes.position.array,at*3);N.set(g.attributes.normal.array,at*3);C.set(g.attributes.color.array,at*3);at+=g.attributes.position.count;g.dispose();}
  for(const m of drop)m.parent.remove(m);const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(P,3));out.setAttribute('normal',new THREE.BufferAttribute(N,3));out.setAttribute('color',new THREE.BufferAttribute(C,3));
  const mesh=new THREE.Mesh(out,VCM);mesh.castShadow=mesh.receiveShadow=true;deco.add(mesh);
  const empty=[];deco.traverse(o=>{if(o!==deco&&o.isGroup&&!o.children.length)empty.push(o);});for(const o of empty)o.parent&&o.parent.remove(o);}

// 0.9 다리 : 길 폭 전체를 한 덩어리로 · 다리 하나는 처음부터 끝까지 같은 높이 · 양 끝 3칸은 땅에서 올라가는 비탈
function bridgeProfile(path,w){const N=path.length,wet=path.map(([i,j])=>{for(let a=0;a<w;a++)for(let b=0;b<w;b++)if(cellBridge(i+a,j+b))return true;return false;}),out=new Array(N).fill(null);
  const gy=n=>{const[i,j]=path[n];return Math.max(groundAt(cx(i)+w*CS/2-CS/2,cz(j)+w*CS/2-CS/2),ground0(cx(i),cz(j))-.4)+.14;};
  for(let n=0;n<N;){if(!wet[n]){n++;continue;}let e=n;while(e+1<N&&wet[e+1])e++;const lo=n>0?ground0(...[cx(path[n-1][0]),cz(path[n-1][1])]):null,hi=e<N-1?ground0(cx(path[e+1][0]),cz(path[e+1][1])):null;
    const deck=Math.max(lo??hi??0,hi??lo??0)+.35;for(let q=n;q<=e;q++)out[q]=deck;
    for(let k=1;k<=3;k++){const t=1-k/4;if(n-k>=0&&!wet[n-k]&&out[n-k]==null)out[n-k]=gy(n-k)+(deck-gy(n-k))*t;if(e+k<N&&!wet[e+k]&&out[e+k]==null)out[e+k]=gy(e+k)+(deck-gy(e+k))*t;}n=e+1;}
  return out;}
// 이미 지은 다리 고치기 (불러올 때 한 번) : 교차로에 걸린 비탈은 땅 높이로
function rebridgeAll(){for(const R of Object.values(RR)){if(!R.path||!R.path.length||CV(R).length)continue;const BP=bridgeProfile(R.path,R.w);
    for(const[k,r]of roads){if(r.id!==R.id||r.tn)continue;const v=BP[r.idx];const[i,j]=k.split(',').map(Number);let other=false;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=roads.get(key(i+a,j+b));if(q&&q.id!==r.id)other=true;}
      if(v!=null&&!(other&&!cellBridge(i,j)))r.br=v;else if(!cellBridge(i,j))delete r.br;}}}

// 0.9.9 : 물가·다리 끝에서 이어 깐 길 → 그 길 전체 다리 높이를 다시 맞춤 (새로 이은 쪽과 예전 비탈이 맞물리게)
{const _as=addStroke;addStroke=function(type,st,opts){const r=_as(type,st,opts);try{if(r&&r.added&&st&&st.cells&&[...st.cells.values()].some(c=>cellBridge(c.i,c.j)||[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const q=roads.get(key(c.i+a,c.j+b));return q&&q.br;}))){rebridgeAll();rebuildRoads();}}catch(e){console.warn(e);}return r;};}
let cvPadMat=null;   // (69_play 가 보는 이름만 남김)
