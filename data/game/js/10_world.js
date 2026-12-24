// 내 땅 키우기 · 땅 · 물 · 장면 · 빛 (1~3)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

const DOCHEONG=DC?{lat:36.5760,lon:128.5052}:(([lat,lon])=>({lat,lon}))(META.at||META.center);   // 맵 가운데 건물 자리 (도청 · 시청 · 군청)
const Z=META.z,N=META.n,SEG=255,tx0=META.tx0,ty0=META.ty0;
const lon2x=(lon,z)=>(lon+180)/360*Math.pow(2,z);
const lat2y=(lat,z)=>{const r=lat*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*Math.pow(2,z);};
const x2lon=(x,z)=>x/Math.pow(2,z)*360-180;
const y2lat=(y,z)=>{const n=Math.PI-2*Math.PI*y/Math.pow(2,z);return 180/Math.PI*Math.atan(.5*(Math.exp(n)-Math.exp(-n)));};
const W=256*N;
const lonW=x2lon(tx0,Z),lonE=x2lon(tx0+N,Z),latN=y2lat(ty0,Z),latS=y2lat(ty0+N,Z);
const sizeX=(lonE-lonW)*111320*Math.cos(DOCHEONG.lat*Math.PI/180),sizeZ=(latN-latS)*111320,S=10;

// ── 1. 맨땅 높이 ──
const hc=document.createElement('canvas');hc.width=hc.height=W;const hx=hc.getContext('2d');
hx.drawImage(DEM_IMG,0,0);   // DEM_IMG : 시작 단계(index.html)에서 미리 받아 둠
const px=hx.getImageData(0,0,W,W).data,H=new Float32Array(W*W);
for(let k=0;k<W*W;k++)H[k]=px[k*4]*256+px[k*4+1]+px[k*4+2]/256-32768;
function hAtPix(u,v){u=Math.max(0,Math.min(W-1.001,u));v=Math.max(0,Math.min(W-1.001,v));const i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j;
  return H[j*W+i]*(1-fu)*(1-fv)+H[j*W+i+1]*fu*(1-fv)+H[(j+1)*W+i]*(1-fu)*fv+H[(j+1)*W+i+1]*fu*fv;}
const pixOf=(lat,lon)=>[(lon2x(lon,Z)-tx0)*256,(lat2y(lat,Z)-ty0)*256];
// 2.8.0 : 바다 (포항·영덕·울진·울릉) — 바다 칸은 높이 0 · 바닷가 땅은 1.5m 이상. 면에 구멍(섬)이 있으면 비워 둠
const ringsPath=(g,R,k)=>{for(const r of R){r.forEach(([u,v],i)=>i?g.lineTo(u*k,v*k):g.moveTo(u*k,v*k));g.closePath();}};
const SEA=(META.sea||[]).map(s=>[s.o,...(s.h||[])].map(r=>r.map(([a,b])=>pixOf(a,b))));
const SEAM=SEA.length?new Uint8Array(W*W):null,isSea=(x,z)=>{if(!SEAM||DOK&&DOK(x,z)!==null)return false;const[u,v]=toPix(x,z),a=Math.max(0,Math.min(W-1,Math.round(u))),b=Math.max(0,Math.min(W-1,Math.round(v)));return SEAM[b*W+a]===1;};
if(SEA.length){const c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';for(const s of SEA){g.beginPath();ringsPath(g,s,1);g.fill('evenodd');}
  const q=g.getImageData(0,0,W,W).data;for(let k=0;k<W*W;k++){const s=q[k*4+3]>127;SEAM[k]=s?1:0;H[k]=s?0:Math.max(H[k],1.5);}}
let minH=1e9,maxH=-1e9;for(const h of H){if(h<minH)minH=h;if(h>maxH)maxH=h;}

