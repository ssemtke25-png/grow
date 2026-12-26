// 내 땅 키우기 · 정보창 · 아래 메뉴 · 카메라 · 누르기 · 달리기 (15~18)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  15. 정보창
// ════════════════════════════════════════════════════════════════
let sel=null;const info=document.getElementById('info'),iT=document.getElementById('iT'),iB=document.getElementById('iB'),iA=document.getElementById('iA');
function closeInfo(){sel=null;watch=null;info.style.display='none';ring.visible=false;mark.visible=false;if(!mode)paint.visible=false;}
document.getElementById('iX').onclick=closeInfo;
const row=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`;
function showInfo(s){sel=s;info.style.display='block';iA.innerHTML='';if(!mode)paint.visible=false;info.classList.remove('wide');
  if(s.visitor){iT.textContent="🌿 산책하는 주민";iB.innerHTML=row("나이",s.visitor.person.age+"세")+row("지금 하는 일",s.visitor.status||(s.visitor.seated?"벤치에서 쉬어요":"산책 중이에요"));return;}if(s.gov){govShow();return;}if(s.look){lookShow();return;}
  if(s.roadId){const R=RR[s.roadId];iT.textContent=R.name||'이름 없는 길';
    const par=R.parent&&RR[R.parent.id];let sug=[];
    if(par&&par.name){const pr=roads.get(key(R.parent.i,R.parent.j));if(pr)sug.push(`${par.name} ${2*pr.idx+1}번길`);}
    sug=sug.concat([HN+'대로','새마을로',DC?'호민로':GP.s+'로','한옥길','은행나무길','숲속길'].filter(x=>!Object.values(RR).some(r=>r.name===x)).slice(0,4));
    const LL=R.path.length-1;if(!mode){paintCells([...roads].filter(([k,r])=>r.id===R.id).map(([k])=>k.split(',').map(Number)),false);paintMat.color.set('#f2c400');}   // 이 길 전체(한 구간)를 노랗게
    iB.innerHTML=row('종류',B[R.type].n)+row('길이',`${R.path.length*20}m`)+row('번호',`1 ~ ${2*LL+2}번 (시작 → 끝)`)+`<div class="why">노랗게 칠해진 곳이 이 길 한 구간 전체예요. 길 끝에서 이어 깔면 같은 길로 계속돼요</div>`+
      roadSkinRow(R)+`<div style="margin-top:6px">길 이름 짓기</div><input id="nm" maxlength="14" value="${R.name}" placeholder="예) ${HN}대로, 꽃길">`+
      `<div class="sug">${sug.map(x=>`<button data-v="${x}">${x}</button>`).join('')}</div>`+
      `<div style="font-size:13px;color:#555;margin-top:6px">이름을 지으면 명판이가 도로명판을 세우고, 길가 건물에 번호가 붙어요 (왼쪽 홀수 · 오른쪽 짝수, 20m마다)</div>`;
    iA.innerHTML='<button id="nmOk">이름 붙이기</button><button id="cwBtn">🦓 횡단보도</button>';
    iB.querySelectorAll('.sug button[data-v]').forEach(b=>b.onclick=()=>{document.getElementById('nm').value=b.dataset.v;});iB.querySelectorAll('.sug button[data-t]').forEach(b=>b.onclick=()=>roadReskin(R,b.dataset.t));
    document.getElementById('nmOk').onclick=()=>{const v=document.getElementById('nm').value.trim().replace(/\s+/g,' ');const bad=checkRoadName(v);if(bad){toast(bad);return;}
      R.name=v;rebuildRoads();toast(v?`「${v}」 명판 세움!`+(/(대로|로|길)$/.test(v)?'':' · 도로명은 보통 대로·로·길로 끝나요'):'이름을 지웠어요');showInfo({roadId:R.id});};
    document.getElementById('cwBtn').onclick=()=>{closeInfo();stopAll();setMode('cross','🦓 횡단보도 · 길 위 칸을 누르세요');};
    showRing(0,0,0);return;}
  if(s.save){renderSave();ring.visible=false;return;}
  if(s.news){iT.textContent='📰 주민 소식지';ring.visible=false;iB.innerHTML=NEWS.length?NEWS.map((n,q)=>`<div class="row${n.tg?' go':''}" data-n="${q}"><span>${n.ic} ${n.t}${n.tg?' 📍':''}</span><b style="white-space:nowrap">${n.when}</b></div>`).join(''):'아직 소식이 없어요';
    iB.querySelectorAll('.row.go').forEach(d=>d.onclick=()=>goNews(NEWS[+d.dataset.n]));return;}
  if(s.wants){iT.textContent='📢 주민 바람';ring.visible=false;
    if(!RES.length){iB.innerHTML='아직 사는 사람이 없어요. 길에 붙여 집을 지어 보세요.';return;}
    const cnt={};let good=0,mid=0,bad=0;for(const r of RES){for(const t of r.wants||[])cnt[t]=(cnt[t]||0)+1;if(r.mood>=65)good++;else if(r.mood>=50)mid++;else bad++;}
    const L=Object.entries(cnt).sort((a,b)=>b[1]-a[1]),N=RES.length;
    let h=row('사는 사람',`${N.toLocaleString()}명`)+row('기분',`😄🙂 ${good} · 😐 ${mid} · 😟 ${bad}`)+'<div class="sub">주민이 바라는 것 (바라는 사람 수)</div>';
    h+=L.length?L.map(([t,c])=>`<div class="row"><span>${t}</span><b>${c}명 (${Math.round(c/N*100)}%)</b></div><div class="wbar"><i style="width:${Math.round(c/N*100)}%"></i></div>`).join(''):'<div>바라는 게 없어요. 모두 만족해요!</div>';
    h+='<div class="why">공공·여가 시설은 노란 원(서비스 범위) 안의 집만 누려요</div>';iB.innerHTML=h;return;}
  if(s.car){const c=s.car,T=c.T,left=Math.max(1,Math.round((c.v.len-c.s)/2.4));   // 0.7 : 차를 누르면 누가 탔는지 · 어디 가는지 · 한마디
    if(c.svc){const[ic,t]=SVCTXT[c.svc.kind]||['🚗',''];iT.textContent=`${ic} ${c.svc.kind}`;iB.innerHTML=row('가는 곳',c.svc.to.k==='gate'?GATE_NAME[c.svc.to.sd]:`${B[c.svc.to.k].n} · ${addrText(c.svc.to)}`)+row('남은 시간',`약 ${left}분`)+`<div class="why">· ${t}${WEATHER.rain?'<br>· 비가 와서 천천히 가요':''}</div>`;showRing(0,0,0);return;}
    const r=c.r,fam=r.home.people.filter(p=>p!==r&&p.hh===r.hh),with_=T.to.k==='gate'&&!/병원/.test(T.why)?fam.slice(0,3):[];
    iT.textContent=`🚗 ${r.name} 씨 차`;let h=row('탄 사람',[r.name+' (운전)',...with_.map(p=>p.name+(p.age<16?' (아이)':''))].join(', '))+row('가는 곳',T.to.k==='gate'?`다른 도시 · ${GATE_NAME[T.to.sd]}`:T.to===r.home?'집':`${B[T.to.k].n} · ${addrText(T.to)}`)+row('왜',T.why)+row('남은 시간',`약 ${left}분`);
    const k=T.to.k==='gate'?'out':WEATHER.rain?'rain':WEATHER.snow?'snow':c.rd?'signal':'car';h+=`<div class="why">💬 「${/병원/.test(T.why)?GAGS.out[1]:/놀이공원|극장/.test(T.why)?GAGS.out[0]:/마트/.test(T.why)?GAGS.out[2]:gag(k,r.id)}」</div>`;
    iB.innerHTML=h;iA.innerHTML='<button id="rP">🧑 운전하는 사람</button>';document.getElementById('rP').onclick=()=>showInfo({res:r});showRing(0,0,0);return;}
  if(s.res){const r=s.res,st=stateOf(r,gameMin%1440);iT.textContent=`${r.age<16?'🧒':r.age>=65?'🧓':'🧑'} ${r.name}`;
    let h=row('나이',`${r.age}살`)+row('하는 일',jobText(r));
    if(r.work)h+=row('일터',addrText(r.work));if(r.school)h+=row(r.kind==='baby'?'어린이집':'학교',`${B[r.school.k].n} · ${addrText(r.school)}`);
    h+=row('사는 곳',`${addrText(r.home)} ${B[r.home.k].n}`)+`<div class="row"><span>지금</span><b id="rNow">${nowText(r)}</b></div>`+row('기분',`${moodFace(r.mood)} ${r.mood}점`)+row('바라는 것',r.wants&&r.wants.length?r.wants.slice(0,2).join(', '):'지금은 다 좋아요');
    if(r.dog)h+=row('강아지',`🐕 ${DOGN[r.dog%DOGN.length]}`);
    h+=`<div class="why">${r.why.map(x=>'· '+x).join('<br>')}<br>💬 「${gag(WEATHER.rain?'rain':WEATHER.snow?'snow':r.kind==='work'?'work':r.kind==='old'?'old':r.age<16?'kid':'walk',r.id)}」</div>`;iB.innerHTML=h;
    iA.innerHTML=(st.T?`<button id="rW" class="${watch===r?'on':''}">👀 따라 보기</button>`:'')+'<button id="rH">🏠 사는 집</button>'+(r.work||r.school?`<button id="rJ">${r.work?'💼 일터':'🏫 학교'}</button>`:'');
    const bw=document.getElementById('rW');if(bw)bw.onclick=()=>{watch=watch===r?null:r;if(watch){follow=false;bFollow.classList.remove('on');}showInfo({res:r});};
    document.getElementById('rH').onclick=()=>{const o=r.home;showInfo(o);lookAtPos(o.g.position.x,o.g.position.y,o.g.position.z);};
    const bj=document.getElementById('rJ');if(bj)bj.onclick=()=>{const o=r.work||r.school;showInfo(o);lookAtPos(o.g.position.x,o.g.position.y,o.g.position.z);};
    showRing(0,0,0);return;}
  const o=s,b=B[o.k];iT.textContent=`${b.ic} ${b.n}`;let h='';
  const ad=addressOf(o);h+=b.wild&&typeof FLY610!=='undefined'&&FLY610?row('국가지점번호',FLY610.code(o.g.position.x,o.g.position.z)):row('주소',ad?`${ad.name} ${ad.no}`:'—');
  if(!b.deco&&!o.road)h+=`<div class="warn">길이 없어요 · 길에 붙여 주세요</div>`;
  if(b.pop){const n=o.people?o.people.length:0;h+=row('사는 사람',o.road?(o.noGate?'0명 (바깥길과 안 이어짐)':`${n}명${n<b.pop?` / ${b.pop}명`:''}`):'0명 (길이 없어 비어 있음)')+row('만족도',o.road?`${o.hap}점`:'-')+(o.road&&o.got&&o.got.length?row('누리는 서비스',o.got.join('·')):'');
    if(o.road){const miss=[];const all={};for(const k in SVC_KIND)if(B[k]&&!all[SVC_KIND[k]])all[SVC_KIND[k]]=B[k].n;for(const kd in all)if(!(o.got||[]).includes(kd))miss.push(`${all[kd]}`);   // 0.7.4 : 무엇이 불만인지
      const bad=[];if(o.noise)bad.push('공장 소리가 시끄러워요');if(miss.length)bad.push(`가까이 없어요 : ${miss.slice(0,4).join(', ')}`);if(MULTI[o.k]&&o.occ<.9)bad.push('빈 집이 있어 쓸쓸해요');
      if(bad.length)h+=`<div class="why"><b>아쉬운 점</b><br>· ${bad.join('<br>· ')}</div>`;}}
  if(b.job)h+=row('일자리',o.road?`${b.job}개`+(o.staff?` (채움 ${o.staff.length} · 빈자리 ${b.job-o.staff.length})`:''):'0개 (길이 없어 문 닫음)');
  if(b.svc)h+=row('서비스 범위',`반경 ${b.svc*20}m`)+row('종류',SVC_KIND[o.k]);
  if(o.pupils)h+=row(o.k==='daycare'?'다니는 아이':'다니는 학생',`${o.pupils}명`);
  const ppl=(t,L,f)=>`<div class="sub">${t}</div><div class="ppl">`+L.slice(0,40).map(r=>`<button data-id="${r.id}">${r.name} <small>${r.age}살 · ${f(r)}</small></button>`).join('')+(L.length>40?`<small>…외 ${L.length-40}명</small>`:'')+'</div>';
  if(o.people&&o.people.length)h+=ppl('사는 사람들 (누르면 정보)',o.people,r=>r.kind==='work'&&r.work?r.role:jobText(r).split(' · ')[0]);
  if(o.staff&&o.roles){const cnt={};o.roles.forEach((x,n)=>{cnt[x]=cnt[x]||[0,0];cnt[x][1]++;if(n<o.staff.length)cnt[x][0]++;});
    h+=`<div class="sub">하는 일 (채움 / 자리)</div>`+Object.entries(cnt).map(([x,[f,t]])=>row(x,`${f} / ${t}`)).join('');
    if(o.staff.length)h+=ppl('일하는 사람들',o.staff,r=>r.role);}
  iB.innerHTML=h;iB.querySelectorAll('.ppl button').forEach(bt=>bt.onclick=()=>{const r=RES_ID.get(bt.dataset.id);if(r)goRes(r);});
  iA.innerHTML='<button id="mv">옮기기</button><button id="rm">🚜 허물기</button>';
  document.getElementById('mv').onclick=()=>moveBuilt(o);document.getElementById('rm').onclick=()=>demolish(o);
  showRing(o.g.position.x,o.g.position.z,b.svc);}

// ════════════════════════════════════════════════════════════════
//  16. 아래 메뉴 (분류 → 카드)
// ════════════════════════════════════════════════════════════════
const bar=document.getElementById('bar'),strip=document.getElementById('strip');let openCat=null;
for(const[c,lab]of CATS){const bt=document.createElement('button');bt.textContent=lab;bt.dataset.c=c;bt.onclick=()=>openStrip(c);bar.appendChild(bt);}
function openStrip(c){if(openCat===c){openCat=null;strip.style.display='none';bar.querySelectorAll('button').forEach(b=>b.classList.remove('on'));return;}
  openCat=c;bar.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.c===c));strip.innerHTML='';
  const ALL=Object.entries(B),OL=c==='road'?ALL.filter(e=>e[1].old&&!e[1].hide):[];   // 옛길 카드는 대로 바로 뒤에
  for(const[k,b]of OL.length?ALL.filter(e=>!e[1].old).flatMap(e=>e[0]==='blvd'?[e,...OL]:[e]):ALL){if(b.cat!==c&&b.also!==c||b.hide)continue;const d=document.createElement('div');d.className='cd';d.dataset.k=k;
    const sub=b.info||[`${b.w}×${b.d}칸`,b.pop?`사는 사람 ${b.pop}`:'',b.job?`일자리 ${b.job}`:'',b.svc?`범위 ${b.svc*20}m`:''].filter(Boolean).join(' · ');
    const lock=(b.lv||0)>TOWN_LV;if(lock)d.classList.add('lock');
    d.innerHTML=`<i>${b.ic}</i><b>${b.n}</b><small>${lock?`🔒 ${LEVELS[b.lv].n}${LEVELS[b.lv].n==='시'?'가':'이'} 되면 열려요`:sub}</small>`;
    d.onclick=()=>{if(lock){toast(`사는 사람 ${LEVELS[b.lv].pop}명이 넘어 ${LEVELS[b.lv].to} 오르면 지을 수 있어요`);return;}
      strip.querySelectorAll('.cd').forEach(e=>e.classList.toggle('on',e===d));closeInfo();
      if(b.road)startRoad(k);else if(b.tool==='curve')startCurve(k);else if(b.tool==='round')startRound();else if(b.tool==='free')startFree(k);else if(b.tool==='cross'){stopAll();setMode('cross','🦓 횡단보도 · 길 위 칸을 누르세요');}else if(b.tool==='rail')startRail(k);else if(b.tool==='cable')CABLE710.start();else if(b.tool==='shore')startShore();else if(b.tool==='zone')startZone(b.zone);else if(b.tool==='water')startWater(b.wt);else startPlace(k);};
    strip.appendChild(d);}
  strip.style.display='flex';}
document.getElementById('mRot').onclick=()=>rotGhost(1);
document.getElementById('mOk').onclick=dropGhost;
document.getElementById('mNo').onclick=stopAll;

// ════════════════════════════════════════════════════════════════
//  17. 카메라 · 누르기
// ════════════════════════════════════════════════════════════════
const controls=new THREE.OrbitControls(camera,canvas);
controls.enableDamping=true;controls.dampingFactor=.12;controls.enablePan=true;controls.screenSpacePanning=false;controls.panSpeed=1.2;
controls.enableZoom=false;controls.maxPolarAngle=Math.PI*.47;controls.minDistance=5;controls.maxDistance=2000;
controls.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN};
bFollow.onclick=()=>{watch=null;follow=!follow;bFollow.classList.toggle('on',follow);if(follow&&hero){const off=camera.position.clone().sub(controls.target);controls.target.set(hero.position.x,hero.position.y+3,hero.position.z);off.setLength(Math.min(off.length(),40));camera.position.copy(controls.target).add(off);}};
let panStart=null;controls.addEventListener('start',()=>{panStart=controls.target.clone();});
controls.addEventListener('end',()=>{if(panStart&&panStart.distanceTo(controls.target)>.5){if(follow){follow=false;bFollow.classList.remove('on');}if(watch){watch=null;if(sel&&sel.res)showInfo(sel);}}panStart=null;});
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function groundHit(px2,py){ndc.set(px2/innerWidth*2-1,-(py/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const o=ray.ray.origin,dr=ray.ray.direction,p=new THREE.Vector3();let prev=0;
  for(let t=1;t<5000;t+=t<200?1:4){p.copy(o).addScaledVector(dr,t);if(Math.abs(p.x)>HX||Math.abs(p.z)>HZ){if(t>50&&prev)break;continue;}
    if(p.y<groundAt(p.x,p.z)+.15){let a=prev,b=t;for(let n=0;n<12;n++){const m=(a+b)/2;p.copy(o).addScaledVector(dr,m);if(p.y<groundAt(p.x,p.z)+.15)b=m;else a=m;}return p.clone();}prev=t;}return null;}
function bldHit(px2,py){ndc.set(px2/innerWidth*2-1,-(py/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const hs=ray.intersectObjects(built.map(o=>o.g),true);return hs.length?hs[0].object.userData.bld||null:null;}
let lastGround=null;
canvas.addEventListener('wheel',e=>{e.preventDefault();if(ghost&&!e.pinch){rotGhost(e.deltaY>0?1:-1);return;}
  if(!e.deltaY)return;
  const p=groundHit(e.clientX,e.clientY)||controls.target.clone(),dist=camera.position.distanceTo(controls.target);
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?240:1),step=THREE.MathUtils.clamp(delta/100,-2,2);
  const desired=THREE.MathUtils.clamp(dist*(e.pinch||Math.pow(1.50,step)),controls.minDistance,controls.maxDistance),f=desired/Math.max(.001,dist);
  if(follow&&hero&&p.distanceTo(hero.position)>20){follow=false;bFollow.classList.remove('on');}
  const pivot=follow?controls.target.clone():p;
  camera.position.sub(pivot).multiplyScalar(f).add(pivot);controls.target.sub(pivot).multiplyScalar(f).add(pivot);controls.update();},{passive:false});
let down=null;
canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,b:e.button};
  if(mode==='free'&&e.button===0){const p=groundHit(e.clientX,e.clientY);if(p)freeDown(p);}
  if(mode==='road'&&e.button===0){const p=groundHit(e.clientX,e.clientY);if(p){const c0=cellOf(p.x,p.z);dragA=snapRoad(c0[0],c0[1],2);controls.enabled=false;roadPreview(dragA);}}});
canvas.addEventListener('pointermove',e=>{
  if(mode==='road'&&dragA){const p=groundHit(e.clientX,e.clientY);if(p){const c=cellOf(p.x,p.z);if(!stroke||c[0]!==stroke.end0||c[1]!==stroke.end1){roadPreview(c);stroke.end0=c[0];stroke.end1=c[1];}}return;}
  if(mode==='road'&&e.pointerType==='mouse'){const p=groundHit(e.clientX,e.clientY);if(p){const[i,j]=cellOf(p.x,p.z),w=B[roadType].road,cs=[];for(let a=0;a<w;a++)for(let b=0;b<w;b++)cs.push([i+a,j+b]);paintCells(cs,false);drawGrid(i,j);}}
  if(ghost&&e.pointerType==='mouse'){const p=groundHit(e.clientX,e.clientY);if(p){lastGround=p;moveGhost(p.x,p.z);}}
  if(mode==='curve'&&e.pointerType==='mouse'){const p=groundHit(e.clientX,e.clientY);if(p)curveHover(p);}
  if(mode==='shore'&&e.pointerType==='mouse'){const p=groundHit(e.clientX,e.clientY);if(p)shoreHover(p);}
  if(mode==='rail'&&e.pointerType==='mouse'){const p=groundHit(e.clientX,e.clientY);if(p)railHover(p);}
  if(mode==='cable'&&e.pointerType==='mouse'&&!e.buttons){const p=groundHit(e.clientX,e.clientY);if(p)CABLE710.hover(p);}
  if(mode==='free'&&freePts){const p=groundHit(e.clientX,e.clientY);if(p)freeMove(p);return;}
  if(mode==='round'&&e.pointerType==='mouse'){const p=groundHit(e.clientX,e.clientY);if(p)roundHover(p);}
  if(mode==='dig'&&e.pointerType==='mouse'){const t=digTarget(e.clientX,e.clientY);setHover(t&&t.o||null);paint.visible=false;
    if(t&&t.ring)paintCells([...roads].filter(([k,r])=>r.id===t.ring.id).map(([k])=>k.split(',').map(Number)),true);else if(t&&t.cell)paintCells(digBand(...t.cell),true);}
  if(mode==='cross'&&e.pointerType==='mouse'){const p=groundHit(e.clientX,e.clientY);if(p){const[i,j]=cellOf(p.x,p.z);if(roads.has(key(i,j)))paintCells([[i,j]],false);else paint.visible=false;}}});
canvas.addEventListener('pointerup',e=>{if(mode==='road'&&dragA){roadCommit();down=null;return;}if(mode==='free'&&freePts){freeUp();down=null;return;}
  if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y)>6,d0=down;down=null;
  if(d0.b===2&&!moved&&mode==='rail'&&railBack())return;
  if(d0.b===2&&!moved&&mode==='cable'&&CABLE710.back())return;
  if(d0.b===2&&!moved&&mode==='curve'&&curveBack())return;   // 2.7.7 : 곡선길은 한 단계 뒤로
  if(d0.b===2&&!moved&&openCat){if(mode)stopAll();openStrip(openCat);toast('그만했어요');return;}   // 0.9.7 : 아래 상세 메뉴가 열려 있으면 오른쪽 클릭으로 닫기 (하던 것도 그만)
  if(d0.b===2&&!moved&&mode){stopAll();toast('그만했어요');return;}
  if(d0.b===2&&!moved&&info.style.display==='block'){closeInfo();watch=null;return;}   // 0.8 : 오른쪽 클릭 = 창 닫기   // 오른쪽 클릭(끌지 않고) = 그만 · 오른쪽 끌기는 그대로 화면 옮기기
  if(moved||d0.b!==0)return;
  if(ghost){const p=groundHit(e.clientX,e.clientY);if(!p)return;lastGround=p;moveGhost(p.x,p.z);if(e.pointerType==='mouse')dropGhost();return;}
  if(mode==='curve'){const p=groundHit(e.clientX,e.clientY);if(p)curveClick(p);return;}
  if(mode==='rail'){const p=groundHit(e.clientX,e.clientY);if(p)railClickAt(p);return;}
  if(mode==='cable'){const p=groundHit(e.clientX,e.clientY);if(p)CABLE710.click(p);return;}
  if(mode==='shore'){const p=groundHit(e.clientX,e.clientY);if(p)shoreClick(p);return;}
  if(mode==='round'){const p=groundHit(e.clientX,e.clientY);if(p)roundClick(p);return;}
  if(mode==='dig'){const rl=TRAVEL.myRail(e.clientX,e.clientY);if(rl){railDig(rl.ln.my.id);return;}const t=digTarget(e.clientX,e.clientY);if(!t){const p=groundHit(e.clientX,e.clientY),w=p&&growWaterfront267.hit(p.x,p.z);if(w)w.id?shoreDig(w.id):toast('본보기 마을의 산책로예요');return;}if(t.o)return demolish(t.o);if(t.ring)return removeRoad(t.ring.id);if(t.cell)digRoad(...t.cell);return;}
  if(mode==='cross'){const p=groundHit(e.clientX,e.clientY);if(!p)return;const[i,j]=cellOf(p.x,p.z),r=roads.get(key(i,j));
    if(!r)return toast('길 위를 누르세요');if(RR[r.id]&&(RR[r.id].type==='alley'||isOldRoad(RR[r.id].type)))return toast(`${B[RR[r.id].type].n}에는 횡단보도가 없어도 돼요`);
    // 같은 줄(길 폭 전체)에 칠하기
    const v=!r.cw;for(const r2 of roads.values())if(r2.id===r.id&&r2.idx===r.idx)r2.cw=v;
    rebuildRoads();return;}
  if(typeof grow270!=='undefined'&&grow270.petClick(e.clientX,e.clientY))return;
  if(!grow270.active()){const social=growSocial273.hit(e.clientX,e.clientY);if(social){showInfo(social.r.home?{res:social.r}:{visitor:{person:social.r,seated:social.seated,status:social.seated?"쉬고 있어요":"산책 중이에요"}});return;}}
  const vp=growLiving272.hit(e.clientX,e.clientY)||growCity268.visitorHit(e.clientX,e.clientY);if(vp){showInfo(vp.person&&vp.person.home?{res:vp.person}:{visitor:vp});return;}
  const wk=pickWalker(e.clientX,e.clientY);if(wk){showInfo(wk.home?{res:wk}:{visitor:{person:wk,status:wk.run?wk.run.why:'산책 중이에요'}});return;}
  const ck=pickCar(e.clientX,e.clientY);if(ck){showInfo({car:ck});return;}
  const o=bldHit(e.clientX,e.clientY);if(o){showInfo(o);return;}
  if(TRAVEL.railClick(e.clientX,e.clientY)||TRAVEL.gateClick(e.clientX,e.clientY))return;   // 2.9.0 : 맵 끝 문을 누르면 이웃 시군으로
  if(govHit(e.clientX,e.clientY)){showInfo({gov:1});return;}
  const p=groundHit(e.clientX,e.clientY);if(p){const[i,j]=cellOf(p.x,p.z),r=roads.get(key(i,j));if(r){showInfo({roadId:r.id});return;}const w=growWaterfront267.hit(p.x,p.z);if(w){showInfo({shore:w});return;}}
  closeInfo();});
addEventListener('pointerup',()=>{if(mode==='road'&&dragA)roadCommit();if(mode==='free'&&freePts)freeUp();});
canvas.addEventListener('contextmenu',e=>e.preventDefault());

// ── 18. 달리기 · 단축키 ──
const keys={};
// 3.1 : 단추·소리 막대·체크를 마우스로 누른 뒤에는 키보드를 바로 놓아줌 (라디오를 켜면 주인공이 안 움직이던 것) · 글 쓰는 칸만 키보드를 가져감
document.addEventListener('pointerup',e=>{const t=e.target&&e.target.closest&&e.target.closest('button,input[type=range],input[type=checkbox],input[type=radio]');if(t)setTimeout(()=>t.blur(),0);},true);
addEventListener('keydown',e=>{if(['TEXTAREA','SELECT'].includes(e.target.tagName)||e.target.tagName==='INPUT'&&!/^(range|checkbox|radio|button)$/.test(e.target.type)||e.target.isContentEditable)return;keys[e.code]=true;
  if(e.code==='Escape'){if(mode==='curve'&&curveBack())return;stopAll();closeInfo();}
  if(e.code==='KeyR'&&ghost)rotGhost(1);if(e.code==='KeyQ'&&ghost)rotGhost(-1);
  if(e.code==='Space'){e.preventDefault();if(ghost)dropGhost();}});
addEventListener('keyup',e=>keys[e.code]=false);
const keysOff=()=>{for(const k in keys)keys[k]=false;jx=jy=0;};addEventListener('blur',keysOff);document.addEventListener('visibilitychange',keysOff);   // 0.7.4 : 창을 벗어나면 누르던 키를 놓은 것으로 (캐릭터가 혼자 달리던 것)
const joy=document.getElementById('joy'),knob=document.getElementById('knob');let jx=0,jy=0,jid=null;
function jmove(e){const r=joy.getBoundingClientRect();let x=e.clientX-r.left-60,y=e.clientY-r.top-60;const l=Math.hypot(x,y);if(l>45){x*=45/l;y*=45/l;}jx=x/45;jy=y/45;knob.style.left=(35+x)+'px';knob.style.top=(35+y)+'px';}
joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);jmove(e);});joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e);});
const jend=()=>{jid=null;jx=jy=0;knob.style.left=knob.style.top='35px';};joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);

// ── 마을 등급 : 리 → 면 → 읍 → 시 (사는 사람 수) · 오르면 새 시설이 열림 ──
function updateLevel(){let lv=0;LEVELS.forEach((L,i)=>{if(POP>=L.pop)lv=i;});
  if(lv>TOWN_LV){const old=TOWN_LV;TOWN_LV=lv;if(!LOADING)levelUp(old,lv);if(openCat){const c=openCat;openCat=null;openStrip(c);}}
  const L=LEVELS[TOWN_LV],nx=LEVELS[TOWN_LV+1],e=document.getElementById('sLv');if(e)e.innerHTML=`${L.ic} <b>${L.n}</b>`+(nx?` <small>${nx.n}까지 ${Math.max(0,nx.pop-POP)}명</small>`:'');}
let lvT;function levelUp(a,b){sfx('level');const opened=Object.values(B).filter(x=>(x.lv||0)>a&&(x.lv||0)<=b).map(x=>x.ic+' '+x.n),e=document.getElementById('lvup');
  e.innerHTML=`<b>🎉 ${DC?'도청신도시가':'우리 마을이'} ${LEVELS[b].to} 올랐어요!</b><div>사는 사람 ${POP.toLocaleString()}명</div><div class="nw">새로 열린 시설 : ${opened.join(' · ')}</div>`;e.style.display='block';
  news(`${DC?'도청신도시가':'우리 마을이'} ${LEVELS[b].to} 올랐어요! 새 시설 ${opened.length}가지가 열렸어요`,'🎉');if(hero)hero.userData.jump=1;clearTimeout(lvT);lvT=setTimeout(()=>e.style.display='none',6000);}
document.getElementById('lvup').onclick=e=>e.currentTarget.style.display='none';

// 허물기 대상 : 시설물은 통째로(건물 자리 칸 어디를 눌러도) · 회전교차로는 통째로 · 길은 한 칸씩
function digTarget(px2,py){const o=bldHit(px2,py);if(o)return{o};const p=groundHit(px2,py);if(!p)return null;const[i,j]=cellOf(p.x,p.z),b=occ.get(key(i,j));
  if(b)return{o:b};const R=ringAt(p.x,p.z);if(R)return{ring:R};if(roads.has(key(i,j)))return{cell:[i,j]};return null;}
