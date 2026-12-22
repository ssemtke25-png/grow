// GROW 2.7.3 · 주민 교감. 로컬 규칙 대화, 실제 주소, 인스턴스 재사용, 저장 분리.
const growSocial273=(()=>{
 const T=THREE,KEY='grow_social273_demo',names=['하늘','서윤','도윤','하린','시우','지우','다온','가온','윤슬','하람','수아','민준','유진','은우','나래','새봄'],surnames=['김','이','박','최','정','한','임','윤','강','소'];
 const people=new Map(),visible=new Map(),M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3(),UP=new T.Vector3(0,1,0),project=new T.Vector3();
 const state={score:0,history:{},earned:{},request:null};let panel,heart,fill,percent,log,actions,input,title,detail,walkBar,travelBtn,pin,bubbles=[],selected=null,marker=null,comp=null,nowFrame=0,nextBubble=0,activeTalk=[],wave=new Map(),nextTick=0,lastTravel=null,tripTime=0,saveTimer=0,restoring=false;
 const mk=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
 function btn(parent,text,fn,cls){const b=mk('button',text,cls);b.type='button';b.onclick=fn;parent.append(b);return b;}
 function hash(s){return hashStr(String(s))>>>0;}
 function identity(base,id,place){let r=people.get(id);if(!r){r={...base,id,place,name:surnames[hash(id)%surnames.length]+names[hash(id+'name')%names.length]};people.set(id,r);}return r;}
 function name(r){return r.name||surnames[hash(r.id)%surnames.length]+names[hash(r.id+'name')%names.length];}
 function personality(r){return ['다정한','차분한','활발한','수줍은'][hash(r.id+'p')%4];}
 function address(o){if(!o||!o.g)return '';const a=addressOf(o);return a?a.name+' '+a.no:'';}
 function profile(r){if(r.home)return name(r)+' · '+r.age+'세 · '+personality(r)+' · '+(address(r.home)||'주소 미등록');return name(r)+' · '+r.age+'세 · '+personality(r)+(r.place?' · '+r.place:'');}
 const day=()=>Math.floor(gameMin/1440);
 function record(r){let h=state.history[r.id];if(!h){if(Object.keys(state.history).length>=400){const k=Object.keys(state.history).sort((a,b)=>state.history[a].at-state.history[b].at)[0];delete state.history[k];}h=state.history[r.id]={n:0,at:Date.now(),lines:[]};}return h;}
 function serialize(){return {score:state.score,history:state.history,earned:state.earned,request:state.request};}
 function restore(s){if(!s||typeof s!=='object')return;state.score=Math.max(state.score,Math.min(100,Math.max(0,Math.floor(Number(s.score)||0))));state.history=s.history&&typeof s.history==='object'?s.history:{};state.earned=s.earned&&typeof s.earned==='object'?s.earned:{};state.request=s.request||null;updateHeart();}
 function persist(){updateHeart();if(DEMO){try{localStorage.setItem(KEY,JSON.stringify(serialize()));}catch(e){}}else{clearTimeout(saveTimer);saveTimer=setTimeout(()=>save(),900);}}
 function earn(kind,id,n){const key=kind+'|'+id; if(state.earned[key]===day()||state.score>=100)return 0;state.earned[key]=day();const inc=Math.min(n,100-state.score);state.score+=inc; // only positive, never decay
  if(Object.keys(state.earned).length>500){for(const k of Object.keys(state.earned))if(state.earned[k]<day()-1)delete state.earned[k];}
  persist();toast('주민 교감 +'+inc+'% ♥');return inc;}
 function updateHeart(){if(!percent)return;percent.textContent=state.score+'%';fill.setAttribute('height',String(26*state.score/100));fill.setAttribute('y',String(28-26*state.score/100));heart.title='주민 교감도 '+state.score+'% · 감소하지 않아요';}
 function init(){if(DEMO)try{restore(JSON.parse(localStorage.getItem(KEY)||'null'));}catch(e){};addEventListener('pagehide',()=>{if(!DEMO&&saveTimer){clearTimeout(saveTimer);save();}});}
 function yAt(x,z){const c=roads.get(key(...cellOf(x,z)));const water=growWaterfront267.walkHeight(x,z),gov=growCity268.surface(x,z);if(c?.tn)return groundAt(x,z);let y=Math.max(surfY(x,z),Number.isFinite(water)?water+.02:-Infinity,gov);const o=occ.get(key(...cellOf(x,z)));if(o&&['millenniumForest','hanokSquare','picnicLawn','play','park'].includes(o.k))y=Math.max(y,o.g.position.y+o.m.position.y+.26);return y;}
 function safe(x,z){if(Math.abs(x)>HX-2||Math.abs(z)>HZ-2)return false;const c=roads.get(key(...cellOf(x,z)));if(c?.tn)return false;if(isWater(x,z)&&!c?.br&&!Number.isFinite(growWaterfront267.walkHeight(x,z)))return false;const o=occ.get(key(...cellOf(x,z)));return !o||!!c||['millenniumForest','hanokSquare','picnicLawn','play','park'].includes(o.k);}
 function frameStart(now){nowFrame=now;visible.clear();}
 function pose(r,sw,mat,manual=false){if(!r?.id)return {mat,sw};if(comp&&r.id===comp.r.id&&!manual)return null;const e=mat.elements,x=e[12],y=e[13],z=e[14],sc=Math.hypot(e[0],e[1],e[2]);if(Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)<110){visible.set(r.id,{r,x,y,z,sc,seated:sw>2&&sw<3.5,heading:Math.atan2(e[8],e[10])});}
  const w=wave.get(r.id);if(w&&w.until>nowFrame&&sw<2){const boat=grow270.stats().boat, hp=hero?.position;const pos=boat||(hp&&Math.hypot(hp.x-x,hp.z-z)<20?hp:camera.position);if(pos){Q.setFromAxisAngle(UP,Math.atan2(pos.x-x,pos.z-z));M.compose(V.set(x,y,z),Q,S.setScalar(sc));return {mat:M,sw:4+Math.sin(nowFrame*.011)*.52};}}return {mat,sw};}
 function drawCompanion(poseFn){if(!comp)return;Q.setFromAxisAngle(UP,comp.heading);M.compose(V.set(comp.x,comp.y,comp.z),Q,S.setScalar(comp.sc));poseFn(comp.r,comp.stride,M,true);}
 const projectAt=(x,y,z)=>{project.set(x,y,z).project(camera);if(project.z< -1||project.z>1||Math.abs(project.x)>.95||Math.abs(project.y)>.88)return null;return {x:(project.x+1)*innerWidth/2,y:(1-project.y)*innerHeight/2};};
 function hit(x,y){let best=null,d=22;for(const q of visible.values()){const p=projectAt(q.x,q.y+q.sc*(q.seated?1.1:1.32),q.z);if(!p)continue;const r=Math.hypot(p.x-x,p.y-y);if(r<d){d=r;best=q;}}return best;}
 function waveAt(r,phrase='안녕하세요! 👋'){if(!r)return;wave.set(r.id,{until:nowFrame+3200});activeTalk=activeTalk.filter(a=>a.id!==r.id);activeTalk.unshift({id:r.id,text:phrase,end:nowFrame+4200});activeTalk=activeTalk.slice(0,3);}
 function line(text,who='resident'){const d=mk('div',text,'gs-line '+who);log.append(d);log.scrollTop=log.scrollHeight;}
 function say(text){if(!selected)return;line(text);const h=record(selected);h.lines.push(text.slice(0,160));h.lines=h.lines.slice(-5);h.at=Date.now();waveAt(selected,text.length>28?text.slice(0,26)+'…':text);persist();}
 function sayPlayer(text){line(text,'player');const h=record(selected);h.n++;h.at=Date.now();}
 const greetings=['반가워요! 오늘도 좋은 하루 보내세요.','만나서 반가워요. 같이 마을 구경할까요?','안녕하세요! 여긴 참 살기 좋아요.','어머, 반가워요! 천천히 쉬어 가세요.'];
 function respond(kind,text){if(!selected)return;const r=selected,h=record(r);
  if(kind==='greet'){sayPlayer(text||'안녕하세요!');earn('greet',r.id,1);say(h.n>1?'또 만나니 반가워요! 😊':greetings[hash(r.id)%greetings.length]);return;}
  if(kind==='chat'){sayPlayer(text||'오늘은 어때요?');earn('chat',r.id,2);const a=r.home&&address(r.home);say(r.age<13?'오늘 친구랑 놀고 있어요! 같이 놀아요!':r.age>=65?'천천히 걷고 나니 기분이 참 좋네요.':a?'저는 '+a+'에 살아요. 오늘도 좋은 하루예요!':'이 동네를 걷다 보면 마음이 편해져요.');return;}
  if(kind==='directions'){sayPlayer(text||'길 좀 알려주세요.');directions(text||'');return;}
  if(kind==='walk'){sayPlayer('같이 산책할까요?');startWalk(r);return;}
  if(kind==='request'){sayPlayer('도와드릴 일이 있나요?');request(r);return;}
  if(kind==='free'){const t=text.trim().slice(0,100);if(!t)return;if(/안녕|반가|하이|hello/i.test(t))return respond('greet',t);if(/산책|같이 걸|동행/.test(t))return respond('walk');if(/부탁|도와|도움/.test(t))return respond('request');if(/어디|가는 길|찾아|주소|도청|소씨빌딩|호민지|천년숲|역|한옥마을/.test(t))return respond('directions',t);
   sayPlayer(t);earn('chat',r.id,2);say(/고마|감사/.test(t)?'저도 고마워요. 덕분에 기분이 좋아졌어요!':/이름/.test(t)?'제 이름은 '+name(r)+'이에요.':'이야기해 줘서 고마워요. 저는 여기서 산책하며 쉬는 걸 좋아해요.');}
 }
 function setMarker(label,p,o){marker={label,p:{x:p.x,y:p.y??yAt(p.x,p.z),z:p.z},o};pin.hidden=false;pin.textContent='📍 '+label;pin.onclick=()=>focusMarker();}
 function focusMarker(){if(!marker)return;if(grow270.active()||PLAY.on){toast('여행이나 주민 모드를 마치고 지도를 확인할 수 있어요');return;}lookAtPos(marker.p.x,marker.p.y+1,marker.p.z);if(marker.o)showInfo(marker.o);}
 function directions(text){let q=text.replace(/(어디에? ?있어요[?？]?|어디[야요]?|가는 길|찾아 ?줘|알려 ?줘|알려 ?주세요|주소|좀|[?？!])/g,'').trim();q=q.replace(/[은는이가을를]$/,'').trim();const special=growCity268.targets().filter(t=>q&&(q.includes(t[0])||t[0].includes(q)||q.includes('경상북도청')&&t[0]==='도청 광장'));
  if(!q||q==='길'){say('어느 곳으로 가시나요? 도청, 소씨빌딩, 천년숲처럼 이름을 적어 주세요.');return;}
  let found=grow270.search(q);if(!found.length&&q.includes('소씨'))found=grow270.search('소씨빌딩');
  if(found.length){say(found.length===1?'네! '+grow270.name(found[0])+'은 '+(address(found[0])||'주소가 아직 없는 곳')+'이에요.':'같은 이름의 장소가 있어요. 가고 싶은 곳을 골라 주세요.');for(const o of found.slice(0,6))btn(log,'📍 '+grow270.name(o)+' · '+(address(o)||'주소 미등록'),()=>{setMarker(grow270.name(o)+' '+address(o),o.g.position,o);focusMarker();});log.scrollTop=log.scrollHeight;return;}
  if(special.length){say('여기예요! '+special[0][0]+' 위치를 지도에 표시해 드릴게요.');for(const t of special.slice(0,5))btn(log,'📍 '+t[0],()=>{setMarker(t[0],t[1]);focusMarker();});log.scrollTop=log.scrollHeight;return;}
  say('그 이름은 찾지 못했어요. 정확한 건물 이름이나 도로명을 알려 주세요.');}
 function request(r){if(state.request&&!state.request.done){say('이미 부탁을 하나 받고 있어요. 천천히 해도 괜찮아요.');btn(log,'부탁 내려놓기',()=>{state.request=null;persist();say('괜찮아요! 편하게 즐겨요.');});return;}if(state.earned['request|'+r.id]===day()){say('오늘은 충분히 도와주셨어요. 고마워요!');return;}
  say('시간이 괜찮다면 저랑 잠깐 걸어 주실래요? 꼭 할 필요는 없어요.');btn(log,'부탁 수락 · 함께 15m 걷기',()=>{state.request={id:r.id,done:false};persist();startWalk(r);});}
 function open(r){if(!r?.id)return;closeInfo();selected=r;panel.hidden=false;title.textContent=name(r)+' 님';detail.textContent=profile(r);log.replaceChildren();actions.replaceChildren();const h=record(r);line(h.n?'다시 만나 반가워요! '+(h.lines.at(-1)?'지난번에도 이야기했죠.':''):'안녕하세요! 무엇을 이야기할까요?');if(h.lines.length)line('지난 이야기: '+h.lines.at(-1),'memory');
  for(const [label,k] of [['👋 인사하기','greet'],['💬 이야기하기','chat'],['🚶 같이 산책','walk'],['📍 길 물어보기','directions'],['♡ 작은 부탁','request']])btn(actions,label,()=>respond(k));
  if(comp?.r.id===r.id)btn(actions,'산책 마치기',()=>stopWalk());waveAt(r);}
 function openNearest(){const q=nearest();if(q)open(q.r);else toast('가까운 곳에 보이는 주민이 없어요. 주민 쪽으로 다가가 보세요.');}
 function nearest(){const p=grow270.stats().boat||hero?.position||controls.target;let best=null,d=Infinity;for(const q of visible.values()){if(!projectAt(q.x,q.y+q.sc,q.z))continue;const dd=Math.hypot(q.x-p.x,q.z-p.z);if(dd<d){d=dd;best=q;}}return best;}
 let baseEnd;
 function startWalk(r){if(comp){if(comp.r.id===r.id){say('지금 같이 걷고 있어요. 방향키로 움직여 보세요!');return;}stopWalk();}if(grow270.active()||PLAY.car&&PLAY.on){say('여행이나 운전을 마친 뒤에 같이 걸어요.');return;}const q=visible.get(r.id);if(!hero||!q||q.seated||r.place?.includes('학교')||r.place?.includes('기차')||r.place?.includes('놀이터')){say('지금은 산책할 수 없어요. 걸어 다니는 주민에게 말을 걸어 보세요.');return;}
  const offsets=[[.9,0],[-.9,0],[0,.9],[0,-.9],[1.4,1.4],[-1.4,-1.4]];let spawn=offsets.map(([x,z])=>({x:q.x+x,z:q.z+z})).find(p=>safe(p.x,p.z));if(!spawn){say('여기는 같이 걷기 어려워요. 조금 넓은 곳에서 만나요.');return;}
  const owned=!PLAY.on,old={off:camera.position.clone().sub(hero.position),target:controls.target.clone().sub(hero.position),follow,scale:hero.scale.clone()};
  if(owned){hero.position.set(spawn.x,yAt(spawn.x,spawn.z),spawn.z);hero.rotation.y=q.heading;playStart('walk');}else{const delta=new T.Vector3(spawn.x-hero.position.x,yAt(spawn.x,spawn.z)-hero.position.y,spawn.z-hero.position.z);hero.position.add(delta);camera.position.add(delta);controls.target.add(delta);PLAY.last.copy(hero.position);}
  if(!PLAY.on){say('산책을 시작하지 못했어요.');return;}
  hero.position.y=yAt(hero.position.x,hero.position.z);PLAY.last.copy(hero.position);comp={r,owned,old,x:q.x,y:q.y,z:q.z,sc:q.sc,heading:q.heading,stride:0,dist:0,lastX:hero.position.x,lastZ:hero.position.z,t:0};walkBar.hidden=false;panel.hidden=true;toast(name(r)+' 님과 산책해요 · 방향키/WASD · 언제든 마치기');}
 function stopWalk(fromEnd=false){if(!comp)return;const c=comp;comp=null;walkBar.hidden=true;if(c.owned&&PLAY.on){baseEnd();hero.scale.copy(c.old.scale);const h=hero.position;controls.target.copy(h).add(c.old.target);camera.position.copy(h).add(c.old.off);follow=c.old.follow;bFollow.classList.toggle('on',follow);controls.update();}else if(fromEnd&&PLAY.on)baseEnd();
  if(c.dist>=15)earn('walk',c.r.id,5);toast(name(c.r)+' 님과 산책을 마쳤어요');}
 function walkTick(dt){if(!comp)return;if(!PLAY.on||grow270.active()){stopWalk();return;}const c=comp,p=hero.position,dx=p.x-c.lastX,dz=p.z-c.lastZ,step=Math.hypot(dx,dz);c.lastX=p.x;c.lastZ=p.z;if(step>.006&&step<2&&Math.hypot(p.x-c.x,p.z-c.z)<3)c.dist+=step;
  const h=PLAY.h,tx=p.x-Math.cos(h)*.85-Math.sin(h)*.55,tz=p.z+Math.sin(h)*.85-Math.cos(h)*.55,d=Math.hypot(tx-c.x,tz-c.z);c.stride=0;
  if(d>.20&&step>.003){const f=Math.min(d,dt*4.5)/d,nx=c.x+(tx-c.x)*f,nz=c.z+(tz-c.z)*f;if(safe(nx,nz)&&growWalkSafe(nx,nz,c.r.id)){c.heading=Math.atan2(nx-c.x,nz-c.z);c.x=nx;c.z=nz;c.y=yAt(nx,nz);c.t+=dt*10;c.stride=Math.sin(c.t)*.67;}}
  if(c.dist>=15&&!c.earned){c.earned=true;earn('walk',c.r.id,5);if(state.request?.id===c.r.id&&!state.request.done){state.request.done=true;earn('request',c.r.id,10);persist();waveAt(c.r,'같이 걸어서 즐거웠어요! ♥');}}
  walkBar.querySelector('span').textContent=name(c.r)+' 님과 산책 · '+Math.floor(c.dist)+'m';}
 function pet(kind,x,z){earn('pet',kind+'@'+Math.round(x/8)+','+Math.round(z/8),2);toast(kind==='dog'?'멍멍! 반가워요 🐾':'야옹! 반가워요 🐾');}
 function updateBubbles(now){const hidden=document.body.classList.contains('grow271-hide');if(now>=nextBubble){nextBubble=now+3300;const boat=grow270.stats().boat;const p=boat||hero?.position;const candidates=[];for(const q of visible.values()){if(q.seated||wave.get(q.r.id)?.until>now)continue;const a=projectAt(q.x,q.y+q.sc*2.8,q.z);if(!a||Math.hypot(q.x-camera.position.x,q.y-camera.position.y,q.z-camera.position.z)>66)continue;const dist=p?Math.hypot(q.x-p.x,q.z-p.z):99;candidates.push({q,dist});}
  candidates.sort((a,b)=>a.dist-b.dist);for(const item of candidates.slice(0,1)){const q=item.q;if(item.dist<14||hash(q.r.id+Math.floor(now/3300))%3===0)waveAt(q.r,'안녕하세요! 👋');else{activeTalk.unshift({id:q.r.id,text:['오늘도 좋은 하루!','산책하기 참 좋아요.','우리 동네가 좋아요!'][hash(q.r.id+day())%3],end:now+3400});activeTalk=activeTalk.slice(0,3);}}for(const [id,w] of wave)if(w.until<now-6000)wave.delete(id);}
  activeTalk=activeTalk.filter(a=>a.end>now);let count=0;for(const a of activeTalk){const q=visible.get(a.id);if(!q||hidden)continue;const p=projectAt(q.x,q.y+q.sc*2.85+.25,q.z);if(!p)continue;const b=bubbles[count++];b.hidden=false;b.textContent=a.text;b.style.left=p.x+'px';b.style.top=p.y+'px';if(count===bubbles.length)break;}for(let i=count;i<bubbles.length;i++)bubbles[i].hidden=true;}
 function tick(dt,now){if(!panel)return;walkTick(dt);const tr=grow270.stats().travel;if(tr!==lastTravel){lastTravel=tr;tripTime=0;if(!tr)panel.hidden=true;}if(tr&&tr!=='fireworks'){tripTime+=dt;if(tripTime>=12){earn('trip',tr,5);tripTime=-1e6;}}if(travelBtn)travelBtn.hidden=tr==='fireworks';updateBubbles(now);
  if(marker){const p=projectAt(marker.p.x,marker.p.y+3,marker.p.z);pin.hidden=!p||document.body.classList.contains('grow271-hide');if(p){pin.style.left=p.x+'px';pin.style.top=p.y+'px';}}
 }
 function ui(){heart=mk('button',null,'gs-heart');heart.id='grow273heart';heart.type='button';heart.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><defs><clipPath id="gs-heart-clip"><path d="M16 28C12 24 2 17 2 10A7 7 0 0 1 16 7a7 7 0 0 1 14 3c0 7-10 14-14 18Z"/></clipPath></defs><path d="M16 28C12 24 2 17 2 10A7 7 0 0 1 16 7a7 7 0 0 1 14 3c0 7-10 14-14 18Z" fill="#fffdf6" stroke="#bd7776" stroke-width="1.5"/><rect clip-path="url(#gs-heart-clip)" x="0" y="28" width="32" height="0" fill="#ed6769"/></svg><span>주민 교감 <b>0%</b></span>';fill=heart.querySelector('rect');percent=heart.querySelector('b');heart.onclick=()=>{if(panel.hidden)openNearest();else panel.hidden=true;};const hap=document.getElementById('sHap').closest('.stat');hap.after(heart);
  panel=mk('section',null,'gs-panel');panel.id='grow273panel';panel.hidden=true;const head=mk('div',null,'gs-head');title=mk('strong','주민 대화');head.append(title);btn(head,'×',()=>panel.hidden=true,'gs-close');detail=mk('small');log=mk('div',null,'gs-log');actions=mk('div',null,'gs-actions');const form=mk('form',null,'gs-form');input=mk('input');input.placeholder='말 걸기 또는 건물 이름';input.maxLength=100;const send=mk('button','보내기');send.type='submit';form.append(input,send);form.onsubmit=e=>{e.preventDefault();respond('free',input.value);input.value='';input.focus();};panel.append(head,detail,log,actions,form,mk('small','대화는 게임 안에서만 처리돼요. 교감도는 줄지 않아요.','gs-foot'));document.body.append(panel);
  walkBar=mk('div',null,'gs-walk');walkBar.id='grow273walk';walkBar.hidden=true;walkBar.append(mk('span','함께 걷기'));btn(walkBar,'💬 대화',()=>comp&&open(comp.r));btn(walkBar,'산책 마치기',()=>stopWalk());document.body.append(walkBar);
  pin=mk('button',null,'gs-pin');pin.id='grow273pin';pin.hidden=true;document.body.append(pin);for(let i=0;i<3;i++){const b=mk('div',null,'gs-bubble');b.id='grow273bubble'+i;b.hidden=true;document.body.append(b);bubbles.push(b);}
  travelBtn=btn(document.getElementById('grow270travel'),'💬 주민과 대화',()=>{const s=grow270.stats();if(s.travel==='rail'){const ps=grow270.passenger?.();if(ps)open(ps);else toast('객실 시점에서 옆자리 주민에게 말을 걸어 보세요.');}else openNearest();});updateHeart();}
 baseEnd=playEnd;playEnd=function(){if(comp){stopWalk(true);return;}baseEnd();};
 const baseInfo=showInfo;showInfo=function(s){baseInfo(s);const r=s?.res||s?.visitor?.person;if(r){if(s.visitor)iT.textContent='🌿 '+name(r);btn(iA,'💬 대화하기',()=>open(r));}};
 return {init,ui,tick,identity,pose,frameStart,drawCompanion,hit,open,respond,serialize,restore,earn,pet,yAt,safe,stats:()=>({score:state.score,visible:visible.size,selected:selected?.id,companion:comp?{id:comp.r.id,dist:comp.dist,x:comp.x,y:comp.y,z:comp.z}:null,bubbles:activeTalk.length,travel:lastTravel}),stopWalk};
})();
