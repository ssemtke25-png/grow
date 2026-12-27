// GROW 역사박물관 · 신라실 — 전시품을 그리는 코드 (사진·GLB 없음)
// 쓰는 법 : GROW_MUSEUM.silla.make(id, THREE, {q:'full'|'phone'|'room'})  → THREE.Group (가운데가 원점, 긴 쪽 약 2.5)
//   full 크게 보기(PC) · phone 크게 보기(휴대폰, 무늬 크기만 줄임) · room 전시실에 놓는 가벼운 것
//   돌려주는 것의 userData.bottom = 바닥 높이(그림자·받침 놓을 곳) · userData.dispose() = 다 본 뒤 지우기
(()=>{'use strict';const M=window.GROW_MUSEUM=window.GROW_MUSEUM||{},S=M.silla=M.silla||{};
// GROW Silla • all ornament is constructed locally, dimensions in exhibit units.
function make(id,T,q){
const R=q==='room'?.45:1,N=(n,m)=>Math.max(m,Math.round(n*R));   // 전시실에 놓을 때는 잘게 나눈 수를 줄임
const P=Math.PI,D=P*2,{sin,cos}=Math,V=(...a)=>new T.Vector3(...a),Y=V(0,1,0);
const group=new T.Group(),mats=[],sides=[-1,1];
const vertexShader=`varying vec3 n,p,v;
void main(){vec4 q=modelViewMatrix*vec4(position,1.);p=position;n=normalMatrix*normal;v=-q.xyz;gl_Position=projectionMatrix*q;}`;
const fragmentShader=`varying vec3 n,p,v; uniform vec3 tint;uniform float gem;
float hash(vec3 q){q=fract(q*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float strip(vec3 r,vec3 axis,vec3 s){vec3 d=(r-axis)*s;return exp(-dot(d,d));}
void main(){
 vec3 V=normalize(v),N=normalize(n)*(gl_FrontFacing?1.:-1.);
 float grains=hash(floor(p*800.))-.5;
 float a=noise(p*22.),b=noise(p*130.);
 N=normalize(N+vec3(a-.5,b-.5,0.)*.052);
 vec3 R=reflect(-V,N);
 float edge=pow(1.-abs(dot(N,V)),3.);
 float light=max(dot(N,normalize(vec3(-.6,.85,.64))),0.);
 float band=strip(R,vec3(-.55,.35,.76),vec3(5.,1.3,3.))+.7*strip(R,vec3(.85,.18,.48),vec3(7.,1.5,4.));
 float spot=strip(R,vec3(-.28,.62,.73),vec3(9.))+strip(R,vec3(.37,.12,.92),vec3(13.));
 float sky=smoothstep(-.08,.55,R.y);
 vec3 color;
 if(gem<.5){
 float refl=.5+.26*light+.16*sky+.18*cos(8.*R.x+R.y*2.+.3*a)+.09*sin(13.*R.y+3.*R.x)+.07*(a+b-1.)+.055*grains;
 color=tint*refl+vec3(1.,.78,.35)*(.49*band+.28*edge+.13*sky)+vec3(1.,.98,.76)*(.58*spot+.23*pow(band,3.));
 color+=vec3(.12,.09,.03)*pow(max(0.,-R.y),6.);
 }else{
 float cloud=noise(p*9.+noise(p*28.)*.67);
 color=tint*(.39+.5*light+.54*cloud+.15*b)+vec3(.12,.23,.22)*(.65*edge+.42*cloud)+vec3(.76,.91,1.)*(.21*band+.72*spot);
 }
 gl_FragColor=vec4(color,1.);
}`;
function metal(hex,gem=0){
 const c=new T.Color(hex),m=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:{tint:{value:c},gem:{value:gem}}});
 m.color=c.clone().convertSRGBToLinear();m.metalness=gem?.06:.83;m.roughness=gem?.17:.28;mats.push(m);return m}
const g=metal(0xffbd48),pale=metal(0xffda82),dark=metal(0xb37127),jade=metal(0x2caa87,1),sea=metal(0x8bc9ac,1),blue=metal(0x154089,1),indigo=metal(0x171e44,1);
function add(m,geo,x,y,z){let o=new T.Mesh(geo,m);o.position.set(x,y,z);group.add(o);return o}
function ball(m,x,y,z,r,h=r,d=r,n=10){let o=add(m,new T.SphereGeometry(1,N(n,5),N(Math.max(6,n*.67|0),3)),x,y,z);o.scale.set(r,h,d);return o}
function ring(m,x,y,z,r,t,flat=false,n=24){let o=add(m,new T.TorusGeometry(r,t,N(8,4),N(n,7)),x,y,z);if(flat)o.rotation.x=P/2;return o}
function bar(m,x,y,z,w,h,d,a=0){let o=add(m,new T.BoxGeometry(w,h,d),x,y,z);o.rotation.z=a;return o}
function line(m,a,b,t,d=t){let q=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(q,.5),o=add(m,new T.CylinderGeometry(d,t,q.length(),N(9,4)),...mid.toArray());o.quaternion.setFromUnitVectors(Y,q.normalize());return o}
function loop(n,fn){for(let i=0;i<n;i++)fn(D*i/n,i)}
function local(x,y,z,angle,fn){let start=group.children.length;fn();for(let i=start;i<group.children.length;i++){let o=group.children[i];o.position.applyAxisAngle(Y,angle).add(V(x,y,z));o.rotateOnWorldAxis(Y,angle)}}
function radial(a,r,fn){local(r*sin(a),0,r*cos(a),a,fn)}
function path(m,shape,x,y,z,t,bevel=.005){
 let o=add(m,new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:R<1?1:2,curveSegments:N(10,5)}),x,y,z-t/2);return o}
