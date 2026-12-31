// ════════════════════════════════════════════════════════════════
// 69. 캐릭터 돌아가기 · 시작 고르기 6가지 · 주민 되어 보기 (1.0.9)
// ════════════════════════════════════════════════════════════════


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
// 2.8.0 : 본보기 도시는 도청신도시 땅에 지은 것이라 다른 맵에서는 세 가지만
if(!DC){ST_LIST.splice(0,ST_LIST.length,...ST_LIST.filter(x=>['small','empty','farm'].includes(x[0])));}
startEl.querySelector('.in').innerHTML=`<h2>${DC?'어떻게 시작할까요?':PN+'에서 어떻게 시작할까요?'}</h2><p>나중에 저장 창의 「새로 시작」에서 언제든 다시 고를 수 있어요</p>`+ST_LIST.map(([v,ic,t,s])=>`<button data-v="${v}"><i>${skIcon(ic)}</i><div><b>${t}</b><small>${s}</small></div></button>`).join('');
function stSample(fn){toast('본보기 도시에서 가져오는 중이에요…');fetch(`data/game/sample_${PLACE}.json?v=${GAME_V}`,{cache:'no-cache'}).then(r=>r.json()).then(s=>{const o=fn(s);delete o.z;delete o.f;openTown(JSON.stringify(o));}).catch(e=>{console.warn(e);toast('본보기 도시를 못 불러왔어요');});}
const stLv=pop=>{let lv=0;LEVELS.forEach((L,n)=>{if(pop>=L.pop)lv=n;});return lv;};
startEl.querySelectorAll('button').forEach(b=>b.onclick=()=>{const v=b.dataset.v;startEl.style.display='none';try{localStorage.setItem(ST_KEY,'1');}catch(e){}
  if(v==='small'||v==='farm'){if(PLAY.on)playEnd();toast(v==='farm'?'강가 농촌 마을을 짓고 있어요…':'작은 마을을 짓고 있어요…');setTimeout(()=>{
      const n=v==='farm'?smallTown({near:'water',farm:1,kinds:['farmland','farmland','paddy','orchard','greenhouse','coop','dairy','apiary','farmshop','busstop','pavil','hanok','house','hanok','house','hanok','house','hanok','house','hanok','house'],homes:0,shops:0}):smallTown();
      toast(n?(v==='farm'?`강가 농촌 마을이 생겼어요! 집 ${n}채 · 밭에 씨앗을 심어 보세요`:`작은 마을이 생겼어요! 집 ${n}채 · 이제 마음껏 꾸며 보세요`):'여기 땅이 좁아 마을을 못 지었어요 · 빈 땅에서 시작해요');save();tutShow();},60);}
  else if(v==='demo')stSample(s=>s);
  else if(v==='roads')stSample(s=>Object.assign(s,{b:[],lv:0}));
  else if(v==='core')stSample(s=>{const L=s.b.map(x=>{const[w,d]=dims(x[0],x[3]);return[x,Math.hypot((x[1]+w/2)*CS-dX,(x[2]+d/2)*CS-dZ)];}).filter(([x])=>B[x[0]]).sort((a,b)=>a[1]-b[1]);
    let pop=0,R=0;for(const[x,d]of L){pop+=B[x[0]].pop||0;R=d;if(pop>=450)break;}const keep=L.filter(([x,d])=>d<=R+.01&&!B[x[0]].land).map(([x])=>x);
    const p2=keep.reduce((a,x)=>a+(B[x[0]].pop||0),0);return Object.assign(s,{b:keep,lv:stLv(p2)});});
  else tutShow();});
// 저장 창 : 「새로 시작」을 맨 위로
{const _rs=renderSave;renderSave=function(){_rs();if(DEMO)return;const n=[...iA.querySelectorAll('button')].find(b=>b.textContent.includes('새로 시작'));if(n){n.textContent='🆕 이 맵 새로 시작 (시작 방법 고르기)';iA.prepend(n);}};}