// ── 2. 강·호수 · 땅 색 ──
const wl=((META.water&&META.water.lines)||[]).concat(META.join||[]),wp=(META.water&&META.water.polys)||[];
const water={lines:wl.map(l=>({w:l.w,pts:l.pts.map(([a,b])=>pixOf(a,b))})),polys:wp.map(p=>p.map(([a,b])=>pixOf(a,b))),holes:wp.map((p,i)=>(((META.water||{}).holes||[])[i]||[]).map(r=>r.map(([a,b])=>pixOf(a,b))))};
const TEX=2048,tc=document.createElement('canvas');tc.width=tc.height=TEX;const tg=tc.getContext('2d');
const sc=W/TEX,mpp=sizeX/W;
// 1.1.0 : 얼룩 없는 밝은 잔디 (높을수록 조금 진한 초록 · 비탈은 살짝만 어둡게)
// 2.9.2 : 점마다 hAtPix 를 다섯 번 부르던 것을 가로·세로 자리표로 미리 셈해 둠 (나오는 색은 한 점도 다르지 않음 · 여는 시간 줄임)
const LAND_NEW=typeof LANDPAINT!=='undefined'&&new URLSearchParams(location.search).get('land')!=='old';   // 2.9.9 : 보이는 땅 그림은 09_landpaint 가 따로 그림 (여기 tc 는 물 자리만 맡음) · &land=old 예전 모습
if(LAND_NEW){tg.fillStyle='#8ca177';tg.fillRect(0,0,TEX,TEX);}else{const img=tg.createImageData(TEX,TEX),dd=img.data;(()=>{const ax=d=>{const I=new Int32Array(TEX),F=new Float64Array(TEX),G=new Float64Array(TEX);for(let x=0;x<TEX;x++){const u=Math.max(0,Math.min(W-1.001,x*sc+d)),i=Math.floor(u);I[x]=i;F[x]=u-i;G[x]=1-F[x];}return[I,F,G];};
  const[I0,F0,G0]=ax(0),[I1,F1,G1]=ax(1),[I2,F2,G2]=ax(-1),m2=2*mpp,R=Math.max(1,maxH-minH);
  for(let y=0,o=0;y<TEX;y++){const a0=I0[y]*W,b0=a0+W,f0=F0[y],g0=G0[y],a1=I1[y]*W,b1=a1+W,f1=F1[y],g1=G1[y],a2=I2[y]*W,b2=a2+W,f2=F2[y],g2=G2[y];
    for(let x=0;x<TEX;x++,o+=4){const i=I0[x],f=F0[x],g=G0[x],p=I1[x],pf=F1[x],pg=G1[x],q=I2[x],qf=F2[x],qg=G2[x];
      const h=H[a0+i]*g*g0+H[a0+i+1]*f*g0+H[b0+i]*g*f0+H[b0+i+1]*f*f0;
      const ddx=((H[a0+p]*pg*g0+H[a0+p+1]*pf*g0+H[b0+p]*pg*f0+H[b0+p+1]*pf*f0)-(H[a0+q]*qg*g0+H[a0+q+1]*qf*g0+H[b0+q]*qg*f0+H[b0+q+1]*qf*f0))/m2;
      const ddz=((H[a1+i]*g*g1+H[a1+i+1]*f*g1+H[b1+i]*g*f1+H[b1+i+1]*f*f1)-(H[a2+i]*g*g2+H[a2+i+1]*f*g2+H[b2+i]*g*f2+H[b2+i+1]*f*f2))/m2;
      const t=(h-minH)/R,u=Math.max(0,Math.min(1,(t-.25)/.6)),e=u*u*(3-2*u),k=Math.max(.86,1-Math.sqrt(ddx*ddx+ddz*ddz)*.5);
      dd[o]=(140-38*e)*k;dd[o+1]=(161-37*e)*k;dd[o+2]=(119-25*e)*k;dd[o+3]=255;}}})();
tg.putImageData(img,0,0);}
const k2=TEX/W;tg.fillStyle=tg.strokeStyle='#4f8fc4';tg.lineCap=tg.lineJoin='round';
water.polys.forEach((p,i)=>{tg.beginPath();ringsPath(tg,[p,...water.holes[i]],k2);tg.fill('evenodd');});for(const s of SEA){tg.beginPath();ringsPath(tg,s,k2);tg.fill('evenodd');}
for(const l of water.lines){tg.lineWidth=l.w*k2*(30/mpp);tg.beginPath();l.pts.forEach(([u,v],i)=>i?tg.lineTo(u*k2,v*k2):tg.moveTo(u*k2,v*k2));tg.stroke();}
// 3.0 : 물인 점만 1 로 적은 표 (전에는 땅 그림 전체를 색 그대로 16MB 들고 있었음 · 판정은 똑같음)
const WM=(()=>{const m=new Uint8Array(TEX*TEX),q=new Uint32Array(tg.getImageData(0,0,TEX,TEX).data.buffer);for(let k=0;k<m.length;k++)if((q[k]&0xffffff)===0xc48f4f)m[k]=1;return m;})();
const isWaterPix=(u,v)=>{const x=Math.max(0,Math.min(TEX-1,Math.round(u*k2))),y=Math.max(0,Math.min(TEX-1,Math.round(v*k2)));return WM[y*TEX+x]===1;};

