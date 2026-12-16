// 내 땅 키우기 · 길 · 다리 · 터널 · 가로등 · 도로명판 (9)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  9. 길 : 칸마다 {id(길 번호), idx(시작점에서 몇 번째 칸), dir('h'|'v'), cw(횡단보도)}
// ════════════════════════════════════════════════════════════════
const roads=new Map();             // 칸 → 길 칸
const RR={};let nextRoad=1;        // 길 번호 → {id,name,type,w,path:[[i,j]...],parent}
const occ=new Map();               // 칸 → 건물
const roadGroup=new THREE.Group();scene.add(roadGroup);
const ROADCOL={alley:[.62,.62,.6],street:[.36,.38,.41],blvd:[.31,.33,.36],bridge:[.55,.56,.58]};
function roadY(i,j,x,z){const r=roads.get(key(i,j));if(r&&r.br)return r.br;if(r&&r.tn)return groundAt(x,z)+.14;return Math.max(groundAt(x,z),ground0(x,z)-.4)+.14;}
function cellBridge(i,j){return isWater(cx(i),cz(j))||isWater(cx(i)-.8,cz(j))||isWater(cx(i)+.8,cz(j))||isWater(cx(i),cz(j)-.8)||isWater(cx(i),cz(j)+.8);}
function rebuildRoads(){
  while(roadGroup.children.length){const m=roadGroup.children.pop();m.geometry&&m.geometry.dispose();}
  indexRoads();
  if(!roads.size){for(const m of[lPole,lArm,lBulb,lGlow])m.count=0;refreshAll();return;}
  const P=[],C=[],I=[];let n=0;
  for(const[k,r]of roads){if(r.tn)continue;const[i,j]=k.split(',').map(Number),t=RR[r.id]?RR[r.id].type:'street',c=r.br?ROADCOL.bridge:ROADCOL[t];
    const xs=[i*CS,(i+1)*CS],zs=[j*CS,(j+1)*CS];
    for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){const x=xs[a],z=zs[b];P.push(x,r.br?r.br:Math.max(groundAt(x,z),ground0(x,z)-.4)+.14,z);C.push(...c);}
    I.push(n,n+2,n+1,n,n+3,n+2);n+=4;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;roadGroup.add(m);
  // 횡단보도 · 대로 화단 · 다리 기둥·난간 · 도로명판
  const deco=new THREE.Group();roadGroup.add(deco);
  for(const[k,r]of roads){if(r.tn)continue;const[i,j]=k.split(',').map(Number),x=cx(i),z=cz(j),y=roadY(i,j,x,z)+.02;
    if(r.cw){for(let s=-2;s<=2;s++){const st=new THREE.Mesh(new THREE.BoxGeometry(r.dir==='h'?1.6:.22,.03,r.dir==='h'?.22:1.6),M('#ffffff'));st.position.set(x+(r.dir==='h'?0:s*.38),y,z+(r.dir==='h'?s*.38:0));deco.add(st);}}
    if(r.br){const gy=Math.min(groundAt(x,z),ground0(x,z)-.6);if((i+j)%2===0){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,r.br-gy,.5),M('#9aa0a8'));p.position.set(x,(r.br+gy)/2,z);p.castShadow=true;deco.add(p);}
      for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]])if(!roads.has(key(i+di,j+dj))){const rl=new THREE.Mesh(new THREE.BoxGeometry(dj?CS:.12,.5,di?CS:.12),M('#e8e8e8'));rl.position.set(x+di*.95,r.br+.25,z+dj*.95);deco.add(rl);}}}
  for(const id in RR){const R=RR[id];if(R.type!=='blvd'||!R.path)continue;
    R.path.forEach(([i,j],n)=>{const r0=roads.get(key(i,j));if(!r0||r0.tn)return;const h=R.dirs[n]==='h';const x=h?cx(i):(i+2)*CS,z=h?(j+2)*CS:cz(j);if(!roads.has(key(...cellOf(x+.01,z+.01))))return;
      const y=Math.max(roadY(i,j,x,z),groundAt(x,z)+.14);const md=new THREE.Mesh(new THREE.BoxGeometry(h?CS:.7,.3,h?.7:CS),M('#6fa35a'));md.position.set(x,y+.15,z);deco.add(md);
      if(n%3===0){const t=new THREE.Group();treeAt(t,0,0,.8,'#3f8f3f');t.position.set(x,y+.3,z);deco.add(t);}});}
  // 도로명판 : 길 시작·끝 칸 안 가장자리에 세움 (건물과 안 겹침) · 시작 「1→」 · 끝 「←끝번호」
  for(const id in RR){const R=RR[id];if(!R.name||!R.path||!R.path.length)continue;const w=R.w,L=R.path.length-1;
    for(const end of(L?[0,1]:[0])){const n=end?L:0,[i,j]=R.path[n];const r=roads.get(key(i,j));if(!r||r.id!==R.id||r.tn)continue;
      let d=end?[i-R.path[n-1][0],j-R.path[n-1][1]]:L?[R.path[1][0]-i,R.path[1][1]-j]:(R.dirs[0]==='h'?[1,0]:[0,1]);const h=d[0]!==0,dv=h?d[0]:d[1],o0=h?i:j,o1=h?j:i;
      const along=(end?dv>0:dv<0)?(o0+w)*CS-.3:o0*CS+.3,across=o1*CS+.3,x=h?along:across,z=h?across:along,y=roadY(...cellOf(x,z),x,z)-.12;
      const sw=Math.min(2.4,w*CS-.4),g2=new THREE.Group();cyl(g2,.07,.07,3.3,'#8a96a6',0,1.65,0,6);
      const s=new THREE.Mesh(new THREE.PlaneGeometry(sw,sw/4),new THREE.MeshBasicMaterial({map:roadSignTex(R.name,end?`←${2*L+2}`:'1→'),side:THREE.DoubleSide}));
      s.position.set(h?0:sw/2-.1,3.1,h?sw/2-.1:0);s.rotation.y=h?Math.PI/2:0;g2.add(s);g2.position.set(x,y,z);deco.add(g2);}}
  // 터널 입구 : 열린 칸 → 터널 칸 바뀌는 곳
  for(const id in RR){const R=RR[id];if(!R.path)continue;const w=R.w,tn=R.path.map(p=>{const r=roads.get(key(...p));return!!(r&&r.id===R.id&&r.tn);});
    for(let n=1;n<R.path.length;n++){if(tn[n]===tn[n-1])continue;const o=tn[n]?n-1:n,t=tn[n]?n:n-1,[oi,oj]=R.path[o],dx=R.path[t][0]-oi,dz=R.path[t][1]-oj;
      const bx=(oi+w/2)*CS+dx*w*CS/2,bz=(oj+w/2)*CS+dz*w*CS/2,ox=(oi+w/2)*CS,oz=(oj+w/2)*CS,y=Math.max(groundAt(ox,oz),ground0(ox,oz)-.4)+.1,W2=w*CS;
      const pg=new THREE.Group();
      const mound=new THREE.Mesh(new THREE.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),M('#6d9650'));mound.scale.set(W2/2+3.5,4,5.5);mound.position.set(0,-.2,-5);mound.castShadow=mound.receiveShadow=true;pg.add(mound);   // 입구를 덮는 흙 언덕
      box(pg,.6,2.8,1.4,'#b9b4a6',-(W2/2+.3),1.4,.35);box(pg,.6,2.8,1.4,'#b9b4a6',W2/2+.3,1.4,.35);box(pg,W2+1.8,.8,1.4,'#a8a394',0,3.0,.35);
      const hole=new THREE.Mesh(new THREE.BoxGeometry(W2,2.6,.1),new THREE.MeshBasicMaterial({color:'#121418'}));hole.position.set(0,1.3,.75);pg.add(hole);
      pg.position.set(bx,y,bz);pg.rotation.y=Math.atan2(-dx,-dz);deco.add(pg);}}
  // 가로등 : 길 따라 3칸(60m)마다 양쪽 번갈아 (길 칸 안 가장자리)
  let nl=0;const LQ=new THREE.Quaternion(),LS=new THREE.Vector3(.8,.8,.8),LM=new THREE.Matrix4(),LV=new THREE.Vector3();
  for(const id in RR){const R=RR[id];if(!R.path)continue;const w=R.w;
    R.path.forEach(([i,j],n)=>{if(n%3!==1||nl>=LMAX)return;const h=R.dirs[n]==='h',side=Math.floor(n/3)%2;
      const x=h?cx(i):(side?(i+w)*CS-.2:i*CS+.2),z=h?(side?(j+w)*CS-.2:j*CS+.2):cz(j),cc=cellOf(x,z),r=roads.get(key(...cc));if(!r||r.id!==R.id||r.tn)return;
      const ang=h?(side?Math.PI/2:-Math.PI/2):(side?Math.PI:0),y=roadY(...cc,x,z)-.1;LQ.setFromAxisAngle(UPL,ang);LM.compose(LV.set(x,y,z),LQ,LS);
      lPole.setMatrixAt(nl,LM);lArm.setMatrixAt(nl,LM);lBulb.setMatrixAt(nl,LM);LM.compose(LV.set(x+Math.cos(ang)*.5,y+.2,z-Math.sin(ang)*.5),LQ,LS);lGlow.setMatrixAt(nl,LM);nl++;});}
  for(const m of[lPole,lArm,lBulb,lGlow]){m.count=nl;m.instanceMatrix.needsUpdate=true;}
  refreshAll();}
