// 내 땅 키우기 · 시간 · 낮밤 · 달 · 저장 · 시작 · 그리기 반복 (19~21)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ── 19. 시간 · 낮밤 ──
let gameMin=8*60,speed=1;const DAY_MS=240000;   // 보통 빠르기 : 하루 4분
// 0.9.9 : 빠르기 ⏸ · ×½ · ×1 · ×2 · ×4 (고른 빠르기는 다음에 열어도 그대로 · 멈춤은 기억 안 함)
{const set=v=>{speed=v;document.querySelectorAll('#speed button').forEach(x=>x.classList.toggle('on',+x.dataset.s===v));if(v>0)try{localStorage.setItem('grow_speed',String(v));}catch(e){}};
 document.querySelectorAll('#speed button').forEach(b=>b.onclick=()=>set(+b.dataset.s));const sv=+(localStorage.getItem('grow_speed')||1);if([.5,1,2,4].includes(sv))set(sv);}
const clockEl=document.getElementById('clock');let lastNight=null;
function dayLight(){const h=(typeof grow270!=='undefined'&&grow270.visualHour()!=null?grow270.visualHour():(gameMin/60)%24);document.body.classList.toggle('grow-night',h>=20||h<6);const t=h<5||h>=20?0:h<7?(h-5)/2:h<18?1:(20-h)/2;   // 0 밤 · 1 낮
  growGlowTick(h,t);
  // 밤에도 달빛으로 어슴푸레 보이게 (아주 깜깜하지 않게)
  const lk=Math.max(0,Math.min(1,(.45-t)/.3))*(roads.size?1:0);   // 가로등 켜진 정도
  hemi.intensity=.44+.06*t+.22*lk;roadMatA.emissive.setRGB(.20*lk,.15*lk,.085*lk);roadMatB.emissive.copy(roadMatA.emissive);hemi.color.setRGB(.76+.24*t,.83+.17*t,1);amb.intensity=.21+.09*t;sun.intensity=.78*t;lGlow.visible=lk>.015;lGlow.material.opacity=.42*lk;lampBulbM.emissiveIntensity=1.15*lk;oldBulbM.emissiveIntensity=lk;growWaterfront267.light(lk);growCity268.light(lk);scene.background.copy(SKY_NIGHT).lerp(SKY_D,t);scene.fog.color.copy(scene.background);
  // 달 : 저녁 6시 동쪽에서 떠서 아침 6시 서쪽으로 짐
  const ma=((h-18+24)%24)/12*Math.PI,up=Math.sin(ma);moon.visible=up>-.05&&t<.9;moonL.intensity=Math.max(0,up)*.45*(1-t);
  if(moon.visible){moon.position.set(controls.target.x+Math.cos(ma)*1500,controls.target.y+Math.max(.05,up)*900+40,controls.target.z-700);}
  moonL.position.set(controls.target.x+Math.cos(ma)*300,controls.target.y+300,controls.target.z-150);moonL.target.position.copy(controls.target);
  const night=t<.35;if(night!==lastNight){lastNight=night;winM.emissive.set(night?'#d9b45a':'#000000');winM.emissiveIntensity=night?.7:0;
    lampBulbM.emissive.set(night?'#ffe9a0':'#000000');oldBulbM.emissive.setRGB(night?.62:0,night?.40:0,night?.12:0);winMC.emissive.copy(winM.emissive);winMC.emissiveIntensity=winM.emissiveIntensity;if(typeof growFacadeNight==='function')growFacadeNight(night);Rail257.night(night);
    for(const o of built){const bl=o.m&&o.m.userData.bulb;if(bl)bl.material.emissive.set(night?'#ffe9a0':'#000000');}}
  const d=Math.floor(gameMin/1440),G=GD(d),hh=Math.floor(h),mm=Math.floor(gameMin%60/10)*10,ck=`${d}|${hh}|${mm}`;if(ck!==clockK){clockK=ck;
  clockEl.innerHTML=`📅 ${G.y}.${G.m}.${G.dd}(${'일월화수목금토'[G.dow]}) <small>${G.n}일째</small> ${hh<12?'오전':'오후'} ${(hh%12)||12}:${String(mm).padStart(2,'0')}`;}}
