// GROW 2.6.8 — walkable destination parks, demonstration neighborhoods and photo tour.
const growCity268=(()=>{
const T=THREE, root=new T.Group();root.name='GROW civic plaza';scene.add(root);
const defs={
 picnicLawn:{cat:'fun',n:'피크닉 잔디광장',ic:'🧺',w:5,d:4,svc:12,noPlate:1,lv:0},
 hanokSquare:{cat:'fun',n:'한옥마을 마당',ic:'🏮',w:4,d:4,svc:12,noPlate:1,lv:0},
 hanokCafe:{cat:'shop',n:'한옥 찻집',ic:'🍵',w:2,d:2,job:4,svc:3,lv:0},
 hanokGuest:{cat:'shop',n:'한옥 숙소',ic:'🏯',w:2,d:2,job:4,svc:4,lv:0},
 shoreCafe:{cat:'shop',n:'호수 카페',ic:'☕',w:3,d:3,job:5,svc:4,lv:0},
 candyShop:{cat:'shop',n:'솜사탕 가게',ic:'🍭',w:2,d:2,job:3,lv:0}
};Object.assign(B,defs);for(const k of Object.keys(defs))SVC_KIND[k]='쉼터';
const cache=new Map(),glow=growGlowMaterial('#ffdf9c','park'),win=growGlowMaterial('#ffe8af','window'),cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,10,7),cyl=new T.CylinderGeometry(1,1,1,16);
const m=(g,geo,c,x,y,z,sx=1,sy=1,sz=1)=>{const a=new T.Mesh(geo,typeof c==='string'?M(c):c);a.position.set(x,y,z);a.scale.set(sx,sy,sz);g.add(a);return a;};
const b=(g,c,x,y,z,w,h,d)=>m(g,cube,c,x,y,z,w,h,d);
const ball=(g,c,x,y,z,w,h,d)=>m(g,orb,c,x,y,z,w,h,d);
const disc=(g,c,x,y,z,r,h)=>m(g,cyl,c,x,y,z,r,h,r);
function lamp(g,x,z,y=0){disc(g,'#536564',x,y+.68,z,.075,1.35);b(g,'#5a6d62',x,y+1.37,z,.38,.12,.38);b(g,glow,x,y+1.50,z,.25,.19,.25);b(g,'#536564',x,y+1.64,z,.4,.1,.4);}
function seat(g,x,z){b(g,'#ae8058',x,.43,z,1.48,.12,.45);b(g,'#ae8058',x,.72,z-.19,1.48,.35,.08);for(const d of [-.53,.53])b(g,'#596e60',x+d,.22,z,.09,.4,.33);}
function tree(g,x,z){disc(g,'#977552',x,.61,z,.15,1.2);ball(g,'#6d9a61',x,1.5,z,.73,1.03,.75);ball(g,'#92b87a',x+.18,2.04,z,.61,.64,.59);}
function path(g,a,c,w=.9){const dx=c[0]-a[0],dz=c[1]-a[1],q=b(g,'#e2cba9',(a[0]+c[0])/2,.16,(a[1]+c[1])/2,w,.10,Math.hypot(dx,dz)+.06);q.rotation.y=Math.atan2(dx,dz);}
function sign(g,str,x,y,z,w){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.fillStyle='#52696a';c.fillRect(0,0,256,64);c.strokeStyle='#f6d8a4';c.lineWidth=4;c.strokeRect(3,3,250,58);c.fillStyle='#fff1d5';c.font='bold 27px "Malgun Gothic", "맑은 고딕", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,128,32);const t=new T.CanvasTexture(cv);const q=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:t}));q.position.set(x,y,z);g.add(q);}
function model(k){if(cache.has(k))return cache.get(k).clone(true);const g=new T.Group(),w=B[k].w*CS,d=B[k].d*CS;
if(k==='hanokCafe'||k==='hanokGuest'){const house=getModel('hanok');g.add(house);b(g,'#a58458',0,.65,d/2-.22,2.2,.10,.47);sign(g,k==='hanokCafe'?'달빛 찻집':'한옥 스테이',0,1.65,d/2+.015,2.2);for(const x of [-1.45,1.45]){ball(g,glow,x,1.38,d/2-.22,.18,.28,.18);}}
else if(k==='shoreCafe'||k==='candyShop'){b(g,'#e5d4b4',0,.10,0,w-.12,.20,d-.12);b(g,'#fff0d7',0,1.25,-.5,w-1.2,2.05,d-2);b(g,k==='shoreCafe'?'#70a2a2':'#efb5b4',0,2.40,-.5,w-1,.36,d-1.7);b(g,win,0,1.36,d/2-1.46,w-1.65,1.24,.035);sign(g,k==='shoreCafe'?'물빛 카페':'솜사탕',0,2.41,d/2-1.19,w-1.5);for(const x of [-w/3,w/3]){disc(g,'#bc8c65',x,.47,d/2-.65,.37,.14);disc(g,'#6a7976',x,.25,d/2-.65,.07,.42);}if(k==='candyShop'){ball(g,'#f4b0ce',0,2.94,-.5,.65,.59,.65);ball(g,'#ffe1ad',.37,2.95,-.55,.42,.47,.42);}}
else{b(g,'#8eac70',0,.08,0,w-.1,.16,d-.1);disc(g,'#d7c19d',0,.15,0,1.6,.13);
const a=k==='hanokSquare'?[-2.4,-1.2,0,1.2,2.4]:[-Math.PI/2,0,Math.PI/2,Math.PI];for(const z of a){let x=Math.sin(z)*(w/2-.65),zz=Math.cos(z)*(d/2-.65);path(g,[0,0],[x,zz],1.1);}
for(const x of [-w/2+.65,w/2-.65])for(const z of [-d/2+.8,d/2-.8]){tree(g,x,z);lamp(g,x*.78,z*.75);}
for(const x of [-w/3,w/3])seat(g,x,-1.3);
for(let i=0;i<16;i++){const a=i*Math.PI/8;ball(g,['#f3ce8b','#e5aabd','#f6eedb'][i%3],Math.cos(a)*2.45,.27,Math.sin(a)*2.45,.14,.16,.14);}
if(k==='picnicLawn'){for(const [x,z,c] of [[-2.4,1.4,'#e4a9a0'],[2.3,1.6,'#a3c4cb']]){b(g,c,x,.18,z,1.3,.06,1);disc(g,'#c29865',x,.29,z,.19,.2);}}
else{for(let i=0;i<6;i++){const a=i*Math.PI/3;disc(g,'#725b48',Math.cos(a)*1.4,.79,Math.sin(a)*1.4,.05,1.5);ball(g,glow,Math.cos(a)*1.4,1.56,Math.sin(a)*1.4,.16,.23,.16);}}}
mergeModel(g);g.userData.native222=k;cache.set(k,g);return g.clone(true);}
for(const k of Object.keys(defs))MAKE[k]=()=>model(k);
// Fixed provincial plaza, drawn once; fountain is built on the existing courtyard, not on terrain.
const plaza=new T.Group();plaza.position.copy(dc.position);root.add(plaza);
const waterM=new T.MeshStandardMaterial({color:'#7abed0',roughness:.32,emissive:'#4b9bab',emissiveIntensity:0});
disc(plaza,'#acb8aa',0,.32,15,3.25,.42);disc(plaza,'#f3e1c1',0,.55,15,3.12,.17);disc(plaza,waterM,0,.65,15,2.87,.10);
disc(plaza,'#d3c4ae',0,.85,15,.38,.42);disc(plaza,'#f2e1bf',0,1.1,15,.72,.16);
for(const x of [-10,10])for(const z of [10,19]){lamp(plaza,x,z,.22);const bench=new T.Group();bench.position.y=.22;plaza.add(bench);seat(bench,x*.81,z);}
waterM.map=growGlowTex;mergeModel(plaza);
const jets=new T.InstancedMesh(new T.SphereGeometry(.105,6,5),new T.MeshBasicMaterial({color:'#b9e8ef',transparent:true,opacity:.8}),32);jets.frustumCulled=false;root.add(jets);
const temp=new T.Object3D();
const locs={},report={};let forestRoutes=[],lastRoutes=-Infinity;let shoreRoutes=[];
const replaceable=new Set(['house','villa','aptL','aptH','cafe','bakery','rest','conv','mall','tree','bench','parkS','play','parking','warehouse','hanok']);
function place(k,x,z,radius=14,road=true,replace=false){let best=null,score=Infinity;
 const [i,j]=anchorFor(k,x,z,0);for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++){if(dx*dx+dz*dz>radius*radius)continue;for(let rot=0;rot<4;rot++){const ii=i+dx,jj=j+dz;if(road&&!touchesRoad(frontCells(k,ii,jj,rot)))continue;
 const cells=cellsOf(k,ii,jj,rot).map(([a,b])=>key(a,b)), blocked=[...new Set(cells.map(k=>occ.get(k)).filter(Boolean))];
 if(blocked.length&&(!replace||blocked.some(o=>!replaceable.has(o.k)||o.new268)))continue;
 if(dx*dx+dz*dz+blocked.length*9>=score)continue;
 const saved=blocked.length?cells.filter(k=>occ.has(k)).map(k=>[k,occ.get(k)]):[];for(const [k]of saved)occ.delete(k);
 const q=check(k,ii,jj,rot);for(const [k,o]of saved)occ.set(k,o);if(q.bad)continue;
 const sc=dx*dx+dz*dz+(q.hi-q.lo)*2+rot*.01+blocked.length*9;if(sc<score){score=sc;best={args:[ii,jj,rot],blocked};}}}
 if(!best)return null;for(const o of best.blocked)remove(o);const o=addBuilt(k,...best.args,false);o.new268=true;return o;}
function addFan(){let n=0;const curves=[{a:[9,67],c:[31,38],b:[53,67]},{a:[19,67],c:[31,52],b:[43,67]}];for(let i=0;i<curves.length;i++){
 const st=curveCells(curves[i],1);if(checkStroke(st)||[...st.cells.values()].some(c=>isWater(cx(c.i),cz(c.j))))continue;
 const r=addStroke('alley',st,{name:'한옥마을 '+(i+1)+'길',noJoin:true});if(r?.added)n++;}
 if(n)rebuildRoads();return n;}
const find=k=>built.find(o=>o.k===k);
function pos(o){return o?{x:o.g.position.x,z:o.g.position.z}:null;}
function remove(o){removeBuilt(o);scene.remove(o.g);}
function init(){if(!DEMO)return;LOADING=true;try{
 const fan=addFan();const hx=fan?31:dX+60,hz=fan?52:dZ+9;
 // Preserve the validated road network. Use spare road frontages in the eastern district.
 const square=place('hanokSquare',hx,hz,10,true,true);const hc=pos(square)||{x:hx,z:hz};locs.hanok=hc;
 const old=built.filter(o=>o.k==='hanok');let newHomes=[];
 const pts=[];for(let ring=0;ring<3;ring++)for(let a=0;a<8;a++){const t=(-1.15+a*2.30/7),r=8+ring*6;pts.push([hc.x+Math.sin(t)*r,hc.z-Math.cos(t)*r]);}
 for(const [x,z] of pts){if(newHomes.length>=15)break;const o=place('hanok',x,z,5,true,true);if(o)newHomes.push(o);}
 // Additional nearby frontages if the terrain blocks part of the fan.
 for(let a=0;a<12&&newHomes.length<15;a++){const t=a*Math.PI/6,o=place('hanok',hc.x+Math.sin(t)*19,hc.z+Math.cos(t)*19,8,true,true);if(o)newHomes.push(o);}
 if(newHomes.length>=10)for(const o of old)if(built.includes(o))remove(o);
 const tea=place('hanokCafe',hc.x+5,hc.z+5,9,true,true),guest=place('hanokGuest',hc.x-5,hc.z+5,9,true,true);
 let opened=0;if(newHomes.length>=10)for(const o of [...built]){if(['aptH','aptL','mall'].includes(o.k)&&Math.hypot(o.g.position.x-hc.x,o.g.position.z-hc.z)<20&&!o.new268){const p0=pos(o);remove(o);opened++;if(opened<=5)place('tree',p0.x,p0.z,1,false);}}
 report.hanok={fan,opened,homes:newHomes.length,oldRemoved:newHomes.length>=10?old.length:0,tea:!!tea,guest:!!guest,square:!!square};
 const coast=pos(find('coasterPark'))||{x:-40,z:140},wheel=find('ferrisPark');
 const ferris=place('ferrisPark',coast.x+15,coast.z+8,16,true,true);
 if(ferris&&wheel)remove(wheel);
 const f=pos(ferris||wheel)||coast;locs.amuse={x:(coast.x+f.x)/2,z:(coast.z+f.z)/2};
 const candy=place('candyShop',coast.x-5,coast.z+7,10),lawn=place('picnicLawn',-51,152,19,true,true),cafe=place('shoreCafe',-35,151,15,true,true);
 report.lake={ferrisMoved:!!ferris,candy:!!candy,lawn:!!lawn,cafe:!!cafe};
 const farms=built.filter(o=>['farmland','paddy','coop','dairy','pigpen','sheepfold','goatpen','duckpen'].includes(o.k));const farm=pos(farms[0])||{x:-238,z:160};locs.rural=farm;
 let count=built.filter(o=>o.k==='house'&&Math.hypot(o.g.position.x-farm.x,o.g.position.z-farm.z)<35).length;
 for(let i=0;i<18&&count<10;i++){const a=i*2.399,o=place('house',farm.x+Math.cos(a)*18,farm.z+Math.sin(a)*18,7);if(o)count++;}
 report.rural={housesNearFarm:count};
 }finally{LOADING=false;}}
function light(v){waterM.emissiveIntensity=.45*v;}
const vec=new T.Vector3(),mat=new T.Matrix4(),quat=new T.Quaternion(),scale=new T.Vector3(),up=new T.Vector3(0,1,0);
const people=Array.from({length:160},(_,i)=>({id:'park268_'+i,age:i%8===0?9:i%9===0?70:25+i%35,role:'',dog:i%9===0?i+1:0,sc:.85}));
function loopRoute(coords,yfn,n,open=false){let len=0;const seg=[];for(let i=1;i<coords.length;i++){const a=coords[i-1],b=coords[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>.01){seg.push({a,b,l,start:len});len+=l;}}return {seg,len,yfn,n,open};}
function recalc(now){if(now-lastRoutes<2000)return;lastRoutes=now;forestRoutes=[];
 for(const o of built){if(!['millenniumForest','hanokSquare','picnicLawn'].includes(o.k)||o.t<1)continue;
 const points=o.k==='millenniumForest'?[[-.5,12.7],[-7.5,9.1],[-11.2,3.7],[-10,-4.2],[-6.5,-9.3],[.1,-10.6],[7.8,-7.7],[11,-2.4],[10.3,4.6],[6.2,9.8],[-.5,12.7]]:[[ -3,2.5],[-2,-2],[2,-2],[3,2.5]];
 const p=points.map(([x,z])=>new T.Vector3(x,0,z));const curve=new T.CatmullRomCurve3(p,false,'centripetal');
 const a=(o.k==='millenniumForest'?curve.getPoints(90):p).map(v=>{v.applyAxisAngle(up,-o.rot*Math.PI/2);return [v.x+o.g.position.x,v.z+o.g.position.z]});
 const y=o.g.position.y+o.m.position.y+.26;forestRoutes.push(loopRoute(a,()=>y,o.k==='millenniumForest'?32:5,o.k!=='millenniumForest'));}
 for(const [points,n] of [[[[ -17,9],[-12,9],[-7,9],[0,9],[7,9],[12,9],[17,9]],8],[[[-17,20],[-10,20],[0,20],[10,20],[17,20]],7],[[[-17,12],[-15,14],[-15,19]],3],[[[17,12],[15,14],[15,19]],3]])forestRoutes.push(loopRoute(points.map(([x,z])=>[x+dX,z+dZ]),(x,z)=>surface(x,z)+.02,n,true));
 shoreRoutes=[];let run=[];for(const [a,b] of growWaterfront267.segments()){if(!run.length||Math.hypot(run.at(-1)[0]-a.x,run.at(-1)[1]-a.z)<.15){if(!run.length)run.push([a.x,a.z]);run.push([b.x,b.z]);}else{if(run.length>3)shoreRoutes.push(run);run=[[a.x,a.z],[b.x,b.z]];}}if(run.length>3)shoreRoutes.push(run);
 for(const p of shoreRoutes){const route=loopRoute(p,(x,z)=>growWaterfront267.walkHeight(x,z),Math.min(36,Math.max(3,Math.floor(p.length*.50))),true);forestRoutes.push(route);}}
let shown=0,visiblePeople=[],headings=new Map();
function surface(x,z){const X=x-dX,Z=z-dZ;let y=-Infinity;
 if(Math.hypot(X,Z-3)<=26)y=dc.position.y-.05;
 if(Math.abs(X)<=21.5&&Math.abs(Z)<=11)y=Math.max(y,dc.position.y+.60);
 if(Math.abs(X)<=20&&Z>=7.5&&Z<=20.5)y=Math.max(y,dc.position.y+.22);
 if(Math.abs(X)<=4&&Z>=5.75&&Z<=10.25)y=Math.max(y,dc.position.y+.83);
 return y;
}
function visitorHit(x,y){let best=null,dist=18;const v=new T.Vector3();for(const q of visiblePeople){v.set(q.x,q.y+(q.seated?.8:1.05),q.z).project(camera);if(v.z<-1||v.z>1)continue;const d=Math.hypot((v.x+1)*innerWidth/2-x,(1-v.y)*innerHeight/2-y);if(d<dist){best=q;dist=d;}}return best;}
function stopTour(){auto=false;move=null;if(heal&&!heal.hidden)setHeal(false);if(panel)panel.hidden=true;}

function visitors(now,pose){recalc(now);shown=0;visiblePeople=[];let idx=0;const cap=QUAL==='low'?65:QUAL==='mid'?100:145,boat=typeof grow270!=='undefined'?grow270.stats().boat:null;
 for(const r of [...forestRoutes].sort((a,b)=>{const d=r=>Math.min(...r.seg.map(s=>Math.hypot(s.a[0]-controls.target.x,s.a[1]-controls.target.z)));return d(a)-d(b);})){if(!r.len)continue;const a=r.seg[0].a; if(Math.hypot(a[0]-controls.target.x,a[1]-controls.target.z)>185){idx+=r.n;continue;}
 for(let i=0;i<r.n&&shown<cap;i++){const index=(forestRoutes.indexOf(r)*37+i)%150,person=growSocial273.identity(people[index],"park@"+r.seg[0].a.map(Math.round).join(",")+"#"+i,"공원 산책로");const pace=i%5===0?2.5:1.35+(i%4)*.17,period=r.len/pace,clock=(i/r.n*(r.open?period*2+4:period)+now*.001)%(r.open?period*2+4:period);let offset=clock*pace,reverse=false,moving=true;if(r.open){if(clock<period)offset=clock*pace;else if(clock<period+2){offset=r.len;moving=false;}else if(clock<period*2+2){offset=r.len-(clock-period-2)*pace;reverse=true;}else{offset=0;reverse=true;moving=false;}}
 const seg=r.seg.find(s=>offset<s.start+s.l)||r.seg.at(-1),u=Math.max(0,Math.min(1,(offset-seg.start)/seg.l)),dx=(seg.b[0]-seg.a[0])/seg.l,dz=(seg.b[1]-seg.a[1])/seg.l;const lane=(i%2?.33:-.33);
 const x=seg.a[0]+dx*u*seg.l-dz*lane,z=seg.a[1]+dz*u*seg.l+dx*lane,y=r.yfn(x,z);
 if(!Number.isFinite(y)||Math.hypot(x-controls.target.x,z-controls.target.z)>125||(isWater(x,z)&&!Number.isFinite(growWaterfront267.walkHeight(x,z)))||roads.has(key(...cellOf(x,z))))continue;
 const id=forestRoutes.indexOf(r)+':'+i,heading=Math.atan2(dx*(reverse?-1:1),dz*(reverse?-1:1)),old=headings.get(id);let angle=heading;if(old){const dif=Math.atan2(Math.sin(heading-old.a),Math.cos(heading-old.a));angle=old.a+dif*Math.min(1,(now-old.t)*.008);}headings.set(id,{a:angle,t:now});const wave=boat&&i%7===0&&Math.hypot(x-boat.x,z-boat.z)<13&&((now*.001+i)%9)<1.8;quat.setFromAxisAngle(up,wave?Math.atan2(boat.x-x,boat.z-z):angle);const sc=person.age<18?.51:.70;mat.compose(vec.set(x,y+.018,z),quat,scale.set(sc,sc,sc));pose(person,wave?4+Math.sin(now*.012)*.4:moving?Math.sin(now*.009*pace+i)*.64:0,mat);visiblePeople.push({person,x,y,z,seated:false,status:wave?'보트에 인사해요':moving?'산책 중이에요':'잠시 쉬어요'});if(person.dog&&u>.15&&u<.85){const x2=x-dx*.52-dz*.22,z2=z-dz*.52+dx*.22,y2=r.yfn(x2,z2);if(Number.isFinite(y2)&&!roads.has(key(...cellOf(x2,z2)))&&!isWater(x2,z2))dogAt(person,x2,y2,z2,Math.atan2(dx,dz),now*.001);}shown++;
 }}
 if(Math.hypot(dX-controls.target.x,dZ-controls.target.z)<105){let i=0;for(const X of [-8.1,8.1])for(const Z of [10,19])for(const dx of [-.39,.39]){const person=growSocial273.identity(people[150+i],"govbench#"+i++,"도청 광장"),x=dX+X+dx,z=dZ+Z,y=dc.position.y+.35;const sc=.61;quat.identity();mat.compose(vec.set(x,y,z),quat,scale.set(sc,sc,sc));pose(person,3,mat);visiblePeople.push({person,x,y,z,seated:true});shown++;}}
}
let snowMode=false;let panel,heal,auto=false,move=null,autoAt=0,autoIndex=0,record=null,chunks=[],oldEdge=true,oldSpeed=1;
function targets(){const fs=pos(find('millenniumForest')),station=pos(built.find(o=>o.k==='railStation'))||{x:dX-48,z:dZ-65};const mall=pos(find('department'));
 return [['도청 광장',{x:dX,z:dZ+10},45],['천년숲',fs,45],['호민지 산책로',{x:-42,z:151},66],['놀이공원',locs.amuse||pos(find('ferrisPark')),55],['한옥마을',locs.hanok||pos(find('hanokSquare'))||pos(find('hanok')),46],['전원마을',locs.rural||pos(find('farmland')),55],['상업 중심지',mall,55],['기차역',station,65],['검무산 전망',{x:dX,z:dZ-35},155],growHeritage274.target()].filter(a=>a&&a[1]);}
function go(i){const t=targets()[i];if(!t)return;follow=false;bFollow.classList.remove('on');watch=null;tour=false;bTour.classList.remove('on');closeInfo();const p=t[1],y=groundAt(p.x,p.z),s=t[2];
 const target=new T.Vector3(p.x,y+3,p.z);const cam=t[0]==='검무산 전망'?new T.Vector3(dX-10,Math.max(groundAt(dX-10,dZ-135)+18,y+70),dZ-135):new T.Vector3(p.x+s*.22,y+s*.60,p.z+s*.83);
 if(t[0]==='한옥마을')cam.set(p.x-10,y+39,p.z-29);
 if(t[0]==='검무산 전망')target.set(dX+22,groundAt(dX,dZ)+8,dZ+62);
 move={a:controls.target.clone(),b:camera.position.clone(),target,cam,t:0};}
function tick(dt,now){if(camera.position.distanceToSquared(dc.position)<230*230){jets.visible=true;for(let i=0;i<32;i++){const a=i*Math.PI*2/8,u=((now*.0007+i*.13)%1),r=u*1.75;temp.position.set(dX+Math.cos(a)*r,dc.position.y+.68+Math.sin(u*Math.PI)*1.35,dZ+15+Math.sin(a)*r);temp.updateMatrix();jets.setMatrixAt(i,temp.matrix);}jets.instanceMatrix.needsUpdate=true;}else jets.visible=false;
 if(move){move.t=Math.min(1,move.t+dt*.65);const f=move.t*move.t*(3-2*move.t);controls.target.lerpVectors(move.a,move.target,f);camera.position.lerpVectors(move.b,move.cam,f);if(move.t===1)move=null;}
 if(auto&&now>autoAt){autoAt=now+12000;go(autoIndex++%targets().length);}}
function file(blob,name){if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function photo(){try{FX.render();canvas.toBlob(b=>file(b,'GROW_'+Date.now()+'.png'),'image/png');}catch(e){toast('사진을 저장할 수 없어요');}}
function video(btn){if(record){record.stop();return;}try{const stream=canvas.captureStream(24);const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp8')?'video/webm;codecs=vp8':'video/webm';record=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3500000});chunks=[];record.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};record.onstop=()=>{file(new Blob(chunks,{type:'video/webm'}),'GROW_'+Date.now()+'.webm');stream.getTracks().forEach(t=>t.stop());record=null;btn.textContent='녹화';};record.start(250);btn.textContent='녹화 중지';}catch(e){toast('이 브라우저에서는 녹화를 지원하지 않아요');}}
function setHeal(v){document.body.classList.toggle('grow-healing268',v);heal.hidden=!v;panel.hidden=true;if(v){oldEdge=EDGE_ON;oldSpeed=speed;EDGE_ON=false;follow=false;bFollow.classList.remove('on');}else{EDGE_ON=oldEdge;speed=oldSpeed;document.querySelectorAll('#speed button').forEach(b=>b.classList.toggle('on',+b.dataset.s===speed));snowMode=false;if(record)record.stop();}}
function ui(){const style=document.createElement('style');style.textContent=`#grow268panel,#grow268heal{position:fixed;z-index:9999;background:#faf4e5;color:#324a42;border:1px solid #cbbd9c;border-radius:14px;box-shadow:0 5px 20px #0003;padding:12px;font:600 14px system-ui}#grow268panel{top:76px;right:14px;width:210px;max-height:80vh;overflow:auto}#grow268panel button,#grow268heal button{background:#fffaf0;border:1px solid #d4c7a8;color:#334d44;padding:8px 11px;border-radius:8px;margin:3px;cursor:pointer}#grow268panel button{width:calc(100% - 6px);text-align:left}#grow268heal{bottom:14px;left:50%;transform:translateX(-50%);white-space:nowrap}body.grow-night #top #bTour,body.grow-night #top #bFollow,body.grow-night #top #growMore{color:#fff7e8!important}body.grow-healing268 > :not(canvas):not(#grow268heal):not(script):not(style){visibility:hidden!important}body.grow-healing268 #grow268heal{visibility:visible!important}#grow268panel[hidden],#grow268heal[hidden]{display:none!important}`;document.head.append(style);
 panel=document.createElement('div');panel.id='grow268panel';panel.hidden=true;document.body.append(panel);
 heal=document.createElement('div');heal.id='grow268heal';heal.hidden=true;document.body.append(heal);
 const button=(parent,name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;parent.append(b);return b;};
 function refresh(){panel.replaceChildren();const title=document.createElement('strong');title.textContent='도시 둘러보기';panel.append(title);targets().forEach(([name],i)=>button(panel,name,()=>{auto=false;go(i);panel.hidden=true;}));button(panel,auto?'자동 여행 중지':'자동 여행',()=>{auto=!auto;autoAt=0;refresh();panel.hidden=true;});button(panel,'힐링 · 촬영 모드',()=>setHeal(true));button(panel,'닫기',()=>panel.hidden=true);}
 document.getElementById('top').insertBefore(bTour,document.getElementById('growMore'));bTour.style.display='';bTour.textContent='도시 둘러보기';bTour.onclick=()=>{refresh();panel.hidden=!panel.hidden;};
 const time=h=>{gameMin=Math.floor(gameMin/1440)*1440+h*60;speed=0;document.querySelectorAll('#speed button').forEach(b=>b.classList.toggle('on',b.dataset.s==='0'));};
 button(heal,'낮',()=>time(11));button(heal,'노을',()=>time(18));button(heal,'밤',()=>time(22));button(heal,'눈',()=>{snowMode=!snowMode;});button(heal,'사진',photo);const rb=button(heal,'녹화',()=>video(rb));button(heal,'나가기',()=>setHeal(false));
 canvas.addEventListener('pointerdown',()=>{move=null;auto=false;});addEventListener('keydown',e=>{if(e.key==='Escape'){if(!heal.hidden){setHeal(false);return;}panel.hidden=true;auto=false;move=null;}if(/^(Key[WASD]|Arrow)/.test(e.code)){move=null;auto=false;}});
 }
return {init,ui,tick,light,visitors,surface,visitorHit,peopleVisible:()=>visiblePeople,stopTour,snow:()=>snowMode,stats:()=>({report,locs,shown,paths:forestRoutes.length,visitors:forestRoutes.reduce((s,r)=>s+r.n,0)}),targets,go};
})();
