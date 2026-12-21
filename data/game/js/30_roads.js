// 0.7 : 길 재질은 하나로 같이 씀 → 밤에 가로등 켜지면 길 전체가 은은하게 빛남 (동그란 빛 원판은 없앰)
const roadMatA=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,emissive:'#000000'}),roadMatB=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,emissive:'#000000'});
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
// 0.9.5 : 다리·비탈 칸은 네 모서리 높이를 이어서
function roadY(i,j,x,z){const r=roads.get(key(i,j));if(r&&!r.tn&&(r.br||nearBr(i,j))){const u=Math.max(0,Math.min(1,x/CS-i)),v=Math.max(0,Math.min(1,z/CS-j)),X0=i*CS,Z0=j*CS;
    return (brY(X0,Z0)*(1-u)+brY(X0+CS,Z0)*u)*(1-v)+(brY(X0,Z0+CS)*(1-u)+brY(X0+CS,Z0+CS)*u)*v;}if(r&&r.tn)return groundAt(x,z)+.14;return Math.max(groundAt(x,z),ground0(x,z)-.4)+.14;}
// 0.9.5 : 다리·비탈 높이를 칸 모서리에서 이웃 칸과 평균 → 칸마다 턱이 지던 것 없이 매끈하게 맞물림
function nearBr(i,j){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=roads.get(key(i+a,j+b));if(q&&q.br)return true;}return false;}
function gY(x,z){return Math.max(groundAt(x,z),ground0(x,z)-.4)+.14;}
function brY(x,z){const s=new Set(),L=[];for(const[a,b]of[[-.02,-.02],[.02,-.02],[-.02,.02],[.02,.02]]){const[i,j]=cellOf(x+a,z+b),k=key(i,j);if(s.has(k))continue;s.add(k);const q=roads.get(k);if(q&&!q.tn)L.push(q);}
  if(!L.some(q=>q.br))return gY(x,z);let t=0;for(const q of L)t+=q.br||gY(x,z);return t/L.length;}
function cellBridge(i,j){return isWater(cx(i),cz(j))||isWater(cx(i)-.8,cz(j))||isWater(cx(i)+.8,cz(j))||isWater(cx(i),cz(j)-.8)||isWater(cx(i),cz(j)+.8);}
// 1.0.3 : 회전교차로 가운데 섬 안으로 지나가는 곧은 길 칸 = 그리지도 · 다니지도 않음 (섬은 풀밭 그대로)
let ISL=new Set();function islandCells(){ISL=new Set();for(const R of Object.values(RR))for(const c of CV(R)){if(!c.ring)continue;const[x,z,r]=c.ring,rin=r-R.w*CS/2-.3;
    for(const[k,q]of roads){if(q.id===R.id)continue;const[i,j]=k.split(',').map(Number);if(Math.hypot(cx(i)-x,cz(j)-z)<rin)ISL.add(k);}}}