// ── 3. 주민 되어 보기 : 작아져서 걷기 · 차 골라 타기 · 그동안 주민·차는 숨김 ──
//   카메라는 등 뒤에서 천천히 따라옴 (출렁임·흔들림 없음) · A/D 돌기 · W/S 앞뒤 · 폰은 조이스틱
const PLAY={on:false,car:null,h:0,v:0,cy:0,s0:1,drag:0,last:null,ctl:null,fog:null,road:'',hudT:0,walkT:0,warn:0,DYN:new Set()};
const PCARS=[['sedan','승용차','#1f3d6b'],['suv','SUV','#f2f2f2'],['hatchback-sports','해치백','#8a2a2a'],['van','승합차','#a7adb5'],['taxi','택시','#f29a2e'],['delivery','택배차','#f2f2f2'],['truck','화물차','#3a6fa0']];
{const b=document.createElement('button');b.id='bPlay';b.innerHTML=skIcon('walk')+'<span><span class="lt">주민 </span>되어 보기</span>';b.title='주민 되어 보기';document.getElementById('bWho').after(b);
  b.onclick=()=>{if(PLAY.on)playEnd();else document.getElementById('playPick').style.display='flex';};}
document.body.insertAdjacentHTML('beforeend',`<div id="playPick"><div class="in"><button class="x">닫기 ✕</button><h2>주민 되어 보기</h2><p>마을지킴이가 주민 크기로 작아져요 · 그동안 다른 주민과 차는 잠깐 숨어요</p>
<div class="row"><button data-p="walk">${skIcon('walk')} 걸어서 다니기</button></div><p>차를 골라 타고 내가 만든 길을 달려요 (길 밖으로는 못 가요)</p>
<div class="row">${typeof KC!=='undefined'&&KC.sedan?PCARS.map(([t,n,c])=>`<button data-p="${t}"><i style="background:${c}"></i>${n}</button>`).join(''):'<small>차 모형을 불러오지 못했어요</small>'}</div></div></div>
<div id="playHud"><div><b id="phWhere">-</b><br><small id="phHelp"></small></div><button id="phOut">지킴이로 돌아가기</button></div>`);
{const pp=document.getElementById('playPick');pp.querySelector('.x').onclick=()=>pp.style.display='none';pp.querySelectorAll('.row button').forEach(b=>b.onclick=()=>{pp.style.display='none';playStart(b.dataset.p);});
  document.getElementById('phOut').onclick=()=>playEnd();addEventListener('keydown',e=>{if(e.code==='Escape'&&PLAY.on)playEnd();});}
