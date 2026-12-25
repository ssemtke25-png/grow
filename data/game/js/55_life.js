// 내 땅 키우기 · 살아 있는 마을 (0.5) : 주민 소식지 · 불과 소방차 · 계절과 눈 · 주말 축제
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ── 주민 소식지 : 마을에 생긴 일을 왼쪽 아래에 한 줄 · 누르면 지난 소식 ──
const NEWS=[],newsEl=document.getElementById('news');
function news(t,ic='📰',tg=null){const d=Math.floor(gameMin/1440),dt0=GD(d),h=Math.floor((gameMin/60)%24);
  NEWS.unshift({t,ic,tg,when:`${dt0.m}월 ${dt0.dd}일 ${h}시`});if(NEWS.length>40)NEWS.pop();
  if(LOADING)return;newsEl.innerHTML=`<b>${ic}</b> ${t}`;newsEl.style.display='block';}
newsEl.onclick=()=>{if(NEWS[0]&&NEWS[0].tg)goNews(NEWS[0]);else showInfo({news:1});};
// 0.8 : 소식을 누르면 그곳·그 주민에게 감 (주민이면 따라 보기)
function goNews(n){const g=n.tg;if(!g)return;if(g.res){const r=RES_ID.get(g.res);if(!r)return toast('그 주민을 찾을 수 없어요');const st=stateOf(r,gameMin%1440);
    if(st.T&&st.T.p){const q=polyAt(st.T.p,st.f*st.T.p.len,0);lookAtPos(q.x,surfY(q.x,q.z),q.z);watch=r;}else{const o=st.place||r.home;lookAtPos(o.g.position.x,o.g.position.y,o.g.position.z);}showInfo({res:r});return;}
  if(g.o){if(!built.includes(g.o))return toast('이제 없는 곳이에요');lookAtPos(g.o.g.position.x,g.o.g.position.y,g.o.g.position.z);showInfo(g.o);return;}
  if(g.x!=null)lookAtPos(g.x,groundAt(g.x,g.z),g.z);}
const hashN=n=>{n=Math.imul(n^61,0x45d9f3b);n^=n>>>16;n=Math.imul(n,0x45d9f3b);return(n^(n>>>16))>>>0;};
// 길 위 위치 (주민·버스·소방차 같이 씀)
function polyAt(p,dist,lane){let n=1;while(n<p.cum.length-1&&p.cum[n]<dist)n++;const a=p.pts[n-1],b=p.pts[n],sl=(p.cum[n]-p.cum[n-1])||1,u=Math.max(0,Math.min(1,(dist-p.cum[n-1])/sl)),dx=(b[0]-a[0])/sl,dz=(b[1]-a[1])/sl;
  const bx=a[0]+(b[0]-a[0])*u,bz=a[1]+(b[1]-a[1])*u;if(!lane)return{x:bx,z:bz,dx,dz};const sg=Math.sign(lane)||1,m=laneM(bx,bz,-dz*sg,dx*sg);   // 0.7 : 넓은 길이면 오른쪽 끝 차로로
  const off=(lane+sg*m*CS)*Math.min(1,dist/2,(p.len-dist)/2);return{x:a[0]+(b[0]-a[0])*u-dz*off,z:a[1]+(b[1]-a[1])*u+dx*off,dx,dz};}

// ── 불과 소방차 : 어떤 날은 낮에 불이 한 번 남 → 길로 갈 수 있는 가장 가까운 소방서에서 소방차 출동 ──
const fires=[];let fireDay=-1,fireAt=0,fireDone=true;
const fireM1=new THREE.MeshBasicMaterial({color:'#ff7a1a',transparent:true,opacity:.85}),fireM2=new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.9});
function makeTruck(){const g=new THREE.Group();box(g,1.2,1.1,3.2,'#d6202b',0,.8,0);box(g,1.1,.5,1.1,'#cfe3f2',0,1.25,1.0);box(g,1,.15,2,'#bbbbbb',0,1.45,-.5);sph(g,.13,'#2f6fd0',0,1.55,1.3);
  for(const[a,b]of[[-.6,1.1],[.6,1.1],[-.6,-1.1],[.6,-1.1]])cyl(g,.25,.25,.16,'#222',a,.25,b,10).rotation.z=Math.PI/2;g.scale.setScalar(.8);return g;}
