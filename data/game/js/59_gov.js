// 내 땅 키우기 · 신도시 현황판 · 승격 과제와 마을지킴이 승인 · 좋아지는 집 · 불꽃놀이 · 공단·큰 빌딩 · 국가유산 랜드마크(독도 포함) · 캐릭터 꾸미기 (0.7)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  1. 새 시설 : 공단·업무 (공장·창고·빌딩) · 국가유산 (한 마을에 하나씩)
// ════════════════════════════════════════════════════════════════
CATS.splice(3,0,['work','🏭 공단·업무']);CATS.push(['land','🏯 국가유산']);
bar.innerHTML='';for(const[c,lab]of CATS){const bt=document.createElement('button');const[ic,...tx]=lab.split(' ');bt.innerHTML=`<i>${ic}</i><span>${tx.join(' ')}</span>`;bt.title=lab;bt.dataset.c=c;bt.onclick=()=>openStrip(c);bar.appendChild(bt);}   // 아래 메뉴 다시 만들기
Object.assign(B,{
  factoryS:{cat:'work',n:'작은 공장',ic:'🏭',w:2,d:2,job:20,lv:1,noise:1,info:'일자리 20 · 옆집은 조금 시끄러워요'},
  warehouse:{cat:'work',n:'물류창고',ic:'📦',w:3,d:2,job:25,lv:1,noise:1,info:'일자리 25 · 화물차가 드나들어요'},
  office:{cat:'work',n:'업무 빌딩',ic:'🏢',w:2,d:2,job:60,lv:1,info:'사무직 일자리 60'},
  factoryL:{cat:'work',n:'큰 공장',ic:'🏭',w:3,d:3,job:80,lv:2,noise:2,info:'일자리 80 · 굴뚝 연기 · 집과 떨어뜨려 짓기'},
  hq:{cat:'work',n:'본사 빌딩',ic:'🏙',w:3,d:3,job:200,lv:2,info:'회사원·연구원 일자리 200'},
  factoryX:{cat:'work',n:'대기업 공장',ic:'🏭',w:5,d:5,job:300,lv:3,noise:3,info:'일자리 300 · 새싹전자 공장'},
  tower:{cat:'work',n:'랜드마크 타워',ic:'🗼',w:3,d:3,job:150,lv:3,unique:1,info:'한 마을에 하나 · 어디서나 보이는 높은 탑'},
  cheom:{cat:'land',n:'첨성대',ic:'🏺',w:2,d:2,lv:1,unique:1,svc:10,land:1,info:'경주 · 신라 선덕여왕 때 · 국보'},
  seokga:{cat:'land',n:'석가탑',ic:'🗼',w:2,d:2,lv:1,unique:1,svc:10,land:1,info:'경주 불국사 삼층석탑 · 국보'},
  dabo:{cat:'land',n:'다보탑',ic:'🛕',w:2,d:2,lv:2,unique:1,svc:10,land:1,info:'경주 불국사 · 국보'},
  saejae:{cat:'land',n:'문경새재 관문',ic:'🏯',w:4,d:2,lv:2,unique:1,svc:12,land:1,info:'문경 · 조선 때 쌓은 관문과 성벽'},
  muryang:{cat:'land',n:'부석사 무량수전',ic:'⛩',w:4,d:3,lv:2,unique:1,svc:12,land:1,info:'영주 · 고려 때 지은 목조 건물 · 국보'},
  dokdo:{cat:'land',n:'독도',ic:'🏝',w:9,d:9,lv:3,unique:1,svc:16,land:1,info:'울릉군 · 천연기념물 · 넓은 터에 바다째 들어와요'}});
Object.assign(SVC_KIND,{cheom:'문화',seokga:'문화',dabo:'문화',saejae:'문화',muryang:'문화',dokdo:'문화'});
Object.assign(ROLES,{factoryS:[['공장장'],['공장 직원',4],['품질 검사 직원',1]],warehouse:[['창고장'],['물류 직원',3],['지게차 기사',1]],office:[['대표'],['회사원',4],['디자이너',1]],
  factoryL:[['공장장'],['공장 직원',5],['기술자',2],['품질 검사 직원',1]],hq:[['대표'],['회사원',5],['연구원',2],['개발자',2]],factoryX:[['공장장'],['공장 직원',6],['연구원',2],['기술자',2]],tower:[['관리소장'],['안내 직원',2],['카페 직원',1],['회사원',3]]});