// ── 3. 장면 · 지형 ──
const canvas=document.getElementById('c');
// 2.7.5 : 그래픽 가속이 꺼져 CPU 로만 그리는 브라우저(엣지 등)인지 먼저 알아봄 → 그러면 79_soft275 가 다르게 그림 · ?soft=1 억지로 켜기 · ?soft=0 끄기
const GL_INFO=(()=>{try{const g2=document.createElement('canvas').getContext('webgl2'),g=g2||document.createElement('canvas').getContext('webgl');if(!g)return{n:'',v2:false,no:true};const e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||''),x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext();return{n,v2:!!g2};}catch(e){return{n:'',v2:false};}})();
const SOFT_GL=/swiftshader|llvmpipe|softpipe|basic render|software|\bwarp\b/i.test(GL_INFO.n);
const SOFT_ON=(()=>{const q=new URLSearchParams(location.search);return GL_INFO.v2&&q.get('light')!=='0'&&(q.get('soft')==='1'||(q.get('soft')!=='0'&&SOFT_GL));})();
if(GL_INFO.no)setInterval(()=>{const t=document.getElementById('bootStatus'),b=document.getElementById('bootScreen');if(t)t.textContent='이 브라우저에서 3D 그리기가 꺼져 있어요. 크롬으로 열어 보거나, 브라우저 설정에서 「그래픽 가속 사용」을 켠 뒤 다시 열어 주세요.';if(b)b.classList.add('failed');},400);   // 2.7.5 : 가속도 없고 CPU 그리기도 막힌 브라우저
const renderer=new THREE.WebGLRenderer({canvas,antialias:!SOFT_ON});renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;try{renderer.getContext().flush();}catch(e){}   // 3.0 : 그림 장치 준비를 바로 시작시켜 둠 (안 그러면 나중에 처음 물어볼 때 다 될 때까지 멈춰 기다림)
const scene=new THREE.Scene();const SKY_D=new THREE.Color('#dce8ed'),SKY_N=new THREE.Color('#1c2742');scene.background=SKY_D.clone();scene.fog=new THREE.Fog('#dce8ed',700,2600);
const camera=new THREE.PerspectiveCamera(45,1,.5,6000);const SKY_NIGHT=new THREE.Color('#24345c');
const hemi=new THREE.HemisphereLight('#ffffff','#7a8a60',.5),amb=new THREE.AmbientLight('#ffffff',.12);scene.add(hemi,amb);
const sun=new THREE.DirectionalLight('#fff6e0',.75);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;   // 0.7 : 그림자 얼룩(깨진 타일) 막기
Object.assign(sun.shadow.camera,{left:-80,right:80,top:80,bottom:-80,near:1,far:700});scene.add(sun,sun.target);
const moonL=new THREE.DirectionalLight('#a9bbff',0);scene.add(moonL,moonL.target);   // 달빛 (그림자 없음)
const moonTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d'),gr=g.createRadialGradient(64,64,18,64,64,64);
  gr.addColorStop(0,'rgba(255,246,216,.55)');gr.addColorStop(1,'rgba(255,246,216,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(cv);})();
const moon=new THREE.Group();moon.add(new THREE.Mesh(new THREE.SphereGeometry(26,20,14),new THREE.MeshBasicMaterial({color:'#fff4d6',fog:false})));
{const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTex,fog:false,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.set(170,170,1);moon.add(halo);}
moon.visible=false;scene.add(moon);
const geo=new THREE.PlaneGeometry(sizeX/S,sizeZ/S,SEG,SEG);geo.rotateX(-Math.PI/2);
const pos=geo.attributes.position,GH=new Float32Array((SEG+1)*(SEG+1)),GH0=new Float32Array((SEG+1)*(SEG+1));
for(let k=0;k<pos.count;k++){const i=k%(SEG+1),j=Math.floor(k/(SEG+1)),u=i/SEG*(W-1),v=j/SEG*(W-1);
  let h=(hAtPix(u,v)-minH)/S;GH0[k]=h;
  if(isWaterPix(u,v)){let n=0;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3]])if(isWaterPix(u+a,v+b))n++;h-=n===4?1.2:.5;}
  GH[k]=h;pos.setY(k,h);}
