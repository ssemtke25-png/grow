// 내 땅 키우기 · 날씨(비·천둥·장마) · 동물(강아지·고양이·왜가리) (0.7)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  1. 날씨 : 날마다 정해짐 (같은 날은 늘 같은 날씨) · 봄 가끔 비 · 7월 장마 · 여름 소나기·천둥 · 가을 맑음 · 겨울 눈
// ════════════════════════════════════════════════════════════════
const WEATHER={rain:false,snow:false,storm:false,k:0};
function WX(d){const m=GD(d).m,r=hashN(d*7+3)%100,pr=m===7?60:(m===6||m===8)?38:(m>=3&&m<=5)?25:(m>=9&&m<=11)?14:5;
  const rain=r<pr,allDay=rain&&(m===7||hashN(d*29)%4===0),h0=allDay?0:6+hashN(d*11)%9,h1=allDay?24:h0+5+hashN(d*5)%9;
  return{rain,h0,h1,storm:rain&&m>=6&&m<=8&&hashN(d*17)%3===0};}
const dayRain=d=>{const w=WX(d);return w.rain&&w.h1-w.h0>=6;};
// 빗줄기 : 카메라 둘레 상자 안에서만 (마을이 커져도 수는 그대로) · 한 번에 그리기
const RN=1800,rG=new THREE.BufferGeometry(),rA=new Float32Array(RN*6);
for(let n=0;n<RN;n++){const x=(Math.random()-.5)*160,y=Math.random()*60,z=(Math.random()-.5)*160;rA.set([x,y,z,x+.15,y+1.1,z+.05],n*6);}
rG.setAttribute('position',new THREE.BufferAttribute(rA,3));const rainL=new THREE.LineSegments(rG,new THREE.LineBasicMaterial({color:'#b9cbe0',transparent:true,opacity:.55,depthWrite:false}));
rainL.visible=false;rainL.frustumCulled=false;scene.add(rainL);
let rainSaid=-1,stormSaid=-1,flash=0,wetK=0;const GREY=new THREE.Color('#8f99a6');
function weatherTick(dt){const d=Math.floor(gameMin/1440),h=(gameMin/60)%24,w=WX(d);
  WEATHER.rain=w.rain&&h>=w.h0&&h<w.h1&&!snowing;WEATHER.snow=snowing;WEATHER.storm=WEATHER.rain&&w.storm;
  if(WEATHER.rain&&rainSaid!==d&&!LOADING){rainSaid=d;news(GD(d).m===7?'장마철이에요. 비가 많이 와요 ☔':'비가 와요. 주민들이 우산을 썼어요','☔');}
  if(WEATHER.storm&&stormSaid!==d&&!LOADING){stormSaid=d;news('천둥 번개가 쳐요! 밖에 나가는 사람이 줄었어요','⚡');}
  const gm=dt*1000/DAY_MS*1440*speed;wetK=Math.max(0,Math.min(1,wetK+(WEATHER.rain?gm/30:-gm/180)));
  // 젖은 땅 · 흐린 하늘 (그림 속임수 : 진짜 물웅덩이·반사는 무거워서 안 씀)
  const rk=WEATHER.rain?1:0;WEATHER.k+=(rk-WEATHER.k)*Math.min(1,dt*1.5);const k=WEATHER.k;
  if(k>.01){hemi.intensity*=1-.22*k;sun.intensity*=1-.65*k;scene.background.lerp(GREY,.45*k);scene.fog.color.copy(scene.background);}
  const wd=1-.22*wetK;roadMatA.color.setRGB(wd,wd,wd);roadMatB.color.copy(roadMatA.color);roadMatA.roughness=roadMatB.roughness=roadMatS.roughness=.95-.45*wetK;RTEX.wet(.95-.45*wetK);
  rainL.visible=k>.3;if(rainL.visible){rainL.position.set(controls.target.x,controls.target.y-8,controls.target.z);const a=rG.attributes.position.array,fall=dt*38;
    for(let n=0;n<RN;n++){const o=n*6;a[o+1]-=fall;a[o+4]-=fall;if(a[o+1]<0){a[o+1]+=60;a[o+4]+=60;}}rG.attributes.position.needsUpdate=true;rainL.material.opacity=.55*k;}
  // 천둥 : 번쩍
  if(WEATHER.storm&&Math.random()<dt*.07)flash=1;if(flash>0){amb.intensity+=flash*1.6;flash=Math.max(0,flash-dt*5);}}

