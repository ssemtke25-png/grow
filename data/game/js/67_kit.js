// 내 땅 키우기 · 1.0.6 한국풍 모형
//   단독주택 6가지 · 자동차 7가지 : Kenney 모형(CC0)을 우리 색으로 다시 칠함 (data/game/models/kr_kit.json 하나에 모음)
//   아파트(저층·고층) : 우리가 새로 만든 판상형 (베란다 유리줄 · 옥상 기계실 · 꼭대기 색띠 · 옆벽 동 번호)
const KIT_ON=!!window.KIT;
function kitDec(m){const bin=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let q=0;q<b.length;q++)a[q]=b.charCodeAt(q);return a.buffer;};
  const p=new Uint16Array(bin(m.p)),c=new Uint8Array(bin(m.c)),k=new Uint8Array(bin(m.k)),s=new Uint8Array(bin(m.s)),ix=new Uint16Array(bin(m.i)),n=c.length,P=new Float32Array(n*3);
  for(let q=0;q<n;q++)for(let a=0;a<3;a++)P[q*3+a]=m.mn[a]+(m.mx[a]-m.mn[a])*p[q*3+a]/65535;
  return{P,c,k,s,ix,n,pal:m.pal.map(h=>new THREE.Color('#'+h)),w:m.w||[]};}
// 꼭짓점 색으로 칠한 모양 만들기 · col(종류) 가 색을 주면 그 색 × 원래 밝기 · 없으면 원래 색
function kitGeo(d,col,pick){const T=d.ix,sel=[];for(let t=0;t<T.length;t+=3)if(pick(d.k[T[t]]))sel.push(t);
  const n=sel.length*3,P=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
  for(const t of sel)for(let e=0;e<3;e++){const v=T[t+e];P[o*3]=d.P[v*3];P[o*3+1]=d.P[v*3+1];P[o*3+2]=d.P[v*3+2];const cc=col(d.k[v]);
    if(cc){const f=d.s[v]/100;C[o*3]=cc.r*f;C[o*3+1]=cc.g*f;C[o*3+2]=cc.b*f;}else{const b=d.pal[d.c[v]];C[o*3]=b.r;C[o*3+1]=b.g;C[o*3+2]=b.b;}o++;}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));G.computeVertexNormals();return G;}
function kitMerge(L){let n=0;for(const g of L)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let at=0;
  for(const g of L){P.set(g.attributes.position.array,at*3);N.set(g.attributes.normal.array,at*3);C.set(g.attributes.color.array,at*3);at+=g.attributes.position.count;}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));G.computeBoundingSphere();return G;}
const kitCol=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),cc=new THREE.Color(c);for(let q=0;q<n;q++){a[q*3]=cc.r;a[q*3+1]=cc.g;a[q*3+2]=cc.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};

// ── 단독주택 : 지붕(적갈 기와·청기와·회색·주황·밤색) · 벽(흰·크림·베이지·연회색·빨간 벽돌) ──
const KH_ROOF=['#9c4434','#3d5c86','#5b6068','#b86a35','#6b4a3a','#2f5a5e'],KH_WALL=['#f3efe6','#efe3c8','#e4d6bf','#dcd6cc','#b5654a','#f1ebe0'],KH_TRIM=['#5b524a','#4d5058','#6b5a4a'];
const KHC={};let KHD=null;
function kitHouseGeo(v,ri,wi,ti){const key=v+'|'+ri+'|'+wi+'|'+ti;if(KHC[key])return KHC[key];const d=KHD[v],R=new THREE.Color(KH_ROOF[ri]),W=new THREE.Color(KH_WALL[wi]),T=new THREE.Color(KH_TRIM[ti]);
  const body=kitGeo(d,k=>k===1?R:k===2?W:k===3?T:null,k=>k!==4),glass=kitGeo(d,()=>null,k=>k===4);glass.deleteAttribute('color');
  return KHC[key]={body,glass};}
function kitHouse(m,h){for(const c of m.children.slice())m.remove(c);const keys=Object.keys(KHD),v=keys[h%keys.length];let ri=(h>>3)%KH_ROOF.length,wi=(h>>7)%KH_WALL.length;
  if(KH_WALL[wi]==='#b5654a'&&(ri===0||ri===3||ri===4))ri=1;   // 벽돌집엔 붉은 지붕 말고
  const G=kitHouseGeo(v,ri,wi,(h>>11)%KH_TRIM.length),a=new THREE.Mesh(G.body,VCM),b=new THREE.Mesh(G.glass,winM);for(const x of[a,b]){x.castShadow=x.receiveShadow=true;m.add(x);}}