// ── 모양 (블록 스타일 · 우리 것) ──
const saw=(g,w,d,h,y,c)=>{const n=Math.max(2,Math.round(w/1.6));for(let q=0;q<n;q++){const m=new THREE.Mesh(new THREE.BoxGeometry(w/n*.98,h,d),M(c));m.position.set(-w/2+w/n*(q+.5),y+h*.35,0);m.rotation.z=.45;m.castShadow=true;g.add(m);}};
Object.assign(MAKE,{
  factoryS(){const g=new THREE.Group();box(g,3.4,1.8,3.2,'#d9d4c7',0,.9,0);saw(g,3.4,3.0,.7,1.8,'#7f8a99');cyl(g,.25,.3,3.2,'#8a96a6',1.2,2.4,-1.1,8);g.userData.chims=[[1.2,4.0,-1.1]];box(g,1.2,1.1,.06,'#5a6270',0,.55,1.62);txtPlane(g,'새싹공업',1.8,.45,'#1f6f4a','#ffffff',0,1.45,1.63);return g;},
  warehouse(){const g=new THREE.Group();box(g,5.4,2,3.4,'#e3ddd0',0,1,0);box(g,5.6,.3,3.6,'#7f8a99',0,2.1,0);for(const x of[-1.6,0,1.6])box(g,1.2,1.4,.06,'#9aa0a8',x,.7,1.72);txtPlane(g,'새싹물류',2.2,.5,'#f28c28','#ffffff',0,1.7,1.73);return g;},
  office(){const g=new THREE.Group();box(g,3.4,13,3.4,'#cfd8e3',0,6.5,0);wins(g,3.4,13,3.4,.3,9,1.4);box(g,3.6,.5,3.6,'#5a6b85',0,13.2,0);box(g,1.2,1.4,.2,'#3d434c',0,.7,1.75);return g;},
  factoryL(){const g=new THREE.Group();box(g,5.4,3,5,'#d9d4c7',0,1.5,0);saw(g,5.4,4.8,1,3,'#7f8a99');cyl(g,.45,.55,7,'#b33a3a',1.8,3.5,-1.6,10);g.userData.chims=[[1.8,7.2,-1.6]];cyl(g,.47,.47,.6,'#f4f1ea',1.8,5.8,-1.6,10);
    box(g,1.6,1.6,.06,'#5a6270',-1.2,.8,2.52);txtPlane(g,'새싹산업',2.4,.55,'#1f4ea3','#ffffff',.9,2.3,2.53);return g;},
  hq(){const g=new THREE.Group();box(g,5,24,4.6,'#b9c7d6',0,12,0);wins(g,5,24,4.6,.4,17,1.4);box(g,5.4,.8,5,'#2f3e55',0,24.3,0);box(g,2.2,1.8,.3,'#2f3e55',0,.9,2.4);txtPlane(g,'새싹그룹',3.6,.8,'#2f3e55','#ffffff',0,22.6,2.33);return g;},
  factoryX(){const g=new THREE.Group();box(g,8.6,4,6,'#ecebe6',0,2,-1.2);saw(g,8.6,5.8,1.2,4,'#5a7fa6');g.userData.chims=[[-2.6,10.2,-3.4],[2.6,10.2,-3.4]];for(const x of[-2.6,2.6]){cyl(g,.6,.7,10,'#f4f1ea',x,5,-3.4,10);cyl(g,.62,.62,.8,'#d6202b',x,9.4,-3.4,10);}
    box(g,9.4,.08,2.6,'#8a8f96',0,.05,3.3);txtPlane(g,'새싹전자',4.4,1,'#1f4ea3','#ffffff',0,3.2,1.82);for(let q=0;q<6;q++)box(g,.08,.02,1.6,'#ffffff',-3.5+q*1.4,.1,3.3);return g;},
  tower(){const g=new THREE.Group();box(g,4.6,4,4.6,'#d3dbe4',0,2,0);cyl(g,1.7,2.1,46,'#e9edf2',0,27,0,16);for(let q=0;q<9;q++)cyl(g,2.15-q*.04,2.15-q*.04,.25,'#7fa6c9',0,8+q*4.4,0,16);
    cyl(g,3.2,3.2,3.2,'#2f3e55',0,50,0,16);cyl(g,3.25,3.25,1.4,'#7fa6c9',0,50,0,16);cyl(g,.15,.15,8,'#8a96a6',0,55.5,0,6);const b=sph(g,.45,'#fff7d0',0,59.6,0);b.material=lampBulbM;g.userData.bulb=b;return g;},
  // 국가유산 (단순하게 · 한눈에 알아보게)
  cheom(){const g=new THREE.Group(),c='#d8c8a2';box(g,3.4,.4,3.4,'#bfb08c',0,.2,0);const R=[1.25,1.32,1.36,1.34,1.28,1.2,1.1,1,.92,.86,.82,.8];R.forEach((r,q)=>cyl(g,r,r,.5,q%2?'#cdbd96':c,0,.65+q*.5,0,16));
    box(g,.55,.55,.08,'#3b2f22',0,3.0,.98);box(g,2,.25,2,c,0,6.52,0);box(g,1.7,.25,1.7,'#cdbd96',0,6.76,0);return g;},   // 꼭대기 돌이 몸통에서 떠 있던 것
  seokga(){const g=new THREE.Group(),c='#cfc8bb';box(g,3.4,.6,3.4,c,0,.3,0);box(g,2.8,.8,2.8,'#c4bdb0',0,1,0);let y=1.4;[[1.3,1.1],[1,.55],[.9,.5]].forEach(([s,h])=>{box(g,s*1.4,h,s*1.4,c,0,y+h/2,0);y+=h;box(g,s*2.3,.22,s*2.3,'#bdb6a9',0,y+.11,0);y+=.22;});
    cyl(g,.12,.14,1.4,'#8a8270',0,y+.7,0,8);return g;},
  dabo(){const g=new THREE.Group(),c='#d1c9b8';box(g,3.4,.6,3.4,c,0,.3,0);box(g,1.1,.4,.5,'#c4bdb0',0,.2,1.74);for(const[x,z]of[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9],[0,0]])box(g,.32,1.6,.32,c,x,1.4,z);
    box(g,2.6,.25,2.6,'#bdb6a9',0,2.3,0);box(g,1.5,.6,1.5,c,0,2.75,0);cyl(g,1.05,1.05,.18,'#bdb6a9',0,3.15,0,8);cyl(g,.7,.7,.7,c,0,3.6,0,8);cyl(g,1,1,.16,'#bdb6a9',0,4.0,0,8);
    cyl(g,.45,.5,.6,c,0,4.4,0,8);cyl(g,.9,.9,.14,'#bdb6a9',0,4.8,0,8);cyl(g,.1,.12,1.2,'#8a8270',0,5.5,0,8);return g;},
  saejae(){const g=new THREE.Group(),st='#bdb6a9';box(g,7.6,3,1.8,st,0,1.5,0);box(g,1.8,2.2,1.9,'#3a2e24',0,1.1,0);box(g,2.6,.4,2,'#a8a194',0,3.1,0);
    box(g,3.2,1.4,1.6,'#a8472f',0,4,0);for(const x of[-1.4,1.4])box(g,.18,1.4,.18,'#7a2e1f',x,4,.7);roof(g,4.6,2.6,1.2,0,4.7,0,'#3d434c');
    for(let x=-3.6;x<=3.6;x+=.6)box(g,.4,.45,1.8,st,x,3.2,0);return g;},
  muryang(){const g=new THREE.Group();box(g,7.4,.8,5.4,'#c9c2b3',0,.4,0);box(g,2,.4,1,'#bdb6a9',0,.2,3.1);box(g,6.2,2.4,3.8,'#e8dcc4',0,2,0);
    for(let q=0;q<6;q++)box(g,.24,2.4,.24,'#8a3b26',-2.9+q*1.16,2,1.95);box(g,6.6,.35,4.2,'#3f7f6a',0,3.3,0);roof(g,8.3,6.2,2.2,0,3.45,0,'#4a4f57');
    signBoard(g,'無量壽殿',1.5,.46,'#2f5f50','#f2d03a',0,2.86,2.2);return g;},   // 현판이 처마에 가리지 않게 앞기둥 앞에 · 지붕은 터 안으로
  dokdo(){const g=new THREE.Group();const sea=box(g,17.4,1.4,17.4,'#3d8fc6',0,-.55,0);sea.material=new THREE.MeshStandardMaterial({color:'#3d8fc6',roughness:.25});sea.userData.sea=1;
    // 동도 (등대 · 선착장) · 서도 (뾰족한 바위산)
    sph(g,3.2,'#7d7766',2.6,.2,1.2,1.2,.55,1);sph(g,2.4,'#6b8a4a',2.6,1.1,1.2,1.1,.38,.9);cyl(g,.45,.55,3.4,'#ffffff',3.4,3.3,1.0,10);cyl(g,.55,.55,.6,'#d6202b',3.4,5.2,1.0,10);
    const lb=sph(g,.3,'#fff7d0',3.4,5.7,1.0);lb.material=lampBulbM;g.userData.bulb=lb;box(g,1.6,1.2,1.2,'#f4f1ea',1.6,2.1,.4);
    const sw=new THREE.Mesh(new THREE.ConeGeometry(3.2,7,7),M('#7d7766'));sw.position.set(-3.4,3.2,-2.4);sw.castShadow=true;g.add(sw);sph(g,2.6,'#6f6a5c',-3.4,.3,-2.4,1.2,.45,1);
    for(const[x,z,s]of[[0,-4.6,.7],[5.2,-3,.5],[-5.6,3.2,.6],[-1,5.4,.45]])sph(g,s,'#7d7766',x,.3,z);
    box(g,1.3,.25,4.6,'#8a6a4a',2.4,.45,6.2);box(g,2.6,.25,1.4,'#8a6a4a',2.4,.45,4.4);   // 다리 · 선착장 (앞쪽 길과 이어짐)
    signBoard(g,'독도',1.5,.5,'#ffffff','#1f4ea3',1.6,2.98,1.06,1);return g;}});