// ════════════════════════════════════════════════════════════════
//  2. 동물 : 강아지(주민과 산책) · 고양이(가게·집 앞에서 어슬렁) · 왜가리(물 위를 날고 물가에 섬 · 경북 도새)
// ════════════════════════════════════════════════════════════════
const AM=(g,c)=>new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:c||'#ffffff',roughness:.8}),1);
function inst(geo,c,n){const m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:c||'#ffffff',roughness:.8}),n);if(!c)m.setColorAt(0,new THREE.Color('#ffffff'));m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.frustumCulled=false;m.castShadow=true;scene.add(m);return m;}
// 강아지 (주민 따라 걸음 · 50_people 의 drawWalkers 에서 그림)
const DOGMAX=200,dBody=inst(new THREE.SphereGeometry(.30,10,7).scale(.78,.78,1.28).translate(0,.32,0),null,DOGMAX),dHead=inst(new THREE.SphereGeometry(.23,10,7).translate(0,.49,.32),null,DOGMAX),
  dEar=inst(new THREE.SphereGeometry(.18,8,6).scale(1.35,.52,.42).translate(0,.69,.30),'#3a2a20',DOGMAX),dTail=inst(new THREE.BoxGeometry(.06,.06,.25).translate(0,.45,-.38).rotateX(-.5),null,DOGMAX);
const DOGC=['#c98a4b','#f2efe8','#3a2a20','#e0c08a','#8a6a4a'],DOGN=['콩이','초코','몽이','보리','두부','해피','뭉치','까미','별이','코코'];
let dogN=0;const _dm=new THREE.Matrix4(),_dq=new THREE.Quaternion(),_dv=new THREE.Vector3(),_ds=new THREE.Vector3(1,1,1),_dc=new THREE.Color();
function dogAt(r,x,y,z,ang,t){if(dogN>=DOGMAX)return;_dq.setFromAxisAngle(UP,ang);const b=Math.abs(Math.sin(t*9))*.08;_dm.compose(_dv.set(x,y+b,z),_dq,_ds);
  for(const m of[dBody,dHead,dEar,dTail])m.setMatrixAt(dogN,_dm);_dc.set(DOGC[r.dog%DOGC.length]);dBody.setColorAt(dogN,_dc);dHead.setColorAt(dogN,_dc);dTail.setColorAt(dogN,_dc);dogN++;}
function dogsDone(){for(const m of[dBody,dHead,dEar,dTail]){m.count=dogN;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}dogN=0;}
// 고양이 : 가게·시장·식당·집 앞 인도에 앉아 있다가 가끔 자리를 옮김
const CATMAX=80,kBody=inst(new THREE.SphereGeometry(.25,10,7).scale(.75,.78,1.25).translate(0,.24,0),null,CATMAX),kHead=inst(new THREE.SphereGeometry(.21,10,7).translate(0,.42,.24),null,CATMAX),
  kEar=inst(new THREE.ConeGeometry(.07,.14,4).translate(.08,.6,.24),null,CATMAX),kEar2=inst(new THREE.ConeGeometry(.07,.14,4).translate(-.08,.6,.24),null,CATMAX),kTail=inst(new THREE.BoxGeometry(.05,.05,.4).rotateX(-.9).translate(0,.4,-.32),null,CATMAX);
const CATC=['#f2a33a','#2b2b2b','#f4f1ea','#9aa0a8','#c98a4b'];let KITTY=[];
function placeCats(){KITTY=[];const L=built.filter(o=>o.door!=null&&o.doorPt&&(['market','rest','conv','mart','cafe'].includes(o.k)||(B[o.k].pop&&hashStr(o.uid+'cat')%9===0)));
  for(const o of L.slice(0,CATMAX)){const h=hashStr(o.uid+'c');KITTY.push({o,c:CATC[h%CATC.length],h});}}
function catsTick(now){const md=gameMin%1440;let n=0;
  for(const C of KITTY){if(!built.includes(C.o))continue;const hr=Math.floor(md/90),f=Math.min(1,(md%90)/12),sp=k=>{const u=((hashStr(C.h+'|'+k)>>>0)%100)/100,v=((hashStr(C.h+'r'+k)>>>0)%100)/100,P0=C.o.doorPt,gx=C.o.g.position.x-P0[0],gz=C.o.g.position.z-P0[1],gl=Math.hypot(gx,gz)||1,nx=gx/gl,nz=gz/gl;   // 0.8.1 : 문 앞에서 건물 쪽(마당·처마 밑)에만 · 차도로 안 나감
    return[P0[0]+nx*(.35+v*.6)-nz*(u-.5)*1.6,P0[1]+nz*(.35+v*.6)+nx*(u-.5)*1.6];};
    const A=sp(hr-1),Bp=sp(hr),x=A[0]+(Bp[0]-A[0])*f,z=A[1]+(Bp[1]-A[1])*f,ang=f<1?Math.atan2(Bp[0]-A[0],Bp[1]-A[1]):((C.h%628)/100);
    _dq.setFromAxisAngle(UP,ang);_dm.compose(_dv.set(x,surfY(x,z)+(f<1?Math.abs(Math.sin(now/90))*.04:0),z),_dq,_ds);for(const m of[kBody,kHead,kEar,kEar2,kTail])m.setMatrixAt(n,_dm);
    _dc.set(C.c);for(const m of[kBody,kHead,kEar,kEar2,kTail])m.setColorAt(n,_dc);n++;}
  for(const m of[kBody,kHead,kEar,kEar2,kTail]){m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}}
