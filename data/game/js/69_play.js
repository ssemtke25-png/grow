// ════════════════════════════════════════════════════════════════
// 69. 캐릭터 돌아가기 · 시작 고르기 6가지 · 주민 되어 보기 (1.0.9)
// ════════════════════════════════════════════════════════════════
{const st=document.createElement('style');st.textContent=`
#pickBack{display:none;margin-top:4px;font-family:'Jua',sans-serif;font-size:18px;padding:8px 28px;border:3px solid #c9a46a;border-radius:12px;background:#fffdf5;color:#6b4220;cursor:pointer}
#pickBack:hover{border-color:#6fb34a}.card.cur{border-color:#6fb34a!important}.card .now{display:block;font-size:13px;color:#2f9a4a;margin-top:2px}
#start .in{max-height:92vh;overflow:auto}#start button{padding:10px 12px}
#bPlay.on{background:#6fb34a;color:#fff}@media (max-width:1400px){#top button{padding-left:9px!important;padding-right:9px!important}}
#playHud{position:fixed;left:50%;bottom:34px;transform:translateX(-50%);z-index:6;display:none;align-items:center;gap:14px;background:rgba(255,250,236,.94);border:2px solid #c9a46a;border-radius:12px;padding:6px 10px 6px 16px;color:#4a2e12;box-shadow:0 2px 8px rgba(0,0,0,.15)}
#playHud b{font-family:'Jua',sans-serif;font-size:22px;font-weight:normal}#playHud small{font-size:13px;color:#7a5a3a}#playHud button{font-family:'Jua',sans-serif;font-size:16px;border:2px solid #c9a46a;border-radius:10px;background:#fff;padding:5px 14px;cursor:pointer;color:#6b4220}
#playPick{position:fixed;inset:0;z-index:30;background:rgba(40,30,20,.45);display:none;align-items:center;justify-content:center}
#playPick .in{background:#fffaf0;border:3px solid #c9a46a;border-radius:14px;padding:20px 24px;max-width:720px;width:92vw}
#playPick h2{margin:0 0 4px;font-family:'Jua',sans-serif;font-weight:normal;color:#6b4220}#playPick p{margin:0 0 12px;color:#7a5a3a;font-size:14px}
#playPick .row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}#playPick .row button{flex:1 1 130px;display:flex;align-items:center;gap:8px;padding:10px;border:2px solid #e0cfae;border-radius:10px;background:#fff;cursor:pointer;font-size:15px;color:#4a2e12}
#playPick .row button:hover{border-color:#6fb34a}#playPick .row i{display:inline-block;width:20px;height:20px;border-radius:5px;border:1px solid rgba(0,0,0,.25)}
#playPick .x{float:right;border:0;background:none;font-size:15px;color:#7a5a3a;cursor:pointer}
body.playing #bar,body.playing #strip,body.playing #tut,body.playing #info,body.playing #mode,body.playing #skRci{display:none!important}`;document.head.appendChild(st);}

// ── 1. 캐릭터 바꾸기 : 「돌아가기」 · 지금 캐릭터 표시 · Esc ──
{const pk=document.getElementById('pick'),bk=document.createElement('button');bk.id='pickBack';bk.textContent='돌아가기';pk.appendChild(bk);
  const close=()=>{pk.style.display='none';};bk.onclick=close;
  const mark=()=>{let cur=null;try{cur=localStorage.getItem('grow_hero');}catch(e){}const ks=Object.keys(CH);[...document.querySelectorAll('#cards .card')].forEach((c,n)=>{const on=ks[n]===cur;c.classList.toggle('cur',on);let s=c.querySelector('.now');if(on&&!s){s=document.createElement('small');s.className='now';s.textContent='지금 캐릭터';c.appendChild(s);}if(!on&&s)s.remove();});};
  document.getElementById('bWho').onclick=()=>{if(PLAY.on)return;mark();bk.style.display=hero?'inline-block':'none';pk.style.display='flex';};
  addEventListener('keydown',e=>{if(e.code==='Escape'&&pk.style.display==='flex'&&hero)close();});}