function startFire(o){const bb=new THREE.Box3().setFromObject(o.m),top=Math.max(1,bb.max.y-o.g.position.y),fg=new THREE.Group();
  for(let q=0;q<5;q++){const c=new THREE.Mesh(new THREE.ConeGeometry(.55,1.6,6),q%2?fireM1:fireM2);c.position.set((q%3-1)*.9,top+.5,(q%2-.5)*.9);fg.add(c);}
  fg.position.set(o.g.position.x,o.g.position.y,o.g.position.z);scene.add(fg);const F={o,fg,t0:gameMin};
  const st=built.filter(s=>s.k==='fire'&&s.door!=null&&o.door!=null&&reach(o,s)).sort((a,b)=>d2(a,o)-d2(b,o))[0];
  if(st){const p=polyFor(st,o),p2=polyFor(o,st);if(p){F.st=st;F.p=vpoly(p);F.p2=p2?vpoly(p2):F.p;F.dur=Math.max(2,p.len/3.5);F.truck=makeTruck();scene.add(F.truck);}}
  fires.push(F);news(`${addrText(o)} ${B[o.k].n}에 불이 났어요! `+(F.truck?`${B[F.st.k].n} 소방차 출동`:'가까운 소방서가 없어요'),'🔥',{o});}
function endFire(F,i){scene.remove(F.fg);if(F.truck)scene.remove(F.truck);fires.splice(i,1);}
function fireTick(now){const d=Math.floor(gameMin/1440);
  if(d!==fireDay){fireDay=d;const h=hashN(d*31+7);fireDone=h%3!==0;fireAt=d*1440+(9+h%9)*60;}   // 사흘에 한 번꼴, 9~17시
  if(!fireDone&&gameMin>=fireAt){fireDone=true;const C=built.filter(o=>!B[o.k].deco&&o.road&&o.door!=null&&o.k!=='fire'&&!fires.some(f=>f.o===o));if(POP>=60&&C.length)startFire(C[hashN(fireDay)%C.length]);}
  for(let i=fires.length-1;i>=0;i--){const F=fires[i];if(!built.includes(F.o)){endFire(F,i);continue;}
    F.fg.children.forEach((c,q)=>{c.scale.y=.8+.35*Math.sin(now/90+q*2);c.rotation.y=now/400+q;});
    if(Math.random()<.04)puff(F.fg.position.x,F.fg.position.y+3,F.fg.position.z,1);
    const el=gameMin-F.t0;
    if(F.truck){const go=F.dur,stay=15;if(el<go){const q=polyAt(F.p,el/go*F.p.len,0);F.truck.position.set(q.x,surfY(q.x,q.z),q.z);F.truck.rotation.y=Math.atan2(q.dx,q.dz);}
      else if(el<go+stay){F.fg.visible=el<go+stay*.6;if(!F.said){F.said=1;}}
      else if(el<go*2+stay){F.fg.visible=false;if(!F.out){F.out=1;news(`${B[F.o.k].n} 불을 껐어요. 소방관 고마워요!`,'🚒',{o:F.o});}const q=polyAt(F.p2,((el-go-stay)/go)*F.p2.len,0);F.truck.position.set(q.x,surfY(q.x,q.z),q.z);F.truck.rotation.y=Math.atan2(q.dx,q.dz);}
      else endFire(F,i);}
    else if(el>180){news(`${B[F.o.k].n} 불이 오래 타다 꺼졌어요. 가까이 소방서가 있으면 금방 꺼요`,'🧯',{o:F.o});endFire(F,i);}}}