// ── 아파트 (판상형) : 흰 벽 · 층마다 베란다 유리줄과 난간 · 세대 나누는 세로줄 · 1층 필로티 · 꼭대기 색띠 · 옥상 기계실 · 옆벽 동 번호 ──
const KA_ACC=['#2f7d6a','#3d5c86','#9c4434','#c9822f','#5a6b3a','#6b4a7a'];
function kitApt(m,k,h){for(const c of m.children.slice())m.remove(c);const hi=k==='aptH',F=hi?12:5,fh=1.4,W=5.6,D=2.6,z0=-.3,gnd=hi?1.3:.2,H=gnd+F*fh,acc=KA_ACC[h%KA_ACC.length],wall=hi?'#f2f2ee':'#efe8da';
  box(m,W,H,D,wall,0,H/2,z0);
  if(hi){box(m,W-.6,gnd,D-.5,'#8f8a82',0,gnd/2,z0);for(const x of[-W/2+.25,0,W/2-.25])box(m,.35,gnd,.35,wall,x,gnd/2,z0+D/2-.25);}   // 1층 필로티 (기둥 사이로 지나감)
  for(let f=0;f<F;f++){const y=gnd+f*fh;
    const g=new THREE.Mesh(new THREE.BoxGeometry(W*.9,fh*.5,D+.06),winM);g.position.set(0,y+fh*.55,z0);m.add(g);   // 앞뒤 유리 (밤엔 불)
    box(m,W*.94,.12,.32,'#e2e2de',0,y+.08,z0+D/2+.14);box(m,W*.94,.32,.06,'#d6d8dc',0,y+.28,z0+D/2+.29);}   // 베란다 바닥 · 난간
  for(const x of[-W/3,0,W/3])box(m,.14,H-gnd,.42,'#d3d5d9',x,gnd+(H-gnd)/2,z0+D/2+.2);   // 세대 나누는 벽
  box(m,W+.1,.55,D+.1,acc,0,H+.27,z0);   // 꼭대기 색띠
  box(m,1.7,1.5,1.5,wall,-.8,H+1.1,z0-.2);box(m,1.75,.3,1.55,acc,-.8,H+1.95,z0-.2);cyl(m,.45,.45,.9,'#c9ccd1',1.4,H+1,z0-.3,10);   // 옥상 기계실 · 물탱크
  box(m,.06,Math.min(H*.35,6),D*.55,acc,W/2+.03,H-Math.min(H*.35,6)/2-.1,z0);box(m,.06,Math.min(H*.35,6),D*.55,acc,-W/2-.03,H-Math.min(H*.35,6)/2-.1,z0);   // 옆벽 색 줄
  box(m,1.6,.14,.9,acc,0,(hi?gnd:1.4)+.05,z0+D/2+.5);   // 들어가는 곳 지붕
  const no=String(101+(h>>5)%(hi?14:8));txtPlane(m,no,1.5,.75,wall,'#3a4656',W/2+.05,H-1.9,z0-.45,Math.PI/2);txtPlane(m,no,1.5,.75,wall,'#3a4656',-W/2-.05,H-1.9,z0-.45,-Math.PI/2);}   // 동 번호
MAKE.aptL=function(){const g=new THREE.Group();g.userData.kitA=1;kitApt(g,'aptL',0);return g;};
MAKE.aptH=function(){const g=new THREE.Group();g.userData.kitA=1;kitApt(g,'aptH',0);return g;};

if(KIT_ON){KHD={};for(const v in KIT.house)KHD[v]=kitDec(KIT.house[v]);
  MAKE.house=function(){const g=new THREE.Group();g.userData.kitH=1;kitHouse(g,0);return g;};}
{const _vm=varyModel;varyModel=function(m,k,i0,j0){const h=hashStr(k+'v'+i0+','+j0)>>>0;if(m.userData.kitH){kitHouse(m,h);return;}if(m.userData.kitA){kitApt(m,k,h);return;}_vm(m,k,i0,j0);};}