// 한 마을에 하나만 · 국가유산 둘레 만족도 (문화)
const _check0=check;check=function(k,i0,j0,rot,skip){const r=_check0(k,i0,j0,rot,skip);if(!r.bad&&B[k].unique&&built.some(o=>o.k===k&&o!==skip&&!o.dead))r.bad='한 마을에 하나만 지을 수 있어요';return r;};

// 공장 소음 : 가까운 집은 만족도가 내려감 (공단은 집과 떨어뜨려 짓기)
function noiseHit(){const F=built.filter(o=>B[o.k].noise);if(!F.length)return;
  for(const o of built){if(!B[o.k].pop||o.hap==null)continue;let worst=0;for(const f of F){const d=Math.hypot(f.g.position.x-o.g.position.x,f.g.position.z-o.g.position.z);const lim=6+B[f.k].noise*4;if(d<lim*CS/2)worst=Math.max(worst,B[f.k].noise);}
    o.noise=worst;if(worst){o.hap=Math.max(0,o.hap-4*worst);}}}
// 굴뚝 연기
const SMK=[];const smG=new THREE.SphereGeometry(.6,8,6),smM=new THREE.MeshStandardMaterial({color:'#e6e8ea',transparent:true,opacity:.55,depthWrite:false});
const smoke=new THREE.InstancedMesh(smG,smM,240);smoke.count=0;smoke.frustumCulled=false;scene.add(smoke);
function smokeTick(now){let n=0;const t=now/1000,Mx=new THREE.Matrix4(),V=new THREE.Vector3(),S=new THREE.Vector3(),Q=new THREE.Quaternion();
  for(const o of built){if(!B[o.k].noise||o.t<1)continue;if(!o.chim){o.m.updateMatrixWorld(true);o.chim=(o.m.userData.chims||[]).map(c=>{const v=o.m.localToWorld(new THREE.Vector3(...c));return[v.x,v.y,v.z];});}
    for(const c of o.chim)for(let q=0;q<6&&n<240;q++){const f=((t*.25+q/6)%1);S.setScalar(.28+f*.95);V.set(c[0]+Math.sin(q*2+t)*f*.5+f*1.4,c[1]+f*4.6,c[2]+Math.cos(q)*f*.4);Mx.compose(V,Q,S);smoke.setMatrixAt(n++,Mx);}}
  smoke.count=n;smoke.instanceMatrix.needsUpdate=true;}

// ════════════════════════════════════════════════════════════════
//  2. 좋아지는 집 : 만족도가 높은 집부터 꽃상자 → 담장·태양광 (집마다 따로)
// ════════════════════════════════════════════════════════════════
function applyTier(o){if(!B[o.k].pop)return;const t=o.hap>=82?2:o.hap>=66?1:0;if(o.tier===t)return;o.tier=t;
  if(o.tg){o.m.remove(o.tg);o.tg=null;}if(t&&o.m.userData.mini){const g=MINI300.tier(o,t);o.m.add(g);o.tg=g;}else if(t){const g=new THREE.Group(),bb=new THREE.Box3().setFromObject(o.m),sz=bb.getSize(new THREE.Vector3()),inv=new THREE.Matrix4().copy(o.m.matrixWorld).invert();
    const L=v=>v.applyMatrix4(inv);const top=L(new THREE.Vector3((bb.min.x+bb.max.x)/2,bb.max.y,(bb.min.z+bb.max.z)/2));const[w,d]=dims(o.k,0),fz=d*CS/2-.45;
    for(let q=0;q<3;q++){box(g,.55,.3,.3,'#8a5a3a',-w*CS/2+.8+q*.8,.15,fz);sph(g,.2,['#f27a9a','#f2d03a','#e65a5a'][q],-w*CS/2+.8+q*.8,.42,fz);}
    if(t>=2){const sp=box(g,Math.min(2.4,sz.x*.6),.08,Math.min(1.6,sz.z*.4),'#1f3d6b',top.x,top.y+.08,top.z);sp.rotation.x=-.25;box(g,w*CS-.4,.5,.12,'#f4f1ea',0,.25,d*CS/2-.12);}
    o.m.add(g);o.tg=g;}
  if(o.chunked)markChunk(o);}