let playCarM=null;
// 1.0.11 : 조작 바꿈 — 방향키·WASD 로 움직이고(카메라가 보는 쪽 기준) · 마우스 끌기로 시점 돌리기 · 휠로 가깝게/멀게
//   차 : W/S 가속·브레이크 · A/D 핸들 · 마우스로 둘러봄 (마우스를 놓고 달리면 카메라가 천천히 차 뒤로 돌아옴)
canvas.addEventListener('pointerdown',()=>{if(PLAY.on){PLAY.drag=performance.now();PLAY.pressed=true;}},{capture:true});
addEventListener('pointerup',()=>{if(PLAY.on){PLAY.drag=performance.now();PLAY.pressed=false;}},{capture:true});
canvas.addEventListener('wheel',e=>{if(!PLAY.on)return;e.preventDefault();e.stopImmediatePropagation();const off=camera.position.clone().sub(controls.target),f=e.pinch||(e.deltaY>0?1.27:1/1.27),L=Math.max(2.2,Math.min(PLAY.car?40:30,off.length()*f));off.setLength(L);camera.position.copy(controls.target).add(off);},{capture:true,passive:false});
const HERO_H=1.45;
function playStart(p,quiet){if(!hero)return;stopAll();closeInfo();if(typeof tour!=='undefined'&&tour){tour=false;bTour.classList.remove('on');}watch=null;
  const box3=new THREE.Box3().setFromObject(hero),H=Math.max(.5,box3.max.y-box3.min.y)/hero.scale.y;PLAY.s0=hero.scale.x;
  PLAY.on=true;PLAY.car=p==='walk'?null:p;PLAY.h=hero.rotation.y;PLAY.v=0;PLAY.road='';PLAY.DYN.clear();PLAY.drag=0;
  if(PLAY.car){// 차는 가장 가까운 길 칸에서 시작
    let best=null,bd=1e9;const[hi,hj]=cellOf(hero.position.x,hero.position.z);for(const k of roads.keys()){const c=k.indexOf(','),i=+k.slice(0,c),j=+k.slice(c+1),d=Math.abs(i-hi)+Math.abs(j-hj);if(d<bd&&!roads.get(k).tn){bd=d;best=[i,j];}}
    if(!best){PLAY.on=false;toast('길이 없어요 · 길을 먼저 깔아 주세요');return;}hero.position.x=cx(best[0]);hero.position.z=cz(best[1]);
    const r=roads.get(key(...best));PLAY.h=r&&r.dir==='h'?Math.PI/2:0;
    const K=KC[PLAY.car],col=(PCARS.find(x=>x[0]===PLAY.car)||[])[2]||'#ffffff';playCarM=new THREE.Group();
    if(K.tex)playCarM.add(new THREE.Mesh(K.a.geometry,K.tex));else playCarM.add(new THREE.Mesh(K.a.geometry,new THREE.MeshStandardMaterial({vertexColors:true,color:col,roughness:.55})),new THREE.Mesh(K.b.geometry,K.b.material));playCarM.traverse(o=>{if(o.isMesh)o.castShadow=true;});playCarM.scale.setScalar(K.tex?1:.86);scene.add(playCarM);hero.visible=false;}
  else{PLAY.base=PLAY.s0*(HERO_H||1.3)/H;PLAY.k=LANES.k(hero.position.x,hero.position.z);hero.scale.setScalar(PLAY.base*PLAY.k);}   // 3.1.1 : 주민과 같은 키 · 한옥마을 골목에서는 주민처럼 함께 커짐
  if(PLAY.car)DRIVE901.enter(hero.position);
  const P=hero.position;P.y=PLAY.car?surfY(P.x,P.z):growSocial273.yAt(P.x,P.z);PLAY.last=P.clone();
  PLAY.ctl={min:controls.minDistance,max:controls.maxDistance,pan:controls.enablePan,pol:controls.maxPolarAngle};controls.minDistance=2.2;controls.maxDistance=40;controls.enablePan=false;controls.maxPolarAngle=Math.PI*.49;
  const kk=PLAY.car?1:PLAY.k,D=PLAY.car?6:3.9*kk,UPV=PLAY.car?2.6:1.55*kk,LK=PLAY.car?.8:.8*kk;controls.target.set(P.x,P.y+LK,P.z);camera.position.set(P.x-Math.sin(PLAY.h)*D,P.y+LK+UPV,P.z-Math.cos(PLAY.h)*D);controls.update();
  PLAY.fog=[scene.fog.near,scene.fog.far];scene.fog.near=90;scene.fog.far=420;follow=false;bFollow.classList.remove('on');
  document.body.classList.add('playing');const bp=document.getElementById('bPlay');bp.classList.add('on');bp.dataset.html=bp.innerHTML;bp.innerHTML=skIcon('undo')+'<span>나오기</span>';
  document.getElementById('playHud').style.display='flex';
  document.getElementById('phHelp').textContent=TOUCH.on?PLAY.car?'조이스틱 위로 달리기 · 아래로 멈추기 · 옆으로 핸들 · 화면을 끌면 둘러보기 · 벌리면 가깝게':'조이스틱으로 걷기 · 화면을 끌면 둘러보기 · 두 손가락을 벌리면 가깝게':PLAY.car?'W 앞으로 · S 브레이크·뒤로 · A/D 핸들 · 마우스 끌기 둘러보기 · 휠 가깝게 · Esc 나오기':'방향키·WASD 움직이기 · 마우스 끌기 시점 · 휠 가깝게 · Shift 빨리 · Esc 나오기';
  if(!quiet)toast(PLAY.car?TOUCH.t('차에 탔어요 · 나올 때는 위쪽 「나오기」나 Esc','차에 탔어요 · 나올 때는 「나오기」를 눌러 주세요'):TOUCH.t('주민 크기로 작아졌어요 · 나올 때는 위쪽 「나오기」나 Esc','주민 크기로 작아졌어요 · 나올 때는 「나오기」를 눌러 주세요'));}