// (색칠한 차체와 나머지는 재질을 따로 씀 : 같이 쓰면 three r128 에서 그림이 깨짐)
// ── 자동차 : 승용차·SUV·해치백·승합차 + 택시·택배차·화물차 · 차체 색은 하나씩 (흰·은·검정·회색이 많게) ──
CARC.length=0;CARC.push('#f2f2f2','#f2f2f2','#f2f2f2','#f2f2f2','#2b2b2b','#2b2b2b','#2b2b2b','#a7adb5','#a7adb5','#a7adb5','#6b7078','#6b7078','#1f3d6b','#8a2a2a','#c9c2b3','#3a4a3a');
const KC={},KCT=['sedan','suv','hatchback-sports','van','taxi','delivery','truck'],KPRIV=['sedan','sedan','sedan','suv','suv','hatchback-sports','van'];
if(KIT_ON){const wheelG=(w)=>{const L=[];for(const[x,y,z,r,t]of w){const c=new THREE.CylinderGeometry(r,r,Math.max(.1,t),10).toNonIndexed();c.rotateZ(Math.PI/2);c.translate(x,y,z);c.computeVertexNormals();L.push(kitCol(c,'#2a2a2e'));}return L;};
  const CM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}),CM2=CM.clone(),WH=new THREE.Color('#ffffff');
  const mk=(g,cap,mt=CM2)=>{const m=new THREE.InstancedMesh(g,mt,cap);if(mt===CM)m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);m.count=0;m.frustumCulled=false;m.castShadow=true;scene.add(m);return m;};
  for(const t of KCT){const d=kitDec(KIT.car[t]),paint=kitGeo(d,k=>k===1?WH:null,k=>k===1),rest=kitMerge([kitGeo(d,()=>null,k=>k!==1),...wheelG(d.w)]);
    const a=mk(paint,CMAX,CM),b=mk(rest,CMAX);
    const pa=KPRIV.includes(t)?mk(paint,PMAX,CM):null,pb=pa?mk(rest,PMAX):null;
    KC[t]={a,b,pa,pb,n:0,pn:0};}
  const typeOf=ref=>{if(ref.svc){const k=ref.svc.kind;return k==='택시'?'taxi':k==='택배차'?'delivery':k==='화물차'?'truck':k==='관광버스'?'van':KPRIV[(hashStr(String(ref.svc.t)+k)>>>0)%KPRIV.length];}
    const r=ref.r;if(r){if(r.ct==null)r.ct=KPRIV[(hashStr(r.id+'ct')>>>0)%KPRIV.length];return r.ct;}return 'sedan';};
  carDraw=function(T,f,col,ref,nc,dG){if(!pathReady(T)||!T.p)return nc;const v=T.v||vpoly(T.p);T.dl=T.dl||0;const dd=Math.min(v.len,Math.max(0,f*T.dur-T.dl)*v.len/(T.dur*.8));if(dd>=v.len-.05)return nc;const q=polyAt(v,dd,0);
    if(dG>0&&dd<v.len-1&&carStop(q))T.dl+=dG;else if(dG>0&&inZone(q.x,q.z))T.dl+=dG*.45;
    const y=surfY(q.x,q.z);_q.setFromAxisAngle(UP,Math.atan2(q.dx,q.dz));_r.compose(_v.set(q.x,y,q.z),_q,_s.setScalar(.86));
    const K=KC[typeOf(ref)];if(K.n<CMAX){K.a.setMatrixAt(K.n,_r);K.b.setMatrixAt(K.n,_r);K.a.setColorAt(K.n,_c.set(col));K.n++;}
    drawnCars.push({...ref,T,x:q.x,y,z:q.z});return nc+1;};
  const _dw=drawWalkers;drawWalkers=function(now){for(const t of KCT)KC[t].n=0;_dw(now);cBody.count=cTop.count=0;
    for(const t of KCT){const K=KC[t];K.a.count=K.b.count=K.n;K.a.instanceMatrix.needsUpdate=K.b.instanceMatrix.needsUpdate=true;if(K.a.instanceColor)K.a.instanceColor.needsUpdate=true;}};
  const _pc=parkCars;parkCars=function(){_pc();for(const t of KCT)KC[t].pn=0;const Mx=new THREE.Matrix4(),C=new THREE.Color();
    for(let n=0;n<pBody.count;n++){const K=KC[KPRIV[(hashN(n*7+3)>>>0)%KPRIV.length]];pBody.getMatrixAt(n,Mx);pBody.getColorAt(n,C);K.pa.setMatrixAt(K.pn,Mx);K.pb.setMatrixAt(K.pn,Mx);K.pa.setColorAt(K.pn,C.set(CARC[(hashN(n*13+1)>>>0)%CARC.length]));K.pn++;}
    pBody.count=pTop.count=0;for(const t of KPRIV){const K=KC[t];K.pa.count=K.pb.count=K.pn;K.pa.instanceMatrix.needsUpdate=K.pb.instanceMatrix.needsUpdate=true;if(K.pa.instanceColor)K.pa.instanceColor.needsUpdate=true;}};}