// 2.8.0 : 시청·군청 마당 자리는 땅을 고르게 (비탈에 받침이 뜨거나 묻히지 않게 · 도청신도시는 그대로)
if(!DC){const[u0,v0]=pixOf(DOCHEONG.lat,DOCHEONG.lon),hw=sizeX/S/2,q=2*hw/SEG,gx=u0/W*SEG,gz=v0/W*SEG,R=[];for(let j=0;j<=SEG;j++)for(let i=0;i<=SEG;i++){const d=Math.hypot(i-gx,j-gz)*q;if(d<58)R.push([j*(SEG+1)+i,d]);}
  let s=0,n=0;for(const[k,d]of R)if(d<27){s+=GH0[k];n++;}const m=s/Math.max(1,n);for(const[k,d]of R){const t=Math.max(0,Math.min(1,(56-d)/22)),f=t*t*(3-2*t),w=GH0[k]-GH[k];if(w>.4&&d>34)continue;GH0[k]+=(m-GH0[k])*f;GH[k]=GH0[k];pos.setY(k,GH[k]);}}
geo.computeVertexNormals();
const vc=LAND_NEW?document.createElement('canvas'):tc,vg=LAND_NEW?(vc.width=vc.height=TEX,vc.getContext('2d')):tg;
const tex=new THREE.CanvasTexture(vc);tex.anisotropy=8;if(!LAND_NEW)try{renderer.initTexture(tex);}catch(e){}   // 2.9.2 : 땅 그림을 미리 보내 둠 (다른 파일을 여는 동안 뒤에서 준비됨)
const land=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tex,roughness:1}));land.receiveShadow=true;scene.add(land);
const HX=sizeX/S/2,HZ=sizeZ/S/2;
function gAt(A,x,z){const gx=(x+HX)/(2*HX)*SEG,gz=(z+HZ)/(2*HZ)*SEG;
  const i=Math.max(0,Math.min(SEG-1,Math.floor(gx))),j=Math.max(0,Math.min(SEG-1,Math.floor(gz))),fu=Math.min(1,Math.max(0,gx-i)),fv=Math.min(1,Math.max(0,gz-j));
  const a=A[j*(SEG+1)+i],b=A[j*(SEG+1)+i+1],c=A[(j+1)*(SEG+1)+i],e=A[(j+1)*(SEG+1)+i+1];
  return fu+fv<=1?a+(b-a)*fu+(c-a)*fv:e+(c-e)*(1-fu)+(b-e)*(1-fv);}
