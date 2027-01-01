// 내 땅 키우기 · 격자 · 놓기 · 길 깔기 · 허물기 (12~14)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  12. 격자 · 미리 보기
// ════════════════════════════════════════════════════════════════
const GR=14,gridGeo=new THREE.BufferGeometry(),gridArr=new Float32Array((GR*2+1)*GR*2*2*2*3);
gridGeo.setAttribute('position',new THREE.BufferAttribute(gridArr,3));
const grid=new THREE.LineSegments(gridGeo,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.5}));grid.visible=false;grid.frustumCulled=false;scene.add(grid);
let gridAt='';function drawGrid(ci,cj){const kk=ci+','+cj;if(kk===gridAt)return;gridAt=kk;let n=0;
  const P=(i,j)=>{const x=i*CS,z=j*CS;gridArr[n++]=x;gridArr[n++]=groundAt(x,z)+.2;gridArr[n++]=z;};
  for(let a=-GR;a<=GR;a++)for(let b=-GR;b<GR;b++){P(ci+a,cj+b);P(ci+a,cj+b+1);P(ci+b,cj+a);P(ci+b+1,cj+a);}
  gridGeo.attributes.position.needsUpdate=true;gridGeo.setDrawRange(0,n/3);}
// 칸 칠하기 (초록/빨강) : 여러 칸
const paintGeo=new THREE.BufferGeometry(),paintMat=new THREE.MeshBasicMaterial({color:'#2fbf4f',transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide});
const paint=new THREE.Mesh(paintGeo,paintMat);paint.visible=false;paint.frustumCulled=false;paint.renderOrder=3;scene.add(paint);
function paintCells(cs,bad){const P=[],I=[];let n=0;for(const[i,j]of cs){const xs=[i*CS,(i+1)*CS],zs=[j*CS,(j+1)*CS];
    for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){const x=xs[a],z=zs[b];P.push(x,Math.max(groundAt(x,z),roadY(i,j,x,z)-.1)+.3,z);}I.push(n,n+2,n+1,n,n+3,n+2);n+=4;}
  paintGeo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));paintGeo.setIndex(I);paintGeo.computeBoundingSphere();paintMat.color.set(bad?'#e0393e':'#2fbf4f');paint.visible=true;}
// 서비스 범위 동그라미
const ringGeo=new THREE.BufferGeometry(),ring=new THREE.LineLoop(ringGeo,new THREE.LineBasicMaterial({color:'#f2c400'}));ring.visible=false;ring.frustumCulled=false;scene.add(ring);
function showRing(x,z,rc){if(!rc){ring.visible=false;return;}const P=[],R=rc*CS;for(let n=0;n<96;n++){const a=n/96*Math.PI*2,px2=x+Math.cos(a)*R,pz=z+Math.sin(a)*R;P.push(px2,groundAt(px2,pz)+.6,pz);}
  ringGeo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ring.visible=true;}

// ════════════════════════════════════════════════════════════════
//  13. 모드 : place(놓기) · road(길 그리기) · cross(횡단보도) · dig(허물기)
// ════════════════════════════════════════════════════════════════
let mode=null,ghost=null,roadType=null,dragA=null,stroke=null;
const modeBox=document.getElementById('mode'),mName=document.getElementById('mName');
function setMode(m,label){mode=m;modeBox.style.display=m?'flex':'none';mName.textContent=label||'';document.getElementById('mRot').style.display=m==='place'?'':'none';document.getElementById('mOk').style.display=m==='place'?'':'none';mAuto.style.display=m==='road'?'':'none';mSize.style.display=m==='road'||m==='round'||m==='curve'&&B[cvK]&&B[cvK].ring?'':'none';
  grid.visible=m==='place'||m==='road'||m==='curve'||m==='free'||m==='round';if(!m){paint.visible=false;ring.visible=false;}bDig.classList.toggle('on',m==='dig');canvas.style.cursor=m==='dig'||m==='cross'?'crosshair':'';}
function stopAll(){freePts=null;curveReset();if(ghost){scene.remove(ghost.g);if(ghost.from)restoreFrom(ghost.from);ghost=null;}dragA=null;stroke=null;setHover(null);setMode(null);
  document.querySelectorAll('.cd.on').forEach(e=>e.classList.remove('on'));}
function ghostMat(g){g.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.7;m.castShadow=false;}});}
function startPlace(k,from){stopAll();const g=getModel(k);ghostMat(g);scene.add(g);ghost={k,rot:from?from.rot:0,g,from,i0:0,j0:0,ok:false,manual:!!from};
  setMode('place',`${B[k].n} 놓기 · ${TOUCH.t('휠/R 돌리기','놓을 곳을 누르고 「놓기」')}`);const c=lastGround||(hero?hero.position:new THREE.Vector3(dX,0,dZ+60));moveGhost(c.x+(lastGround?0:8),c.z);}
