// ════════════════════════════════════════════════════════════════
// 79. 기차역 (5.2.0) — 도청신도시 역 · 내 마을 기차역 · 간이역 · 화물역 · 타는 곳 지붕
//   · 미리 구운 모형에 역 이름만 그때그때 써 넣음 · 나무는 계절 따라 바뀌는 나무 (79_green520)
//   · 밤에는 창문과 등에 불이 들어옴 · 기차가 서는 자리와 길 잇기는 전과 같음 (79_rail257 · 79_rail290)
// ════════════════════════════════════════════════════════════════
const STATION520=(()=>{if(typeof GREEN520==='undefined'||!GREEN520||!MINI300.D.stMain)return null;
 const T=THREE,PI=Math.PI,{sin,cos,max,min}=Math,D=MINI300.D,LV0=5.6;
 // 높이 맞추기 : 승강장이 더 높으면 아래층 벽만 늘림
 const GE=new Map();function geo(id,up=0){const k=id+up.toFixed(2);if(GE.has(k))return GE.get(k);let g=MINI300.geo(id);if(up>.01){const n=g.clone(),p=n.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>4.0)p.setY(i,y+up);}n.computeBoundingSphere();g=n;}GE.set(k,g);return g;}
 // 불 켜지는 면만 따로
 const GL=new Map();function glow(id,up=0){const k=id+up.toFixed(2);if(GL.has(k))return GL.get(k);const g=geo(id,up).attributes,d=D[id],I=new Uint16Array(MINI_IMG.bin,d.g[0],d.g[1]),n=I.length,P=new Float32Array(n*9),N=new Float32Array(n*9),U=new Float32Array(n*6);for(let q=0;q<n;q++){const t=I[q]*3;P.set(g.position.array.subarray(t*3,t*3+9),q*9);N.set(g.normal.array.subarray(t*3,t*3+9),q*9);U.set(g.uv.array.subarray(t*2,t*2+6),q*6);}const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('uv',new T.BufferAttribute(U,2));o.computeBoundingSphere();GL.set(k,o);return o;}
 const mesh=(id,up)=>{const m=new T.Mesh(geo(id,up),MINI300.mat(D[id].s));m.castShadow=m.receiveShadow=true;return m;};
 // ── 이름판 : 글씨만 그림으로 (글꼴이 늦게 오면 다시 씀) ──
 const NM=new Map();function sign(t,w,h,bg,fg){const k=[t,w,h,bg,fg].join('|');if(NM.has(k))return NM.get(k);const H=128,W=Math.round(H*w/h),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),tx=new T.CanvasTexture(c),draw=()=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=fg;let s=84;x.textAlign='center';x.textBaseline='middle';do{x.font=s+'px Jua,JuaFull,"Malgun Gothic",sans-serif';s-=4;}while(x.measureText(t).width>W-36&&s>24);x.fillText(t,W/2,H/2+4);tx.needsUpdate=true;};tx.encoding=T.sRGBEncoding;tx.anisotropy=4;draw();if(document.fonts&&document.fonts.load)document.fonts.load('60px Jua',t).then(draw,()=>{});const m=new T.MeshBasicMaterial({map:tx,toneMapped:false});m.userData.growSign=true;NM.set(k,m);return m;}
 function plate(g,t,w,h,x,y,z,ry,bg,fg){const m=new T.Mesh(new T.PlaneGeometry(w,h),sign(t,w,h,bg,fg));m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m;}
 const bx=(g,c,x,y,z,w,h,d,ry=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=true;g.add(m);return m;};
 const lampM=growGlowMaterial(0xffdf9d,'park');
 // 앞마당 나무 · 가로등 : 역마다 다른 자리  [나무, x, z, 크기]
 const YD={stMain:{t:[['trCherry',-11.2,7.4,.95],['trMaple',-7.0,7.7,.78],['trCherry',11.2,7.4,.95],['trMaple',7.0,7.7,.78]],l:[[-5.9,8.2],[5.9,8.2]]},stCity:{t:[['trCherry',-12.2,8.0,1.0],['trMaple',-7.2,8.7,.82],['trCherry',12.2,8.0,1.0],['trMaple',7.2,8.7,.82]],l:[[-4.0,9.2],[4.0,9.2]]},stHalt:{t:[['trGiant',-9.6,-4.2,.72],['trMaple',9.8,-3.6,1.1],['trCherry',11.8,4.4,1.0],['trCherry',-12.2,6.2,.9],['trPine',8.0,-7.4,1.1]],l:[[-3.0,8.2],[3.0,8.2]]},stFreight:{t:[['trPine',-12.8,-1.6,.9],['trPine2',12.9,8.4,.9]],l:[[-7.4,9.2],[7.4,9.2]]}};
 function build(kind,name,up=0){const g=new T.Group();g.add(mesh(kind,up));const Y=YD[kind],y0=kind==='stMain'?0:.18;g.add(GREEN520.bag(Y.t.map(([k,x,z,s],i)=>[k,x,y0-.03,z,i*1.9,s]),'tree'));g.add(GREEN520.bag(Y.l.map(([x,z])=>['wfLamp',x,y0,z,x<0?0:PI,1]),'nat'));for(const[x,z]of Y.l){const m=new T.Mesh(new T.BoxGeometry(.18,.20,.18),lampM);m.position.set(x+(x<0?.4:-.4),y0+2.52,z);g.add(m);}
  if(kind==='stMain'){bx(g,'#6b4630',0,5.42,4.95,7.5,1.24,.16);for(const q of[-2.6,2.6])bx(g,'#6b4630',q,5.3,4.4,.14,.14,1.2);plate(g,name,7.2,1.0,0,5.42,5.045,0,'#23465c','#fff6dc');}
  else if(kind==='stCity'){const y=6.62+up;bx(g,'#6b4630',0,y,4.36,10.4,1.62,.18);plate(g,name,10.0,1.30,0,y,4.462,0,'#23465c','#fff6dc');for(const s of[-1,1])bx(g,'#6b4630',s*3.6,y-.9,4.36,.22,.7,.16);plate(g,'기차 타는 곳',2.9,.52,0,4.02,4.06,0,'#23465c','#fff6dc');}
  else if(kind==='stHalt'){bx(g,'#8a5a3a',0,3.98,3.26,4.5,.92,.12);plate(g,name,4.24,.72,0,3.98,3.33,0,'#fffaf0','#3a4a42');}
  g.userData.native222='station520';g.userData.st520=[kind,up];return g;}
 // ── 타는 곳 ──  g : 선로가 가운데(x=0)인 묶음, side : 어느 쪽 · 길이 24
 function deck(w,l){const g=new T.PlaneGeometry(w,l).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w/1.25,u.getY(i)*l/1.25);return new T.Mesh(g,MINI300.mat('@walk'));}
 function platform(g,side,name){const s=side||1;bx(g,'#cfc4ae',s*2.6,.09,0,2.5,.40,24);const d=deck(2.5,24);d.position.set(s*2.6,.300,0);d.receiveShadow=true;g.add(d);bx(g,'#e9c35b',s*1.78,.305,0,.20,.03,24);bx(g,'#fbf6e8',s*1.42,.30,0,.14,.05,24);
  g.add(GREEN520.bag([-6,6].map(z=>['stCan',s*3.02,.29,z,s>0?0:PI,.86,.96]),'stn3'));if(name)for(const z of[-6,6])plate(g,name,1.30,.40,s*(3.02+.70*.86-.06),1.86,z+(s>0?-1:1)*5.05*.86,s>0?-PI/2:PI/2,'#fffaf0','#24506b');g.userData.can520=1;}
 // ── 밤 불빛 : 지어 놓은 역과 도청신도시 역 ──
 const ND=new T.Group();ND.visible=false;scene.add(ND);let sig='',nt=0;const DEMOS=[],HD_FIXED=[];
 function lights(){const L=DEMOS.map(g=>g);for(const o of built)if(o.t>=1&&!o.dead)o.m.userData.st520&&L.push(o.m);const s=L.map(g=>g.uuid).join();if(s===sig)return;sig=s;for(const m of ND.children.slice())ND.remove(m);for(const g of L){g.updateMatrixWorld(true);const[k,up]=g.userData.st520,m=new T.Mesh(glow(k,up),MINI300.lampMat(D[k].s));m.matrixAutoUpdate=false;m.matrix.copy(g.matrixWorld);m.raycast=()=>{};ND.add(m);}ND.updateMatrixWorld(true);}
 {const f=chunkTick;chunkTick=function(dt){f(dt);const t=performance.now();if(t-nt<900)return;nt=t;const on=!!lastNight;if(on)lights();if(ND.visible!==on)ND.visible=on;};}
 // ── 갈아 끼우기 ──
 const demo=(x,z,y,name,parent,angle)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);bx(g,'#d2c6b0',0,-.42,0,26,.72,18);const b=build('stMain',name.split(' · ')[0]);b.traverse(o=>o.updateMatrix());g.add(b);DEMOS.push(b);HD_FIXED.push({m:b,g:b,uid:900000+HD_FIXED.length,t:1,fixedHD:true});return g;};
 // 비탈에 앉은 역 : 돌 축대 · 길에서 올라오는 양쪽 계단 · 마당 난간
 const STM=(()=>{let m=null;return()=>m||(m=new T.MeshStandardMaterial({map:RTEX.on&&(window.ROAD_IMG||{}).stone?RTEX.tex('stone'):null,color:'#e9dfcd',roughness:.95}));})();
 function stone(w,h,d){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,q=2.3;for(let i=0;i<24;i++){const f=i>>2,[a,b]=f<2?[d,h]:f<4?[w,d]:[w,h];u.setXY(i,u.getX(i)*a/q,u.getY(i)*b/q);}return g;}
 function wall(g,x0,z0,y0,low,rot){const c=cos(rot),s=sin(rot),gy=(x,z)=>groundAt(x0+x*c+z*s,z0-x*s+z*c)-y0,L=[],put=(x,y,z,w,h,d)=>{const m=new T.Mesh(stone(w,h,d),STM());m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;L.push(m);},H=max(.4,y0-low+.4);put(0,-.10-H/2,0,26,H,18);
  const R=[],rail=(x1,z1,x2,z2)=>{const l=Math.hypot(x2-x1,z2-z1),n=max(1,Math.round(l/2)),a=Math.atan2(-(z2-z1),x2-x1);for(let i=0;i<n;i++){const t=(i+.5)/n;R.push(['wfRail',x1+(x2-x1)*t,0,z1+(z2-z1)*t,a,1,1,l/n/2]);}};
  const HF=-Math.min(gy(-6,9.8),gy(0,9.8),gy(6,9.8));if(HF>.5){const X0=10.6,N=Math.floor(X0/.40)-3;for(const e of[-1,1]){let ph=.26,hh=-gy(e*4,9.8);ph=max(.20,min(.46,(hh+.2)/N));let i=0,x=0,y=0;for(;i<N;i++){x=e*(X0-i*.40);y=-(i+1)*ph;const f=gy(x,9.8);if(y<f+.04)break;const b=Math.min(f,gy(x,10.6))-.3;put(x,(y+b)/2,9.78,.42,y-b,1.5);}if(i>2){const xa=e*X0,xb=e*(X0-(i-1)*.40),l=abs5(xb-xa),n=max(1,Math.round(l/2)),dy=-(i-1)*ph;for(let q=0;q<n;q++){const t=(q+.5)/n,xl=e>0?xb:xa,xr=e>0?xa:xb,yl=e>0?dy-ph:-ph,yr=e>0?-ph:dy-ph;R.push(['wfRail',xl+(xr-xl)*t,yl+(yr-yl)*t,10.46,0,1,1,l/n/2,(yr-yl)/l]);}}}
   rail(-9.7,8.85,9.7,8.85);for(const e of[-1,1]){rail(e*11.5,8.85,e*12.85,8.85);rail(e*12.85,8.85,e*12.85,2.6);}}
  if(R.length)g.add(GREEN520.bag(R,'nat'));for(const m of L)g.add(m);}
 const abs5=Math.abs;
 const one={};for(const[k,id]of[['railStation','stMain'],['railHalt','stHalt'],['railFreight','stFreight']])MAKE[k]=()=>{const g=build(id,B[k].n);if(id==='stMain'){bx(g,'#d8ccb6',0,.02,0,28,.10,20);}return g;};
 const city=(lv,nm)=>build('stCity',nm,max(0,lv-LV0));
 return{build,demo,platform,city,deck,plate,wall,hdFixed:()=>HD_FIXED};})();