// ── 공장 : Kenney 공업 모형(CC0)을 흰 벽 + 파란 지붕 패널로 (우리 공단 느낌) · 간판·굴뚝 연기는 그대로 ──
const KI={},KIC={};if(KIT_ON&&KIT.ind)for(const v in KIT.ind)KI[v]=kitDec(KIT.ind[v]);
function kitInd(g,v,W,D,x=0,z=0,panel='#4f7fae',wall='#ece8de'){const d=KI[v];if(!d)return 0;const key=v+panel+wall;
  if(!KIC[key]){const P=new THREE.Color(panel),Wc=new THREE.Color(wall);const body=kitGeo(d,k=>k===1?P:k===2?Wc:null,k=>k!==4),glass=kitGeo(d,()=>null,k=>k===4);glass.deleteAttribute('color');
    const bb=new THREE.Box3().setFromBufferAttribute(body.attributes.position),c=bb.getCenter(new THREE.Vector3());for(const q of[body,glass])q.translate(-c.x,-bb.min.y,-c.z);KIC[key]={body,glass,sx:bb.max.x-bb.min.x,sz:bb.max.z-bb.min.z,sy:bb.max.y-bb.min.y};}
  const K=KIC[key],s=Math.min(W/K.sx,D/K.sz);for(const[q,mt]of[[K.body,VCM],[K.glass,winM]]){const m=new THREE.Mesh(q,mt);m.scale.setScalar(s);m.position.set(x,0,z);m.castShadow=m.receiveShadow=true;g.add(m);}
  return K.sy*s;}   // 높이를 돌려줌
if(KIT_ON&&KI.k){Object.assign(MAKE,{
  factoryS(){const g=new THREE.Group(),h=kitInd(g,'k',3.5,3.3);cyl(g,.22,.28,h+1.6,'#c9ccd1',1.2,(h+1.6)/2,-1.1,8);g.userData.chims=[[1.2,h+1.8,-1.1]];txtPlane(g,'새싹공업',1.8,.45,'#1f6f4a','#ffffff',0,Math.min(1.5,h*.7),1.72);return g;},
  warehouse(){const g=new THREE.Group(),h=kitInd(g,'s',5.6,3.6,0,0,'#6b7d8f');txtPlane(g,'새싹물류',2.2,.5,'#f28c28','#ffffff',0,Math.min(1.7,h*.7),1.84);return g;},
  factoryL(){const g=new THREE.Group(),h=kitInd(g,'h',5.6,5.2);cyl(g,.45,.55,h+4.2,'#b33a3a',1.8,(h+4.2)/2,-1.6,10);cyl(g,.47,.47,.6,'#f4f1ea',1.8,h+2.8,-1.6,10);g.userData.chims=[[1.8,h+4.4,-1.6]];
    txtPlane(g,'새싹산업',2.4,.55,'#1f4ea3','#ffffff',.9,Math.min(2.3,h*.7),2.65);return g;},
  factoryX(){const g=new THREE.Group(),h=kitInd(g,'p',8.8,6,0,-1.4,'#3d6fa8','#f4f3ee');kitInd(g,'detail-tank-large',2.2,2.2,3.6,2.9);kitInd(g,'water-tower',1.6,1.6,-3.9,2.9);
    g.userData.chims=[[-2.6,10.2,-3.6],[2.6,10.2,-3.6]];for(const x of[-2.6,2.6]){cyl(g,.6,.7,10,'#f4f1ea',x,5,-3.6,10);cyl(g,.62,.62,.8,'#d6202b',x,9.4,-3.6,10);}
    box(g,4.6,.08,2.4,'#8a8f96',0,.05,3.4);for(let q=0;q<3;q++)box(g,.08,.02,1.6,'#ffffff',-1.4+q*1.4,.1,3.4);txtPlane(g,'새싹전자',4.4,1,'#1f4ea3','#ffffff',0,Math.min(3.2,h*.75),1.66);return g;}});}