function playEnd(){if(!PLAY.on)return;PLAY.on=false;hero.scale.setScalar(PLAY.s0);hero.visible=true;if(playCarM){scene.remove(playCarM);playCarM=null;}
  if(PLAY.fog){scene.fog.near=PLAY.fog[0];scene.fog.far=PLAY.fog[1];}if(PLAY.ctl){controls.minDistance=PLAY.ctl.min;controls.maxDistance=PLAY.ctl.max;controls.enablePan=PLAY.ctl.pan;controls.maxPolarAngle=PLAY.ctl.pol;}
  controls.enabled=true;document.body.classList.remove('playing');const bp=document.getElementById('bPlay');bp.classList.remove('on');if(bp.dataset.html)bp.innerHTML=bp.dataset.html;document.getElementById('playHud').style.display='none';
  hero.position.y=groundAt(hero.position.x,hero.position.z);hero.rotation.x=0;const h=hero.position;controls.target.set(h.x,h.y+3,h.z);camera.position.set(h.x-Math.sin(PLAY.h)*24,h.y+16,h.z-Math.cos(PLAY.h)*24);follow=true;bFollow.classList.add('on');
  PLAY.DYN.clear();toast('마을지킴이로 돌아왔어요');}
// 9.0.1 : 차 크기대로 길 안에 있는지 봄 — 전에는 차 한가운데만 봐서, 긴 차의 앞머리가 가게로 들어갔음
//   코끝·꼬리는 찻길 안에, 네 모서리는 인도 끝까지만. 좁은 길 모퉁이는 긴 차도 돌 수 있게 차 길이만큼 봐줌
const DRIVE901=(()=>{let TG=null,MD=[],C=[],cx0=1e9,cz0=0,ids=null,at0=0,SZ=null,sk=0;
 const size=()=>{const g=KC[PLAY.car].a.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,k=KC[PLAY.car].tex?1:.86;SZ={k:PLAY.car,f:b.max.z*k,b:-b.min.z*k,w:Math.max(b.max.x,-b.min.x)*k};};
 function around(x,z,now){if(Math.hypot(x-cx0,z-cz0)<6&&now-at0<4000)return;cx0=x;cz0=z;at0=now;ids=new Set();C=[];MD=RD.medians.filter(([L,a,b])=>{const n=RD.near(L,x,z);return n.d<14&&n.s>a-14&&n.s<b+14;});for(const L of RD.lines){const n=RD.near(L,x,z);if(n&&n.d<L.hw+16){const id=L.R?L.R.id:0,K=L.R?roadKind(L.R):null;C.push([L,K&&K.side==='walk'?SIDEW:0]);ids.add(id);}}}
 // 길 밖으로 나간 길이 (0 이하이면 괜찮음). nose : 코끝·꼬리
 function out(x,z,nose,len){let m=1e9;for(const[L,sw]of C){const n=RD.near(L,x,z);if(!n)continue;const lim=nose?Math.max(L.hw-sw+.10,len*.72):Math.max(L.hw+.05,len*.72);m=Math.min(m,n.d-lim);}
  if(m>0){const c=roads.get(key(...cellOf(x,z)));if(c&&!ids.has(c.id))return 0;}return Math.max(0,m);}
 // 큰길 가운데 화단에 걸린 길이
 function med(x,z,h){if(!MD.length)return 0;const s=Math.sin(h),c=Math.cos(h),q=SZ;let m=0;for(const d of[q.f,q.f*.33,-q.b*.33,-q.b])for(const w of[q.w,0,-q.w]){const X=x+s*d+c*w,Z=z+c*d-s*w;for(const[L,a,b]of MD){const n=RD.near(L,X,Z);if(n.s>a&&n.s<b)m=Math.max(m,.42-n.d);}}return m;}
 function pen(x,z,h){const s=Math.sin(h),c=Math.cos(h),q=SZ;let m=med(x,z,h);for(const d of[q.f,-q.b])m=Math.max(m,out(x+s*d,z+c*d,1,Math.abs(d)));for(const d of[q.f,-q.b])for(const w of[q.w,-q.w])m=Math.max(m,out(x+s*d+c*w,z+c*d-s*w,0,Math.abs(d)+q.w));return m;}
 const road=(x,z)=>Math.abs(x)<HX-2&&Math.abs(z)<HZ-2&&(roads.has(key(...cellOf(x,z)))||C.some(([L])=>{const n=RD.near(L,x,z);return n.d<L.hw&&n.s>0&&n.s<L.len;}));   // 굽은 길 모서리는 칸에는 없어도 찻길임
 // 그 길에서 차가 있어야 할 자리 : 지금 쪽 차로, 화단과 인도 사이
 function lane(l,o,e,P){const md=MD.some(q=>q[0]===l),K=l.R?roadKind(l.R):null,hi=Math.max(0,l.hw-(K&&K.side==='walk'?SIDEW:0)-SZ.w-.10),T=Math.max(Math.min(e.d,hi),md?Math.min(1.25+SZ.w*.3,hi):0),nx=e.d>.05?(P.x-o.x)/e.d:-o.tz,nz=e.d>.05?(P.z-o.z)/e.d:o.tx;return[o.x+nx*T,o.z+nz*T];}
 // 한 걸음 : 막히면 멈추지 않고 길을 따라 돌아감. 돌 곳이 없을 때만 멈춤
 function step(P,t,dt,now){if(!SZ||SZ.k!==PLAY.car)size();around(P.x,P.z,now);const v=PLAY.v,p0=pen(P.x,P.z,PLAY.h),h1=PLAY.h-t*dt*1.7*Math.max(-1,Math.min(1,v/3)),rd0=road(P.x,P.z),ok=(x,z,h,e=0)=>(road(x,z)||!rd0)&&pen(x,z,h)<=Math.max(e,p0)+1e-6,mv=(h,k=1)=>[P.x+Math.sin(h)*v*dt*k,P.z+Math.cos(h)*v*dt*k];
  let q=mv(h1);if(ok(q[0],q[1],h1)){P.x=q[0];P.z=q[1];PLAY.h=h1;sk=0;return;}
  if(Math.abs(v)<.05){if(ok(P.x,P.z,h1))PLAY.h=h1;return;}
  // 가까운 길들 가운데 앞이 트인 쪽으로 머리를 돌리고, 길 안쪽으로 살짝 밀어 주며 나아감 (한번 고르면 잠깐 그대로)
  const g=Math.sign(v),wr=x=>Math.atan2(Math.sin(x),Math.cos(x)),hv=PLAY.h+(g<0?Math.PI:0);if(!TG||now>TG.t||TG.t>now+1000||Math.abs(wr(TG.h-hv))<.02||g!==TG.g){TG=null;let bs=1e9;for(const[l]of C){const e=RD.near(l,P.x,P.z);if(e.d>l.hw+.3)continue;const o=RD.at(l,Math.max(.01,Math.min(l.len-.01,e.s))),[ax,az]=lane(l,o,e,P);for(const f of[0,Math.PI]){const th=Math.atan2(o.tx,o.tz)+f,df=Math.abs(wr(th-hv));if(df>1.95)continue;let sc=df*.35+Math.max(0,e.d-l.hw);for(const d of[1.2,2.4]){const x=ax+Math.sin(th)*d,z=az+Math.cos(th)*d;sc+=pen(x,z,g<0?th+Math.PI:th)*1.5+(road(x,z)?0:2);}if(sc<bs){bs=sc;TG={h:th,l,g,t:now+900};}}}if(bs>3)TG=null;}
  if(TG){const e=RD.near(TG.l,P.x,P.z),o=RD.at(TG.l,Math.max(.01,Math.min(TG.l.len-.01,e.s))),df=wr(TG.h-hv),h=PLAY.h+Math.max(-dt*2.4,Math.min(dt*2.4,df)),Q=lane(TG.l,o,e,P),dx=Q[0]-P.x,dz=Q[1]-P.z,D=Math.hypot(dx,dz)||1,u=Math.min(D,dt*.9),go=(k,h2,e2)=>{const x=P.x+Math.sin(h2)*v*dt*k+dx/D*u,z=P.z+Math.cos(h2)*v*dt*k+dz/D*u;if(!ok(x,z,h2,e2))return false;P.x=x;P.z=z;PLAY.h=h2;PLAY.v*=1-Math.min(.5,dt*(k===1?.8:2.4));if(Math.abs(PLAY.v)<1.6)PLAY.v=1.6*g;sk=0;return true;};
   if(go(1,h,.16)||go(.6,h,.16)||go(.3,h,.16)||Math.abs(df)>.01&&go(0,h,.30)||D>.03&&go(0,PLAY.h,.02))return;}
  // 어느 쪽으로 돌면 길이 트이는지 조금 앞을 내다봄
  let b=null;for(const a of[.25,.5,.85,1.3,1.8])for(const s of[1,-1]){const h=PLAY.h+a*s*Math.sign(v),d=1.1*Math.sign(v),e=pen(P.x+Math.sin(h)*d,P.z+Math.cos(h)*d,h)+(road(P.x+Math.sin(h)*d,P.z+Math.cos(h)*d)?0:3)+a*.12;if(!b||e<b.e)b={e,s:s*Math.sign(v),a};}
  if(b&&b.e<Math.max(.35,p0+.1)){const h=PLAY.h+b.s*Math.min(b.a,dt*2.4);for(const k of[1,.5,.2,0]){q=mv(h,k);if(ok(q[0],q[1],h,.16)){P.x=q[0];P.z=q[1];PLAY.h=h;PLAY.v*=1-Math.min(.5,dt*(k===1?1.0:2.2));if(Math.abs(PLAY.v)<1.4)PLAY.v=1.4*Math.sign(v);sk=0;return;}}}
  PLAY.v=0;sk+=dt;
  // 그래도 못 움직이면 제 차로로 스르르 자세를 고쳐 잡음 (어디서도 갇히지 않게)
  if(sk>.35){let L=null,n=null,m=1e9;for(const[l]of C){const e=RD.near(l,P.x,P.z),d=e.d-l.hw;if(d<m){m=d;L=l;n=e;}}if(L){const o=RD.at(L,Math.max(.01,Math.min(L.len-.01,n.s))),Q=lane(L,o,n,P),dx=Q[0]-P.x,dz=Q[1]-P.z,D=Math.hypot(dx,dz),u=Math.min(D,dt*1.1);if(D>.01){P.x+=dx/D*u;P.z+=dz/D*u;}let th=Math.atan2(o.tx,o.tz);if(Math.cos(th-PLAY.h)<0)th+=Math.PI;const df=wr(th-PLAY.h);PLAY.h+=Math.max(-dt*1.6,Math.min(dt*1.6,df));if(D>.05||Math.abs(df)>.05){TG=null;return;}}}
  if(sk>.8&&now-PLAY.warn>2500){PLAY.warn=now;toast('길 밖으로는 못 가요');}}
 // 탈 때 : 화단이나 연석에 걸친 채 시작하지 않게 제 차로로 옮겨 놓음
 function enter(P){try{size();cx0=1e9;TG=null;around(P.x,P.z,performance.now());let b=null;for(const[l]of C){const e=RD.near(l,P.x,P.z);if(!b||e.d-l.hw<b.e.d-b.l.hw)b={l,e};}if(!b||b.e.d>b.l.hw+2)return;const o=RD.at(b.l,Math.max(.01,Math.min(b.l.len-.01,b.e.s))),q=lane(b.l,o,b.e,P);P.x=q[0];P.z=q[1];PLAY.h=Math.atan2(o.tx,o.tz);if((P.x-o.x)*-o.tz+(P.z-o.z)*o.tx<-.05)PLAY.h+=Math.PI;}catch(e){console.warn('차 타기',e);}}
 return{step,pen,around,size,enter,get SZ(){return SZ;}};})();
