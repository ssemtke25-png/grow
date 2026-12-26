// GROW 2.5.6 · original rounded residents, batched by appearance and detail.
// Simulation, schedules, pedestrian path, pick targets and weather remain in 50_people.
(()=>{
const T=THREE;
const specs={
 nursery:['#f5cf48','#6c8bab','#513126','nursery'],
 boy:['#e8b34b','#477cae','#513126','boy'],girl:['#f2bb6c','#a48ab6','#533326','girl'],
 man:['#5683ac','#626272','#493328','man'],woman:['#e99caa','#7d8ba1','#664030','woman'],
 man2:['#76b7a9','#667d96','#352720','man'],woman2:['#a9a1db','#5a7485','#453029','woman'],
 grandpa:['#bc9973','#81766c','#c8c2bb','grandpa'],grandma:['#aa83ab','#ded4c5','#ddd5d0','grandma'],
 office:['#62768d','#485568','#49332b','office'],police:['#365677','#30466c','#3b2a21','police'],
 fire:['#e3a331','#826a56','#422d26','fire'],doctor:['#fcf7e9','#7592a2','#53362a','doctor'],
 farmer:['#82ab67','#487d83','#51362b','farmer'],chef:['#fff6e5','#695e59','#4a3125','chef'],
 builder:['#e0cb46','#536680','#4b3329','builder'],delivery:['#4d87bd','#536d84','#422d24','delivery']
};
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
material.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec2 limb; attribute float stride;
 vec3 swing256(vec3 p,float a){float c=cos(a),sn=sin(a);return vec3(p.x,c*p.y-sn*p.z,sn*p.y+c*p.z);}
 `).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
 objectNormal=swing256(objectNormal,stride>3.5 ? (limb.y>1.0&&limb.x<-.1 ? -2.55+(stride-4.)*1.15 : 0.) : stride>2. ? (limb.y<.8&&abs(limb.x)>.1 ? -1.35 : 0.) : stride*limb.x);
 `).replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed=swing256(transformed-vec3(0.,limb.y,0.),stride>3.5 ? (limb.y>1.0&&limb.x<-.1 ? -2.55+(stride-4.)*1.15 : 0.) : stride>2. ? (limb.y<.8&&abs(limb.x)>.1 ? -1.35 : 0.) : stride*limb.x)+vec3(0.,limb.y,0.);
 `);
};
material.customProgramCacheKey=()=> 'grow-rounded-resident-256';
function model(spec,detail,far=false){
 const [shirt,pants,hair,kind]=spec,skin='#f5c5a2',shoe='#564d49',isGirl=kind==='girl'||kind==='woman'||kind==='grandma';
 const P=[],N=[],C=[],L=[],I=[];
 function mesh(g,col,x,y,z,sx=1,sy=1,sz=1,limb=0,pivot=0,rz=0){
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),rz);
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(sx,sy,sz));g.applyMatrix4(m);
  const a=g.attributes.position,b=g.attributes.normal,c=new T.Color(col),base=P.length/3;
  for(let i=0;i<a.count;i++){P.push(a.getX(i),a.getY(i),a.getZ(i));N.push(b.getX(i),b.getY(i),b.getZ(i));C.push(c.r,c.g,c.b);L.push(limb,pivot);}
  if(g.index){for(let i=0;i<g.index.count;i++)I.push(base+g.index.getX(i));}else for(let i=0;i<a.count;i++)I.push(base+i);
  g.dispose();
 }
 const ball=(col,x,y,z,sx,sy,sz,l=0,p=0,r=0,f=0)=>mesh(new T.SphereGeometry(1,f|| (detail?10:far?6:7),detail?6:far?3:4),col,x,y,z,sx,sy,sz,l,p,r);
 const cap=(col,x,y,z,sx,sy,sz,phi=Math.PI*.52)=>mesh(new T.SphereGeometry(1,detail?12:far?6:8,detail?5:far?3:4,0,Math.PI*2,0,phi),col,x,y,z,sx,sy,sz);
 const cyl=(col,x,y,z,r1,r2,h,l=0,p=0)=>mesh(new T.CylinderGeometry(r1,r2,h,detail?10:7),col,x,y,z,1,1,1,l,p);
 const box=(col,x,y,z,w,h,d,l=0,p=0)=>mesh(new T.BoxGeometry(w,h,d),col,x,y,z,1,1,1,l,p);
 function done(){ const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setAttribute('limb',new T.Float32BufferAttribute(L,2));G.setIndex(I);
 G.computeBoundingSphere();return G; }
 if(far){
  for(const s of [-1,1]){ball(pants,s*.155,.34,0,.134,.29,.15,s,.57);ball(shoe,s*.155,.105,.055,.145,.104,.22,s,.57);ball(shirt,s*.36,.94,0,.13,.26,.13,-s*.72,1.15); }
  ball(shirt,0,.87,0,.35,.42,.25);ball(skin,0,1.69,.015,.48,.45,.425);cap(hair,0,1.77,-.035,.49,.43,.44,Math.PI*.50);
  if(['nursery','boy','delivery','police','fire','builder','farmer','grandpa','chef'].includes(kind)){const color=kind==='fire'||kind==='builder'?'#f3c34e':kind==='chef'?'#fff6e9':kind==='farmer'||kind==='grandpa'?'#daba87':shirt;cap(color,0,2.02,0,.52,.29,.48);}
  if(isGirl){ball(hair,-.31,1.62,-.15,.18,.27,.19);ball(hair,.31,1.62,-.15,.18,.27,.19);}
  return done();
 }
 // Rounded short limbs and oversized head. Front faces +Z.
 for(const s of [-1,1]){
  ball(pants,s*.155,.34,0,.134,.29,.15,s,.57);
  ball(shoe,s*.155,.105,.055,.145,.104,.22,s,.57);
  if(detail)ball('#f5e8d9',s*.155,.055,.08,.15,.041,.225,s,.57);
  ball(shirt,s*.36,.98,0,.13,.25,.13,-s*.72,1.15,s*.12);
  ball(skin,s*.382,.76,.015,.115,.135,.112,-s*.72,1.15);
 }
 ball(pants,0,.54,0,.33,.18,.23);
 ball(shirt,0,.88,0,.35,.39,.25);
 if(kind==='girl'||kind==='grandma')cyl(pants,0,.55,.0,.25,.36,.31);
 ball(skin,0,1.25,0,.13,.13,.13);
 ball(skin,0,1.69,.015,.48,.45,.425);
 for(const s of [-1,1])ball(skin,s*.462,1.61,0,.099,.132,.094);
 cap(hair,0,1.77,-.035,.49,.43,.44,Math.PI*.49);
 ball(hair,0,1.67,-.25,.43,.36,.23);
 // Forehead tufts are overlapping soft volumes, never blocks.
 if(isGirl||kind==='woman'){
  for(const s of [-1,1])ball(hair,s*.30,1.57,-.16,.215,.36,.25);
  if(kind==='girl')for(const s of [-1,1]){ball(hair,s*.46,1.40,-.12,.15,.25,.17);ball('#e6ab80',s*.45,1.59,-.04,.16,.055,.14);}
  if(kind==='grandma')ball(hair,0,2.10,-.20,.25,.22,.25);
 }
 ball(hair,-.17,1.98,.29,.25,.16,.15,0,0,.25);
 ball(hair,.17,1.99,.25,.25,.13,.15,0,0,-.28);
 // Simple expressive face with eyes, blush, smile. Near tier adds highlights and brows.
 for(const s of [-1,1]){
  ball('#3b2925',s*.174,1.73,.395,.053,.091,.036,0,0,0,detail?10:6);
  if(detail){ball('#fff8e8',s*.174-.012,1.761,.427,.016,.023,.008);ball(hair,s*.17,1.86,.39,.073,.023,.018,0,0,s*.1);ball('#eca797',s*.265,1.60,.37,.078,.038,.024);}
 }
 ball(skin,0,1.62,.437,.065,.06,.053);
 const path=new T.CatmullRomCurve3([new T.Vector3(-.105,1.52,.395),new T.Vector3(-.05,1.485,.414),new T.Vector3(.05,1.485,.414),new T.Vector3(.105,1.52,.395)]);
 mesh(new T.TubeGeometry(path,detail?8:4,.019,detail?5:3,false),'#a64d40',0,0,0);
 if(kind==='grandpa'){for(const s of [-1,1])mesh(new T.TorusGeometry(.116,.017,4,detail?14:8),'#826c55',s*.17,1.73,.442,1,1.04,1);box('#826c55',0,1.74,.443,.12,.025,.026);}
 // Uniform/accessory cues matching the approved concept sheet.
 const hat=(col,brim)=>{cap(col,0,2.0,-.025,.51,.30,.47,Math.PI*.57);ball(brim,0,1.99,.36,.40,.065,.24);};
 if(kind==='nursery')hat('#f5cf48','#dbaa38');
 if(kind==='boy'||kind==='delivery'||kind==='police')hat(kind==='boy'?'#6b91c4':shirt,'#4a719e');
 if(kind==='farmer'||kind==='grandpa'){cap('#daba87',0,1.99,0,.51,.29,.47);ball('#c9aa77',0,2.02,.015,.62,.07,.56);}
 if(kind==='fire'||kind==='builder'){cap('#f3c34e',0,2.03,.0,.54,.30,.49);ball('#e8ae35',0,2.02,.04,.64,.055,.56);box('#f7ead7',0,2.13,.44,.16,.16,.035);}
 if(kind==='chef'){cyl('#fff6e9',0,2.08,0,.39,.40,.18);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball('#fff6e9',.22*Math.cos(a),2.26,.22*Math.sin(a),.23,.19,.23);}}
 if(kind==='office'||kind==='doctor'){ball('#fff8e9',0,1.05,.24,.16,.19,.036);ball(kind==='office'?'#bf675a':'#5c89ad',0,1.00,.285,.045,.14,.025);if(kind==='doctor')box('#d16e72',-.17,.98,.242,.10,.035,.035);}
 if(kind==='builder'||kind==='fire'){for(const s of [-1,1])box('#f6efe0',s*.15,.98,.238,.075,.36,.033);box('#f5eed6',0,.75,.248,.52,.064,.035);}
 if(kind==='boy'||kind==='girl'||kind==='delivery'){ball(kind==='delivery'?'#c69b60':'#53677a',0,.94,-.25,.29,.34,.16);for(const s of [-1,1])ball('#9b8665',s*.22,1.0,.20,.037,.25,.027);}
 if(kind==='police'){ball('#e4ba50',-.16,1.02,.24,.055,.065,.025);ball('#e4ba50',0,2.09,.44,.072,.077,.025);}
 if(kind==='farmer'){box('#477d83',0,.9,.228,.35,.33,.04);for(const s of [-1,1])box('#477d83',s*.14,1.15,.19,.065,.27,.05);}
 if(kind==='grandma')ball('#eec3c5',0,1.16,.22,.25,.08,.07);
 return done();
}
const batches={};
for(const [key,spec] of Object.entries(specs)){batches[key]=[0,1,2].map(level=>{
 const g=model(spec,level===2,level===0),stride=new T.InstancedBufferAttribute(new Float32Array(MAXW),1);g.setAttribute('stride',stride);
 const m=new T.InstancedMesh(g,material,MAXW);m.count=0;m.frustumCulled=false;m.castShadow=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);stride.setUsage(T.DynamicDrawUsage);scene.add(m);return {m,stride,n:0};
 });}
const kindCache=new WeakMap();
function kindOf(r){let k=kindCache.get(r);if(!k){k=classifyKind(r);kindCache.set(r,k);}return k;}
function classifyKind(r){
 const id=hashStr(r.id),female=!!(id&1);
 if(r.role==='어린이집')return 'nursery';
 if(r.age<18)return female?'girl':'boy';
 if(r.age>=65)return female?'grandma':'grandpa';
 const role=r.role||'',k=r.work?.k||'';
 if(/경찰/.test(role)||/police/.test(k))return 'police';
 if(/소방/.test(role)||/fire/.test(k))return 'fire';
 if(/의사|간호사|약사/.test(role)||/^(hosp|clinic|pharm)/.test(k))return 'doctor';
 if(/농부|농장|목장|축산/.test(role)||/^(farm|orchard|greenhouse|pigpen|sheepfold|goatpen|duckpen|coop|dairy)/.test(k))return 'farmer';
 if(/요리|제빵|조리/.test(role))return 'chef';
 if(/건설|정비|공장/.test(role))return 'builder';
 if(/택배|배달|운전/.test(role))return 'delivery';
 if(/공무원|사무|회사원/.test(role)||/^(office|hq|gov)/.test(k))return 'office';
 return female?(id&2?'woman':'woman2'):(id&2?'man':'man2');
}
let nearN=0,midN=0;
const EXT=()=>typeof PEOPLE314!=='undefined'&&PEOPLE314;   // 3.1.4 : 새 주민이 있는 종류는 그쪽에서 그림
const FW=new T.Vector3();   // 4.0.0 : 등 뒤에 있는 사람은 간단히, 코앞에 온 사람은 언제나 자세히
function reset(){nearN=midN=0;camera.getWorldDirection(FW);if(EXT())PEOPLE314.reset();for(const L of Object.values(batches))for(const b of L)b.n=0;}
function pose(r,sw,mat=_r,manual=false){
 if(typeof growSocial273!=='undefined'){const s=growSocial273.pose(r,sw,mat,manual);if(!s)return;mat=s.mat;sw=s.sw;}
 const e=mat.elements,dx=e[12]-camera.position.x,dy=e[13]-camera.position.y,dz=e[14]-camera.position.z;
 const threshold=QUAL==='low'?20:QUAL==='mid'?34:50;
 const d2=dx*dx+dy*dy+dz*dz;let level=d2<threshold*threshold?2:d2<65*65?1:0;if(level&&dx*FW.x+dy*FW.y+dz*FW.z<-2.5)level=0;
 const priority=r===watch||r===sel?.res,nearCap=QUAL==='low'?24:QUAL==='mid'?48:90,midCap=QUAL==='low'?70:QUAL==='mid'?120:180;
 if(level===2&&nearN>=nearCap&&!priority&&d2>225)level=1;if(level===1&&midN>=midCap&&!priority)level=0;if(level===2)nearN++;else if(level===1)midN++;
 const kd=kindOf(r);if(EXT()&&PEOPLE314.has(kd)){PEOPLE314.put(r,kd,level,mat,sw);return;}
 const b=batches[kd][level];if(b.n>=MAXW)return;
 b.m.setMatrixAt(b.n,mat);b.stride.setX(b.n,sw);b.n++;
}
function finish(){if(EXT())PEOPLE314.finish();for(const L of Object.values(batches))for(const b of L){b.m.count=b.n;if(b.n){b.m.instanceMatrix.needsUpdate=true;b.stride.needsUpdate=true;}}}
// The original draw loop retains time, route, selection, bus, dog and umbrella handling.
wPose=function(nd,r,sw){pose(r,sw);};
const prev=drawWalkers;drawWalkers=function(now){reset();growSocial273.frameStart(now);prev(now);growStroll278.visitors(now,pose);if(typeof growLiving272!=='undefined')growLiving272.visitors(now,pose);growSocial273.drawCompanion(pose);if(typeof LAKE315!=='undefined'&&LAKE315&&LAKE315.step)LAKE315.step(now,pose);if(window.growBoatKid)growBoatKid(pose);dogsDone();for(const m of [wLeg,wBody,wHead,wHair])m.count=0;finish();};
window.growResidents256={kindOf,batches,pose,reset,finish,stats:()=>{let count=0,triangles=0,calls=0,near=0;for(const L of Object.values(batches))for(let j=0;j<L.length;j++){const b=L[j];if(!b.n)continue;count+=b.n;near+=(j===2?b.n:0);calls++;triangles+=b.n*b.m.geometry.index.count/3;}if(EXT())PEOPLE314.each((n,t,j)=>{count+=n;near+=j===2?n:0;calls++;triangles+=n*t;});return {count,near,triangles,calls};}};
})();