let clockK='';

// ── 20. 저장 ──
let saveWarn=0;function save(){if(DEMO||SAVE_OFF)return;try{if(!GROW.write(PLACE,JSON.stringify({v:GAME_V,m:PLACE,p:RES.length||POP||0,b:built.map(o=>[o.k,o.i0,o.j0,o.rot,o.customName||null]),
  r:[...roads].map(([k,r])=>[k,r.id,r.idx,r.dir,r.cw?1:0,r.br?+r.br.toFixed(2):0,r.tn?+r.tn.toFixed(2):0,r.cv?1:0]),R:Object.values(RR).map(R=>({id:R.id,name:R.name,type:R.type,w:R.w,path:R.path,dirs:R.dirs,parent:R.parent,curves:CV(R),gate:R.gate||0})),t:Math.round(gameMin),lv:TOWN_LV,f:typeof farmSave==='function'?farmSave():null,z:typeof zoneSave==='function'?zoneSave():'',w:typeof waterSave==='function'?waterSave():'',rail:RAIL290.plan||undefined,myr:RAIL290.my.length?RAIL290.my:undefined,cbl:typeof CABLE710!=='undefined'&&CABLE710?CABLE710.save():undefined,shw:growWaterfront267.save(),jn:JOIN290.mark||undefined,social:growSocial273.serialize()})))throw 0;GROW.note(PLACE,{t:Math.round(gameMin),n:built.length,p:RES.length||POP||0,lv:TOWN_LV});GROW.setClock(gameMin);GROW.last(PLACE);return true;}catch(e){if(performance.now()-saveWarn>60000){saveWarn=performance.now();toast('저장 공간이 가득 찼어요 · 💾 저장 → 파일로 내보내기를 해 주세요');}}}
function load(){LOADING=true;try{const s=DEMO?window.DEMO_DATA:GROW.read(PLACE);if(!DEMO){GROW.packOthers(PLACE);GROW.last(PLACE);if(GROW.clock()>gameMin&&GROW.any()){gameMin=GROW.clock();if(!s&&!/^(car|rail|bus|ship|walk)$/.test(new URLSearchParams(location.search).get('via')||''))gameMin=Math.floor(gameMin/1440)*1440+8*60;}}if(!s)return;/* 처음 여는 맵은 그날 아침부터 */TOWN_LV=s.lv||0;if(!DEMO)growSocial273.restore(s.social);
  // s.v : 저장한 판 번호 (0.3.1 부터). 저장 방식이 바뀌는 판에서는 여기서 예전 판 자료를 새 방식으로 옮김. 0.3.1 이전 저장은 v 없음 → 지금 방식 그대로 읽힘
  for(const R of s.R){if(R.curve){R.curves=[R.curve];delete R.curve;}if(R.curves&&!R.curves.length)delete R.curves;RR[R.id]=R;nextRoad=Math.max(nextRoad,R.id+1);}
  for(const[k,id,idx,dir,cw,br,tn,cv]of s.r){const r={id,idx,dir,cw:!!cw};if(br)r.br=br;if(tn)r.tn=tn;if(cv)r.cv=1;roads.set(k,r);}
  if(typeof waterLoad==='function')waterLoad(s.w||'');   // 1.0.9 : 내가 만든 물 (다리 계산 전에)
  if(s.jn)JOIN290.mark=s.jn;if(s.railHint)JOIN290.hint=s.railHint;if(s.rail&&!DEMO_DC)RAIL290.restore(s.rail);if(s.myr)RAIL290.loadMy(s.myr);rebridgeAll();rebuildRoads();for(const[k,i0,j0,rot,n]of s.b)if(B[k]&&!check(k,i0,j0,rot).bad){const o=addBuilt(k,i0,j0,rot,false);if(n)grow270.rename(o,n);}if(s.cbl&&typeof CABLE710!=='undefined'&&CABLE710)CABLE710.load(s.cbl);if(s.shw)growWaterfront267.load(s.shw);if(s.t)gameMin=DEMO?(TRAVEL.via&&+new URLSearchParams(location.search).get('t')||s.t):Math.max(s.t,GROW.clock());if(s.f&&typeof farmLoad==='function')farmLoad(s.f);if(typeof zoneLoad==='function')zoneLoad(s.z||'');}catch(e){console.warn(e);}finally{LOADING=false;}}