function moveGhost(x,z){if(!ghost)return;const b=B[ghost.k];
  // 문이 길 쪽을 보게 (직접 돌리지 않았을 때)
  if(!ghost.manual&&!b.deco){for(let t=0;t<4;t++){const r=(ghost.rot+t)%4,[i0,j0]=anchorFor(ghost.k,x,z,r);if(touchesRoad(frontCells(ghost.k,i0,j0,r))){ghost.rot=r;break;}}}
  const[i0,j0]=anchorFor(ghost.k,x,z,ghost.rot);ghost.i0=i0;ghost.j0=j0;
  if(ghost.g.userData.native222&&['house','villa'].includes(ghost.k)){
    const v=(hashStr(ghost.k+i0+','+j0)>>>0)%4;
    if(ghost.variant!==v){ghost.g.traverse(m=>{if(m.isMesh)m.material.dispose();});varyModel(ghost.g,ghost.k,i0,j0);ghostMat(ghost.g);ghost.variant=v;}
  }
  const r=check(ghost.k,i0,j0,ghost.rot,ghost.from);ghost.ok=!r.bad;ghost.why=r.bad;
  const noRoad=!r.bad&&!b.deco&&!touchesRoad(ringCells(ghost.k,i0,j0,ghost.rot));
  ghost.g.rotation.y=-ghost.rot*Math.PI/2;ghost.g.position.set(r.x,r.hi+1.2,r.z);ghost.y0=r.hi;
  paintCells(cellsOf(ghost.k,i0,j0,ghost.rot),!!r.bad);if(noRoad)paintMat.color.set('#f2a400');
  mName.textContent=`${b.n} · ${r.bad||(noRoad?'길에 안 붙어 있어요 (놓을 수는 있음)':'놓을 수 있어요')}${TOUCH.t(' · 휠/R 돌리기','')}`;
  showRing(r.x,r.z,b.svc);drawGrid(Math.round(r.x/CS),Math.round(r.z/CS));}
function rotGhost(dir=1){if(!ghost)return;ghost.manual=true;ghost.rot=(ghost.rot+dir+4)%4;moveGhost(ghost.g.position.x,ghost.g.position.z);}
function dropGhost(){if(!ghost)return;if(!ghost.ok){toast(ghost.why||'여기는 안 돼요');return;}
  const{k,i0,j0,rot,from}=ghost;scene.remove(ghost.g);ghost=null;const o=addBuilt(k,i0,j0,rot);if(from?.customName)o.customName=from.customName;
  toast(from?`${B[k].n} 옮김`:`${B[k].n} 완성!`+(o.road||B[k].deco?'':' · 길을 이어 주세요'));if(hero)hero.userData.jump=1;
  if(from){setMode(null);}else startPlace(k);}   // 같은 걸 계속 놓기 (Esc 로 그만)