function rebuildRoads(){islandCells();growSignUsed.clear();
  while(roadGroup.children.length){const m=roadGroup.children.pop();m.geometry&&m.geometry.dispose();}
  indexRoads();
  if(!roads.size){for(const m of[lPole,lArm,lBulb,lGlow])m.count=0;refreshAll();return;}
  const P=[],C=[],I=[];let n=0;
  for(const[k,r]of roads){if(r.tn)continue;const[i,j]=k.split(',').map(Number);if(r.cv&&!(isJoin(i,j,r)&&cvNear(i,j,r)))continue;if(ISL.has(k))continue;const t=RR[r.id]?RR[r.id].type:'street',c=ROADCOL[t];   // 곡선 칸(cv)은 띠로 그림 · 다른 길과 만나는 칸만 네모로 채움
    const xs=[i*CS,(i+1)*CS],zs=[j*CS,(j+1)*CS];
    for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){const x=xs[a],z=zs[b];P.push(x,brY(x,z),z);C.push(...c);}
    I.push(n,n+2,n+1,n,n+3,n+2);n+=4;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,roadMatA);m.receiveShadow=true;roadGroup.add(m);
  // 0.7 인도 : 길 칸 가장자리 중 바깥(길 아닌 쪽)에 연회색 띠 · 꺾인 안쪽 모서리도 채움
  {const SP=[],SC=[],SI=[];let sn=0;const SW=SIDEW,yAt=(r,x,z)=>brY(x,z)+.11;
    const quad=(r,x0,z0,x1,z1)=>{for(const[x,z]of[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){SP.push(x,yAt(r,x,z),z);SC.push(...SIDECOL);}SI.push(sn,sn+2,sn+1,sn,sn+3,sn+2);sn+=4;};
    const isR=(i,j)=>{const k=key(i,j),q=roads.get(k);return!!q&&!q.tn&&!ISL.has(k);};
    for(const[k,r]of roads){if(r.tn)continue;const[i,j]=k.split(',').map(Number);if(r.cv)continue;if(ISL.has(k))continue;const X0=i*CS,X1=X0+CS,Z0=j*CS,Z1=Z0+CS;
      if(!isR(i-1,j))quad(r,X0,Z0,X0+SW,Z1);if(!isR(i+1,j))quad(r,X1-SW,Z0,X1,Z1);if(!isR(i,j-1))quad(r,X0,Z0,X1,Z0+SW);if(!isR(i,j+1))quad(r,X0,Z1-SW,X1,Z1);
      for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])if(isR(i+a,j)&&isR(i,j+b)&&!isR(i+a,j+b)){const x0=a<0?X0:X1-SW,z0=b<0?Z0:Z1-SW;quad(r,x0,z0,x0+SW,z0+SW);}}
    if(sn){const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(SP,3));g2.setAttribute('color',new THREE.Float32BufferAttribute(SC,3));g2.setIndex(SI);g2.computeVertexNormals();
      const sm=new THREE.Mesh(g2,roadMatA);sm.receiveShadow=true;roadGroup.add(sm);}}
  // 횡단보도 · 대로 화단 · 다리 기둥·난간 · 도로명판
  const deco=new THREE.Group();roadGroup.add(deco);
  for(const[k,r]of roads){if(r.tn)continue;const[i,j]=k.split(',').map(Number),x=cx(i),z=cz(j),y=roadY(i,j,x,z)+.02;
    if(r.cw&&r.cv){const ch=cvChains(r.id);let best=null;for(const L of ch){const pr=projL(L,x,z);if(pr&&(!best||pr.d<best.d))best={pr,L};}   // 1.0.9 : 굽은 길 횡단보도는 길 방향에 맞춰 돌림
      if(best){const L=best.L,k=Math.max(0,Math.min(L.length-2,Math.floor(best.pr.u))),ux=L[k+1][0]-L[k][0],uz=L[k+1][1]-L[k][1],R0=RR[r.id],hw0=R0?R0.w*CS/2-.25:.8,cw=new THREE.Group();
        for(let s=-3;s<=3;s++){const st=new THREE.Mesh(new THREE.BoxGeometry(.22,.03,1.1),M('#ffffff'));st.position.set(s*hw0/3.4,0,0);cw.add(st);}cw.position.set(best.pr.x,y,best.pr.z);cw.rotation.y=Math.atan2(ux,uz);deco.add(cw);}}
    else if(r.cw){for(let s=-2;s<=2;s++){const st=new THREE.Mesh(new THREE.BoxGeometry(r.dir==='h'?1.6:.22,.03,r.dir==='h'?.22:1.6),M('#ffffff'));st.position.set(x+(r.dir==='h'?0:s*.38),y,z+(r.dir==='h'?s*.38:0));deco.add(st);}}
    if(r.br&&cellBridge(i,j)){const gy=Math.min(groundAt(x,z),ground0(x,z)-.6);if((i+j)%2===0){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,r.br-gy,.5),M('#9aa0a8'));p.position.set(x,(r.br+gy)/2,z);p.castShadow=true;deco.add(p);}
      if(!r.cv)for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]])if(!roads.has(key(i+di,j+dj))){const rl=new THREE.Mesh(new THREE.BoxGeometry(dj?CS:.12,.5,di?CS:.12),M('#e8e8e8'));rl.position.set(x+di*.95,brY(x+di*.95,z+dj*.95)+.25,z+dj*.95);deco.add(rl);}}}
  // 곡선길 · 회전교차로 : 칸 대신 매끈한 띠로 그림 (허문 칸·터널 칸은 비움)
  for(const[R,cvv]of CVL()){const pts=curvePts(cvv),hw=R.w*CS/2,ok=s=>{const kk=key(...cellOf(pts[s][0],pts[s][1])),c=roads.get(kk);return!!c&&!c.tn&&!ISL.has(kk);};
    const mouth=(s,sd)=>{const p=pts[s],q=pts[Math.min(pts.length-1,s+1)],o=pts[Math.max(0,s-1)];let tx=q[0]-o[0],tz=q[1]-o[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
        for(const e of[.6,1.4]){const h=sd*(hw+e),c=roads.get(key(...cellOf(p[0]-tz*h,p[1]+tx*h)));if(c&&c.id!==R.id&&!c.tn&&!ISL.has(key(...cellOf(p[0]-tz*h,p[1]+tx*h))))return true;}return false;};   // 1.0.3 : 다른 길이 들어오는 입구
    // 1.0.9 : 갈림목(다른 길·같은 길의 꺾인 조각과 겹치는 곳)은 인도·화단·나무를 빼고, 길 밑에 바닥 판을 깔아 쐐기 모양 틈을 메움
    const jn=cvJunction(R,cvv,pts,hw),sw=jn.sw,endN=s=>!cvv.ring&&(s<5||s>pts.length-6),okS=s=>ok(s)&&!jn[s],okW=s=>ok(s)&&!sw[s];
    const cdy=R.type==='blvd'?.036:R.type==='alley'?.02:.028;   // 길 종류마다 높이를 살짝 달리해 겹친 곳이 깜빡이지(톱니) 않게
    ribbon(pts,hw,ROADCOL[R.type]||ROADCOL.street,cdy,ok,true);cvPad(pts,hw,ROADCOL[R.type]||ROADCOL.street,ok,jn,!cvv.ring,cdy-.008);
    band(pts,hw-SIDEW,hw,SIDECOL,.11,s=>okW(s)&&!mouth(s,1));if(!cvv.ring)band(pts,-hw,-hw+SIDEW,SIDECOL,.11,s=>okW(s)&&!mouth(s,-1));
    if(R.type==='blvd'){ribbon(pts,.35,[.44,.64,.35],.3,s=>okS(s)&&!endN(s),false);for(let s=6;s<pts.length;s+=12)if(okS(s)&&!endN(s)){const t=new THREE.Group();treeAt(t,0,0,.8,'#3f8f3f',R.id);t.userData.med=1;t.position.set(pts[s][0],roadY(...cellOf(pts[s][0],pts[s][1]),pts[s][0],pts[s][1])+.3,pts[s][1]);deco.add(t);}}
    if(cvv.ring){const[x,z,r]=cvv.ring,isl=new THREE.Mesh(new THREE.CylinderGeometry(r-hw-.15,r-hw,.35,32),M('#6fa35a'));isl.position.set(x,groundAt(x,z)+.18,z);isl.receiveShadow=true;deco.add(isl);
      const t=new THREE.Group();treeAt(t,0,0,1.3,'#3f8f3f',R.id);t.userData.med=1;t.position.set(x,groundAt(x,z)+.35,z);deco.add(t);}}
  for(const id in RR){const R=RR[id];if(R.type!=='blvd'||!R.path)continue;
    R.path.forEach(([i,j],n)=>{const r0=roads.get(key(i,j));if(!r0||r0.tn||r0.cv||n<1||n>=R.path.length-1||R.dirs[n-1]!==R.dirs[n]||R.dirs[n+1]!==R.dirs[n])return;for(let a=-1;a<=R.w;a++)for(let b=-1;b<=R.w;b++){const q=roads.get(key(i+a,j+b));if(q&&q.id!==R.id&&!q.tn)return;}const h=R.dirs[n]==='h';const x=h?cx(i):(i+2)*CS,z=h?(j+2)*CS:cz(j);if(!roads.has(key(...cellOf(x+.01,z+.01))))return;
      const y=Math.max(roadY(i,j,x,z),groundAt(x,z)+.14);const md=new THREE.Mesh(new THREE.BoxGeometry(h?CS:.7,.3,h?.7:CS),M('#6fa35a'));md.position.set(x,y+.15,z);md.userData.med=1;deco.add(md);
      if(n%3===0){const t=new THREE.Group();treeAt(t,0,0,.8,'#3f8f3f',R.id);t.position.set(x,y+.3,z);t.userData.med=1;deco.add(t);}});}
  // 도로명판 : 길 시작·끝 칸 안 가장자리에 세움 (건물과 안 겹침) · 시작 「1→」 · 끝 「←끝번호」
  for(const id in RR){const R=RR[id],RG=CV(R).find(c=>c.ring);if(!R.name||!RG)continue;const pts=curvePts(RG),hw=R.w*CS/2,L=R.path.length-1;   // 곡선길 명판 : 시작·끝 가장자리
    for(const end of[0]){const s=end?pts.length-1:0,p=pts[s],q=pts[end?s-1:1];let tx=(q[0]-p[0])*(end?-1:1),tz=(q[1]-p[1])*(end?-1:1);const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
      const c=roads.get(key(...cellOf(p[0],p[1])));if(!c||c.tn)continue;const nx=-tz,nz=tx,x=p[0]+nx*(hw-.3),z=p[1]+nz*(hw-.3),sw=Math.min(3.3,Math.max(2.4,2*hw-.4)),g2=new THREE.Group();
      cyl(g2,.09,.09,3.29,'#8a96a6',0,1.645,0,6);const sg=new THREE.Mesh(new THREE.PlaneGeometry(sw,sw/4),new THREE.MeshBasicMaterial({map:roadSignTex(R.name,'R',1,2*L+2),side:THREE.DoubleSide,alphaTest:.5}));
      sg.position.set(-nx*(sw/2-.1),3.7,-nz*(sw/2-.1));sg.rotation.y=Math.atan2(tx,tz);g2.add(sg);g2.position.set(x,roadY(...cellOf(x,z),x,z)-.12,z);if(growSignSafe(x,z,R.id))deco.add(g2);}}
  for(const id in RR){const R=RR[id];if(!R.name||!R.path||!R.path.length||CV(R).some(c=>c.ring))continue;const w=R.w,L=R.path.length-1;
    // 0.9 : 길 시작·끝 = 한 방향용 (시작 「1→끝번호」 · 끝 「1←끝번호」) · 중간 교차로 = 양방향용 (왼쪽 직전 번호 · 오른쪽 직후 번호) · 판은 길과 나란히, 앞뒤 두 장
    const NE=2*L+2,spots=[[0,'s'],[L,'e']];if(!L)spots.pop();
    let lastJ=-99;for(let n=3;n<L-2;n++){if(n-lastJ<8)continue;const[pi,pj]=R.path[n];let J=false;for(let a=-1;a<=w&&!J;a++)for(let c=-1;c<=w&&!J;c++){if(a>=0&&a<w&&c>=0&&c<w)continue;const q=roads.get(key(pi+a,pj+c));if(q&&q.id!==R.id&&!q.tn)J=true;}if(J){spots.push([n,'m']);lastJ=n;}}
    for(const[n,kind]of spots){const[i,j]=R.path[n];const r=roads.get(key(i,j));if(!r||r.id!==R.id||r.tn||ISL.has(key(i,j)))continue;
      const nb=R.path[n+1]||R.path[n],pb=R.path[n-1]||R.path[n];let d=[nb[0]-pb[0],nb[1]-pb[1]];if(!d[0]&&!d[1])d=R.dirs[0]==='h'?[1,0]:[0,1];const h=Math.abs(d[0])>=Math.abs(d[1]),dv=Math.sign(h?d[0]:d[1])||1,o0=h?i:j,o1=h?j:i;
      const along=kind==='e'?(dv>0?(o0+w)*CS-.3:o0*CS+.3):kind==='s'?(dv>0?o0*CS+.3:(o0+w)*CS-.3):(o0+w/2)*CS,across=o1*CS+.3,x=h?along:across,z=h?across:along,y=roadY(...cellOf(x,z),x,z)-.12;
      const sw=Math.min(3.3,Math.max(2.4,w*CS-.4)),g2=new THREE.Group();cyl(g2,.09,.09,3.29,'#8a96a6',0,1.645,0,6);const no=2*n+2;
      for(let side=0;side<2;side++){const rightDir=side?-1:1;let tex;   // 판 오른쪽이 가리키는 쪽 (앞 = 축 +쪽 · 뒤 = 반대)
        if(kind==='m')tex=rightDir===dv?roadSignTex(R.name,'B',no-2,no+2):roadSignTex(R.name,'B',no+2,no-2);
        else{const target=kind==='s'?dv:-dv,kd=target===rightDir?'R':'L';tex=kind==='s'?roadSignTex(R.name,kd,1,NE):roadSignTex(R.name,kd,NE,1);}
        const pl=new THREE.Mesh(new THREE.PlaneGeometry(sw,sw/4),new THREE.MeshBasicMaterial({map:tex,alphaTest:.5}));pl.rotation.y=(h?0:-Math.PI/2)+(side?Math.PI:0);pl.position.set(Math.sin(pl.rotation.y)*.105,3.7,Math.cos(pl.rotation.y)*.105);g2.add(pl);}
      const alt=growSignSite(R,n,h);if(alt){g2.position.set(alt.x,roadY(...cellOf(alt.x,alt.z),alt.x,alt.z)+.10,alt.z);deco.add(g2);}}}
  // 터널 입구 : 열린 칸 → 터널 칸 바뀌는 곳
  for(const id in RR){const R=RR[id];if(!R.path)continue;const w=CV(R).length?1:R.w,tn=R.path.map(p=>{const r=roads.get(key(...p));return!!(r&&r.id===R.id&&r.tn);});
    for(let n=1;n<R.path.length;n++){if(tn[n]===tn[n-1])continue;const o=tn[n]?n-1:n,t=tn[n]?n:n-1,[oi,oj]=R.path[o],dx=R.path[t][0]-oi,dz=R.path[t][1]-oj;
      const bx=(oi+w/2)*CS+dx*w*CS/2,bz=(oj+w/2)*CS+dz*w*CS/2,ox=(oi+w/2)*CS,oz=(oj+w/2)*CS,y=Math.max(groundAt(ox,oz),ground0(ox,oz)-.4)+.1,W2=R.w*CS;
      const pg=new THREE.Group();
      const mound=new THREE.Mesh(new THREE.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),M('#6d9650'));mound.scale.set(W2/2+3.5,4,5.5);mound.position.set(0,-.2,-5);mound.castShadow=mound.receiveShadow=true;pg.add(mound);   // 입구를 덮는 흙 언덕
      box(pg,.6,2.8,1.4,'#b9b4a6',-(W2/2+.3),1.4,.35);box(pg,.6,2.8,1.4,'#b9b4a6',W2/2+.3,1.4,.35);box(pg,W2+1.8,.8,1.4,'#a8a394',0,3.0,.35);
      const hole=new THREE.Mesh(new THREE.BoxGeometry(W2,2.6,.1),new THREE.MeshBasicMaterial({color:'#121418'}));hole.position.set(0,1.3,.75);pg.add(hole);
      pg.position.set(bx,y,bz);pg.rotation.y=Math.atan2(-dx,-dz);deco.add(pg);}}
  // 가로등 : 길 따라 3칸(60m)마다 양쪽 번갈아 (길 칸 안 가장자리)
  let nl=0;const GS=new THREE.Vector3(),LQ=new THREE.Quaternion(),LS=new THREE.Vector3(.8,.8,.8),LM=new THREE.Matrix4(),LV=new THREE.Vector3();
  for(const[R,cvv]of CVL()){const pts=curvePts(cvv),hw=R.w*CS/2;   // 곡선길 가로등 : 약 60m 마다 양쪽 번갈아
    for(let s=6,q=0;s<pts.length-3&&nl<LMAX;s+=12,q++){const p=pts[s],a=pts[s-1],b=pts[s+1];let tx=b[0]-a[0],tz=b[1]-a[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;const sd=q%2?1:-1,nx=-tz*sd,nz=tx*sd;
      const x=p[0]+nx*(hw-.1),z=p[1]+nz*(hw-.1),cc=cellOf(x,z),r=roads.get(key(...cc));if(!r||r.tn)continue;const ang=Math.atan2(nz,-nx),y=roadY(...cc,x,z)-.1;
      LQ.setFromAxisAngle(UPL,ang);LM.compose(LV.set(x,y,z),LQ,LS);lPole.setMatrixAt(nl,LM);lArm.setMatrixAt(nl,LM);lBulb.setMatrixAt(nl,LM);GS.set(Math.max(.34,Math.min(1.15,R.w*.44)),1,1);if(r.br||Math.abs(groundAt(x+tx*4,z+tz*4)-groundAt(x-tx*4,z-tz*4))>.18)GS.set(0,0,0);LM.compose(LV.set(x-nx*Math.min(hw*.8,1.4),y+.20,z-nz*Math.min(hw*.8,1.4)),LQ,GS);lGlow.setMatrixAt(nl,LM);nl++;}}
  const nearB=(i,j)=>{for(let a=-5;a<=5;a+=2)for(let b=-5;b<=5;b+=2)if(occ.has(key(i+a,j+b)))return true;return false;};   // 바깥길은 마을 근처에만 가로등
  for(const id in RR){const R=RR[id];if(!R.path)continue;const w=R.w;
    R.path.forEach(([i,j],n)=>{if(n%3!==1||nl>=LMAX)return;if(R.gate&&!nearB(i,j))return;const h=R.dirs[n]==='h',side=Math.floor(n/3)%2;
      const x=h?cx(i):(side?(i+w)*CS-.1:i*CS+.1),z=h?(side?(j+w)*CS-.1:j*CS+.1):cz(j),cc=cellOf(x,z),r=roads.get(key(...cc));if(!r||r.id!==R.id||r.tn||r.cv)return;
      const ang=h?(side?Math.PI/2:-Math.PI/2):(side?Math.PI:0),y=roadY(...cc,x,z)-.1;LQ.setFromAxisAngle(UPL,ang);LM.compose(LV.set(x,y,z),LQ,LS);
      lPole.setMatrixAt(nl,LM);lArm.setMatrixAt(nl,LM);lBulb.setMatrixAt(nl,LM);GS.set(Math.max(.34,Math.min(1.15,w*.44)),1,1);if(r.br||Math.abs(groundAt(x+(h?4:0),z+(h?0:4))-groundAt(x-(h?4:0),z-(h?0:4)))>.18)GS.set(0,0,0);const gd=Math.min(w*.8,1.4);LM.compose(LV.set(x+Math.cos(ang)*gd,y+.20,z-Math.sin(ang)*gd),LQ,GS);lGlow.setMatrixAt(nl,LM);nl++;});}
  for(const m of[lPole,lArm,lBulb,lGlow]){m.count=nl;m.instanceMatrix.needsUpdate=true;}
  gateDeco(deco);buildSignals(deco);growRoadFinish();bakeDeco(deco);refreshAll();}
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
function strokeCells(a,b,w){const path=[],dirs=[];let[i,j]=a;const di=Math.sign(b[0]-a[0]),dj=Math.sign(b[1]-a[1]);
  const hFirst=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]);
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
    if(nearDocheong(x,z)){bad='도청 마당이에요';break;}}
  if(!bad)for(let n=1;n<st.path.length;n++){if(pf.h[n]==null||pf.h[n-1]==null||pf.tn[n]||pf.tn[n-1])continue;
    if(Math.abs(pf.h[n]-pf.h[n-1])>1.0){bad='너무 비탈이에요 (절벽)';break;}}
  return bad;}