// ── 2. 시작 고르기 6가지 ──
const ST_LIST=[['small','home','작은 마을에서 (추천)','길 몇 개와 집 20채쯤, 가게·초등학교·공원이 있는 작은 마을에서 시작해요'],
  ['empty','farm','빈 땅에서','바깥과 이어진 큰길 하나만 있어요 · 처음부터 다 지어요'],
  ['roads','road','길만 난 신도시','본보기 도시의 길과 길 이름만 있어요 · 구역을 칠해 동네를 채워요'],
  ['core','pub','도청 앞 동네','본보기 도시에서 도청 둘레 한 동네만 남겼어요 · 4~5백 명이 살아요'],
  ['farm','farmland','강가 농촌 마을','물가 쪽에 밭·논·과수원·목장과 집 열 채쯤이 있어요'],
  ['demo','town','본보기 도시','4천 명이 사는 완성된 도시를 내 마을로 가져와 이어서 꾸며요']];
startEl.querySelector('.in').innerHTML=`<h2>어떻게 시작할까요?</h2><p>나중에 저장 창의 「새로 시작」에서 언제든 다시 고를 수 있어요</p>`+ST_LIST.map(([v,ic,t,s])=>`<button data-v="${v}"><i>${skIcon(ic)}</i><div><b>${t}</b><small>${s}</small></div></button>`).join('');
function stSample(fn){toast('본보기 도시에서 가져오는 중이에요…');fetch(`data/game/sample_${PLACE}.json?v=${GAME_V}`,{cache:'no-cache'}).then(r=>r.json()).then(s=>{const o=fn(s);delete o.z;delete o.f;openTown(JSON.stringify(o));}).catch(e=>{console.warn(e);toast('본보기 도시를 못 불러왔어요');});}
const stLv=pop=>{let lv=0;LEVELS.forEach((L,n)=>{if(pop>=L.pop)lv=n;});return lv;};
startEl.querySelectorAll('button').forEach(b=>b.onclick=()=>{const v=b.dataset.v;startEl.style.display='none';try{localStorage.setItem(ST_KEY,'1');}catch(e){}
  if(v==='small'||v==='farm'){toast(v==='farm'?'강가 농촌 마을을 짓고 있어요…':'작은 마을을 짓고 있어요…');setTimeout(()=>{
      const n=v==='farm'?smallTown({near:'water',farm:1,kinds:['farmland','farmland','paddy','orchard','greenhouse','coop','dairy','apiary','farmshop','busstop','pavil','hanok','house','hanok','house','hanok','house','hanok','house','hanok','house'],homes:0,shops:0}):smallTown();
      toast(n?(v==='farm'?`강가 농촌 마을이 생겼어요! 집 ${n}채 · 밭에 씨앗을 심어 보세요`:`작은 마을이 생겼어요! 집 ${n}채 · 이제 마음껏 꾸며 보세요`):'여기 땅이 좁아 마을을 못 지었어요 · 빈 땅에서 시작해요');save();tutShow();},60);}
  else if(v==='demo')stSample(s=>s);
  else if(v==='roads')stSample(s=>Object.assign(s,{b:[],lv:0}));
  else if(v==='core')stSample(s=>{const L=s.b.map(x=>{const[w,d]=dims(x[0],x[3]);return[x,Math.hypot((x[1]+w/2)*CS-dX,(x[2]+d/2)*CS-dZ)];}).filter(([x])=>B[x[0]]).sort((a,b)=>a[1]-b[1]);
    let pop=0,R=0;for(const[x,d]of L){pop+=B[x[0]].pop||0;R=d;if(pop>=450)break;}const keep=L.filter(([x,d])=>d<=R+.01&&!B[x[0]].land).map(([x])=>x);
    const p2=keep.reduce((a,x)=>a+(B[x[0]].pop||0),0);return Object.assign(s,{b:keep,lv:stLv(p2)});});
  else tutShow();});