function restoreFrom(f){const o=addBuilt(f.k,f.i0,f.j0,f.rot,false);if(f.customName)o.customName=f.customName;}
function moveBuilt(o){scene.remove(o.g);if(o.flag){scene.remove(o.flag);o.flag=null;}removeBuilt(o);const f={k:o.k,i0:o.i0,j0:o.j0,rot:o.rot,customName:o.customName};closeInfo();startPlace(o.k,f);ghost.from=f;}
// 길
function startRoad(k){stopAll();roadType=k;setMode('road',`${B[k].n} 깔기 · 시작 칸에서 끝 칸까지 끌기`+(ROUND_ON?' · 꺾이면 둥글게':''));}
// 0.7 : 모서리 둥글게 (켜 두면 ㄱ자로 그린 길이 저절로 둥글게) · 크기 작게 2칸 · 중간 3칸 · 크게 5칸
const mAuto=document.getElementById('mAuto'),mSize=document.getElementById('mSize'),RSIZES=[[2,'작게'],[3,'중간'],[5,'크게']];
let ROUND_ON=localStorage.getItem('grow_round')!=='0',RSI=+(localStorage.getItem('grow_rsize')||1);
const showRound=()=>{mAuto.textContent=ROUND_ON?'◜ 자동 둥글게 켜짐':'◜ 자동 둥글게 꺼짐';mAuto.classList.toggle('on',ROUND_ON);mSize.textContent='크기 : '+RSIZES[RSI][1];};showRound();
mAuto.onclick=()=>{ROUND_ON=!ROUND_ON;localStorage.setItem('grow_round',ROUND_ON?'1':'0');showRound();};
mSize.onclick=()=>{RSI=(RSI+1)%3;localStorage.setItem('grow_rsize',RSI);showRound();};
function startRound(){stopAll();setMode('round','◜ 모서리 둥글게 · 길이 꺾인 곳을 누르세요');}
function roundHover(p){const[i,j]=cellOf(p.x,p.z),b=bendAt(i,j);if(b){const w=b.R.w,[pi,pj]=b.R.path[b.n],cs=[];for(let a=0;a<w;a++)for(let c=0;c<w;c++)cs.push([pi+a,pj+c]);paintCells(cs,false);}else paint.visible=false;}
function roundClick(p){const[i,j]=cellOf(p.x,p.z),b=bendAt(i,j);if(!b)return toast('길이 ㄱ자로 꺾인 칸을 눌러 주세요');roundCorner(b.R,b.n,RSIZES[RSI][0]);paint.visible=false;}
// 손으로 그리는 길 : 끄는 동안 다듬어진 완성 모양이 보임 · 길 끝에서 시작하면 그 길에 이어짐
let freeK=null,freePts=null,freeA=null;
function startFree(k){stopAll();freeK=k;roadType=B[k].base;setMode('free',`${B[k].n} · ${TOUCH.t('마우스를 누른 채 그림 그리듯 끌기','한 손가락으로 그림 그리듯 끌기')}`);}
function freeDown(p){const s=CVT.snap(p,B[roadType].road);freeA=s.k?s:{k:'',x:p.x,z:p.z};freePts=[[freeA.x,freeA.z]];controls.enabled=false;}
function freeMove(p){if(!freePts)return;const l=freePts[freePts.length-1];if(Math.hypot(p.x-l[0],p.z-l[1])<.6)return;freePts.push([p.x,p.z]);freePreview();}
function curveMake(pts,w,why){const st=CVT.stroke(CVT.fit(pts),w);st.bad=why||(CVT.len(pts)<3?'조금 더 길게 그려 주세요':'')||(CVT.tight(pts)<w*CS/2+.9?'너무 급하게 꺾여요 · 조금 더 크게 돌아 주세요':'')||checkStroke(st);return st;}
function curveWhat(st,pts){const pf=tunnelProfile(st),wet=[...st.cells.values()].some(c=>cellBridge(c.i,c.j));return `${Math.round(CVT.len(pts))*10}m`+(pf.len?` · 터널 ${pf.len*20}m`:'')+(wet?' · 다리':'');}
function freePreview(){const w=B[roadType].road,l=freePts[freePts.length-1],far=Math.hypot(l[0]-freeA.x,l[1]-freeA.z)>w*CS+3||freePts.length>14,e=far?CVT.snap({x:l[0],z:l[1]},w,freeA):{k:''};
  freeE=e.k?e:{k:'',x:l[0],z:l[1]};const q=CVT.tidy(freePts,freeA,freeE,w);if(q.length<3){stroke=null;return;}const st=curveMake(q,w);stroke=st;paint.visible=false;CVT.show(q,w,!!st.bad);CVT.dot(0,freeA,w*CS/2);CVT.dot(1,freeE.k?freeE:null,w*CS/2);
  mName.textContent=`${B[freeK].n} ${curveWhat(st,q)} · ${st.bad||(freeE.k==='end'?'손을 떼면 이 길 끝과 이어져요':freeE.k==='side'?'손을 떼면 이 길과 만나요':'손을 떼면 놓아요')}`;}
let freeE=null;
// 길 놓기 : 같은 종류 길 끝에서 시작했으면 그 길에 이어 붙임 (이름·번호가 계속됨)
function curvePlace(st,a){const ct=a&&a.k==='end'&&a.real&&a.R.type===roadType&&RR[a.R.id]?{R:RR[a.R.id],atEnd:a.atEnd}:null,{id,added,ext}=addStroke(roadType,st,ct?{cont:ct}:{noJoin:true});if(!added){toast('이미 길이 있는 자리예요');return null;}
  undo.push(ext?{t:'ext',id,...ext}:{t:'road',id});bUndo.disabled=false;rebuildRoads();sfx('road');const R=RR[id],pf=tunnelProfile(st),wb=[...st.cells.values()].some(c=>{const r=roads.get(key(c.i,c.j));return r&&r.br;});
  toast((ext&&R.name?`「${R.name}」 이어서 `:'')+`${B[roadType].n} ${Math.round(CVT.len(st.pts))*10}m`+(wb?' · 다리 놓음':'')+(pf.len?` · 터널 ${pf.len*20}m 뚫음`:'')+(R.name?'':' · 길을 누르면 이름 짓기'));return R;}
