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
 // 2.7.7 : 막대를 하나씩 잇던 것 → 한 줄로 이은 관(pipe)·기와 줄(seam) (모양은 같고 그릴 삼각형은 1/4)
 function geoMesh(g,P,ix,c,N){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(ix);if(N)q.setAttribute('normal',new T.Float32BufferAttribute(N,3));else q.computeVertexNormals();return mesh(g,q,c,0,0,0);}
 const UPV=new T.Vector3(0,1,0);
 function pipe(g,c,pts,r,n=6){const P=[],N=[],ix=[],V=pts.map(p=>new T.Vector3(...p)),m=V.length;for(let i=0;i<m;i++){const t=V[Math.min(m-1,i+1)].clone().sub(V[Math.max(0,i-1)]).normalize(),a=new T.Vector3().crossVectors(UPV,t).normalize(),b=new T.Vector3().crossVectors(t,a);for(let k=0;k<n;k++){const q=(k+.5)/n*Math.PI*2,v=a.clone().multiplyScalar(Math.cos(q)).addScaledVector(b,Math.sin(q));N.push(v.x,v.y,v.z);P.push(V[i].x+v.x*r,V[i].y+v.y*r,V[i].z+v.z*r);}}
  for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}for(let k=1;k<n-1;k++){ix.push(0,k+1,k);const e=(m-1)*n;ix.push(e,e+k,e+k+1);}geoMesh(g,P,ix,c,N);}
 function seam(g,c,pts,w,h){const P=[],ix=[],V=pts.map(p=>new T.Vector3(...p)),m=V.length;for(let i=0;i<m;i++){const t=V[Math.min(m-1,i+1)].clone().sub(V[Math.max(0,i-1)]).normalize(),s=new T.Vector3().crossVectors(t,UPV).normalize();for(const[q,u]of[[-w/2,.004],[0,h],[w/2,.004]])P.push(V[i].x+s.x*q,V[i].y+u,V[i].z+s.z*q);if(i)for(const e of[0,1]){const a=(i-1)*3+e;ix.push(a,a+1,a+3,a+1,a+4,a+3);}}geoMesh(g,P,ix,c);}
 // 지붕 : 기와 면 + 밑면(처마 밑이 뚫려 하늘이 보이던 것) + 옆 박공벽 (wall = 벽 [가로,세로,윗높이])
 function roof(g,w,d,y,hip=false,wall=null,H=1.25){const nx=8,nz=10,shape=(u,v)=>y+H*Math.pow(1-(hip?Math.max(Math.abs(u),Math.abs(v)):Math.abs(v)),1.5)+.23*Math.pow(Math.abs(u),4)+.12*Math.pow(Math.abs(v),6);
 const grid=(NX,NZ,dy,c,flip)=>{const P=[],ix=[];for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const u=i/NX*2-1,v=j/NZ*2-1;P.push(u*w/2,shape(u,v)+dy,v*d/2);}for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;if(flip)ix.push(a,a+1,b,b,a+1,b+1);else ix.push(a,b,a+1,b,b+1,a+1);}geoMesh(g,P,ix,c);};
 grid(nx,nz,0,C.roof);grid(nx,nz,-.08,'#7a5538',1);
 const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n*2-1));
 for(const s of [-1,1]){pipe(g,C.ridge,line(8,t=>[t*w/2,shape(t,s),s*d/2]),.095);pipe(g,C.ridge,line(8,t=>[s*w/2,shape(s,t),t*d/2]),.09);}
 if(!hip)pipe(g,C.ridge,line(8,t=>[t*w/2,shape(t,0)+.07,0]),.12);else for(const s of [-1,1])pipe(g,C.ridge,line(10,t=>[t*w/2,shape(t,t*s)+.05,t*s*d/2]),.08,5);
 for(let i=1;i<7;i++){const u=i/7*2-1;seam(g,C.ridge,line(hip?8:6,t=>[u*w/2,shape(u,t),t*d/2]),.075,.05);}
 if(wall){const [ww,wd,y0]=wall,u=ww/w,n=8;for(const s of [-1,1]){const P=[],ix=[];for(let i=0;i<=n;i++){const z=(i/n-.5)*wd,x=s*ww/2;P.push(x,y0,z,x,Math.max(y0,shape(u,z/(d/2))-.06),z);if(i){const a=(i-1)*2;if(s>0)ix.push(a,a+1,a+2,a+1,a+3,a+2);else ix.push(a,a+2,a+1,a+1,a+2,a+3);}}geoMesh(g,P,ix,C.cream);box(g,C.wood,s*(ww/2+.03),y0+.08,0,.12,.16,wd+.1);}}
 }
 // 초가지붕 : 벽 모서리까지 덮는 둥근 짚 지붕 (전에는 벽 윗면과 기둥 끝이 밖으로 드러났음)
 function thatch(g,w,d,y,h,z0){const nA=28,nT=6,B=a=>{const c=Math.cos(a),s=Math.sin(a);return[Math.sign(c)*Math.sqrt(Math.abs(c))*w/2,Math.sign(s)*Math.sqrt(Math.abs(s))*d/2];},hy=t=>y+.16+h*Math.pow(1-Math.pow(t,2.6),.62),P=[0,hy(0),z0],ix=[];
  const T_=[.3,.55,.74,.88,.96,1];for(let j=0;j<nT;j++)for(let i=0;i<nA;i++){const[x,z]=B(i/nA*Math.PI*2);P.push(x*T_[j],hy(T_[j]),z0+z*T_[j]);}
  for(let i=0;i<nA;i++){const n=(i+1)%nA;ix.push(0,1+n,1+i);for(let j=0;j<nT-1;j++){const a=1+j*nA+i,b=1+j*nA+n;ix.push(a,b,a+nA,b,b+nA,a+nA);}}geoMesh(g,P,ix,'#c4a16a');
  const Q=[0,y,z0],iq=[];for(let i=0;i<nA;i++){const[x,z]=B(i/nA*Math.PI*2);Q.push(x*.97,y,z0+z*.97);}for(let i=0;i<nA;i++)iq.push(0,1+i,1+(i+1)%nA);geoMesh(g,Q,iq,'#8f6d42');   // 밑면
  const E=[],ie=[];for(let i=0;i<=nA;i++){const[x,z]=B(i/nA*Math.PI*2);E.push(x*.97,y,z0+z*.97,x,hy(1),z0+z);if(i){const a=(i-1)*2;ie.push(a,a+1,a+2,a+1,a+3,a+2);}}geoMesh(g,E,ie,'#a98650');   // 처마 두께
  const top=(x,z)=>{const t=Math.pow(Math.pow(Math.abs(x)/(w/2),4)+Math.pow(Math.abs(z)/(d/2),4),.25);return hy(Math.min(1,t));};
  for(let j=-3;j<=3;j++){const z=j/3.6*d/2,m=Math.pow(1-Math.pow(Math.abs(z)/(d/2),4),.25)*w/2*.985;seam(g,'#ad8c56',Array.from({length:13},(_,i)=>{const x=-m*Math.cos(i/12*Math.PI);return[x,top(x,z),z0+z];}),.07,.045);}
  for(let j=-3;j<=3;j++){const x=j/3.6*w/2,m=Math.pow(1-Math.pow(Math.abs(x)/(w/2),4),.25)*d/2*.985;seam(g,'#ad8c56',Array.from({length:11},(_,i)=>{const z=-m*Math.cos(i/10*Math.PI);return[x,top(x,z),z0+z];}),.06,.04);}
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
 function floor(g,w,d,y,h,z0,cols,door){box(g,C.cream,0,y+h/2,z0,w,h,d);const n=cols.length;for(const x of cols)for(const s of [-1,1])box(g,C.wood,x*w/2,y+h/2,z0+s*d/2,.17,h,.17);
  for(const s of [-1,1]){box(g,C.wood,0,y+h-.06,z0+s*d/2,w+.1,.2,.19);box(g,C.wood,s*w/2,y+h-.06,z0,.19,.2,d+.1);for(let i=0;i<n-1;i++){const x=(cols[i]+cols[i+1])/2*w/2,ww=(cols[i+1]-cols[i])*w/2-.4,z=z0+s*(d/2+.05),mid=door&&s>0&&Math.abs(x)<.4;if(mid)continue;box(g,C.wood,x,y+h*.52,z,ww+.12,h*.52+.12,.1);box(g,winM,x,y+h*.52,z+s*.055,ww,h*.52,.03);for(const q of [-.25,0,.25])box(g,C.wood,x+q*ww,y+h*.52,z+s*.075,.05,h*.52,.04);}
   box(g,C.wood,s*(w/2+.05),y+h*.52,z0,.1,h*.52+.12,d*.42);box(g,winM,s*(w/2+.105),y+h*.52,z0,.03,h*.52,d*.42-.12);}}
 function hotel(g){box(g,C.tile,0,.12,0,7.86,.24,5.86);const z0=-.75;box(g,C.stone,0,.34,z0,6.5,.22,3.7);floor(g,6.1,3.3,.42,2.0,z0,[-1,-.6,-.2,.2,.6,1],1);
  const a=new T.Group();a.position.z=z0;g.add(a);roof(a,7.5,4.5,2.34,true,null,1.0);floor(g,4.3,2.1,2.7,1.5,z0,[-1,-.34,.34,1]);const b=new T.Group();b.position.z=z0;g.add(b);roof(b,5.5,3.1,4.24,false,[4.3,2.1,4.16],1.05);
  const f=z0+1.65;box(g,C.beam,0,1.33,f+.05,1.12,1.82,.12);box(g,winM,0,1.33,f+.12,.92,1.66,.03);box(g,C.beam,0,1.33,f+.14,.06,1.66,.04);box(g,C.stone,0,.29,f+.62,2.2,.14,.8);
  signBoard(g,'한옥호텔',2.1,.4,'#5a3a26','#f6e3b4',0,2.02,f+.58);for(const s of [-1,1]){box(g,C.wood,s*.95,1.9,f+.3,.08,.12,.5);lantern(g,s*1.5,1.86,f+.3);box(g,C.wood,s*1.5,2.18,f+.16,.06,.06,.36);}
  for(const [x,z] of [[-3.4,2.4],[-2.7,2.5],[2.7,2.5],[3.4,2.4]])plant(g,x,z);jar(g,3.3,1.55,.72);jar(g,2.85,1.72,.56);}
 function model(k){if(cache.has(k))return cache.get(k).clone(true);const g=new T.Group(),w=6.5,d=4.9,zf=d/2;if(k==='hotel'){hotel(g);mergeModel(g);g.userData.native222=k;cache.set(k,g);return g.clone(true);}const decor=k==='heritageWalk'||k==='heritageWall';
 if(k==='heritageWalk'){box(g,C.tile,0,.065,0,6,.13,6);for(let i=-2;i<=2;i++){box(g,'#c3b49d',0,.143,i,6,.018,.035);for(let j=-2;j<=2;j++)box(g,'#c3b49d',j+(i%2?.35:0),.143,i+.5,.035,.018,1);}}
 else if(k==='heritageWall'){box(g,'#b4a795',0,.40,0,3.9,.80,.43);for(let i=-1;i<=1;i++)box(g,C.roof,i*1.3,.86,0,1.29,.17,.58);}
 else {box(g,C.tile,0,.14,0,7.9,.28,7.9);
 if(k==='heritagePavilion'){disc(g,C.stone,0,.42,0,3.08,.32);for(let i=0;i<8;i++){let a=(i+.5)*Math.PI/4;disc(g,'#a65341',Math.cos(a)*2.5,1.65,Math.sin(a)*2.5,.16,2.55);}for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,b=(i+1.5)*Math.PI/4;const m=box(g,'#8f4636',(Math.cos(a)+Math.cos(b))*1.25,2.82,(Math.sin(a)+Math.sin(b))*1.25,2.02,.2,.16);m.rotation.y=Math.PI/2-(a+b)/2;}roof(g,7.4,7.4,2.76,true);for(let i=0;i<8;i++){if(i===1)continue;const a=(i+.5)*Math.PI/4,b=(i+1.5)*Math.PI/4;for(const y of [.86,1.12]){const m=box(g,'#a65341',(Math.cos(a)+Math.cos(b))*1.25,y,(Math.sin(a)+Math.sin(b))*1.25,1.78,.07,.07);m.rotation.y=Math.PI/2-(a+b)/2;}}}
 else if(k==='heritageChoga'){box(g,C.cream,0,1.42,-.35,5.9,2.3,4.6);for(let x of [-2.94,2.94])for(let z of [-2.66,1.96])box(g,C.wood,x,1.42,z,.17,2.3,.17);thatch(g,7.3,5.9,2.42,1.3,-.35);for(let x of [-1.8,1.8]){box(g,C.wood,x,1.52,1.99,.9,1.24,.13);box(g,winM,x,1.53,2.07,.72,1.08,.035);box(g,C.wood,x,1.53,2.1,.05,1.08,.04);box(g,C.wood,x,1.53,2.1,.72,.05,.04);}box(g,C.beam,0,1.26,1.99,1.02,1.96,.13);box(g,'#c9a877',0,1.24,2.07,.84,1.8,.05);for(let q of [-.21,0,.21])box(g,C.beam,q,1.24,2.105,.04,1.8,.03);box(g,C.stone,0,.36,2.35,1.6,.16,.6);jar(g,-2.85,2.9);jar(g,-3.35,2.6,.73);for(let i=0;i<4;i++)plant(g,2.2+i*.38,3.13,'#e6cc83');}
 else{
 let z0=-.42;box(g,C.stone,0,.42,z0,w+.3,.26,d+.3);box(g,C.cream,0,1.73,z0,w,2.42,d);
 for(let x of [-w/2,0,w/2])for(let z of [-d/2,d/2])box(g,k==='heritageSchool'?'#a85b43':C.wood,x,1.73,z+z0,.17,2.42,.17);
 for(let s of [-1,1]){box(g,C.wood,0,2.96,z0+s*zf,w+.08,.28,.18);box(g,C.wood,s*w/2,2.93,z0,.18,.20,d+.08);box(g,C.wood,s*w/2,1.78,z0,.11,1.27,1.4);box(g,winM,s*(w/2+.065),1.78,z0,.03,1.08,1.18);for(let q of [-.4,0,.4])box(g,C.wood,s*(w/2+.09),1.78,z0+q,.07,1.10,.06);}
 box(g,C.beam,0,1.48,z0+zf+.065,1.03,1.83,.10);box(g,winM,0,1.53,z0+zf+.125,.72,1.35,.035);
 for(let s of [-1,1]){box(g,C.wood,s*1.94,1.83,z0+zf+.04,1.9,1.32,.11);box(g,winM,s*1.94,1.83,z0+zf+.105,1.72,1.13,.035);for(let i=-1;i<=1;i++)box(g,C.wood,s*1.94+i*.43,1.83,z0+zf+.13,.065,1.13,.07);box(g,C.wood,s*1.94,1.83,z0+zf+.13,1.72,.065,.06)}
 for(let x of [-1.85,1.85]){box(g,C.wood,x,1.84,z0-zf-.04,1.62,1.2,.10);box(g,winM,x,1.84,z0-zf-.10,1.46,1.03,.04);for(const dx of [-.36,0,.36])box(g,C.wood,x+dx,1.84,z0-zf-.13,.06,1.03,.05);}const r=new T.Group();r.position.z=z0;g.add(r);roof(r,w+1,d+1,3.03,false,[w,d,2.98]);
 box(g,C.stone,0,.33,z0+zf+.37,2.1,.19,.7);
 const colors={heritageCoffee:'#bfa478',heritageBread:'#e0ac61',heritageFood:'#b97057',heritageTea:'#779a69',heritageBook:'#a58bb0',heritageDress:'#d29dac',heritageClay:'#7796a3',heritageInn:'#ad8b5e'};
 if(colors[k]){let aw=box(g,colors[k],0,2.55,z0+zf+.42,3.3,.10,.80);aw.rotation.x=.18;for(let s of [-1,1])lantern(g,s*2.83,2.36,z0+zf+.22);icon(r,k,4.31);}
 if(['heritageCoffee','heritageFood','heritageTea'].includes(k))for(let s of [-1,1])table(g,s*2.65,2.85);
 if(k==='heritageDress'){for(let s of [-1,1]){ball(g,s<0?'#d596b1':'#8db2cf',s*2.4,.85,2.83,.29,.58,.20);box(g,'#f4e0b8',s*2.4,1.30,2.83,.49,.24,.22);}}
 if(k==='heritageBook'){for(let s of [-1,1]){box(g,C.wood,s*2.7,.56,2.78,.8,.69,.38);for(let i=0;i<3;i++)box(g,['#d89b71','#aae0bb','#e3cf8b'][i],s*2.7+(i-1)*.23,.88,2.99,.15,.28,.06);}}
 if(['heritageInn','heritageHouse','heritageFood','heritageClay'].includes(k)){jar(g,-3.05,2.8,.78);jar(g,-3.52,2.55,.62);}
 if(k==='heritageSchool')signBoard(g,'서 원',1.5,.36,'#2f5f50','#f2e2b0',0,2.72,z0+zf+.24);
 }
 for(const x of [-3.6,3.6])plant(g,x,3.43); }
 mergeModel(g);g.userData.native222=k;cache.set(k,g);return g.clone(true);}
 for(const k of [...Object.keys(defs),'hotel'])MAKE[k]=()=>model(k);
 // 2.7.4 existing normal building menu: add a separated collection on the current facilities side rail.
 const heritageKeys=Object.keys(defs);
 const homes=[],tiles=[],report={roads:0,buildings:0,walk:0,skipped:[],origin:{x:-113,z:208}};
 function okStroke(a,b,rk,nm){const st=strokeCells(cellOf(...a),cellOf(...b),1);if(checkStroke(st)||[...st.cells.values()].some(c=>isWater(cx(c.i),cz(c.j))))return false;const x=addStroke(rk||(b[1]===221?'brick':a[1]===b[1]?'slab':a[0]===-145?'cobble':'dirt'),st,{name:nm||(b[1]===221?'문화역길':a[1]===b[1]?'한옥문화길':a[0]===-145?'꽃담길':'호민문화길'),noJoin:true});if(x.added){report.roads++;return true;}return false;}
 function place(k,x,z,rot,name){const a=anchorFor(k,x,z,rot),q=check(k,...a,rot);if(q.bad){report.skipped.push([k,x,z,q.bad]);return null;}const o=addBuilt(k,...a,rot,false);if(name)grow270.rename(o,name);return o;}
 // ── 3.1 : 본보기 마을 — 구불구불한 골목을 따라 걸어 다니는 한옥마을 (목표 그림 : 휘는 돌길 · 양옆 가게 · 돌담 안 연못 정자) ──
 function village(){const hy=Math.hypot,ids={};
  // 점들을 부드럽게 이은 길 (메뉴의 「골목 돌길 → 손으로」 와 같은 길)
  const lane=(t,n,P)=>{const c=new T.CatmullRomCurve3(P.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),m=Math.ceil(c.getLength()/.25),d=c.getSpacedPoints(m).map(p=>[p.x,p.z]),st=CVT.stroke(CVT.fit(d),B[t].road),bad=checkStroke(st);if(bad){report.skipped.push([n,bad]);return;}const x=addStroke(t,st,{name:n,noJoin:true});if(x.added){report.roads++;ids[n]=x.id;}};
  lane('lane2','한옥마을길',[[-163,221],[-154,221],[-145,224],[-133,230],[-120,231],[-107,225],[-97,215],[-86,209],[-73,211],[-62,219],[-53,228],[-41,232]]);
  lane('lane','돌담길',[[-146.5,223.4],[-146,214],[-137,208.5],[-123,211],[-111,206],[-101,198],[-92,200],[-88,209.5]]);
  lane('lane','솔향길',[[-101,219],[-100,229],[-90,234.5],[-78,231.5],[-67,233],[-58,224.5]]);
  rebuildRoads();
  const SITES=[...Rail257.sites()].filter(q=>q.x<-20&&q.z>150),station=(x,z,n)=>SITES.some(q=>Math.abs(q.x-x)<n+12&&Math.abs(q.z-z)<n+12);report.sites=SITES.map(q=>[Math.round(q.x),Math.round(q.z)]);
  // 골목 몇 미터 자리의 어느 쪽에 → 길에 닿는 빈 터 가운데 가장 가까운 곳
  const along=(k,road,s,side,name)=>{const L=RD.lines.filter(L=>L.R.id===ids[road]).sort((a,b)=>b.len-a.len)[0];if(!L)return null;const q=RD.at(L,Math.min(L.len-.1,s)),off=L.hw+B[k].d*CS/2+.6,X=q.x-q.tz*side*off,Z=q.z+q.tx*side*off,to=Math.atan2(q.tz*side,-q.tx*side);let b=null;
   for(let rot=0;rot<4;rot++){const[i0,j0]=anchorFor(k,X,Z,rot),fa=-rot*Math.PI/2,da=Math.abs(Math.atan2(Math.sin(to-fa),Math.cos(to-fa)));if(da>1.2)continue;const[w,d]=dims(k,rot);for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){const I=i0+i,J=j0+j,x=(I+w/2)*CS,z=(J+d/2)*CS,D=hy(x-X,z-Z)+da*5;if(b&&D>=b.D)continue;if(!frontCells(k,I,J,rot).some(([u,v])=>roads.get(key(u,v))?.id===ids[road]))continue;if((J+d)*CS>250||station(x,z,Math.max(w,d)))continue;const c=check(k,I,J,rot);if(c.bad)continue;const e=D+(c.hi-c.lo)*2.5;if(!b||e<b.D)b={D:e,I,J,rot,hi:c.hi-c.lo};}}
   if(!b){report.skipped.push([k,name,'자리 없음']);return null;}const o=addBuilt(k,b.I,b.J,b.rot,false);if(name)grow270.rename(o,name);homes.push(o);report.buildings++;report.at=(report.at||[]).concat([[name||k,Math.round(o.g.position.x),Math.round(o.g.position.z),rot0(b.rot),+(b.hi).toFixed(2)]]);return o;};
  const rot0=r=>r;const H=k=>B[k]?k:'heritage'+k+'2';
  for(const[k,r,s,e,n]of VILLAGE)along(H(k),r,s,e,n);
  const front=(x,z)=>homes.some(o=>{if(!B[o.k].big2)return false;const r=o.m.rotation.y,dx=x-o.g.position.x,dz=z-o.g.position.z,a=dx*Math.cos(r)-dz*Math.sin(r),b=dx*Math.sin(r)+dz*Math.cos(r),h=B[o.k].d*CS/2;return b>h-1&&b<h+6&&Math.abs(a)<B[o.k].w*CS/2;});
  // 빈 자리 : 소나무·꽃나무·장독대 (골목에서 두세 걸음 안 · 정해진 난수라 늘 같은 자리)
  const near=(x,z)=>{let d=99;for(const L of RD.lines)if(LANES.is(L.R.type)){const n=RD.near(L,x,z).d-L.hw;if(n<d)d=n;}return d;},R=(i,j,s)=>(hashStr(i+','+j+s)>>>0)%1000/1000;
  for(let j=Math.floor(188/CS);j<250/CS;j++)for(let i=Math.floor(-160/CS);i<-34/CS;i++){const x=cx(i),z=cz(j),d=near(x,z);if(d<.4||d>13||station(x,z,1)||front(x,z))continue;const r=R(i,j,'v');const put=(k)=>{if(!check(k,i,j,0).bad)addBuilt(k,i,j,0,false);};
   if(r<.06)put('heritagePine2');else if(r<.17)put('heritageBlossom2');else if(r<.185&&d<5)put('heritageJar');else if(r<.25&&d<6)put('heritageBush2');}
 }
 const VILLAGE=[['Food','한옥마을길',46,-1,'정다운 밥상'],['Pond','한옥마을길',22,1,'바람정 연못'],['Coffee','한옥마을길',9,-1,'햇살다방'],['Bread','돌담길',50,-1,'고운빵집'],['Book','한옥마을길',38,1,'달빛 책방'],['Dress','한옥마을길',53,1,'꽃담 한복'],
  ['Tea','한옥마을길',89,-1,'솔바람 찻집'],['School','한옥마을길',106,-1,'솔빛서원'],['Clay','한옥마을길',80,1,'흙빛 공방'],['Inn','한옥마을길',129,-1,'고운재'],
  ['Choga','돌담길',18,-1,'햇살 초가'],['House','돌담길',33,-1,'참나무 기와집'],['Choga','한옥마을길',130,1,'들꽃 초가'],
  ['House','솔향길',18,1,'고요한 한옥'],['Choga','솔향길',32,1,'감나무 초가'],['House','솔향길',40,-1,'솔향 기와집'],['Choga','돌담길',66,-1,'살구 초가']];
 function init(){if(!DEMO_DC)return;LOADING=true;try{
 if(MINI_ON&&B.heritageCoffee2){village();rebuildRoads();return;}
 // The eastern side of north–south rail, above the southern transfer station, west/south of the lake.
 okStroke([-163,221],[B.heritageGate?-65:-83,221]);okStroke([-145,221],[-145,195]);okStroke([-145,195],[B.heritageGate?-65:-83,195]);if(B.heritageGate)okStroke([-65,195],[-65,221],'cobble','연못길');   // 2.9.2 : 길은 맨 끝에서 한 번만 다시 그림
 const north=[['heritageCoffee','햇살다방'],['heritageBread','고운빵집'],['heritageFood','정다운 밥상'],['heritageTea','솔바람 찻집'],['heritageBook','달빛 책방'],['heritageDress','꽃담 한복']];
 const south=[['heritagePavilion','바람정'],['heritageSchool','솔빛서원'],['heritageChoga','햇살 초가'],['heritageHouse','참나무 기와집'],['heritageClay','흙빛 공방'],['heritageInn','고운재']];
 for(const [row,z,rot] of [[north,200,0],[south,216,2]])row.forEach(([k,n],i)=>{const o=place(k,-138+i*10,z,rot,n);if(o){homes.push(o);report.buildings++;}});
 for(let x=-137;x<=-83;x+=6){const o=place('heritageWalk',x,209,0);if(o){tiles.push(o);report.walk++;}}
 // 3.1 : 돌길 턱을 고르게 (낮은 판을 올려서 옆 판과 한 뼘 넘게 차이 나지 않게)
 {const T=o=>o.g.position.y+o.m.position.y;for(let r=0;r<tiles.length;r++)for(let i=0;i<tiles.length;i++)for(const j of [i-1,i+1])if(tiles[j]){const u=T(tiles[j])-.09-T(tiles[i]);if(u>0)tiles[i].m.position.y+=u;}}
 // Add several quieter traditional residences along the west edge, without displacing existing content.
 for(const [k,x,z,n] of [['heritageChoga',-150,200,'들꽃 초가'],['heritageHouse',-150,212,'고요한 한옥']]){const o=place(k,x,z,3,n);if(o){homes.push(o);report.buildings++;}}
 place('heritageWall',-150,205,0);
 // 3.1 : 마을 문 두 개 · 집 사이 소나무와 장독대 · 길가 청사초롱 · 담 · 길 끝의 정자와 연못
 if(B.heritageGate){place('heritageGate',-141,209,1);place('heritageGate',-79,209,1);
  for(let i=0;i<5;i++){const x=-133+i*10;for(const [k,z] of [['heritageLamp',205],['heritagePine',201],[i%2?'heritageJar':'heritagePine',197],['heritageLamp',213],['heritagePine',217],[i%2?'heritagePine':'heritageJar',219]])place(k,x,z,z<209?0:2);}
  for(const z of [205,213])for(const x of [-143,-81])place('heritageLamp',x,z,z<209?0:2);
  for(const [x,z] of [[-81,201],[-81,197],[-81,217],[-157,197],[-157,203],[-157,211],[-157,217],[-151,217]])place('heritagePine',x,z,0);
  const o=place('pond',-70,209,1,'한옥마을 연못');if(o)homes.push(o);}
 // Road access near lake, on dry ground only; physical paths not allowed over water.
 okStroke([-83,195],[-83,181]);rebuildRoads();
 }finally{LOADING=false;}}
 function height(x,z){const o=occ.get(key(...cellOf(x,z)));return o?.k==='heritageWalk'?o.g.position.y+o.m.position.y+.15:-Infinity;}
 function target(){return DEMO_DC&&homes.some(o=>built.includes(o))?['역사문화마을',MINI_ON&&B.heritageCoffee2?{x:-104,z:221}:report.origin,MINI_ON&&B.heritageCoffee2?64:56]:null;}
 return {init,height,target,stats:()=>({...report,active:homes.filter(o=>built.includes(o)).length}),keys:heritageKeys};
})();