// 저장 창 : 「새로 시작」을 맨 위로
{const _rs=renderSave;renderSave=function(){_rs();if(DEMO)return;const n=[...iA.querySelectorAll('button')].find(b=>b.textContent.includes('새로 시작'));if(n){n.textContent='🆕 새로 시작 (시작 6가지 중 고르기)';iA.prepend(n);}};}

// ── 3. 주민 되어 보기 : 작아져서 걷기 · 차 골라 타기 · 그동안 주민·차는 숨김 ──
//   카메라는 등 뒤에서 천천히 따라옴 (출렁임·흔들림 없음) · A/D 돌기 · W/S 앞뒤 · 폰은 조이스틱
const PLAY={on:false,car:null,h:0,v:0,cy:0,s0:1,drag:0,last:null,ctl:null,fog:null,road:'',hudT:0,walkT:0,warn:0,DYN:new Set()};
const PCARS=[['sedan','승용차','#1f3d6b'],['suv','SUV','#f2f2f2'],['hatchback-sports','해치백','#8a2a2a'],['van','승합차','#a7adb5'],['taxi','택시','#f29a2e'],['delivery','택배차','#f2f2f2'],['truck','화물차','#3a6fa0']];
{const b=document.createElement('button');b.id='bPlay';b.innerHTML=skIcon('walk')+'<span><span class="lt">주민 </span>되어 보기</span>';b.title='주민 되어 보기';document.getElementById('bWho').after(b);
  b.onclick=()=>{if(PLAY.on)playEnd();else document.getElementById('playPick').style.display='flex';};}
document.body.insertAdjacentHTML('beforeend',`<div id="playPick"><div class="in"><button class="x">닫기 ✕</button><h2>주민 되어 보기</h2><p>마을지킴이가 주민 크기로 작아져요 · 그동안 다른 주민과 차는 잠깐 숨어요</p>
<div class="row"><button data-p="walk">${skIcon('walk')} 걸어서 다니기</button></div><p>차를 골라 타고 내가 만든 길을 달려요 (길 밖으로는 못 가요)</p>
<div class="row">${typeof KC!=='undefined'&&KC.sedan?PCARS.map(([t,n,c])=>`<button data-p="${t}"><i style="background:${c}"></i>${n}</button>`).join(''):'<small>차 모형을 불러오지 못했어요</small>'}</div></div></div>
<div id="playHud"><div><b id="phWhere">-</b><br><small id="phHelp"></small></div><button id="phOut">나오기</button></div>`);
{const pp=document.getElementById('playPick');pp.querySelector('.x').onclick=()=>pp.style.display='none';pp.querySelectorAll('.row button').forEach(b=>b.onclick=()=>{pp.style.display='none';playStart(b.dataset.p);});
  document.getElementById('phOut').onclick=()=>playEnd();addEventListener('keydown',e=>{if(e.code==='Escape'&&PLAY.on)playEnd();});}