function freeUp(){if(!freePts)return;controls.enabled=true;if(stroke&&!stroke.bad)curvePlace(stroke,freeA);else if(stroke)toast(stroke.bad);freePts=null;stroke=null;paint.visible=false;CVT.hide();if(freeK)mName.textContent=`${B[freeK].n} · ${TOUCH.t('마우스를 누른 채 그림 그리듯 끌기','한 손가락으로 그림 그리듯 끌기')}`;}
// 곧은 길 미리 보기 줄 : 꺾인 곳은 「자동 둥글게」까지 적용한 모양
function strokeLine(st){const w=st.w,P=st.path,N=P.length,hw=w*CS/2,c=n=>[(P[n][0]+w/2)*CS,(P[n][1]+w/2)*CS];if(N<2){const q=c(0);return[[q[0]-hw,q[1]],[q[0]+hw,q[1]]];}const d=(a,b)=>[Math.sign(P[b][0]-P[a][0]),Math.sign(P[b][1]-P[a][1])],d0=d(0,1),d1=d(N-2,N-1),A=c(0),Z=c(N-1),o=[[A[0]-d0[0]*hw,A[1]-d0[1]*hw]];
  for(let n=1;n<N-1;n++){const a=d(n-1,n),b=d(n,n+1);if(a[0]===b[0]&&a[1]===b[1])continue;const k=ROUND_ON?Math.min(RSIZES[RSI][0],n,N-1-n):0,K=c(n);if(!k){o.push(K);continue;}const S=c(n-k),E=c(n+k);for(let t=0;t<=1.001;t+=.05)o.push(bez(S,K,E,t));}
  o.push([Z[0]+d1[0]*hw,Z[1]+d1[1]*hw]);return o;}
function roadPreview(b){b=snapEnd(dragA,b,B[roadType].road);stroke=strokeCells(dragA,b,B[roadType].road);const bad=checkStroke(stroke);stroke.bad=bad;
  paint.visible=false;CVT.show(strokeLine(stroke),stroke.w,!!bad);const pf=tunnelProfile(stroke);mName.textContent=`${B[roadType].n} ${stroke.path.length*20}m`+(pf.len?` · 터널 ${pf.len*20}m`:'')+` · ${bad||'놓을 수 있어요'}`;drawGrid(b[0],b[1]);}
function roadCommit(){if(!stroke)return;if(stroke.bad){toast(stroke.bad);}else{const{id,added,ext}=addStroke(roadType,stroke);if(added){undo.push(ext?{t:'ext',id,...ext}:{t:'road',id});bUndo.disabled=false;rebuildRoads();sfx('road');
  if(ROUND_ON){const P=stroke.path;for(let n=1;n<P.length-1;n++){if(P[n][0]-P[n-1][0]!==P[n+1][0]-P[n][0]||P[n][1]-P[n-1][1]!==P[n+1][1]-P[n][1]){const b=bendAt(P[n][0],P[n][1]);if(b)roundCorner(b.R,b.n,RSIZES[RSI][0],true);break;}}}
  const wb=[...stroke.cells.values()].some(c=>roads.get(key(c.i,c.j))&&roads.get(key(c.i,c.j)).br);const tl=tunnelProfile(stroke).len;toast((ext&&RR[id].name?`「${RR[id].name}」 이어서 `:ext?'이어서 ':'')+`${B[roadType].n} ${stroke.path.length*20}m`+(wb?' · 다리 놓음':'')+(tl?` · 터널 ${tl*20}m 뚫음`:'')+' · 길을 누르면 이름 짓기');}}
  stroke=null;dragA=null;paint.visible=false;CVT.hide();controls.enabled=true;}

// ── 14. 허물기 ──
let hoverB=null;const undo=[],dust=[],dying=[];
const bDig=document.getElementById('bDig'),bUndo=document.getElementById('bUndo');
bDig.onclick=()=>{if(mode==='dig'){stopAll();return;}stopAll();closeInfo();setMode('dig','🚜 허물기 · 건물이나 길을 누르세요');};
function setHover(o){if(hoverB===o)return;if(hoverB&&hoverB.chunked){hoverB.g.visible=false;hoverB.g.scale.setScalar(1);}if(o&&o.chunked){o.g.visible=true;o.g.scale.setScalar(1.025);}   // 합쳐 그린 건물은 마우스 올릴 때만 따로 보임
  const pt=(oo,c)=>oo&&oo.g.traverse(m=>{if(m.isMesh&&m.material.emissive){if(!m.userData.own){m.material=m.material.clone();m.userData.own=1;}m.material.emissive.set(c);}});pt(hoverB,'#000000');hoverB=o;pt(hoverB,'#7a1010');}
