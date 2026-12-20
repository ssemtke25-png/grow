// 내 땅 키우기 · 바깥길 · 이사 · 다른 도시 나들이 · 일하는 차 · 지나가는 차 · 세워 둔 차 · 창문 불빛 · 빈집 · 주민 개그 (0.7)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  1. 바깥길 : 지도 끝(마을 밖)과 이어진 길 · 새 마을은 처음부터 하나 깔려 있음 · 허물 수 없음
//     서쪽 끝 「예천 방향」 · 동쪽 끝 「안동 방향」 (도청 신도시는 예천군 호명면과 안동시 풍천면에 걸쳐 있음)
// ════════════════════════════════════════════════════════════════
B.gate={n:'마을 밖',ic:'🛣'};
const GATE_LIM=()=>HX-12;
function gateSide(x,z){const l=GATE_LIM();return x<-l?'W':x>l?'E':z<-(HZ-12)?'N':z>HZ-12?'S':null;}
const GATE_NAME={W:'예천 방향',E:'안동 방향',N:'마을 밖',S:'마을 밖'};
// 바깥과 이어진 끝 칸 (쪽마다 하나)
function gateEnds(){const best={};for(const[k,r]of roads){if(r.tn||r.br)continue;const[i,j]=k.split(',').map(Number),x=cx(i),z=cz(j),sd=gateSide(x,z);if(!sd)continue;
    const far=sd==='W'?-x:sd==='E'?x:sd==='N'?-z:z;if(!best[sd]||far>best[sd].far)best[sd]={k,i,j,x,z,far,sd};}
  return Object.values(best);}
function edgeI(sd,w){const a=Math.ceil((-(HX-5))/CS),b=Math.floor((HX-5)/CS)-w;return sd==='W'?a:b;}
function edgeJ(sd,w){const a=Math.ceil((-(HZ-5))/CS),b=Math.floor((HZ-5)/CS)-w;return sd==='N'?a:b;}
// 길 끝에서 지도 끝까지 바깥길 깔기 (막히면 줄을 조금씩 옮겨 봄)
function tryGateFrom(start,sd,type){const w=B[type].road;
  for(let t=0;t<=24;t++){const dj=t%2?-(t+1)>>1:t>>1;let end;if(sd==='W'||sd==='E')end=[edgeI(sd,w),start[1]+dj*4];else end=[start[0]+dj*4,edgeJ(sd,w)];
    const st=strokeCells(start,end,w);if(checkStroke(st))continue;if([...st.cells.keys()].some(k=>roads.has(k)&&!(k===key(...start))))continue;
    const{id,added}=addStroke(type,st,{noJoin:true});if(added){RR[id].gate=1;return id;}}
  return null;}
function fixGateGap(){let bad=0;for(const R of Object.values(RR)){if(!R.gate)continue;let touch=false;   // 0.8.1 : 다른 길과 안 닿은 바깥길은 다시 깔기
    for(const[k,r]of roads){if(r.id!==R.id)continue;const[i,j]=k.split(',').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=roads.get(key(i+a,j+b));if(q&&q.id!==R.id&&!RR[q.id].gate){touch=true;break;}}if(touch)break;}
    if(!touch){removeRoad(R.id);bad++;}}return bad;}
function ensureGate(){const fixed=fixGateGap();if(fixed)rebuildRoads();else if(gateEnds().length)return false;let made=0;
  const cand=Object.values(RR).filter(R=>R.path&&R.path.length>1&&!CV(R).some(c=>c.ring)).sort((a,b)=>({blvd:3,street:2,alley:1}[b.type]-{blvd:3,street:2,alley:1}[a.type])||b.path.length-a.path.length);
  for(const R of cand.slice(0,6)){for(const end of[0,1]){const P=R.path,n=end?P.length-1:0,c=P[n],o=P[end?n-1:1],d=[c[0]-o[0],c[1]-o[1]];
      const sd=d[0]<0?'W':d[0]>0?'E':d[1]<0?'N':'S',nw=B.street.road,off=Math.floor((R.w-nw)/2);   // 0.8.1 : 큰길 끝에 딱 붙여 · 가운데 맞춰 시작 (서·북쪽 틈 고침)
      const start=d[0]?[d[0]<0?c[0]-nw:c[0]+R.w,c[1]+off]:[c[0]+off,d[1]<0?c[1]-nw:c[1]+R.w];if(gateEnds().some(g=>g.sd===sd))continue;
      if(tryGateFrom(start,sd,'street'))made++;}if(made>=2)break;}
  if(!made&&!Object.keys(RR).length){   // 새 마을 : 도청 남쪽으로 서쪽 끝 ↔ 동쪽 끝 바깥길
    const[,j0]=cellOf(dX,dZ+60);const w=B.street.road;
    for(let t=0;t<30&&!made;t++){const j=j0+(t%2?-1:1)*Math.ceil(t/2)*3;const st=strokeCells([edgeI('W',w),j],[edgeI('E',w),j],w);if(checkStroke(st))continue;const{id,added}=addStroke('street',st,{noJoin:true});if(added){RR[id].gate=1;made++;}}}
  if(made){rebuildRoads();if(!LOADING)news('마을과 바깥을 잇는 길이 생겼어요. 이 길로 새 가족이 이사 와요','🛣');}return made>0;}