let playCarM=null;
// 1.0.11 : 조작 바꿈 — 방향키·WASD 로 움직이고(카메라가 보는 쪽 기준) · 마우스 끌기로 시점 돌리기 · 휠로 가깝게/멀게
//   차 : W/S 가속·브레이크 · A/D 핸들 · 마우스로 둘러봄 (마우스를 놓고 달리면 카메라가 천천히 차 뒤로 돌아옴)
canvas.addEventListener('pointerdown',()=>{if(PLAY.on){PLAY.drag=performance.now();PLAY.pressed=true;}},{capture:true});
addEventListener('pointerup',()=>{if(PLAY.on){PLAY.drag=performance.now();PLAY.pressed=false;}},{capture:true});
canvas.addEventListener('wheel',e=>{if(!PLAY.on)return;e.preventDefault();e.stopImmediatePropagation();const off=camera.position.clone().sub(controls.target),f=e.deltaY>0?1.15:1/1.15,L=Math.max(2.2,Math.min(PLAY.car?40:30,off.length()*f));off.setLength(L);camera.position.copy(controls.target).add(off);},{capture:true,passive:false});
function playStart(p){if(!hero)return;stopAll();closeInfo();if(typeof tour!=='undefined'&&tour){tour=false;bTour.classList.remove('on');}watch=null;
  const box3=new THREE.Box3().setFromObject(hero),H=Math.max(.5,box3.max.y-box3.min.y)/hero.scale.y;PLAY.s0=hero.scale.x;
  PLAY.on=true;PLAY.car=p==='walk'?null:p;PLAY.h=hero.rotation.y;PLAY.v=0;PLAY.road='';PLAY.DYN.clear();PLAY.drag=0;
  if(PLAY.car){// 차는 가장 가까운 길 칸에서 시작
    let best=null,bd=1e9;const[hi,hj]=cellOf(hero.position.x,hero.position.z);for(const k of roads.keys()){const c=k.indexOf(','),i=+k.slice(0,c),j=+k.slice(c+1),d=Math.abs(i-hi)+Math.abs(j-hj);if(d<bd&&!roads.get(k).tn){bd=d;best=[i,j];}}
    if(!best){PLAY.on=false;toast('길이 없어요 · 길을 먼저 깔아 주세요');return;}hero.position.x=cx(best[0]);hero.position.z=cz(best[1]);
    const r=roads.get(key(...best));PLAY.h=r&&r.dir==='h'?Math.PI/2:0;
    const K=KC[PLAY.car],col=(PCARS.find(x=>x[0]===PLAY.car)||[])[2]||'#ffffff';playCarM=new THREE.Group();
    playCarM.add(new THREE.Mesh(K.a.geometry,new THREE.MeshStandardMaterial({vertexColors:true,color:col,roughness:.55})),new THREE.Mesh(K.b.geometry,K.b.material));playCarM.traverse(o=>{if(o.isMesh)o.castShadow=true;});playCarM.scale.setScalar(.72);scene.add(playCarM);hero.visible=false;}
  else hero.scale.setScalar(PLAY.s0*.95/H);
  const P=hero.position;P.y=surfY(P.x,P.z);PLAY.last=P.clone();
  PLAY.ctl={min:controls.minDistance,max:controls.maxDistance,pan:controls.enablePan,pol:controls.maxPolarAngle};controls.minDistance=2.2;controls.maxDistance=40;controls.enablePan=false;controls.maxPolarAngle=Math.PI*.49;
  const D=PLAY.car?6:3.6,UPV=PLAY.car?2.6:1.5,LK=PLAY.car?.8:.75;controls.target.set(P.x,P.y+LK,P.z);camera.position.set(P.x-Math.sin(PLAY.h)*D,P.y+LK+UPV,P.z-Math.cos(PLAY.h)*D);controls.update();
  PLAY.fog=[scene.fog.near,scene.fog.far];scene.fog.near=90;scene.fog.far=420;follow=false;bFollow.classList.remove('on');
  document.body.classList.add('playing');const bp=document.getElementById('bPlay');bp.classList.add('on');bp.dataset.html=bp.innerHTML;bp.innerHTML=skIcon('undo')+'<span>나오기</span>';
  document.getElementById('playHud').style.display='flex';
  document.getElementById('phHelp').textContent=PLAY.car?'W 앞으로 · S 브레이크·뒤로 · A/D 핸들 · 마우스 끌기 둘러보기 · 휠 가깝게 · Esc 나오기':'방향키·WASD 움직이기 · 마우스 끌기 시점 · 휠 가깝게 · Shift 빨리 · Esc 나오기';
  toast(PLAY.car?'차에 탔어요 · 나올 때는 위쪽 「나오기」나 Esc':'주민 크기로 작아졌어요 · 나올 때는 위쪽 「나오기」나 Esc');}