// ── 21. 시작 ──
function resize(){renderer.setSize(innerWidth,innerHeight,true);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(typeof FX!=='undefined')FX.resize();}
addEventListener('resize',resize);resize();
setQuality(QUAL);load();ensureGate();JOIN290.run();RAIL290.ensure();SHIP.init();growCity268.init();grow270.init();if(DEMO_DC)growWaterfront267.init();refreshAll();rebuildChunks();Rail257.init();growHeritage274.init();if(typeof ARCADE500!=='undefined')ARCADE500.init();if(typeof ALLEY510!=="undefined")ALLEY510.init();if(typeof CAMP600!=="undefined")CAMP600.init();if(typeof FLY610!=='undefined'&&FLY610)FLY610.init();if(typeof CABLE710!=='undefined'&&CABLE710)CABLE710.init();if(typeof MUSE830!=='undefined'&&MUSE830)MUSE830.init();if(typeof ART720!=='undefined'&&ART720)ART720.init();if(typeof HIS730!=='undefined'&&HIS730)HIS730.init();if(typeof NAT770!=='undefined'&&NAT770)NAT770.init();if(typeof AER770!=='undefined'&&AER770)AER770.init();if(typeof WLD790!=='undefined'&&WLD790)WLD790.init();refreshAll();rebuildChunks();grow270.snowSetup();growSocial273.init();   // 불러온 마을은 바로 구역 덩어리로
msg.style.display='none';
const savedHero=(()=>{try{return localStorage.getItem('grow_hero');}catch(e){return null}})();
if(savedHero&&CH[savedHero])choose(savedHero);else if(DEMO)choose('juso');else document.getElementById('pick').style.display='flex';
document.getElementById('toast').classList.remove('on');
{const h=hero?hero.position:new THREE.Vector3(dX+12,groundAt(dX+12,dZ+64),dZ+64);controls.target.set(h.x,h.y+3,h.z);camera.position.set(h.x+4,h.y+18,h.z+30);}
// 본보기 마을 : 저장해 둔 자리에서 마을 전체가 보이게 · 「본보기 마을」 표시 · 둘러보기 단추
let tour=false;const bTour=document.getElementById('bTour');
// 화면 끝 밀기 : 마우스를 창 가장자리에 두면 그쪽으로 지도가 움직임 (심시티처럼) · 마우스 단추 누르고 있을 땐 안 움직임
const edge={x:-1,y:-1,in:false,btn:0,ui:false,t:0};let EDGE_ON=localStorage.getItem('grow_edge')!=='0';   // 0.7 : 가장자리 40px · 0.3초 머물면 · 끝에 가까울수록 빠르게 · 켜고 끄기
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;edge.x=e.clientX;edge.y=e.clientY;edge.in=true;edge.btn=e.buttons;edge.ui=e.target!==canvas&&!!(e.target.closest&&e.target.closest('button,input,a,#info,#strip,#bar,#tools,#news,#mode,#pick,#lvup,#joy,#speed'));});
document.addEventListener('mouseout',e=>{if(!e.relatedTarget)edge.in=false;});addEventListener('blur',()=>edge.in=false);
function edgePan(dt){if(!EDGE_ON||!edge.in||edge.btn||tour||edge.ui||(typeof PLAY!=='undefined'&&PLAY.on)){edge.t=0;return;}const Z=40,W=innerWidth,H=innerHeight;const f=v=>v<Z?-(1-v/Z):0;const tb=(document.getElementById('top').getBoundingClientRect().bottom)||0,fb=H-((document.getElementById('foot').getBoundingClientRect().height)||0);
  let sx=f(edge.x)-f(W-1-edge.x),sy=-f(Math.max(0,edge.y-tb))+f(Math.max(0,fb-1-edge.y));
  if(!sx&&!sy){edge.t=0;return;}edge.t+=dt;if(edge.t<.3)return;sx=Math.sign(sx)*(.35+.65*Math.abs(sx));sy=Math.sign(sy)*(.35+.65*Math.abs(sy));
  const fw=new THREE.Vector3();camera.getWorldDirection(fw);fw.y=0;fw.normalize();const rt=new THREE.Vector3(-fw.z,0,fw.x),sp=camera.position.distanceTo(controls.target)*.9*dt;
  const mv=fw.multiplyScalar(sy*sp).add(rt.multiplyScalar(sx*sp));const nx=Math.max(-HX+10,Math.min(HX-10,controls.target.x+mv.x)),nz=Math.max(-HZ+10,Math.min(HZ-10,controls.target.z+mv.z));
  const dx=nx-controls.target.x,dz=nz-controls.target.z,dy=groundAt(nx,nz)-controls.target.y+3;controls.target.x+=dx;controls.target.z+=dz;controls.target.y+=dy*.1;camera.position.x+=dx;camera.position.z+=dz;camera.position.y+=dy*.1;
  if(follow){follow=false;bFollow.classList.remove('on');}watch=null;}
