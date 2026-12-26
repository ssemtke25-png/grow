// 5.1.0 : 물놀이장 — 튜브 타고 둥둥 · 큰 물바가지 · 버섯 분수 · 물미끄럼틀 · 튜브 경주 · 카피바라 온천
//   · 물길은 둥근 네모 고리 하나. 가만히 있어도 물살을 따라 한 바퀴 돎 (at : 물길을 따라간 거리 s 와 옆으로 비낀 정도 o → 자리)
//   · 물은 땅보다 조금 높은 불투명한 면이라, 몸을 낮추면 아래가 저절로 물에 잠겨 보임
//   · 물방울 · 물결 고리는 한 덩이로 묶어 그림(그리기 한 번씩). 소리는 모두 만들어 냄
const POOL510=(()=>{
 const C=SCHOOL400,Q=ARCADE500,{I8,A,T,R,wrap,lerp,ez,clamp,hud,big,gauge,bub,hipHero,hipKid,setHE,mesh,S,X,PL,stop,staff,run}=C,{SFX,BGM,begin,float,folk}=Q,{F,Plan,reg,say,openCard,shut,pick,V,DD}=I8,{HE,el}=A,PI=Math.PI,{sin,cos,min,max,abs,floor,round,hypot,atan2,sqrt,random}=Math;
 const W=27,D=19,HX=7.6,HZ=3.6,RR=3.0,CW=2.0,WY=.10,OX=HX-RR,OZ=HZ-RR,LX=2*OX,LZ=2*OZ,AQ=PI/2*RR,LEN=2*LX+2*LZ+4*AQ,cur=.95;
 const md=s=>((s%LEN)+LEN)%LEN;
 // 물길 : 뒤(←) → 왼쪽(↓) → 앞(→) → 오른쪽(↑). o 는 바깥이 +
 const P0={x:0,z:0,h:0,nx:0,nz:0};
 function at(s,o=0,p=P0){s=md(s);let x,z,nx,nz,tx,tz,a;const set=(X,Z,NX,NZ,TX,TZ)=>{x=X;z=Z;nx=NX;nz=NZ;tx=TX;tz=TZ;},arc=(cx,cz,NX,NZ,TX,TZ)=>set(cx+NX*RR,cz+NZ*RR,NX,NZ,TX,TZ);
  if(s<LX)set(OX-s,-HZ,0,-1,-1,0);else if((s-=LX)<AQ){a=s/RR;arc(-OX,-OZ,-sin(a),-cos(a),-cos(a),sin(a));}else if((s-=AQ)<LZ)set(-HX,-OZ+s,-1,0,0,1);else if((s-=LZ)<AQ){a=s/RR;arc(-OX,OZ,-cos(a),sin(a),sin(a),cos(a));}
  else if((s-=AQ)<LX)set(-OX+s,HZ,0,1,1,0);else if((s-=LX)<AQ){a=s/RR;arc(OX,OZ,sin(a),cos(a),cos(a),-sin(a));}else if((s-=AQ)<LZ)set(HX,OZ-s,1,0,0,-1);else{s-=LZ;a=s/RR;arc(OX,-OZ,cos(a),-sin(a),-sin(a),-cos(a));}
  p.x=x+nx*o;p.z=z+nz*o;p.nx=nx;p.nz=nz;p.h=atan2(tx,tz);p.tx=tx;p.tz=tz;return p;}
 const SB=LX+AQ+LZ*.5,SM=2*LX+3*AQ+LZ*1.5;   // 물바가지 · 버섯이 있는 곳
 const near=(x,z)=>{let b=1e9,k=0;for(let i=0;i<120;i++){const p=at(i*LEN/120),d=(p.x-x)**2+(p.z-z)**2;if(d<b){b=d;k=i*LEN/120;}}const p=at(k);return{s:md(k+(x-p.x)*p.tx+(z-p.z)*p.tz),o:(x-p.x)*p.nx+(z-p.z)*p.nz};};

 // ════ 1. 물 소리 ════
 // 긴 소리 (1초가 넘는 것) : 되풀이되는 바람 소리를 걸러서
 let LB=null;const ln=(t,l,g,f0,f1,Q1,ty,at)=>{const a=SFX.ac();if(!a)return;if(!LB||LB.sampleRate!==a.sampleRate){const m=a.sampleRate*3;LB=a.createBuffer(1,m,a.sampleRate);const y=LB.getChannelData(0);for(let i=0;i<m;i++)y[i]=random()*2-1;}const s=a.createBufferSource(),b=a.createBiquadFilter(),k=a.createGain(),n=a.currentTime+t;s.buffer=LB;b.type=ty;b.Q.value=Q1;b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(f1,n+l);k.gain.setValueAtTime(0,n);k.gain.linearRampToValueAtTime(g,n+at);k.gain.setValueAtTime(g,n+l*.45);k.gain.exponentialRampToValueAtTime(.0004,n+l);s.connect(b);b.connect(k);k.connect(SFX.O);s.start(n,random()*.3);s.stop(n+l+.02);};
 const W5={
  brook(g){SFX.loop('wtr',a=>{const m=a.sampleRate,B=a.createBuffer(1,m*3,m),y=B.getChannelData(0);let l=0;for(let i=0;i<m*3;i++){l+=(random()*2-1-l)*.35;y[i]=l;}const f=floor(m*.2);for(let i=0;i<f;i++){const k=i/f;y[i]=y[i]*k+y[m*3-f+i]*(1-k);}const s=a.createBufferSource();s.buffer=B;s.loop=true;s.loopEnd=3-.2;const b=a.createBiquadFilter(),q=a.createGain(),lo=a.createOscillator(),lg=a.createGain();b.type='bandpass';b.frequency.value=620;b.Q.value=.5;lo.frequency.value=.23;lg.gain.value=170;lo.connect(lg);lg.connect(b.frequency);q.gain.value=0;s.connect(b);b.connect(q);q.connect(SFX.O);s.start();lo.start();return{g:q,n:[s,lo],f(){}};});SFX.gainTo('wtr',g);},
  rain(g){SFX.loop('wrn',a=>{const m=a.sampleRate,B=a.createBuffer(1,m*2,m),y=B.getChannelData(0);for(let i=0;i<m*2;i++)y[i]=random()*2-1;const s=a.createBufferSource(),b=a.createBiquadFilter(),q=a.createGain();s.buffer=B;s.loop=true;b.type='highpass';b.frequency.value=2100;q.gain.value=0;s.connect(b);b.connect(q);q.connect(SFX.O);s.start();return{g:q,n:[s],f(){}};});SFX.gainTo('wrn',g);},
  drop(g=.1){const f=R(700,1300);SFX.tn(0,.07,g,f,f*1.9,'sine',.004);},
  kick(){SFX.nz(0,.20,.30,1500,700,.6);SFX.nz(.03,.32,.16,3200,1500,.5);for(let i=0;i<3;i++)SFX.tn(.08+i*.06+random()*.05,.07,.05,R(600,1000),R(1300,1900),'sine',.004);},
  splash(v=1){SFX.nz(0,.55,.52*v,900,300,.5,'lowpass');SFX.nz(.02,.75,.34*v,2600,900,.5);SFX.tn(0,.30,.34*v,170,70);for(let i=0;i<7;i++)SFX.tn(.18+i*.075+random()*.05,.08,.055*v,R(500,900),R(1200,2000),'sine',.004);},
  pour(){ln(0,1.8,.42,1500,420,.45,'lowpass',.10);ln(.05,1.7,.24,3600,1500,.4,'bandpass',.12);SFX.tn(.35,.5,.26,120,60);for(let i=0;i<12;i++)SFX.tn(.9+i*.09+random()*.06,.08,.05,R(500,900),R(1200,2000),'sine',.004);},
  bell(){for(let i=0;i<4;i++)SFX.modal(i*.20,.13,[[1660,.34,1],[2790,.22,.5],[4200,.12,.3]]);},
  whoosh(){ln(0,2.5,.20,500,1800,.7,'bandpass',.6);},
  duck(){for(const t of[0,.13]){SFX.tn(t,.10,.16,620,430,'sawtooth',.006);SFX.nz(t,.08,.10,1500,900,1.6);}},
  capy(){SFX.capy();},step(i){SFX.tn(0,.06,.07,300+i*26,undefined,'triangle');}};
 // 느긋한 배경 음악 : 우쿨렐레를 뜯는 듯한 소리 (새로 지은 가락)
 const BG=(()=>{let nt=0,i=0,g=null,go=0;const CH=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67],[60,64,67,72],[64,67,71,76],[53,57,60,65],[55,59,65,67]],ML=[76,0,79,0,0,76,74,72, 72,0,0,69,0,72,74,0, 77,0,76,0,72,0,69,0, 74,0,0,0,0,0,71,74, 76,0,79,0,0,84,83,79, 79,0,0,76,0,0,74,76, 77,76,74,0,72,0,69,0, 71,0,74,0,0,0,0,0],PT=[0,2,1,3,2,1,3,2],st=.268;
  const pl=(t,n,v)=>{const a=SFX.O.context,o=a.createOscillator(),o2=a.createOscillator(),k=a.createGain(),b=a.createBiquadFilter();o.type='triangle';o2.type='sine';o.frequency.value=SFX.midi(n);o2.frequency.value=SFX.midi(n)*2.003;b.type='lowpass';b.frequency.setValueAtTime(3200,t);b.frequency.exponentialRampToValueAtTime(700,t+.35);k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(v,t+.004);k.gain.exponentialRampToValueAtTime(.0004,t+.62);o.connect(b);o2.connect(b);b.connect(k);k.connect(g);o.start(t);o2.start(t);o.stop(t+.65);o2.stop(t+.65);};
  const wh=(t,n,v,l)=>{const a=SFX.O.context,o=a.createOscillator(),k=a.createGain();o.type='sine';o.frequency.setValueAtTime(SFX.midi(n)*.985,t);o.frequency.linearRampToValueAtTime(SFX.midi(n),t+.05);k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(v,t+.04);k.gain.setValueAtTime(v,t+l*.6);k.gain.linearRampToValueAtTime(0,t+l);o.connect(k);k.connect(g);o.start(t);o.stop(t+l+.02);};
  return{play(b){go=b;if(!b&&g)g.gain.setTargetAtTime(0,SFX.O.context.currentTime,.15);},tick(){const w=go&&BGM.on&&!(typeof RADIO!=='undefined'&&RADIO.S&&RADIO.S.on),a=w&&SFX.ac();if(!a){if(g&&!w)g.gain.setTargetAtTime(0,SFX.O.context.currentTime,.12);if(!w)nt=0;return;}if(!g||g.context!==a){g=a.createGain();g.connect(SFX.O);}g.gain.setTargetAtTime(.62,a.currentTime,.3);if(!nt||nt<a.currentTime-.3)nt=a.currentTime+.08;
   while(nt<a.currentTime+.30){const c=CH[(i>>3)%8],m=ML[i%64];pl(nt,c[PT[i%8]],i%8===0?.075:.050);if(i%8===0)pl(nt,c[0]-12,.075);if(m&&(i>>6)%2===0)wh(nt,m,.030,st*1.9);nt+=st;i++;}}};})();

 // ════ 2. 물 그리기 ════
 const V0=V(0,0,0),M4=new T.Matrix4(),Q4=new T.Quaternion(),S4=V(1,1,1),CC=new T.Color();
 let G=null;   // 지금 물놀이장의 살아 있는 것들
 function sweep(pr,mat,n=132){const P=[],U=[],I=[],m=pr.length;for(let i=0;i<=n;i++){const s=i/n*LEN,q=at(s);for(let j=0;j<m;j++){P.push(q.x+q.nx*pr[j][0],pr[j][1],q.z+q.nz*pr[j][0]);U.push(i/n*10,j/(m-1));}}for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;I.push(a,a+1,b,b,a+1,b+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return new T.Mesh(g,mat);}
 let TX=null;function tex(){if(TX)return TX;const wr=(c)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=SOFT_GL?1:4;return t;};
  // 물살 : 흐르는 쪽으로 길게 누운 부드러운 결 (둥근 무늬는 쓰지 않음)
  const c=document.createElement('canvas');c.width=512;c.height=256;let g=c.getContext('2d');g.fillStyle='#6cc8de';g.fillRect(0,0,512,256);const rn=I8.rng(11);for(let i=0;i<46;i++){const x=rn()*512,y=12+rn()*232,l=60+rn()*150,b=5+rn()*9,hi=rn()<.62;for(const dx of[-512,0,512]){g.save();g.translate(x+dx,y);const q=g.createLinearGradient(-l/2,0,l/2,0),k=hi?'255,255,255':'58,158,190';q.addColorStop(0,`rgba(${k},0)`);q.addColorStop(.5,`rgba(${k},${hi?.42:.30})`);q.addColorStop(1,`rgba(${k},0)`);g.strokeStyle=q;g.lineWidth=b;g.lineCap='round';g.beginPath();g.moveTo(-l/2,0);g.quadraticCurveTo(-l/6,-b*1.5,0,0);g.quadraticCurveTo(l/6,b*1.5,l/2,0);g.stroke();g.restore();}}
  const r=document.createElement('canvas');r.width=r.height=64;g=r.getContext('2d');for(const[a,w,o]of[[26,5,.75],[17,3,.35]]){g.strokeStyle=`rgba(255,255,255,${o})`;g.lineWidth=w;g.beginPath();g.arc(32,32,a,0,7);g.stroke();}
  const f=document.createElement('canvas');f.width=128;f.height=128;g=f.getContext('2d');g.clearRect(0,0,128,128);for(let i=0;i<40;i++){const x=rn()*128,y=rn()*128,l=30+rn()*70;for(const dy of[-128,0,128])for(const dx of[-128,0,128]){const q=g.createLinearGradient(0,y+dy-l/2,0,y+dy+l/2);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,`rgba(255,255,255,${.35+rn()*.4})`);q.addColorStop(1,'rgba(255,255,255,0)');g.strokeStyle=q;g.lineWidth=2+rn()*4;g.beginPath();g.moveTo(x+dx,y+dy-l/2);g.lineTo(x+dx,y+dy+l/2);g.stroke();}}
  return TX={w:wr(c),r:wr(r),f:wr(f)};}
 function water(root){const t=tex(),U={uT:{value:0}},m=new T.MeshLambertMaterial({map:t.w});m.onBeforeCompile=s=>{s.uniforms.uT=U.uT;s.fragmentShader='uniform float uT;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 w1=mapTexelToLinear(texture2D(map,vec2(vUv.x-uT*.060,vUv.y))),w2=mapTexelToLinear(texture2D(map,vec2(vUv.x*.7-uT*.026+.37,vUv.y*1.3+.21+sin(uT*.5)*.02)));vec3 wc=mix(w1.rgb,w2.rgb,.45);float e=abs(vUv.y-.5)*2.;wc=mix(wc,vec3(.86,.97,1.),smoothstep(.90,.985,e+(w2.r-.3)*.10)*.75);diffuseColor.rgb*=wc;');};
  const q=sweep([[-CW-.1,WY],[0,WY],[CW+.1,WY]],m);root.add(q);return U;}
 // 물방울 · 물결 고리
 const ND=170,NR=26;
 function drops(root){const g=new T.SphereGeometry(1,8,6);const m=new T.InstancedMesh(g,A.plain({color:'#d3f1fb',transparent:true,opacity:.80}),ND);m.frustumCulled=false;m.count=0;root.add(m);const r=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:tex().r,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),NR);r.frustumCulled=false;r.renderOrder=3;for(let i=0;i<NR;i++)r.setColorAt(i,CC.setRGB(0,0,0));r.count=0;root.add(r);return{m,r,L:[],K:[]};}
 const dropAt=(x,y,z,vx,vy,vz,r=.028)=>{const L=G.dr.L;if(L.length>=ND)L.shift();L.push([x,y,z,vx,vy,vz,r]);};
 const ring=(x,z,s=1,g=.6)=>{const K=G.dr.K;if(K.length>=NR)K.shift();K.push([x,z,0,s,g]);};
 // 첨벙 : n 개, 세기 p, 쏠리는 쪽(dx,dz)
 function burst(x,z,n,p,dx=0,dz=0,y=WY){for(let i=0;i<n;i++){const a=random()*PI*2,k=R(.25,1)*p,u=R(.6,1.25)*p;dropAt(x+cos(a)*.18,y+.05,z+sin(a)*.18,cos(a)*k*.9+dx,u*2.3,sin(a)*k*.9+dz,R(.018,.042)*(p>1.2?1.25:1));}ring(x,z,.8+p*.5,.7);}
 function dropTick(dt){const L=G.dr.L,m=G.dr.m;let n=0;for(let i=0;i<L.length;i++){const d=L[i];d[4]-=8.4*dt;d[0]+=d[3]*dt;d[1]+=d[4]*dt;d[2]+=d[5]*dt;if(d[1]<WY){if(d[6]>.034&&random()<.10&&inW(d[0],d[2]))ring(d[0],d[2],.32,.45);continue;}L[n]=d;const s=d[6]*.82;M4.compose(V0.set(d[0],d[1],d[2]),Q4.identity(),S4.set(s,s*(1+min(1.4,abs(d[4])*.22)),s));m.setMatrixAt(n,M4);n++;}L.length=n;m.count=n;if(n)m.instanceMatrix.needsUpdate=true;
  const K=G.dr.K,r=G.dr.r;let k=0;for(const q of K){q[2]+=dt;if(q[2]>1.3)continue;K[k]=q;const u=q[2]/1.3,s=q[3]*(.5+u*1.5);M4.compose(V0.set(q[0],WY+.006+k*.0004,q[1]),Q4.identity(),S4.set(s,1,s));r.setMatrixAt(k,M4);const g=q[4]*(1-u)*(1-u)*(G.day||1);r.setColorAt(k,CC.setRGB(g,g,g));k++;}K.length=k;r.count=k;if(k){r.instanceMatrix.needsUpdate=true;r.instanceColor.needsUpdate=true;}}
 const inW=(x,z)=>abs(near2(x,z))<CW;
 const near2=(x,z)=>{const ax=max(0,abs(x)-OX),az=max(0,abs(z)-OZ);return(ax||az?hypot(ax,az):max(abs(x)-OX,abs(z)-OZ))-RR;};   // 물길 가운데에서 비낀 거리

 // ════ 3. 방 ════
 const TWX=5.2,TWZ=-7.05,BX=-HX,MO=-1.05;
 const SP=[[3.0,3.02,0],[2.4,2.90,.04],[1.7,2.50,-.32],[.9,2.08,-.72],[.1,1.72,-.46],[-.6,1.38,.22],[-1.3,1.03,.84],[-2.0,.68,1.18],[-2.7,.38,1.52],[-3.2,.26,1.76]];
 const SL=(()=>{const O=[],n=6;for(let i=0;i<SP.length-1;i++){const a=SP[max(0,i-1)],b=SP[i],c=SP[i+1],d=SP[min(SP.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n;O.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)));}}O.push(SP[SP.length-1]);let l=0;const L=[0];for(let i=1;i<O.length;i++)L.push(l+=hypot(O[i][0]-O[i-1][0],O[i][1]-O[i-1][1],O[i][2]-O[i-1][2]));return{O,L,len:l};})();
 function sAt(u){u=clamp(u,0,SL.len);let i=1;while(i<SL.L.length-1&&SL.L[i]<u)i++;const a=SL.O[i-1],b=SL.O[i],f=(u-SL.L[i-1])/(SL.L[i]-SL.L[i-1]),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];return{x:TWX-3.9+lerp(a[0],b[0],f),y:lerp(a[1],b[1],f),z:TWZ+lerp(a[2],b[2],f),h:atan2(dx,dz),p:atan2(-dy,hypot(dx,dz))};}
 const stairs=u=>({x:TWX+lerp(2.62,.62,u),y:2.98*clamp(u*1.12-.06,0,1),z:TWZ,h:-PI/2});
 F.pool=R0=>{const p=Plan(W,D,R0,{door:0,win:{},crowd:9,w:'w0',f:'f0'}),s=C.season(),B=[];p.max=11;p.t.out=1;p.t.zoom=.46;p.t.zmin=.17;p.t.win={};
  for(let x=-W/2+1;x<W/2;x+=2)p.put('sfence',x,-D/2+.12);for(let z=-D/2+1;z<D/2;z+=2){p.put('sfence',-W/2+.12,z,1);p.put('sfence',W/2-.12,z,1);}for(let x=-W/2+1;x<W/2;x+=2)if(abs(x)>1.6)p.put('sfence',x,D/2-.12);
  p.put('wstower',TWX,TWZ);p.put('wslide',TWX-3.9,TWZ,0,undefined,{flat:1});[-10.6,-7.6,-4.7].forEach((x,i)=>B.push(p.put('pbed',x,-7.55,0,i)));p.put('track',4.6,7.6,2);p.put('wguard',-4.4,7.5,2);p.put('pbed',11.9,-3.6,3,3);p.put('ybench',12.1,1.0,1);p.put('ytap',12.4,5.6,1);
  p.put('ytree2',-12.3,-8.2,0,s);p.put('ytree2',12.3,-8.0,0,s);p.put('ytree2',-12.4,7.6,0,s);p.put('ytree2',12.2,8.0,0,s);p.put('yflow',-7.4,8.5);p.put('yflow',8.2,8.5,0,1);p.put('ybench',-9.6,8.2,2);p.put('ytree2',-12.5,1.2,0,s);
  p.spot(-11.2,3.0).spot(11.2,3.2).spot(0,7.6).spot(-11.4,-3.4).spot(8.6,-7.6);
  p.t.obs=[];for(let z=-5.7;z<5.7;z+=.6){const c=z+.3,az=max(0,abs(c)-OZ),r=RR+CW+.42,x=abs(c)>OZ+r?0:OX+sqrt(max(0,r*r-az*az));if(x)p.t.obs.push([-x,z,x,z+.6,.12]);}
  p.post(-4.4,6.3,0);p.cast=cast;p.build=build;
  const m=C.hooks({fl:[p],fix:1,hi:'물놀이장이에요! 튜브 타고 둥둥 떠다녀 볼까요?',job:'물에 들어가기 전에 준비 운동과 구명조끼 꼭이에요!',need:NEED});m.ground=paint;m.light=(X1,q)=>{C.outLight(q,.52);if(G){const h=(gameMin/60)%24,d=.52+.48*ez(5.6,7.4,h)*(1-ez(17.8,19.8,h));G.day=d;for(const m of G.lit)m.color.setRGB(.95*d,.99*d,d);}};
  const cl=m.closed;m.closed=()=>{const q=PL();if(q&&q.off){S().pl=null;try{q.off();}catch(e){console.warn('물놀이장',e);}}BG.play(0);if(CAPY710)CAPY710.drop();for(const k of['wtr','wrn'])SFX.end(k);document.body.classList.remove('arcplay');G=null;cl();};
  m.tick=(X1,dt)=>{dt=min(dt,.12);tick(X1,dt);C.base(X1,dt);BG.tick();Q.floatTick(dt);};m.more=more;m.sp=()=>3.0;m.bar=(X1,b,bt)=>{bt(b,BGM.on?'음악 켜짐':'음악 꺼짐',()=>{BGM.set(!BGM.on);X1.mk=(X1.mk||0)+1;A.key();});};return m;};
 const NEED=['wsroof','tubea','tubed','tubec','wbframe','wbucket','wmush','capyspa','wball','vest','yflow'];
 const paint=()=>C.ground(W,D,'pool',g=>{g.fillStyle='#ecdcc0';C.rrect(g,-W/2+.5,-D/2+.5,W-1,D-1,1.3);g.fill();g.strokeStyle='rgba(150,110,70,.13)';g.lineWidth=.045;for(let x=-12;x<=12;x+=1.5){g.beginPath();g.moveTo(x,-D/2+.6);g.lineTo(x,D/2-.6);g.stroke();}for(let z=-7.5;z<=7.5;z+=1.5){g.beginPath();g.moveTo(-W/2+.6,z);g.lineTo(W/2-.6,z);g.stroke();}
  g.fillStyle='#cf9f6c';C.rrect(g,-12.4,-8.9,9.4,2.9,.25);g.fill();for(let x=-12.0;x<-3.1;x+=.42){g.fillStyle='rgba(110,66,30,.20)';g.fillRect(x,-8.9,.035,2.9);}g.fillStyle='#8fd3e2';C.rrect(g,2.9,-8.9,6.3,2.9,.35);g.fill();g.fillStyle='#e6cda0';C.rrect(g,-1.4,D/2-1.2,2.8,1.4,.3);g.fill();
  // 물가 둘레 밝은 띠
  g.strokeStyle='#f8efdc';g.lineWidth=1.5;C.rrect(g,-HX-CW-.4,-HZ-CW-.4,2*(HX+CW+.4),2*(HZ+CW+.4),RR+CW+.4);g.stroke();},3);
 const EX=[['도담','boy',9],['새봄','girl',8],['한결','boy',10],['보람','girl',9],['정숙','woman',38],['영수','man',41],['순덕','grandma',68],['가람','boy',7]];
 function cast(X1,V1){const c=f=>V1.filter(p=>!p.staff&&f(p)).length,add=(q,i)=>{const p={id:'물'+i+X1.s,name:q[0],age:q[2],kind:q[1],res:null,x:0,z:0,y:0,h:0,sw:0,sm:0,wait:2,st:0,cust:1};V1.push(p);const m=A.near(R(-9,9),R(6.6,8));if(m){p.x=A.cx5(m[0]);p.z=A.cz5(m[1]);}};
  EX.forEach((q,i)=>{const n=q[2]<14?5:q[2]>=60?1:2,f=q[2]<14?p=>p.age<14:q[2]>=60?p=>p.age>=60:p=>p.age>=19&&p.age<60;if(c(f)<n)add(q,i);});C.dress(V1);for(const p of V1){p.sit=null;p.go=null;p.keep=0;}const t=V1.find(p=>p.staff);if(t)t.role='안전요원';X1.sc=X1.sc||{};X1.scNew=1;}

 // ════ 4. 짓기 ════
 const TS=.86,TK=[['tubec',0],['tubed',0],['tubea',0],['tubea',1],['tubea',2],['tubea',3],['tubea',4]],TN={tubec:'카피바라 튜브',tubed:'오리 튜브',tubea:'줄무늬 튜브'};
 let pick0=0;
 function tube(k,s=TS){const m=mesh(TK[k][0],TK[k][1]);m.scale.setScalar(s);m.rotation.order='YXZ';m.userData.k=k;G.root.add(m);return m;}
 function build(X1){const s=C.reset(),root=A.O().root;s.po=1;G={root,t:0,lit:[],F:[],wet:0,tip:{f:.2,st:0,t:0,a:0},yw:0,off:0};BG.play(1);
  root.add(sweep([[CW-.02,-.02],[CW-.02,.13],[CW+.05,.17],[CW+.30,.17],[CW+.37,.13],[CW+.37,-.02]],A.plain({color:'#fffaf0'})));root.add(sweep([[-CW+.02,-.02],[-CW+.02,.13],[-CW-.05,.17],[-CW-.24,.17],[-CW-.32,.13]],A.plain({color:'#fffaf0',side:T.DoubleSide})));
  {const P=[0,.128,0],I=[],n=64;for(let i=0;i<n;i++){const q=at(i/n*LEN,-CW-.28);P.push(q.x,.128,q.z);I.push(0,1+i,1+(i+1)%n);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();root.add(new T.Mesh(g,A.plain({color:['#a5cf78','#acd680','#c3bf74','#c6cf9f'][C.season()],side:T.DoubleSide})));}
  G.w=water(root);G.dr=drops(root);
  const put=(id,x,y,z,r=0,sc=1)=>{const m=mesh(id);m.position.set(x,y,z);m.rotation.y=r;m.scale.setScalar(sc);root.add(m);return m;};
  put('wbframe',BX,0,0);G.bk=put('wbucket',BX,3.10,0);{const q=at(SM,MO);G.mu=[q.x,q.z];put('wmush',q.x,-.05,q.z,0,.98);}if(CAPY710)CAPY710.build(root,.12);else put('capyspa',0,.12,0);put('wsroof',TWX,3.0,TWZ);put('yflow',-3.9,.12,0,PI/2,.8);put('yflow',3.9,.12,0,PI/2,.8);
  // 쏟아지는 물 · 버섯 물막
  const fm=(o)=>new T.MeshBasicMaterial({color:'#f2fcff',map:tex().f.clone(),transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false});const mk=(r0,r1,h,o,rx,ry)=>{const m=fm(o);m.map.needsUpdate=true;m.map.repeat.set(rx,ry);const g=new T.CylinderGeometry(r0,r1,h,22,1,true);g.translate(0,-h/2,0);const q=new T.Mesh(g,m);q.renderOrder=4;root.add(q);G.lit.push(m);return q;};
  G.fall=mk(.36,.60,1,.92,2,1);G.fall.visible=false;G.core=mk(.20,.40,1,.80,1,1);G.core.visible=false;G.cur=mk(1.03,1.13,1.84,.62,6,1);G.cur.position.set(G.mu[0],1.94,G.mu[1]);
  // 비치볼 둘 · 임자 없는 튜브 하나
  G.ball=[0,1].map(i=>{const m=mesh('wball');m.scale.setScalar(.9);root.add(m);const f={m,s:LEN*(.2+i*.5),o:i?.9:-.5,v:cur,vo:0,r:.24,ball:1,ph:i*2,sp:0,wo:0,wt:1};G.F.push(f);return f;});}
 const flo=(o)=>{const f=Object.assign({s:0,o:0,v:cur,vo:0,r:.44,ph:random()*6,sp:0,wo:R(-.9,.9),wt:0},o);place(f);G.F.push(f);return f;};
 const place=f=>{const q=at(f.s,f.o);f.x=q.x;f.z=q.z;f.hd=f.h=q.h;f.bob=0;f.tl=0;};
 const unflo=f=>{if(!f)return;G.F=G.F.filter(q=>q!==f);if(f.m&&f.m.parent)f.m.parent.remove(f.m);f.gone=1;};

 // ════ 5. 물살 ════
 function flow(dt){const F1=G.F,me=F1.find(f=>f.me&&f.fl);if(me){let n=0;for(const f of F1)if(f.who&&n<3&&!f.rc1){n++;let d=f.s-me.s;if(d<-LEN/2)d+=LEN;if(d>LEN/2)d-=LEN;const w=[1.7,2.9,-1.3][n-1];if(!me.rc)f.tv=cur*(1+clamp((w-d)*.10,-.28,.42));}}for(const f of F1){const tv=(f.tv||cur)*(1-.18*abs(f.o)/CW);f.v+=(tv-f.v)*min(1,dt*(f.v>tv?.9:1.4));f.wt-=dt;if(!f.me&&f.wt<0){f.wt=R(3,7);f.wo=R(-1.25,1.25);}if(!f.me)f.vo+=(clamp((f.wo-f.o)*.25,-.16,.16)-f.vo)*min(1,dt*1.2);else{f.vo*=Math.exp(-dt*1.7);const d=md(SB-f.s);if(d<5.5&&!(f.pd>0))f.vo+=(-f.o*.55-f.vo)*min(1,dt*2);}f.s=md(f.s+f.v*dt);f.o+=f.vo*dt;const mx=CW-f.r-.06;if(abs(f.o)>mx){f.o=clamp(f.o,-mx,mx);if(abs(f.vo)>.35&&f.me)bump(f);f.vo*=-.35;}f.sp*=Math.exp(-dt*.9);}
  // 서로 통통
  for(let i=0;i<F1.length;i++)for(let j=i+1;j<F1.length;j++){const a=F1[i],b=F1[j];let ds=a.s-b.s;if(ds>LEN/2)ds-=LEN;if(ds<-LEN/2)ds+=LEN;const d2=a.o-b.o,l=hypot(ds,d2),r=a.r+b.r;if(l<r&&l>1e-4){const k=(r-l)/l*.5,wa=a.ball?1.6:b.ball?.4:1,wb=2-wa;a.s=md(a.s+ds*k*wa);b.s=md(b.s-ds*k*wb);a.o+=d2*k*wa;b.o-=d2*k*wb;const rv=((a.v-b.v)*ds+(a.vo-b.vo)*d2)/l;if(rv<0){const p=-rv*.85;a.v+=ds/l*p*wa*.9;b.v-=ds/l*p*wb*.9;a.vo+=d2/l*p*wa;b.vo-=d2/l*p*wb;a.sp+=d2>0?p:-p;b.sp-=d2>0?p:-p;if(p>.3&&(a.me||b.me))bump(a.me?a:b,p);}}}
  for(const f of F1){const q=at(f.s,f.o);f.x=q.x;f.z=q.z;f.ph+=dt*1.7;f.bob=sin(f.ph)*.018;f.hd=q.h;f.ro=(f.ro||0)+f.sp*dt*2.2;f.ro+=-f.ro*min(1,dt*.5);f.h=q.h+sin(f.ph*.37)*.22+f.ro+(f.o1||0);f.tl=sin(f.ph*.8)*.035;f.rp=(f.rp===undefined?random():f.rp)-dt*(.35+f.v*.5);if(f.rp<0){f.rp=1;ring(f.x,f.z,f.ball?.55:.95,.34);}
   if(f.m){f.m.position.set(f.x,WY+(f.ball?.16:.055)+f.bob,f.z);if(f.ball)f.m.rotation.set(f.s*1.3,f.ph*.2,0);else f.m.rotation.set(f.tl,f.h,sin(f.ph*.6)*.03);}}}
 let bT=0;function bump(f,p=.4){if(G.t-bT<.5)return;bT=G.t;SFX.tn(0,.13,.22*min(1,p*1.6),190,120);SFX.nz(0,.08,.12,600,300,.7);if(f&&f.m)burst(f.x,f.z,4,.45);}
 // 물바가지 : 차오르다가 기울어짐. 주인공이 지나갈 때를 맞춤
 const wetHero=(k,t)=>{G.wet=max(G.wet,k);if(t)say(t);};
 function bucket(dt){const b=G.tip,p=PL(),f=p&&p.f;let d=99;if(f){d=SB-.10-f.s;if(d<-LEN/2)d+=LEN;}
  if(!b.st){b.f=min(1,b.f+dt/12);const go=f&&f.fl?d>0&&d<f.v*1.62+.05&&b.f>.35:b.f>=1&&(!f||d>9||d<-2);if(go){b.st=1;b.t=0;const n=hypot(HE.x-BX,HE.z)<9;if(n)W5.bell();if(f&&d<3)float('조심!',BX,2.0,-.4,'#fff',1.1);}}
  else{b.t+=dt;const q=b.t;if(q<1.05)b.a=sin(q*22)*.05*min(1,q*2);else if(q<1.45)b.a=-ez(1.05,1.45,q)*2.15;else if(q<2.7)b.a=-2.15+sin(q*5)*.04;else b.a=-2.15*(1-ez(2.7,3.7,q));if(b.st===1&&q>1.22){b.st=2;b.w=0;if(hypot(HE.x-BX,HE.z)<13)W5.pour();}if(q>3.75){b.st=0;b.f=0;b.a=0;b.w=0;}
   if(b.st===2){const e=q-1.22,z=-.62,y1=2.35,top=y1-max(0,e-1.25)**2*4.5,bot=max(WY,y1-.4-e*e*6.5-e*1.6),on=top>bot+.05&&e<2.1;for(const[m,k]of[[G.fall,1],[G.core,1.6]]){m.visible=on;m.position.set(BX,top,z);m.scale.set(1,max(.01,top-bot),1);m.material.map.offset.y=(m.material.map.offset.y+dt*2.2*k)%1;}
    if(on&&bot<=WY+.01){b.w+=dt*46;while(b.w>1){b.w--;const a=random()*PI*2,k=R(.6,2.0);dropAt(BX+cos(a)*.5,WY+.06,z+sin(a)*.5,cos(a)*k,R(1.2,3.2),sin(a)*k,R(.022,.05));}b.r=(b.r||0)-dt;if(b.r<0){b.r=.16;ring(BX+R(-.3,.3),z+R(-.3,.3),2.1,.5);}
     for(const o of G.F){const l=hypot(o.x-BX,o.z-z);if(l<1.0&&!(o.wetT>G.t)){o.wetT=G.t+2.5;o.ph+=2;o.vo+=R(-.3,.3);if(o.me){wetHero(3.4,pick(['푸하하! 머리까지 흠뻑 젖었어요!','으아아, 시원하다!','물벼락이다! 신나요!']));}else if(o.who){o.who.sm=2;o.hu=1.6;if(!f||random()<.6)bub(o.who,pick(['꺄아~!','시원하다!','물벼락이다!','푸하!']));}}}
     if(p&&p.k!=='tube'&&0)wetHero(1);}}
   else{G.fall.visible=G.core.visible=false;}}
  G.bk.rotation.x=b.a;if(b.f<1&&!b.st){b.dp=(b.dp||0)-dt;if(b.dp<0){b.dp=.45;for(const x of[-.45,.45])dropAt(BX+x,3.0,0,0,-.4,0,.022);}}}

 // ════ 6. 사람들 ════
 const kidsW=()=>G.F.filter(f=>f.who);
 function rideP(p,f,dt){const h=f.h,up=f.hu>0;if(f.hu>0)f.hu-=dt;const g=p.grown?.285:.235,ln=-.30;p.x=f.x-sin(h)*sin(ln)*g;p.z=f.z-cos(h)*sin(ln)*g;p.y=WY+.115+(f.bob||0)-cos(ln)*g;p.h=h;p.ln=ln;p.sw=up?9+sin(G.t*13)*.35:3;}
 const ROLE={
  drift:(k,s,o)=>{let f=null;return(p,dt)=>{if(!G)return;if(!f||f.gone){f=flo({s,o,who:p,m:tube(k,p.grown?.95:.80),r:.42});f.ro=0;p.fl1=f;}rideP(p,f,dt);};},
  // 미끄럼틀을 타고 내려와 한 바퀴 돌고, 다시 계단으로
  slider:(k,w)=>{let st=0,u=0,f=null,m=null,t=w,g=0;return(p,dt)=>{if(!G)return;if(f&&f.gone)st=0,f=null;if(!m||m.parent!==G.root)m=tube(k,.80);t-=dt;
   if(st===0){m.visible=true;const a=stairs(0);if(run(p,a.x+.35,a.z,2.0,dt)&&t<0&&!(PL()&&PL().up)&&!G.busy){st=1;u=0;G.busy=1;}hat(p,m);}
   else if(st===1){u+=dt/3.4;const a=stairs(min(1,u));p.x=a.x;p.y=a.y;p.z=a.z;p.h=a.h;p.st=(p.st||0)+dt*8;p.sw=sin(p.st)*.5;p.ln=.08;hat(p,m);if(u>=1){st=2;t=.7;u=0;G.busy=0;}}
   else if(st===2){const a=sAt(.12);sitS(p,a,m);if(t<0){st=3;g=.8;bub(p,pick(['간다~!','야호!','슝~!']));}}
   else if(st===3){g=min(3.4,g+dt*1.5);u+=g*dt;const a=sAt(u+.12);sitS(p,a,m,1);if(u+.12>=SL.len){const n=near(a.x,a.z);burst(a.x,a.z,16,1.15,-1);if(hypot(HE.x-a.x,HE.z-a.z)<10)W5.splash(.45);f=flo({s:n.s,o:min(1.3,n.o),v:2.6,who:p,m,r:.42});f.hu=1.4;p.sm=1.6;st=4;t=LEN/cur*R(.85,1.3);}}
   else if(st===4){rideP(p,f,dt);if(t<0){const q=at(f.s,0);if(q.x>6&&abs(q.z)<2.4&&!(PL()&&PL().f&&abs(PL().f.s-f.s)<1.5)){const e=at(f.s,CW+.85);m=null;unflo(f);f=null;p.x=e.x;p.z=e.z;p.y=0;p.ln=0;p.sw=0;t=R(4,9);st=5;bub(p,pick(['한 번 더 탈래!','또 타야지!']));}}}
   else{p.ln=0;p.y=0;const a=stairs(0);if(run(p,a.x+.35,a.z,1.8,dt))st=0;}};},
  bed:(b,i)=>(p,dt)=>{const a=-b.r*PI/2,x=(i?.62:-.62),z=.06;const X0=b.x+x*cos(a)+z*sin(a),Z0=b.z-x*sin(a)+z*cos(a);hipKid(p,X0-.12*sin(a),p.grown?.40:.38,Z0-.12*cos(a),a,-.26);p.sw=p.sm>0?8:3;},
  walk:()=>{let g=null,w=R(0,3);return(q,dt)=>{w-=dt;if(!g||run(q,g[0],g[1],1.3,dt)){q.sw=q.sm>0?4+sin(G.t*9)*.3:0;q.y=0;if(w<0){w=R(4,9);const n=A.near(...pick([[-9,7.4],[0,7.4],[8.6,7.2],[11.4,2.8],[-11.3,3.2],[-11.3,-3.4]]));if(n)g=[A.cx5(n[0]),A.cz5(n[1])];}}};}};
 const hat=(p,m)=>{m.position.set(p.x,p.y+.96,p.z);m.rotation.set(0,p.h,0);p.sw=6+(p.sw||0)*.1;},sitS=(p,a,m,g)=>{const y=a.y+.17,ln=-.22-a.p*.75;m.position.set(a.x,y,a.z);m.rotation.set(a.p,a.h,0);hipKid(p,a.x,y+.07,a.z,a.h,ln);p.sw=g?9+sin(G.t*12)*.25:3;};
 function roles(){const L=folk(),k=L.filter(p=>p.age<14),o=L.filter(p=>p.age>=14),beds=I8.P0().it.filter(q=>q.id==='pbed'),use=(p,f)=>{if(!p)return;p.busy=0;p.sit=null;p.ro=f;p.ctl=f;p.hard=1;p.hard0=1;p.dn=1;};for(const p of L)p.dn=0;
  use(k[0],ROLE.drift(1,LEN*.30,-.4));use(k[1],ROLE.drift(4,LEN*.42,.7));use(k[2],ROLE.slider(3,1.5));use(k[3],ROLE.slider(5,9));use(o[0],ROLE.drift(6,LEN*.66,.3));use(o[1],ROLE.bed(beds[1],0));use(o[2],ROLE.bed(beds[1],1));use(k[4],ROLE.drift(2,LEN*.80,-.6));use(o[3],ROLE.bed(beds[0],1));
  for(const p of L)if(!p.dn){p.ro=ROLE.walk();p.ctl=p.ro;p.hard=0;p.hard0=0;}
  const g=staff(),w=I8.P0().it.find(q=>q.id==='wguard');if(g&&w){g.ctl=g.ro=(p,dt)=>{hipKid(p,w.x,1.36,w.z,PI+sin(G.t*.35)*.5,-.05);p.sw=p.sm>0?8:3;};g.hard=1;}}

 // ════ 7. 튜브 타기 ════
 const mode0={far:0};const lighten=b=>{if(typeof HERO320==='undefined'||!HERO320.useIn)return;HERO320.tmp=b?{back:'',hand:''}:null;HERO320.refresh();};
 const vest=()=>{const v=mesh('vest');v.matrixAutoUpdate=false;v.frustumCulled=false;G.root.add(v);return v;},vestAt=v=>{const d=A.O()&&A.O().doll;if(!v||!d||!d.m){if(v)v.visible=false;return;}v.visible=true;v.matrix.fromArray(d.m.instanceMatrix.array);v.matrixWorldNeedsUpdate=true;};
 function ride(k,o={}){pick0=k;stop(1);lighten(1);const m=tube(k),v=vest();let ph=o.up?'climb':'float',u=0,sp=.8,g0=0,kt=9,first1=1,lap=0,arm=0,dr=0,sd=0,ls=null,dk=0,cT=0;const e=at(LX+AQ*2+LZ+LX*.42,CW+.9),out=[e.x,e.z,PI];
  const f=flo({me:1,s:o.s===undefined?LX+AQ*2+LZ+LX*.40:o.s,o:.4,m,r:.46});f.fl=ph==='float';f.v=.2;if(ph!=='float'){G.F=G.F.filter(q=>q!==f);}
  const race=o.race?{t:-3.2,n:0,c:3,R:[],d:0,g:0,fin:0}:null;if(race){const L=kidsW().filter(q=>q.who.age<14).slice(0,3);f.s=0;f.o=1.15;const Ln=[.38,-.40,-1.18];f.s=LX+AQ*2+LZ+1.0;f.rc=1;L.forEach((q,i)=>{q.s=f.s;q.o=Ln[i];q.vo=0;q.v=0;q.rc=0;race.R.push(q);});G.F.forEach(q=>{if(q!==f&&!L.includes(q)){let d=q.s-f.s;if(d<-LEN/2)d+=LEN;if(d>LEN/2)d-=LEN;if(abs(d)<3)q.s=md(f.s-5-random()*3);}});race.R.push(f);for(const q of race.R){q.rd=0;q.tv=.001;q.p1=q.s;}}
  const kick=()=>{if(ph!=='float')return;if(race){if(race.t<0||race.fin)return;const w=abs(race.g-.5)<.16;f.v=min(3.3,f.v+(w?.95:.28));if(w){float(pick(['좋아!','슝!','빨라!']),f.x,1.0,f.z,'#ffe27a',.9);}}else f.v=min(2.6,f.v+.62);kt=0;W5.kick();const s=sin(f.h),c=cos(f.h);burst(f.x+s*.42,f.z+c*.42,8,.8,-s*.6,-c*.6);burst(f.x-c*.4,f.z+s*.4,4,.7,-c*.5,s*.5);burst(f.x+c*.4,f.z-s*.4,4,.7,c*.5,-s*.5);
   if(race)return;const q=kidsW().map(q=>[q,hypot(q.x-f.x,q.z-f.z)]).filter(q=>q[1]<2.5).sort((a,b)=>a[1]-b[1])[0];if(q&&G.t-cT>.35){cT=G.t;const t=q[0],l=q[1],dx=(t.x-f.x)/l,dz=(t.z-f.z)/l;for(let i=0;i<16;i++)dropAt(f.x+dx*.4,.35,f.z+dz*.4,dx*R(1.4,2.8)+R(-.4,.4),R(1.4,2.6),dz*R(1.4,2.8)+R(-.4,.4),R(.02,.04));setTimeout(()=>{if(!G||t.gone)return;t.hu=1.5;t.who.sm=1.5;t.sp+=R(-.8,.8);W5.splash(.28);if(random()<.75)bub(t.who,pick(['앗, 차가워!','꺄르르!','나도 받아라!','히히, 간지러워!','물싸움이다!']));if(t.who.age<14)setTimeout(()=>{if(!G||t.gone||f.gone)return;const a=f.x-t.x,b=f.z-t.z,l=max(.3,hypot(a,b));if(l>3.4)return;W5.kick();for(let i=0;i<16;i++)dropAt(t.x+a/l*.35,.35,t.z+b/l*.35,a/l*R(1.3,2.6)+R(-.35,.35),R(1.4,2.6),b/l*R(1.3,2.6)+R(-.35,.35),R(.02,.04));setTimeout(()=>{if(G&&!f.gone){wetHero(1.3);SFX.nz(0,.2,.2,2000,900,.6);}},420);},900);},380);}};
  const swim=[k===1?['꽥꽥!',W5.duck]:k===0?['뀨우~',W5.capy]:null];
  begin({k:'tube',joy:1,fast:1,at:o.up?out:out,bye:race?'':'물 밖으로 나왔어요. 몸을 따뜻하게 닦아요',f,get up(){return ph==='climb'||ph==='sit'||ph==='down';},see:[],
   tick(dt){kt+=dt;if(G.wet>0){G.wet-=dt;dr-=dt;if(dr<0){dr=.10;dropAt(HE.x+R(-.13,.13),HE.y+1.05,HE.z+R(-.13,.13),R(-.2,.2),.2,R(-.2,.2),.02);}}
    if(ph==='climb'){f.fl=0;u+=dt/3.0;const a=stairs(min(1,u));setHE(a.x,a.y,a.z,a.h);if(floor(u*11)!==floor((u-dt/3)*11))W5.step(floor(u*11));if(u>=1){ph='sit';u=0;}}
    else if(ph==='sit'){u+=dt;const a=sAt(.12);HE.x=a.x;HE.z=a.z;HE.y=a.y;if(u>.9){ph='down';u=.12;sp=.7;W5.whoosh();say('슝~!');for(const p of folk())if(hypot(p.x-HE.x,p.z-HE.z)<7)p.sm=1.5;}}
    else if(ph==='down'){sp=min(3.7,sp+dt*1.55);u+=sp*dt;const a=sAt(u);HE.x=a.x;HE.z=a.z;HE.y=a.y;if(random()<dt*16)dropAt(a.x+R(-.3,.3),a.y+.12,a.z+R(-.3,.3),R(-.5,.2),R(.6,1.3),R(-.4,.4),.024);if(u>=SL.len){const n=near(a.x,a.z);f.s=n.s;f.o=clamp(n.o,-1.4,1.4);f.v=3.1;f.vo=-.55;f.fl=1;place(f);ph='float';G.F.push(f);for(let i=0;i<3;i++)burst(a.x-i*.3,a.z+.1,18,1.5-i*.2,-1.0,.2);ring(a.x,a.z,2.6,.9);ring(a.x-.4,a.z,1.8,.9);W5.splash(1);wetHero(2.6);say(pick(['첨벙! 정말 신나요!','풍덩! 또 타고 싶어요!','우와아, 물이 확 튀었어요!']));C.best&&C.best('wslide',1);}}
    else{HE.x=f.x;HE.z=f.z;HE.y=0;HE.h=f.h;if(!race&&first1&&this.t>1.2){first1=0;say(TOUCH.t('가만히 있어도 둥둥 떠가요. 방향키로 움직이고 「첨벙!」 으로 물을 튀겨요','가만히 있어도 둥둥 떠가요. 끌면 움직이고 「첨벙!」 으로 물을 튀겨요'));}
     const dm=hypot(f.x-G.mu[0],f.z-G.mu[1]);if(abs(dm-1.06)<.34){if(!(ls>0)){SFX.nz(0,.5,.22,2600,1500,.5);if(G.wet<.5)say(pick(['쏴아~ 버섯 분수를 지나가요','머리 위로 물이 주르륵!']));}ls=.5;wetHero(1.4);}else if(ls>0)ls-=dt;
     // 가끔 옆 친구가 말을 걸어 옴
     sd-=dt;if(!race&&sd<0){sd=R(7,12);const q=kidsW().find(q=>hypot(q.x-f.x,q.z-f.z)<2.6);if(q){q.who.sm=1.3;bub(q.who,pick(['둥둥~ 기분 좋다!','나랑 같이 돌자!','물바가지 조심해!','우리 물싸움할래?','튜브 귀엽다!']));}}
     if(race)raceT(dt);}},
   move(x,z,dt){if(ph!=='float'||race&&race.t<0)return;const l=hypot(x,z);if(l<.1)return;const q=at(f.s,f.o),a=(x*q.tx+z*q.tz)/max(1,l),b=(x*q.nx+z*q.nz)/max(1,l);f.vo+=b*2.2*dt;f.vo=clamp(f.vo,-.9,.9);if(!race)f.v+=a*(a>0?.9:.75)*dt;f.v=max(.25,f.v);f.pd=.4;if(random()<dt*2.5){W5.drop(.05);burst(f.x+R(-.3,.3),f.z+R(-.3,.3),2,.45);}},
   pose(d){const t=G.t;vestAt(v);if(ph==='climb'){const a=stairs(min(1,u)),w=sin(this.t*9);m.position.set(a.x,a.y+1.02,a.z);m.rotation.set(0,a.h,0);return{x:a.x,y:a.y,z:a.z,h:a.h,rx:.06,lr:-.35-w*.45,ll:-.35+w*.45,hr:[-.40,1.60,.05],hl:[.40,1.60,.05],hs:24,fx:0,live:1};}
    if(ph==='sit'||ph==='down'){const a=sAt(ph==='sit'?.12:u),y=a.y+.18,go=ph==='down',U=go?ez(.3,1.0,u):0;m.position.set(a.x,y,a.z);m.rotation.set(a.p,a.h,0);const h=hipHero(d,a.x,y+.085,a.z,a.h,-.20-a.p*.8);return{...h,sit:2,hr:[-.50,.72+.95*U,.10],hl:[.50,.72+.95*U,.10],hs:14,fx:go?5:0,live:1};}
    const a=arm=Math.max(0,1-kt/.62),b=f.bob||0,hb=hipHero(d,f.x,WY+.135+b,f.z,f.h,-.30+(f.tl||0)),w=sin(kt*24),wet=G.wet>1.6;let hr=[-.52,.70,.06],hl=[.52,.70,.06];if(a>0){const q=sin(min(1,kt/.62)*PI*2);hr=[-.50,.62+.35*max(0,q),.36];hl=[.50,.62+.35*max(0,-q),.36];}else if(wet){hr=[-.20,1.34,.30];hl=[.20,1.34,.30];}else if(f.pd>0){f.pd-=.016;const q=t*5;hr=[-.52,.60+sin(q)*.08,.10+cos(q)*.2];hl=[.52,.60+sin(q)*.08,.10+cos(q)*.2];}
    return{...hb,sit:2,lr:-1.52+(a>0?w*.28:sin(t*1.3)*.05),ll:-1.52-(a>0?w*.28:sin(t*1.3+.8)*.05),hr,hl,hs:a>0?26:9,fx:wet?1:a>0?5:(floor(t*.13)%3===0?1:6),nod:wet?.14:-.03,live:1};},
   btns(){if(ph!=='float')return[];const L=[['첨벙!',kick,1]];if(race){L.push(C.stopB());return L;}if(swim[0])L.push([swim[0][0],()=>{swim[0][1]();float(swim[0][0],f.x,.95,f.z,'#fff',.8);}]);L.push([mode0.far?'가까이 보기':'멀리 보기',()=>{mode0.far=1-mode0.far;G.off=0;A.key();}]);L.push(['미끄럼틀',()=>{stop(1);A.fade(()=>ride(k,{up:1}),260);}]);L.push(['나가기',()=>stop()]);return L;},
   cam(a,b){const O=A.O(),dt=min(.1,G.dt||.03);if(G.yl!==undefined&&!G.jump)G.off=clamp(G.off+wrap(O.yaw-G.yl),-2.6,2.6);
    const sl=ph!=='float';let yw,ds,pt,x,y,z;if(sl){const q=ph==='climb'?stairs(min(1,u)):sAt(ph==='sit'?.12:u+.5);yw=ph==='climb'?.62:ph==='sit'?-.28:-.10;ds=ph==='climb'?6.6:5.6;pt=ph==='climb'?.26:.36;x=HE.x;y=HE.y+.75;z=HE.z;}else{let d=f.s-SB;if(d<-LEN/2)d+=LEN;if(d>LEN/2)d-=LEN;const u=d>-5.5&&d<6;yw=mode0.far?0:f.hd+PI+(u?.10:.52);ds=mode0.far?9.5:u?4.3:5.6;pt=mode0.far?.52:u?.30:.43;x=f.x;y=.62;z=f.z;}
    if(!this.c){this.c={yw,ds,pt,x,y,z};G.off=0;}const c=this.c,k1=1-Math.exp(-dt*(sl?2.2:1.15)),k2=1-Math.exp(-dt*2.2),k3=1-Math.exp(-dt*9);c.yw+=wrap(yw-c.yw)*k1;c.ds+=(ds-c.ds)*k2;c.pt+=(pt-c.pt)*k2;c.x+=(x-c.x)*k3;c.y+=(y-c.y)*k3;c.z+=(z-c.z)*k3;if(!O.drag)G.off*=Math.exp(-dt*.35);O.yaw=c.yw+G.off;G.yl=O.yaw;C.camD(a,b,c.x,c.y,c.z,c.ds,c.pt);},
   off(){lighten(0);G&&unflo(f);if(v.parent)v.parent.remove(v);if(G){G.wet=0;G.yl=undefined;if(race)for(const q of race.R)q.tv=0;}gauge();}});
  if(ph==='float'){burst(f.x,f.z,10,.8);W5.splash(.45);if(!race)say('둥둥~ 물에 떴어요');}
  // ── 튜브 경주 : 한 바퀴. 가운데에 올 때 누르면 쑥 나감
  function raceT(dt){const r=race,o=Math.ceil(-r.t);r.t+=dt;if(r.t<0){const n=Math.ceil(-r.t);if(n!==o&&n>0&&n<4){big(String(n),1.05);SFX.tick();}if(r.t>-3.1&&!r.c0){r.c0=1;big('3',1.05);SFX.tick();}for(const q of r.R){q.v=0;q.tv=.001;}return;}if(!r.go){r.go=1;big('출발!',.8);SFX.go();for(const q of r.R)q.tv=q.me?1.15:R(1.55,1.95);}
    r.g=.5+.5*sin(r.t*3.6);if(!r.fin)gauge(r.g,.34,.66);for(const q of r.R){let d=q.s-q.p1;if(d<-LEN/2)d+=LEN;if(d>LEN/2)d-=LEN;q.rd+=d;q.p1=q.s;if(!q.me&&random()<dt*.9){q.v=min(3,q.v+R(.3,.75));burst(q.x-sin(q.h)*.3,q.z-cos(q.h)*.3,5,.6);q.hu=.3;}}
    const L=r.R.slice().sort((a,b)=>(b.end||b.rd)-(a.end||a.rd)),me=1+r.R.filter(q=>q!==f&&(q.end||q.rd)>(f.end||f.rd)).length;if(!r.fin)hud(`<b>${me}등</b><b>${max(0,round((LEN-f.rd)*1.2))}m</b>남았어요`);for(const q of r.R)if(!q.end&&q.rd>=LEN){q.end=1e4-r.t;q.tv=cur;if(q!==f&&q.who){q.hu=2;}}
    if(f.end&&!r.fin){r.fin=1;r.e=0;gauge();const n=me;r.me=n;big(n===1?'1등!':n+'등!',1.8);burst(f.x,f.z,24,1.3);if(n===1)SFX.win();else SFX.tune([72,76,79],.12,.34,.1);C.best&&C.best('tube',n===1?1:0);}if(r.fin&&(r.e+=dt)>2.3){const n=r.me;stop(1);Q.note('튜브 경주',{w:n===1?1:0});openCard(n===1?'1등이에요!':n+'등으로 들어왔어요!',`<p>${n===1?'물살을 가르는 멋진 발차기였어요!':pick(['끝까지 신나게 달렸어요!','다음엔 더 빨리 갈 수 있어요!'])}</p>`,[['한 번 더',()=>{shut();A.fade(()=>ride(k,{race:1}),260);},1],['둥둥 떠다니기',()=>{shut();ride(k);}],['그만할래요',shut]]);}}
  return f;}
 // 튜브 고르기
 function choose(go){const b=el('div','arc-g');openCard('어떤 튜브를 탈까요?','',[['카피바라 튜브',()=>{shut();go(0);},1],['오리 튜브',()=>{shut();go(1);}],['줄무늬 튜브',()=>{shut();go(2+floor(random()*5));}],['다음에요',shut]]);}
 const goTube=()=>choose(k=>A.fade(()=>ride(k),260)),goSlide=()=>choose(k=>A.fade(()=>ride(k,{up:1}),260)),goRace=()=>choose(k=>A.fade(()=>ride(k,{race:1}),260));

 // ════ 8. 카피바라 온천 ════
 function spa(){let n=0,c=0;const hx=CAPY710?-.36:-.38,hz=CAPY710?.80:.24,hy=CAPY710?-.30:0;stop(1);lighten(1);if(CAPY710)CAPY710.on(1,say);begin({k:'spa',at:[0,HZ+CW+1.0,PI],bye:'몸이 노곤노곤 따뜻해졌어요',tick(dt){setHE(hx,hy,hz,.25);n-=dt;if(n<0){n=.22;const a=random()*PI*2,m=G.st||(G.st=steam());m.L.push([cos(a)*1.2*random(),.35,sin(a)*.7*random(),0,R(.25,.5)]);}c-=dt;if(c<0){c=R(7,11);say(CAPY710&&!this.sd?(this.sd=1,TOUCH.t('카피바라 머리를 마우스로 쓰다듬어 보세요','카피바라 머리를 손가락으로 쓰다듬어 보세요')):pick(['아~ 따뜻하다. 카피바라가 옆으로 다가왔어요','노곤노곤… 눈이 스르르 감겨요','카피바라 머리 위에 귤이 그대로예요','물이 보글보글, 마음도 말랑말랑해요']));}},
   pose(d){const t=this.t,s=sin(t*.9)*.012;return{...hipHero(d,hx,.10+s,hz,.25,-.22),sit:2,hr:[-.42,.92,.16],hl:[.42,.92,.16],hs:6,fx:floor(t*.25)%2?1:4,nod:-.05,tilt:sin(t*.4)*.06,live:0};},
   btns(){return[['쓰다듬기',()=>{if(CAPY710){CAPY710.pet();return;}W5.capy();float('뀨우~',.05,1.15,-.1,'#fff',.9);I8.gest&&0;},1],C.stopB('나가기')];},
   cam(a,b){const nr=CAPY710?max(1,min(1.55,1.02/(innerWidth/innerHeight)**.7)):1;C.camD(a,b,.05,CAPY710?.62:.55,.10,(CAPY710?4.9:4.6)*nr,CAPY710?.44:.40);},off(){if(CAPY710)CAPY710.on(0);lighten(0);if(G&&G.st){G.root.remove(G.st.g);G.st=null;}}});A.O().yaw=.15;}
 // 김 : 부드러운 흰 구름 몇 점
 function steam(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c),G1=new T.Group(),M=[];for(let i=0;i<12;i++){const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,opacity:0,depthWrite:false}));M.push(m);G1.add(m);}G.root.add(G1);return{g:G1,M,L:[]};}
 const steamT=dt=>{const s=G.st;if(!s)return;for(const q of s.L)q[3]+=dt;s.L=s.L.filter(q=>q[3]<2.6).slice(-12);s.M.forEach((m,i)=>{const q=s.L[i];if(!q){m.material.opacity=0;return;}const u=q[3]/2.6;m.position.set(q[0]+sin(u*4+i)*.08,q[1]+u*.85,q[2]);m.scale.setScalar(q[4]*(.7+u*1.2));m.material.opacity=sin(u*PI)*.42;});};
 // 파라솔 아래 눕기
 function lie(q){const a=-q.r*PI/2,x=.62,z=.06,X0=q.x+x*cos(a)+z*sin(a),Z0=q.z-x*sin(a)+z*cos(a);let c=1;stop(1);lighten(1);begin({k:'bed',bg:.3,at:[q.x+x*cos(a)+1.7*sin(a),q.z-x*sin(a)+1.7*cos(a),a],bye:'푹 쉬었어요',tick(dt){setHE(X0,0,Z0,a);c-=dt;if(c<0){c=R(8,12);say(pick(['바람이 살랑살랑 불어요','물소리를 들으니 잠이 솔솔 와요','시원한 주스 한 모금, 쪼옥']));}},pose(d){return{...hipHero(d,X0-.10*sin(a),.445,Z0-.10*cos(a),a,-.60),sit:2,lr:-.98,ll:-.98,hr:[-.16,1.30,-.10],hl:[.16,1.30,-.10],hs:6,fx:floor(this.t*.2)%2?1:4,live:0};},btns(){return[C.stopB('일어나기')];},cam(a1,b1){C.camD(a1,b1,X0,.7,Z0,5.2,.36);},off(){lighten(0);}});}

 // ════ 9. 돌아가는 것 · 단추 ════
 function tick(X1,dt){const s=S();if(!s||!s.po||!G)return;G.dt=dt;if(X1.scNew){X1.scNew=0;for(const f of G.F.slice())if(f.who)unflo(f);roles();}G.t+=dt;G.w.uT.value=G.t;flow(dt);bucket(dt);dropTick(dt);steamT(dt);if(CAPY710)CAPY710.tick(dt);
  const c=G.cur.material.map;c.offset.y=(c.offset.y+dt*.95)%1;G.mt=(G.mt||0)-dt;if(G.mt<0){G.mt=.09;const a=random()*PI*2;dropAt(G.mu[0]+cos(a)*1.14,WY+.03,G.mu[1]+sin(a)*1.14,cos(a)*.3,R(.5,1),sin(a)*.3,.02);if(random()<.25)ring(G.mu[0]+cos(a)*1.14,G.mu[1]+sin(a)*1.14,.5,.4);}
  const p=PL(),nw=max(0,-near2(HE.x,HE.z)<-CW?1-(near2(HE.x,HE.z)-CW)/7:1),dm=hypot(HE.x-G.mu[0],HE.z-G.mu[1]);W5.brook(.10+.16*nw);W5.rain(.055*clamp(1.35-dm/6,0,1)*(dm<1.4?1.7:1));if(p&&p.k==='tube'&&random()<dt*.8)W5.drop(.045);
  if(!p&&!A.TP){s.hi=(s.hi===undefined?4:s.hi)-dt;if(s.hi<0){s.hi=R(11,18);const q=kidsW().filter(f=>hypot(f.x-HE.x,f.z-HE.z)<5)[0];if(q){q.hu=1.8;q.who.sm=1.6;bub(q.who,pick(['같이 튜브 타자!','물 진짜 따뜻해!','얼른 들어와!','미끄럼틀 최고야!']));}else s.hi=3;}
   s.rn=HE.mv?(s.rn||0)+dt:max(0,(s.rn||0)-dt*2);if(s.rn>3.2&&!s.rs1){s.rs1=1;const g=staff();if(g){C.whistle();g.sm=1.5;bub(g,'물가에서는 천천히 걸어요!',3.4);}}}}
 function more(X1,L){if(C.comB(X1,L))return;L.push(['튜브 타기',goTube,1]);L.push(['미끄럼틀',goSlide]);L.push(['뭐 하고 놀까?',menu]);}
 function menu(){openCard('뭐 하고 놀까요?','',[['튜브 타고 둥둥',()=>{shut();goTube();},1],['물미끄럼틀',()=>{shut();goSlide();}],['튜브 경주',()=>{shut();goRace();}],['카피바라 온천',()=>{shut();A.fade(spa,260);}],['파라솔 아래 눕기',()=>{shut();A.fade(()=>lie(I8.P0().it.filter(q=>q.id==='pbed').pop()),260);}],['닫기',shut]]);}
 reg('wstower',()=>['미끄럼틀 타기',goSlide]);reg('wslide',()=>null);reg('track',()=>['튜브 고르기',goTube]);reg('pbed',(q)=>['누워서 쉬기',()=>A.fade(()=>lie(I8.P0().it.filter(b=>b.id==='pbed'&&!folk().some(p=>p.hard&&hypot(p.x-b.x,p.z-b.z)<1)).sort((a,b)=>hypot(a.x-HE.x,a.z-HE.z)-hypot(b.x-HE.x,b.z-HE.z))[0]||I8.P0().it.filter(b=>b.id==='pbed').pop()),260)]);reg('wguard',()=>null);
 I8.KIND.pool='pool';GAMEPIN.add('pool',{n:'물놀이장',c:'#3f9fc4',p:'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 4.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6zM2 20c1.7 0 1.7 1.4 3.3 1.4S7 20 8.700 20s1.700 1.400 3.300 1.400S13.700 20 15.300 20s1.700 1.400 3.300 1.400S20.300 20 22 20v2.600H2z'});
 return{at,ride,spa,lie,LEN,W5,BG,get G(){return G;},menu,goTube,goSlide};
})();