// 자동 가로등 묶음 (한 번에 그리기)
const LMAX=3000,UPL=new THREE.Vector3(0,1,0),lampBulbM=new THREE.MeshStandardMaterial({color:'#fff7d0',emissive:'#000000'});
const lPole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.08,3,6).translate(0,1.5,0),M('#5a6270'),LMAX),
  lArm=new THREE.InstancedMesh(new THREE.BoxGeometry(.75,.08,.1).translate(.33,2.95,0),M('#5a6270'),LMAX),
  lBulb=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,8,6).translate(.65,2.85,0),lampBulbM,LMAX),
  lGlow=new THREE.InstancedMesh(new THREE.CircleGeometry(2.6,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffcf73',transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),LMAX);
for(const m of[lPole,lArm,lBulb,lGlow]){m.count=0;m.frustumCulled=false;scene.add(m);}lPole.castShadow=true;lGlow.visible=false;lGlow.renderOrder=2;
// 끌어 그리기 : 시작 칸 → 끝 칸 (ㄱ자) · 폭 w 칸
function strokeCells(a,b,w){const path=[],dirs=[];let[i,j]=a;const di=Math.sign(b[0]-a[0]),dj=Math.sign(b[1]-a[1]);
  const hFirst=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]);
  const push=(d)=>{path.push([i,j]);dirs.push(d);};
  if(hFirst){while(i!==b[0]){push('h');i+=di;}push(b[1]!==j?'v':'h');while(j!==b[1]){j+=dj;push('v');}}
  else{while(j!==b[1]){push('v');j+=dj;}push(b[0]!==i?'h':'v');while(i!==b[0]){i+=di;push('h');}}
  // 폭 : 진행 방향 오른쪽으로 넓힘 → 끝까지 같은 쪽
  const cells=new Map();path.forEach(([pi,pj],n)=>{for(let a2=0;a2<w;a2++)for(let b2=0;b2<w;b2++){const k=key(pi+a2,pj+b2);if(!cells.has(k))cells.set(k,{i:pi+a2,j:pj+b2,idx:n,dir:dirs[n]});}});
  return {path,dirs,cells,w};}