// 바깥길 표지판
function gateDeco(deco){for(const g of gateEnds()){if(g.sd==='N'||g.sd==='S')continue;const R=RR[roads.get(g.k).id];if(!R)continue;
    const grp=new THREE.Group(),t=g.sd==='W'?'← '+GATE_NAME.W:GATE_NAME.E+' →';cyl(grp,.12,.12,5,'#8a96a6',-2,2.5,0,6);cyl(grp,.12,.12,5,'#8a96a6',2,2.5,0,6);
    txtPlane(grp,t,5.2,1.3,'#1f6f4a','#ffffff',0,4.6,.02);txtPlane(grp,t,5.2,1.3,'#1f6f4a','#ffffff',0,4.6,-.02,Math.PI);
    const z=(g.j+R.w)*CS+1.2,x=g.x+(g.sd==='W'?6:-6);grp.position.set(x,groundAt(x,z),z);grp.rotation.y=Math.PI/2;deco.add(grp);}}
// 마을 안에서 길 찾기에 쓰는 「마을 밖」 자리
let GATES=[];
function buildGates(){GATES=gateEnds().map(g=>({uid:'gate'+g.sd,k:'gate',sd:g.sd,door:RI.get(g.k),doorPt:[g.x,g.z],g:{position:new THREE.Vector3(g.x,groundAt(g.x,g.z),g.z)},i0:g.i,j0:g.j}))
  .filter(G=>G.door!==undefined);}
const gateFor=h=>{let b=null,bd=1e18;for(const G of GATES){if(fieldFor(G.door)[h.door]<0)continue;const d=d2(h,G);if(d<bd){bd=d;b=G;}}return b;};

// ════════════════════════════════════════════════════════════════
//  2. 이사 : 새 집이 생기면 바깥길에서 이삿짐 트럭이 들어옴 · 바깥과 안 이어진 집은 빈집
// ════════════════════════════════════════════════════════════════
const KNOWN_HOMES=new Set();let homesInit=false;const MOVERS=[];
function makeMover(){const g=new THREE.Group();box(g,1.2,1.3,2.2,'#f4f1ea',0,1.0,-.5);box(g,1.15,.9,1.0,'#2f6fd0',0,.75,1.15);box(g,1.0,.35,.06,'#cfe3f2',0,.95,1.66);
  txtPlane(g,'이사',1.0,.5,'#f4f1ea','#2f6fd0',.61,1.1,-.5,Math.PI/2);txtPlane(g,'이사',1.0,.5,'#f4f1ea','#2f6fd0',-.61,1.1,-.5,-Math.PI/2);g.scale.setScalar(.8);return g;}
function newHomes(homes){const fresh=[];for(const h of homes){const id=h.k+'@'+h.i0+','+h.j0;if(!KNOWN_HOMES.has(id)){KNOWN_HOMES.add(id);if(homesInit)fresh.push(h);}}homesInit=true;
  for(const h of fresh.slice(0,6)){const G=gateFor(h);if(!G)continue;const p=polyFor(G,h);if(!p)continue;const m=makeMover();scene.add(m);MOVERS.push({h,p:vpoly(p),t0:gameMin,dur:Math.max(6,Math.min(180,p.len/3)),m});}}