// ════════════════════════════════════════════════════════════════
//  1.0.7 나무·덤불·바위·풀 (KayKit Forest Nature Pack · CC0) · 벤치·소화전 (KayKit City Builder Bits · CC0)
// ════════════════════════════════════════════════════════════════
const KN={};
if(KIT_ON&&KIT.nat)for(const gk in KIT.nat)KN[gk]=KIT.nat[gk].map(m=>{const G=kitGeo(kitDec(m),()=>null,()=>true);G.computeBoundingBox();const b=G.boundingBox;return{G,h:b.max.y,w:Math.max(b.max.x-b.min.x,b.max.z-b.min.z)};});
if(KIT_ON&&KIT.prop)for(const pk in KIT.prop){const G=kitGeo(kitDec(KIT.prop[pk]),()=>null,()=>true);G.computeBoundingBox();const b=G.boundingBox;KN[pk]=[{G,h:b.max.y,w:Math.max(b.max.x-b.min.x,b.max.z-b.min.z)}];}
// 모형 하나 세우기 : 높이 H 로 맞춤 · v 로 모양 고르기 · ry 돌리기
function natAt(g,grp,v,x,z,H,ry=0){const L=KN[grp];if(!L||!L.length)return null;const K=L[(v>>>0)%L.length],m=new THREE.Mesh(K.G,VCM);m.scale.setScalar(H/K.h);m.position.set(x,0,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;g.add(m);return m;}
const natH=(x,z,s,t)=>hashStr(t+x.toFixed(2)+','+z.toFixed(2)+','+s)>>>0;
if(KN.round&&KN.pine){
  // 나무 그리는 곳(공원·숲·대로 가운데·회전교차로)은 모두 treeAt 을 씀 → 바꿔 끼움 · 같은 자리는 늘 같은 나무 (길 고칠 때 나무가 바뀌지 않게) · 길 가운데 나무는 길마다 한 종류
  treeAt=function(g,x,z,s=1,c='#3f8f3f',seed){const pine=c==='#357d3a',v=seed!=null?hashStr('rt'+seed)>>>0:natH(x,z,s,'t');natAt(g,pine?'pine':'round',v,x,z,(pine?3.1:2.6)*s,(v%628)/100);};
  const fill=(g,grp,H,h)=>{for(const c of g.children.slice())g.remove(c);natAt(g,grp,h,0,0,H,(h%628)/100);};
  MAKE.tree=function(){const g=new THREE.Group();g.userData.kitN=['round',3];fill(g,'round',3,0);return g;};
  MAKE.pine=function(){const g=new THREE.Group();g.userData.kitN=['pine',3.6];fill(g,'pine',3.6,0);return g;};
  MAKE.bush=function(){const g=new THREE.Group();g.userData.kitN=['bush',.85];fill(g,'bush',.85,0);return g;};
  MAKE.rock=function(){const g=new THREE.Group();g.userData.kitN=['rock',1.1];fill(g,'rock',1.1,0);return g;};
  {const _vm=varyModel;varyModel=function(m,k,i0,j0){const N=m.userData.kitN;if(N){const h=hashStr(k+'n'+i0+','+j0)>>>0;fill(m,N[0],N[1]*(.85+(h>>9)%30/100),h);return;}_vm(m,k,i0,j0);};}
  // 숲 : 소나무와 둥근 나무 섞고 · 덤불·바위·풀
  MAKE.forest=function(){const g=new THREE.Group();box(g,5.8,.08,5.8,'#5f9a4a',0,.04,0);
    for(let k=0;k<9;k++){const x=-2+(k%3)*2+((k*37)%7-3)*.1,z=-2+Math.floor(k/3)*2+((k*53)%7-3)*.1;natAt(g,k%3===1?'round':'pine',k*7+1,x,z,(k%3===1?2.7:3.3)*(1+(k%4)*.1),k*1.7);}
    for(const[x,z,n]of[[-1,-1,0],[1.1,.9,1],[-1.2,1.1,2]])natAt(g,'bush',n,x,z,.7,n);for(const[x,z,n]of[[1.2,-1.1,0],[-2.5,.1,1]])natAt(g,'rock',n,x,z,.7,n*2);
    for(const[x,z,n]of[[.1,-2.3,0],[2.4,.2,1],[-.1,2.4,0],[0,0,1]])natAt(g,'grass',n,x,z,.45,n);return g;};
  // 공원 · 작은 공원 · 연못 : 덤불·바위 조금 더
  const addN=(k,L)=>{const f=MAKE[k];if(!f)return;MAKE[k]=function(){const g=f();for(const[grp,x,z,H,n]of L)natAt(g,grp,n,x,z,H,n);return g;};};
  addN('parkS',[['bush',-1.4,1.3,.6,0],['bush',.2,-1.45,.55,1],['grass',-.3,1.3,.4,0]]);
  addN('park',[['bush',-1.6,-3.2,.7,0],['bush',3.2,1.6,.7,1],['bush',-3.2,-1.4,.6,2],['bush',1.4,3.2,.6,3],['grass',-1.5,1.5,.45,0],['grass',1.6,-1.6,.45,1]]);
  addN('pond',[['rock',-3.3,3,.8,0],['rock',-2.6,3.4,.5,2],['bush',3.6,-1.6,.6,1]]);}
if(KN.bench){
  MAKE.bench=function(){const g=new THREE.Group();const b=natAt(g,'bench',0,0,0,.5);if(b){b.scale.setScalar(1.3/KN.bench[0].w);b.position.y=0;}return g;};
  MAKE.hydrant=function(){const g=new THREE.Group();natAt(g,'firehydrant',0,0,0,.38);return g;};}

// ════════════════════════════════════════════════════════════════
//  1.0.7 주민 : Kenney Blocky Characters 2.0 (CC0) · 옷 11가지 (kr_people.jpg 한 장에 모음) · 다리·팔·몸·머리 따로 움직임
//    (휠체어·로봇·좀비 등은 뺌) · 어린이는 수염 없는 얼굴 옷만
// ════════════════════════════════════════════════════════════════
const PPL={};
if(KIT_ON&&KIT.ppl){const P=KIT.ppl,KS=.72,tex=new THREE.TextureLoader().load(`data/game/models/kr_people.jpg?v=${GAME_V}`);tex.flipY=false;
  const mat=new THREE.MeshStandardMaterial({map:tex,roughness:.85});
  mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float skin;').replace('#include <uv_vertex>','#ifdef USE_UV\n  vUv=(uv+vec2(mod(skin,4.0),floor(skin/4.0+.01)))*.25;\n#endif');};
  for(const name in P.parts){const d=P.parts[name],G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(d.p.map(v=>v*KS),3));G.setAttribute('uv',new THREE.Float32BufferAttribute(d.uv,2));G.setIndex(d.i);G.computeVertexNormals();
    const sk=new THREE.InstancedBufferAttribute(new Float32Array(MAXW),1);G.setAttribute('skin',sk);const m=new THREE.InstancedMesh(G,mat,MAXW);m.count=0;m.frustumCulled=false;m.castShadow=true;scene.add(m);
    PPL[name]={m,sk,pv:d.piv.map(v=>v*KS)};}
  const ALL=P.skins.map((c,n)=>n),KID=P.kid,skinOf=r=>{const L=r.sc<.56?KID:ALL;return L[(hashStr(r.id+'skin')>>>0)%L.length];};
  const POSE=[['leg-left',1],['leg-right',-1],['arm-left',-.8],['arm-right',.8],['torso',0],['head',0]];
  wPose=function(nd,r,sw){if(r.skin==null)r.skin=skinOf(r);for(const[k,f]of POSE){const q=PPL[k];part(q.m,nd,q.pv[0],q.pv[1],q.pv[2],sw*f);q.sk.setX(nd,r.skin);}};
  const _dw=drawWalkers;drawWalkers=function(now){_dw(now);const nd=wBody.count;wLeg.count=wBody.count=wHead.count=wHair.count=0;
    for(const k in PPL){const q=PPL[k];q.m.count=nd;q.m.instanceMatrix.needsUpdate=true;q.sk.needsUpdate=true;}};}
// 모형 파일을 못 불러왔을 때도 새 꾸미기가 고장 나지 않게
for(const k of['pine','bush','rock','hydrant'])if(!MAKE[k])MAKE[k]=function(){const g=new THREE.Group();treeAt(g,0,0,k==='pine'?1.2:.45);return g;};
