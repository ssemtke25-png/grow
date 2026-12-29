// ════════════════════════════════════════════════════════════════
// 79. 시군 사이 다니기 (2.9.0) — 기차역에서 기차로 · 길 끝 문에서 차나 버스로 · 여객선터미널에서 배로
//   한 번에 한 맵만 열림 : 떠나는 맵을 저장하고 → 이동 그림 → 새 맵의 맞은편 들머리로 들어옴
// ════════════════════════════════════════════════════════════════
const TRAVEL=(()=>{
 const T=THREE,hy=Math.hypot,PI=Math.PI,abs=Math.abs,Q=new URLSearchParams(location.search),SD=['N','E','S','W'],KO={N:'북쪽',E:'동쪽',S:'남쪽',W:'서쪽'};
 const via=/^(car|rail|bus|walk|ship)$/.test(Q.get('via')||'')?Q.get('via'):null,from=(k=>k&&k!==PLACE&&GROW.place(k)?k:null)(Q.get('from'));
 const MIN={rail:30,car:50,bus:60,walk:60,ship:210},FERRY={pohang:1,uljin:1,ulleung:1};   // 가는 데 걸리는 시간(분) · 배가 다니는 곳
 let leaving=false,trip=null;const _v=new T.Vector3();
 // 어느 쪽에 있는 시군인지 : 이웃이면 그쪽, 멀면 방향으로
 function sideOf(k){const p=GROW.place(k);if(!p)return null;for(const s of SD)if(((GP.nb||{})[s]||[]).includes(k))return s;const e=(p.c[1]-GP.c[1])*.81,n=p.c[0]-GP.c[0];return abs(e)>abs(n)?(e>0?'E':'W'):(n>0?'N':'S');}
 const near=s=>s?(DC&&s==='W'?['yecheon']:[]).concat((GP.nb||{})[s]||[]):SD.flatMap(q=>(GP.nb||{})[q]||[]);

 // ── 1. 갈 곳 고르기 ──
 function choose(o){const sea=o.how==='ship',ok=k=>k!==PLACE&&(!DEMO||DEMO_MAPS.includes(k))&&(sea?FERRY[k]&&(PLACE==='ulleung'||k==='ulleung'):k!=='ulleung'),hot=(sea?Object.keys(FERRY).filter(ok):near(o.side)).filter(ok),first=hot[0]||GROW.list.map(p=>p.k).find(ok);let go=null;if(!first){toast('본보기 마을에서는 다른 시군으로 갈 수 없어요');if(o.no)o.no();return;}
  const word={rail:'기차로 가기',car:'차로 가기',bus:'버스로 가기',walk:'버스로 가기',ship:'배로 가기'}[o.how];
  MAPS.show(o.title,o.sub||'',{cur:PLACE,sel:first,hot,on:ok,info:DEMO?()=>null:undefined,none:DEMO?'':undefined,note:k=>k==='ulleung'&&!sea?'울릉군은 포항시나 울진군 여객선터미널에서 배를 타고 가요':k===PLACE?'지금 있는 곳이에요':sea||sideOf(k)===null?'':(KO[sideOf(k)]+(o.how==='rail'?' 기차로 가요':'에 있어요')),
   acts:k=>ok(k)?[{t:word,main:1,fn:()=>{go=k;MAPS.close();}}]:[]},()=>{if(go)o.go(go);else if(o.no)o.no();});}

 // ── 2. 떠나기 : 이동 그림을 덮고 → 저장 → 새 맵 ──
 function leave(k,how,extra){if(leaving)return;leaving=true;GROW.warm(k);const c=document.createElement('div');c.id='wayCover';GROW.way(c,how,PLACE,k,DEMO?'':'마을을 저장하고 떠나요');document.body.append(c);void c.offsetWidth;c.classList.add('on');gameMin+=MIN[how]||30;
  setTimeout(()=>{if(MAPS.go(k,'&via='+how+'&from='+PLACE+(extra||'')+(DEMO?'&t='+Math.round(gameMin):''),1)===false){gameMin-=MIN[how]||30;c.remove();leaving=false;}},700);}

 // ── 3. 타고 가는 동안 위에 뜨는 안내 ──
 const bar=document.createElement('div');bar.id='wayBar';bar.hidden=true;document.body.append(bar);
 function say(t,s,btns){bar.replaceChildren();const a=document.createElement('strong');a.textContent=t;bar.append(a);if(s){const e=document.createElement('small');e.textContent=s;bar.append(e);}for(const[x,fn]of btns||[]){const b=document.createElement('button');b.type='button';b.textContent=x;b.onclick=fn;bar.append(b);}bar.hidden=false;}
 const hush=()=>{bar.hidden=true;};

 // ── 4. 기차 ──
 const trains=()=>Rail257.trains();
 function lineTo(s){for(const t of RAIL290.trains()){const e=t.ln.end.indexOf(s);if(e>=0)return{t,dir:e?1:-1};}return null;}
 const ALT={N:['W','E','S'],S:['E','W','N'],E:['S','N','W'],W:['N','S','E']},lineBy=s=>[s,...ALT[s]].reduce((a,q)=>a||lineTo(q),null);
 function rail(){choose({how:'rail',side:null,title:(DEMO_DC?'경북도청역':RAIL290.STN())+'에서 어디로 갈까요?',sub:'가고 싶은 시군을 눌러요',go:railTo});}
 function railTo(k){GROW.warm(k,GAME_FILES);if(DEMO_DC)return demoRail(k);const r=lineBy(sideOf(k));if(!r){toast('지금은 기차가 다니지 않아요');return;}if(PLAY.on)playEnd();const t=r.t;t.away=0;t.dir=r.dir;t.q=RAIL290.stopQ(t);t.v=0;t.wait=4.2;t.done=false;RAIL290.tidy(t);RAIL290.place(t);
  trip={k,t,vm:t.vmax,out:1};t.vmax=TRAIN297.KIND[t.kind].trip;if(!grow270.begin('rail',trains().indexOf(t),null,'way')){t.vmax=trip.vm;trip=null;return;}
  say(GROW.viaTitle('rail',k),'역을 떠나고 있어요 · 조금 뒤 객실 안으로 들어가요',[['객실 안으로 들어가기',()=>enterCar()],['바로 도착하기',()=>leaveBy()],['그만두고 내리기',()=>stopTrip()]]);}
 // 본보기 도청신도시 : 외곽선 기차가 남쪽 끝까지
 function demoRail(k){const i=trains().findIndex(t=>!t.closed),t=trains()[i];if(!t){toast('지금은 기차가 다니지 않아요');return;}if(PLAY.on)playEnd();t.dist=Math.max(0,(t.stationD[0]||30)-t.end);t.left=undefined;t.v=0;t.wait=4;trip={k,t,out:1,demo:1};if(!grow270.begin('rail',i,null,'way')){trip=null;return;}
  say(GROW.viaTitle('rail',k),'역을 떠나고 있어요 · 조금 뒤 객실 안으로 들어가요',[['객실 안으로 들어가기',()=>enterCar()],['바로 도착하기',()=>leaveBy()],['그만두고 내리기',()=>stopTrip()]]);}
 // 본보기 도청신도시로 들어올 때 : 외곽선 기차가 남쪽에서 도청역으로
 function demoIn(){const i=trains().findIndex(t=>!t.closed),t=trains()[i];if(!t||!t.stationD.length)return false;const d=Math.min(t.L-t.end-1,Math.max(t.end+1,t.stationD[0]+260));t.dist=2*(t.L-2*t.end)-(d-t.end);t.left=undefined;t.v=t.vmax*.8;t.wait=0;trip={t,out:0,demo:1};if(!grow270.begin('rail',i,null,'way')){trip=null;return false;}say(PN+'에 들어가고 있어요','경북도청역에 서면 내려요',[['바로 내리기',()=>arrived()]]);return true;}
 // 3.5.0 : 역을 떠나 조금 가면 객실 안으로 들어가 3분 반쯤 창밖을 구경함 (79_voyage316 · 79_railcar350)
 function enterCar(){const t=trip;if(!t||t.go||t.in||leaving)return;t.in=1;const to=GROW.place(t.k).n;VOYAGE.fade(()=>{if(trip!==t||t.go)return;t.t.v=0;t.t.wait=1e6;if(!VOYAGE.start({rail:1,k:t.k,fromK:PLACE,from:PN,to,done:leaveBy})){t.t.wait=0;t.in=2;return;}
   say(GROW.viaTitle('rail',t.k),' ',[['바로 도착하기',()=>leaveBy()],['그만두고 내리기',()=>VOYAGE.fade(()=>{VOYAGE.stop();t.t.wait=0;stopTrip();})]]);});}
 function leaveBy(){if(!trip)return;const k=trip.k;trip.go=1;leave(k,'rail');}
 function stopTrip(){if(!trip)return;const t=trip;trip=null;hush();if(t.vm)t.t.vmax=t.vm;if(grow270.active())grow270.end();}
 function railIn(){if(DEMO_DC)return demoIn();const s=from?sideOf(from):null,r=(s&&lineBy(s))||lineBy('W');if(!r)return false;const t=r.t;t.away=0;t.dir=-r.dir;const sq=RAIL290.stopQ(t);const TK=TRAIN297.KIND[t.kind];t.q=Math.max(t.sp*2+14,sq-(t.kind==='steam'?260:430));t.v=TK.trip*.9;RAIL290.tidy(t);t.wait=0;t.done=false;t.hold=14;RAIL290.place(t);trip={t,vm:t.vmax,out:0};t.vmax=TK.trip;
  if(!grow270.begin('rail',trains().indexOf(t),null,'way')){t.vmax=trip.vm;trip=null;return false;}say(PN+'에 들어가고 있어요',RAIL290.STN()+'에 서면 내려요',[['바로 내리기',()=>arrived()]]);return true;}
 // 역 앞에 내림
 function arrived(){const t=trip;trip=null;hush();if(t&&t.vm)t.t.vmax=t.vm;if(t&&t.t.hold)t.t.hold=0;if(grow270.active())grow270.end();const o=built.find(q=>q.k==='cityStation'),q=DEMO_DC&&Rail257.sites()[0];if(q){const f=[Math.sin(q.rot),Math.cos(q.rot)];standAt(q.x+f[0]*13,q.z+f[1]*13,q.rot,34,Math.PI*.82);}else if(o){const f=FRONT[o.rot],x=o.g.position.x+f[0]*13.5,z=o.g.position.z+f[1]*13.5;standAt(x,z,Math.atan2(f[0],f[1]),30,Math.PI*.82);}welcome();}
 // 캐릭터를 (x,z)에 세우고 카메라를 그 뒤에
 // 내린 자리가 물이나 난간에 걸리면 가장 가까운 마른 자리로 (울릉 부두에서 물에 반쯤 잠겨 서던 것)
 function dry(x,z){const ok=(a,b)=>{try{return growSocial273.safe(a,b)&&!isWater(a,b)&&groundAt(a,b)>-.1;}catch(e){return true;}},all=(a,b)=>{for(const[i,j]of[[0,0],[.9,0],[-.9,0],[0,.9],[0,-.9]])if(!ok(a+i,b+j))return false;return true;};for(let r=0;r<=16;r+=.8)for(let k=0;k<(r?20:1);k++){const t=k/20*Math.PI*2,a=x+Math.cos(t)*r,b=z+Math.sin(t)*r;if(all(a,b))return[a,b];}return[x,z];}
 function standAt(x,z,ang,dist=26,turn=0){[x,z]=dry(x,z);if(hero){hero.position.set(x,Math.max(groundAt(x,z),surfY(x,z),growSocial273.yAt(x,z)),z);hero.rotation.y=ang;}const y=groundAt(x,z)+3,a=ang+turn;controls.target.set(x,y,z);camera.position.set(x-Math.sin(a)*dist,y+dist*.62,z-Math.cos(a)*dist);controls.update();follow=true;bFollow.classList.add('on');}
 function welcome(){toast(PN+'에 도착했어요');startLater();}

 // ── 5. 차 · 버스 : 길 끝 문 ──
 let asked=null;
 const outside=(a,P)=>{const dx=P.x-a.x,dz=P.z-a.z,d=dx*a.ox+dz*a.oz;return{d,l:abs(dx*a.oz-dz*a.ox)};};
 const ROADS=s=>KO[s]+' 길 · '+GATE_NAME[s];
 function gateTick(){if(!PLAY.on||leaving||!hero){asked=null;return;}for(const a of GATE_ARCH){const v=outside(a,hero.position);if(v.l>7||v.d>40)continue;if(v.d<-1.5){if(asked===a)asked=null;continue;}if(v.d>1.2&&asked!==a){asked=a;PLAY.v=0;const how=PLAY.car?'car':'bus';keysOff();
    choose({how,side:a.sd,title:how==='car'?'어디로 달려갈까요?':'버스를 타고 어디로 갈까요?',sub:ROADS(a.sd),go:k=>leave(k,how,PLAY.car?'&car='+PLAY.car:''),no:()=>turnBack(a)});return;}}}
 function turnBack(a){asked=null;seat(a.x-a.ox*7,a.z-a.oz*7,Math.atan2(-a.ox,-a.oz));}
 // 되어 보기에서 자리·방향 옮기기
 function seat(x,z,h){if(!PLAY.on)return;const P=hero.position,car=PLAY.car;P.set(x,car?surfY(x,z):growSocial273.yAt(x,z),z);PLAY.h=h;PLAY.v=0;hero.rotation.y=h;if(playCarM){playCarM.position.copy(P);playCarM.rotation.y=h;}PLAY.last=P.clone();const D=car?7:3.8,U=car?3:1.6,L=car?.8:.75;controls.target.set(x,P.y+L,z);camera.position.set(x-Math.sin(h)*D,P.y+L+U,z-Math.cos(h)*D);controls.update();}
 const archAt=s=>GATE_ARCH.find(a=>a.sd===s)||GATE_ARCH.slice().sort((p,q)=>(q.sd==='W')-(p.sd==='W'))[0];
 function carIn(){const a=archAt(from?sideOf(from):'W');if(!a||!hero)return false;const h=Math.atan2(-a.ox,-a.oz),r=[-Math.cos(h)*.85,Math.sin(h)*.85],x=a.x-a.ox*1.5+r[0],z=a.z-a.oz*1.5+r[1],c=Q.get('car');
  if(via==='car'){hero.position.set(x,groundAt(x,z),z);playStart(PCARS.some(p=>p[0]===c)&&typeof KC!=='undefined'&&KC[c]?c:'sedan');if(!PLAY.on)return false;asked=a;seat(x,z,h);}
  else standAt(a.x-a.ox*7+a.oz*3.6,a.z-a.oz*7-a.ox*3.6,h,28,.35);
  return true;}

 // ── 6. 정보창 : 길 끝 문을 누르면 ──
 function wayInfo(w){info.style.display='block';iA.innerHTML='';info.classList.remove('wide');if(!mode)paint.visible=false;ring.visible=false;iT.textContent=GATE_NAME[w.side];const L=near(w.side).filter(k=>k!=='ulleung').map(k=>GROW.place(k).n);iB.innerHTML=row('길','맵의 '+KO[w.side]+' 끝')+(L.length?row('이쪽 시군',L.join(', ')):'')+'<div class="why">차나 버스를 타고 다른 시군으로 갈 수 있어요. '+(DEMO?'본보기 마을에서 바꾼 것은 저장되지 않아요':'지금 마을은 저장해 두고 떠나요')+'</div>';
  for(const[t,how]of[['차로 가기','car'],['버스로 가기','bus']]){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{closeInfo();choose({how,side:w.side,title:how==='car'?'어디로 달려갈까요?':'버스를 타고 어디로 갈까요?',sub:ROADS(w.side),go:k=>leave(k,how,how==='car'?'&car=sedan':'')});};iA.append(b);}iA.lastChild.style.cssText='background:#3f7d5b;color:#fff';}
 {const _si=showInfo;showInfo=function(s){if(s&&s.way){sel=s;if(s.way.demo)demoInfo(s.way.demo);else if(s.way.train)trainInfo(s.way.train);else wayInfo(s.way);return;}_si(s);if(!s||!built.includes(s)||s.k!=='cityStation')return;iA.replaceChildren(...[...iA.children].filter(b=>b.id!=='mv'&&b.id!=='rm'));const L=RAIL290.lines.filter(L=>!L.my).map(L=>{const e=L.end.map(q=>q&&RAIL290.dirName(q));return e[0]&&e[1]?e[0]+' ↔ '+e[1]:(e[0]||e[1])+' 가는 기차';});
   iB.insertAdjacentHTML('beforeend',L.map((t,i)=>row(i?'남동선':'서북선',t+(RAIL290.trains()[i]?' '+TRAIN297.KIND[RAIL290.trains()[i].kind].ic:''))).join('')+'<div class="why">역은 시군을 잇는 시설이라 옮기거나 허물 수 없어요</div>');const b=document.createElement('button');b.textContent='🚆 기차 타고 다른 시군 가기';b.className='on';b.onclick=()=>{closeInfo();rail();};iA.prepend(b);};
  const _d=demolish;demolish=function(o){if(B[o.k]&&B[o.k].fix){toast(B[o.k].n+'은 시군을 잇는 시설이라 허물 수 없어요');return;}_d(o);};
  const _r=digRoad;digRoad=function(i,j){const r=roads.get(key(i,j));if(r&&RR[r.id]&&RR[r.id].gate===3){toast('역과 큰길을 잇는 길이에요 · 허물 수 없어요');return;}_r(i,j);};}
 // 승강장·기차를 눌렀는지
 // 내가 놓은 철길·기차 (2.9.7)
 function myRail(px,py){if(!RAIL290.my.length)return null;ndc.set(px/innerWidth*2-1,-(py/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const g=groundHit(px,py),lim=g?g.distanceTo(camera.position)+3:1e9,t=RAIL290.trainHit(ray.ray);if(t&&t.d<lim&&t.t.ln.my)return t.t;const l=RAIL290.lineHit(ray.ray);return l&&l.d<lim?l.t:null;}
 const btn=(x,fn,main)=>{const b=document.createElement('button');b.textContent=x;b.onclick=fn;if(main)b.style.cssText='background:#2d6a96;color:#fff';iA.append(b);return b;},other=k=>k==='steam'?'ktx':'steam',kindRows=t=>{const K=TRAIN297.KIND[t.kind];return row('기차',K.ic+' '+K.n)+row('빠르기',`시속 ${K.kmh}km쯤`);};
 function swapBtn(t){const K=TRAIN297.KIND[other(t.kind)],n=t.ln.n;btn(`${K.ic} ${K.n}로 바꾸기`,()=>{RAIL290.setKind(n,other(t.kind));toast(`이제 ${K.n}가 다녀요`);const q=RAIL290.trains().find(q=>q.ln.n===n);if(q)showInfo({way:{train:q}});});}
 function myInfo(t){info.style.display='block';iA.innerHTML='';info.classList.remove('wide');if(!mode)paint.visible=false;ring.visible=false;const R=t.ln.my,S=t.names||[];iT.textContent=TRAIN297.KIND[t.kind].ic+' '+t.name;iB.innerHTML=kindRows(t)+row('철길',`${Math.round(t.L)*10}m · ${t.closed?'한 바퀴 도는 길':'오가는 길'}`)+row('서는 역',S.length?S.join(' · '):'아직 없어요')+`<div style="margin-top:6px">노선 이름 짓기</div><input id="rlNm" maxlength="14" value="${R.nm||''}" placeholder="예) 꽃길 순환선">`+(S.length?'':'<div class="why">철길 가까이에 「교통 → 철도역」을 지으면 기차가 서요</div>');
  btn('이름 붙이기',()=>{RAIL290.nameMy(R.id,document.getElementById('rlNm').value.trim().replace(/[<>"&]/g,''));showInfo({way:{train:t}});});btn('이 기차 타 보기',()=>{closeInfo();if(PLAY.on)playEnd();grow270.begin('rail',trains().indexOf(t));},1);swapBtn(t);btn('🚜 허물기',()=>railDig(R.id));}
 function railClick(px,py){const my=myRail(px,py);if(my){showInfo({way:{train:my}});return true;}if(DEMO_DC)return demoClick(px,py);if(!RAIL290.plan)return false;ndc.set(px/innerWidth*2-1,-(py/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const g=groundHit(px,py),lim=g?g.distanceTo(camera.position)+3:1e9,tr=RAIL290.trainHit(ray.ray);if(tr&&tr.d<lim){showInfo({way:{train:tr.t}});return true;}const s=RAIL290.stationHit(ray.ray);if(s!=null&&s<lim){const o=built.find(q=>q.k==='cityStation');if(o){showInfo(o);return true;}}return false;}
 // 본보기 도청신도시의 역 (저장되는 건물이 아니라 따로 봄)
 function demoClick(px,py){ndc.set(px/innerWidth*2-1,-(py/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const g=groundHit(px,py),lim=g?g.distanceTo(camera.position)+4:1e9;let b=null;for(const s of Rail257.sites())for(const h of[2,6,10]){_v.set(s.x,s.y+h,s.z);const d=_v.distanceTo(camera.position);if(ray.ray.distanceToPoint(_v)<7.5&&d<lim&&(!b||d<b.d))b={s,d};}for(const t of trains())for(const c of t.cars){_v.copy(c.position);_v.y+=1.5;const d=_v.distanceTo(camera.position);if(ray.ray.distanceToPoint(_v)<2.6&&d<lim&&(!b||d<b.d))b={t,d};}if(!b)return false;showInfo({way:{demo:b.s?b.s.name.split(' ')[0]:b.t.closed?'도시 순환선 기차':'남북 외곽선 기차'}});return true;}
 function demoInfo(n){info.style.display='block';iA.innerHTML='';info.classList.remove('wide');if(!mode)paint.visible=false;ring.visible=false;iT.textContent='🚆 '+n;iB.innerHTML=row('🚂 순환선','증기기관차 · 도시를 한 바퀴')+row('🚄 외곽선','고속열차 · 남쪽 끝을 지나 안동시까지')+'<div class="why">본보기 마을은 도청신도시와 안동시가 기차와 길로 이어져 있어요</div>';for(const[x,fn]of[['순환선 타 보기',()=>{closeInfo();if(PLAY.on)playEnd();grow270.begin('rail',trains().findIndex(t=>t.closed));}],['기차 타고 안동시 가기',()=>{closeInfo();railTo('andong');}]]){const b=document.createElement('button');b.textContent=x;b.onclick=fn;iA.append(b);}iA.lastChild.style.cssText='background:#2d6a96;color:#fff';}
 function trainInfo(t){if(t.ln.my)return myInfo(t);info.style.display='block';iA.innerHTML='';info.classList.remove('wide');if(!mode)paint.visible=false;ring.visible=false;const L=t.ln,e=L.end.map(q=>q&&RAIL290.dirName(q));iT.textContent='🚆 '+RAIL290.STN()+' 기차';iB.innerHTML=kindRows(t)+row('다니는 곳',e[0]&&e[1]?e[0]+' ↔ '+e[1]:(e[0]||e[1])+' 쪽')+row('지금',t.wait>0?'역에 서 있어요':t.q<RAIL290.stopQ(t)-2&&!t.done?RAIL290.STN()+'으로 오고 있어요':(e[t.dir>0?1:0]||'')+' 쪽으로 가고 있어요');for(const[x,fn]of[['이 기차 타 보기',()=>{closeInfo();if(PLAY.on)playEnd();grow270.begin('rail',trains().indexOf(t));}],['다른 시군으로 가기',()=>{closeInfo();rail();}]]){const b=document.createElement('button');b.textContent=x;b.onclick=fn;iA.append(b);}iA.lastChild.style.cssText='background:#2d6a96;color:#fff';swapBtn(t);}
 // 문을 눌렀는지 : 문에 달린 판 둘레
 function gateClick(px,py){ndc.set(px/innerWidth*2-1,-(py/innerHeight)*2+1);ray.setFromCamera(ndc,camera);let b=null;for(const a of GATE_ARCH){for(const o of[-3,0,3]){_v.set(a.x+a.oz*o,a.y,a.z-a.ox*o);const d=ray.ray.distanceToPoint(_v),s=_v.distanceTo(camera.position);if(d<2.1&&(!b||s<b.s))b={a,s};}}
  if(!b)return false;const g=groundHit(px,py);if(g&&g.distanceTo(camera.position)<b.s-12)return false;showInfo({way:{side:b.a.sd}});return true;}

 // ── 7. 되어 보기로 역 앞에 가면 「기차 타기」 단추 ──
 const rb=document.createElement('button');rb.id='phRide';rb.style.display='none';document.getElementById('phOut').before(rb);
 let hudT=0;function hud(dt){hudT-=dt;if(hudT>0)return;hudT=.4;let o=null;if(PLAY.on&&!leaving&&hero)for(const q of built)if((q.k==='cityStation'||q.k==='cityPort')&&hy(q.g.position.x-hero.position.x,q.g.position.z-hero.position.z)<19){o=q;break;}const t=o?(o.k==='cityPort'?'배 타기':'기차 타기'):'';if(rb.textContent!==t){rb.textContent=t;rb.style.display=t?'':'none';rb.onclick=t?()=>{o.k==='cityPort'?TRAVEL.ship():rail();}:null;}}

 // ── 8. 장면마다 · 도착 ──
 function tick(dt){hud(dt);gateTick();if(!trip)return;if(trip.in===1)return;if(trip.out&&!trip.go&&!leaving&&grow270.active()){trip.sec=(trip.sec||0)+dt;if(trip.sec>14)enterCar();}if(!grow270.active()){if(!trip.go&&!leaving){if(trip.out)stopTrip();else arrived();}return;}const t=trip.t;
  if(trip.demo){if(!trip.out){if(t.wait>0&&t.wait<2.6)arrived();return;}if(!trip.go&&t.wait<=0&&t.dist%(2*(t.L-2*t.end))>t.L-2*t.end-12)leaveBy();return;}
  if(trip.out){if(!trip.go&&t.q>t.L-RAIL290.GAL-1)leaveBy();}else if(t.wait>0&&t.wait<12.4)arrived();}
 // 새 맵이면 「어떻게 시작할까요?」는 다 도착한 다음에 뜸 (65_start.js 가 busy 를 봄)
 let busy=!!via&&!(DEMO&&!from);const startLater=()=>setTimeout(()=>{busy=false;},1500);
 function arrive(){if(!via||DEMO&&!from)return;try{history.replaceState(null,'',location.pathname+location.search.replace(/&(via|from|car|t)=[^&]*/g,''));}catch(e){}if(PLAY.on)playEnd();
  let ok=false;try{ok=via==='rail'?railIn():via==='ship'?TRAVEL.shipIn&&TRAVEL.shipIn():carIn();}catch(e){console.warn('도착',e);}
  if(!ok||via!=='rail'&&via!=='ship')welcome();}
 setTimeout(()=>{if(!trip&&!TRAVEL.sailing)busy=false;},9000);
 return{enterCar,myRail,via,from,sideOf,choose,leave,rail,railTo,say,hush,standAt,welcome,arrived,tick,arrive,gateClick,railClick,startLater,MIN,FERRY,get trip(){return trip;},get busy(){return busy;},get leaving(){return leaving;}};
})();
