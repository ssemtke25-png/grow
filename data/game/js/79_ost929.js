// 79. 효과음 이어 붙이기 (9.2.9) — 발소리 · 문 · 탈것 · 놀이공원 · 비와 천둥 · 실내의 웅성거림 · 알림 (소리 자체는 62_ost.js)
(()=>{const{max,min,abs,hypot,random}=Math,cl=(x,a,b)=>max(a,min(b,x)),W=(o,k,f)=>{const g=o[k];if(g)o[k]=function(...a){return f(g,this,a);};};
 // ── 문 : 들어갈 때와 나올 때 ──
 const DOOR=o=>{const k=(o&&o.k)||'';if(/hanok|heritage|choga|seowon/i.test(k))return'gate_hanok';if(/mart|conv|department|mall|hospital|hotel|bank|hq|office|museum|cinema|terminal|post|admin/i.test(k))return'door_auto';if(/cafe|bakery|rest|flower|book|hair|candy|pharm|market|farmshop/i.test(k))return'shop_bell';return'door_open';};
 let inn=null,was=false;if(typeof MYHOME!=='undefined')W(MYHOME,'visit',(g,t,a)=>{inn=a[0];OST.play(DOOR(a[0]),.75);return g.apply(t,a);});
 // ── 알림 글 : 안 되는 일이면 낮은 소리 ──
 {const g=toast;toast=function(t){g(t);if(/못 |못했|안 돼요|할 수 없|없는 자리|돈이 모자/.test(t))OST.play('ui_error',.35);};}
 if(typeof news==='function'){const g=news;let at=0;news=function(...a){const n=performance.now();if(window.__ready&&n-at>45000&&!document.getElementById('bootScreen')){at=n;OST.play('ui_notice',.22);}return g.apply(this,a);};}
 // ── 가까운 것의 소리 : 0.25초마다 ──
 const RD={carouselPark:['carousel',.5],ferrisPark:['ferris',.35],coasterPark:['coaster_run',.55]},CROWD={market:.35,mall:.3,department:.3,mart:.22,terminal:.25,museum:-.3,cinema:.18,library:0};
 let nr=[],scan=0,hx=0,hz=0,gone=0,th=0,wasCar=false,wasRide='',HP=null,wasSail=false;
 function near(F,now){if(now>scan){scan=now+1500;nr=built.filter(o=>RD[o.k]&&o.t>=1&&o.g);}for(const o of nr){const p=o.g.position,d=hypot(p.x-F.x,p.z-F.z),h=PLAY.on?0:camera.position.distanceTo(controls.target)*.35,v=cl(1-(d+h)/62,0,1);if(v>.02){const q=RD[o.k];OST.loop(q[0],q[1]*v*v);}}}
 const deep=()=>typeof MYHOME!=='undefined'&&MYHOME.on;
 setInterval(()=>{if(!window.__ready||!OST.ready())return;const now=performance.now();
  if(!OST.pre){OST.pre=1;OST.load(1);setTimeout(()=>OST.load(2),2500);setTimeout(()=>OST.load(3),6000);}
  const home=deep(),ride=grow270.active()?grow270.kind():'',sail=!!TRAVEL.sailing||typeof VOYAGE!=='undefined'&&VOYAGE.on&&!VOYAGE.rail,car=PLAY.on&&!!PLAY.car;
  OST.rainV=home?.10:sail||ride==='rail'?.14:.30;
  if(home!==was){was=home;if(!home){OST.play(inn&&DOOR(inn)==='gate_hanok'?'gate_hanok':'door_close',.6);inn=null;}HP=null;}
  if(home){const k=inn&&inn.k,v=CROWD[k];if(v)OST.loop(v<0?'crowd_museum':'crowd_soft',abs(v)*.6);if(k==='pool')OST.loop('pool_kids',.35);return;}
  const F=PLAY.on&&hero?hero.position:controls.target;if(!sail&&ride!=='rail')near(F,now);
  if(car){if(!wasCar){OST.play('car_door',.7);OST.play('car_start',.6,1,.5);}const s=hypot(F.x-hx,F.z-hz)/.25,q=cl(s/9,0,1);if(s<60)OST.loop(q>.06?'car_drive':'car_idle',q>.06?.22+.3*q:.28,q>.06?.85+.45*q:1);}else if(wasCar&&PLAY.on)OST.play('car_door',.6);wasCar=car;hx=F.x;hz=F.z;
  if(sail){if(!wasSail)OST.play('ship_horn',.6);OST.loop('ship_inside',.32);}wasSail=sail;
  if(ride!==wasRide){if(ride==='rail'){OST.play('station_chime',.6);OST.play('train_whistle',.4,1,1.6);}if(ride==='cable')OST.play('door_auto',.6);wasRide=ride;}
  if(ride==='rail'||typeof VOYAGE!=='undefined'&&VOYAGE.on&&VOYAGE.rail)OST.loop('train_inside',.38);else if(ride==='cable')OST.loop('cable_car',.4);else if(ride==='glide')OST.loop('glider_wind',.35);
  if(WEATHER.storm&&(th-=.25)<0){th=9+random()*16;OST.play('thunder_far',.35+random()*.3);}
  if(WEATHER.snow)OST.loop('snow_quiet',.16);
 },250);
 // ── 발소리 : 걸음 간격은 빠르기에 맞춤. 돌길 · 풀밭 · 눈 · 물가 모래 · 실내 마루 ──
 let st=0,lx=0,lz=0,at=0;
 function foot(dt){if(!window.__ready||!OST.B[3])return;let x,z,g=1,k='';
  if(deep()){const H=typeof INSIDE380!=='undefined'&&INSIDE380.A?INSIDE380.A.HE:null;if(!H)return;x=H.x;z=H.z;g=.62;k='step_floor';if(H.sit||H.lie)return;}
  else if(PLAY.on&&!PLAY.car&&hero&&hero.visible&&!grow270.active()&&!TRAVEL.sailing){x=hero.position.x;z=hero.position.z;if(hero.userData.jump)return;}else{at=0;return;}
  const d=hypot(x-lx,z-lz);lx=x;lz=z;if(!at||d>3){at=1;st=.4;return;}if(d<1e-4)return;const v=d/max(.004,dt);if(v<.25)return;st+=d;const s=g*cl(.55+v*.12,.6,1.5);if(st<s)return;st=0;
  if(!k){const c=key(...cellOf(x,z));k=WEATHER.snow?'step_snow':roads.has(c)||occ.has(c)?'step_stone':isWater(x+3,z)||isWater(x-3,z)||isWater(x,z+3)||isWater(x,z-3)?'step_sand':'step_grass';}
  OST.play(k,.26+random()*.08);}
 {const f=fxFrame;fxFrame=function(dt,now){f(dt,now);foot(dt);};}
 // ── 지킴이 칭호 ──
 {const w=new MutationObserver(L=>{for(const m of L)for(const e of m.addedNodes)if(e.nodeType===1&&e.textContent){if(/한 뼘 자랐어요/.test(e.textContent))OST.play('title_get',.8);else if(/칭호|새 이름/.test(e.textContent)&&e.textContent.length<60)OST.play('quest_done',.7);}});w.observe(document.body,{childList:true});}
})();