// ── 계절과 눈 : 달마다 땅 빛깔이 조금씩 바뀜 · 겨울엔 어떤 날 눈이 와서 땅이 하얘짐 ──
const SEASON={1:'#e9edf2',2:'#eef0f0',3:'#fbfdf6',4:'#ffffff',5:'#f4fff0',6:'#eefceb',7:'#ecfbe8',8:'#f1fbe8',9:'#fff7e6',10:'#ffe6c2',11:'#f3e2c8',12:'#e9edf2'};
let seasonDay=-1,snowing=false,snowAcc=0,snowSaid=-1,month=1;
const FL=2500,flG=new THREE.BufferGeometry(),flA=new Float32Array(FL*3);for(let n=0;n<FL;n++){flA[n*3]=(Math.random()-.5)*180;flA[n*3+1]=Math.random()*70;flA[n*3+2]=(Math.random()-.5)*180;}
flG.setAttribute('position',new THREE.BufferAttribute(flA,3));// 3.8.0 : 눈송이를 네모에서 동그랗고 부드러운 모양으로
const flTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),q=g.createRadialGradient(16,16,2,16,16,15);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.55,'rgba(255,255,255,.85)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);})();
const flakes=new THREE.Points(flG,(m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n gl_PointSize=min(gl_PointSize*1.35,13.);');};return m;})(new THREE.PointsMaterial({color:'#ffffff',map:flTex,size:.35,transparent:true,opacity:.95,depthWrite:false})));flakes.visible=false;flakes.frustumCulled=false;scene.add(flakes);
function seasonTick(dt){const d=Math.floor(gameMin/1440),h=(gameMin/60)%24;
  if(d!==seasonDay){seasonDay=d;month=GD(d).m;land.material.color.set(SEASON[month]);landMonth(month);}landTick();
  const winter=month===12||month<=2;snowing=(winter&&hashN(d*13+5)%3===0)||(typeof growCity268!=='undefined'&&growCity268.snow());const override=typeof grow270!=='undefined'?grow270.visualWeather():'auto';const visualSnow=override==='snow'||(override!=='clear'&&snowing);
  if(snowing&&snowSaid!==d){snowSaid=d;news('하얀 눈이 내려요. 길 미끄러우니 조심!','❄');}
  const gm=dt*1000/DAY_MS*1440*speed;snowAcc=Math.max(0,Math.min(.6,snowAcc+(snowing?gm/240:-gm/(winter?900:120))));
  const day=h<5||h>=20?0:h<7?(h-5)/2:h<18?1:(20-h)/2;land.material.emissive.setRGB(.62,.70,.80);land.material.emissiveIntensity=snowAcc*.13*(.18+.82*day);
  flakes.visible=visualSnow;if(visualSnow){flakes.position.set(controls.target.x,controls.target.y-10,controls.target.z);const a=flG.attributes.position.array;
    for(let n=0;n<FL;n++){a[n*3+1]-=dt*(4+(n%5));a[n*3]+=Math.sin(n+gameMin*.05)*dt*.6;if(a[n*3+1]<0)a[n*3+1]+=70;}flG.attributes.position.needsUpdate=true;}}

// ── 주말 축제 : 토요일 낮에는 가장 큰 공원에서 축제 · 풍선이 뜨고 주민이 모임 ──
let festSpot=null,festDay=-1,festSaid=-1;const festG=new THREE.Group();scene.add(festG);festG.visible=false;
['#e65a5a','#f2c400','#3a9ad9','#5bbf6a','#e67ab0','#7a6ad9'].forEach((c,q)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.55,12,10),new THREE.MeshStandardMaterial({color:c,roughness:.4}));
  b.scale.y=1.2;b.position.set(Math.cos(q)*2.2,5+q%3,Math.sin(q)*2.2);festG.add(b);const s=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,4,4),M('#888888'));s.position.set(b.position.x,b.position.y-2.5,b.position.z);festG.add(s);});
function festivalSpot(){const L=built.filter(o=>B[o.k].cat==='fun'&&o.door!=null&&['park','field','forest','pond','parkS'].includes(o.k)).sort((a,b)=>B[b.k].w*B[b.k].d-B[a.k].w*B[a.k].d);return L[0]||null;}
function festTick(now){const d=Math.floor(gameMin/1440),h=(gameMin/60)%24,sat=GD(d).dow===6;
  if(d!==festDay){festDay=d;festSpot=sat?festivalSpot():null;if(festSpot&&dayRain(d)){festSpot=null;if(!LOADING)news('비 때문에 주말 축제가 다음 주로 미뤄졌어요','☔');}}
  const on=!!festSpot&&built.includes(festSpot)&&h>=10&&h<18;festG.visible=on;
  if(on){festG.position.set(festSpot.g.position.x,festSpot.g.position.y,festSpot.g.position.z);festG.children.forEach((b,q)=>{if(q%2===0)b.position.y=5+(q/2)%3+Math.sin(now/600+q)*.3;});
    if(festSaid!==d){festSaid=d;news(`${B[festSpot.k].n}(${addrText(festSpot)})에서 주말 축제가 열렸어요!`,'🎉',{o:festSpot});}}}

let popSaid=0;
function lifeTick(dt,now){fireTick(now);seasonTick(dt);festTick(now);natureTick(dt,now);signLOD(dt);moverTick();lightTick();gagTick();govTick(dt,now);
  const step=Math.floor(POP/500)*500;if(step>popSaid){if(popSaid&&!LOADING)news(`사는 사람이 ${step.toLocaleString()}명을 넘었어요!`,'👪');popSaid=step;}}