bTour.onclick=()=>{tour=!tour;bTour.classList.toggle('on',tour);if(tour){follow=false;bFollow.classList.remove('on');watch=null;closeInfo();}};
canvas.addEventListener('pointerdown',()=>{if(tour){tour=false;bTour.classList.remove('on');}});
if(DEMO){const s=window.DEMO_DATA;bTour.style.display='';document.body.classList.add('demo');follow=false;bFollow.classList.remove('on');
  if(s.cam){controls.target.set(...s.cam.t);if(s.hero){controls.target.x=s.hero[0]+10;controls.target.z=s.hero[1]+10;}controls.target.y=groundAt(controls.target.x,controls.target.z)+3;const offset=new THREE.Vector3(...s.cam.p).sub(new THREE.Vector3(...s.cam.t)).setLength(52);camera.position.copy(controls.target).add(offset);controls.update();}if(s.hero&&hero)hero.position.set(s.hero[0],groundAt(s.hero[0],s.hero[1]),s.hero[1]);
  document.querySelector('#top h1').title=PN+' 꾸미기 · 본보기 마을';toast('본보기 마을이에요 · 둘러보기를 누르면 카메라가 마을을 돌아요 (바꾼 것은 저장 안 됨)');}
// 2.7.7 : 터널에 들어가면 카메라를 천천히 낮추고(천장 아래) 벽에 막히면 살짝 당김 · 그린 뒤 제자리로 돌려놓음 (화면이 튀지 않게)
const PV={low:0,t:1,p:new THREE.Vector3(),q:new THREE.Quaternion()};
function playView(dt,inT){if(!(typeof PLAY!=='undefined'&&PLAY.on&&hero)){PV.low=0;PV.t=1;FX.render();return;}PV.low+=((inT?1:0)-PV.low)*Math.min(1,dt*3.2);if(PV.low<.004&&!inT){PV.low=0;PV.t=1;FX.render();return;}
  PV.p.copy(camera.position);PV.q.copy(camera.quaternion);const T=controls.target,k=PV.low*PV.low*(3-2*PV.low);camera.position.y+=(Math.min(camera.position.y,T.y+1.15)-camera.position.y)*k;const c=RD.camIn(T,camera.position);PV.t+=((c?c.t:1)-PV.t)*Math.min(1,dt*6);camera.position.sub(T).multiplyScalar(PV.t).add(T);camera.lookAt(T);camera.updateMatrixWorld();
  FX.render();camera.position.copy(PV.p);camera.quaternion.copy(PV.q);}