function moverTick(){for(let n=MOVERS.length-1;n>=0;n--){const M0=MOVERS[n],f=(gameMin-M0.t0)/M0.dur;
    if(f>=1||!built.includes(M0.h)){scene.remove(M0.m);MOVERS.splice(n,1);if(f>=1&&built.includes(M0.h))news(`${addrText(M0.h)} ${B[M0.h.k].n}에 새 가족이 이사 왔어요!`,'🚚',{o:M0.h});continue;}
    const q=polyAt(M0.p,Math.max(0,f)*M0.p.len,0);M0.m.position.set(q.x,surfY(q.x,q.z),q.z);if(q.dx||q.dz)M0.m.rotation.y=Math.atan2(q.dx,q.dz);}}
// 아파트·빌라는 만족도 따라 일부만 참 (꽉 차면 창문 불이 다 켜짐)
const MULTI={villa:1,aptL:1,aptH:1,officetel:1};
function occOf(h){if(!MULTI[h.k])return 1;return Math.max(.45,Math.min(1,.45+(((h.hap||50)-45)/40)*.55));}

// ── 빈집 · 입주자 모집 · 바깥길 없음 표시 ──
const signG=new THREE.Group();scene.add(signG);const SIGNTX={};
function signTex(t,bg,fg){const k=t+bg;if(SIGNTX[k])return SIGNTX[k];const c=document.createElement('canvas');c.width=256;c.height=80;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,256,80);g.fillStyle=fg;g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,42);
  const tx=new THREE.CanvasTexture(c);return SIGNTX[k]=new THREE.SpriteMaterial({map:tx});}
let signT=0;function signLOD(dt){signT+=dt;if(signT<.5)return;signT=0;const cp=camera.position;for(const s of signG.children)s.visible=s.position.distanceToSquared(cp)<170*170;}
const homeSignCache=new Map();
function homeSigns(allHomes){const keep=new Set();
  for(const h of allHomes){let t=null;if(h.noGate)t=['바깥길 없음','#b33a3a'];else if(!h.people||!h.people.length)t=['빈집','#6b6b6b'];else if(MULTI[h.k]&&h.occ<.9)t=['입주자 모집','#1f6f4a'];if(!t)continue;
    keep.add(h);const mat=signTex(t[0],t[1],'#ffffff'),b=B[h.k];let s=homeSignCache.get(h);if(!s){s=new THREE.Sprite(mat);s.scale.set(3.2,1,1);homeSignCache.set(h,s);}s.material=mat;if(s.parent!==signG)signG.add(s);s.position.set(h.g.position.x,h.g.position.y+(b.pop>40?18:b.pop>10?7:4),h.g.position.z);s.visible=s.position.distanceToSquared(camera.position)<170*170;}
  for(const [h,s] of homeSignCache)if(!keep.has(h)){signG.remove(s);homeSignCache.delete(h);}}


// ════════════════════════════════════════════════════════════════
//  3. 일하는 차 · 지나가는 차 : 주민이 아닌 차 (택배차 · 택시 · 지나가는 차)
// ════════════════════════════════════════════════════════════════
let SVC=[],svcDay=-1;const OUTSTAT={day:-1,out:{},moved:0};
function planSvc(d){svcDay=d;SVC=[];const R=rng(hashStr('svc'+d)),lvK=[.5,.8,1.1,1.5][TOWN_LV]||1;
  const shops=built.filter(o=>o.door!=null&&['shop','work'].includes(B[o.k].cat)),homes=built.filter(o=>o.door!=null&&o.people&&o.people.length);
  const add=(a,b,t,kind,col)=>{const L=roadDist(a,b);if(L>=1e9||L<12)return;const dur=Math.max(4,Math.min(200,L/3.2));if(t+dur>1439)return;SVC.push({t,dur,kind,col,from:a,to:b,get p(){return this._p||(this._p=polyFor(this.from,this.to));}});};   // 길은 다닐 때 계산
  if(shops.length&&homes.length){const nT=Math.min(60,Math.round(shops.length*.6*lvK)),nX=Math.min(40,Math.round(homes.length*.08*lvK));
    for(let n=0;n<nT;n++){const s=shops[Math.floor(R()*shops.length)],h=homes[Math.floor(R()*homes.length)],t=8*60+R()*11*60;add(s,h,t,'택배차','#f4f1ea');}
    for(let n=0;n<nX;n++){const a=homes[Math.floor(R()*homes.length)],b=R()<.5?shops[Math.floor(R()*shops.length)]:homes[Math.floor(R()*homes.length)],t=6*60+R()*16*60;add(a,b,t,'택시','#f28c28');}}
  if(GATES.length>=2){const nP=Math.round((24+TOWN_LV*16));for(let n=0;n<nP;n++){const a=GATES[Math.floor(R()*GATES.length)];let b=GATES[Math.floor(R()*GATES.length)];if(a===b)b=GATES[(GATES.indexOf(a)+1)%GATES.length];
      add(a,b,5*60+R()*18*60,'지나가는 차',CARC[Math.floor(R()*CARC.length)]);}}
  if(GATES.length&&shops.length){const nG=Math.round(6+TOWN_LV*4);for(let n=0;n<nG;n++){const G=GATES[Math.floor(R()*GATES.length)],s=shops[Math.floor(R()*shops.length)];add(G,s,7*60+R()*10*60,'화물차','#9aa0a8');}}}