// ════════════════════════════════════════════════════════════════
//  3. 승격 과제 : 인구만이 아니라 과제를 다 하고 · 도청에서 마을지킴이가 「승격 승인」을 눌러야 오름
// ════════════════════════════════════════════════════════════════
const has=(k,n=1)=>built.filter(o=>(Array.isArray(k)?k.includes(o.k):o.k===k)&&o.road&&o.t>=1).length>=n;
function roadStat(){const L=Object.values(RR).filter(R=>R.path&&R.path.length);const named=L.filter(R=>R.name).length;let tot=0,ad=0;
  for(const o of built){if(B[o.k].deco||B[o.k].wild||B[o.k].land||!o.road)continue;tot++;const a=addressOf(o);if(a&&a.road&&a.road.name)ad++;}return{roads:L.length,named,unnamed:L.filter(R=>!R.name),tot,ad,pct:tot?Math.round(ad/tot*100):0};}
function workRate(){const W=RES.filter(r=>r.kind==='work');return W.length?W.filter(r=>r.work).length/W.length:0;}
const FUNK=['park','parkS','field','forest','pond','play','tennis','jokgu'];
function tasksFor(lv){const rs=roadStat(),T=[];const add=(t,ok)=>T.push({t,ok:!!ok});
  if(lv===1){add('사는 사람 100명',POP>=100);add('초등학교 1곳',has('elem'));add('보건소 1곳',has('clinic'));add('모든 길에 이름 붙이기',rs.roads&&rs.named===rs.roads);}
  if(lv===2){add('사는 사람 400명',POP>=400);add('만족도 60점',HAP>=60);add('중학교 1곳',has('middle'));add('소방서 1곳',has('fire'));add('버스 노선 1개',BUSES.length>=1);add(`주소 붙은 건물 90% (지금 ${rs.pct}%)`,rs.pct>=90);}
  if(lv===3){add('사는 사람 1,500명',POP>=1500);add('만족도 70점',HAP>=70);add('고등학교 1곳',has('high'));add('종합병원 1곳',has('hospital'));add('경찰서 1곳',has('police'));
    add('공원·운동장 3곳',has(FUNK,3));add('공장 또는 업무 빌딩 1곳',has(['factoryS','factoryL','factoryX','office','hq','warehouse','tower']));add(`일하는 사람의 80%가 마을 안에서 일하기 (지금 ${Math.round(workRate()*100)}%)`,workRate()>=.8);}
  return T;}
let LV_READY=false;
updateLevel=function(){const nx=TOWN_LV+1,L=LEVELS[TOWN_LV],e=document.getElementById('sLv');let h=`${L.ic} <b>${L.n}</b>`;LV_READY=false;
  if(LEVELS[nx]){const T=tasksFor(nx),done=T.filter(x=>x.ok).length;LV_READY=done===T.length;h+=LV_READY?` <small class="go">📣 ${LEVELS[nx].n} 승격 준비 완료!</small>`:` <small>${LEVELS[nx].n} 과제 ${done}/${T.length}</small>`;}
  if(e){e.innerHTML=h;e.style.cursor='pointer';e.onclick=()=>showInfo({gov:1});}};
function approve(){if(!LV_READY)return;const old=TOWN_LV;TOWN_LV++;levelUp(old,TOWN_LV);news(`마을지킴이가 ${LEVELS[TOWN_LV].n} 승격을 승인했어요!`,'📣');fireworks();updateLevel();if(openCat){const c=openCat;openCat=null;openStrip(c);}save();showInfo({gov:1});}

// 불꽃놀이 (밤) · 꽃가루 (낮) : 도청 위에서
const FW=[];const fwG=new THREE.BufferGeometry(),FWN=1600,fwA=new Float32Array(FWN*3),fwC=new Float32Array(FWN*3);fwG.setAttribute('position',new THREE.BufferAttribute(fwA,3));fwG.setAttribute('color',new THREE.BufferAttribute(fwC,3));
const fwP=new THREE.Points(fwG,new THREE.PointsMaterial({size:.9,vertexColors:true,transparent:true,opacity:1,depthWrite:false}));fwP.frustumCulled=false;fwP.visible=false;scene.add(fwP);let fwT=0,fwV=null;
function fireworks(){fwT=14;fwP.visible=true;fwV=new Float32Array(FWN*4);for(let n=0;n<FWN;n++)fwV[n*4+3]=-(n%200)/200*14;}
function fwTick(dt){if(fwT<=0)return;fwT-=dt;if(fwT<=0){fwP.visible=false;return;}const base=[dX,groundAt(dX,dZ)+30,dZ];
  for(let n=0;n<FWN;n++){let a=fwV[n*4+3];a+=dt;if(a>2.2||a===dt){a=0;}fwV[n*4+3]=a;const burst=Math.floor(n/200),ph=hashN(burst*7+Math.floor((fwT)/2.2)),cx0=base[0]+((ph%60)-30),cz0=base[2]+((ph>>3)%40-20),cy0=base[1]+(ph%12);
    const th=(n*2.399)%6.283,ph2=Math.acos(1-2*((n%200)/200)),sp=a*9;fwA[n*3]=cx0+Math.sin(ph2)*Math.cos(th)*sp;fwA[n*3+1]=cy0+Math.cos(ph2)*sp-a*a*2.5;fwA[n*3+2]=cz0+Math.sin(ph2)*Math.sin(th)*sp;
    const col=[[1,.35,.35],[1,.85,.3],[.4,.7,1],[.5,1,.55],[1,.5,.9],[.8,.6,1],[1,1,1],[1,.6,.2]][burst%8],f=Math.max(0,1-a/2.2);fwC[n*3]=col[0]*f;fwC[n*3+1]=col[1]*f;fwC[n*3+2]=col[2]*f;}
  fwG.attributes.position.needsUpdate=fwG.attributes.color.needsUpdate=true;}

