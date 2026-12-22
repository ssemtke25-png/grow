// GROW 2.7.4 – original Korean traditional district; usual construction/save pipeline.
const growHeritage274=(()=>{
 const T=THREE,C={roof:'#454b61',ridge:'#576075',wood:'#855637',beam:'#65442f',cream:'#f2e1c4',stone:'#c7b8a1',tile:'#dfcbae',green:'#96ad76'};
 const defs={
 heritageChoga:{cat:'home',n:'전통 초가집',ic:'🏡',w:4,d:4,pop:4},
 heritageHouse:{cat:'home',n:'기와 한옥',ic:'🏯',w:4,d:4,pop:5},
 heritageCoffee:{cat:'shop',n:'한옥 카페',ic:'☕',w:4,d:4,job:5,svc:4},
 heritageBread:{cat:'shop',n:'한옥 빵집',ic:'🥐',w:4,d:4,job:4,svc:4},
 heritageFood:{cat:'shop',n:'전통 음식점',ic:'🍲',w:4,d:4,job:5,svc:4},
 heritageTea:{cat:'shop',n:'전통 찻집',ic:'🍵',w:4,d:4,job:4,svc:4},
 heritageBook:{cat:'shop',n:'한옥 책방',ic:'📖',w:4,d:4,job:3,svc:4},
 heritageDress:{cat:'shop',n:'한복 대여점',ic:'👘',w:4,d:4,job:4,svc:4},
 heritageClay:{cat:'shop',n:'도자기 공방',ic:'🏺',w:4,d:4,job:4,svc:4},
 heritageInn:{cat:'shop',n:'한옥 숙박시설',ic:'🏮',w:4,d:4,job:5,svc:5},
 heritageSchool:{cat:'edu',n:'서원',ic:'🏛️',w:4,d:4,job:3,svc:6,info:'전통 교육시설을 모티브로 한 문화체험 공간'},
 heritagePavilion:{cat:'fun',n:'전통 정자',ic:'🏯',w:4,d:4,svc:8,noPlate:1},
 heritageWalk:{cat:'fun',n:'전통 돌길',ic:'▦',w:3,d:3,noPlate:1,deco:1,info:'보행자 전용 · 3×3칸'},
 heritageWall:{cat:'fun',n:'기와 돌담',ic:'🧱',w:2,d:1,noPlate:1,deco:1}
 };
 for(const [k,v] of Object.entries(defs)){v.lv=0;v.also='heritage';Object.assign(B,{[k]:v});if(v.svc)SVC_KIND[k]='쉼터';}
 const cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,10,7),cyl=new T.CylinderGeometry(1,1,1,12),tube=new T.CylinderGeometry(1,1,1,6),cache=new Map(),lampMat=growGlowMaterial('#ffe0a0','window');
 const mesh=(g,geo,c,x,y,z,w=1,h=1,d=1)=>{const m=new T.Mesh(geo,typeof c==='string'?M(c):c);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m};
 const box=(g,c,x,y,z,w,h,d)=>mesh(g,cube,c,x,y,z,w,h,d),ball=(g,c,x,y,z,w,h,d)=>mesh(g,orb,c,x,y,z,w,h,d),disc=(g,c,x,y,z,r,h)=>mesh(g,cyl,c,x,y,z,r,h,r);
 function rod(g,c,a,b,r){let A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),p=A.addScaledVector(D,.5);const m=mesh(g,tube,c,p.x,p.y,p.z,r,D.length(),r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize());}
 function roof(g,w,d,y,hip=false){const P=[],idx=[],nx=10,nz=10,shape=(u,v)=>y+1.25*Math.pow(1-(hip?Math.max(Math.abs(u),Math.abs(v)):Math.abs(v)),1.5)+.23*Math.pow(Math.abs(u),4)+.12*Math.pow(Math.abs(v),6);
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1,v=j/nz*2-1;P.push(u*w/2,shape(u,v),v*d/2);}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let a=j*(nx+1)+i,b=a+nx+1;idx.push(a,b,a+1,b,b+1,a+1);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(g,geo,C.roof,0,0,0);
 for(const s of [-1,1])for(let i=0;i<nx;i++){let a=i/nx*2-1,b=(i+1)/nx*2-1;rod(g,C.ridge,[a*w/2,shape(a,s),s*d/2],[b*w/2,shape(b,s),s*d/2],.095);rod(g,C.ridge,[s*w/2,shape(s,a),a*d/2],[s*w/2,shape(s,b),b*d/2],.09);}
 if(!hip)for(let i=0;i<nx;i++){let a=i/nx*2-1,b=(i+1)/nx*2-1;rod(g,C.ridge,[a*w/2,shape(a,0)+.07,0],[b*w/2,shape(b,0)+.07,0],.12);}
 // a few broad tile seams. no individual tiled geometry.
 for(let i=1;i<7;i++){let u=i/7*2-1;for(let j=0;j<6;j++){let a=j/6*2-1,b=(j+1)/6*2-1;rod(g,C.ridge,[u*w/2,shape(u,a)+.028,a*d/2],[u*w/2,shape(u,b)+.028,b*d/2],.027);}}
 }
 function jar(g,x,z,s=1){ball(g,'#80573d',x,.37*s,z,.33*s,.39*s,.33*s);disc(g,'#684730',x,.72*s,z,.24*s,.12*s);}
 function plant(g,x,z,c='#e1a6b4'){ball(g,'#82a66b',x,.22,z,.25,.23,.25);ball(g,c,x,.43,z,.13,.13,.13);}
 function table(g,x,z){disc(g,'#a77950',x,.58,z,.40,.12);disc(g,'#8e6b4c',x,.31,z,.09,.53);box(g,'#ac825b',x,.27,z+.60,.39,.12,.38);box(g,'#ac825b',x,.49,z+.78,.4,.42,.08);}
 function lantern(g,x,y,z){box(g,lampMat,x,y,z,.25,.38,.25);box(g,C.wood,x,y+.23,z,.33,.09,.33);box(g,C.wood,x,y-.23,z,.30,.09,.30);}
 function icon(g,k,y){const e=new T.Group();e.position.y=y;e.scale.setScalar(1.3);g.add(e);
  if(k==='heritageCoffee'){disc(e,'#fff1d4',0,.08,0,.77,.12);disc(e,'#f4e6cd',0,.48,0,.58,.76);disc(e,'#8b5732',0,.87,0,.49,.035);mesh(e,new T.TorusGeometry(.29,.09,6,12),'#f4e6cd',.59,.53,0);}
  if(k==='heritageBread'){ball(e,'#e9b05e',0,.42,0,1.05,.55,.60);for(let i=-1;i<=1;i++){const m=box(e,'#c98740',i*.38,.91,0,.10,.035,.57);m.rotation.y=-.24;}}
  if(k==='heritageFood'){disc(e,'#4d4038',0,.38,0,.67,.62);disc(e,'#ab7048',0,.70,0,.59,.04);for(let i=0;i<5;i++)ball(e,['#f3ce70','#78a25a','#d4825e'][i%3],Math.cos(i*1.26)*.33,.73,Math.sin(i*1.26)*.33,.14,.06,.14);}
  if(k==='heritageTea'){ball(e,'#f1e4c3',0,.43,0,.52,.44,.52);disc(e,'#f5e7c3',0,.81,0,.3,.11);ball(e,'#9caf72',0,.91,0,.10,.10,.10);rod(e,'#f1e4c3',[.36,.42,0],[.81,.68,0],.12);mesh(e,new T.TorusGeometry(.3,.08,6,12),'#f1e4c3',-.47,.43,0);}
  if(k==='heritageBook')for(let s of [-1,1]){let m=box(e,'#f9e7b9',s*.38,.23,0,.72,.1,1);m.rotation.z=s*.18;for(let j=0;j<3;j++)box(e,'#c8ab7b',s*.39,.32,-.23+j*.23,.40,.02,.035);}
  if(k==='heritageClay')jar(e,0,0,1.35);
 }
 function model(k){if(cache.has(k))return cache.get(k).clone(true);const g=new T.Group(),w=6.5,d=4.9,zf=d/2;const decor=k==='heritageWalk'||k==='heritageWall';
 if(k==='heritageWalk'){box(g,C.tile,0,.065,0,6,.13,6);for(let i=-2;i<=2;i++){box(g,'#c3b49d',0,.143,i,6,.018,.035);for(let j=-2;j<=2;j++)box(g,'#c3b49d',j+(i%2?.35:0),.143,i+.5,.035,.018,1);}}
 else if(k==='heritageWall'){box(g,'#b4a795',0,.40,0,3.9,.80,.43);for(let i=-1;i<=1;i++)box(g,C.roof,i*1.3,.86,0,1.29,.17,.58);}
 else {box(g,C.tile,0,.14,0,7.9,.28,7.9);
 if(k==='heritagePavilion'){disc(g,C.stone,0,.42,0,3.08,.32);for(let i=0;i<8;i++){let a=(i+.5)*Math.PI/4;disc(g,'#a65341',Math.cos(a)*2.5,1.65,Math.sin(a)*2.5,.16,2.55);}roof(g,7.4,7.4,3.07,true);}
 else if(k==='heritageChoga'){box(g,C.cream,0,1.42,-.35,5.9,2.3,4.6);for(let x of [-2.94,2.94])for(let z of [-2.66,1.96])box(g,C.wood,x,1.42,z,.17,2.3,.17);ball(g,'#c4a16a',0,2.85,-.35,3.5,1.39,2.8);for(let j=-4;j<=4;j++){const a=j/5,rx=3.5*Math.sqrt(1-a*a);for(let u=0;u<8;u++){let t=u*Math.PI/8,tt=(u+1)*Math.PI/8;rod(g,'#ad8c56',[rx*Math.cos(t),2.85+1.40*Math.sin(t)*Math.sqrt(1-a*a),-.35+2.8*a],[rx*Math.cos(tt),2.85+1.40*Math.sin(tt)*Math.sqrt(1-a*a),-.35+2.8*a],.025);}}for(let x of [-1.8,0,1.8]){box(g,C.wood,x,1.52,1.99,.9,1.24,.13);box(g,winM,x,1.53,2.07,.72,1.08,.035);}jar(g,-2.85,2.9);jar(g,-3.35,2.6,.73);for(let i=0;i<4;i++)plant(g,2.2+i*.38,3.13,'#e6cc83');}
 else{
 let z0=-.42;box(g,C.stone,0,.42,z0,w+.3,.26,d+.3);box(g,C.cream,0,1.73,z0,w,2.42,d);
 for(let x of [-w/2,0,w/2])for(let z of [-d/2,d/2])box(g,k==='heritageSchool'?'#a85b43':C.wood,x,1.73,z+z0,.17,2.42,.17);
 for(let s of [-1,1]){box(g,C.wood,0,2.93,z0+s*zf,w+.08,.20,.18);box(g,C.wood,s*w/2,2.93,z0,.18,.20,d+.08);box(g,C.wood,s*w/2,1.78,z0,.11,1.27,1.4);box(g,winM,s*(w/2+.065),1.78,z0,.03,1.08,1.18);for(let q of [-.4,0,.4])box(g,C.wood,s*(w/2+.09),1.78,z0+q,.07,1.10,.06);}
 box(g,C.beam,0,1.48,z0+zf+.036,1.03,1.83,.10);box(g,winM,0,1.53,z0+zf+.103,.72,1.35,.035);
 for(let s of [-1,1]){box(g,C.wood,s*1.94,1.83,z0+zf+.04,1.9,1.32,.11);box(g,winM,s*1.94,1.83,z0+zf+.105,1.72,1.13,.035);for(let i=-1;i<=1;i++)box(g,C.wood,s*1.94+i*.43,1.83,z0+zf+.13,.065,1.13,.07);box(g,C.wood,s*1.94,1.83,z0+zf+.13,1.72,.065,.06)}
 for(let x of [-1.85,1.85]){box(g,C.wood,x,1.84,z0-zf-.04,1.62,1.2,.10);box(g,winM,x,1.84,z0-zf-.10,1.46,1.03,.04);for(const dx of [-.36,0,.36])box(g,C.wood,x+dx,1.84,z0-zf-.13,.06,1.03,.05);}const r=new T.Group();r.position.z=z0;g.add(r);roof(r,w+1,d+1,3.03);
 box(g,C.stone,0,.33,z0+zf+.37,2.1,.19,.7);
 const colors={heritageCoffee:'#bfa478',heritageBread:'#e0ac61',heritageFood:'#b97057',heritageTea:'#779a69',heritageBook:'#a58bb0',heritageDress:'#d29dac',heritageClay:'#7796a3',heritageInn:'#ad8b5e'};
 if(colors[k]){let aw=box(g,colors[k],0,2.55,z0+zf+.42,3.3,.10,.80);aw.rotation.x=.18;for(let s of [-1,1])lantern(g,s*2.83,2.36,z0+zf+.22);icon(r,k,4.31);}
 if(['heritageCoffee','heritageFood','heritageTea'].includes(k))for(let s of [-1,1])table(g,s*2.65,2.85);
 if(k==='heritageDress'){for(let s of [-1,1]){ball(g,s<0?'#d596b1':'#8db2cf',s*2.4,.85,2.83,.29,.58,.20);box(g,'#f4e0b8',s*2.4,1.30,2.83,.49,.24,.22);}}
 if(k==='heritageBook'){for(let s of [-1,1]){box(g,C.wood,s*2.7,.56,2.78,.8,.69,.38);for(let i=0;i<3;i++)box(g,['#d89b71','#aae0bb','#e3cf8b'][i],s*2.7+(i-1)*.23,.88,2.99,.15,.28,.06);}}
 if(['heritageInn','heritageHouse','heritageFood','heritageClay'].includes(k)){jar(g,-3.05,2.8,.78);jar(g,-3.52,2.55,.62);}
 if(k==='heritageSchool')box(g,'#50776c',0,2.95,z0+zf+.17,2.5,.34,.14);
 }
 for(const x of [-3.6,3.6])plant(g,x,3.43); }
 mergeModel(g);g.userData.native222=k;cache.set(k,g);return g.clone(true);}
 for(const k of Object.keys(defs))MAKE[k]=()=>model(k);
 // 2.7.4 existing normal building menu: add a separated collection on the current facilities side rail.
 const heritageKeys=Object.keys(defs);
 const homes=[],tiles=[],report={roads:0,buildings:0,walk:0,skipped:[],origin:{x:-113,z:208}};let route=[],lastRoutes=-1;
 function okStroke(a,b){const st=strokeCells(cellOf(...a),cellOf(...b),1);if(checkStroke(st)||[...st.cells.values()].some(c=>isWater(cx(c.i),cz(c.j))))return false;const x=addStroke('alley',st,{name:b[1]===221?'문화역길':a[1]===b[1]?'한옥문화길':a[0]===-145?'꽃담길':'호민문화길',noJoin:true});if(x.added){report.roads++;return true;}return false;}
 function place(k,x,z,rot,name){const a=anchorFor(k,x,z,rot),q=check(k,...a,rot);if(q.bad){report.skipped.push([k,x,z,q.bad]);return null;}const o=addBuilt(k,...a,rot,false);if(name)grow270.rename(o,name);return o;}
 function init(){if(!DEMO)return;LOADING=true;try{
 // The eastern side of north–south rail, above the southern transfer station, west/south of the lake.
 okStroke([-163,221],[-83,221]);okStroke([-145,221],[-145,195]);okStroke([-145,195],[-83,195]);rebuildRoads();
 const north=[['heritageCoffee','햇살다방'],['heritageBread','고운빵집'],['heritageFood','정다운 밥상'],['heritageTea','솔바람 찻집'],['heritageBook','달빛 책방'],['heritageDress','꽃담 한복']];
 const south=[['heritagePavilion','바람정'],['heritageSchool','솔빛서원'],['heritageChoga','햇살 초가'],['heritageHouse','참나무 기와집'],['heritageClay','흙빛 공방'],['heritageInn','고운재']];
 for(const [row,z,rot] of [[north,200,0],[south,216,2]])row.forEach(([k,n],i)=>{const o=place(k,-138+i*10,z,rot,n);if(o){homes.push(o);report.buildings++;}});
 for(let x=-137;x<=-83;x+=6){const o=place('heritageWalk',x,208,0);if(o){tiles.push(o);report.walk++;}}
 // Add several quieter traditional residences along the west edge, without displacing existing content.
 for(const [k,x,z,n] of [['heritageChoga',-150,200,'들꽃 초가'],['heritageHouse',-150,212,'고요한 한옥']]){const o=place(k,x,z,3,n);if(o){homes.push(o);report.buildings++;}}
 // Road access near lake, on dry ground only; physical paths not allowed over water.
 const wall=place('heritageWall',-150,205,0);okStroke([-83,195],[-83,181]);rebuildRoads();
 }finally{LOADING=false;}}
 function height(x,z){const o=occ.get(key(...cellOf(x,z)));return o?.k==='heritageWalk'?o.g.position.y+o.m.position.y+.15:-Infinity;}
 const mat=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(),up=new T.Vector3(0,1,0);
 function visitors(now,pose){if(now-lastRoutes>3000||lastRoutes<0){lastRoutes=now;const all=built.filter(o=>o.k==='heritageWalk'&&o.t>=1);route=[];const map=new Map(all.map(o=>[o.g.position.x+','+o.g.position.z,o])),used=new Set();
 for(const o of all){if(used.has(o))continue;const x=o.g.position.x,z=o.g.position.z;let dx=6,dz=0;if(!map.has((x+6)+','+z)&&!map.has((x-6)+','+z)){dx=0;dz=6;}let a=x,b=z;while(map.has((a-dx)+','+(b-dz))&&!used.has(map.get((a-dx)+','+(b-dz)))){a-=dx;b-=dz;}let length=0;while(map.has(a+','+b)&&!used.has(map.get(a+','+b))){used.add(map.get(a+','+b));length++;a+=dx;b+=dz;}route.push({x:a-dx*length,z:b-dz*length,dx:dx/6,dz:dz/6,L:Math.max(2,(length-1)*6),count:length});}}
 let budget=QUAL==='low'?12:20;for(const lane of route){if(budget<=0)break;const {x,z,dx,dz,L,count}=lane;if(Math.hypot(x+dx*L/2-controls.target.x,z+dz*L/2-controls.target.z)>105)continue;
 const n=Math.min(budget,Math.max(2,Math.round(count*2)));budget-=n;
 for(let i=0;i<n;i++){let dist=(now*.001*.95+i*(2*L/n))%(2*L),rev=dist>L,along=rev?2*L-dist:dist,offset=rev?.94:-.94,xx=x+dx*along-dz*offset,zz=z+dz*along+dx*offset;const y=height(xx,zz);if(!Number.isFinite(y)||Math.hypot(xx-controls.target.x,zz-controls.target.z)>95)continue;
 const person=growSocial273.identity({age:i%7===0?12:22+i%44,role:'관광객',sc:.7},'heritage274#'+x+','+z+'#'+i,'역사문화마을 산책길');q.setFromAxisAngle(up,Math.atan2(dx,dz)+(rev?Math.PI:0));const size=i%7===0?.52:.68;mat.compose(v.set(xx,y+.018,zz),q,sc.setScalar(size));pose(person,Math.sin(now*.008+i)*.62,mat);}}
 }
 function target(){return DEMO&&homes.some(o=>built.includes(o))?['역사문화마을',report.origin,56]:null;}
 return {init,visitors,height,target,stats:()=>({...report,active:homes.filter(o=>built.includes(o)).length}),keys:heritageKeys};
})();