const SVCTXT={'택배차':['📦','새싹택배 차예요. 오늘도 상자가 한가득!'],'택시':['🚕','동네를 도는 택시예요'],'지나가는 차':['🚗','우리 마을을 지나 다른 도시로 가는 차예요'],'화물차':['🚛','마을 밖에서 가게에 물건을 싣고 와요']};

// ── 세워 둔 차 : 주차장 · 마트 · 아파트 앞 (움직이지 않아 가벼움) ──
const PMAX=600,pBody=new THREE.InstancedMesh(new THREE.BoxGeometry(1.15,.55,2.2).translate(0,.45,0),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.5}),PMAX),
  pTop=new THREE.InstancedMesh(new THREE.BoxGeometry(1.0,.42,1.2).translate(0,.92,-.1),new THREE.MeshStandardMaterial({color:'#cfe3f2',roughness:.3}),PMAX);
pBody.setColorAt(0,new THREE.Color('#ffffff'));for(const m of[pBody,pTop]){m.count=0;m.frustumCulled=false;m.castShadow=true;scene.add(m);}
function parkCars(){let n=0;const Mx=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(.72,.72,.72),V=new THREE.Vector3(),C=new THREE.Color();
  const lotN={hmart:12,pool:3,tv:4,parking:10,mart:6,aptH:4,aptL:3,officetel:3,hospital:6,terminal:5,mall:3,council:4,admin:2};
  for(const o of built){const L=lotN[o.k];if(!L||o.t<1||!o.road)continue;const R=rng(hashStr('park'+o.uid+o.i0+','+o.j0)),[w,d]=dims(o.k,o.rot),hw=w*CS/2,hd=d*CS/2,ry=o.rot*Math.PI/2;
    const full=o.k==='parking'?1:.4+.6*((o.people&&o.people.length)?Math.min(1,o.people.length/Math.max(1,B[o.k].pop)):.7);
    for(let q=0;q<L&&n<PMAX;q++){if(R()>full)continue;let lx,lz;if(o.k==='parking'){const c=q%5,rw=Math.floor(q/5);lx=-hw+1+c*(2*hw-2)/4;lz=-hd+1.6+rw*(2*hd-3.2);}else{lx=-hw+.9+q*1.5;lz=hd-.9;if(lx>hw-.9)continue;}
      const cs=Math.cos(ry),sn=Math.sin(ry),x=o.g.position.x+lx*cs+lz*sn,z=o.g.position.z-lx*sn+lz*cs;Q.setFromAxisAngle(UP,ry+(o.k==='parking'?0:Math.PI/2));
      Mx.compose(V.set(x,o.g.position.y+(o.k==='parking'?.05:.02),z),Q,S);pBody.setMatrixAt(n,Mx);pTop.setMatrixAt(n,Mx);pBody.setColorAt(n,C.set(CARC[Math.floor(R()*CARC.length)]));n++;}}
  pBody.count=pTop.count=n;pBody.instanceMatrix.needsUpdate=pTop.instanceMatrix.needsUpdate=true;if(pBody.instanceColor)pBody.instanceColor.needsUpdate=true;}