const labD=document.getElementById('labD'),v3=new THREE.Vector3();let last=performance.now(),walkT=0,saveT=0,infoT=0;
save=DIAG.wrap("save",save);
(function loop(now){requestAnimationFrame(loop);DIAG.begin(now);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
  gameMin+=dt*1000/DAY_MS*1440*speed;dayLight();edgePan(dt);plateTick();chunkTick(dt);
  if(tour){const a=dt*.12,ox=camera.position.x-controls.target.x,oz=camera.position.z-controls.target.z;camera.position.x=controls.target.x+ox*Math.cos(a)-oz*Math.sin(a);camera.position.z=controls.target.z+ox*Math.sin(a)+oz*Math.cos(a);}   // 둘러보기 : 천천히 한 바퀴
  saveT+=dt;if(saveT>10){saveT=0;save();}
  if(hero&&!grow270.active()&&!(typeof PLAY!=='undefined'&&PLAY.on)){let f=0,s=0;const U0=hero.userData;   // 1.0.9 : 주민 되어 보기 중에는 69_play.js 가 움직임
    if(keys.KeyW||keys.ArrowUp)f+=1;if(keys.KeyS||keys.ArrowDown)f-=1;if(keys.KeyA||keys.ArrowLeft)s-=1;if(keys.KeyD||keys.ArrowRight)s+=1;f-=jy;s+=jx;
    const mv=Math.min(1,Math.hypot(f,s));
    if(mv>.05){watch=null;if(!follow){follow=true;bFollow.classList.add('on');}
      const cd=new THREE.Vector3();camera.getWorldDirection(cd);cd.y=0;cd.normalize();const rt=new THREE.Vector3(-cd.z,0,cd.x);
      const dir=cd.multiplyScalar(f).add(rt.multiplyScalar(s)).normalize(),sp=((keys.ShiftLeft||keys.ShiftRight)?54:32)*mv*dt;   // 0.7 : 기본 1.5배로 달림
      let nx=Math.max(-HX+2,Math.min(HX-2,hero.position.x+dir.x*sp)),nz=Math.max(-HZ+2,Math.min(HZ-2,hero.position.z+dir.z*sp));if(DOKDO.at(nx,nz)&&!DOKDO.walk(nx,nz)){nx=hero.position.x;nz=hero.position.z;}
      const rc=roads.get(key(...cellOf(nx,nz)));
      const dk=dokdoH(nx,nz);if(dk===null){if(!hero.userData.wt||now-hero.userData.wt>2500){toast('바다예요 · 선착장으로 동도에 올라가요');hero.userData.wt=now;}}
      else if(dk!==undefined||!isWater(nx,nz)||(rc&&rc.br)||Number.isFinite(growWaterfront267.walkHeight(nx,nz))){hero.position.x=nx;hero.position.z=nz;}else if(!hero.userData.wt||now-hero.userData.wt>2500){toast('물이라 못 건너요 · 길을 깔면 다리가 놓여요');hero.userData.wt=now;}
      const ta=Math.atan2(dir.x,dir.z);let da=ta-hero.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));hero.rotation.y+=da*Math.min(1,dt*12);walkT+=dt*15*mv;U0.run=Math.min(1,(U0.run||0)+dt*5);
    }else{walkT+=(Math.round(walkT/Math.PI)*Math.PI-walkT)*Math.min(1,dt*10);U0.run=Math.max(0,(U0.run||0)-dt*5);}   // 1.0.6 : 멈출 때 다리·몸 흔들림을 부드럽게 0으로 (전에는 걸음 값이 마구 바뀌어 화면이 떨렸음)
    const U=hero.userData;if(U.mixer)U.mixer.update(dt);
    else if(U.legs){const r=U.run||0,sw=Math.sin(walkT)*(.7+.25*r);U.legs[0].rotation.x=sw;U.legs[1].rotation.x=-sw;   // 0.7 : 아이처럼 팔을 뒤로 쭉 뻗고 몸을 숙여 달리기
      const back=1.15*r,fl=Math.sin(walkT*2)*.08*r;U.arms[0].rotation.x=-sw*.8*(1-r)+back+fl;U.arms[0].rotation.z=-.3*r;
      const hd=U.arms[1].userData.hold;U.arms[1].rotation.x=hd?hd+sw*.5*(1-r):sw*.8*(1-r)+back-fl;U.arms[1].rotation.z=hd?0:.3*r;
      hero.rotation.order='YXZ';hero.rotation.x=.28*r;U.head.rotation.x=-.18*r;U.head.rotation.z=Math.sin(now/600)*.04;}
    let jy2=0;if(U.jump){U.jump+=dt*3;const t=U.jump-1;jy2=Math.sin(Math.min(1,t)*Math.PI)*2;if(t>1)U.jump=0;}
    const[hi,hj]=cellOf(hero.position.x,hero.position.z),hr=roads.get(key(hi,hj));
    let base=hr&&(!hr.tn||RD.open(hi,hj))?roadY(hi,hj,hero.position.x,hero.position.z)+.04:groundAt(hero.position.x,hero.position.z);
    const park=occ.get(key(hi,hj));if(park?.k==='millenniumForest'){const fy=typeof GREEN520!=='undefined'&&GREEN520?GREEN520.forestY(park,hero.position.x,hero.position.z):null;base=Math.max(base,fy??park.g.position.y+park.m.position.y+.26);}base=Math.max(base,growWaterfront267.walkHeight(hero.position.x,hero.position.z),growCity268.surface(hero.position.x,hero.position.z),growHeritage274.height(hero.position.x,hero.position.z));
    {const dk=dokdoH(hero.position.x,hero.position.z);if(dk!=null)base=dk;}   // 독도 언덕
    const ny=base+Math.abs(Math.sin(walkT))*.2+jy2;
    if(follow){const dxp=hero.position.x-controls.target.x,dzp=hero.position.z-controls.target.z,dyp=(base+jy2+3-controls.target.y)*Math.min(1,dt*8);controls.target.x+=dxp;controls.target.y+=dyp;controls.target.z+=dzp;camera.position.x+=dxp;camera.position.y+=dyp;camera.position.z+=dzp;}
    hero.position.y=ny;if(window.growSpriteTick)growSpriteTick(dt,mv>.05);}
  {const tx=Math.round(controls.target.x/.5)*.5,tz=Math.round(controls.target.z/.5)*.5,ty=Math.round(controls.target.y/.5)*.5;sun.position.set(tx-90,ty+220,tz+150);sun.target.position.set(tx,ty,tz);}   // 그림자 떨림 막기 (칸에 맞춰 움직임)
  {const dd=camera.position.distanceTo(controls.target),nn=Math.max(.3,Math.min(4,dd*.025));if(Math.abs(nn-camera.near)>.05*camera.near){camera.near=nn;camera.updateProjectionMatrix();}}   // 멀리 볼수록 앞쪽 자르기 늘려 깜빡임 막기
  const inT=typeof PLAY!=='undefined'&&PLAY.on&&hero&&(RD.under(hero.position)||RD.under(camera.position)),cg=groundAt(camera.position.x,camera.position.z)+1.5;if(!inT&&camera.position.y<cg)camera.position.y=cg;   // 2.7.7 : 터널 안에서는 산 위로 올라가지 않음
  if(ghost)ghost.g.position.y=ghost.y0+1.1+Math.sin(now/300)*.3;
  for(const b of built)if(b.t<1)buildAnim(b,dt);   // 다 지어지면 구역 덩어리로
  for(let n=dying.length-1;n>=0;n--){const o=dying[n];o.dead+=dt*1.6;const t=Math.min(1,o.dead);o.g.scale.y=Math.max(.02,1-t);o.g.rotation.z=Math.sin(t*20)*.05*(1-t);o.g.position.y-=dt*.6;if(t>=1){scene.remove(o.g);dying.splice(n,1);}}
  if(PLAY.on&&window.growSpriteTick)growSpriteTick(dt,false);Rail257.tick(dt);RAIL290.tick(dt);TRAIN297.tick(dt);RD.seen();drawWalkers(now);lifeTick(dt,now);fxFrame(dt,now);
  if(watch){const w=drawn.find(d=>d.r===watch);
    if(w){const dx=w.x-controls.target.x,dy=w.y+2-controls.target.y,dz=w.z-controls.target.z;controls.target.x+=dx;controls.target.y+=dy;controls.target.z+=dz;camera.position.x+=dx;camera.position.y+=dy;camera.position.z+=dz;}
    else{toast(`${watch.name} : ${nowText(watch)}`);watch=null;}}
  infoT+=dt;if(sel&&sel.res&&infoT>.5){infoT=0;const r=sel.res,onS=!!stateOf(r,gameMin%1440).T,e=document.getElementById('rNow');   // 지금 한 줄만 바꿈 (단추 누르는 중 안 깨지게)
    if(!e||onS!==!!document.getElementById('rW'))showInfo(sel);else e.textContent=nowText(r);}
  for(let n=dust.length-1;n>=0;n--){const p=dust[n];p.userData.t+=dt;p.position.addScaledVector(p.userData.v,dt);p.scale.multiplyScalar(1+dt*.8);p.material.opacity=Math.max(0,.8-p.userData.t*.6);if(p.userData.t>1.4){scene.remove(p);dust.splice(n,1);}}
  growCity268.tick(dt,now);if(!grow270.active())controls.update();grow270.tick(dt,now);TRAVEL.tick(dt);SHIP.tick(dt);VOYAGE.tick(dt);MYHOME.tick(dt);HERO320.tick(dt);TOUCH.tick();FISHING.tick(dt);NATURE390.tick(dt);DOKDO.tick(dt);growSocial273.tick(dt,now);FX.adapt(now);playView(dt,inT);
  v3.copy(dc.position);v3.y+=10;v3.project(camera);labD.style.left=((v3.x+1)/2*innerWidth)+'px';labD.style.top=((1-v3.y)/2*innerHeight)+'px';labD.style.display=(v3.z<1&&Math.abs(v3.x)<1.05&&v3.y<.8&&v3.y>-.8)?'block':'none';
  DIAG.end();
})(last);
document.getElementById('ver').textContent=`${GAME_V}판`;
growCity268.ui();grow270.ui();growSocial273.ui();try{SCREEN890.ui();}catch(e){console.warn('화면 정리',e);}try{KEEPER910.ui();}catch(e){console.warn('지킴이',e);}try{TRAVEL.arrive();}catch(e){console.warn('도착',e);}
window.__ready=true;try{ALLEY510.start();}catch(e){console.warn('놀이 고르기',e);}try{if(typeof MUSE830!=='undefined'&&MUSE830)MUSE830.start();}catch(e){console.warn('박물관 마을',e);}try{if(typeof CONCERT850!=='undefined'&&CONCERT850)CONCERT850.start();}catch(e){console.warn('음악회',e);}
window.__g={startPlace,startRoad,moveGhost,dropGhost,rotGhost,strokeCells,addStroke,rebuildRoads,roads,RR,built,showInfo,addressOf,refreshAll,cellOf,groundHit,camera,controls,get hero(){return hero},
  setTime:m=>{gameMin=m;},key,stopAll,scene,get RES(){return RES},drawn,addBuilt,check,B,tunnelProfile,groundAt,pickWalker,stateOf,buildTown,get sel(){return sel},lookAtPos};
