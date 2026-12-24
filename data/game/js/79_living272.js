// GROW 2.7.2: small local life events and a bounded, reusable fireworks buffer.
const growLiving272=(()=>{
 const T=THREE, root=new T.Group();scene.add(root);root.name='GROW life 272';
 const previousModel=getModel;
 getModel=function(k){
  if(k!=='play')return previousModel(k);
  const g=new T.Group(), cream='#f6ddb1', coral='#e79584', aqua='#70bfc2', gold='#f5c75b', blue='#6e91c3';
  box(g,3.85,.13,3.85,cream,0,.065,0);
  box(g,1.65,.06,1.4,'#f3c6a6',-.95,.14,-1.0);
  for(const x of [-1.55,-.55])for(const z of [-1.5,-.65])cyl(g,.065,.075,1.42,aqua,x,.76,z,8);
  box(g,1.1,.16,.95,coral,-1.05,1.37,-1.05);
  roof(g,1.28,1.18,.49,-1.05,1.55,-1.05,gold);
  const slide=box(g,.63,.09,1.6,blue,-1.05,.76,.13);slide.rotation.x=.76;
  for(const x of [-1.37,-.73]){const r=box(g,.08,.13,1.6,aqua,x,.83,.13);r.rotation.x=.76;}
  for(const x of [-1.38,-.72])box(g,.06,1.2,.07,aqua,x,.72,-1.65);for(let i=0;i<5;i++)box(g,.66,.065,.11,gold,-1.05,.27+i*.22,-1.65);for(const x of [-1.55,-.55])for(const z of [-1.5,-.65])box(g,.07,.24,.07,aqua,x,1.52,z);   // 사다리 옆대 · 지붕 받침
  // A-frame swing, two seats, sandbox and a little spring rider.
  for(const x of [.28,1.65])for(const s of [-1,1]){const leg=cyl(g,.055,.065,1.62,coral,x,.86,-.98+s*.27,8);leg.rotation.x=-s*.34;}   // 2.7.7 : 다리가 위로 벌어져 가로대가 떠 있던 것
  box(g,1.57,.10,.11,coral,.96,1.60,-.98);

  box(g,1.48,.14,1.25,'#c69d76',.88,.20,1.02);box(g,1.27,.035,1.04,'#f2ddad',.88,.29,1.02);
  sph(g,.16,blue,.58,.43,.87);sph(g,.12,coral,1.12,.4,1.21);
  return g;
 };
 const max=420,P=new Float32Array(max*3),C=new Float32Array(max*3),geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(C,3).setUsage(T.DynamicDrawUsage));geo.setDrawRange(0,0);
 const canvasFire=document.createElement('canvas');canvasFire.width=canvasFire.height=32;const cx=canvasFire.getContext('2d'),grad=cx.createRadialGradient(16,16,0,16,16,16);grad.addColorStop(0,'rgba(255,255,255,1)');grad.addColorStop(.27,'rgba(255,255,255,.95)');grad.addColorStop(.65,'rgba(255,255,255,.32)');grad.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=grad;cx.fillRect(0,0,32,32);const tex=new T.CanvasTexture(canvasFire);const pts=new T.Points(geo,new T.PointsMaterial({size:.92,map:tex,vertexColors:true,transparent:true,opacity:.98,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));pts.frustumCulled=false;pts.visible=false;root.add(pts);
 let center=null,particles=[],remaining=0,until=0,preview=false,lastDay=-1,burst=0,shown=0,schoolShown=0,playShown=0,cache=[],scan=0;
 function lake(){if(center&&isWater(center.x,center.z))return center;let best=null;
  if(!DC){const L=built.filter(o=>B[o.k].pop||B[o.k].job),k=L.length||1,X=L.length?L.reduce((a,o)=>a+o.g.position.x,0)/k:dX,Z=L.length?L.reduce((a,o)=>a+o.g.position.z,0)/k:dZ;for(let x=Math.max(-HX+20,X-330);x<=Math.min(HX-20,X+330);x+=8)for(let z=Math.max(-HZ+20,Z-330);z<=Math.min(HZ-20,Z+330);z+=8){if(!isWater(x,z))continue;let n=0;for(const a of[-6,0,6])for(const b of[-6,0,6])if(isWater(x+a,z+b))n++;const score=n*14-Math.hypot(x-X,z-Z)*.5;if(!best||score>best.score)best={x,z,score};}return center=best;}
  for(let x=-82;x<=-22;x+=3)for(let z=132;z<=174;z+=3){if(!isWater(x,z))continue;let n=0;for(const a of [-5,0,5])for(const b of [-5,0,5])if(isWater(x+a,z+b))n++;const score=n*20-Math.hypot(x+52,z-150);if(!best||score>best.score)best={x,z,score};}return center=best;}
 function fireworks(p=false){if(!lake())return false;preview=p;remaining=30;until=0;particles=[];burst=0;pts.visible=true;return true;}
 function stopPreview(){if(preview){remaining=0;particles=[];pts.visible=false;trails.visible=false;geo.setDrawRange(0,0);preview=false;}}
 const LP=new Float32Array(max*6),LC=new Float32Array(max*6),lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(LP,3).setUsage(T.DynamicDrawUsage));lg.setAttribute('color',new T.BufferAttribute(LC,3).setUsage(T.DynamicDrawUsage));lg.setDrawRange(0,0);const trails=new T.LineSegments(lg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));trails.frustumCulled=false;trails.visible=false;root.add(trails);
 const palette=['#ff65c2','#ffad36','#46ccff','#aa80ff','#ffe9a5'];
 function tick(dt){const day=Math.floor(gameMin/1440),minute=gameMin%1440;
  if((DEMO||built.some(o=>o.k==='boatDock'||o.k==='ferrisPark'))&&GD(day).dow===6&&minute>=1260&&minute<1270&&lastDay!==day&&!preview){lastDay=day;fireworks();}
  if(remaining<=0&&particles.length===0){pts.visible=false;trails.visible=false;return;}
  remaining=Math.max(0,remaining-dt);until-=dt;
  if(remaining>0&&until<=0){until=1.25;const c=lake(),i=burst++,x=c.x+Math.sin(i*2.4)*13,z=c.z+Math.cos(i*2.4)*10,y=groundAt(c.x,c.z)+1;particles.push({x,y,z,vx:0,vy:21,vz:0,life:1.18,max:1.18,rocket:true,color:new T.Color('#fff7ad')});}
  let next=[];for(const a of particles){a.life-=dt;if(a.life<=0){if(a.rocket){const n=QUAL==='low'?76:108,color=new T.Color(palette[burst%palette.length]);for(let j=0;j<n&&next.length<max;j++){const phi=j*2.39996,h=2*(j+.5)/n-1,r=Math.sqrt(1-h*h),v=5.5+(j%5)*.65;next.push({x:a.x,y:a.y,z:a.z,vx:Math.cos(phi)*r*v,vy:h*v,vz:Math.sin(phi)*r*v,life:2.1,max:2.1,color});}if(typeof grow270!=='undefined')grow270.fx('firework',.55);}continue;}
   a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;a.vy-=dt*(a.rocket?2.5:3.1);next.push(a);}
  particles=next.slice(0,max);let n=0;for(const a of particles){P[n*3]=a.x;P[n*3+1]=a.y;P[n*3+2]=a.z;const f=Math.min(1,a.life/a.max*2);C[n*3]=a.color.r*f;C[n*3+1]=a.color.g*f;C[n*3+2]=a.color.b*f;const j=n*6,t=a.rocket?.075:.065;LP[j]=a.x;LP[j+1]=a.y;LP[j+2]=a.z;LP[j+3]=a.x-a.vx*t;LP[j+4]=a.y-a.vy*t;LP[j+5]=a.z-a.vz*t;LC[j]=C[n*3];LC[j+1]=C[n*3+1];LC[j+2]=C[n*3+2];LC[j+3]=LC[j]*.08;LC[j+4]=LC[j+1]*.08;LC[j+5]=LC[j+2]*.08;n++;}geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;geo.setDrawRange(0,n);pts.visible=n>0;lg.attributes.position.needsUpdate=true;lg.attributes.color.needsUpdate=true;lg.setDrawRange(0,n*2);trails.visible=n>0;
 }
 const V=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3(),M4=new T.Matrix4(),UP=new T.Vector3(0,1,0);
 const pool=Array.from({length:160},(_,i)=>({id:'living272_'+i,age:8+i%5,role:''})),teacher={id:'teacher272',age:35,role:'교사'},nursery=pool.map(p=>({...p,role:'어린이집',age:5}));
 const swingSeats=new T.InstancedMesh(new T.BoxGeometry(.34,.06,.24),M('#f5c75b'),64),swingRopes=new T.InstancedMesh(new T.CylinderGeometry(.018,.018,.84,6),M('#9c8c76'),128);for(const m of [swingSeats,swingRopes]){m.count=0;m.frustumCulled=false;root.add(m);}const dummy=new T.Object3D();let swN=0,roN=0;
 function swing(o,x,angle){const a=-o.rot*Math.PI/2,p=o.g.position,y=p.y+o.m.position.y,dy=1.32-.84*Math.cos(angle),z=-1.146+.84*Math.sin(angle);function place(m,i,X,Y,Z){dummy.position.set(p.x+X*Math.cos(a)+Z*Math.sin(a),y+Y,p.z-X*Math.sin(a)+Z*Math.cos(a));dummy.rotation.set(-angle,a,0,'YXZ');dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);}if(swN<64){place(swingSeats,swN++,x,dy,z);for(const d of [-.16,.16])place(swingRopes,roN++,x+d,(dy+1.32)/2,(z-1.146)/2);}return {dy,z};}
 let picks=[],bubble=null,bubbleAt=0,bubbleEnd=0,bubbleTarget=null;function speech(now,visitors){if(!bubble){bubble=document.createElement('div');bubble.id='grow272bubble';bubble.hidden=true;document.body.append(bubble);}if(now>bubbleAt){bubbleAt=now+7000;const close=visitors.filter(q=>q.status&&Math.hypot(q.x-camera.position.x,q.z-camera.position.z)<28&&q.y-camera.position.y>-30);bubbleTarget=close.find(q=>q.status==='보트에 인사해요')||close[Math.floor(now/7000)%Math.max(1,close.length)];bubbleEnd=now+2200;}const q=bubbleTarget&&visitors.find(q=>q.person===bubbleTarget.person);if(!q||now>bubbleEnd||document.body.classList.contains('grow271-hide')){bubble.hidden=true;return;}V.set(q.x,q.y+(q.seated?1.1:1.65),q.z).project(camera);if(V.z<-1||V.z>1||Math.abs(V.x)>.9||Math.abs(V.y)>.85){bubble.hidden=true;return;}bubble.hidden=false;bubble.textContent=q.status==='보트에 인사해요'?'안녕하세요! 👋':q.status; bubble.style.left=((V.x+1)*innerWidth/2)+'px';bubble.style.top=((1-V.y)*innerHeight/2)+'px';}
 const kidsAt=new Map();   // 2.7.8 : 놀이터에 간 진짜 동네 아이가 있으면 그 아이가 놂
 function visitors(now,pose){if(now>scan){scan=now+1300;kidsAt.clear();for(const r of RES)if(!r.run&&r.age>=3&&r.age<14&&r.at&&r.at.k==='play'){const L=kidsAt.get(r.at);if(L)L.push(r);else kidsAt.set(r.at,[r]);}cache=built.filter(o=>o.t===1&&['play','daycare','kinder','elem','middle','high'].includes(o.k));}shown=schoolShown=playShown=0;picks=[];swN=roN=0;
  const nearest=cache.filter(o=>o.g.position.distanceToSquared(camera.position)<130*130).sort((a,b)=>a.g.position.distanceToSquared(camera.position)-b.g.position.distanceToSquared(camera.position)).slice(0,QUAL==='low'?5:9);
  const hour=gameMin%1440/60;
  function draw(person,x,y,z,a,sc,stride,status){if(!Number.isFinite(y))return;Q.setFromAxisAngle(UP,a);M4.compose(V.set(x,y,z),Q,S.setScalar(sc));pose(person,stride,M4);picks.push({person,x,y,z,seated:stride===3,status});shown++;}
  for(const o of nearest){if(!built.includes(o))continue;const a=-o.rot*Math.PI/2,p=o.g.position,y=p.y+o.m.position.y,school=o.k!=='play',small=['daycare','kinder'].includes(o.k),n=school?(small?6:7):7;
   if(school&&!(hour>=7.8&&hour<9.3||hour>=14&&hour<17.5))continue;if(!school&&(hour<7||hour>20)){for(const x of [-1.12,-.40])swing(o,x,0);continue;}
   const w=B[o.k].w*CS,d=B[o.k].d*CS;const toWorld=(x,z)=>[p.x+x*Math.cos(a)+z*Math.sin(a),p.z-x*Math.sin(a)+z*Math.cos(a)];
   for(let i=0;i<n;i++){const base=pool[(o.uid*11+i)%pool.length],real=school?null:(kidsAt.get(o)||[])[i],person=real||growSocial273.identity(small?nursery[(o.uid*11+i)%pool.length]:base,"visitor@"+o.k+","+o.i0+","+o.j0+"#"+i,B[o.k].n);const phase=(now*.001*(school?.13:.21)+i*.193+o.uid*.13)%1;let x,z,Y=y+.13,dir=a,stride=0,status='놀이터에서 놀아요';
    if(school){const cycle=(now*.001+o.uid*.43-i*.62)%11,f=cycle/5.5;if(cycle>5.5)continue;const out=hour>=10; x=(out?1:-1)*(-w*.38+f*w*.76);z=d/2-.22-(i%2)*.29;dir=a+(out?Math.PI/2:-Math.PI/2);stride=Math.sin(now*.012+i)*.6;status=hour<10?'등교 중이에요':'하교 중이에요';if(o.m.userData.mini){const t=out?1-f:f;x=.08-1.12*t+(i%2-.5)*.26;z=3.85-4.3*t;dir=a+(out?0:Math.PI)+(out?.25:.25);Y=y+.13;}}
    else if(i===0){x=1.146+phase*.40;z=-.29+phase*.62;Y=y+.33-phase*.36;dir=a+.56;stride=3;status='미끄럼틀 타는 중';}
    else if(i===1||i===2){x=i===1?-1.12:-.40;const seat=swing(o,x,Math.sin(now*.0023+i)*.38);z=seat.z;Y=y+seat.dy-.28;stride=3;status='그네를 타요';}
    else if(i===3){x=.50;z=.62;Y=y-.13;dir=a+.8;stride=3;status='모래놀이 중';}
    else if(i===4||i===5){const L=i===4;x=L?-1.52:-.66;z=L?1.35:1.04;Y=y+(L?.02:.17);dir=a+(L?1.92:1.92-Math.PI);stride=3;status='시소를 타요';}
    else{x=-.55+.62*Math.sin(phase*Math.PI*2);z=.16;dir=a+(Math.cos(phase*Math.PI*2)>0?Math.PI/2:-Math.PI/2);stride=Math.sin(now*.013)*.6;}
    const [X,Z]=toWorld(x,z);draw(person,X,Y,Z,dir,small?.32:.40,stride,status);if(school)schoolShown++;else playShown++;
   }
   if(school&&small){const t=(now*.001+o.uid*.43+.65)%11;if(t<5.5){const out=hour>=10;const [X,Z]=toWorld((out?1:-1)*(-w*.38+t/5.5*w*.76),d/2-.51);draw(growSocial273.identity(teacher,"teacher@"+o.i0+","+o.j0,B[o.k].n),X,y+.15,Z,a+(out?Math.PI/2:-Math.PI/2),.54,Math.sin(now*.011)*.55,'아이들을 돌봐요');schoolShown++;}}
  }
  swingSeats.count=swN;swingRopes.count=roN;swingSeats.instanceMatrix.needsUpdate=true;swingRopes.instanceMatrix.needsUpdate=true;
 }
 function hit(x,y){let best=null,dist=18;for(const q of picks){V.set(q.x,q.y+(q.seated?.55:.85),q.z).project(camera);if(V.z<-1||V.z>1)continue;const d=Math.hypot(x-(V.x+1)*innerWidth/2,y-(1-V.y)*innerHeight/2);if(d<dist){dist=d;best=q;}}return best;}
 return {lake,fireworks,stopPreview,tick,visitors,hit,speech:now=>speech(now,[...growCity268.peopleVisible(),...picks]),stats:()=>({shown,schoolShown,playShown,firework:remaining,particles:particles.length,preview})};
})();
