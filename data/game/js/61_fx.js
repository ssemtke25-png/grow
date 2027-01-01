// 내 땅 키우기 · 화면 다듬기 (하늘·노을·구름·물 반짝임·화면 품질) · 공사 모습 · 건물 색 다양하게 · 소리 (0.8)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  1. 화면 품질 : 낮음(그림자 끔 · 가볍게) · 보통 · 높음(선명하게 · 부드러운 그림자)
// ════════════════════════════════════════════════════════════════
const QUALITY_NAMES={low:'행정망',mid:'일반',high:'고품질',ultra:'최고품질'};
let QUAL=(()=>{try{const q=localStorage.getItem('grow_q120');return QUALITY_NAMES[q]?q:'low';}catch(e){return 'low';}})();
const LOW_SCALE=[1,.9,.8,.7,.60];
let lowIndex=0,adaptLast=0,adaptSum=0,adaptFrames=0,adaptSlow=0,adaptFast=0;
function resetAdaptive(){lowIndex=adaptLast=adaptSum=adaptFrames=adaptSlow=adaptFast=0;}
const FX={render(){renderer.render(scene,camera);},resize(){},
 adapt(now){
  if(QUAL!=='low'||document.hidden||localStorage.getItem('grow_sharp270')==='1'){adaptLast=0;adaptSum=adaptFrames=0;return;}
  const dt=now-adaptLast;adaptLast=now;
  if(dt<=0||dt>500||!adaptFrames&&!adaptSum&&dt>150){adaptSum=adaptFrames=0;return;}
  adaptSum+=dt;adaptFrames++;
  if(adaptSum<1500)return;
  const avg=adaptSum/adaptFrames;adaptSum=adaptFrames=0;
  adaptSlow=avg>37?adaptSlow+1:0;adaptFast=avg<26?adaptFast+1:0;
  let n=lowIndex;if(adaptSlow>=2)n=Math.min(LOW_SCALE.length-1,n+1);else if(adaptFast>=4)n=Math.max(0,n-1);
  if(n!==lowIndex){lowIndex=n;adaptSlow=adaptFast=0;renderer.setPixelRatio(Math.min(1,devicePixelRatio)*LOW_SCALE[n]);}
 }};