function puff(x,y,z,n=14){for(let q=0;q<n;q++){const p=new THREE.Mesh(new THREE.SphereGeometry(.6+Math.random()*.8,8,6),new THREE.MeshBasicMaterial({color:'#b8ad99',transparent:true,opacity:.8,depthWrite:false}));
  p.position.set(x+(Math.random()-.5)*4,y+.5+Math.random()*2,z+(Math.random()-.5)*4);p.userData.v=new THREE.Vector3((Math.random()-.5)*3,1.5+Math.random()*2,(Math.random()-.5)*3);p.userData.t=0;scene.add(p);dust.push(p);}}
function demolish(o){sfx('dig',o);setHover(null);if(o.flag){scene.remove(o.flag);o.flag=null;}removeBuilt(o);undo.push({t:'bld',k:o.k,i0:o.i0,j0:o.j0,rot:o.rot});bUndo.disabled=false;o.dead=0;dying.push(o);
  puff(o.g.position.x,o.g.position.y,o.g.position.z);toast(`${B[o.k].n} 허물었어요`);if(sel===o)closeInfo();}
// 2.7.7 : 길은 누른 자리의 폭 전체를 한 번에 (한 칸만 허물면 반쪽 길이 남아 지저분하고 차도 못 다녔음)
function digBand(i,j){const r=roads.get(key(i,j)),R=r&&RR[r.id];if(!R||!R.path)return[[i,j]];const o=[];
  if(r.cv){let b=null;for(const L of RD.lines)if(L.id===r.id){const n=RD.near(L,cx(i),cz(j));if(!b||n.d<b.d)b={L,s:n.s,d:n.d};}if(!b)return[[i,j]];const m=R.w+2;for(let a=-m;a<=m;a++)for(let c=-m;c<=m;c++){const q=roads.get(key(i+a,j+c));if(!q||q.id!==r.id||!q.cv)continue;const n=RD.near(b.L,cx(i+a),cz(j+c));if(Math.abs(n.s-b.s)<=1.15&&n.d<=b.L.hw+1.3)o.push([i+a,j+c]);}return o.length?o:[[i,j]];}
  const P=R.path[r.idx];if(!P)return[[i,j]];for(let q=0;q<R.w;q++){const c=r.dir==='h'?[i,P[1]+q]:[P[0]+q,j],t=roads.get(key(...c));if(t&&t.id===r.id)o.push(c);}return o.some(c=>c[0]===i&&c[1]===j)?o:[[i,j]];}
function digRoad(i,j){const r=roads.get(key(i,j));if(!r)return;if(RR[r.id]&&RR[r.id].gate&&!(RR[r.id].gate===2&&!r.cv))return toast('마을과 바깥을 잇는 길이에요 · 허물 수 없어요');const L=digBand(i,j).map(c=>{const k=key(...c),q=roads.get(k);roads.delete(k);return[k,q];});undo.push({t:'cells',L});bUndo.disabled=false;rebuildRoads();puff(cx(i),groundAt(cx(i),cz(j)),cz(j),5);}
bUndo.onclick=()=>{const u=undo.pop();if(!u)return;if(mode==='curve')curveReset();
  if(u.t==='cells'){if(u.L.some(([k])=>occ.has(k))){toast('그 자리에 건물이 있어요');undo.push(u);return;}for(const[k,r]of u.L)roads.set(k,r);rebuildRoads();toast('허문 길 되돌림');}
  if(u.t==='bld'){const r=check(u.k,u.i0,u.j0,u.rot);if(r.bad){toast('그 자리에 다른 게 있어 못 되돌려요');undo.push(u);return;}addBuilt(u.k,u.i0,u.j0,u.rot);toast(`${B[u.k].n} 되돌림`);}
  if(u.t==='cell'){if(occ.has(u.k)){toast('그 자리에 건물이 있어요');undo.push(u);return;}roads.set(u.k,u.r);rebuildRoads();}
  if(u.t==='ext'){const R=RR[u.id];for(const k of u.keys)roads.delete(k);if(u.shift)for(const r of roads.values())if(r.id===u.id)r.idx-=u.shift;
    if(R){R.path=u.snap.path;R.dirs=u.snap.dirs;R.curves=u.snap.curves;}rebuildRoads();toast('이어 깔기 되돌림');}
  if(u.t==='round'){const R=RR[u.id];for(const k of u.added)roads.delete(k);for(const[k,r]of u.removed)roads.set(k,r);if(R)R.curves=CV(R).filter(c=>c!==u.cv);rebuildRoads();toast('둥글게 되돌림');}
  if(u.t==='roadDel'){if(u.cells.some(([k])=>occ.has(k))){toast('그 자리에 건물이 있어요');undo.push(u);return;}RR[u.R.id]=u.R;for(const[k,r]of u.cells)roads.set(k,r);rebuildRoads();toast('허문 길 되돌림');}
  if(u.t==='rail')RAIL290.removeMy(u.id),toast('철길 놓기 되돌림');if(u.t==='railDel')RAIL290.putMy(u.R),toast('허문 철길 되돌림');
  if(u.t==='shore')growWaterfront267.remove(u.id),toast('산책로 놓기 되돌림');if(u.t==='shoreDel'){const r=growWaterfront267.add(u.x,u.z);toast(r.bad||'허문 산책로 되돌림');}
  if(u.t==='skin'){if(RR[u.id])RR[u.id].type=u.from;rebuildRoads();toast('길 바꾸기 되돌림');}
  if(u.t==='road'){for(const[k,r]of[...roads])if(r.id===u.id)roads.delete(k);delete RR[u.id];rebuildRoads();toast('길 깔기 되돌림');}
  bUndo.disabled=!undo.length;};