const TSLOPE=.4,TDEEP=1.5;   // 한 칸(20m)에 4m까지 오르내림 · 땅속 15m 넘으면 터널
function tunnelProfile(st){if(st.prof)return st.prof;const w=st.w||1,N=st.path.length;
  const h=st.path.map(([i,j])=>{for(let a=0;a<w;a++)for(let b=0;b<w;b++)if(cellBridge(i+a,j+b))return null;return ground0((i+w/2)*CS,(j+w/2)*CS);});
  const e=h.slice();let p=null;for(let n=0;n<N;n++){if(e[n]==null){p=null;continue;}if(p!=null)e[n]=Math.min(e[n],p+TSLOPE);p=e[n];}
  p=null;for(let n=N-1;n>=0;n--){if(e[n]==null){p=null;continue;}if(p!=null)e[n]=Math.min(e[n],p+TSLOPE);p=e[n];}
  const tn=h.map((v,n)=>v!=null&&n>0&&n<N-1&&v-e[n]>TDEEP);
  return st.prof={h,e,tn,len:tn.filter(Boolean).length};}
function checkStroke(st){let bad='';const hs=[],pf=tunnelProfile(st);
  for(const c of st.cells.values()){const x=cx(c.i),z=cz(c.j);
    if(Math.abs(x)>HX-4||Math.abs(z)>HZ-4){bad='지도 끝이에요';break;}
    if(occ.has(key(c.i,c.j))&&!pf.tn[c.idx]){bad='건물이 있어요';break;}
    if(nearDocheong(x,z)){bad='도청 마당이에요';break;}}
  if(!bad)for(let n=1;n<st.path.length;n++){if(pf.h[n]==null||pf.h[n-1]==null||pf.tn[n]||pf.tn[n-1])continue;
    if(Math.abs(pf.h[n]-pf.h[n-1])>1.0){bad='너무 비탈이에요 (절벽)';break;}}
  return bad;}
function addStroke(type,st,opts={}){const id=opts.id||nextRoad++;nextRoad=Math.max(nextRoad,id+1);
  // 다리 높이 : 물 칸은 양쪽 기슭 높이에 맞춤
  const bh=[];let lastLand=null;st.path.forEach(([i,j],n)=>{if(!cellBridge(i,j))lastLand=ground0(cx(i),cz(j));bh[n]=lastLand;});
  let nextLand=null;for(let n=st.path.length-1;n>=0;n--){const[i,j]=st.path[n];if(!cellBridge(i,j))nextLand=ground0(cx(i),cz(j));const a=bh[n],b=nextLand;bh[n]=Math.max(a??b??0,b??a??0);}
  // 다른 길에서 갈라졌는지 (○○로 ○번길 추천용)
  let parent=opts.parent||null;if(!parent){const[i0,j0]=st.path[0];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const r=roads.get(key(i0+a,j0+b));if(r&&r.id!==id){parent={id:r.id,i:i0+a,j:j0+b};break;}}}
  RR[id]={id,name:opts.name||'',type,w:B[type].road,path:st.path,dirs:st.dirs,parent};
  const pf=tunnelProfile(st);let added=0;for(const[k,c]of st.cells){if(roads.has(k))continue;const r={id,idx:c.idx,dir:c.dir,cw:false};if(cellBridge(c.i,c.j))r.br=bh[c.idx]+.9;else if(pf.tn[c.idx])r.tn=pf.e[c.idx]+.14;roads.set(k,r);added++;}
  return {id,added};}