function playTick(dt){if(!PLAY.on||!hero)return;dt=Math.max(0,Math.min(.1,dt));const U=hero.userData;let f=0,t=0;
  if(keys.KeyW||keys.ArrowUp)f+=1;if(keys.KeyS||keys.ArrowDown)f-=1;if(keys.KeyD||keys.ArrowRight)t+=1;if(keys.KeyA||keys.ArrowLeft)t-=1;f-=jy;t+=jx;f=Math.max(-1,Math.min(1,f));t=Math.max(-1,Math.min(1,t));
  const P=hero.position,now=performance.now();
  if(PLAY.car){const zone=typeof inZone==='function'&&inZone(P.x,P.z),vmax=zone?4:9;
    if(f>0)PLAY.v=Math.min(vmax,PLAY.v+dt*5);else if(f<0)PLAY.v=Math.max(-2.5,PLAY.v-dt*(PLAY.v>0?9:3));else PLAY.v*=Math.max(0,1-dt*1.2);if(PLAY.v>vmax)PLAY.v=Math.max(vmax,PLAY.v-dt*8);
    DRIVE901.step(P,t,dt,now);
    P.y=surfY(P.x,P.z);playCarM.position.copy(P);playCarM.rotation.y=PLAY.h;}
  else{const cd=new THREE.Vector3();camera.getWorldDirection(cd);cd.y=0;cd.normalize();const rt=new THREE.Vector3(-cd.z,0,cd.x),mv=Math.min(1,Math.hypot(f,t));
    if(mv>.05){const dir=cd.multiplyScalar(f).add(rt.multiplyScalar(t)).normalize(),sp=((keys.ShiftLeft||keys.ShiftRight)?6:3.2)*mv*PLAY.k;
      let nx=P.x+dir.x*sp*dt,nz=P.z+dir.z*sp*dt,ok=growSocial273.safe(nx,nz);
      // 4.0.0 : 막히면 멈추지 않고 벽이나 난간을 따라 미끄러지듯 감
      if(!ok){const a0=Math.atan2(dir.x,dir.z);for(const e of[.3,-.3,.6,-.6,.9,-.9,1.2,-1.2,1.45,-1.45]){const v=sp*dt*Math.max(.35,Math.cos(e)),x=P.x+Math.sin(a0+e)*v,z=P.z+Math.cos(a0+e)*v;if(growSocial273.safe(x,z)&&growSocial273.safe(P.x+Math.sin(a0+e)*.3,P.z+Math.cos(a0+e)*.3)){nx=x;nz=z;ok=true;break;}}}
      // 7.9.2 : 이미 막힌 자리 안에 서 있으면(그 위에 건물이 섰거나 틈에 끼었을 때) 걸어서 빠져나올 수 있게
      if(!ok&&!isWater(nx,nz)&&Math.abs(nx)<HX-2&&Math.abs(nz)<HZ-2&&!growSocial273.safe(P.x,P.z))ok=true;
      if(ok){P.x=nx;P.z=nz;}else if(now-PLAY.warn>2500){PLAY.warn=now;toast(isWater(nx,nz)?'물이라 못 건너요':'벽이라 못 지나가요');}
      const ta=Math.atan2(dir.x,dir.z);let da=ta-PLAY.h;da=Math.atan2(Math.sin(da),Math.cos(da));PLAY.h+=da*Math.min(1,dt*10);PLAY.walkT+=dt*9*mv;}
    else PLAY.walkT+=(Math.round(PLAY.walkT/Math.PI)*Math.PI-PLAY.walkT)*Math.min(1,dt*10);
    hero.rotation.y=PLAY.h;if(U.legs){const sw=Math.sin(PLAY.walkT)*.6;U.legs[0].rotation.x=sw;U.legs[1].rotation.x=-sw;U.arms[0].rotation.x=-sw*.7;if(!U.arms[1].userData.hold)U.arms[1].rotation.x=sw*.7;hero.rotation.x=0;U.head.rotation.x=0;}
    if(U.mixer)U.mixer.update(dt);P.y=growSocial273.yAt(P.x,P.z);}
  // 카메라 : 캐릭터가 움직인 만큼 같이 옮김 (돌리기·가깝게는 마우스) · 위아래는 부드럽게
  const L=PLAY.last,dx=P.x-L.x,dz=P.z-L.z,dy=(P.y-L.y)*Math.min(1,dt*6);controls.target.x+=dx;controls.target.z+=dz;camera.position.x+=dx;camera.position.z+=dz;controls.target.y+=dy;camera.position.y+=dy;L.x=P.x;L.z=P.z;L.y+=dy;
  // 차 : 마우스를 놓은 지 1.5초가 지나고 달리는 중이면 카메라가 천천히 차 뒤로
  if(PLAY.car&&Math.abs(PLAY.v)>1&&now-PLAY.drag>1500&&!PLAY.pressed){const off=camera.position.clone().sub(controls.target),cur=Math.atan2(off.x,off.z),want=PLAY.h+Math.PI;let da=want-cur;da=Math.atan2(Math.sin(da),Math.cos(da));
    const a=da*Math.min(1,dt*1.2),c=Math.cos(a),s2=Math.sin(a);camera.position.x=controls.target.x+off.x*c+off.z*s2;camera.position.z=controls.target.z-off.x*s2+off.z*c;}
  if(!PLAY.car){const w=LANES.k(P.x,P.z),o=PLAY.k,n=o+(w-o)*Math.min(1,dt*2.5);if(Math.abs(n-o)>1e-4){PLAY.k=n;hero.scale.setScalar(PLAY.base*n);const off=camera.position.clone().sub(controls.target).multiplyScalar(n/o);controls.target.y+=.8*(n-o);camera.position.copy(controls.target).add(off);}}
  PLAY.hudT-=dt;if(PLAY.hudT<=0){PLAY.hudT=.3;playHud();}}