// ════════════════════════════════════════════════════════════════
//  4. 신도시 현황판 : 도청을 누르면 한 장으로 (주인공은 마을지킴이)
// ════════════════════════════════════════════════════════════════
function govHTML(){const rs=roadStat(),nx=TOWN_LV+1,T=LEVELS[nx]?tasksFor(nx):[];let vac=0;for(const w of WORKS)vac+=B[w.k].job-w.staff.length;
  const seek=RES.filter(r=>r.kind==='work'&&!r.work).length,homes=built.filter(o=>B[o.k].pop),empty=homes.filter(o=>!o.people||!o.people.length).length,multi=homes.filter(o=>MULTI[o.k]&&o.people);
  const occ=multi.length?Math.round(multi.reduce((a,o)=>a+(o.occ||0),0)/multi.length*100):100,wc={};for(const r of RES)for(const w of r.wants||[])wc[w]=(wc[w]||0)+1;const top=Object.entries(wc).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const cnt=L=>built.filter(o=>L.includes(o.k)).length,out=Object.entries(OUTSTAT.out||{}),outN=out.reduce((a,x)=>a+x[1],0);
  let h=`<div class="gsum">${LEVELS[TOWN_LV].ic} <b>${LEVELS[TOWN_LV].n}</b> · 사는 사람 <b>${POP.toLocaleString()}</b>명 · 만족도 <b>${HAP??'-'}</b>점</div>`;
  if(T.length){h+=`<h4>${LEVELS[nx].n} 승격 과제</h4>`+T.map(x=>`<div class="row"><span>${x.ok?'✅':'⬜'} ${x.t}</span></div>`).join('');}else h+=`<h4>승격</h4><div class="row"><span>가장 높은 등급이에요 🏙</span></div>`;
  h+=`<h4>살림</h4>`+row('일자리',`${JOB.toLocaleString()} (빈자리 ${vac})`)+row('일 찾는 사람',`${seek}명`)+row('빈집',`${empty}채`)+row('아파트·빌라 입주율',`${occ}%`)+row('오늘 차',`${carN>0?carN:0}대 다니는 중`);
  h+=`<h4>도로명주소</h4>`+row('길',`${rs.roads}개 (이름 붙은 길 ${rs.named}개)`)+row('주소 붙은 건물',`${rs.ad} / ${rs.tot} (${rs.pct}%)`);
  h+=`<h4>주민 바람 순위</h4>`+(top.length?top.map(([w,n],q)=>row(`${q+1}. ${w}`,`${n}명`)).join(''):'<div class="row"><span>바라는 게 별로 없어요 😊</span></div>');
  h+=`<h4>시설</h4>`+row('교육',`어린이집·유치원 ${cnt(['daycare','kinder'])} · 초 ${cnt(['elem'])} · 중 ${cnt(['middle'])} · 고 ${cnt(['high'])}`)+row('의료·안전',`보건소 ${cnt(['clinic'])} · 병원 ${cnt(['hospital'])} · 경찰 ${cnt(['police'])} · 소방 ${cnt(['fire'])}`)+row('공단·업무',`${cnt(['factoryS','factoryL','factoryX','warehouse','office','hq','tower'])}곳`)+row('국가유산',built.filter(o=>B[o.k].land).map(o=>B[o.k].n).join(', ')||'아직 없어요');
  h+=`<h4>오늘 다른 도시로 나간 주민</h4>`+(outN?out.map(([w,n])=>row(w.replace(' 다른 도시로',''),`${n}명`)).join(''):'<div class="row"><span>없어요 · 마을 안에서 다 해결해요</span></div>');
  return h;}
function govShow(){iT.textContent='🏛 '+(DC?'신도시':PN)+' 현황판';iB.innerHTML=govHTML();info.classList.add('wide');
  const rs=roadStat();iA.innerHTML=(LV_READY?`<button id="gOk" class="on">📣 ${LEVELS[TOWN_LV+1].n} 승격 승인</button>`:'')+(rs.unnamed.length?`<button id="gRd">🏷 이름 없는 길 보기 (${rs.unnamed.length})</button>`:'')+`<button id="gEm">🏚 빈집 보기</button><button id="gSad">😟 만족도 낮은 곳</button>`;
  const ok=document.getElementById('gOk');if(ok)ok.onclick=approve;
  const rd=document.getElementById('gRd');if(rd)rd.onclick=()=>{const R=rs.unnamed[(govI++)%rs.unnamed.length],p=R.path[Math.floor(R.path.length/2)];info.classList.remove('wide');showInfo({roadId:R.id});lookAtPos(cx(p[0]),groundAt(cx(p[0]),cz(p[1])),cz(p[1]));};
  document.getElementById('gEm').onclick=()=>{const L=built.filter(o=>B[o.k].pop&&(!o.people||!o.people.length));if(!L.length)return toast('빈집이 없어요!');const o=L[(govI++)%L.length];info.classList.remove('wide');showInfo(o);lookAtPos(o.g.position.x,o.g.position.y,o.g.position.z);};
  document.getElementById('gSad').onclick=()=>{const L=built.filter(o=>B[o.k].pop&&o.hap!=null).sort((a,b)=>a.hap-b.hap);if(!L.length)return;const o=L[(govI++)%Math.min(5,L.length)];info.classList.remove('wide');showInfo(o);lookAtPos(o.g.position.x,o.g.position.y,o.g.position.z);};}