var DOK=null;   // 3.4.0 : 독도 모형의 땅 높이 (79_dokdo340.js 가 넣음 · 뭍이 아니면 null)
const groundAt=(x,z)=>{if(DOK){const h=DOK(x,z);if(h!==null)return h;}return gAt(GH,x,z);},ground0=(x,z)=>gAt(GH0,x,z);
const toPix=(x,z)=>[(x/(2*HX)+.5)*W,(z/(2*HZ)+.5)*W];
const fromPix=(u,v)=>[(u/W-.5)*2*HX,(v/W-.5)*2*HZ];
const isWater=(x,z)=>{if(DOK&&DOK(x,z)!==null)return false;const[u,v]=toPix(x,z);return isWaterPix(u,v);};
const cx=i=>(i+.5)*CS,cz=j=>(j+.5)*CS,key=(i,j)=>i+','+j;
const cellOf=(x,z)=>[Math.floor(x/CS),Math.floor(z/CS)];
// 2.9.9 : 땅 그림과 나무 자리는 다른 코어(일꾼)에서 셈하는 동안 나머지 파일을 엶 → 다 되면 붙임 (LAND_JOB · index.html 이 기다렸다 화면을 보임)
let LP=null;
const LAND_JOB_T=[],LAND_JOB=LAND_NEW?new Promise(ok=>{const T0=performance.now(),[u,v]=pixOf(DOCHEONG.lat,DOCHEONG.lon),k0=[(u/W-.5)*2*HX,(v/W-.5)*2*HZ],t=DEMO?+(new URLSearchParams(location.search).get('t')||(window.DEMO_DATA&&DEMO_DATA.t)||0):GROW.clock()||0;
 const o={H,W,TEX,HX,HZ,mpp,WM,GH,SEG,keep0:k0,dX:k0[0],dZ:k0[1],m:GD(Math.floor((t||480)/1440)).m},keep=(x,z)=>LANDPAINT.ss(30,46,Math.hypot(x-k0[0],z-k0[1]));
 // 저장된 마을에서 내가 만든 물도 처음부터 넣어 셈함 (다 연 뒤에 다시 칠하지 않게)
 try{const sv=DEMO?window.DEMO_DATA:GROW.read(PLACE),q=v=>(v/(2*HX)+.5)*TEX;if(sv&&sv.w){o.WM=WM.slice();for(const k of sv.w.split(';')){const[i,j]=k.split(',').map(Number);if(!Number.isFinite(i)||!Number.isFinite(j))continue;const x0=Math.max(0,Math.round(q(i*CS))),x1=Math.min(TEX,Math.round(q((i+1)*CS))),y0=Math.max(0,Math.round((j*CS/(2*HZ)+.5)*TEX)),y1=Math.min(TEX,Math.round(((j+1)*CS/(2*HZ)+.5)*TEX));for(let y=y0;y<y1;y++)o.WM.fill(1,y*TEX+x0,y*TEX+x1);}}}catch(e){}
 const done=(d,A,T)=>{LP=LANDPAINT.make({...o,WM,keep},A);LP.season(o.m);vg.putImageData(new ImageData(d,TEX,TEX),0,0);tex.needsUpdate=true;try{renderer.initTexture(tex);}catch(e){}ok({T,ms:performance.now()-T0});};
 const here=()=>{const L=LANDPAINT.make({...o,keep});L.season(o.m);const d=new Uint8ClampedArray(TEX*TEX*4);L.paint(d,0,0,TEX,TEX);done(d,L.arrays(),LANDPAINT.trees(L,o));};
 try{const w=window.LAND_W||new Worker(`data/game/js/09_landpaint.js?v=${GAME_V}`);window.LAND_W=null;w.onmessage=e=>{w.terminate();w.onmessage=w.onerror=null;LAND_JOB_T.push(e.data.ms,Math.round(e.data.at-performance.timeOrigin),Math.round(performance.now()));done(e.data.d,e.data.A,e.data.T);};w.onerror=e=>{e.preventDefault&&e.preventDefault();w.terminate();here();};w.postMessage(o);}catch(e){here();}}):null;
// 물을 만들거나 메운 자리만 다시 칠함 (땅 그림 점 자리)
function landRepaint(x0,y0,x1,y1){if(!LP)return;
 const m=44,G=TEX/2,a=Math.max(0,x0-m),b=Math.max(0,y0-m),c=Math.min(TEX,x1+m),d=Math.min(TEX,y1+m),g=70;LP.dist(Math.max(0,(a>>1)-g),Math.max(0,(b>>1)-g),Math.min(G,(c>>1)+g),Math.min(G,(d>>1)+g),[a>>1,b>>1,Math.ceil(c/2),Math.ceil(d/2)]);
 const im=vg.createImageData(c-a,d-b);LP.paint(im.data,a,b,c,d);vg.putImageData(im,a,b);tex.needsUpdate=true;}
// 철이 바뀌면 여러 장면에 나눠 새로 칠해 둔 뒤 한 번에 바꿈
let landSeason=null;function landMonth(m){if(!LP||!LP.season(m))return;if(typeof FOREST!=='undefined'&&FOREST)FOREST.season();landSeason={y:0,im:vg.createImageData(TEX,TEX)};}
function landTick(){const q=landSeason;if(!q)return;const y1=Math.min(TEX,q.y+48),h=y1-q.y;LP.paint(q.im.data.subarray(q.y*TEX*4,y1*TEX*4),0,q.y,TEX,y1);q.y=y1;if(y1>=TEX){landSeason=null;vg.putImageData(q.im,0,0);tex.needsUpdate=true;}}