function setQuality(q){if(!QUALITY_NAMES[q])q='low';QUAL=q;resetAdaptive();try{localStorage.setItem('grow_q120',q);}catch(e){}
 const p={low:[1,0,1200,3800],mid:[1,1024,1400,4200],high:[1.25,2048,1700,4700],ultra:[1.5,4096,2000,5200]}[q];
 renderer.shadowMap.enabled=!!p[1];sun.castShadow=!!p[1];renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 sun.shadow.mapSize.set(p[1]||1024,p[1]||1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
 scene.fog.near=p[2];scene.fog.far=p[3];scene.traverse(o=>{if(o.material)for(const m of [].concat(o.material))m.needsUpdate=true;});
 renderer.setPixelRatio(Math.min(p[0],devicePixelRatio));renderer.setSize(innerWidth,innerHeight,true);
}
function fxTick(){}

// ════════════════════════════════════════════════════════════════
//  2. 하늘 : 위는 짙고 아래(지평선)는 옅은 하늘 · 해 질 녘 노을 · 흘러가는 구름
// ════════════════════════════════════════════════════════════════
const skyU={top:{value:new THREE.Color('#5d9ad6')},hor:{value:new THREE.Color('#cfe3f2')},glow:{value:new THREE.Color('#ffb070')},gk:{value:0},sd:{value:new THREE.Vector3(0,1,0)}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(4200,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,hor,glow,sd;uniform float gk;varying vec3 vP;void main(){float h=clamp(vP.y,0.,1.);vec3 c=mix(hor,top,pow(h,.55));float s=max(0.,dot(normalize(vP),normalize(sd)));c=mix(c,glow,gk*(pow(s,6.)*.8+(1.-h)*.35));gl_FragColor=vec4(c,1.);}'}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
const CLN=36,cloud=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,7),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,emissive:'#ffffff',emissiveIntensity:.25,transparent:true,opacity:.92,depthWrite:false}),CLN*4);
cloud.frustumCulled=false;scene.add(cloud);const CLD=[];for(let n=0;n<CLN;n++)CLD.push({x:(hashN(n*7)%2400)-1200,z:(hashN(n*13)%2400)-1200,y:200+hashN(n*3)%90,s:14+hashN(n*5)%22});
const SUNSET=new THREE.Color('#ff9a52');const _cm=new THREE.Matrix4(),_cq=new THREE.Quaternion(),_cv=new THREE.Vector3(),_cs=new THREE.Vector3();
function skyTick(dt){const vh=typeof grow270!=='undefined'?grow270.visualHour():null,h=vh!=null?vh:(gameMin/60)%24,c=camera.position;sky.position.copy(c);
  const hor=scene.background;skyU.hor.value.copy(hor);skyU.top.value.copy(hor).lerp(new THREE.Color(h>=6.5&&h<18.5?'#4a8fd6':'#0d1630'),.55);if(WEATHER.k>.05)skyU.top.value.lerp(new THREE.Color('#8a94a0'),WEATHER.k*.8);
  const ev=h>=16.5&&h<19.8?1-Math.abs(h-18.2)/1.7:h>=5&&h<7.8?1-Math.abs(h-6.3)/1.6:0;skyU.gk.value=Math.max(0,ev)*(1-WEATHER.k);sun.color.set('#fff6e0').lerp(SUNSET,skyU.gk.value*.85);hemi.color.lerp(SUNSET,skyU.gk.value*.25);const a=(h-6)/12*Math.PI;skyU.sd.value.set(Math.cos(a)*.9,Math.max(.02,Math.sin(a)*.6),-.4);
  const day=h<5||h>=20?0:h<7?(h-5)/2:h<18?1:(20-h)/2;cloud.material.color.setRGB(.35+.65*day,.38+.62*day,.45+.55*day);cloud.material.emissive.copy(cloud.material.color).multiplyScalar(day*.6+.1);cloud.material.opacity=.92-.25*(1-day)+(WEATHER.k*.08);
  let n=0;for(const C of CLD){C.x+=dt*(3+speed*2);if(C.x>1300)C.x-=2600;const bx=c.x+((C.x-c.x)%2600+3900)%2600-1300,bz=c.z+((C.z-c.z)%2600+3900)%2600-1300;
    for(let q=0;q<4;q++){_cv.set(bx+(q-1.5)*C.s*.9,C.y+(q%2)*C.s*.25,bz+((q*7)%3-1)*C.s*.4);_cs.set(C.s*(1-Math.abs(q-1.5)*.18),C.s*.42,C.s*.7);_cm.compose(_cv,_cq,_cs);cloud.setMatrixAt(n++,_cm);}}
  cloud.count=n;cloud.instanceMatrix.needsUpdate=true;}