// 지금 자리 : 가까운 건물 주소 「○○로 12 앞」 · 길 위면 「○○로」 · 새 길에 들어서면 알림
function playHud(){const P=hero.position,[i,j]=cellOf(P.x,P.z),r=roads.get(key(i,j)),R=r&&RR[r.id];let txt='',best=null,bd=1e9;
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const o=occ.get(key(i+a,j+b));if(!o||!o.road||B[o.k].deco)continue;const ad=addressOf(o);if(!ad||!ad.road||!ad.road.name)continue;const d=Math.hypot(cx(i+a)-P.x,cz(j+b)-P.z);if(d<bd){bd=d;best=ad;}}
  if(best)txt=`${best.road.name} ${best.no} 앞`;else if(R&&R.name)txt=R.name;else if(r)txt='이름 없는 길';else if(DOKDO.at(P.x,P.z))txt=P.x-DOKDO.CX>1.8?'독도이사부길':'독도안용복길';else txt=typeof FLY610!=='undefined'&&FLY610?'국가지점번호 '+FLY610.code(P.x,P.z):'길 밖';
  document.getElementById('phWhere').textContent='📍 '+txt;const nm=R&&R.name||'';if(nm&&nm!==PLAY.road){PLAY.road=nm;toast(`${nm}에 들어왔어요`);}}
{const _fx=fxFrame;fxFrame=function(dt,now){_fx(dt,now);try{playTick(dt);}catch(e){console.warn(e);}if(cvPadMat){cvPadMat.color.copy(roadMatB.color);cvPadMat.emissive.copy(roadMatB.emissive);cvPadMat.roughness=roadMatB.roughness;}};}