function poly(m,points,x,y,z,t){let s=new T.Shape(points.map(q=>new T.Vector2(...q)));return path(m,s,x,y,z,t)}
function bead(m,x,y,z,r){ball(m,x,y,z,r,r,r,16)}
function comma(x,y,z,s,dir=1,m=jade){
 let sh=new T.Shape();sh.moveTo(0,.085);sh.bezierCurveTo(-.12,.09,-.154,-.177,.117,-.257);sh.bezierCurveTo(.147,-.26,.136,-.236,.114,-.216);sh.bezierCurveTo(-.043,-.063,.12,-.1,.086,.02);sh.quadraticCurveTo(.071,.084,0,.085);
 let hole=new T.Path();hole.absarc(0,.01,.033,0,D,true);sh.holes.push(hole);
 let o=path(m,sh,x,y,z,.055,.019);o.scale.set(s*dir,s,s);o.position.z=z-.0275*s;
 ring(pale,x,y+.065*s,z,.069*s,.009*s).rotation.y=P/2
}
function coin(x,y,z,r,i){
 line(dark,[x,y+r,z-.023],[x,y+r*1.65,z-.055],.004);
 let o=ball(i%4?g:pale,x,y,z,r,r,.007,16);o.rotation.set(.14+.27*sin(i*4),.42*cos(i*2),0);ball(dark,x,y+r*.7,z+.008,.007)}