// ════════════════════════════════════════════════════════════════
//  3. 물 반짝임 : 강·호민지 위에 햇빛이 반짝반짝 (카메라 둘레만)
// ════════════════════════════════════════════════════════════════
let WATERPTS=null;const SPN=900,spG=new THREE.BufferGeometry(),spA=new Float32Array(SPN*3),spC=new Float32Array(SPN*3);spG.setAttribute('position',new THREE.BufferAttribute(spA,3));spG.setAttribute('color',new THREE.BufferAttribute(spC,3));
// 3.8.0 : 네모 점 대신 네 갈래 별빛 · 물가에 바짝 다가가도 커다란 네모가 되지 않게 크기를 묶음
const spTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),im=g.createImageData(32,32);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const a=Math.abs(x-15.5)/15.5,b=Math.abs(y-15.5)/15.5,r=Math.hypot(a,b),v=Math.max(0,1-r)*Math.min(1,.022/(a*b+.012)*.55)+Math.max(0,1-r*3.2);const i=(y*32+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=Math.min(255,v*255);}g.putImageData(im,0,0);return new THREE.CanvasTexture(c);})();
const spark=new THREE.Points(spG,(m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n gl_PointSize=min(gl_PointSize*1.5,15.);');};return m;})(new THREE.PointsMaterial({size:1.1,map:spTex,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));spark.frustumCulled=false;scene.add(spark);let spT=99,spN=0;
function sparkTick(dt,now){if(!WATERPTS){WATERPTS=[];for(let x=-HX+10;x<HX-10;x+=4)for(let z=-HZ+10;z<HZ-10;z+=4)if(isWater(x,z))WATERPTS.push([x,z]);}
  spT+=dt;const c=controls.target;if(spT>3){spT=0;const near=WATERPTS.filter(p=>Math.abs(p[0]-c.x)<220&&Math.abs(p[1]-c.z)<220);spN=0;
    for(let n=0;n<SPN&&near.length;n++){const p=near[(hashN(n*17+Math.floor(now/3000))>>>0)%near.length];spA[n*3]=p[0]+((n*37)%40)/10-2;spA[n*3+1]=groundAt(p[0],p[1])+.25;spA[n*3+2]=p[1]+((n*53)%40)/10-2;spN++;}spG.attributes.position.needsUpdate=true;spG.setDrawRange(0,spN);}
  const h=(gameMin/60)%24,day=h<5||h>=20?.25:h<7?(h-5)/2:h<18?1:(20-h)/2,t=now/1000,k=day*(1-WEATHER.k*.8);
  for(let n=0;n<spN;n++){const v=Math.max(0,Math.sin(t*2.2+n*1.7))**8*k;spC[n*3]=v;spC[n*3+1]=v;spC[n*3+2]=v*.9;}spG.attributes.color.needsUpdate=true;}

// ════════════════════════════════════════════════════════════════
//  4. 건물 색 다양하게 : 같은 집도 지붕·벽 색이 조금씩 다름 (자리마다 정해짐)
// ════════════════════════════════════════════════════════════════
const ROOFV=['#b5523b','#3f5f8a','#4f7a4a','#7a4a6b','#c98a3b','#5a5f66','#a03a2a','#2f6f73'],WALLV=['#f4ead8','#efe2cf','#e8e4dc','#f2dccf','#dfe6ea','#f1ecd2','#e6dccb','#e9ecef'];
const ROOFS=new Set(['b5523b','3d434c','9a8f80','8a93a0']),WALLS=new Set(['f4ead8','e6dccb','e9ecef','e3ddd0']);
function varyModel(m,k,i0,j0){if(!B[k].pop&&B[k].cat!=='shop')return;const h=hashStr(k+'v'+i0+','+j0)>>>0,rf=ROOFV[h%ROOFV.length],wl=WALLV[(h>>4)%WALLV.length];
  m.traverse(o=>{if(!o.isMesh||!o.material||!o.material.color||o.material.userData.win)return;const hx=o.material.color.getHexString();if(ROOFS.has(hx)&&B[k].pop)o.material=M(rf);else if(WALLS.has(hx))o.material=M(wl);});}

// ════════════════════════════════════════════════════════════════
//  5. 공사 모습 : 가림막 + 크레인이 섰다가 건물이 아래부터 올라옴 · 다 지으면 먼지
// ════════════════════════════════════════════════════════════════
function siteFor(o){const b=B[o.k];if(b.deco)return;const[w,d]=dims(o.k,o.rot),W=w*CS,D=d*CS,g=new THREE.Group(),bb=new THREE.Box3().setFromObject(o.m),H=Math.max(4,bb.max.y-bb.min.y);
  for(const[x,z,sx,sz]of[[0,D/2,W,.1],[0,-D/2,W,.1],[W/2,0,.1,D],[-W/2,0,.1,D]])box(g,sx,.9,sz,'#f2c400',x,.45,z);
  const cr=new THREE.Group();cr.position.set(W/2-.4,0,-D/2+.4);box(cr,.35,H+3,.35,'#f2a33a',0,(H+3)/2,0);const jib=new THREE.Group();jib.position.y=H+3;box(jib,Math.max(5,W)+1.5,.25,.25,'#f2a33a',-Math.max(5,W)/2+1,0,0);box(jib,.15,2,.15,'#555555',-Math.max(5,W)+1.5,-1,0);cr.add(jib);g.add(cr);
  g.position.copy(o.g.position);g.rotation.y=o.g.rotation.y;scene.add(g);o.site={g,jib};}
function buildAnim(b,dt){const slow=!!b.site;b.t=Math.min(1,b.t+dt*(slow?.75:2.5));const e=1-Math.pow(1-b.t,3);
  if(slow){b.g.scale.set(1,Math.max(.02,e),1);b.site.jib.rotation.y=Math.sin(b.t*6)*1.2;if(b.t>=1){scene.remove(b.site.g);b.site=null;puff(b.g.position.x,b.g.position.y,b.g.position.z,6);}}
  else b.g.scale.setScalar(e*(b.t<1?1+.08*Math.sin(b.t*Math.PI):1));
  if(b.t>=1){b.g.scale.setScalar(1);setPlate(b);markChunk(b);}}

// ════════════════════════════════════════════════════════════════
//  6. 소리 (만들어 내는 소리 · 파일 없음) : 효과음(짓기·길·승격·단추) · 새소리·풀벌레·빗소리 · 배경음악(오르골)
// ════════════════════════════════════════════════════════════════
let SND=localStorage.getItem('grow_snd')!=='0',BGM=false,AC=null,master=null,rainN=null,bgmT=0,ambT=0;
function audio(){if(AC)return AC;try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.5;master.connect(AC.destination);const re=AC.resume.bind(AC);AC.resume=()=>AWAY()?Promise.resolve():re();}catch(e){AC=null;}return AC;}
onAway(v=>{if(AC)(v?AC.suspend():AC.resume()).catch(()=>{});});   // 9.2.8 : 창을 내리거나 다른 창으로 가면 소리를 모두 멈춤
addEventListener('pointerdown',()=>{if(SND||BGM){audio();if(AC&&AC.state==='suspended')AC.resume();}},{passive:true});
function tone(f,t0,d,type='sine',v=.15,f2){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.01);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g);g.connect(master);o.start(t0);o.stop(t0+d+.05);}
function noise(d,v=.1,fq=800){if(!AC)return;const n=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=n;f.type='lowpass';f.frequency.value=fq;g.gain.value=v;s.connect(f);f.connect(g);g.connect(master);s.start();}
function sfx(k){if(!SND||!audio())return;const t=AC.currentTime;
  if(k==='build'){noise(.25,.18,500);tone(180,t,.18,'square',.06,90);tone(520,t+.12,.12,'triangle',.08);}
  if(k==='road'){tone(660,t,.08,'triangle',.08);tone(880,t+.07,.1,'triangle',.08);}
  if(k==='click'){if(typeof grow270!=='undefined')grow270.fx('click');else tone(1200,t,.04,'sine',.04);}
  if(k==='level'){[523,659,784,1047].forEach((f,q)=>tone(f,t+q*.13,.35,'triangle',.12));}
  if(k==='dig'){noise(.35,.2,350);}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b)sfx('click',b);});
