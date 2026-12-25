// 2.5.5 Original fairytale city leisure assets. Static geometry is merged; only nearby rides animate.
(()=>{
const T=THREE, mats=new Map(),cache=new Map();
const M0=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.8}));return mats.get(c);};
const cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,10,8),disk=new T.CylinderGeometry(1,1,1,24),cone=new T.ConeGeometry(1,1,24);
const glow=growGlowMaterial(0xffdf9d,"park");
function m(g,geo,c,x,y,z,sx=1,sy=1,sz=1){const q=new T.Mesh(geo,typeof c==='string'?M0(c):c);q.position.set(x,y,z);q.scale.set(sx,sy,sz);g.add(q);return q;}
const b=(g,c,x,y,z,w,h,d)=>m(g,cube,c,x,y,z,w,h,d),ball=(g,c,x,y,z,w,h,d)=>m(g,orb,c,x,y,z,w,h,d),cyl0=(g,c,x,y,z,r,h)=>m(g,disk,c,x,y,z,r,h,r);
function link(g,a,z,r,c){const v=new T.Vector3(...z).sub(new T.Vector3(...a)),q=m(g,disk,c,(a[0]+z[0])/2,(a[1]+z[1])/2,(a[2]+z[2])/2,r,v.length(),r);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return q;}
function tree(g,x,z,r=1){cyl0(g,'#9a7957',x,.66,z,.12,.95);ball(g,'#709e69',x,1.4,z,r*.65,r*.86,r*.65);ball(g,'#92b67c',x-.22,1.85,z,r*.48,r*.5,r*.48);}
function flowers(g,x,z){b(g,'#a18a69',x,.16,z,1.1,.23,.72);for(let i=0;i<7;i++){const a=i*2.4;ball(g,['#e999ad','#f2c870','#fff3d7'][i%3],x+Math.cos(a)*.35,.38,z+Math.sin(a)*.25,.15,.14,.15);}}
function lamp(g,x,z){cyl0(g,'#637b78',x,.96,z,.055,1.8);ball(g,glow,x,1.93,z,.16,.22,.16);}
function base(g,w,d){b(g,'#91b67b',0,.075,0,w-.15,.15,d-.15);b(g,'#e5d6b8',0,.17,d/2-.95,w-.3,.06,1.65);for(const x of [-w/2+.8,w/2-.8]){for(let z=-d/2+1;z<d/2-2;z+=2.7)tree(g,x,z,.9);lamp(g,x,d/2-1);}}
function sign(g,txt,x,y,z,w,q=1){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#385b66';c.fillRect(0,0,512,128);c.strokeStyle='#ffe9b0';c.lineWidth=6;c.strokeRect(7,7,498,114);c.textAlign='center';c.textBaseline='middle';c.font='bold 64px "Malgun Gothic", "맑은 고딕", sans-serif';c.fillStyle='#fff5df';c.save();c.translate(256,67);c.scale(q,1);c.fillText(txt,0,0,480/q);c.restore();const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;return m(g,new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:tex,toneMapped:false}),x,y,z);}
function entry(g,txt,w,d){for(const x of [-w*.19,w*.19])b(g,'#ebbf7c',x,1.2,d/2-.7,.22,2.25,.28);b(g,'#e7b971',0,2.3,d/2-.7,w*.42,w*.0975+.16,.24);sign(g,txt,0,2.3,d/2-.555,w*.39,1.27);}
const defs={
 ferrisPark:{cat:'fun',n:'대관람차',ic:'🎡',w:7,d:7,job:12,svc:22,lv:1,noPlate:1,info:'하늘 전망대 · 움직이는 관람차'},
 carouselPark:{cat:'fun',n:'회전목마',ic:'🎠',w:5,d:5,job:6,svc:14,lv:1,noPlate:1,info:'파스텔 지붕과 움직이는 목마'},
 coasterPark:{cat:'fun',n:'롤러코스터',ic:'🎢',w:10,d:7,job:15,svc:25,lv:2,noPlate:1,info:'완만한 곡선 레일과 움직이는 열차'},
 lakeGarden:{cat:'fun',n:'호수 정원',ic:'🌷',w:6,d:4,svc:16,lv:0,noPlate:1,info:'꽃길과 나무 데크 · 호수 산책로'}
};
Object.assign(B,defs);for(const k of Object.keys(defs))SVC_KIND[k]='쉼터';
const curve=new T.CatmullRomCurve3([[-7,1.8,-3.7],[-4,4.8,-4.5],[1,6.4,-4.1],[6,4,-3.8],[7.4,2,0],[5.8,2.5,3.4],[0,4.4,3.3],[-5,2.2,3.2],[-7.4,1.45,0]].map(p=>new T.Vector3(...p)),true,'centripetal');
function model(k){
 if(cache.has(k))return cache.get(k).clone(true);
 const g=new T.Group(),w=B[k].w*CS,d=B[k].d*CS;base(g,w,d);const start=g.children.length;
 const wide=()=>{const core=new T.Group();for(const child of g.children.slice(start))core.add(child);core.scale.set(1.18,1,k==="carouselPark"?1.18:1.12);g.add(core);};
 if(k==='ferrisPark'){
  b(g,'#dcd0bc',0,.19,-.6,8,.20,8);for(const x of [-2.7,2.7])for(const z of [-2.3,1.1])link(g,[x,.22,z],[0,6.4,-.6],.15,'#829ca2');
  for(const zz of [-.92,-.28]){m(g,new T.TorusGeometry(4.7,.10,6,64),'#f5ba78',0,6.4,zz);for(let i=0;i<12;i++){const a=i*Math.PI/6;link(g,[0,6.4,zz],[4.7*Math.cos(a),6.4+4.7*Math.sin(a),zz],.055,'#91aaae');}}
  ball(g,'#dca08b',0,6.4,-.6,.45,.45,.7);for(let i=0;i<16;i++){const a=i*Math.PI/8;ball(g,glow,4.65*Math.cos(a),6.4+4.65*Math.sin(a),.0,.12,.12,.12);}
  wide();entry(g,'하늘 관람차',w,d);flowers(g,-3.2,d/2-2.5);flowers(g,3.2,d/2-2.5);
 }else if(k==='carouselPark'){
  cyl0(g,'#eadaaf',0,.3,-.25,3.45,.39);cyl0(g,'#ce766e',0,.53,-.25,3.2,.15);cyl0(g,'#e8bf7a',0,1.95,-.25,.21,2.7);
  m(g,cone,'#f3b6a1',0,3.25,-.25,3.5,1.55,3.5);cyl0(g,'#e9cb87',0,2.55,-.25,3.53,.23);ball(g,'#d0a568',0,4.13,-.25,.23,.3,.23);
  for(let i=0;i<16;i++){const a=i*Math.PI/8;ball(g,glow,3.36*Math.cos(a),2.48,-.25+3.36*Math.sin(a),.13,.13,.13);}
  wide();entry(g,'꿈빛 회전목마',w,d);
 }else if(k==='coasterPark'){
  const points=curve.getPoints(95);for(const off of [-.27,.27]){const path=new T.CatmullRomCurve3(points.slice(0,-1).map((p,i)=>{const v=curve.getTangent(i/95);return new T.Vector3(p.x-v.z*off,p.y,p.z+v.x*off);}),true,'centripetal');m(g,new T.TubeGeometry(path,110,.075,5,true),'#d96458',0,0,0);}
  for(let i=0;i<95;i+=4){const p=points[i],v=curve.getTangent(i/95),tie=b(g,'#edd4aa',p.x,p.y,p.z,.72,.07,.14);tie.rotation.y=Math.atan2(v.x,v.z);if(i%8===0){link(g,[p.x,.15,p.z],[p.x,p.y,p.z],.105,'#749a9b');}}
  b(g,'#f2d4ae',-6,.44,1.7,3.1,.47,2.1);b(g,'#62a4aa',-6,2.7,1.7,3.5,.23,2.35);for(const x of [-7.3,-4.7])for(const z of [.8,2.6])b(g,'#e5b780',x,1.52,z,.13,2.2,.13);
  wide();entry(g,'별빛 코스터',w,d);
 }else{
  b(g,'#ddc6a1',0,.18,0,w-2.8,.07,1.5);for(let i=-4;i<=4;i+=2){flowers(g,i,-1.8);flowers(g,i,1.8);}
  cyl0(g,'#dfd0af',0,.23,-2.3,1.05,.28);cyl0(g,'#75bfd7',0,.4,-2.3,.85,.12);ball(g,'#c7eced',0,.75,-2.3,.14,.43,.14);
  for(const x of [-3,3]){b(g,'#b98e66',x,.5,.98,1.6,.14,.45);for(const q of [-.5,.5])b(g,'#6a8579',x+q,.29,.98,.13,.42,.32);lamp(g,x,-.95);}
  for(const x of [-1.2,1.2])b(g,'#8b7355',x,.45,d/2-.26,.1,.8,.1);b(g,'#385b66',0,1.15,d/2-.26,2.9,.8,.12);sign(g,'호수 정원',0,1.15,d/2-.18,2.8);
 }
 if(k==="ferrisPark"||k==="carouselPark"||k==="coasterPark"){const q=new T.Group();for(const child of g.children.slice())q.add(child);q.scale.y=1.27;g.add(q);}mergeModel(g);g.userData.native222=k;cache.set(k,g);return g.clone(true);
}
for(const k of Object.keys(defs))MAKE[k]=()=>model(k);
// Animated ride meshes kept separate from static building chunks. Low quality uses same simple geometry.
const active=new Map(),palette=['#e29d96','#8ec1cf','#f0ca76','#a8b6dc','#a2c391'];
function dynamic(o){
 const root=new T.Group();root.position.copy(o.g.position);root.position.y+=o.m.position.y;root.rotation.y=-o.rot*Math.PI/2;if(["ferrisPark","carouselPark","coasterPark"].includes(o.k))root.scale.set(1.18,1.27,o.k==="carouselPark"?1.18:1.12);scene.add(root);
 const objs=[];
 if(o.k==='ferrisPark'){for(let i=0;i<10;i++){const q=new T.Group();b(q,palette[i%5],0,-.27,0,.75,.58,.75);b(q,'#f9e4ba',0,.12,0,.83,.12,.82);for(const x of [-.3,.3])for(const z of [-.29,.29])b(q,'#f9e4ba',x,-.02,z,.07,.57,.07);mergeModel(q);root.add(q);objs.push(q);}}
 else if(o.k==='carouselPark'){for(let i=0;i<7;i++){const q=new T.Group();cyl0(q,'#f0d59b',0,1.6,0,.035,1.95);ball(q,palette[i%5],0,.98,0,.39,.25,.18);ball(q,'#fff0d2',.29,1.19,0,.17,.21,.14);for(const x of [-.22,.22])for(const z of [-.11,.11])b(q,palette[i%5],x,.75,z,.10,.28,.09);mergeModel(q);root.add(q);objs.push(q);}}
 else {for(let i=0;i<3;i++){const q=new T.Group();b(q,palette[i],0,.16,0,.6,.25,.85);b(q,'#fcebd2',0,.34,.19,.51,.23,.23);for(const z of [-.25,.25])b(q,'#364a54',0,.05,z,.66,.12,.12);mergeModel(q);root.add(q);objs.push(q);}}
 return {root,objs,o};
}
let sync=0;const oldFx=fxFrame;fxFrame=function(dt,now){oldFx(dt,now);if(now>=sync){sync=now+500;const live=new Set();for(const o of built){if(!['ferrisPark','carouselPark','coasterPark'].includes(o.k)||o.t<1||o.m.userData.mini||camera.position.distanceToSquared(o.g.position)>210*210)continue;live.add(o.uid);if(!active.has(o.uid))active.set(o.uid,dynamic(o));}for(const [id,a] of active)if(!live.has(id)){scene.remove(a.root);a.root.traverse(m=>{if(m.isMesh&&m.material===VCM)m.geometry.dispose();});active.delete(id);}}
 const t=now*.001;for(const {o,root,objs} of active.values()){root.visible=camera.position.distanceToSquared(o.g.position)<215*215; if(!root.visible)continue;for(let i=0;i<objs.length;i++){const m=objs[i];if(o.k==='ferrisPark'){const a=t*.17+i*Math.PI*2/objs.length;m.position.set(4.7*Math.cos(a),6.4+4.7*Math.sin(a)-.32,-.6);}
 else if(o.k==='carouselPark'){const a=t*.50+i*Math.PI*2/objs.length;m.position.set(2.35*Math.cos(a),Math.sin(t*2.2+i)*.10,-.25+2.35*Math.sin(a));m.rotation.y=-a-Math.PI/2;}
 else{const u=((t*.035-i*.021)%1+1)%1,p=curve.getPoint(u),v=curve.getTangent(u);m.position.copy(p);m.rotation.y=Math.atan2(v.x,v.z);}}}};
window.growRide255={curve,active:()=>active.size};
})();
