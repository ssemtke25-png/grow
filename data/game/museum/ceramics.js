// GROW 역사박물관 · 도자실 — 전시품을 그리는 코드 (사진·GLB 없음)
// 쓰는 법 : GROW_MUSEUM.ceramics.make(id, THREE, {q:'full'|'phone'|'room'})  → THREE.Group (가운데가 원점, 긴 쪽 약 2.5)
//   full 크게 보기(PC) · phone 크게 보기(휴대폰, 무늬 크기만 줄임) · room 전시실에 놓는 가벼운 것
//   돌려주는 것의 userData.bottom = 바닥 높이(그림자·받침 놓을 곳) · userData.dispose() = 다 본 뒤 지우기
(()=>{'use strict';const M=window.GROW_MUSEUM=window.GROW_MUSEUM||{},S=M.ceramics=M.ceramics||{};
function craneTexture(T,k){
const can=document.createElement('canvas');can.width=3072*k;can.height=2048*k;
const c=can.getContext('2d'),ink='#263f3b',iv='#e5e5ca',jade='#7baea1',W=3072,H=2048;c.scale(k,k);
let seed=357;function rand(){return (seed=seed*16807%2147483647)/2147483647}
let g=c.createLinearGradient(0,0,0,H);['#486558','#93bbab','#89b7a6','#76a797','#7eac98','#527965'].forEach((s,i)=>g.addColorStop([0,.08,.23,.6,.95,1][i],s));c.fillStyle=g;c.fillRect(0,0,W,H);
function path(d,f,s,w=3){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
function ring(x,y,r,f,s,w=4){c.beginPath();c.arc(x,y,r,0,7);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function at(x,y,a,b,fn){c.save();c.translate(x,y);c.scale(a,b);fn();c.restore()}
function cloud(){path('M-92 19 Q-31 16 -28 -12 C-29 -44 15 -46 19 -21 C41 -39 62 -16 50 1 Q84 -2 92 29 C53 4 6 28 -24 23 L-70 33 Q-45 24 -38 19Z',iv);path('M-75 18 Q-14 18 -19 -10 C-20 -30 11 -31 7 -14 Q4 -7 -3 -13 M15 1 Q35 -27 42 -8 Q43 1 30 0 M-31 18 Q30 0 71 16',null,jade,5)}
function bird(){
 path('M-45 6 Q-9 -20 64 -15 Q76 -15 109 -44 L112 -39 Q84 -4 60 -4 L9 13 Q-32 28 -45 6',iv,ink,2);
 path('M-25 12 L-116 44 M-18 16 L-110 53',null,ink,4);
 path('M-17 6 Q-52 -21 -87 -9 L-49 0 L-73 6 L-50 11 L-63 16 L-26 15Z',ink);
 path('M-12 0 Q-23 -36 -70 -65 Q-32 -64 27 -10 L32 0Z',iv,ink,2);
 path('M-4 7 Q-43 -5 -76 -90 Q-38 -73 -20 -80 Q13 -77 28 -9Z',iv,ink,2);
 for(let i=0;i<6;i++){at(-73+i*10,-85+(i%2)*3,1,1,()=>path('M0 0 Q-9 -12 -11 -28 L8 -2 L20 25Z',ink))}
 for(let i=0;i<5;i++)path('M'+(-60+10*i)+' -72 Q-25 -26 '+(i*5)+' -15',null,'#769789',2);
 path('M-19 11 Q-12 62 53 86 Q14 27 32 0',iv,ink,2);
 for(let i=0;i<5;i++)path('M'+(i*10)+' '+(51+i*6)+' l23 28 l-9 -20Z',ink);
 ring(110,-43,8,ink);ring(112,-45,2,iv);path('M114 -48 L149 -56 L115 -41Z',ink)
}
for(let j=0;j<4;j++){
 let y=[465,840,1210,1570][j],s=[1,.98,.84,.78][j];
 for(let i=-1;i<=6;i++){
 let x=(i+.25+.5*(j%2))*512;
 at(x,y,1,s,()=>{ring(0,0,184,null,ink,11);ring(0,0,184,null,iv,4);ring(0,0,166,null,iv,6);at(0,0,j%2?-1:1,1,()=>{c.rotate(-.32);bird()});at(53,98,.46,.46,cloud);at(66,-97,.45,.45,cloud)});
 at(x+256,y,1.35,s*1.1,cloud);at(x+128,y+188,.75,.6,cloud)
 }}
for(let y of [69,91,222,238,1740,1757,1957,1978]){c.fillStyle=ink;c.fillRect(0,y,W,11);c.fillStyle=iv;c.fillRect(0,y+3,W,5)}
for(let i=0;i<32;i++){at(96*i+48,1950,1,1,()=>{path('M-42 0 L-42 -95 Q-42 -127 0 -171 Q42 -127 42 -95 L42 0Z',ink,iv,5);path('M-31 -10 L-31 -98 Q-25 -118 0 -146 Q25 -118 31 -98 L31 -10Z',jade,iv,4);path('M0 -24 Q-37 -76 0 -113 Q37 -76 0 -24',iv)});at(96*i+48,162,.43,.95,cloud)}
c.globalAlpha=.13;
for(let i=0;i<6400;i++){let x=rand()*W,y=rand()*H;path('M'+x+' '+y+'l'+(rand()*80-40)+' '+(rand()*70-35)+' l'+(rand()*40-20)+' '+rand()*36,null,ink,.9)}
c.globalAlpha=1;
let data=c.getImageData(0,0,can.width,can.height);for(let i=0;i<data.data.length;i+=4){let d=(rand()-.5)*13;for(let j=0;j<3;j++)data.data[i+j]+=d}c.putImageData(data,0,0);
let tex=new T.CanvasTexture(can);tex.anisotropy=4;
return tex}
// GROW ceramic collection · parametrically thrown bodies and hand-plotted ornament
function make(id,T,q){
const K=q==='room'?.25:q==='phone'?.5:1,SEG=q==='room'?48:192;   // 무늬 크기 · 둘레를 나눈 수
const PI=Math.PI,D=2*PI,{sin,cos}=Math;
let seed=1784;function rand(){return (seed=seed*16807%2147483647)/2147483647}
function paint(){
 if(id==='cloud')return craneTexture(T,K);
 const el=document.createElement('canvas'),w=3072,h=2048,c=el.getContext('2d');el.width=w*K;el.height=h*K;c.scale(K,K);
 // 무늬 종이의 왼쪽 끝과 오른쪽 끝은 병의 앞면에서 만난다 : 끝에 걸친 것은 반대쪽에도 똑같이 그린다
 function wrap(x,r,f){const a=seed;f(x);if(x<r||x>w-r){const b=seed;seed=a;f(x<r?x+w:x-w);seed=b;}}
 const fill=(s,x,y,a,b)=>{c.fillStyle=s;c.fillRect(x,y,a,b)}
 const dot=(s,x,y,a,b=a,t=0)=>{c.beginPath();c.ellipse(x,y,a,b,t,0,D);c.fillStyle=s;c.fill()}
 function line(s,d,n){c.lineWidth=n;c.strokeStyle=s;c.stroke(new Path2D(d))}
 function at(x,y,t,s,f){c.save();c.translate(x,y);c.rotate(t);c.scale(s,s);f();c.restore()}
 function band(y,n,col){fill(col,0,y,w,n)}
 let grad=c.createLinearGradient(0,0,0,h);
 let tones={moon:['#bdab8b','#efeade','#ebe4d5','#e6d6bc','#a17c58'],plum:['#bec6c0','#e6e8df','#f0ede0','#d8dcca','#857454'],lotus:['#bfd3a4','#73ae95','#86bca8','#559785','#364c3a'],bun:['#614d39','#9c8b71','#847765','#77644e','#48382e']}[id];
 [0,.057,.46,.93,1].forEach((n,i)=>grad.addColorStop(n,tones[i]));fill(grad,0,0,w,h)
 for(let i=0;i<8500;i++){let x=rand()*w,y=rand()*h;let A=rand()*67,B=rand()*26;wrap(x,70,x=>dot(i%2?'#4b362508':'#ffffec0b',x,y,A,B))}
 for(let i=0;i<850;i++)band(rand()*h,.5+rand()*2,i%2?'#41312309':'#fffffc0c')
 if(id==='moon'){
 for(let i=0;i<400;i++){let x=rand()*w,y=rand()*h;dot('#92633955',x,y,.4+rand()*2,rand()*2)}
 for(let x=0;x<w;x+=3)fill('#a8865712',x,1003+sin(x*D*5/w)*5,3,5)
 }
 if(id==='plum'){
 c.lineCap='round';c.lineJoin='round'
 function flower(x,y,s){
 at(x,y,rand()*D,s,()=>{
 for(let i=0;i<5;i++)at(0,0,i*D/5,1,()=>{
 dot('#30588da9',0,-26,20,25);dot('#a3b8ccaa',-4,-34,12,14);line('#1b3869a8','M-18 -24 Q-21 -52 2 -49 Q26 -46 18 -18',2.1)
 })
 dot('#e9e5ce',0,0,14);for(let j=0;j<13;j++)at(0,0,D*j/13,1,()=>{let y=-11-rand()*14;line('#18396d','M0 0L0 '+y,1.8);dot('#112f58',0,y,2.7)})})}
 function branch(x,y,a,len,n){
 let X=x+cos(a)*len,Y=y+sin(a)*len,px=(x+X)/2+rand()*45-20,py=(y+Y)/2+rand()*50-25;
 for(let j=0;j<5;j++)line(['#264779b0','#193768b0','#29568b80','#97adc150','#38538360'][j],'M'+(x+rand()*n)+' '+y+' Q'+px+' '+py+' '+X+' '+Y,n*n*(1.42-j*.25))
 if(n>1){branch(X,Y,a+rand()*.9-.33,len*.8,n-1);if(n<6)branch(X,Y,a-.64-rand()*.57,len*.67,n-1)}
 if(n<4){if(rand()>.34)flower(X,Y,.48+rand()*.6);else dot('#183560',X,Y,10,18,a)}
 }
 const s0=seed;for(let far of [-w,w,0]){seed=s0;for(let X0 of [50,1550]){let x=X0+far;branch(x,1690,-.88,386,6);branch(x+93,1540,-.32,260,5);branch(x+1130,1520,-1.64,201,4)}}
 for(let y of [47,72,345,356,1694,1723,1937])band(y,y==1723?13:6,'#22497d')
 for(let x=0;x<w;x+=128)at(x,1922,0,1,()=>{line('#204777','M3 0 Q20 -124 64 -167 Q108 -124 125 0 M23 -8 Q40 -100 64 -132 Q88 -100 105 -8',5);dot('#375682',64,-56,9,32)})
 }
 if(id==='bun'){
 const milk='#eee2c5';
 function stamp(X,y,s,n){wrap(X,110,x=>at(x,y,rand()*.08,s,()=>{
 for(let i=0;i<n;i++)at(0,0,i*D/n,1,()=>{dot(milk,0,-25,7,14+rand()*3);dot('#a48e7088',0,-25,1.5,7)})
 dot(milk,0,0,9);dot('#907962',0,0,4)}))}
 for(let y of [45,185,211,448,480,720,754,1296,1332,1536,1570,1850,1900]){band(y,8,milk);band(y+13,3,milk)}
 for(let [y,n,s] of [[126,48,.76],[340,24,1.46],[608,24,1.45],[1442,32,1.08],[1711,24,1.38]]){
 for(let i=0;i<n;i++){let x=i*w/n;stamp(x,y,s,12);stamp(x+w/n/2,y-52,.5,7);stamp(x+w/n/2,y+52,.5,7)}}
 for(let j=0;j<6;j++)for(let i=0;i<36;i++)stamp((i+j%2*.5)*w/36,812+j*86,.97,9)
 }
 if(id==='lotus'){
 for(let i=0;i<=16;i++)at(i*192,0,0,1,()=>{
 line('#356e60b0','M0 1700 Q-84 1490 -88 970 Q-96 420 0 96 Q96 420 88 970 Q84 1490 0 1700',9)
 line('#d2e2bbab','M0 1670 Q-75 1470 -79 970 Q-85 460 0 125 Q85 460 79 970 Q75 1470 0 1670',7)
 for(let k=-3;k<=3;k++)line('#3a695d55','M0 1650 Q'+(k*45)+' 860 0 152',3)
 });band(42,9,'#e7dcad');band(58,7,'#417e69')
 }
 for(let i=0;i<5800;i++){let x=rand()*w,y=rand()*h;line('#40220d16','M'+x+' '+y+'l'+(rand()*65-32)+' '+(rand()*70-35)+'l'+(rand()*40-20)+' '+(rand()*40-20),.77)}
 const img=c.getImageData(0,0,el.width,el.height);for(let i=0;i<img.data.length;i+=4){let d=(rand()-.5)*(id==='bun'?34:10);for(let j=0;j<3;j++)img.data[i+j]+=d}c.putImageData(img,0,0);
 return new T.CanvasTexture(el)
}
const profile=[[0,0],[.43,0],[.45,.02],[.45,.055],[.423,.15],[.406,.34],[.435,.59],[.54,.96],[.685,1.43],[.752,1.77],[.75,1.91],[.703,2.05],[.59,2.17],[.39,2.26],[.18,2.31],[.148,2.356],[.15,2.396],[.21,2.45],[.21,2.485],[.195,2.5],[.127,2.5],[.12,2.47],[.112,2.36],[.12,2.26],[.33,2.1],[0,1.98]];
const shapes={
cloud:profile,
moon:[[0,.04],[.342,.04],[.353,.005],[.411,.005],[.413,.07],[.515,.17],[.811,.49],[.98,.86],[1,1.17],[.89,1.52],[.652,1.824],[.348,2.017],[.371,2.115],[.323,2.118],[.305,1.997],[.67,1.727],[.92,1.278],[.91,.84],[.77,.52],[.4,.173],[0,.123]],
plum:[[0,.04],[.415,.04],[.425,0],[.505,0],[.52,.085],[.487,.182],[.675,.576],[.716,.942],[.623,1.23],[.37,1.55],[.236,1.82],[.207,2.21],[.235,2.42],[.33,2.511],[.335,2.552],[.29,2.56],[.173,2.413],[.146,2.18],[.18,1.774],[.53,1.28],[.64,.93],[.43,.26],[0,.15]],
lotus:[[0,.036],[.23,.036],[.24,0],[.306,0],[.323,.035],[.3,.107],[.51,.19],[.75,.364],[.957,.66],[1.04,.866],[1.019,.882],[.977,.842],[.862,.609],[.674,.388],[.42,.245],[.244,.194],[0,.19]],
bun:[[0,.04],[.386,.04],[.395,0],[.464,0],[.48,.065],[.446,.131],[.58,.343],[.82,.793],[.925,1.2],[.896,1.438],[.71,1.674],[.43,1.825],[.428,1.925],[.488,1.98],[.471,2.014],[.39,2.011],[.361,1.823],[.704,1.558],[.821,1.272],[.67,.736],[.398,.233],[0,.156]]}
const curve=new T.SplineCurve(shapes[id].map(p=>new T.Vector2(...p))),pts=curve.getPoints(SEG),geo=new T.LatheGeometry(pts,SEG),{uv,position}=geo.attributes;
let h=Math.max(...pts.map(p=>p.y)),rim=pts.findIndex(p=>p.y===h);
for(let i=0;i<position.count;i++){
 let j=i%(SEG+1),y=pts[j].y/h,a=uv.getX(i)*D,rad=Math.max(.00001,pts[j].x);
 if(id==='moon')rad*=1+.019*sin(a+2*y)+.009*sin(a*3+4*y)+.004*cos(5*a-2*y)+.005*cos(y*60)*Math.exp(-Math.abs(y-.5)*42)
 if(id==='lotus'){rad+=.021*cos(16*a)*y*y;y+=.012*cos(16*a)*y*y}
 position.setXYZ(i,rad*sin(a),y*h+(id==='moon'?y*.012*sin(a*3):0),rad*cos(a));uv.setY(i,y)
}
geo.computeVertexNormals();
const N=geo.attributes.normal;for(let j=0;j<=SEG;j++){let k=position.count-SEG-1+j,n=new T.Vector3().fromBufferAttribute(N,j).add(new T.Vector3().fromBufferAttribute(N,k)).normalize();for(let i of [j,k])N.setXYZ(i,n.x,n.y,n.z)}
let tex=paint();tex.anisotropy=4;
let mat=new T.ShaderMaterial({uniforms:{map:{value:tex}},vertexShader:`varying vec3 n,v;varying vec2 u;void main(){u=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec3 n,v;varying vec2 u;uniform sampler2D map;
void main(){vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
vec3 C=texture2D(map,u).rgb;
float L=max(0.,dot(N,normalize(vec3(-.65,.85,.65))));
float f=pow(1.-max(0.,dot(N,V)),3.);
vec3 col=C*(.49+.63*L+.1*N.y)+f*vec3(.24,.32,.33);
col+=vec3(1.,.94,.78)*(.36*exp(-15.*pow(length(R-vec3(-.63,.69,.36)),2.))+.42*exp(-85.*pow(length((R-vec3(-.8,.19,.56))*vec3(1.,.22,1.)),2.)));
col+=vec3(.51,.75,.83)*.48*exp(-12.*pow(length(R-vec3(.88,.3,-.43)),2.));
if(u.y>.985&&N.y<-.1)col*=.3;
gl_FragColor=vec4(col,1.);}`});
if(id!=='cloud'){
const [ambient,diffuse,spec,hard,edge]={
moon:[.5,.45,.16,18,.112],plum:[.42,.53,.31,63,.145],lotus:[.45,.63,.44,78,.24],bun:[.54,.57,.15,21,.15]}[id]
mat.fragmentShader=`varying vec3 n,v;varying vec2 u;uniform sampler2D map;
void main(){
 vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
 vec3 C=texture2D(map,u).rgb;
 float L=max(0.,dot(N,normalize(vec3(-.78,.85,.57))));
 float f=pow(1.-max(0.,dot(N,V)),3.);
 float soft=exp(-10.*pow(length(R-vec3(-.6,.72,.34)),2.));
 vec3 q=(R-vec3(-.76,.19,.62))*vec3(1.,.24,1.);
 float box=exp(-${hard}.0*dot(q,q));
 float rim=exp(-12.*pow(length(R-vec3(.91,.28,-.35)),2.));
 vec3 col=C*(${ambient}+${diffuse}*L+.062*N.y)*mix(vec3(.78,.88,.99),vec3(1.02,.99,.94),L);
 col+=vec3(1.,.96,.85)*${spec}*(soft*.65+box)+vec3(.68,.87,1.)*(rim*${edge}*1.47+f*${edge});
 gl_FragColor=vec4(col,1.);
}`
}
mat.map=tex;mat.color=new T.Color(0xffffff);mat.metalness=0;mat.roughness=id==='bun'?.44:.24;
const root=new T.Group(),o=new T.Mesh(geo,mat);root.add(o);
let s=2.5/Math.max(h,2*Math.max(...pts.map(p=>p.x)));root.scale.setScalar(s);root.position.y=-h*s/2;return root
}
S.make=function(id,T,o={}){const g=make(id,T||window.THREE,o.q||'full');g.updateMatrixWorld(true);const B=new (T||window.THREE).Box3().setFromObject(g);g.userData.bottom=B.min.y;g.userData.dispose=()=>g.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.material.map)m.material.map.dispose();m.material.dispose();}});return g;};
})();