// ── 곡선길 · 회전교차로 그리기 (2.7.7) ──
//   길 끝이나 길 옆에서 시작하면 : ① 시작 ② 끝 → 방향이 저절로 맞는 매끈한 곡선 · 계속 누르면 이어짐
//   빈 땅에서 시작하면         : ① 시작 ② 끝 ③ 휘는 정도 (마우스를 옆으로 움직인 만큼 휨)
//   오른쪽 클릭·Esc = 한 단계 뒤로
let cvK=null;const CVD={a:null,b:null,p:null};
function curveReset(){CVD.a=CVD.b=null;CVT.hide();}
function curveBack(){if(CVD.b){CVD.b=null;}else if(CVD.a){CVD.a=null;}else return false;stroke=null;CVT.hide();if(CVD.p)curveHover(CVD.p);return true;}
function startCurve(k){stopAll();cvK=k;roadType=B[k].base;CVD.p=null;setMode('curve',B[k].ring?`${B[k].n} · 가운데를 누르세요`:`${B[k].n} · ① 시작점을 누르세요`);}
const snapP=(p,stick)=>{let[i,j]=cellOf(p.x,p.z);if(stick)[i,j]=snapRoad(i,j,3);return[cx(i),cz(j)];};
const RING_R=[2,3.5,6];
// 회전교차로 가운데 : 가까운 네거리 한가운데 · 아니면 길 가운데 줄 · 빈 땅은 격자
function ringSpot(p,w){let b=null;for(const J of RD.joints){if(!J.cross||J.ring)continue;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const v of J.V)for(const s of[v.s0,v.s1]){const q=RD.at(v.L,s);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);}const x=(x0+x1)/2,z=(z0+z1)/2,d=Math.hypot(x-p.x,z-p.z);if(d<5&&(!b||d<b.d))b={k:'side',x,z,d};}
  if(b)return b;const s=CVT.snap(p,w);return s.k==='end'?{k:'end',x:s.x+s.dx*(s.tip||0),z:s.z+s.dz*(s.tip||0)}:s;}
function curveHover(p){CVD.p=p;const w=B[roadType].road,K=B[cvK],hw=w*CS/2,D=CVD,nm=s=>s.R&&s.R.name?`「${s.R.name}」`:'이 길';paint.visible=false;stroke=null;
  if(K.ring){const c=ringSpot(p,w),st=curveCells({ring:[c.x,c.z,w*CS+RING_R[RSI]]},w);st.bad=checkStroke(st);stroke=st;drawGrid(...cellOf(c.x,c.z));CVT.show(st.pts,w,!!st.bad);CVT.dot(0,c.k?c:null,1.6);mName.textContent=`${K.n} (${RSIZES[RSI][1]}) · ${st.bad||'누르면 놓아요'}`;return;}
  if(!D.a){const s=CVT.snap(p,w);drawGrid(...cellOf(s.x,s.z));CVT.show(null);CVT.dot(0,s,hw);CVT.dot(1,null);mName.textContent=`${K.n} · ① 시작점을 누르세요`+(s.k==='end'?` · ${nm(s)} 끝에서 이어져요`:s.k==='side'?` · ${nm(s)}에서 갈라져요`:'');return;}
  const e=D.b||CVT.snap(p,w,D.a),r=CVT.solve(D.a,e,D.b?p:null);CVT.dot(0,D.a,hw);CVT.dot(1,e,hw);drawGrid(...cellOf(e.x,e.z));if(!r){CVT.show(null);return;}
  const st=curveMake(r.pts,w,r.why);st.e=e;stroke=st;CVT.show(r.pts,w,!!st.bad);
  mName.textContent=`${K.n} ${curveWhat(st,r.pts)} · ${st.bad||(D.b?'③ 옆으로 움직여 휘는 정도를 맞추고 누르세요':D.a.k||e.k?(e.k==='end'?`② 누르면 ${nm(e)} 끝과 이어져요`:e.k==='side'?`② 누르면 ${nm(e)}과 만나요`:'② 누르면 놓아요 · 계속 누르면 이어져요'):'② 끝점을 누르세요')}`;}