// 새소리(낮) · 풀벌레(밤) · 빗소리
function ambTick(dt){if(!SND||!AC)return;ambT-=dt;const h=(gameMin/60)%24,close=camera.position.distanceTo(controls.target)<160;
  if(WEATHER.rain&&!OST.loop(WEATHER.storm?'rain_hard':'rain_soft',OST.rainV||.3)){if(!rainN){const n=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;rainN=AC.createBufferSource();rainN.buffer=n;rainN.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1200;const g=AC.createGain();g.gain.value=.05;rainN.connect(f);f.connect(g);g.connect(master);rainN.start();}}
  else if(rainN){rainN.stop();rainN=null;}
  if(typeof NATURE390!=='undefined')return;   // 3.9.0 : 새·풀벌레·개구리·물소리는 79_nature390.js 에서
  if(ambT>0||!close)return;ambT=2+Math.random()*5;const t=AC.currentTime;
  if(h>=5.5&&h<19&&!WEATHER.rain){const f=2200+Math.random()*1400;for(let q=0;q<2+Math.floor(Math.random()*3);q++)tone(f*(1+q*.06),t+q*.11,.08,'sine',.025,f*1.25);}   // 짹짹
  else if(h>=20||h<5){for(let q=0;q<5;q++)tone(4200,t+q*.07,.04,'square',.008);}}   // 귀뚤귀뚤
// 배경음악 : 오르골 같은 잔잔한 다섯음 (밤엔 더 느리게)
const PENTA=[523,587,659,784,880,1047,1175,1319];
function bgmTick(dt){if(!BGM||!audio())return;bgmT-=dt;if(bgmT>0)return;const h=(gameMin/60)%24,slow=h>=20||h<6;bgmT=slow?.6:.42;const t=AC.currentTime,q=Math.floor(gameMin*3)%32;
  const f=PENTA[(hashN(q*7+Math.floor(gameMin/96))>>>0)%PENTA.length];tone(f,t,1.2,'sine',.05);if(q%4===0)tone(f/2,t,1.6,'triangle',.035);}
function soundTick(dt){ambTick(dt);bgmTick(dt);}

function fxFrame(dt,now){fxTick();skyTick(dt);spark.visible=QUAL!=='low';if(spark.visible)sparkTick(dt,now);soundTick(dt);}