function playEnd(){if(!PLAY.on)return;PLAY.on=false;hero.scale.setScalar(PLAY.s0);hero.visible=true;if(playCarM){scene.remove(playCarM);playCarM=null;}
  if(PLAY.fog){scene.fog.near=PLAY.fog[0];scene.fog.far=PLAY.fog[1];}if(PLAY.ctl){controls.minDistance=PLAY.ctl.min;controls.maxDistance=PLAY.ctl.max;controls.enablePan=PLAY.ctl.pan;controls.maxPolarAngle=PLAY.ctl.pol;}
  controls.enabled=true;document.body.classList.remove('playing');const bp=document.getElementById('bPlay');bp.classList.remove('on');if(bp.dataset.html)bp.innerHTML=bp.dataset.html;document.getElementById('playHud').style.display='none';
  hero.position.y=groundAt(hero.position.x,hero.position.z);hero.rotation.x=0;const h=hero.position;controls.target.set(h.x,h.y+3,h.z);camera.position.set(h.x-Math.sin(PLAY.h)*24,h.y+16,h.z-Math.cos(PLAY.h)*24);follow=true;bFollow.classList.add('on');
  PLAY.DYN.clear();toast('마을지킴이로 돌아왔어요');}
// 숨기기 : drawWalkers 가 그리는 것(주민·차·버스·강아지·우산)만 골라 그 프레임 수를 0으로 (주차된 차·나무 등은 그대로)
{let IMS=null;const _dw=drawWalkers;drawWalkers=function(now){if(!PLAY.on){_dw(now);return;}
  if(!IMS){IMS=[];scene.traverse(o=>{if(o.isInstancedMesh)IMS.push(o);});}const ver=IMS.map(m=>m.instanceMatrix.version);_dw(now);
  IMS.forEach((m,n)=>{if(m.instanceMatrix.version!==ver[n])PLAY.DYN.add(m);});for(const m of PLAY.DYN)m.count=0;};}