let govI=0;
function govHit(px2,py){ndc.set(px2/innerWidth*2-1,-(py/innerHeight)*2+1);ray.setFromCamera(ndc,camera);return ray.intersectObjects([dc,pad],true).length>0;}
function govInit(){labD.style.pointerEvents='auto';labD.style.cursor='pointer';labD.title=(DC?'신도시':PN)+' 현황판';labD.onclick=()=>{stopAll();showInfo({gov:1});};}

// ════════════════════════════════════════════════════════════════
//  5. 관광 : 국가유산가 있으면 관광버스가 바깥길로 들어와 구경하고 감 · 독도엔 괭이갈매기
// ════════════════════════════════════════════════════════════════
function planTour(d){if(!GATES.length)return;const L=built.filter(o=>B[o.k].land&&o.door!=null);if(!L.length)return;const R=rng(hashStr('tour'+d));
  for(const o of L)for(let n=0;n<3;n++){const G=GATES[Math.floor(R()*GATES.length)],L=roadDist(G,o);if(L>=1e9)continue;const dur=Math.max(6,Math.min(200,L/3)),t=9*60+R()*6*60;if(t+dur*2+60>1439)continue;
    SVC.push({t,kind:'관광버스',col:'#7a6ad9',stay:60,stops:[G,o,G]});}}
SVCTXT['관광버스']=['🚌','국가유산을 보러 온 관광객이 탔어요'];
const _planSvc0=planSvc;planSvc=function(d){_planSvc0(d);planTour(d);};
const GULL=12,gB=inst(new THREE.SphereGeometry(.22,8,6).scale(1,.8,1.6),'#ffffff',GULL),gW=inst(new THREE.BoxGeometry(1.4,.04,.35),'#e9ecef',GULL);
function gullTick(now){const D=built.find(o=>o.k==='dokdo'&&o.t>=1);if(!D){gB.count=gW.count=0;return;}const t=now/1000,Mx=new THREE.Matrix4(),W=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(1,1,1);
  for(let n=0;n<GULL;n++){const a=t*(.25+n%4*.06)+n,r=4+n%5*1.6,x=D.g.position.x+Math.cos(a)*r,z=D.g.position.z+Math.sin(a)*r,y=D.g.position.y+5+n%3*1.5+Math.sin(t+n)*.5;
    Q.setFromAxisAngle(UP,-a);Mx.compose(V.set(x,y,z),Q,S);gB.setMatrixAt(n,Mx);W.makeRotationZ(Math.sin(t*6+n)*.5);W.premultiply(Mx);gW.setMatrixAt(n,W);}
  gB.count=gW.count=GULL;gB.instanceMatrix.needsUpdate=gW.instanceMatrix.needsUpdate=true;}

// ════════════════════════════════════════════════════════════════
//  6. 캐릭터 꾸미기 : 모자 · 가방 · 옷 색 (등급이 오르면 새 모자가 열림)
// ════════════════════════════════════════════════════════════════
const HATS=[['none','없음',0],['cap','야구모자',0],['beanie','털모자',1],['helmet','안전모',2],['crown','왕관',3]],BAGS=[['none','없음'],['red','빨간 가방'],['yellow','노란 가방'],['green','초록 가방']],SHIRTS=['기본','#e65a5a','#f2a33a','#5bbf6a','#7a6ad9','#e67ab0','#ffffff'];
let LOOK={hat:'none',bag:'none',shirt:'기본'};try{Object.assign(LOOK,JSON.parse(localStorage.getItem('grow_look')||'{}'));}catch(e){}
function dressHero(){if(!hero)return;if(hero.userData.acc){hero.userData.acc.forEach(m=>m.parent&&m.parent.remove(m));}const acc=[];const U=hero.userData,head=U.head||hero;
  const hy=U.head?0:(new THREE.Box3().setFromObject(hero).max.y-hero.position.y)/hero.scale.y-.3,add=(p,m)=>{p.add(m);acc.push(m);};
  const grp=new THREE.Group();grp.position.y=U.head?.75:hy;add(head,grp);
  if(LOOK.hat==='cap'){cyl(grp,.95,.98,.45,'#d6202b',0,.2,0,16);box(grp,1.2,.08,.8,'#d6202b',0,0,.9);}
  if(LOOK.hat==='beanie'){sph(grp,1.02,'#3a9ad9',0,.05,0,1,.8,1);sph(grp,.28,'#ffffff',0,.85,0);}
  if(LOOK.hat==='helmet'){sph(grp,1.08,'#f2c400',0,0,0,1,.75,1.05);box(grp,2.2,.1,2.2,'#f2c400',0,-.1,0);}
  if(LOOK.hat==='crown'){cyl(grp,.85,.85,.5,'#f2c400',0,.35,0,8);for(let q=0;q<5;q++){const a=q/5*Math.PI*2;const c=new THREE.Mesh(new THREE.ConeGeometry(.16,.45,4),M('#f2c400'));c.position.set(Math.cos(a)*.75,.8,Math.sin(a)*.75);grp.add(c);}sph(grp,.14,'#e65a5a',0,.4,.86);}
  if(LOOK.bag!=='none'){const b=new THREE.Group();b.position.set(0,U.head?1.6:hy*.55,-.7);box(b,1.0,1.1,.45,{red:'#d6202b',yellow:'#f2c400',green:'#2f9a6a'}[LOOK.bag],0,0,0);add(hero,b);}
  if(U.legs&&LOOK.shirt!=='기본')hero.traverse(m=>{if(m.isMesh&&m.material&&m.material.userData.shirt)m.material.color.set(LOOK.shirt);});
  U.acc=acc;}