function addStroke(type,st,opts={}){if(!opts.id&&!opts.noJoin&&!st.curves&&!(st.curve&&st.curve.ring)){const cj=findContinue(st,type);if(cj)return extendRoad(cj,st);}   // 길 끝에서 이어 깔면 같은 길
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
// 0.9.1 : 곡선길 끝이 다른 길 바로 앞에서 멈추면 (칸은 이어졌는데 그림만 비는 틈) → 그 길 가장자리까지 띠를 늘림
function extendEnds(pts,R){if(!pts||pts.length<2||pts.ring)return pts;const out=pts.slice(),hw=R.w*CS/2,mx=hw+CS*1.5;
  for(const end of[0,1]){const p=end?out[out.length-1]:out[0],q=end?out[out.length-2]:out[1];let tx=p[0]-q[0],tz=p[1]-q[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
    let hit=-1;for(let d=.4;d<=mx;d+=.4){const r=roads.get(key(...cellOf(p[0]+tx*d,p[1]+tz*d)));if(!r)break;if(r.id!==R.id&&!r.tn){hit=d;break;}}
    if(hit<0)continue;const add=[];for(let d=.5;d<hit+.6;d+=.5)add.push([p[0]+tx*Math.min(d,hit+.5),p[1]+tz*Math.min(d,hit+.5)]);
    if(end)out.push(...add);else out.unshift(...add.reverse());}
  return out;}
function curvePts(cv){const out=[];
  if(cv.ring){const[x,z,r]=cv.ring,n=Math.max(24,Math.ceil(2*Math.PI*r/.5));for(let k=0;k<=n;k++){const a=k/n*Math.PI*2;out.push([x+Math.cos(a)*r,z+Math.sin(a)*r]);}return out;}
  const{a,c,b}=cv,p1=[2*c[0]-(a[0]+b[0])/2,2*c[1]-(a[1]+b[1])/2];let L=0,pv=a;for(let k=1;k<=24;k++){const q=bez(a,p1,b,k/24);L+=Math.hypot(q[0]-pv[0],q[1]-pv[1]);pv=q;}
  const n=Math.max(2,Math.ceil(L/.5));for(let k=0;k<=n;k++)out.push(bez(a,p1,b,k/n));return out;}   // 0.5 단위(5m) 마다 한 점
function curveCells(cv,w){const pts=curvePts(cv),hw=w*CS/2,path=[],dirs=[],cells=new Map(),sIdx=[];let last=null;
  for(const p of pts){const c=cellOf(p[0],p[1]);if(last&&c[0]===last[0]&&c[1]===last[1]){sIdx.push(path.length-1);continue;}
    if(last&&c[0]!==last[0]&&c[1]!==last[1])path.push([c[0],last[1]]);   // 대각선으로 건너뛰면 사이 칸을 넣어 이어지게
    path.push(c);last=c;sIdx.push(path.length-1);}
  path.forEach((c,n)=>{const q=path[Math.min(path.length-1,n+1)],o=path[Math.max(0,n-1)];dirs.push(Math.abs(q[0]-o[0])>=Math.abs(q[1]-o[1])?'h':'v');});
  const RA=Math.ceil(hw/CS)+1,lim=Math.max(hw,1.05);
  pts.forEach((p,s)=>{const[ci,cj]=cellOf(p[0],p[1]);for(let a=-RA;a<=RA;a++)for(let b=-RA;b<=RA;b++){const i=ci+a,j=cj+b,k=key(i,j);if(cells.has(k))continue;
    if(Math.hypot(cx(i)-p[0],cz(j)-p[1])<=lim)cells.set(k,{i,j,idx:sIdx[s],dir:dirs[sIdx[s]]});}});
  path.forEach((c,n)=>{const k=key(...c);if(!cells.has(k))cells.set(k,{i:c[0],j:c[1],idx:n,dir:dirs[n]});});
  return {path,dirs,cells,w,pw:1,curve:cv,pts};}
// 띠 그리기 : 점 줄을 따라 폭 hw 의 매끈한 길 (다리 칸이면 다리 높이)
function ribbon(pts,hw,col,dy,ok,isRoad){const P=[],C=[],I=[];
  for(let s=0;s<pts.length;s++){const p=pts[s],q=pts[Math.min(pts.length-1,s+1)],o=pts[Math.max(0,s-1)];let tx=q[0]-o[0],tz=q[1]-o[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
    const cell=roads.get(key(...cellOf(p[0],p[1]))),yb=cell&&cell.br?cell.br:null;
    for(const sd of[-1,1]){const x=p[0]-tz*hw*sd,z=p[1]+tx*hw*sd;P.push(x,(yb!=null?yb:Math.max(groundAt(x,z),ground0(x,z)-.4)+.14)+dy,z);C.push(...(col));}
    if(s>0&&ok(s)&&ok(s-1)){const a=2*(s-1);I.push(a,a+2,a+1,a+1,a+2,a+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,roadMatB);m.receiveShadow=true;roadGroup.add(m);}

// 0.7 인도 띠 (곡선길 가장자리) : 가운데선에서 h0~h1 만큼 떨어진 띠
const SIDEW=.42,SIDECOL=[.76,.69,.58];
function band(pts,h0,h1,col,dy,ok){const P=[],C=[],I=[];
  for(let s=0;s<pts.length;s++){const p=pts[s],q=pts[Math.min(pts.length-1,s+1)],o=pts[Math.max(0,s-1)];let tx=q[0]-o[0],tz=q[1]-o[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
    const cell=roads.get(key(...cellOf(p[0],p[1]))),yb=cell&&cell.br?cell.br:null;
    for(const h of[h0,h1]){const x=p[0]-tz*h,z=p[1]+tx*h;P.push(x,(yb!=null?yb:Math.max(groundAt(x,z),ground0(x,z)-.4)+.14)+dy,z);C.push(...col);}
    if(s>0&&ok(s)&&ok(s-1)){const a=2*(s-1);I.push(a,a+2,a+1,a+1,a+2,a+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,roadMatB);m.receiveShadow=true;roadGroup.add(m);}
// 이음 칸 : 곡선 칸 중 다른 길(곧은 길이나 다른 곡선)과 맞닿은 칸 → 네모로 채워 틈이 안 보이게
// 1.0.3 : 굽은 길이 다른 길과 만나는 칸 중 곡선 띠 폭 안에 드는 칸만 네모로 채움 (띠 밖으로 삐죽 나온 네모가 덕지덕지 붙어 보이던 것)
function cvNear(i,j,r){const R=RR[r.id];if(!R||typeof cvChains!=='function')return true;const hw=R.w*CS/2;for(const L of cvChains(r.id)){const p=projL(L,cx(i),cz(j));if(p&&p.d<=hw+.35)return true;}return false;}
function isJoin(i,j,r){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=roads.get(key(i+a,j+b));if(n&&!n.tn&&(!n.cv||n.id!==r.id))return true;}return false;}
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
  const pf=tunnelProfile(st),same=(p,q)=>p[0]===q[0]&&p[1]===q[1];let shift=0,map;
  if(atEnd){const skip=same(st.path[0],R.path[L0-1])?1:0;map=n=>Math.max(L0-1,L0-skip+n);R.path=R.path.concat(st.path.slice(skip));R.dirs=R.dirs.concat(st.dirs.slice(skip));}
  else{const rp=st.path.slice().reverse(),rd=st.dirs.slice().reverse(),skip=same(rp[N-1],R.path[0])?1:0;shift=N-skip;map=n=>Math.min(shift,N-1-n);
    for(const r of roads.values())if(r.id===R.id)r.idx+=shift;R.path=rp.slice(0,N-skip).concat(R.path);R.dirs=rd.slice(0,N-skip).concat(R.dirs);}
  if(st.curve){R.curves=CV(R).concat([st.curve]);delete R.curve;}
  const keys=[];for(const[k,c]of st.cells){if(roads.has(k))continue;const r={id:R.id,idx:map(c.idx),dir:c.dir,cw:false};if(st.curve)r.cv=1;
    if(BP[c.idx]!=null)r.br=BP[c.idx];else if(pf.tn[c.idx])r.tn=pf.e[c.idx]+.14;roads.set(k,r);keys.push(k);}
  return {id:R.id,added:keys.length,ext:{snap,keys,shift}};}

// ════════════════════════════════════════════════════════════════
//  0.7 신호등 : 골목 아닌 길끼리 세 갈래 이상 만나는 곳에 저절로 · 횡단보도 줄무늬 · 밤 11시~아침 6시 노란불 깜빡
// ════════════════════════════════════════════════════════════════
let SIG=[];const SIGCELL=new Map();let sigPhase='';
const SMAX=1200,sPole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.08,2.6,6).translate(0,1.3,0),M('#3d434c'),SMAX),
  sHead=new THREE.InstancedMesh(new THREE.BoxGeometry(.42,.42,.42).translate(0,2.8,0),new THREE.MeshBasicMaterial({color:'#ffffff'}),SMAX);
sHead.setColorAt(0,new THREE.Color('#ffffff'));   // 색 버퍼는 개수 0 으로 줄이기 전에 만들어야 함
for(const m of[sPole,sHead]){m.count=0;m.frustumCulled=false;scene.add(m);}sPole.castShadow=true;
let MIDR=new Map(),MIDCW=[];
function buildSignals(deco){SIG=[];SIGCELL.clear();sigPhase='';const typ=r=>RR[r.id]?RR[r.id].type:'street',ok=r=>r&&!r.tn&&!r.cv&&!r.br;   // 0.9 : 모든 교차로에 횡단보도 · 신호등은 골목 아닌 길끼리만
  const cand=new Set();for(const[k,r]of roads){if(!ok(r)||ISL.has(k))continue;const[i,j]=k.split(',').map(Number);
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=roads.get(key(i+a,j+b));if(ok(n)&&n.id!==r.id){cand.add(k);break;}}}
  const seen=new Set();
  for(const k0 of cand){if(seen.has(k0))continue;const cells=[],st=[k0];seen.add(k0);
    while(st.length){const k=st.pop();cells.push(k);const[i,j]=k.split(',').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const kk=key(i+a,j+b);if(cand.has(kk)&&!seen.has(kk)){seen.add(kk);st.push(kk);}}}
    if(cells.length>16)continue;const set=new Set(cells);let i0=1e9,i1=-1e9,j0=1e9,j1=-1e9;for(const k of cells){const[i,j]=k.split(',').map(Number);i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j);}
    const app=[],sides=new Set();for(const k of cells){const[i,j]=k.split(',').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const kk=key(i+a,j+b),n=roads.get(kk);if(!n||n.tn||set.has(kk))continue;
      const sd=i+a<i0?'W':i+a>i1?'E':j+b<j0?'N':j+b>j1?'S':null;if(!sd)continue;sides.add(sd);app.push([i+a,j+b,sd]);}}
    if(sides.size<3)continue;const ids=new Set(cells.map(k=>roads.get(k).id));for(const[i,j]of app){const q=roads.get(key(i,j));if(q)ids.add(q.id);}
    const sig=[...ids].every(id=>RR[id]&&RR[id].type!=='alley');const S={cells:set,i0,i1,j0,j1,app,n:SIG.length,sig};SIG.push(S);if(sig)for(const k of cells)SIGCELL.set(k,S);}
  // 기둥 4개 (모퉁이) + 횡단보도
  let np=0;const Q=new THREE.Quaternion(),Sv=new THREE.Vector3(1,1,1),Mx=new THREE.Matrix4(),V=new THREE.Vector3();const ZP=[],ZC=[],ZI=[];let zn=0;
  const zq=(x0,z0,x1,z1,y)=>{for(const[x,z]of[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){const[ci,cj]=cellOf(x,z);ZP.push(x,nearBr(ci,cj)?roadY(ci,cj,x,z)+.06:y,z);ZC.push(.95,.95,.95);}ZI.push(zn,zn+2,zn+1,zn,zn+3,zn+2);zn+=4;};
  for(const S of SIG){const X0=S.i0*CS+.25,X1=(S.i1+1)*CS-.25,Z0=S.j0*CS+.25,Z1=(S.j1+1)*CS-.25;S.poles=[];
    [[X0,Z0,'v'],[X1,Z0,'h'],[X1,Z1,'v'],[X0,Z1,'h']].forEach(([x,z,ax])=>{if(np>=SMAX||!S.sig)return;const y=groundAt(x,z);Mx.compose(V.set(x,Math.max(y,roadY(...cellOf(x,z),x,z)-.1),z),Q,Sv);sPole.setMatrixAt(np,Mx);sHead.setMatrixAt(np,Mx);S.poles.push([np,ax]);np++;});
    for(const[i,j,sd]of S.app){const y=roadY(i,j,cx(i),cz(j))+.075,h=sd==='W'||sd==='E',X=i*CS,Z=j*CS;   // 줄무늬 : 교차로 쪽 칸 가장자리
      for(let s=0;s<5;s++){const t=.15+s*.38;if(h){const xa=sd==='W'?X+CS-.3:X-.4;zq(xa,Z+t,xa+.7,Z+t+.2,y);}else{const za=sd==='N'?Z+CS-.3:Z-.4;zq(X+t,za,X+t+.2,za+.7,y);}}}}
  // 0.9.4 길 중간 횡단보도 : 골목 아닌 길에 약 10칸(200m)마다 · 교차로 3칸 안·다리·터널 제외 · 길 건너편으로 가는 사람은 여기서만 건넘
  MIDR=new Map();MIDCW=[];const nearJ=(i,j,id)=>{for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const q=roads.get(key(i+a,j+b));if(q&&q.id!==id)return true;}return false;};
  for(const id in RR){const R=RR[id];if(R.type==='alley'||!R.path||R.path.length<6||CV(R).some(c=>c.ring))continue;const L=R.path.length,step=10,list=[];
    const cand=[];if(L<16)cand.push(Math.floor(L/2));else for(let n=6;n<L-5;n+=step)cand.push(n);
    for(const n of cand){const[i,j]=R.path[n];const r=roads.get(key(i,j));if(!r||r.id!==R.id||r.br||r.tn||nearJ(i,j,R.id)||ISL.has(key(i,j)))continue;
      let x,z,tx,tz;const hw=R.w*CS/2;
      if(r.cv){let best=null;for(const Lc of cvChains(R.id)){const p=projL(Lc,cx(i),cz(j));if(p&&(!best||p.d<best.d))best={p,Lc};}if(!best)continue;const s=Math.min(best.Lc.length-2,Math.floor(best.p.u)),a=best.Lc[s],b=best.Lc[s+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;x=best.p.x;z=best.p.z;tx=(b[0]-a[0])/l;tz=(b[1]-a[1])/l;}
      else{const P=R.path[r.idx];if(!P)continue;if(r.dir==='v'){x=(P[0]+R.w/2)*CS;z=cz(j);tx=0;tz=1;}else{x=cx(i);z=(P[1]+R.w/2)*CS;tx=1;tz=0;}}
      list.push(key(i,j));MIDCW.push({x,z,tx,tz,hw,id:R.id,k:key(i,j)});}
    if(list.length)MIDR.set(R.id,list);}
  // 0.9.4 곧은 길이 굽은 길에 닿는 교차로 : 굽은 길을 건너는 횡단보도 2개 (곧은 길 양쪽 인도 줄) + 곧은 길을 건너는 횡단보도 1개 (굽은 길 인도 줄)
  const tj=new Map();for(const[k,r]of roads){if(r.cv||r.tn||r.br)continue;const[i,j]=k.split(',').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=roads.get(key(i+a,j+b));if(n&&n.cv&&!n.tn&&!n.br&&n.id!==r.id){const kk=r.id+'|'+n.id+'|'+Math.round(i/6)+','+Math.round(j/6);if(!tj.has(kk))tj.set(kk,[i,j,r,n]);}}}
  const RG0=[];for(const R of Object.values(RR))for(const c of CV(R))if(c.ring)RG0.push(c.ring);
  for(const[i,j,r,n]of tj.values()){const RS=RR[r.id],RCv=RR[n.id];if(!RS||!RCv||CV(RCv).some(c=>c.ring)||ISL.has(key(i,j))||RG0.some(([x,z,rr])=>Math.hypot(cx(i)-x,cz(j)-z)<rr+4))continue;const P=RS.path[r.idx];if(!P)continue;const hwS=RS.w*CS/2,hwC=RCv.w*CS/2,v=r.dir==='v',ax=v?(P[0]+RS.w/2)*CS:(P[1]+RS.w/2)*CS,dS=v?[0,1]:[1,0];
    const near=(off)=>{let best=null;for(const Lc of cvChains(n.id))for(let q=0;q<Lc.length-1;q++){const p=Lc[q];if(Math.hypot(p[0]-cx(i),p[1]-cz(j))>hwC+hwS+4)continue;const dd=Math.abs((v?p[0]:p[1])-(ax+off));if(!best||dd<best.dd){const b=Lc[q+1],l=Math.hypot(b[0]-p[0],b[1]-p[1])||1;best={dd,x:p[0],z:p[1],tx:(b[0]-p[0])/l,tz:(b[1]-p[1])/l};}}return best&&best.dd<.6?best:null;};
    const M=near(0);if(!M)continue;
    for(const k of[-1]){const W=near(k*(hwS-SIDEW/2));if(W)MIDCW.push({x:W.x,z:W.z,tx:W.tx,tz:W.tz,hw:hwC,id:n.id,j:1});}
    let nx=-M.tz,nz=M.tx;if(nx*(cx(i)-M.x)+nz*(cz(j)-M.z)<0){nx=-nx;nz=-nz;}const Q=[M.x+nx*(hwC-SIDEW/2),M.z+nz*(hwC-SIDEW/2)];
    MIDCW.push({x:v?ax:Q[0],z:v?Q[1]:ax,tx:dS[0],tz:dS[1],hw:hwS,id:r.id,j:1});}
  for(const t of deco.children.filter(o=>o.userData.med))if(MIDCW.some(M=>Math.hypot(t.position.x-M.x,t.position.z-M.z)<1.8))deco.remove(t);   // 횡단보도 위 화단 나무 빼기
  // 1.0.3 : 교차로 횡단보도 가까이(12 = 120m 안) 있는 길 중간 횡단보도는 빼기 (겹겹이 그려지던 것)
  {const J=MIDCW.filter(m=>m.j).map(m=>[m.x,m.z]).concat(SIG.map(S=>[(S.i0+S.i1+1)/2*CS,(S.j0+S.j1+1)/2*CS]));
   const RG=[];for(const R of Object.values(RR))for(const c of CV(R))if(c.ring)RG.push(c.ring);MIDCW=MIDCW.filter(m=>m.j||(!J.some(([x,z])=>Math.hypot(m.x-x,m.z-z)<12)&&!RG.some(([x,z,r])=>Math.hypot(m.x-x,m.z-z)<r+8)));MIDR=new Map();for(const m of MIDCW){if(m.j||!m.k)continue;if(!MIDR.has(m.id))MIDR.set(m.id,[]);MIDR.get(m.id).push(m.k);}}
  const zr=(x,z,ux,uz,vx,vz,y)=>{for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const px=x+ux*a+vx*b,pz=z+uz*a+vz*b,[ci,cj]=cellOf(px,pz);ZP.push(px,nearBr(ci,cj)?roadY(ci,cj,px,pz)+.06:y,pz);ZC.push(.95,.95,.95);}ZI.push(zn,zn+2,zn+1,zn,zn+3,zn+2);zn+=4;};
  for(const M of MIDCW){const span=M.hw-SIDEW-.05,nb=Math.max(3,Math.round(span*2/.38));const nx=-M.tz,nz=M.tx,y=Math.max(...[-1,0,1].map(k=>{const x=M.x+nx*M.hw*k,z=M.z+nz*M.hw*k;return roadY(...cellOf(x,z),x,z);}))+.09;   // 줄무늬는 차 가는 방향과 나란히
    for(let s=0;s<nb;s++){const o=-span+.1+s*(2*span-.2)/(nb-1);zr(M.x+nx*o,M.z+nz*o,M.tx*.35,M.tz*.35,nx*.1,nz*.1,y);}}
  sPole.count=sHead.count=np;sPole.instanceMatrix.needsUpdate=sHead.instanceMatrix.needsUpdate=true;
  if(zn){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ZP,3));g.setAttribute('color',new THREE.Float32BufferAttribute(ZC,3));g.setIndex(ZI);g.computeVertexNormals();deco.add(new THREE.Mesh(g,roadMatA));}
  signalTick(true);}