// ════════════════════════════════════════════════════════════════
//  4. 창문 불빛 : 집에 사람이 있을 때만 켜짐 (층마다) · 가게는 저녁까지 · 병원·경찰·소방·편의점은 밤새
// ════════════════════════════════════════════════════════════════
const ALLNIGHT={conv:1,hospital:1,police:1,fire:1,terminal:1,hotel:1};let litT=-1;
function litFrac(o,md){const h=md/60;if(h>=6.5&&h<17)return 0;const b=B[o.k];
  if(b.pop){const P=o.people;if(!P||!P.length)return 0;let home=0;for(const r of P){const s=stateOf(r,md);if(!s.T&&s.place===o)home++;}let f=home/P.length;
    const sleep=21.5+((hashStr(o.uid+'z')%90)/60);if(h>=sleep||h<5.5)f*=h>=sleep&&h<sleep+1.2?1-(h-sleep)/1.2:h<5.5&&h>=5?.25:0;return f;}
  if(ALLNIGHT[o.k])return 1;if(b.job&&o.staff&&o.staff.length)return h<21.5?1:0;return 0;}
function lightTick(force){const md=gameMin%1440,k=Math.floor(md/6);if(k===litT&&!force)return;litT=k;const dirty=new Set();
  for(const o of built){const W=o.winSeg;if(!W)continue;const f=litFrac(o,md),on=Math.round(f*W.boxes);if(on===W.on)continue;W.on=on;const a=W.attr.array;
    for(let b=0;b<W.boxes;b++){const v=W.rank[b]<on?1:0;a.fill(v,W.start+b*36,W.start+(b+1)*36);}dirty.add(W.attr);}
  for(const a of dirty)a.needsUpdate=true;}

// ════════════════════════════════════════════════════════════════
//  5. 주민 한마디 (가끔 웃긴 말) : 상황에 맞을 때만 · 같은 말이 계속 안 나오게 날·사람마다 섞음
// ════════════════════════════════════════════════════════════════
const GAGS={
  car:['출근길 신호가 저만 보면 빨간불이에요','라디오에서 제 신청곡이 나왔어요!','내비가 자꾸 「경로를 다시 찾습니다」 해요. 길이 또 생겼나 봐요','회전교차로에서 세 바퀴 돌았어요. 내릴 데를 놓쳤거든요','세차하자마자 새똥 맞았어요…'],
  rain:['우산 챙겼는데 해 떴어요','세차하자마자 비 와요…','장화 신고 웅덩이만 골라 밟는 중이에요'],
  snow:['눈사람 만들었는데 제설차가 데려갔어요','미끄러질까 봐 펭귄처럼 걸어요'],
  walk:['주소가 생겨서 택배가 드디어 우리 집으로 와요!','길 이름이 예뻐서 매일 걷고 싶어요','강아지가 저보다 동네 길을 더 잘 알아요','어? 마을지킴이가 뛰어다녀요! 운동하나 봐요'],
  work:['출근길이 너무 가까워서 커피 다 못 마시고 도착했어요','점심 메뉴 고르는 게 하루 중 제일 어려워요','우리 공장에서 만든 물건이 전국으로 가요!'],
  kid:['숙제는 다 했어요. 아마도요','쉬는 시간이 수업 시간보다 짧은 것 같아요','급식에 돈가스 나왔어요!!'],
  old:['우리 때는 여기가 다 논이었어','손주가 이 마을 지도를 게임으로 만든대'],
  out:['놀이공원 가고 싶은데 우리 마을엔 없어서 멀리 가요','병원이 가까이 있으면 다른 도시까지 안 갈 텐데…','큰 마트가 생기면 좋겠어요. 장 보러 멀리 가요'],
  signal:['빨간불에 혼자 서 있는데 아무도 안 지나가요…','신호 한 번에 못 건너서 두 번 기다렸어요'],
  fire:['소방관님이 너무 빨리 와서 불보다 먼저 도착했대요'],
  move:['이삿짐보다 라면 상자가 더 많아요','새집 냄새가 좋아요!']};
function gag(kind,seed){const L=GAGS[kind];if(!L)return'';return L[(hashStr(seed+'|'+Math.floor(gameMin/1440))>>>0)%L.length];}
let gagDay=-1;function gagTick(){const d=Math.floor(gameMin/1440),h=(gameMin/60)%24;if(d===gagDay||h<12||LOADING||!RES.length)return;gagDay=d;const r=RES[(hashStr('gag'+d)>>>0)%RES.length];
  const k=WEATHER.rain?'rain':WEATHER.snow?'snow':r.kind==='work'?'work':r.kind==='old'?'old':r.age<16?'kid':'walk';news(`${r.name} : 「${gag(k,r.id)}」`,'💬',{res:r.id});}
