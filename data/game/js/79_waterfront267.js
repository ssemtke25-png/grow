// GROW 2.6.7 — Hominji terrain-following promenade and buildable park modules.
const growWaterfront267=(()=>{
 const T=THREE,root=new T.Group();root.name='Hominji waterfront';scene.add(root);
 const defs={shoreWalk:{cat:'fun',also:'water',n:'수변 산책 데크',ic:'🌿',w:3,d:2,svc:8,deco:1,lv:0,noPlate:1,info:'나무 산책로 · 안전난간 · 야간 조명'},
 shorePavilion:{cat:'fun',also:'water',n:'물빛 쉼터',ic:'🏡',w:4,d:3,svc:12,deco:1,lv:0,noPlate:1,info:'호숫가 그늘 쉼터 · 벤치 · 야간 조명'},
 shoreView:{cat:'fun',also:'water',n:'호수 전망대',ic:'🔭',w:4,d:3,svc:12,deco:1,lv:0,noPlate:1,info:'넓은 전망 데크 · 안전난간 · 야간 조명'}};
 Object.assign(B,defs);for(const k in defs)SVC_KIND[k]='쉼터';
 const glow=growGlowMaterial('#ffe1a5','park'), cache=new Map();
 const stone='#e3d0ad',wood='#a47f61',rail='#536e6b',cream='#f9e6bc';
 const cube=new T.BoxGeometry(1,1,1),cylGeo=new T.CylinderGeometry(1,1,1,8),orb=new T.SphereGeometry(1,10,7);
 const mesh=(g,geo,m,x,y,z,sx,sy,sz)=>{const a=new T.Mesh(geo,typeof m==='string'?M(m):m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);g.add(a);return a;};
 const b=(g,c,x,y,z,w,h,d)=>mesh(g,cube,c,x,y,z,w,h,d);
 function warmLamp(g,x,z,y=0){mesh(g,cylGeo,rail,x,y+.85,z,.07,1.6,.07);b(g,cream,x,y+1.68,z,.29,.09,.29);b(g,glow,x,y+1.84,z,.21,.22,.21);b(g,rail,x,y+1.99,z,.32,.085,.32);}
 function bench(g,x,y,z){b(g,wood,x,y+.46,z,1.7,.11,.49);b(g,wood,x,y+.72,z-.20,1.7,.36,.09);for(const a of [-.65,.65])b(g,rail,x+a,y+.24,z,.11,.42,.37);}
 function model(k){if(cache.has(k))return cache.get(k).clone(true);const g=new T.Group(),w=B[k].w*CS,d=B[k].d*CS;
 b(g,stone,0,.10,0,w-.12,.20,d-.12);b(g,wood,0,.24,0,w-.44,.12,d-.44);
 for(let x=-w/2+.30;x<w/2-.2;x+=.48)b(g,'#ad7950',x,.309,0,.025,.012,d-.5);
 for(let x=-w/2+.35;x<=w/2-.3;x+=.92)b(g,rail,x,.72,-d/2+.30,.11,.89,.11);
 for(const y of [.64,1.09])b(g,rail,0,y,-d/2+.30,w-.55,.075,.08);
 for(const x of [-w/2+.43,w/2-.43]){warmLamp(g,x,-d/2+.65,.30);if(k!=='shoreWalk')bench(g,x*.57,.31,-d/2+1.35);}
 if(k==='shorePavilion'){for(const x of [-1.65,1.65])for(const z of [-1.55,.75])b(g,wood,x,1.52,z,.19,2.42,.19);b(g,'#8fb5b3',0,2.85,-.4,4.25,.22,3.3);b(g,cream,0,2.69,-.4,4.45,.13,3.5);b(g,glow,0,2.58,-.4,1.5,.075,.11);}
 if(k==='shoreView'){const q=mesh(g,cylGeo,rail,0,.84,-.9,.09,1.0,.09);const t=b(g,'#8bb4be',0,1.48,-.9,.52,.33,.9);t.rotation.x=-.18;b(g,cream,0,.34,-.9,1.1,.07,1.1);}
 mergeModel(g);g.userData.native222=k;cache.set(k,g);return g.clone(true);}
 for(const k in defs)MAKE[k]=()=>model(k);
 const pMat=new T.MeshStandardMaterial({color:wood,side:T.DoubleSide,roughness:.86,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const eMat=new T.MeshStandardMaterial({color:stone,side:T.DoubleSide,roughness:.88,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const railMat=M(rail), poleMat=M('#5b7671'), reflectorMat=new T.MeshBasicMaterial({map:growLampTex,color:'#ffd7a0',transparent:true,depthWrite:false,opacity:0,side:T.DoubleSide});
 const capMat=new T.MeshStandardMaterial({color:'#fff1cd',emissive:'#ffcf87',emissiveIntensity:0}),edgeLight=new T.MeshStandardMaterial({color:'#ead2a1',emissive:'#ffbb65',emissiveIntensity:0,roughness:.8});
 const poolMat=new T.MeshBasicMaterial({map:growLampTex,color:'#ffd99d',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});let poolMesh=null;
 let segments=[],seats=[],bins=new Map(),lastSig='',ready=false,reflector=null,placed=0,lanterns=0,stats={};
 const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z), lerp=(p,q,t)=>({x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t});
 function contour(){const poly=water.polys[2];if(!poly||poly.length<12)return[];let p=poly.map(([u,v])=>{const[x,z]=fromPix(u,v);return{x,z};});
 if(dist(p[0],p[p.length-1])<.01)p.pop();const area=p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-a.z*b.x;},0);if(area<0)p.reverse();
 // Two corner-cutting passes, followed by uniform distance sampling.
 for(let q=0;q<2;q++){const a=[];for(let i=0;i<p.length;i++){const x=p[i],y=p[(i+1)%p.length];a.push(lerp(x,y,.25),lerp(x,y,.75));}p=a;}
 const out=[];let carry=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=dist(a,b);if(!l)continue;for(let s=carry;s<l;s+=1.65)out.push(lerp(a,b,s/l));carry=(carry-l)%1.65;if(carry<0)carry+=1.65;}
 return out.map((p,i)=>{const a=out[(i+out.length-2)%out.length],b=out[(i+2)%out.length],l=dist(a,b)||1;return {...p,nx:(b.z-a.z)/l,nz:-(b.x-a.x)/l};});}
 function free(x,z){const k=key(...cellOf(x,z));return !isWater(x,z)&&!occ.has(k)&&!roads.has(k)&&!nearDocheong(x,z);}
 function safe(p,w=2.12){return [-w,0,w].every(d=>free(p.x+p.nx*d,p.z+p.nz*d));}
 function route(points){
 // Pick a smooth route through several possible shore setbacks. Missing sections are kept open,
 // never bridged with a path through an occupied lot or road.
 const offsets=[4.5,5.1,5.7,6.8,7.9,9,10.1,11.2,12.3,13.4,14.5,15.6,16.7];
 const sets=points.map(p=>offsets.map((off,j)=>{const q={x:p.x+p.nx*off,z:p.z+p.nz*off,nx:p.nx,nz:p.nz,shore:p,j};return safe(q)?q:null;}).filter(Boolean).concat([null]));
 const can=(a,b)=>{if(!a||!b||dist(a,b)>4.4||Math.abs(ground(a)-ground(b))>1.05)return false;const p={...lerp(a,b,.5),nx:(a.nx+b.nx)/2,nz:(a.nz+b.nz)/2};return safe(p);};
 let prev=sets[0].map(q=>q?q.j*.25:14),back=[];
 for(let i=1;i<sets.length;i++){const cur=[],parents=[];for(const q of sets[i]){let best=Infinity,k=0;sets[i-1].forEach((p,j)=>{const cost=prev[j]+(q?q.j*.25:14)+(can(p,q)?Math.abs(p.j-q.j)*.8+dist(p,q)*.18:18);if(cost<best){best=cost;k=j;}});cur.push(best);parents.push(k);}back.push(parents);prev=cur;}
 let k=prev.indexOf(Math.min(...prev)),nodes=[];for(let i=sets.length-1;i>=0;i--){nodes[i]=sets[i][k];if(i)k=back[i-1][k];}return nodes;
 }
 function ground(p){return groundAt(p.x,p.z);}
 function makeSurface(P,material){if(!P.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();const m=new T.Mesh(g,material);m.receiveShadow=true;root.add(m);}
 function edge(p,d,y=.14){const x=p.x+p.nx*d,z=p.z+p.nz*d;return [x,groundAt(x,z)+y,z];}
 function strip(P,a,c,w,y){const p=edge(a,-w,y),q=edge(a,w,y),r=edge(c,-w,y),s=edge(c,w,y);P.push(...p,...r,...q,...q,...r,...s);}
 function batch(geo,mat,L){if(!L.length){geo.dispose();return null;}const m=new T.InstancedMesh(geo,mat,L.length),o=new T.Object3D();for(let i=0;i<L.length;i++){const a=L[i];o.position.set(...a.p);o.scale.set(...a.s);o.quaternion.identity();if(a.q)o.quaternion.copy(a.q);else if(a.rot)o.rotation.y=a.rot;o.updateMatrix();m.setMatrixAt(i,o.matrix);}m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere?.();root.add(m);return m;}
 const beam=(a,b,w,h)=>{const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);return {p:a.map((x,i)=>(x+b[i])/2),s:[w,h,v.length()],q:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),v.normalize())};};
 function placeFacilities(points){const choices=['shorePavilion','shoreView','shoreWalk'];for(let s=0;s<choices.length;s++){const k=choices[s];for(let n=0;n<points.length;n++){const j=(Math.floor(points.length*(s+.15)/3)+n)%points.length,p=points[j],x=p.x+p.nx*13,z=p.z+p.nz*13,rot=Math.abs(p.nx)>Math.abs(p.nz)?(p.nx>0?1:3):(p.nz>0?0:2),[i0,j0]=anchorFor(k,x,z,rot);if(check(k,i0,j0,rot).bad)continue;if(Math.abs(groundAt(x,z)-groundAt(p.x,p.z))>2)continue;addBuilt(k,i0,j0,rot,false);placed++;break;}}}
 function rebuild(){
 for(const m of [...root.children]){root.remove(m);m.geometry?.dispose();}reflector=null;segments=[];seats=[];bins=new Map();lanterns=0;
 const points=contour(),nodes=route(points),P=[],E=[],posts=[],bars=[],poles=[],heads=[],tops=[],rests=[],ref=[],pools=[],trunks=[],leaves=[],flowers=[],edgeBars=[];
 let run=0,len=0,links=0;for(let i=0;i<nodes.length;i++){const a=nodes[i],c=nodes[(i+1)%nodes.length];if(!a||!c||dist(a,c)>4.8||Math.abs(ground(a)-ground(c))>1.05){run=0;continue;}
 const mid={...lerp(a,c,.5),nx:(a.nx+c.nx)/2,nz:(a.nz+c.nz)/2};if(!safe(mid)){run=0;continue;}
 const l=dist(a,c);len+=l;segments.push([a,c]);const bk=key(...cellOf(mid.x,mid.z));for(let di=-2;di<=2;di++)for(let dj=-2;dj<=2;dj++){const [bi,bj]=cellOf(mid.x,mid.z),k=key(bi+di,bj+dj);if(!bins.has(k))bins.set(k,[]);bins.get(k).push([a,c]);}
 strip(E,a,c,2.04,.11);strip(P,a,c,1.85,.145);
 if(run%2===0){const p=edge(a,-1.89,.62);posts.push({p,s:[.10,.95,.10]});}
 for(const h of [.57,.99])bars.push(beam(edge(a,-1.89,h),edge(c,-1.89,h),.075,.075));edgeBars.push(beam(edge(a,-1.89,.995),edge(c,-1.89,.995),.085,.065));
 if(run%5===2){const p=edge(a,1.84,.14),[x,y,z]=p;poles.push({p:[x,y+.82,z],s:[.075,1.64,.075]});heads.push({p:[x,y+1.74,z],s:[.34,.31,.34]});tops.push({p:[x,y+1.93,z],s:[.43,.09,.43]});lanterns++;const q0=edge(a,.48,.177);pools.push({p:q0,s:[2.5,1,3.8],rot:Math.atan2(-a.nz,a.nx)});
 // A translucent vertical-color reflection strip lying directly on water, no mirror render.
 const q=a.shore,rx=q.x-q.nx*4.7,rz=q.z-q.nz*4.7;if([2.5,4.7,6.9].every(d=>isWater(q.x-q.nx*d,q.z-q.nz*d)))ref.push({p:[rx,groundAt(rx,rz)+.07,rz],s:[1.05,1,4.1],rot:Math.atan2(q.nx,q.nz)});}
 if(run%11===5){const p=edge(a,1.45,.14),[x,y,z]=p,ang=Math.atan2(a.nz,-a.nx);rests.push({p:[x,y+.36,z],s:[1.15,.13,.44],rot:ang});seats.push({x,z,y:y+.425,nx:a.nx,nz:a.nz});}
 if(run%5===1){const x=a.x+a.nx*3.15,z=a.z+a.nz*3.15,y=groundAt(x,z);if(free(x,z)&&free(x+a.nx*.8,z+a.nz*.8)&&free(x-a.nz*.7,z+a.nx*.7)&&!nodes.some(p=>p&&dist(p,{x,z})<2.5)){trunks.push({p:[x,y+.63,z],s:[.12,1.26,.12]});const h=1.1+(i%4)*.14;leaves.push({p:[x,y+1.48,z],s:[.83,h,.83]});leaves.push({p:[x-.23,y+2.09,z+.13],s:[.60,.74,.60]});}}
 if(run%5===3){const x=a.x+a.nx*2.55,z=a.z+a.nz*2.55,y=groundAt(x,z);if(free(x,z))for(let f=0;f<3;f++)flowers.push({p:[x+Math.sin(f*2.1)*.36,y+.20,z+Math.cos(f*2.1)*.36],s:[.20,.23,.20]});}
 run++;}
 // Short branches from the new amenity lots to the nearest safe path segment.
 for(const o of built){if(!defs[o.k])continue;const [w,d]=dims(o.k,o.rot),x=o.g.position.x,z=o.g.position.z;
 const ordered=nodes.filter(Boolean).sort((a,c)=>dist(a,{x,z})-dist(c,{x,z}));
 for(const p of ordered.slice(0,12)){const dx=p.x-x,dz=p.z-z,t=Math.min((w*CS/2)/Math.max(.001,Math.abs(dx)),(d*CS/2)/Math.max(.001,Math.abs(dz))),a={x:x+dx*t,z:z+dz*t},l=dist(a,p);if(l>11||l<.1)continue;
 const nx=(p.z-a.z)/l,nz=-(p.x-a.x)/l,parts=[];let ok=true;
 for(let j=0;j<=Math.ceil(l);j++){const q={...lerp(a,p,j/Math.ceil(l)),nx,nz};if(![-.68,0,.68].every(h=>{const X=q.x+nx*h,Z=q.z+nz*h,k=key(...cellOf(X,Z));return !isWater(X,Z)&&!roads.has(k)&&(!occ.has(k)||occ.get(k)===o);})){ok=false;break;}parts.push(q);}
 if(!ok)continue;for(let j=1;j<parts.length;j++){strip(E,parts[j-1],parts[j],.82,.11);strip(P,parts[j-1],parts[j],.65,.145);}links++;break;}}
 makeSurface(E,eMat);makeSurface(P,pMat);batch(new T.BoxGeometry(1,1,1),railMat,posts.concat(bars));batch(new T.CylinderGeometry(1,1,1,7),poleMat,poles);batch(new T.BoxGeometry(1,1,1),capMat,heads);batch(new T.BoxGeometry(1,1,1),railMat,tops);batch(new T.BoxGeometry(1,1,1),M(wood),rests);batch(new T.BoxGeometry(1,1,1),edgeLight,edgeBars);batch(new T.CylinderGeometry(1,1,1,6),M('#9e7c56'),trunks);batch(new T.SphereGeometry(1,9,6),M('#7eaa76'),leaves);batch(new T.SphereGeometry(1,7,5),M('#ecb2a2'),flowers);
 poolMesh=batch(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),poolMat,pools);if(poolMesh){poolMesh.visible=false;poolMesh.renderOrder=3;}
 reflector=batch(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),reflectorMat,ref);if(reflector){reflector.visible=false;reflector.renderOrder=3;}
 stats={segments:segments.length,length:Math.round(len),lanterns,reflections:ref.length,placed,links,draws:root.children.length,shorePoints:points.length};
 lastSig=signature();
 }
 function init(){if(ready)return;ready=true;const points=contour();placeFacilities(points);rebuild();}
 function walkHeight(x,z){const b=bins.get(key(...cellOf(x,z)));if(!b)return -Infinity;for(const [a,c] of b){const dx=c.x-a.x,dz=c.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-a.x-dx*t,z-a.z-dz*t )<1.97)return groundAt(x,z)+.16;}return -Infinity;}
 function signature(){let h=2166136261;for(let i=-55;i<=15;i++)for(let j=55;j<=105;j++){const k=key(i,j),r=roads.get(k),o=occ.get(k);if(r||o||UW.has(k))h=Math.imul(h^(i*1009+j*17+(r?.id||0)*7+(o?.uid||0)*13+(UW.has(k)?1:0)),16777619);}return h;}
 let next=0;const fx=fxFrame;fxFrame=function(dt,now){fx(dt,now);if(ready&&now>=next){next=now+2000;const sig=signature();if(sig!==lastSig)rebuild();}};
 function light(v){if(poolMesh){poolMesh.visible=v>.03;poolMat.opacity=.48*v;}if(reflector){reflector.visible=v>.03;reflectorMat.opacity=.38*v;}pMat.emissive.setRGB(.22*v,.14*v,.075*v);eMat.emissive.setRGB(.10*v,.065*v,.035*v);capMat.emissiveIntensity=2.0*v;edgeLight.emissiveIntensity=1.65*v;}
 return {init,light,walkHeight,segments:()=>segments.map(p=>p.map(q=>({...q}))),seats:()=>seats,rawSegments:()=>segments,stats:()=>({...stats}),root};
})();