// 셔츠 색을 바꿀 수 있게 꼬마 캐릭터 셔츠 재질에 표시
const _makeKid0=makeKid;makeKid=function(k){const g=_makeKid0(k);const base={juso:'#2f6fd0',myeong:'#5bb0e6',jijeom:'#f2c400'}[k];g.traverse(m=>{if(m.isMesh&&m.material&&m.material.color&&'#'+m.material.color.getHexString()===base){m.material=m.material.clone();m.material.userData.shirt=1;}});return g;};
const _choose0=choose;choose=function(k){_choose0(k);dressHero();};
function lookShow(){iT.textContent='👕 캐릭터 꾸미기';const lv=TOWN_LV;
  iB.innerHTML=`<h4>모자</h4><div class="opts">${HATS.map(([k,n,l])=>`<button data-h="${k}" class="${LOOK.hat===k?'on':''}" ${lv<l?'disabled':''}>${n}${lv<l?` 🔒${LEVELS[l].n}`:''}</button>`).join('')}</div>`+
    `<h4>가방</h4><div class="opts">${BAGS.map(([k,n])=>`<button data-b="${k}" class="${LOOK.bag===k?'on':''}">${n}</button>`).join('')}</div>`+
    `<h4>옷 색</h4><div class="opts">${SHIRTS.map(c=>`<button data-s="${c}" class="${LOOK.shirt===c?'on':''}" style="${c==='기본'?'':`background:${c};color:${c==='#ffffff'?'#222':'#fff'}`}">${c==='기본'?'기본':'　'}</button>`).join('')}</div><div class="why">· 등급이 오르면 새 모자가 열려요</div>`;
  iA.innerHTML='';iB.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.h)LOOK.hat=b.dataset.h;if(b.dataset.b)LOOK.bag=b.dataset.b;if(b.dataset.s)LOOK.shirt=b.dataset.s;
    try{localStorage.setItem('grow_look',JSON.stringify(LOOK));}catch(e){}if(LOOK.shirt==='기본'){const k=localStorage.getItem('grow_hero');if(k)choose(k);}else dressHero();lookShow();});}

// ── 매 프레임 ──
let govOn=false;function govTick(dt,now){if(!govOn){govOn=true;govInit();}smokeTick(now);fwTick(dt);gullTick(now);tvTick();}

// 0.7.4 : 독도 동도는 언덕처럼 걸어 올라갈 수 있음 (서도·바다는 못 감) · 선착장으로 들어감
const _dv3=new THREE.Vector3();
function dokdoH(x,z){const o=built.find(q=>q.k==='dokdo'&&q.t>=1);if(!o)return undefined;o.m.updateMatrixWorld();_dv3.set(x,o.g.position.y,z);o.m.worldToLocal(_dv3);const lx=_dv3.x,lz=_dv3.z;
  if(Math.abs(lx)>8.7||Math.abs(lz)>8.7)return undefined;   // 독도 밖
  if(lz>8.5)return undefined;const y0=o.g.position.y;
  if((lx>1.75&&lx<3.05&&lz>3.9)||(lx>1.1&&lx<3.7&&lz>3.7&&lz<5.1))return y0+.6;   // 선착장 · 다리
  if(Math.hypot(lx-3.4,lz-1.0)<.75||(Math.abs(lx-1.6)<1.0&&Math.abs(lz-.4)<.8))return null;   // 등대 · 집
  let h=-1;for(const[cx0,cy,cz0,rx,ry,rz]of[[2.6,.2,1.2,3.84,1.76,3.2],[2.6,1.1,1.2,2.64,.91,2.16]]){const q=1-((lx-cx0)/rx)**2-((lz-cz0)/rz)**2;if(q>0)h=Math.max(h,cy+ry*Math.sqrt(q));}
  return h>.35?y0+h:null;}   // null = 바다 (못 감)

// ════════════════════════════════════════════════════════════════
//  0.8 : 야외 수영장 (여름에 미니미들이 수영) · 방송국 (뉴스·일기예보) · 대형마트
// ════════════════════════════════════════════════════════════════
Object.assign(B,{pool:{cat:'fun',n:'야외 수영장',ic:'🏊',w:4,d:3,lv:1,svc:12,job:6,info:'여름(6~8월) 낮에 주민들이 수영하러 와요'},
  tv:{cat:'pub',n:'방송국',ic:'📺',w:3,d:3,lv:2,job:40,info:'소식지가 「새싹방송 뉴스」로 · 저녁마다 내일 날씨 예보'},
  hmart:{cat:'shop',n:'대형마트',ic:'🛒',w:4,d:3,lv:2,job:60,info:'큰 마트 장 보러 다른 도시로 안 나가도 돼요'}});