function leaf(x,y,z,s,rot=0){
 let o=poly(pale,[[0,0],[-.067,-.074],[-.065,-.139],[0,-.243],[.065,-.139],[.067,-.074]],x,y,z,.009);
 o.scale.setScalar(s);o.rotation.z=rot;o.rotation.y=.28*sin(41*x+12*y)
}
function chain(x,y,z,n,step=.062){for(let j=0;j<n;j++){let o=ring(j%2?pale:g,x,y-step*j,z,step*.63,step*.111,false,12);o.scale.x=.7;o.rotation.y=j%2?1.12:0}}
function circlet(r,y,h){
 let sh=new T.Shape();sh.moveTo(r-.036,y);sh.lineTo(r,y);sh.lineTo(r+.017,y+h);sh.lineTo(r-.019,y+h);sh.closePath();
 add(g,new T.LatheGeometry(sh.getPoints(),N(128,40)),0,0,0)
 for(let j of [0,1]){ring(pale,0,y+j*h,0,r+.017*j,.012,true,128);
 loop(94,a=>ball(pale,(r+.017*j)*sin(a),y+.027+j*(h-.054),(r+.017*j)*cos(a),.011))}
}
if(id=='crown'){
 circlet(1,0,.271);
 loop(36,(a,i)=>radial(a,1.02,()=>{coin(0,.114,.025,.055,i);if(i%3===0)comma(.044,.159,.081,.43,i%2?1:-1)}));
 function sprig(x,y,z,k){
 let o=poly(g,[[0,0],[-.059,.096],[-.012,.157],[0,.201],[.012,.157],[.059,.096]],x,y,z,.017);o.scale.setScalar(k);
 ball(pale,x,y+.094*k,z+.016,.021*k)}
 for(let a of [-1.12,0,1.12])radial(a,1.008,()=>{
 let levels=a===0?4:3,h=.51+levels*.369;
 bar(g,0,.5*h,0,.121,h,.03);sprig(0,h,0,1.28)
 for(let s of sides){
 bar(pale,s*.051,.5*h,.019,.007,h,.009)
 for(let j=0;j<levels;j++){
 let y=.366+j*.369;
 poly(g,[[.045*s,y-.055],[s*.414,y+.148],[s*.414,y+.293],[s*.33,y+.293],[s*.33,y+.208],[s*.045,y+.058]],0,0,0,.023);
 sprig(.37*s,y+.29,0,.93);
 line(pale,[s*.07,y-.022,.023],[s*.389,y+.16,.023],.005);
 coin(.215*s,y+.018,.064,.061,j*7+s*3);coin(.37*s,y+.161,.048,.043,j+2);
 if((j%2===0))comma(.37*s,y+.111,.078,.516,s)
 }}
 for(let j=0;j<levels;j++){coin(0,.357+j*.369,.064,.067,j+3);comma(0,.527+j*.369,.1,.48,j%2?1:-1,sea)}
 });
 for(let s of sides)radial(2.38*s,1,()=>{
 for(let i=0;i<4;i++){
 let y=.22+.345*i,x=i*.096*s;
 bar(g,x+.046*s,y+.18,0,.085,.391,.025,-s*.275);
 bar(g,x-.103*s,y+.213,.002,.065,.36,.024,s*.79);
 sprig(x-.23*s,y+.34,0,.85);coin(x,y+.095,.05,.056,i)
 }sprig(.39*s,1.59,0,1)});
 for(let s of sides)for(let j=0;j<3;j++){
 let a=s*(.88+.14*j),x=sin(a),z=cos(a),n=8+j*4;
 chain(x,.019,z,n,.059);for(let k=0;k<n;k+=3)coin(x,-k*.059,z+.045,.046,k);comma(x,-n*.059,z,.82,s)}
}
if(id=='earrings'){
 for(let s of sides)local(s*.63,0,0,.145*s,()=>{
 ring(g,0,.8,0,.37,.127,false,72)
 for(let r of [.299,.444]){ring(dark,0,.8,.1,r,.008,false,64);loop(66,a=>ball(pale,r*sin(a),.8+r*cos(a),.108,.012))}
 loop(20,a=>{ball(pale,.37*sin(a),.8+.37*cos(a),.125,.023);for(let t of sides)ball(dark,.37*sin(a+.066*t),.8+.37*cos(a+.066*t),.124,.012)})
 ring(pale,0,.335,0,.157,.035).rotation.y=1.23;ring(g,0,.174,0,.126,.031)
 for(let j=0;j<4;j++){
 let y=.004-.177*j,rad=.133+.065*sin(j);
 bead(dark,0,y,0,rad);ring(g,0,y,0,rad,.021,true);
 loop(9,(a,i)=>radial(a+j*.39,rad,()=>{ring(pale,0,y+.024,.018,.031,.009);leaf(0,y,.032,.99,.11*sin(i));bead(g,0,y-.095,.056,.028)}))}
 ring(g,0,-.722,0,.078,.013);leaf(0,-.783,0,2.16);ball(g,0,-1.01,.035,.104,.139,.047);for(let s of sides)for(let i=0;i<9;i++)ball(pale,s*.116*sin(i*P/9),-.832-i*.045,.055,.013)
 })
}
if(id=='belt'){
 loop(20,(a,i)=>radial(a,1.19,()=>{
 let sh=new T.Shape();sh.moveTo(-.157,0);sh.lineTo(.157,0);sh.lineTo(.157,.28);sh.quadraticCurveTo(0,.41,-.157,.28);sh.closePath();
 for(let j of [-1,0,1]){let cut=new T.Path();cut.absellipse(j*.092,.182,.031,.078,-0,D,true,j*.45);sh.holes.push(cut)}
 path(g,sh,0,0,0,.021);for(let s of sides){bar(pale,0,.181+s*.13,.023,.275,.009,.009);ball(dark,s*.13,.044,.03,.014);ring(g,.178,.186+s*.078,0,.042,.009)}
 ring(pale,0,-.032,0,.055,.012);if(i>4&&i<16)return
 let n=[10,7,5,4,2][Math.min(i,20-i)];
 for(let k=0;k<n;k++){let y=-.142-k*.137;bar(g,0,y,0,.102,.11,.018,.785);ball(pale,0,y,.02,.031);ring(dark,0,y-.063,0,.032,.008).rotation.y=.95}
 let y=-n*.137-.095;
 if(i===0){poly(g,[[-.035,0],[-.102,-.126],[0,-.415],[.102,-.126],[.035,0]],0,y,0,.029);comma(0,y-.103,.054,.762)}
 else if(i===1){ball(g,0,y-.2,0,.091,.202,.035);ball(dark,.023,y-.084,.037,.014);poly(pale,[[0,0],[-.108,-.159],[0,-.116],[.108,-.159]],0,y-.337,0,.014);for(let j=0;j<5;j++)bar(dark,0,y-.16-j*.032,.036,.098,.008,.006,-.3)}
 else if(i===19){bar(dark,0,y-.083,0,.043,.154,.034);bar(g,0,y-.143,0,.206,.032,.045);poly(pale,[[-.048,0],[.049,0],[.033,-.32],[-.044,-.424]],0,y-.16,0,.033)}
 else if(i%2)comma(0,y-.058,0,1);else leaf(0,y,0,1.33)
 }))
}
if(id=='beads'){
 for(let j=0;j<2;j++){
 let count=j?48:60;
 loop(count,(a,i)=>{
 let x=(.947-j*.129)*sin(a),y=-(1.09-j*.275)*cos(a),z=.086*cos(2*a)-j*.14,r=(.051+.017*cos(a))*(j?.864:1);
 let m=i%5==0?g:i%3===0?indigo:i%7===0?sea:blue;
 let o=ball(m,x,y,z,r*.99,r*1.24,r,18);o.rotation.z=Math.atan2((1.09-j*.275)*sin(a),(.947-j*.129)*cos(a))-P/2;
 if(!j&&i%5==0&&(i<14||i>48)){let k=i===0?1.89:1.05;chain(x,y-.065,z,2,.052);comma(x,y-.121-.1*k,z,k,x<0?-1:1)}
 if(i%5===0){let rim=ring(pale,x,y,z,r*1.04,.009,true);rim.rotateOnWorldAxis(V(0,0,1),o.rotation.z)}
 })
 let pts=[];for(let i=0;i<count;i++){let a=D*i/count;pts.push(V((.947-j*.129)*sin(a),-(1.09-j*.275)*cos(a),.086*cos(2*a)-j*.14))}
 add(dark,new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),96,.012,6,true),0,0,0)
 }
}
if(id=='shoes'){
 for(let s of sides)local(s*.637,0,0,s*.118,()=>{
 function outline(a){return [.425*sin(a)*(1+.115*cos(a)),1.18*cos(a)]}
 let shape=new T.Shape();loop(96,(a,i)=>{let [x,z]=outline(a);if(i===0)shape.moveTo(x,z);else shape.lineTo(x,z)});shape.closePath()
 let base=path(dark,shape,0,.05,0,.059,.018);base.rotation.x=P/2;
 for(let x of [-.23,0,.23])for(let i=-3;i<=3;i++)line(g,[x,0,.279*i],[x,-.093,.279*i],.041,.018);
 function point(a,v){
 let [x,z]=outline(a),toe=Math.max(0,cos(a)),heel=Math.max(0,-cos(a));
 return [x*(1-.14*v),.057+v*(.41+.16*heel+.146*toe**5),z-.07*v]}
 loop(34,(a,i)=>{
 let b=a+D/34;
 for(let v of [0,1]){line(pale,point(a,v),point(b,v),.024);ball(g,...point(a,v),.031)}
 for(let j=0;j<2;j++){
 let u=point(a,j*.5),v=point(b,j*.5+.5);line(g,u,v,.025);line(g,point(b,j*.5),point(a,j*.5+.5),.025)}
 ball(pale,...point(a,.5),.037)
 })
 // Perforated instep, open ankle
 for(let j=0;j<=10;j++){
 let a=.18+1.264*j/10,arr=[];
 for(let k=-5;k<=5;k++){
 let [x,y,z]=point(a,1),q=[x*k/5,y+.123*(1-k*k/25),z];arr.push(q)
 if(k>-5)line(j===10?pale:g,arr[k+4],q,j===10?.032:.017)
 if(j>0){let [X,H,Z]=point(a-.1264,1);line(g,[X*k/5,H+.123*(1-k*k/25),Z],q,.017)}
 if((k+j)%2===0)ball(pale,...q,.025)
 }}
 for(let j=0;j<=4;j++){let a=P-.93+1.86*j/4;line(g,point(a,0),point(a,1),.018)}
 })
}
// Bake transforms, then batch by finish. This keeps the gallery to a handful of draw calls.
group.updateMatrixWorld(true)
const out=new T.Group(),batches=new Map()
for(const obj of group.children){
 let m=obj.material;if(!batches.has(m))batches.set(m,{p:[],n:[],i:[]})
 let b=batches.get(m),geom=obj.geometry.applyMatrix4(obj.matrixWorld),off=b.p.length/3,rev=obj.matrixWorld.determinant()<0;
 for(let f of geom.attributes.position.array)b.p.push(f);for(let f of geom.attributes.normal.array)b.n.push(f);
 let ar=geom.index?.array;
 for(let j=0;j<(ar?ar.length:geom.attributes.position.count);j+=3)for(let k of rev?[0,2,1]:[0,1,2])b.i.push(off+(ar?ar[j+k]:j+k));
 geom.dispose()
}
for(let [mat,b] of batches){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.setIndex(b.i);out.add(new T.Mesh(geo,mat))
}
let bounds=new T.Box3().setFromObject(out),size=bounds.getSize(V()),scale=2.45/Math.max(size.x,size.y,size.z)
out.scale.setScalar(scale);out.position.copy(bounds.getCenter(V())).multiplyScalar(-scale);out.updateMatrixWorld(true);return out
}
S.make=function(id,T,o={}){const g=make(id,T||window.THREE,o.q||'full');g.updateMatrixWorld(true);const B=new (T||window.THREE).Box3().setFromObject(g);g.userData.bottom=B.min.y;g.userData.dispose=()=>g.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.material.map)m.material.map.dispose();m.material.dispose();}});return g;};
})();