function curveClick(p){const w=B[roadType].road,K=B[cvK],D=CVD;curveHover(p);
  if(K.ring){if(!stroke||stroke.bad)return toast(stroke&&stroke.bad||'여기는 안 돼요');const{id,added}=addStroke(roadType,stroke,{noJoin:true});if(!added)return toast('이미 길이 있는 자리예요');undo.push({t:'road',id});bUndo.disabled=false;rebuildRoads();sfx('road');toast('회전교차로를 놓았어요 · 길을 누르면 이름 짓기');curveHover(p);return;}
  if(!D.a){D.a=CVT.snap(p,w);mName.textContent=`${K.n} · ② 끝점을 누르세요`+(D.a.k?'':' · 그다음 휘는 정도');return;}
  if(!D.b&&!D.a.k&&stroke&&!stroke.e.k){D.b=stroke.e;curveHover(p);return;}
  if(!stroke||stroke.bad)return toast(stroke&&stroke.bad||'조금 더 길게 그려 주세요');
  const e=stroke.e,R=curvePlace(stroke,D.a);D.a=D.b=null;stroke=null;
  if(R&&!e.k){let b=null;for(const q of CVT.ends())if(q.R.id===R.id){const d=Math.hypot(q.x-e.x,q.z-e.z);if(d<2.5&&(!b||d<b.d))b={...q,d};}D.a=b;}   // 놓은 끝에서 이어 그리기
  CVT.show(null);CVT.dot(1,null);if(D.a){CVT.dot(0,D.a,w*CS/2);mName.textContent=`${K.n} · 이어서 누르면 계속 이어져요 · ${TOUCH.t('다른 곳에서 시작하려면 오른쪽 클릭','다 놓았으면 「그만」')}`;}else{CVT.dot(0,null);mName.textContent=`${K.n} · ① 시작점을 누르세요`;}}

// ── 옛길 (2.9.7) : 폭(좁게·넓게)과 그리는 법(곧게·곡선·손으로)을 단추로 고름 · 이미 깐 길도 종류 바꾸기 ──
const mWide=document.createElement('button'),mShape=document.createElement('button');mAuto.before(mWide,mShape);mWide.style.display=mShape.style.display='none';
{const _sm=setMode,W=['좁게 (1칸)','넓게 (2칸)'],S=['곧게','곡선','손으로'];let w=0,s=0,b=null;
 setMode=function(m,label){_sm(m,label);const t=(m==='road'||m==='curve'||m==='free')&&roadType,o=t&&B[t].old;b=o||null;if(o){w=/2$/.test(t)?1:0;s=m==='road'?0:m==='curve'?1:2;mWide.textContent='폭 : '+(LANES.is(t)?['골목 (2칸)','마을 큰길 (3칸)']:W)[w];mShape.textContent='그리기 : '+S[s];}mWide.style.display=mShape.style.display=o?'':'none';};
 const go=()=>{const k=b,t=k+(w?'2':'');if(!s)startRoad(t);else if(s===1)startCurve('curve_'+t);else startFree('free_'+t);document.querySelectorAll(`.cd[data-k="${k}"]`).forEach(e=>e.classList.add('on'));};
 mWide.onclick=()=>{if(b){w=1-w;go();}};mShape.onclick=()=>{if(b){s=(s+1)%3;go();}};}
const roadSkins=R=>R.gate||CV(R).some(c=>c.ring)||R.w>2||LANES.is(R.type)?[]:(R.w>1?['street']:['alley']).concat(['dirt','slab','cobble','gravel','brick'].map(k=>k+(R.w>1?'2':'')));
function roadSkinRow(R){const L=roadSkins(R);return L.length?`<div style="margin-top:6px">길 바꾸기</div><div class="sug">${L.map(t=>`<button data-t="${t}"${t===R.type?' style="outline:2px solid #e07a4a"':''}>${B[t].n.replace('넓은 ','')}</button>`).join('')}</div>`:'';}
function roadReskin(R,t){if(t===R.type)return;undo.push({t:'skin',id:R.id,from:R.type});bUndo.disabled=false;R.type=t;if(isOldRoad(t))for(const r of roads.values())if(r.id===R.id)r.cw=false;rebuildRoads();sfx('road');toast(`${B[t].n}로 바꿨어요`);showInfo({roadId:R.id});}