// 왜가리 : 회색 몸 · 흰 목 · 노란 부리 · 물 위를 천천히 날거나 물가에 서 있음
const HMAX=16,hBody=inst(new THREE.SphereGeometry(.45,10,8).scale(.7,.7,1.4),'#8f99a6',HMAX),hNeck=inst(new THREE.CylinderGeometry(.09,.11,.8,6).translate(0,.4,0).rotateX(.35).translate(0,.2,.45),'#f4f1ea',HMAX),
  hHead=inst(new THREE.SphereGeometry(.15,8,6).translate(0,.95,.75),'#f4f1ea',HMAX),hBeak=inst(new THREE.ConeGeometry(.05,.45,5).rotateX(Math.PI/2).translate(0,.93,1.05),'#e8b400',HMAX),
  hWingL=inst(new THREE.BoxGeometry(1.6,.05,.7).translate(.8,0,0),'#6f7986',HMAX),hWingR=inst(new THREE.BoxGeometry(1.6,.05,.7).translate(-.8,0,0),'#6f7986',HMAX),hLeg=inst(new THREE.CylinderGeometry(.03,.03,1.1,4).translate(0,-.75,0),'#c9a24a',HMAX);
let HERONS=null;
function findWater(){const pts=[],c=controls.target;for(let x=-HX+20;x<HX-20;x+=10)for(let z=-HZ+20;z<HZ-20;z+=10)if(isWater(x,z)){const edge=!isWater(x+6,z)||!isWater(x-6,z)||!isWater(x,z+6)||!isWater(x,z-6);pts.push([x,z,edge,(x-dX)**2+(z-dZ)**2]);}
  pts.sort((a,b)=>a[3]-b[3]);HERONS=[];const near=pts.slice(0,400);if(!near.length)return;
  for(let n=0;n<HMAX;n++){const p=near[(hashN(n*31+7)>>>0)%near.length],stand=n%2===1;let q=p;if(stand){const e=near.filter(v=>v[2]);if(e.length)q=e[(hashN(n*13)>>>0)%e.length];}HERONS.push({x:q[0],z:q[1],stand,r:12+n%4*6,h:9+n%3*3,s:.06+(n%5)*.012,ph:n*1.3});}}
const _hp=new THREE.Matrix4(),_hm=new THREE.Matrix4();
function heronTick(now){if(!HERONS)findWater();if(!HERONS||!HERONS.length)return;const t=now/1000;let n=0;
  for(const H of HERONS){let x,y,z,ang,fl=0;if(H.stand){x=H.x;z=H.z;y=groundAt(x,z)+1.2;ang=H.ph;}else{const a=H.ph+t*H.s;x=H.x+Math.cos(a)*H.r;z=H.z+Math.sin(a)*H.r;y=Math.max(groundAt(x,z),groundAt(H.x,H.z))+H.h+Math.sin(t*.7+H.ph)*.8;ang=Math.atan2(-Math.sin(a),Math.cos(a));fl=Math.sin(t*3.2+H.ph)*.55;}
    _dq.setFromAxisAngle(UP,ang);_hp.compose(_dv.set(x,y,z),_dq,_ds.set(1.3,1.3,1.3));
    for(const m of[hBody,hNeck,hHead,hBeak])m.setMatrixAt(n,_hp);
    _hm.makeRotationZ(H.stand?-1.35:fl);_hm.premultiply(_hp);hWingL.setMatrixAt(n,_hm);_hm.makeRotationZ(H.stand?1.35:-fl);_hm.premultiply(_hp);hWingR.setMatrixAt(n,_hm);
    hLeg.setMatrixAt(n,H.stand?_hp:_hm.makeScale(0,0,0));n++;}
  _ds.set(1,1,1);for(const m of[hBody,hNeck,hHead,hBeak,hWingL,hWingR,hLeg]){m.count=n;m.instanceMatrix.needsUpdate=true;}}
function natureTick(dt,now){weatherTick(dt);catsTick(now);heronTick(now);}