function playTick(dt){if(!PLAY.on||!hero)return;dt=Math.max(0,Math.min(.1,dt));const U=hero.userData;let f=0,t=0;
  if(keys.KeyW||keys.ArrowUp)f+=1;if(keys.KeyS||keys.ArrowDown)f-=1;if(keys.KeyD||keys.ArrowRight)t+=1;if(keys.KeyA||keys.ArrowLeft)t-=1;f-=jy;t+=jx;f=Math.max(-1,Math.min(1,f));t=Math.max(-1,Math.min(1,t));
  const P=hero.position,now=performance.now();
  if(PLAY.car){const zone=typeof inZone==='function'&&inZone(P.x,P.z),vmax=zone?4:9;
    if(f>0)PLAY.v=Math.min(vmax,PLAY.v+dt*5);else if(f<0)PLAY.v=Math.max(-2.5,PLAY.v-dt*(PLAY.v>0?9:3));else PLAY.v*=Math.max(0,1-dt*1.2);if(PLAY.v>vmax)PLAY.v=Math.max(vmax,PLAY.v-dt*8);
    PLAY.h-=t*dt*1.7*Math.max(-1,Math.min(1,PLAY.v/3));const nx=P.x+Math.sin(PLAY.h)*PLAY.v*dt,nz=P.z+Math.cos(PLAY.h)*PLAY.v*dt,r=roads.get(key(...cellOf(nx,nz)));
    if(r&&Math.abs(nx)<HX-2&&Math.abs(nz)<HZ-2){P.x=nx;P.z=nz;}else if(Math.abs(PLAY.v)>.2){PLAY.v=0;if(now-PLAY.warn>2500){PLAY.warn=now;toast('길 밖으로는 못 가요');}}
    P.y=surfY(P.x,P.z);playCarM.position.copy(P);playCarM.rotation.y=PLAY.h;}
  else{const cd=new THREE.Vector3();camera.getWorldDirection(cd);cd.y=0;cd.normalize();const rt=new THREE.Vector3(-cd.z,0,cd.x),mv=Math.min(1,Math.hypot(f,t));
    if(mv>.05){const dir=cd.multiplyScalar(f).add(rt.multiplyScalar(t)).normalize(),sp=((keys.ShiftLeft||keys.ShiftRight)?6:3.2)*mv;
      const nx=P.x+dir.x*sp*dt,nz=P.z+dir.z*sp*dt,rc=roads.get(key(...cellOf(nx,nz)));
      if(Math.abs(nx)<HX-2&&Math.abs(nz)<HZ-2&&(!isWater(nx,nz)||(rc&&rc.br))){P.x=nx;P.z=nz;}else if(now-PLAY.warn>2500){PLAY.warn=now;toast('물이라 못 건너요');}
      const ta=Math.atan2(dir.x,dir.z);let da=ta-PLAY.h;da=Math.atan2(Math.sin(da),Math.cos(da));PLAY.h+=da*Math.min(1,dt*10);PLAY.walkT+=dt*9*mv;}
    else PLAY.walkT+=(Math.round(PLAY.walkT/Math.PI)*Math.PI-PLAY.walkT)*Math.min(1,dt*10);
    hero.rotation.y=PLAY.h;if(U.legs){const sw=Math.sin(PLAY.walkT)*.6;U.legs[0].rotation.x=sw;U.legs[1].rotation.x=-sw;U.arms[0].rotation.x=-sw*.7;if(!U.arms[1].userData.hold)U.arms[1].rotation.x=sw*.7;hero.rotation.x=0;U.head.rotation.x=0;}
    if(U.mixer)U.mixer.update(dt);P.y=surfY(P.x,P.z);}
  // 카메라 : 캐릭터가 움직인 만큼 같이 옮김 (돌리기·가깝게는 마우스) · 위아래는 부드럽게
  const L=PLAY.last,dx=P.x-L.x,dz=P.z-L.z,dy=(P.y-L.y)*Math.min(1,dt*6);controls.target.x+=dx;controls.target.z+=dz;camera.position.x+=dx;camera.position.z+=dz;controls.target.y+=dy;camera.position.y+=dy;L.x=P.x;L.z=P.z;L.y+=dy;
  // 차 : 마우스를 놓은 지 1.5초가 지나고 달리는 중이면 카메라가 천천히 차 뒤로
  if(PLAY.car&&Math.abs(PLAY.v)>1&&now-PLAY.drag>1500&&!PLAY.pressed){const off=camera.position.clone().sub(controls.target),cur=Math.atan2(off.x,off.z),want=PLAY.h+Math.PI;let da=want-cur;da=Math.atan2(Math.sin(da),Math.cos(da));
    const a=da*Math.min(1,dt*1.2),c=Math.cos(a),s2=Math.sin(a);camera.position.x=controls.target.x+off.x*c+off.z*s2;camera.position.z=controls.target.z-off.x*s2+off.z*c;}
  PLAY.hudT-=dt;if(PLAY.hudT<=0){PLAY.hudT=.3;playHud();}}
// 지금 자리 : 가까운 건물 주소 「○○로 12 앞」 · 길 위면 「○○로」 · 새 길에 들어서면 알림
function playHud(){const P=hero.position,[i,j]=cellOf(P.x,P.z),r=roads.get(key(i,j)),R=r&&RR[r.id];let txt='',best=null,bd=1e9;
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const o=occ.get(key(i+a,j+b));if(!o||!o.road||B[o.k].deco)continue;const ad=addressOf(o);if(!ad||!ad.road||!ad.road.name)continue;const d=Math.hypot(cx(i+a)-P.x,cz(j+b)-P.z);if(d<bd){bd=d;best=ad;}}
  if(best)txt=`${best.road.name} ${best.no} 앞`;else if(R&&R.name)txt=R.name;else if(r)txt='이름 없는 길';else txt='길 밖';
  document.getElementById('phWhere').textContent='📍 '+txt;const nm=R&&R.name||'';if(nm&&nm!==PLAY.road){PLAY.road=nm;toast(`${nm}에 들어왔어요`);}}
{const _fx=fxFrame;fxFrame=function(dt,now){_fx(dt,now);try{playTick(dt);}catch(e){console.warn(e);}if(cvPadMat){cvPadMat.color.copy(roadMatB.color);cvPadMat.emissive.copy(roadMatB.emissive);cvPadMat.roughness=roadMatB.roughness;}};}