// ── 철길 놓기 (2.9.7) : 지나갈 곳을 차례로 누르면 매끈하게 이어짐 · 길 위로는 다리, 산은 굴로 저절로 · 첫 점을 다시 누르면 한 바퀴 ──
let railK=null,railP=[],railPv=null,railT=0;
const mPt=document.createElement('button'),mLoop=document.createElement('button'),mDone=document.createElement('button');mPt.textContent='↶ 한 점 지우기';mLoop.textContent='◯ 한 바퀴로 잇기';mDone.textContent='✓ 완성';mAuto.before(mPt,mLoop,mDone);
const railBtns=()=>{const on=mode==='rail';mPt.style.display=on&&railP.length?'':'none';mLoop.style.display=on&&railP.length>2?'':'none';mDone.style.display=on&&railP.length>1?'':'none';};
{const _s=stopAll;stopAll=function(){railK=null;railP=[];railPv=null;_s();railBtns();};const _m=setMode;setMode=function(m,l){_m(m,l);railBtns();};railBtns();}
function startRail(k){stopAll();railK=k;setMode('rail',`${B[k].n} · 시작할 곳을 누르세요`);}
function railBack(){if(!railP.length)return false;railP.pop();if(railPv)railHover(railPv,true);else CVT.hide();railBtns();return true;}
const nearFirst=p=>railP.length>2&&Math.hypot(p.x-railP[0][0],p.z-railP[0][1])<7;
function railShow(P,c,bad){const L=RAIL290.mkMy({id:0,p:P,c,k:'ktx'}),Q=[];for(let i=0;i<L.N;i+=2)Q.push([L.x[i],L.z[i]]);Q.push([L.x[L.N-1],L.z[L.N-1]]);CVT.show(Q,2,!!bad);return L.len;}
function railHover(p,now){railPv=p;const t=performance.now();if(!now&&t-railT<45)return;railT=t;const s0=railP[0]&&{x:railP[0][0],z:railP[0][1],k:'end'},n=B[railK].n;CVT.dot(0,s0||null,1.6);
  if(!railP.length){CVT.show(null);CVT.dot(1,{x:p.x,z:p.z},1.6);mName.textContent=`${n} · 시작할 곳을 누르세요`;return;}
  const c=nearFirst(p),P=c?railP:railP.concat([[p.x,p.z]]);CVT.dot(1,c?null:{x:p.x,z:p.z},1.6);if(P.length<2||Math.hypot(P[P.length-1][0]-P[P.length-2][0],P[P.length-1][1]-P[P.length-2][1])<3&&!c){CVT.show(null);return;}
  const bad=RAIL290.badMy(P,c),l=railShow(P,c,bad);mName.textContent=`${n} ${Math.round(l)*10}m · ${bad||(c?'누르면 한 바퀴로 이어져요':'계속 누르기 · 다 되면 「완성」')}`;}
function railClickAt(p){if(nearFirst(p))return railFinish(true);const l=railP[railP.length-1];if(l&&Math.hypot(p.x-l[0],p.z-l[1])<8)return toast('조금 더 떨어진 곳을 눌러 주세요');if(railP.length>=40)return toast('여기서 「완성」을 눌러 주세요');
  const P=railP.concat([[p.x,p.z]]);if(P.length>1){const b=RAIL290.badMy(P,false);if(b&&!/조금 더 길게/.test(b))return toast(b);}railP=P;sfx('road','rail');railBtns();railHover(p,true);}
function railFinish(c){const k=railK,r=RAIL290.addMy(railP,c,B[k].rk);if(r.bad)return toast(r.bad);undo.push({t:'rail',id:r.R.id});bUndo.disabled=false;sfx('road','rail');const st=built.some(o=>['railStation','railHalt','railFreight'].includes(o.k)&&!o.dead);stopAll();toast(`${B[k].n}을 놓았어요 (${Math.round(r.L.len)*10}m)`+(st?'':' · 옆에 「철도역」을 지으면 기차가 서요'));}
mPt.onclick=railBack;mLoop.onclick=()=>railFinish(true);mDone.onclick=()=>railFinish(false);
function railDig(id){const R=RAIL290.my.find(R=>R.id===id);if(!R)return;undo.push({t:'railDel',R:{...R}});bUndo.disabled=false;RAIL290.removeMy(id);sfx('dig');toast('철길을 허물었어요');closeInfo();}
