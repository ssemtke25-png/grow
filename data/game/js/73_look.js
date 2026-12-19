// ════════════════════════════════════════════════════════════════
// 73. 보는 방식 (1.1.0) — 땅 모양·도시 규모·기능은 그대로, 보이는 것만 시원하게
//   · 길 : 밝은 회색 · 도로는 노란 겹 중앙선 · 대로는 흰 점선 차로 (교차로·횡단보도 칸은 비움)
//   · 인도 : 더 밝게 · 가로수(대로 가운데)는 한 가지 나무로 통일
//   · 학교·공원 : 낮은 나무 울타리 (정문 쪽은 비움)
//   · 학교 등 이름판 : 「초등학교」 → 앞길 이름을 딴 「도청초등학교」
//   · 안개는 더 멀리 (그늘 옅게·사람 크게·명판 크게는 앞 파일에서)
// ════════════════════════════════════════════════════════════════
ROADCOL.alley=[.7,.7,.68];ROADCOL.street=[.55,.57,.6];ROADCOL.blvd=[.55,.57,.6];
SIDECOL[0]=.88;SIDECOL[1]=.86;SIDECOL[2]=.8;
scene.fog.near=1200;scene.fog.far=3800;
{const _ta=treeAt;treeAt=function(g,x,z,s,c,seed){return _ta(g,x,z,s,c,seed!=null?'street':seed);};}

// ── 1. 차선 ──
const LANE_Y='#f2c400',LANE_W='#ffffff';
function laneMarks(){const P=[],C=[],I=[];let n=0;const cY=new THREE.Color(LANE_Y),cW=new THREE.Color(LANE_W);
  const strip=(ax,az,bx,bz,off,wd,col)=>{const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;   // a→b 선분을 옆으로 off 만큼 옮긴 폭 wd 띠
    const pts=[[ax+nx*(off-wd/2),az+nz*(off-wd/2)],[bx+nx*(off-wd/2),bz+nz*(off-wd/2)],[bx+nx*(off+wd/2),bz+nz*(off+wd/2)],[ax+nx*(off+wd/2),az+nz*(off+wd/2)]];
    for(const[x,z]of pts){P.push(x,brY(x,z)+.025,z);C.push(col.r,col.g,col.b);}I.push(n,n+2,n+1,n,n+3,n+2);n+=4;};
  for(const id in RR){const R=RR[id];if(!R.path||!R.path.length||CV(R).length||R.type==='alley')continue;const w=R.w;
    R.path.forEach(([i,j],q)=>{const h=R.dirs[q]==='h';let skip=false;
      for(let a=0;a<w&&!skip;a++){const ci=h?i:i+a,cj=h?j+a:j,r=roads.get(key(ci,cj));if(!r||r.id!==R.id||r.tn||r.cw||r.cv||(typeof SIGCELL!=='undefined'&&SIGCELL.has(key(ci,cj))))skip=true;}
      if(skip)return;const x0=h?i*CS:(i+w/2)*CS,z0=h?(j+w/2)*CS:j*CS,x1=h?x0+CS:x0,z1=h?z0:z0+CS;
      if(R.type==='blvd'){for(const o of[-w*CS/4-.17,w*CS/4+.17]){const t0=.25,t1=.95;strip(x0+(x1-x0)*t0,z0+(z1-z0)*t0,x0+(x1-x0)*t1,z0+(z1-z0)*t1,o,.12,cW);}}   // 흰 점선 (칸마다 한 토막)
      else for(const o of[-.09,.09])strip(x0,z0,x1,z1,o,.07,cY);});}   // 노란 겹 중앙선
  // 굽은 길 : 띠로 (갈림목은 비움)
  for(const[R,cvv]of CVL()){if(R.type==='alley')continue;const pts=curvePts(cvv),hw=R.w*CS/2,jn=cvJunction(R,cvv,pts,hw),ok=s=>{const kk=key(...cellOf(pts[s][0],pts[s][1])),c=roads.get(kk);return!!c&&!c.tn&&!ISL.has(kk)&&!jn[s];};
    if(cvv.ring){band(pts,-hw*.5-.06,-hw*.5+.06,[1,1,1],.05,s=>ok(s)&&s%4<2);continue;}
    if(R.type==='blvd'){for(const o of[-hw/2-.17,hw/2+.17])band(pts,o-.06,o+.06,[1,1,1],.05,s=>ok(s)&&s%4<2);}
    else{band(pts,-.125,-.055,[cY.r,cY.g,cY.b],.05,ok);band(pts,.055,.125,[cY.r,cY.g,cY.b],.05,ok);}}
  if(!n)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,roadMatB);m.receiveShadow=true;roadGroup.add(m);}
{const _rr=rebuildRoads;rebuildRoads=function(){_rr();if(!roads.size)return;try{laneMarks();batchRoadParts();}catch(e){console.warn(e);}};}