// 신호 : 24분 한 바퀴 (가로 초록 10 · 노랑 2 · 세로 초록 10 · 노랑 2) · 밤엔 노란불 깜빡
function sigOf(ax,md){const h=md/60;if(h>=23||h<6)return'blink';const c=md%24;if(ax==='h')return c<10?'g':c<12?'y':'r';return c<12?'r':c<22?'g':'y';}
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
// 손으로 그리기 : 끈 자국을 다듬어 짧은 곡선 여러 개로 이음
function freeStroke(raw,w){if(raw.length<2)return null;let p=raw.slice();for(let it=0;it<3;it++)p=p.map((q,n)=>n===0||n===p.length-1?q:[(p[n-1][0]+2*q[0]+p[n+1][0])/4,(p[n-1][1]+2*q[1]+p[n+1][1])/4]);
  const rs=[p[0]];let acc=0;for(let n=1;n<p.length;n++){acc+=Math.hypot(p[n][0]-p[n-1][0],p[n][1]-p[n-1][1]);if(acc>=1){rs.push(p[n]);acc=0;}}if(rs.length<2||rs[rs.length-1]!==p[p.length-1])rs.push(p[p.length-1]);
  if(rs.length<3){rs.splice(1,0,[(rs[0][0]+rs[rs.length-1][0])/2,(rs[0][1]+rs[rs.length-1][1])/2]);}
  const curves=[],PC=6;for(let s=0;s<rs.length-1;s+=PC){const e=Math.min(rs.length-1,s+PC),m=Math.floor((s+e)/2);if(e-s<2&&curves.length){const L=curves[curves.length-1];L.b=rs[e];continue;}curves.push({a:rs[s],c:rs[m],b:rs[e]});}
  const path=[],dirs=[],cells=new Map(),pts=[];for(const cv of curves){const st=curveCells(cv,w),off=path.length;
    st.path.forEach((c,n)=>{const l=path[path.length-1];if(l&&l[0]===c[0]&&l[1]===c[1])return;path.push(c);dirs.push(st.dirs[n]);});
    for(const[k,c]of st.cells)if(!cells.has(k))cells.set(k,{...c,idx:Math.min(path.length-1,off+c.idx)});pts.push(...st.pts);}
  // 0.9.1 : 시작·끝 점 뒤쪽으로 삐져나온 칸 지우기 (다른 길 건너편에 꼬리가 생기던 것)
  const pk=new Set(path.map(c=>key(...c)));for(const[e0,e1]of[[pts[0],pts[Math.min(3,pts.length-1)]],[pts[pts.length-1],pts[Math.max(0,pts.length-4)]]]){let tx=e0[0]-e1[0],tz=e0[1]-e1[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
    for(const[k,c]of[...cells])if(!pk.has(k)&&((cx(c.i)-e0[0])*tx+(cz(c.j)-e0[1])*tz)>.6)cells.delete(k);}
  return{path,dirs,cells,w,pw:1,curves,pts};}

// 0.7 : 길 장식(화단·나무·다리 기둥·난간·터널 입구)을 한 덩어리로 합쳐 그리기 횟수를 줄임
function bakeDeco(deco){deco.updateMatrixWorld(true);const L=[],drop=[];
  deco.traverse(m=>{if(!m.isMesh)return;const mt=m.material;if(Array.isArray(mt)||!mt.isMeshStandardMaterial||mt.map||mt.transparent||mt===roadMatA||mt===roadMatB)return;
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

// 1.0.9 갈림목 찾기 : 곡선 위 점마다 ① 다른 길 칸이 길 폭 안에 있거나 ② 같은 길의 다른 곡선 조각이 비스듬히(25° 넘게) 겹치면 갈림목
function cvJunction(R,cvv,pts,hw){const out=new Array(pts.length).fill(false),sw=new Array(pts.length).fill(false),rad=hw+CS*.9,n=Math.ceil(rad/CS)+1;
  const others=CV(R).filter(c=>c!==cvv).map(c=>curvePts(c));
  for(let s=0;s<pts.length;s++){const[x,z]=pts[s],[ci,cj]=cellOf(x,z);
    for(let a=-n;a<=n&&!out[s];a++)for(let b=-n;b<=n;b++){const r=roads.get(key(ci+a,cj+b));if(r&&r.id!==R.id&&!r.tn&&Math.hypot(cx(ci+a)-x,cz(cj+b)-z)<=rad){const Q=RR[r.id];out[s]=Math.min(hw,Q?Q.w*CS/2+.3:hw);break;}}
    const q=pts[Math.min(pts.length-1,s+1)],o=pts[Math.max(0,s-1)];let tx=q[0]-o[0],tz=q[1]-o[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
    for(const e of[0,hw-.5,-(hw-.5)]){const c=roads.get(key(...cellOf(x-tz*e,z+tx*e)));if(c&&c.id!==R.id&&!c.tn){sw[s]=true;break;}}   // 점이 다른 길 안 (인도 빼기)
    if(out[s]||!others.length)continue;
    for(const L of others){const pr=projL(L,x,z);if(!pr||pr.d>hw*2+.3)continue;const k=Math.max(0,Math.min(L.length-2,Math.floor(pr.u))),ux=L[k+1][0]-L[k][0],uz=L[k+1][1]-L[k][1],ul=Math.hypot(ux,uz)||1;
      if(Math.abs(tx*ux/ul+tz*uz/ul)<.9){out[s]=hw;sw[s]=true;break;}}}
  // 갈림목 앞뒤로 조금 넓혀 인도가 갈림목 안으로 삐죽 들어오지 않게
  const w=out.slice(),w2=sw.slice();for(let s=0;s<pts.length;s++){if(w[s])for(let d=-3;d<=3;d++){const t=s+d;if(t>=0&&t<pts.length)out[t]=out[t]?Math.min(out[t],w[s]):w[s];}if(w2[s])for(let d=-2;d<=2;d++){const t=s+d;if(t>=0&&t<pts.length)sw[t]=true;}}out.sw=sw;return out;}
// 바닥 판 : 갈림목 점과 곡선 양 끝에 길 폭만 한 둥근 판 (띠보다 살짝 뒤에 그려 겹쳐도 깜빡이지 않음)
let cvPadMat=null;
function cvPad(pts,hw,col,ok,jn,ends,dy=.012){const P=[],C=[],I=[];let n=0;const disc=(x,z,r)=>{const cell=roads.get(key(...cellOf(x,z)));if(!(cell&&cell.br))for(let k=0;k<8;k++){const a=k/8*Math.PI*2;if(isWater(x+Math.cos(a)*r,z+Math.sin(a)*r))return;}   // 물가·다리 근처는 판을 깔지 않음 (물 쪽으로 처지던 것)
    const y=(cell&&cell.br?cell.br:Math.max(groundAt(x,z),ground0(x,z)-.4)+.14)+dy,c0=n;
    P.push(x,y,z);C.push(...col);n++;for(let k=0;k<=18;k++){const a=k/18*Math.PI*2,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,pc=roads.get(key(...cellOf(px,pz)));P.push(px,(cell&&cell.br?cell.br:Math.max(groundAt(px,pz),ground0(px,pz)-.4)+.14)+dy,pz);C.push(...col);n++;if(k)I.push(c0,n-1,n-2);}};
  for(let s=0;s<pts.length;s++){if(!ok(s))continue;if(jn[s]&&s%2===0)disc(pts[s][0],pts[s][1],Math.min(hw,jn[s]+.22));}
  if(ends){for(const s of[0,pts.length-1])if(ok(s))disc(pts[s][0],pts[s][1],hw);}
  if(!n)return;if(!cvPadMat){cvPadMat=roadMatB.clone();cvPadMat.polygonOffsetFactor=-2.5;cvPadMat.polygonOffsetUnits=-2.5;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,cvPadMat);m.receiveShadow=true;roadGroup.add(m);}

// 1.3.0 preview: shared curb faces and lane paint, existing road reservation unchanged.
function growRoadFinish(){
 const P=[],C=[],I=[]; const curb=[.70,.67,.61],yellow=[1,.72,.12],white=[.96,.96,.90];
 const active=(i,j)=>{const k=key(i,j),r=roads.get(k);return r&&!r.tn&&!ISL.has(k)?r:null;};
 const quad=(a,b,c,d,col)=>{const n=P.length/3;P.push(...a,...b,...c,...d);for(let k=0;k<4;k++)C.push(...col);I.push(n,n+1,n+2,n,n+2,n+3);};
 const h=(x,z)=>roadY(...cellOf(x,z),x,z);
 const face=(x,z,u,v)=>quad([x,h(x,z)+.025,z],[u,h(u,v)+.025,v],[u,h(u,v)+.11,v],[x,h(x,z)+.11,z],curb);
 const paint=(x,z,u,v,w,col)=>{const l=Math.hypot(u-x,v-z);if(l<.001)return;const nx=-(v-z)/l*w/2,nz=(u-x)/l*w/2;const pt=(a,b)=>[a,h(a,b)+.065,b];quad(pt(x+nx,z+nz),pt(u+nx,v+nz),pt(u-nx,v-nz),pt(x-nx,z-nz),col);};
 const crossing=new Set();for(const S of SIG)for(const [i,j] of S.app)crossing.add(key(i,j));
 for(const m of MIDCW){for(const sd of [-1,1]){const x=m.x-m.tz*sd*(m.hw-SIDEW),z=m.z+m.tx*sd*(m.hw-SIDEW);crossing.add(key(...cellOf(x,z)));}}
 for(const [k,r] of roads){if(r.tn||r.cv||ISL.has(k)||r.cw||crossing.has(k))continue;const [i,j]=k.split(',').map(Number),x=i*CS,z=j*CS,e=x+CS,f=z+CS;
  if(!active(i-1,j))face(x+SIDEW,z,x+SIDEW,f);if(!active(i+1,j))face(e-SIDEW,z,e-SIDEW,f);
  if(!active(i,j-1))face(x,z+SIDEW,e,z+SIDEW);if(!active(i,j+1))face(x,f-SIDEW,e,f-SIDEW);
 }
 for(const R of Object.values(RR)){if(R.type==='alley'||!R.path)continue;const hw=R.w*CS/2;
  for(let n=1;n<R.path.length-1;n++){const [i,j]=R.path[n],r=active(i,j);if(!r||r.id!==R.id||r.cv||r.cw||crossing.has(key(i,j)))continue;const a=R.path[n-1],b=R.path[n+1],dx=b[0]-a[0],dz=b[1]-a[1];if(dx&&dz)continue;const l=Math.hypot(dx,dz);if(!l)continue;const tx=dx/l,tz=dz/l,x=(i+.5)*CS+(tz?hw-CS/2:0),z=(j+.5)*CS+(tx?hw-CS/2:0);
   let junction=false;for(let p=-1;p<=R.w&&!junction;p++)for(let q=-1;q<=R.w;q++){const t=active(i+p,j+q);if(t&&t.id!==R.id){junction=true;break;}}if(junction)continue;
   const line=(off,len,w,col)=>paint(x-tz*off-tx*len/2,z+tx*off-tz*len/2,x-tz*off+tx*len/2,z+tx*off+tz*len/2,w,col);
   if(R.type==='street'){line(0,CS,.065,yellow);for(const sd of [-1,1])line(sd*(hw-SIDEW-.12),CS,.045,white);}else{for(const sd of [-1,1]){line(sd*.42,CS,.055,yellow);line(sd*(hw-SIDEW+.35)/2,CS*.55,.055,white);line(sd*(hw-SIDEW-.12),CS,.045,white);}}
  }
 }
 for(const [R,cv] of CVL()){const pts=curvePts(cv),hw=R.w*CS/2,jn=cvJunction(R,cv,pts,hw);
  const at=(n,off)=>{const p=pts[n],a=pts[Math.max(0,n-1)],b=pts[Math.min(pts.length-1,n+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[p[0]-dz/l*off,p[1]+dx/l*off];};
  for(let n=1;n<pts.length;n++){if(jn[n]||jn[n-1]||jn.sw[n]||jn.sw[n-1])continue;const a=pts[n-1],b=pts[n],r=active(...cellOf(...b));if(!r||r.id!==R.id||r.cw||crossing.has(key(...cellOf(...b))))continue;
   for(const sd of cv.ring?[1]:[-1,1]){const u=at(n-1,sd*(hw-SIDEW)),v=at(n,sd*(hw-SIDEW));if(crossing.has(key(...cellOf(...u)))||crossing.has(key(...cellOf(...v))))continue;face(...u,...v);}
   if(!cv.ring&&R.type==='street')paint(...a,...b,.065,yellow);
  }
 }
 if(I.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,roadMatB);m.receiveShadow=true;roadGroup.add(m);}
}

const growSignUsed=new Set();
function growSignSafe(x,z,id){
 const r=roads.get(key(...cellOf(x,z)));if(!r||r.id!==id||r.tn||r.br||r.cw||ISL.has(key(...cellOf(x,z))))return false;
 let edge=false;for(const [dx,dz] of [[.46,0],[-.46,0],[0,.46],[0,-.46]]){const k=key(...cellOf(x+dx,z+dz));if(!roads.has(k)&&!ISL.has(k))edge=true;}
 if(!edge)return false;const k=Math.round(x/2)+','+Math.round(z/2);if(growSignUsed.has(k))return false;growSignUsed.add(k);return true;
}
function growSignSite(R,n,h){const w=R.w;for(const step of [0,1,-1,2,-2,3,-3,4,-4]){const p=R.path[n+step];if(!p)continue;const [i,j]=p;for(const sd of [0,1]){const x=h?cx(i):(i+(sd?w:0))*CS+(sd?-.20:.20),z=h?(j+(sd?w:0))*CS+(sd?-.20:.20):cz(j);if(growSignSafe(x,z,R.id))return{x,z};}}return null;}
