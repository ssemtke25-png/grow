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
function path(g,a,c,w=.9){const dx=c[0]-a[0],dz=c[1]-a[1],q=b(g,'#d7c19d',(a[0]+c[0])/2,.16,(a[1]+c[1])/2,w,.12,Math.hypot(dx,dz)+.06);q.rotation.y=Math.atan2(dx,dz);}
function sign(g,str,x,y,z,w){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.fillStyle='#52696a';c.fillRect(0,0,256,64);c.strokeStyle='#f6d8a4';c.lineWidth=4;c.strokeRect(3,3,250,58);c.fillStyle='#fff1d5';c.font='bold 27px "Malgun Gothic", "맑은 고딕", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,128,33,232);const t=new T.CanvasTexture(cv);const q=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:t}));q.position.set(x,y,z);g.add(q);b(g,'#52696a',x,y,z-.075,w+.06,w/4+.06,.13);}   // 판을 덧대 옆·뒤에서도 간판으로 보임 (2.7.7)
function model(k){if(cache.has(k))return cache.get(k).clone(true);const g=new T.Group(),w=B[k].w*CS,d=B[k].d*CS;
if(k==='hanokCafe'||k==='hanokGuest'){const house=getModel(MAKE.hanok0?'hanok0':'hanok');g.add(house);sign(g,k==='hanokCafe'?'달빛 찻집':'한옥 스테이',0,1.86,d/2-.2,1.5);for(const x of [-.92,.92]){b(g,'#7a5a3e',x,1.05,d/2-.28,.13,2.1,.13);}b(g,'#7a5a3e',0,2.12,d/2-.28,2.25,.13,.17);b(g,'#454b61',0,2.24,d/2-.28,2.45,.12,.42);   // 대문 : 기둥·지붕에 간판을 닮
 for(const x of [-1.42,1.42]){b(g,'#7a5a3e',x,1.02,d/2-.27,.06,.42,.06);b(g,'#5d4632',x,1.24,d/2-.27,.26,.05,.26);ball(g,glow,x,1.38,d/2-.27,.13,.17,.13);b(g,'#5d4632',x,1.56,d/2-.27,.24,.05,.24);}}
else if(k==='shoreCafe'||k==='candyShop'){b(g,'#e5d4b4',0,.10,0,w-.12,.20,d-.12);b(g,'#fff0d7',0,1.25,-.5,w-1.2,2.05,d-2);b(g,k==='shoreCafe'?'#70a2a2':'#efb5b4',0,2.40,-.5,w-1,.36,d-1.7);b(g,win,0,1.36,d/2-1.46,w-1.65,1.24,.035);sign(g,k==='shoreCafe'?'물빛 카페':'솜사탕',0,2.41,d/2-1.19,w-1.5);for(const x of [-w/3,w/3]){disc(g,'#bc8c65',x,.47,d/2-.65,.37,.14);disc(g,'#6a7976',x,.25,d/2-.65,.07,.42);}if(k==='candyShop'){ball(g,'#f4b0ce',0,2.94,-.5,.65,.59,.65);ball(g,'#ffe1ad',.37,2.95,-.55,.42,.47,.42);}}
else{b(g,'#8eac70',0,.08,0,w-.1,.16,d-.1);disc(g,'#d7c19d',0,.165,0,1.6,.17);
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
for(const x of [-10,10])for(const z of [10,19]){const y0=z===10&&!(MINI_ON&&DC)?.60:.22;lamp(plaza,x,z,y0);const bench=new T.Group();bench.position.y=y0;plaza.add(bench);seat(bench,x*.81,z);}
waterM.map=growGlowTex;mergeModel(plaza);
const jets=new T.InstancedMesh(new T.SphereGeometry(.105,6,5),new T.MeshBasicMaterial({color:'#b9e8ef',transparent:true,opacity:.8}),32);jets.frustumCulled=false;root.add(jets);
const temp=new T.Object3D();
const locs={},report={};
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
 const r=addStroke(i?'cobble':'slab',st,{name:'한옥마을 '+(i+1)+'길',noJoin:true});if(r?.added)n++;}
 if(n)rebuildRoads();return n;}
const find=k=>built.find(o=>o.k===k);
function pos(o){return o?{x:o.g.position.x,z:o.g.position.z}:null;}
function remove(o){removeBuilt(o);scene.remove(o.g);}
function init(){if(!DEMO_DC)return;LOADING=true;try{
 // 3.1 : 구역 나누기 — 도심에 끼워 넣던 한옥 동네를 없애고, 한옥은 모두 동남쪽 문화유산 마을(무량수전·석가탑·다보탑·첨성대 곁)에 원래대로 둠
 if(MINI_ON){const mu=pos(find('muryang')),c=mu?{x:mu.x-14,z:mu.z-14}:{x:37,z:140},L=built.filter(o=>o.k==='hanok');locs.hanok=c;
  const sq=place('hanokSquare',c.x,c.z,12,true,true),tea=place('hanokCafe',c.x+8,c.z+6,14,true,true),guest=place('hanokGuest',c.x-10,c.z+8,14,true,true);report.hanok={homes:L.length,tea:!!tea,guest:!!guest,square:!!sq};}
 else{const fan=addFan();const hx=fan?31:dX+60,hz=fan?52:dZ+9;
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
 report.hanok={fan,opened,homes:newHomes.length,oldRemoved:newHomes.length>=10?old.length:0,tea:!!tea,guest:!!guest,square:!!square};}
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
function surface(x,z){const X=x-dX,Z=z-dZ;let y=-Infinity;
 if(Math.hypot(X,Z-3)<=26)y=dc.position.y-.05;
 const N=typeof MINI300!=='undefined'&&MINI300&&MINI300.gov;if(N&&Math.abs(X)<=N.x&&Z>=N.z0&&Z<=N.z1)y=Math.max(y,dc.position.y+N.y);
 if(!N&&Math.abs(X)<=21.5&&Math.abs(Z)<=11)y=Math.max(y,dc.position.y+.60);
 if(Math.abs(X)<=20&&Z>=7.5&&Z<=20.5)y=Math.max(y,dc.position.y+.22);
 if(!N&&Math.abs(X)<=4&&Z>=5.75&&Z<=10.25)y=Math.max(y,dc.position.y+.83);
 return y;
}
function visitorHit(x,y){let best=null,dist=18;const v=new T.Vector3();for(const q of growStroll278.seen()){v.set(q.x,q.y+(q.seated?.8:1.05),q.z).project(camera);if(v.z<-1||v.z>1)continue;const d=Math.hypot((v.x+1)*innerWidth/2-x,(1-v.y)*innerHeight/2-y);if(d<dist){best=q;dist=d;}}return best;}
function stopTour(){auto=false;move=null;if(heal&&!heal.hidden)setHeal(false);if(panel)panel.hidden=true;}

let snowMode=false;let panel,heal,auto=false,move=null,autoAt=0,autoIndex=0,record=null,chunks=[],oldEdge=true,oldSpeed=1;
// 2.9.1 : 길과 시설 둘러보기 — 굴 · 굽은 길 · 다리 · 큰 교차로 · 회전교차로 · 새로 고친 건물 (지금 마을에서 가장 볼만한 곳을 찾음)
let stops=null,stopKey='';
// 건물을 보기 좋은 자리 : 앞쪽에서 옆으로 조금씩 돌려 보며 다른 건물에 가장 안 가리는 곳
const topOf={},heightOf=o=>topOf[o.k]||(topOf[o.k]=(()=>{const x=o.chunked?getModel(o.k):o.g,b=new T.Box3().setFromObject(x);return Math.max(1,b.max.y-(o.chunked?0:o.g.position.y));})());
let railP=null;const railBy=(x,z,r)=>{if(!railP){railP=[];for(const t of Rail257.trains())for(let u=0,n=Math.ceil(t.L/5);u<=n;u++){const p=t.path.getPointAt(Math.min(1,u/n));railP.push([p.x,p.z,p.y]);}}for(const p of railP)if(Math.abs(p[0]-x)<r&&Math.abs(p[1]-z)<r)return p[2];return null;};   // 철길 가까이인지
function bestView(b,a0,d){const p=b.g.position,W=B[b.k].w*.8,top=Math.max(3,Math.min(9,heightOf(b)*.55)),fx=Math.sin(a0),fz=Math.cos(a0),P=[[0,1.5],[0,top],[-W,2.5],[W,2.5]].map(([s,y])=>[p.x+fz*s,p.y+y,p.z-fx*s]);let best=null;
 for(const e of[1,1.3])for(const h of[.5,.75,1.05,1.5])for(const t of[.28,-.28,0,.6,-.6,.95,-.95]){const D=d*e,a=a0+t,cx1=p.x+Math.sin(a)*D,cz1=p.z+Math.cos(a)*D,cy=p.y+3+D*h;let hit=0;
  for(const q of P)for(let s=.1;s<=1.001;s+=.06){const x=q[0]+(cx1-q[0])*s,z=q[2]+(cz1-q[2])*s,y=q[1]+(cy-q[1])*s,o=occ.get(key(...cellOf(x,z)));if(o&&o!==b&&!B[o.k].deco&&o.g.position.y+heightOf(o)>y-.6)hit+=s>.85?3:1;const ry=railBy(x,z,3.6);if(ry!==null&&y<ry+1)hit+=2;}
  const v=hit*4+Math.abs(t)*3+h*5+e*2;if(!best||v<best.v)best={v,hit,o:[Math.sin(a)*D,3+D*h,Math.cos(a)*D]};if(!hit&&h<.6&&Math.abs(t)<.3&&e===1)return best;}
 return best;}
function roadStops(){const k=roads.size+'|'+built.length+'|'+Object.keys(RR).length;if(stops&&stopKey===k)return stops;stopKey=k;const o=[],hy=Math.hypot,cell=q=>roads.get(key(...cellOf(q.x+.01,q.z+.01))),far=(x,z)=>hy(x-dX,z-dZ);
 try{let tn=null,br=null,cv=null;for(const L of RD.lines){if(L.ring)continue;let a=null,c=null;for(let s=0;s<=L.len+1;s++){const q=RD.at(L,Math.min(s,L.len)),r=s>L.len?null:cell(q),own=r&&r.id===L.id;if(own&&r.tn){if(a===null)a=s;}else if(a!==null){const l=s-a,m=RD.at(L,(a+s)/2);if(l>5&&(!tn||l-far(m.x,m.z)*.05>tn.v))tn={L,a,b:s,v:l-far(m.x,m.z)*.05};a=null;}if(own&&r.br){if(c===null)c=s;}else if(c!==null){const l=s-c,m=RD.at(L,(c+s)/2);let wet=0;for(let u=.1;u<1;u+=.1){const w=RD.at(L,c+l*u);for(const e of[-11,11])if(isWater(w.x-w.tz*e,w.z+w.tx*e))wet++;}const v=l*(wet/18)-far(m.x,m.z)*.02;if(l>14&&(!br||v>br.v))br={L,a:c,b:s,v};c=null;}}
   for(let s=0;s+96<=L.len;s+=10){let t=0,p=RD.at(L,s),bad=false;for(let u=4;u<=96;u+=4){const q=RD.at(L,s+u),r=cell(q);if(r&&(r.tn||r.br))bad=true;const w=Math.abs(Math.atan2(p.tx*q.tz-p.tz*q.tx,p.tx*q.tx+p.tz*q.tz));if(w>.34)bad=true;t+=w;p=q;}const m=RD.at(L,s+48),v=t-far(m.x,m.z)*.0005;if(!bad&&t>.7&&(!cv||v>cv.v))cv={m,v};}}
  if(tn){const E=[[tn.a,-1],[tn.b,1]].map(([s,d])=>({q:RD.at(tn.L,Math.max(0,Math.min(tn.L.len,s))),d})).sort((a,b)=>far(a.q.x,a.q.z)-far(b.q.x,b.q.z))[0],x=E.q.tx*E.d,z=E.q.tz*E.d;o.push(['터널',{x:E.q.x+x*4,z:E.q.z+z*4,y:RD.H(E.q.x+x*5,E.q.z+z*5)},26,[x*24-z*8,11,z*24+x*8]]);}
  if(br){const q=RD.at(br.L,(br.a+br.b)/2),d=Math.min(62,24+(br.b-br.a)*.5);o.push(['큰 다리',{x:q.x,z:q.z},40,[-q.tz*d+q.tx*14,d*.46,q.tx*d+q.tz*14]]);}
  if(cv){const m=cv.m,k=far(m.x-m.tz*20,m.z+m.tx*20)>far(m.x+m.tz*20,m.z-m.tx*20)?1:-1;o.push(['굽은 길',m,40,[-m.tz*46*k+m.tx*16,46,m.tx*46*k+m.tz*16]]);}
  let J=null;for(const j of RD.joints){if(j.ring||j.V.reduce((a,v)=>a+(v.s0>1.5)+(v.s1<v.L.len-1.5),0)<4)continue;const w=j.V.reduce((a,v)=>a+v.L.hw,0),q=RD.at(j.V[0].L,j.V[0].s0),v=w-far(q.x,q.z)*.008;if(railBy(q.x,q.z,20)!==null)continue;if(!J||v>J.v)J={v,V:j.V};}if(J){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of J.V)for(const s of[v.s0,v.s1]){const q=RD.at(v.L,s);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);}o.push(['큰 교차로',{x:(x0+x1)/2,z:(z0+z1)/2},34,[9,27,24]]);}
  for(const R of Object.values(RR)){const c=CV(R).find(q=>q.ring);if(c){o.push(['회전교차로',{x:c.ring[0],z:c.ring[1]},34,[8,24,24]]);break;}}}catch(e){console.warn('길 둘러보기',e);}
 for(const[n,ks]of[['학교',['high','middle','elem']],['한옥호텔',['hotel']],['대형마트',['hmart']],['시외버스터미널',['terminal']],['종합병원',['hospital']]]){let b=null;for(const q of built){if(!ks.includes(q.k))continue;const f=FRONT[q.rot],w=Math.max(B[q.k].w,B[q.k].d)*1.5,s=bestView(q,Math.atan2(f[0],f[1]),w+16),v=s.v+ks.indexOf(q.k)*4;if(!b||v<b.v)b={q,v,o:s.o};}if(b)o.push([n,{x:b.q.g.position.x,z:b.q.g.position.z},30,b.o]);}
 return stops=o;}
// 같은 종류가 가장 많이 모인 곳의 가운데
function crowd(ks,r=30){const A=built.filter(o=>ks.includes(o.k)).map(o=>o.g.position);let b=null;for(const p of A){let n=0,x=0,z=0;for(const q of A)if(Math.hypot(p.x-q.x,p.z-q.z)<r){n++;x+=q.x;z+=q.z;}if(!b||n>b.n)b={n,x:x/n,z:z/n};}return b&&{x:b.x,z:b.z};}
function targets(){const fs=pos(find('millenniumForest')),station=pos(built.find(o=>o.k==='cityStation'))||pos(built.find(o=>o.k==='railStation'))||(DEMO_DC?{x:dX-48,z:dZ-65}:null);const mall=pos(find('department'));
 return [[HN+' 광장',{x:dX,z:dZ+10},45],['천년숲',fs,45],['호민지 산책로',DEMO_DC?{x:-42,z:151}:null,66],['놀이공원',locs.amuse||pos(find('ferrisPark')),55],[MINI_ON&&DEMO_DC?'문화유산 마을':'한옥마을',locs.hanok||crowd(['heritageHouse','heritageChoga','heritageSchool','heritagePavilion','heritageInn','heritageCoffee','hanok','hanokGuest','hanokCafe'])||pos(find('hanokSquare')),46],['전원마을',locs.rural||crowd(['farmland','paddy','orchard','greenhouse','coop','dairy','apiary','pigpen','sheepfold','goatpen','duckpen','farmshop']),55],['상업 중심지',mall,55],['기차역',station,65],[DC?'검무산 전망':'동네 전망',{x:dX,z:dZ-35},155],growHeritage274.target()].filter(a=>a&&a[1]).concat(roadStops());}
function go(i){const t=targets()[i];if(!t)return;follow=false;bFollow.classList.remove('on');watch=null;tour=false;bTour.classList.remove('on');closeInfo();const p=t[1],y=p.y!=null?p.y:groundAt(p.x,p.z),s=t[2];
 const target=new T.Vector3(p.x,y+3,p.z);const cam=/전망$/.test(t[0])?new T.Vector3(dX-10,Math.max(groundAt(dX-10,dZ-135)+18,y+70),dZ-135):new T.Vector3(p.x+s*.22,y+s*.60,p.z+s*.83);
 if(t[3]){cam.set(p.x+t[3][0],y+t[3][1],p.z+t[3][2]);cam.y=Math.max(cam.y,groundAt(cam.x,cam.z)+5);target.y=y+(t[0]==='터널'?1.6:2);}
 if(t[0]==='한옥마을')cam.set(p.x-10,y+39,p.z-29);
 if(/전망$/.test(t[0]))target.set(dX+22,groundAt(dX,dZ)+8,dZ+62);
 move={a:controls.target.clone(),b:camera.position.clone(),target,cam,t:0};}
function tick(dt,now){if(camera.position.distanceToSquared(dc.position)<230*230){jets.visible=true;for(let i=0;i<32;i++){const a=i*Math.PI*2/8,u=((now*.0007+i*.13)%1),r=u*1.75;temp.position.set(dX+Math.cos(a)*r,dc.position.y+.68+Math.sin(u*Math.PI)*1.35,dZ+15+Math.sin(a)*r);temp.updateMatrix();jets.setMatrixAt(i,temp.matrix);}jets.instanceMatrix.needsUpdate=true;}else jets.visible=false;
 if(move){move.t=Math.min(1,move.t+dt*.65);const f=move.t*move.t*(3-2*move.t);controls.target.lerpVectors(move.a,move.target,f);camera.position.lerpVectors(move.b,move.cam,f);if(move.t===1)move=null;}
 if(auto&&now>autoAt){autoAt=now+12000;go(autoIndex++%targets().length);}}
function file(blob,name){if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function photo(){try{FX.render();canvas.toBlob(b=>file(b,'GROW_'+Date.now()+'.png'),'image/png');}catch(e){toast('사진을 저장할 수 없어요');}}
function video(btn){if(record){record.stop();return;}try{const stream=canvas.captureStream(24);const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp8')?'video/webm;codecs=vp8':'video/webm';record=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3500000});chunks=[];record.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};record.onstop=()=>{file(new Blob(chunks,{type:'video/webm'}),'GROW_'+Date.now()+'.webm');stream.getTracks().forEach(t=>t.stop());record=null;btn.textContent='녹화';};record.start(250);btn.textContent='녹화 중지';}catch(e){toast('이 브라우저에서는 녹화를 지원하지 않아요');}}
function setHeal(v){document.body.classList.toggle('grow-healing268',v);heal.hidden=!v;panel.hidden=true;if(v){oldEdge=EDGE_ON;oldSpeed=speed;EDGE_ON=false;follow=false;bFollow.classList.remove('on');}else{EDGE_ON=oldEdge;speed=oldSpeed;document.querySelectorAll('#speed button').forEach(b=>b.classList.toggle('on',+b.dataset.s===speed));snowMode=false;if(record)record.stop();}}
function ui(){const style=document.createElement('style');style.textContent=`#grow268panel,#grow268heal{position:fixed;z-index:9999;background:#faf4e5;color:#324a42;border:1px solid #cbbd9c;border-radius:14px;box-shadow:0 5px 20px #0003;padding:12px;font:600 14px system-ui}#grow268panel{top:76px;right:14px;width:min(348px,calc(100vw - 28px));box-sizing:border-box;max-height:80vh;overflow:auto;display:grid;grid-template-columns:1fr 1fr}#grow268panel strong{grid-column:1/-1;margin:8px 4px 4px;font:19px Jua,JuaFull,sans-serif;font-weight:400}#grow268panel strong:first-child{margin-top:0}#grow268panel button,#grow268heal button{background:#fffaf0;border:1px solid #d4c7a8;color:#334d44;padding:8px 11px;border-radius:8px;margin:3px;cursor:pointer}#grow268panel button{width:calc(100% - 6px);text-align:left}#grow268heal{bottom:14px;left:50%;transform:translateX(-50%);white-space:nowrap}body.grow-night #top #bTour,body.grow-night #top #bFollow,body.grow-night #top #growMore{color:#fff7e8!important}body.grow-healing268 > :not(canvas):not(#grow268heal):not(script):not(style){visibility:hidden!important}body.grow-healing268 #grow268heal{visibility:visible!important}#grow268panel[hidden],#grow268heal[hidden]{display:none!important}`;document.head.append(style);
 panel=document.createElement('div');panel.id='grow268panel';panel.hidden=true;document.body.append(panel);
 heal=document.createElement('div');heal.id='grow268heal';heal.hidden=true;document.body.append(heal);
 const button=(parent,name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;parent.append(b);return b;};
 function refresh(){panel.replaceChildren();const title=document.createElement('strong');title.textContent='도시 둘러보기';panel.append(title);const L=targets(),n=L.length-roadStops().length;L.forEach(([name],i)=>{if(i===n){const h=document.createElement('strong');h.textContent='길과 시설';panel.append(h);}button(panel,name,()=>{auto=false;go(i);panel.hidden=true;});});{const h=document.createElement('strong');h.textContent='보는 법';panel.append(h);}button(panel,auto?'자동 여행 중지':'자동 여행',()=>{auto=!auto;autoAt=0;refresh();panel.hidden=true;});button(panel,'힐링 · 촬영 모드',()=>setHeal(true));button(panel,'닫기',()=>panel.hidden=true);}
 document.getElementById('top').insertBefore(bTour,document.getElementById('growMore'));bTour.style.display='';bTour.textContent='도시 둘러보기';bTour.onclick=()=>{refresh();panel.hidden=!panel.hidden;};
 const time=h=>{gameMin=Math.floor(gameMin/1440)*1440+h*60;speed=0;document.querySelectorAll('#speed button').forEach(b=>b.classList.toggle('on',b.dataset.s==='0'));};
 button(heal,'낮',()=>time(11));button(heal,'노을',()=>time(18));button(heal,'밤',()=>time(22));button(heal,'눈',()=>{snowMode=!snowMode;});button(heal,'사진',photo);const rb=button(heal,'녹화',()=>video(rb));button(heal,'나가기',()=>setHeal(false));
 canvas.addEventListener('pointerdown',()=>{move=null;auto=false;});addEventListener('keydown',e=>{if(e.key==='Escape'){if(!heal.hidden){setHeal(false);return;}panel.hidden=true;auto=false;move=null;}if(/^(Key[WASD]|Arrow)/.test(e.code)){move=null;auto=false;}});
 }
return {init,ui,tick,light,surface,visitorHit,peopleVisible:()=>growStroll278.seen(),stopTour,snow:()=>snowMode,stats:()=>({report,locs,...growStroll278.stats()}),targets,go};
})();