// ── 2. 학교·공원 울타리 (정문 쪽 가운데는 비움) ──
const FENCE_K=new Set(['elem','middle','high','kinder','daycare','park','parkS','play','field','tennis','jokgu']);
function fenceAround(g,k,rot){const[w,d]=dims(k,rot),W=w*CS,D=d*CS,f=FRONT[rot],x0=-W/2+.12,x1=W/2-.12,z0=-D/2+.12,z1=D/2-.12,H=.42,col='#b98a55',post='#8a6238';
  const side=(ax,az,bx,bz,gate)=>{const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,segs=gate?[[0,L/2-.9],[L/2+.9,L]]:[[0,L]];
    for(const[s0,s1]of segs){if(s1-s0<.2)continue;const cxm=ax+ux*(s0+s1)/2,czm=az+uz*(s0+s1)/2,len=s1-s0;for(const y of[.18,.36])box(g,ux?len:.06,.06,uz?len:.06,col,cxm,y,czm);
      const np=Math.max(1,Math.round(len/1.1));for(let q=0;q<=np;q++){const t=s0+len*q/np;box(g,.09,H,.09,post,ax+ux*t,H/2,az+uz*t);}}};
  side(x0,z1,x1,z1,f[1]===1);side(x0,z0,x1,z0,f[1]===-1);side(x0,z0,x0,z1,f[0]===-1);side(x1,z0,x1,z1,f[0]===1);}
{const _mb=makeBuilt;makeBuilt=function(k,i0,j0,rot){const R=_mb(k,i0,j0,rot);if(FENCE_K.has(k)){try{const fg=new THREE.Group();fenceAround(fg,k,rot);fg.position.y=R.m.position.y;R.g.add(fg);}catch(e){console.warn(e);}}return R;};}

// ── 3. 이름판 : 모형에 있던 「초등학교」 글씨판을 앞길 이름을 딴 이름으로 ──
const NAME_K=new Set(['elem','middle','high','library','post','admin','welfare','hospital','police','fire','hall','market','terminal']);
const NAMEC={};
function bldName(o,ad){let b=(ad.road.name||'').replace(/\d.*$/,'');const c=b.replace(/(대로|로|길)$/,'');if(c.length>=2)b=c;return(b||ad.road.name)+B[o.k].n;}   // 풍천1로 → 풍천 · 솔바람길 → 솔바람
function nameTex(t,bg,fg,w,h){const k=[t,bg,fg,w,h].join('|');if(NAMEC[k])return NAMEC[k];const cv=document.createElement('canvas'),r=w/h;cv.width=512;cv.height=Math.max(32,Math.round(512/r));const g=cv.getContext('2d');
  g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let fs=Math.round(cv.height*.72);g.font=`bold ${fs}px sans-serif`;while(g.measureText(t).width>cv.width*.92&&fs>10){fs-=2;g.font=`bold ${fs}px sans-serif`;}
  g.fillText(t,cv.width/2,cv.height/2+2);return NAMEC[k]=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)});}
function setName(o){if(!NAME_K.has(o.k)||!o.m)return;let ad=null;if(o.road){ad=addressOf(o);}const want=ad&&ad.road&&ad.road.name?bldName(o,ad):'';if(o.nameKey===want)return;o.nameKey=want;
  const gen=B[o.k].n;o.m.traverse(m=>{if(!m.isMesh||!m.material||!m.material.map||!m.geometry.parameters)return;const key0=Object.keys(TXC).find(kk=>TXC[kk]===m.material||(m.userData.nm0===kk));if(!key0)return;
    const[t,w,h,bg,fg]=key0.split('|');if(t!==gen&&!m.userData.nm0)return;m.userData.nm0=key0;m.material=want?nameTex(want,bg,fg,+w,+h):TXC[key0];});
  if(o.chunked)markChunk(o);}
{const _sp=setPlate;setPlate=function(o){_sp(o);try{setName(o);}catch(e){console.warn(e);}};}