Object.assign(SVC_KIND,{pool:'쉼터'});Object.assign(ROLES,{pool:[['관리인'],['안전요원',2],['매표 직원',1]],tv:[['방송국장'],['기자',2],['아나운서',1],['피디',2],['촬영 감독',1]],hmart:[['점장'],['계산 직원',3],['진열 직원',2],['배송 기사',1]]});
Object.assign(MAKE,{
  pool(){const g=new THREE.Group();box(g,7.6,.4,5.6,'#d9d4c7',0,.2,0);box(g,5.8,.12,3.6,'#2b9fd8',0,.42,0);for(const z of[-.6,.6])box(g,5.6,.06,.06,'#f2c400',0,.5,z);
    for(const[x,z]of[[2.9,-2.4],[3.5,-2.4],[2.9,-1.8],[3.5,-1.8]])box(g,.08,2.2,.08,'#dddddd',x,1.3,z);box(g,.8,.1,.8,'#e65a5a',3.2,2.4,-2.1);const sl=box(g,.5,.1,2.6,'#3a9ad9',3.2,1.5,-.85);sl.rotation.x=-.62;
    for(const[x,c]of[[-3,'#e65a5a'],[-1.2,'#3a9ad9'],[.6,'#5bbf6a']]){cyl(g,.04,.04,1.6,'#777777',x,1.1,2.4,6);const u=new THREE.Mesh(new THREE.ConeGeometry(.75,.35,8),M(c));u.position.set(x,1.9,2.4);g.add(u);box(g,.5,.12,1.1,'#ffffff',x+.6,.5,2.3);}
    for(const x of[-3.4,-3.0])box(g,.08,1.6,.08,'#ffffff',x,1.2,-2.3);box(g,.6,.08,.5,'#ffffff',-3.2,2,-2.3);
    for(const[x,z,sx,sz]of[[0,2.78,7.6,.06],[0,-2.78,7.6,.06],[3.78,0,.06,5.6],[-3.78,0,.06,5.6]])box(g,sx,.7,sz,'#ffffff',x,.75,z);signBoard(g,'새싹 수영장',2.2,.5,'#2b9fd8','#ffffff',0,1.16,2.86);g.userData.water=[[-2.7,2.7],[-1.6,1.6],.48];return g;},
  tv(){const g=new THREE.Group();box(g,5.2,5,4.6,'#e9edf2',0,2.5,0);wins(g,5.2,5,4.6,.3,3,1.5);box(g,5.4,.4,4.8,'#1f4ea3',0,5.2,0);signBoard(g,'새싹방송',2.8,.6,'#1f4ea3','#ffffff',0,5.84,2.3,1);for(const x of[-1.1,1.1])box(g,.1,.3,.1,'#8a96a6',x,5.45,2.26);
    for(let q=0;q<7;q++){const r=.6-q*.07;cyl(g,r,r+.05,2.2,q%2?'#d6202b':'#f4f1ea',1.4,5.4+1.1+q*2.2,-1.2,6);}const d=sph(g,.9,'#dcdcdc',-1.4,6,-1,1,1,.35);d.rotation.x=-.6;const b=sph(g,.25,'#fff7d0',1.4,21,-1.2);b.material=lampBulbM;g.userData.bulb=b;return g;},
  hmart(){const g=new THREE.Group();box(g,7.6,3.2,3.4,'#f4f1ea',0,1.6,-1.1);box(g,7.8,.5,3.6,'#e65a5a',0,3.3,-1.1);txtPlane(g,'새싹대형마트',4,.8,'#e65a5a','#ffffff',0,2.6,.62);box(g,2.4,1.8,.08,'#9ec7e8',0,.9,.63);
    box(g,7.6,.06,2.2,'#8a8f96',0,.05,1.7);for(let q=0;q<7;q++)box(g,.06,.02,1.6,'#ffffff',-3.3+q*1.1,.09,1.7);for(let q=0;q<4;q++)box(g,.4,.4,.6,'#3a9ad9',3.3,.3,-.1+q*.0+q*.05);return g;}});
// 방송국 : 소식지 이름 · 저녁 7시 내일 날씨
let fcDay=-1,fcNow=-1;function tvTick(){const hasTV=built.some(o=>o.k==='tv'&&o.t>=1&&o.road);newsEl.classList.toggle('tv',hasTV);const d=Math.floor(gameMin/1440),h=(gameMin/60)%24;
  // 3.1.7 : 날이 바뀌면 어제 나온 「내일」 예보를 「오늘」 로 고쳐 읽음
  if(d!==fcNow){fcNow=d;const g=GD(d),k=`${g.m}월 ${g.dd}일`;for(const n of NEWS)if(n.t.includes('일기예보] 내일 '+k+'은')){const o=n.t;n.t=o.replace('내일 '+k,'오늘 '+k);for(const e of newsEl.querySelectorAll('*'))if(!e.children.length&&e.textContent.includes('내일 '+k))e.textContent=e.textContent.replace('내일 '+k,'오늘 '+k);for(const e of newsEl.childNodes)if(e.nodeType===3&&e.data.includes('내일 '+k))e.data=e.data.replace('내일 '+k,'오늘 '+k);}}
  if(hasTV&&h>=19&&fcDay!==d&&!LOADING){fcDay=d;const w=WX(d+1),G2=GD(d+1),m=G2.m,snow=(m===12||m<=2)&&hashN((d+1)*13+5)%3===0;news(`[새싹방송 일기예보] 내일 ${G2.m}월 ${G2.dd}일은 ${snow?'눈이 와요 ❄':w.storm?'천둥 번개와 함께 비가 와요 ⚡':w.rain?`${w.h0}시부터 ${Math.min(24,w.h1)}시까지 비가 와요 ☔`:'맑아요 ☀'}`,'📺');}}

// ════════════════════════════════════════════════════════════════
//  0.9 어린이 보호구역 : 초등학교·유치원·어린이집 둘레 길은 바닥이 빨갛고 차가 천천히 감
// ════════════════════════════════════════════════════════════════
const ZONE=new Set();let zoneMesh=null;const zoneMat=new THREE.MeshStandardMaterial({color:'#b35d58',roughness:.95,polygonOffset:true,polygonOffsetFactor:-2.5,polygonOffsetUnits:-3});
let zoneSig='';function buildZones(){ZONE.clear();const clear=()=>{if(zoneMesh){scene.remove(zoneMesh);zoneMesh.geometry.dispose();zoneMesh=null;}zoneSig='';};
  const S=built.filter(o=>['elem','kinder','daycare'].includes(o.k)&&o.road&&o.door!=null);if(!S.length)return clear();
  for(const o of S){const[i0,j0]=RC[o.door];for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){if(a*a+b*b>40)continue;const k=key(i0+a,j0+b),r=roads.get(k);if(r&&!r.tn&&!r.br&&!LANES.foot(i0+a,j0+b))ZONE.add(k);}}
  const sig=ROADGEN+'|'+[...ZONE].join(';');if(zoneMesh&&sig===zoneSig)return;const g=RD.pave(ZONE),old=zoneMesh&&zoneMesh.geometry.attributes.position.array,nw=g.attributes.position.array;if(old&&old.length===nw.length&&old.every((v,i)=>v===nw[i])){g.dispose();zoneSig=sig;return;}clear();zoneSig=sig;   // 3.0 : 길도 보호구역도 그대로면 다시 만들지 않음 (집 하나 지을 때마다 새로 만들어 온 도시를 다시 그리게 하던 것)
  zoneMesh=new THREE.Mesh(g,zoneMat);zoneMesh.receiveShadow=true;scene.add(zoneMesh);}
const inZone=(x,z)=>ZONE.has(key(...cellOf(x,z)));
GAGS.car.push('학교 앞이라 천천히 가요');
