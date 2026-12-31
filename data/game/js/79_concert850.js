// ════════════════════════════════════════════════════════════════
// 79. 첨성대 음악회 (8.5.0) — 첨성대 광장 앞에서 늘 열리는 클라리넷 연주회
//   · 가까이 가면 연주가 들리고, 「음악회 들어가기」를 누르면 주민들 사이에 앉아서 들음
//   · 한 곡이 끝나면 박수 · 브라보 · 꽃다발. 준 꽃은 무대 앞에 쌓임 (이 컴퓨터에 저장)
//   · 아침 7시부터 밤 9시까지. 해가 지면 조명이 하나씩 켜짐 (낮에도 「저녁 조명」 단추로 볼 수 있음)
//   · 연주자 : 주민 모형(data/game/people)의 몸 · 팔 · 머리를 바꿔 끼우고 클라리넷을 쥐여 줌 → 아래 WHO 만 고치면 됨
//   · 소리 : data/game/concert 의 녹음 하나 → 아래 SONG 만 고치면 됨
// ════════════════════════════════════════════════════════════════
const CONCERT850=(()=>{
 if(typeof INSIDE380==='undefined'||typeof PEOPLE314==='undefined'||!PEOPLE314||!B.starPlaza)return null;
 const C=SCHOOL400,Q=ARCADE500,{I8,A,T,HS,R,wrap,lerp,ez,clamp,hud,bub,hipHero,hipKid,setHE,mesh,S,X,PL,stop,run}=C,{SFX,float,folk,tall}=Q,{F,Plan,say,openCard,openTray,shut,pick,V}=I8,{HE}=A,PI=Math.PI,{sin,cos,min,max,abs,floor,round,hypot,atan2,random}=Math;
 // ── 고칠 곳 ──
 // LOOK 1 연주복 · 2 교복 조끼 · 3 나비넥타이 · 4 한복 (시험 : 주소에 clar=2)
 const LOOKS=[{body:'tc3',arms:'ym1',head:'ym5',hair:'#241d1f',top:'#25262e',bottom:'#1d1e24',sleeve:'#25262e',bow:'#141418',shoe:'#2c2a33'},{body:'tb2',arms:'tb2',head:'tb1',hair:'#3a2822',top:'#3b4f8c',bottom:'#4a4f60',sleeve:'#3b4f8c'},{body:'tc3',arms:'tc3',head:'ym4',hair:'#4a3026',top:'#9a2f42',bottom:'#2a2c36',sleeve:'#9a2f42',bow:'#1b1b22',shoe:'#5a4038'},{body:'js2',arms:'ym1',head:'of1',hair:'#2a2425',sleeve:'#a9d3c4'}];
 const TAG=['전설의','클라리넷 연주자'];   // 머리 위 큰 이름 [작은 줄, 큰 줄]. 별명을 받으면 ['전설의 클라리넷 연주자','별명']
 const LOOK=clamp(+(new URLSearchParams(location.search).get('clar')||1)||1,1,4),WHO={name:TAG.join(' '),...LOOKS[LOOK-1]};
 const SONG={file:'song.mp3',title:'피아노와 함께하는 독주',by:'',about:'피아노 반주에 맞춰 부는 클라리넷 독주예요. 눈을 감고 들어 보세요.',dur:29.1,vol:1};
 const KEY='grow_concert1';let ST={fl:[],n:0,seen:0};try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&Array.isArray(q.fl))ST=Object.assign(ST,q);}catch(e){}const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST));}catch(e){}};
 const H0=7,H1=21,hour=()=>(gameMin/60)%24,open=()=>hour()>=H0&&hour()<H1;

 // ════ 1. 연주 순서와 소리 ════ rest 쉬는 시간 → play 연주 → clap 박수
 const SH={ph:'rest',t:9,n:0,hold:0};let AU=null,GN=null,bad=0,vol=0;const REST=16,CLAP=11;
 const go1=p=>{SH.ph=p;SH.t=0;if(p==='clap')SH.n++;for(const f of SH.on||[])f(p);};
 // 통째로 받아 둠 → 껐다 켜도 멈춘 데서 바로 이어짐
 let gt=0;function song(){if(AU||bad||gt)return AU;gt=1;const no=()=>{bad=1;AU=null;console.warn('연주 소리를 받지 못함');};fetch(`data/game/concert/${SONG.file}?v=${GAME_V}`).then(q=>{if(!q.ok)throw 0;return q.blob();}).then(b=>{const a=new Audio();a.preload='auto';a.onerror=no;a.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));AU=a;}).catch(no);return null;}
 // 크기는 소리 장치에서 줄임 (아이패드는 재생기의 크기 조절이 듣지 않음)
 function wire(){if(GN||!AU)return;const a=audio();if(!a)return;try{const s=a.createMediaElementSource(AU);GN=a.createGain();GN.gain.value=0;s.connect(GN);GN.connect(a.destination);}catch(e){console.warn('연주 소리',e);}}
 let duck=1;const radio=()=>typeof RADIO!=='undefined'&&RADIO.S&&RADIO.S.on;
 function calm(v){v=1-.92*min(1,v*1.6);if(abs(v-duck)<.02&&v!==1||v===duck)return;duck=v;const r=typeof RADIO!=='undefined'&&RADIO.S?RADIO.S.vol/.7:1;MUSIC.vol(r*v);}
 // near : 0 안 들림 ~ 1 바로 앞
 function show(dt,near){SH.t+=dt;const snd=near>.004&&(typeof SND==='undefined'||SND)&&!document.hidden&&!(radio()&&!MYHOME.on);vol+=(near-vol)*min(1,dt*3);
  if(SH.ph==='play'){const a=snd?song():AU;if(a&&snd){wire();const c=audio();if(c&&c.state==='suspended')c.resume();if(a.paused&&!a.ended){if(a.readyState>0&&abs(a.currentTime-SH.t)>.6)try{a.currentTime=SH.t;}catch(e){}const p=a.play();if(p)p.catch(()=>{});}else if(a.currentTime>.05)SH.t=a.currentTime;if(a.duration>1)SONG.dur=a.duration;}else if(a&&!a.paused)a.pause();
   if(GN)GN.gain.setTargetAtTime(snd?vol*SONG.vol:0,GN.context.currentTime,.12);if(SH.t>=SONG.dur-.04||a&&a.ended){if(a){a.pause();try{a.currentTime=0;}catch(e){}}go1('clap');}}
  else{if(AU&&!AU.paused)AU.pause();if(near>.05)song();if(SH.ph==='clap'){if(SH.t>CLAP&&!SH.hold)go1('rest');}else if(SH.t>REST&&!SH.hold)go1('play');}
  calm(snd&&SH.ph==='play'?vol:0);}
 const hushAll=()=>{if(AU&&!AU.paused)AU.pause();calm(0);vol=0;};
 const clapS=(n,v)=>{for(let i=0;i<n;i++)SFX.nz(random()*1.1,.035+random()*.02,(.03+random()*.05)*v,1100+random()*1700,1000,1.1);};

 // ════ 2. 연주자 모형 ════
 let KIT=null,KIP=null,PNO=null,kb=0;
 // 피아노 반주자
 const PIA={body:'tc3',arms:'ym1',head:new URLSearchParams(location.search).get('pia')||'yw2',hair:'#3a2620',top:'#7c3040',bottom:'#2b2830',sleeve:'#7c3040',shoe:'#2c2a33'};
 const picOf=async(id,col)=>{const q=PEOPLE314.D.p[id],P=PEOPLE314.raw().PIC,im=async(o,n,t,w)=>{const b=await createImageBitmap(new Blob([new Uint8Array(P,o,n)],{type:t}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=c.height=w||b.width;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0,c.width,c.height);return[c,x];};
  const[c,x]=await im(q.N[0],q.N[1],'image/jpeg'),[,y]=await im(q.N[0]+q.N[1],q.N[2],'image/png',c.width),D=x.getImageData(0,0,c.width,c.height),a=D.data,M=y.getImageData(0,0,c.width,c.height).data,K=['top','bottom','hair'].map((k,j)=>{const h=col[k]||q.color[k];if(!h)return[1,1,1];const v=new T.Color(h),g=q.gain[j];return[v.r*g,v.g*g,v.b*g];});
  for(let k=0;k<a.length;k+=4)for(let j=0;j<3;j++){let v=a[k+j];for(let w=0;w<3;w++)v*=1+(K[w][j]-1)*M[k+w]/255;a[k+j]=min(255,v);}x.putImageData(D,0,0);const t=new T.CanvasTexture(c);t.anisotropy=4;return t;};
 // 주민 모형에서 조각 꺼내기 : 이어진 덩어리마다 나눠서 (손에 든 것은 버리고, 팔은 소매와 손을 따로)
 const SHO=[.25,1.03,.04],AX=V(.46,.68,.03).sub(V(...SHO)),AL=AX.length();AX.normalize();
 function cut(id){const BIN=PEOPLE314.raw().BIN,[at,n,m]=PEOPLE314.D.p[id].L[0],P=new Int16Array(BIN,at,n*3),W=new Uint16Array(BIN,at+n*6,n*2),N=new Int8Array(BIN,at+n*10,n*4),I=new Uint16Array(BIN,at+n*14,m),par=[...Array(n).keys()],f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;},M=new Map();
  for(let i=0;i<n;i++){const k=P[i*3]+','+P[i*3+1]+','+P[i*3+2];if(M.has(k))par[f(i)]=f(M.get(k));else M.set(k,i);}for(let i=0;i<m;i+=3){par[f(I[i])]=f(I[i+1]);par[f(I[i+1])]=f(I[i+2]);}
  const L={};for(let i=0;i<m;i+=3){const r=f(I[i]),q=L[r]||(L[r]={p:N[I[i]*4+3]&7,x:[],lo:9,hi:-9});for(let j=0;j<3;j++){const y=P[I[i+j]*3+1]/8000;q.lo=min(q.lo,y);q.hi=max(q.hi,y);q.x.push(I[i+j]);}}return{P,W,N,L:Object.values(L)};}
 // 팔은 어깨가 0, 손이 아래(-y)로 가게 돌려 둠
 const QA=new T.Quaternion().setFromUnitVectors(AX,V(0,-1,0));
 function geom(c,L,o={}){const p=[],n=[],u=[],k=[],v=V(0,0,0),w=V(0,0,0),s=new T.Color(o.shoe||'#fff');for(const q of L){const low=(q.p===3||q.p===4)&&q.hi<.3,mir=o.mir?-1:1;for(let i=0;i<q.x.length;i+=3)for(let j=0;j<3;j++){const a=q.x[i+(o.arm&&mir>0&&j?3-j:j)];v.set(c.P[a*3],c.P[a*3+1],c.P[a*3+2]).multiplyScalar(4.095875/32767);w.set(c.N[a*4],c.N[a*4+1],c.N[a*4+2]).normalize();if(o.arm){v.x*=-1;w.x*=-1;v.sub(V(...SHO)).applyQuaternion(QA);w.applyQuaternion(QA);if(mir<0){v.x*=-1;w.x*=-1;}}p.push(v.x,v.y,v.z);n.push(w.x,w.y,w.z);u.push(c.W[a*2]/65535,c.W[a*2+1]/65535);if(low)k.push(s.r,s.g,s.b);else k.push(1,1,1);}}
  const g=new T.BufferGeometry();for(const[a,b,z]of[['position',p,3],['normal',n,3],['uv',u,2],['color',k,3]])g.setAttribute(a,new T.Float32BufferAttribute(b,z));return g;}
 // 색만 있는 조각을 한 덩이로
 function fuse(L){const p=[],n=[],k=[],v=V(0,0,0),nm=new T.Matrix3(),c=new T.Color();for(const[g0,M,col]of L){const g=g0.index?g0.toNonIndexed():g0,P=g.attributes.position,N=g.attributes.normal;nm.getNormalMatrix(M);c.set(col);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);k.push(c.r,c.g,c.b);}}const g=new T.BufferGeometry();for(const[a,b]of[['position',p],['normal',n],['color',k]])g.setAttribute(a,new T.Float32BufferAttribute(b,3));return g;}
 const mx=(x,y,z,rx=0,ry=0,rz=0,s=1,sy=s,sz=s)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(s,sy,sz)),cyl=(a,b,h,n=16)=>new T.CylinderGeometry(a,b,h,n);
 function clarinet(){const bk='#232126',sv='#dfe5ec',L=[],c=(m,a,b,h,y,n)=>L.push([cyl(a,b,h,n),mx(0,y,0),m]);c(bk,.016,.030,.13,-.065);c(sv,.032,.032,.025,-.135);c(bk,.036,.042,.10,-.20);c(sv,.044,.044,.016,-.255);c(bk,.037,.037,.34,-.43);c(sv,.043,.043,.018,-.605);c(bk,.037,.039,.34,-.78);c(sv,.045,.045,.018,-.955);
  L.push([new T.LatheGeometry([[.098,-.20],[.078,-.165],[.054,-.11],[.043,-.05],[.040,0]].map(p=>new T.Vector2(...p)),24),mx(0,-.962,0),bk],[new T.LatheGeometry([[.030,-.04],[.050,-.12],[.092,-.198]].map(p=>new T.Vector2(...p)),24),mx(0,-.962,0),'#0f0e11'],[new T.TorusGeometry(.096,.006,6,28),mx(0,-1.162,0,PI/2),sv]);
  for(let i=0;i<7;i++){const y=-.32-i*.095;L.push([new T.TorusGeometry(.019,.006,6,12),mx(0,y,.040),sv],[new T.SphereGeometry(.017,8,6),mx(i%2?.036:-.036,y-.045,.022,0,0,0,1,1,.45),sv]);}for(const s of[-1,1])L.push([cyl(.0055,.0055,.52,6),mx(s*.040,-.60,.012),sv]);return fuse(L);}
 function ribbon(col){const L=[];for(const s of[-1,1]){const g=new T.SphereGeometry(1,16,12),q=g.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,q.getY(i)*(.45+.55*(q.getX(i)*s+1)/2));g.computeVertexNormals();L.push([g,mx(s*.078,0,0,0,0,0,.085,.055,.035),col]);}L.push([new T.SphereGeometry(.03,12,8),mx(0,0,.006),col]);return fuse(L);}
 async function kit(){if(KIT||kb||!PEOPLE314.ready()||!PEOPLE314.raw().PIC)return KIT;kb=1;KIT=await kit0(WHO);try{const b=await fetch(`data/game/concert/piano.bin?v=${GAME_V}`).then(q=>{if(!q.ok)throw q.status;return q.arrayBuffer();}),n=b.byteLength/12,p=new Int16Array(b,0,n*3),g=new T.BufferGeometry(),P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=p[i]/12000;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,n*6,n*3),3,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(b,n*9,n*3),3,true));const k=await kit0(PIA);PNO=g;KIP=k;}catch(e){console.warn('피아노',e);}return KIT;}
 async function kit0(WHO){try{const c=cut(WHO.body),a=cut(WHO.arms),h=cut(WHO.head),big1=q=>q.x.length>150,arm=a.L.filter(q=>q.p===1&&big1(q)).sort((p,q)=>q.hi-p.hi),head=h.L.filter(q=>q.p===5),face=[],skin=[];
   for(const q of head){const f={p:5,x:[]},s={p:5,x:[]};for(let i=0;i<q.x.length;i+=3)((h.N[q.x[i]*4+3]>=8)?f:s).x.push(q.x[i],q.x[i+1],q.x[i+2]);face.push(f);skin.push(s);}
   const g={leg:geom(c,c.L.filter(q=>q.p===3||q.p===4),{shoe:WHO.shoe}),tor:geom(c,c.L.filter(q=>q.p===0)),sl:geom(a,arm.slice(0,1),{arm:1}),ha:geom(a,arm.slice(1),{arm:1}),sr:geom(a,arm.slice(0,1),{arm:1,mir:1}),hr:geom(a,arm.slice(1),{arm:1,mir:1}),hd:geom(h,skin),fc:geom(h,face),cl:clarinet()};if(WHO.bow)g.bw=ribbon(WHO.bow);
   const[b,s,k]=await Promise.all([picOf(WHO.body,{top:WHO.top,bottom:WHO.bottom}),picOf(WHO.arms,{top:WHO.sleeve}),picOf(WHO.head,{hair:WHO.hair})]);g.fu=g.fc.attributes.uv.array.slice();return{g,t:{b,s,k}};}catch(e){console.warn('연주자 모형',e);}return null;}
 const DN=V(0,-1,0),PLAYP={p:V(0,1.325,.515),r:[-.16,0,0]},RESTP={p:V(.02,1.02,.50),r:[-.10,0,.42]},t0=V(0,0,0),t1=V(0,0,0),e0=new T.Euler();
 // mk : 재질 만드는 법 (안과 밖의 빛이 달라서)
 function player(mk){const{g,t}=KIT,m=k=>mk({map:t[k],vertexColors:true}),one=mk({vertexColors:true}),mb=m('b'),ms=m('s'),mh=m('k'),G=new T.Group(),up=new T.Group(),hd=new T.Group(),q=(a,b,p)=>{const x=new T.Mesh(a,b);x.raycast=()=>{};x.castShadow=true;p.add(x);return x;};q(g.leg,mb,G);G.add(up);up.position.y=.55;const inn=new T.Group();inn.position.y=-.55;up.add(inn);q(g.tor,mb,inn);
  inn.add(hd);hd.position.y=1.10;const h1=new T.Group();h1.position.y=-1.10;hd.add(h1);q(g.hd,mh,h1);const fg=g.fc.clone(),fc=q(fg,mh,h1);if(g.bw){const w=q(g.bw,one,inn);w.position.set(0,1.045,.335);w.rotation.x=-.25;}
  const cl=q(g.cl,one,inn),AR=[[-1,g.sr,g.hr],[1,g.sl,g.ha]].map(([s,a,b])=>{const w=new T.Group();w.position.set(s*SHO[0],SHO[1],SHO[2]);inn.add(w);return{s,w,a:q(a,ms,w),b:q(b,ms,w)};});
  const o={G,p:0,b:0,bw:0,t:random()*9,bl:2,f:-1};
  const face=k=>{if(k===o.f)return;o.f=k;const a=fg.attributes.uv;for(let i=0;i<a.count;i++)a.array[i*2]=g.fu[i*2]+k/3;a.needsUpdate=true;};
  // on 연주 중 · bow 인사(0~1)
  o.tick=(dt,on,smile)=>{o.t+=dt;const s=o.t;o.p+=((on?1:0)-o.p)*min(1,dt*2.6);const p=o.p*o.p*(3-2*o.p);if(o.bw>0)o.bw=max(0,o.bw-dt/2.6);const b=o.bw>0?sin(min(1,(1-o.bw)*1.25)*PI):0;o.b=b;
   up.rotation.set(b*.62+p*sin(s*.92)*.035,p*sin(s*.55)*.10,p*sin(s*1.12)*.045);hd.rotation.set(b*.16+p*(.03+sin(s*1.12+.6)*.02),0,0);
   const d=1-p;t0.lerpVectors(RESTP.p,PLAYP.p,p);cl.position.set(t0.x,t0.y+p*sin(s*1.12)*.004,t0.z);cl.rotation.set(lerp(RESTP.r[0],PLAYP.r[0]+sin(s*.92)*.03,p),0,lerp(RESTP.r[2],0,p));cl.updateMatrix();
   for(const r of AR){const y=(r.s<0?-.575:-.385)+p*sin(s*(r.s<0?7.3:6.1)+r.s)*.006;t1.set(r.s*.050,y,.028).applyMatrix4(cl.matrix).sub(r.w.position);const l=t1.length();r.w.quaternion.setFromUnitVectors(DN,t1.normalize());const k=clamp((l-.04)/AL,.7,2.0);r.a.scale.y=max(.7,k);r.b.position.y=-(k-1)*AL;r.b.rotation.x=p*sin(s*(r.s<0?8.1:6.7))*.05;}
   o.bl-=dt;if(o.bl<0)o.bl=2.4+random()*3;const close=p>.6&&(s*.13)%1<.62;face(b>.3||close||o.bl<.13?2:smile&&p<.4?1:p>.5?0:1);};
  o.bow=()=>{if(o.bw<=0)o.bw=1;};return o;}

 // 피아노와 반주자 한 벌 : 피아노 앞(-z)을 보고 앉음. on 연주 중에는 두 손이 건반을 오감
 function pianist(mk){const o=new T.Group(),q=(a,b,p)=>{const x=new T.Mesh(a,b);x.raycast=()=>{};x.castShadow=true;p.add(x);return x;};q(PNO,mk({vertexColors:true}),o);if(!KIP)return{G:o,tick(){}};
  const{g,t}=KIP,m=k=>mk({map:t[k],vertexColors:true}),mb=m('b'),ms=m('s'),mh=m('k'),B=new T.Group(),up=new T.Group(),inn=new T.Group(),hd=new T.Group(),h1=new T.Group(),lg=new T.Group();o.add(B);B.position.set(0,.50-.50*.70,.98);B.rotation.y=PI;B.scale.setScalar(.70);
  B.add(lg,up);lg.position.set(0,.50,.02);lg.rotation.x=-1.36;q(g.leg,mb,lg).position.y=-.50;up.position.y=.55;up.add(inn);inn.position.y=-.55;q(g.tor,mb,inn);inn.add(hd);hd.position.y=1.10;hd.add(h1);h1.position.y=-1.10;q(g.hd,mh,h1);const fg=g.fc.clone();q(fg,mh,h1);
  const AR=[[-1,g.sr,g.hr],[1,g.sl,g.ha]].map(([s,a,b])=>{const w=new T.Group();w.position.set(s*SHO[0],SHO[1],SHO[2]);inn.add(w);return{s,w,a:q(a,ms,w),b:q(b,ms,w),x:.2*s};});let p=0,tm=random()*9,bl=2,fk=-1;
  const face=k=>{if(k===fk)return;fk=k;const a=fg.attributes.uv;for(let i=0;i<a.count;i++)a.array[i*2]=g.fu[i*2]+k/3;a.needsUpdate=true;};
  return{G:o,tick(dt,on,smile){tm+=dt;const s=tm;p+=((on?1:0)-p)*min(1,dt*3);up.rotation.set(.05*p+p*sin(s*.92)*.03,0,p*sin(s*1.12)*.05);hd.rotation.set(.10*p+p*sin(s*2.24)*.025,-p*(.10+.10*sin(s*.4)),0);
   for(const r of AR){const w=r.s*(.21+.11*sin(s*(r.s<0?.8:.62)+r.s)),tap=max(0,sin(s*(r.s<0?9.4:6.3)+r.s))*.045;r.x+=(w-r.x)*min(1,dt*6);t1.set(lerp(r.s*.13,r.x,p),lerp(.66,.965+tap,p),lerp(.33,.50,p)).sub(r.w.position);const l=t1.length();r.w.quaternion.setFromUnitVectors(DN,t1.normalize());const k=clamp((l-.04)/AL,.7,2);r.a.scale.y=k;r.b.position.y=-(k-1)*AL;}
   bl-=dt;if(bl<0)bl=2.2+random()*3;face(bl<.13||p>.6&&(s*.11)%1<.3?2:smile&&p<.4?1:p>.5?0:1);}};}
 // 머리 위 큰 이름
 function nameTag(w){const m=new T.Sprite(new T.SpriteMaterial({map:paper('nm',1024,400,(g,W,H)=>{g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const t=(x,y,px,mw,c,o,lw)=>{g.font=`${px}px ${FT}`;while(px>30&&g.measureText(x).width>mw)g.font=`${px-=4}px ${FT}`;g.strokeStyle='rgba(20,34,26,.35)';g.lineWidth=lw+12;g.strokeText(x,W/2,y+7);g.strokeStyle=o;g.lineWidth=lw;g.strokeText(x,W/2,y);g.fillStyle=c;g.fillText(x,W/2,y);return g.measureText(x).width;};
    const y1=88,w1=t(TAG[0],y1,96,720,'#fff6da','#2f5442',22),gr=g.createLinearGradient(0,180,0,330);gr.addColorStop(0,'#fff0b0');gr.addColorStop(.5,'#ffd257');gr.addColorStop(1,'#f0a52c');t(TAG[1],250,158,960,gr,'#2f5442',30);
    for(const e of[-1,1]){const cx=W/2+e*(w1/2+74),R1=38;g.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?R1*.46:R1;g.lineTo(cx+Math.cos(a)*q,y1+sin(a)*q);}g.closePath();g.strokeStyle='#2f5442';g.lineWidth=18;g.stroke();g.fillStyle='#ffd257';g.fill();}}),transparent:true,depthWrite:false,toneMapped:false,fog:false}));m.center.set(.5,0);m.scale.set(w,w*400/1024,1);m.raycast=()=>{};m.renderOrder=5;return m;}

 // ════ 3. 무대 · 팻말 ════
 const plank=()=>A.canvasTex(512,512,(g,w)=>{g.fillStyle='#c98f5a';g.fillRect(0,0,w,w);for(let i=0;i<8;i++){g.fillStyle=['#cf9661','#c48a55','#d29c68','#c08550'][i*3%4];g.fillRect(0,i*64,w,64);g.strokeStyle='rgba(110,66,34,.18)';g.lineWidth=2;for(let k=0;k<4;k++){g.beginPath();const y=i*64+10+k*14;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+6-(i*5+k*7)%12,w*.6,y-6+(i*3+k*5)%12,w,y);g.stroke();}g.fillStyle='rgba(86,48,22,.55)';g.fillRect(0,i*64,w,3);g.fillRect((i*197)%w,i*64,3,64);}});
 let TXP=null,TXS={};const wood=()=>TXP||(TXP=plank());
 const paper=(k,w,h,f)=>TXS[k]||(TXS[k]=A.canvasTex(w,h,f)),FT='Jua,JuaFull,"Malgun Gothic",sans-serif';
 const fitT=(g,t,x,y,s,mw)=>{g.font=`${s}px ${FT}`;const m=g.measureText(t).width;if(m>mw){s*=mw/m;g.font=`${s}px ${FT}`;}g.fillText(t,x,y);};
 const poster=()=>paper('po',384,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#33406e');q.addColorStop(1,'#6f5a94');g.fillStyle='#fff8e8';g.fillRect(0,0,w,h);g.fillStyle=q;g.fillRect(16,16,w-32,h-32);g.fillStyle='#ffe9a8';for(let i=0;i<34;i++){const x=30+(i*97)%(w-60),y=30+(i*61)%210;g.globalAlpha=.35+(i%5)*.13;g.beginPath();g.arc(x,y,1.2+i%3,0,7);g.fill();}g.globalAlpha=1;
  g.fillStyle='#e9dfc8';g.beginPath();g.moveTo(118,300);g.bezierCurveTo(130,220,158,190,160,140);g.lineTo(224,140);g.bezierCurveTo(226,190,254,220,266,300);g.closePath();g.fill();g.fillRect(150,122,84,20);g.fillStyle='#5b5684';g.fillRect(178,196,28,28);g.strokeStyle='rgba(120,100,80,.35)';g.lineWidth=2;for(let y=156;y<300;y+=16){g.beginPath();g.moveTo(120,y);g.lineTo(264,y);g.stroke();}
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff6da';fitT(g,'첨성대 음악회',w/2,342,50,w-60);g.fillStyle='#ffd98a';fitT(g,WHO.name,w/2,398,36,w-60);g.fillStyle='#fff';fitT(g,SONG.title,w/2,440,26,w-60);if(SONG.by)fitT(g,SONG.by,w/2,470,22,w-60);});
 const note=()=>paper('no',128,96,(g,w,h)=>{g.fillStyle='#fffdf4';g.fillRect(0,0,w,h);g.strokeStyle='#8a8378';g.lineWidth=1.4;for(const x of[8,68])for(let r=0;r<3;r++)for(let i=0;i<5;i++){g.beginPath();g.moveTo(x,12+r*28+i*4);g.lineTo(x+52,12+r*28+i*4);g.stroke();}g.fillStyle='#3a332c';for(const x of[8,68])for(let r=0;r<3;r++)for(let i=0;i<6;i++){const a=x+6+i*8,b=14+r*28+((i*7+r*5+x)%5)*3.4;g.beginPath();g.ellipse(a,b,2.6,1.9,-.3,0,7);g.fill();g.fillRect(a+1.8,b-11,1.1,11);}});
 // R0 반지름 : 둥근 나무 무대 (한 단은 딛고 오름)
 // S2 [x,z,반지름] : 피아노를 놓는 옆 단. 겹치는 곳에는 테두리를 두르지 않음
 function stageG(mk,r,h,S2){const g=new T.Group(),a=(x,m,p=g)=>{const q=new T.Mesh(x,m);q.raycast=()=>{};q.receiveShadow=true;p.add(q);return q;},top=new T.CircleGeometry(r,48);{const u=top.attributes.uv,p=top.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/2.4,p.getY(i)/2.4);}top.rotateX(-PI/2);wood().wrapS=wood().wrapT=T.RepeatWrapping;const t=a(top,mk({map:wood()}));t.position.y=h+.002;
  const L=[[new T.CylinderGeometry(r,r+.03,h,48,1,true),mx(0,h/2,0),'#a8693c'],.../*테두리*/(S2?[]:[[new T.TorusGeometry(r+.01,.035,8,56),mx(0,h-.012,0,PI/2),'#f0d9a6']]),[new T.CylinderGeometry(r+.34,r+.38,h*.45,48,1,true),mx(0,h*.225,0),'#8a5430'],[new T.RingGeometry(r-.02,r+.34,48).rotateX(-PI/2),mx(0,h*.45,0),'#c08a58'],[new T.TorusGeometry(r+.35,.026,8,56),mx(0,h*.45-.01,0,PI/2),'#e6c78e']];if(S2){const[X2,Z2,R2]=S2,rim=(x,z,q,ox,oz,oq)=>{const n=72,P0=[];for(let i=0;i<=n;i++){const u=i/n*PI*2;P0.push([x+Math.cos(u)*(q+.01),z+sin(u)*(q+.01)]);}for(let i=0;i<n;i++){const A1=P0[i],B1=P0[i+1],mxx=(A1[0]+B1[0])/2,mz=(A1[1]+B1[1])/2;if(hypot(mxx-ox,mz-oz)<oq)continue;const v=V(B1[0]-A1[0],0,B1[1]-A1[1]),l=v.length();L.push([cyl(.035,.035,l*1.06,8),new T.Matrix4().compose(V(mxx,h-.012,mz),new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()),V(1,1,1)),'#f0d9a6']);}};
   rim(0,0,r,X2,Z2,R2);rim(X2,Z2,R2,0,0,r);L.push([new T.CylinderGeometry(R2,R2+.03,h,40,1,true),mx(X2,h/2,Z2),'#a8693c'],[new T.CylinderGeometry(R2+.30,R2+.34,h*.45-.004,40,1,true),mx(X2,h*.225,Z2),'#8a5430'],[new T.RingGeometry(R2-.02,R2+.30,40).rotateX(-PI/2),mx(X2,h*.45-.004,Z2),'#c08a58'],[new T.TorusGeometry(R2+.31,.024,8,48),mx(X2,h*.45-.014,Z2,PI/2),'#e6c78e']);
   const t2=new T.CircleGeometry(R2,40),u=t2.attributes.uv,p=t2.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)+X2)/2.4,(p.getY(i)-Z2)/2.4);t2.rotateX(-PI/2);const q=a(t2,mk({map:wood()}));q.position.set(X2,h-.001,Z2);}
  a(fuse(L),mk({vertexColors:true}));
  // 악보대
  const s=new T.Group();g.add(s);s.position.set(-.62*r/1.6,h,.50*r/1.6);s.rotation.y=PI+.62;s.scale.setScalar(.84);const st='#3d3a42';a(fuse([[cyl(.014,.014,.78,8),mx(0,.39,0),st],...[0,1,2].map(i=>[cyl(.011,.011,.30,6),mx(sin(i*2.094)*.11,.055,cos(i*2.094)*.11,cos(i*2.094)*1.2,0,-sin(i*2.094)*1.2),st]),[new T.BoxGeometry(.46,.30,.014),mx(0,.86,-.03,-.42),st],[new T.BoxGeometry(.46,.02,.05),mx(0,.73,.02,-.42),st]]),mk({vertexColors:true}),s);const pp=a(new T.PlaneGeometry(.42,.28),mk({map:note()}),s);pp.position.set(0,.866,-.020);pp.rotation.x=-.42;g.stand=s;return g;}
 // 이젤에 세운 포스터
 function easel(mk,s=1){const g=new T.Group(),w='#9a6a42',L=[[new T.BoxGeometry(.05,1.5,.04),mx(-.36,.74,.02,-.13,0,.06),w],[new T.BoxGeometry(.05,1.5,.04),mx(.36,.74,.02,-.13,0,-.06),w],[new T.BoxGeometry(.05,1.45,.04),mx(0,.72,-.24,.20),w],[new T.BoxGeometry(.86,.05,.07),mx(0,.42,.08,-.13),w]],m=new T.Mesh(fuse(L),mk({vertexColors:true})),p=new T.Mesh(new T.PlaneGeometry(.72,.96),mk({map:poster()}));p.position.set(0,.92,.055);p.rotation.x=-.13;m.raycast=p.raycast=()=>{};g.add(m,p);g.scale.setScalar(s);return g;}

 // ── 저녁 조명 (9.2.0) ── 불빛 번짐은 점 묶음 하나로, 빛 웅덩이 · 빛줄기는 그림 한 장으로 그림 (진짜 등을 늘리지 않아 느려지지 않음)
 // 켜지는 차례 : 초롱 → 무대 줄전구 → 객석 줄전구 → 무대 빛 → 첨성대. 하나씩 천천히 밝아짐 (번쩍이지 않음)
 const EVH=19.6;let EV=0;
 const soft=(k,w,h,f)=>paper(k,w,h,(g)=>{const im=g.createImageData(w,h),d=im.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=f((x+.5)/w*2-1,(y+.5)/h),o=(y*w+x)*4,q=max(0,min(1,v))*255;d[o]=d[o+1]=d[o+2]=q;d[o+3]=255;}g.putImageData(im,0,0);});
 const S01=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
 const haloT=()=>soft('nlha',64,64,(x,v)=>{const q=hypot(x,v*2-1),e=max(0,1-q);return e*e*(.62+.38*e);});
 // 빛 웅덩이 · 빛줄기 : 꼭짓점 색으로만 번지게 해서 그림 한 장도 읽지 않음 (느린 컴퓨터용)
 const poolG=r=>{const a=[0,0,0],c=[1,1,1],ix=[],n=20,k=6;for(let j=1;j<=k;j++)for(let i=0;i<n;i++){const q=i/n*PI*2,u=j/k,v=S01(1-u);a.push(sin(q)*r*u,0,cos(q)*r*u);c.push(v,v,v);const p=1+(j-1)*n+i,p1=1+(j-1)*n+(i+1)%n;if(j===1)ix.push(0,p,p1);else ix.push(p-n,p,p1,p-n,p1,p1-n);}return geo3(a,c,ix);};
 const beamG=()=>{const a=[],c=[],ix=[],X=[-1,-.72,-.40,0,.40,.72,1],Y=[0,.05,.12,.3,.5,.68,.8,.9,1],m=X.length;Y.forEach((v,j)=>{const w=.05+.42*v,k=S01(v*9)*(.95-.55*v)*S01((1-v)*3.2);X.forEach((x,i)=>{const b=S01(1-abs(x))*k;a.push(x*w,.5-v,0);c.push(b,b,b);if(i&&j){const p=j*m+i;ix.push(p-m-1,p-1,p,p-m-1,p,p-m);}});});return geo3(a,c,ix);};
 const geo3=(a,c,ix)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g;};
 const add=(map,c,o={})=>new T.MeshBasicMaterial({map,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,toneMapped:false,fog:false,...o});
 // 번짐 묶음 : L=[x,y,z,켜지는 때]. set(때, 밝기)
 function halos(L,size,c,at){const g=new T.BufferGeometry(),n=L.length,P=new Float32Array(n*3),K=new Float32Array(n*3),q=new T.Color(c);L.forEach((p,i)=>P.set(p.slice(0,3),i*3));g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(K,3));const m=new T.Points(g,new T.PointsMaterial({size,map:haloT(),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));m.raycast=()=>{};m.visible=false;let o=-1;
  m.set=(t,k)=>{const w=k<.004?0:t*64+k*4096;if(w===o)return;o=w;m.visible=w>0;if(!w)return;for(let i=0;i<n;i++){const u=S01((t-L[i][3])/.9)*k;K[i*3]=q.r*u;K[i*3+1]=q.g*u;K[i*3+2]=q.b*u;}g.attributes.color.needsUpdate=true;};at.add(m);return m;}
 // 줄전구 한 줄 : a→b 로 처지는 줄. L 에 줄 모양을, B 에 전구 자리를 넣음
 function wire1(L,B,a,b,n,sag,t0,dt,r=.008){const pt=u=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)-sin(u*PI)*sag,lerp(a[2],b[2],u)];for(let i=0;i<n;i++){const p=pt(i/n),q=pt((i+1)/n),v=V(q[0]-p[0],q[1]-p[1],q[2]-p[2]),l=v.length();L.push([cyl(r,r,l,5),new T.Matrix4().compose(V((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2),new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()),V(1,1,1)),'#5a4636']);if(i)B.push([p[0],p[1]-.075,p[2],t0+i*dt]);}}
 // 전구 알 : 낮에는 우윳빛, 켜지면 노란빛
 function bulbs(B,r,at){const m=new T.InstancedMesh(new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial({color:'#fff',toneMapped:false}),B.length),c=new T.Color();B.forEach((p,i)=>{m.setMatrixAt(i,mx(p[0],p[1],p[2]));m.setColorAt(i,c.set('#fff'));});m.raycast=()=>{};let o=-1;m.set=(t,n,day)=>{const w=t*64+n*4096+day*99991;if(w===o)return;o=w;for(let i=0;i<B.length;i++){const u=S01((t-B[i][3])/.7)*n,d=lerp(.42,.93,day);m.setColorAt(i,c.setRGB(lerp(d,1,u),lerp(d*.95,.90,u),lerp(d*.82,.60,u)));}m.instanceColor.needsUpdate=true;};at.add(m);return m;}

 // 꽃다발 (9.2.1) : 화분 · 꽃병에 꽂힌 꽃은 그릇을 떼고 포장지로 감쌈 (던져 주는 꽃이라)
 const BQ={gd_tulip:['튤립 꽃다발',.150,'#fff3dc','#e58a8a'],gd_sunf:['해바라기 꽃다발',.166,'#f7e2b4','#c98a3a'],gd_hyd:['수국 꽃다발',.130,'#eef0fb','#8f9fdc']},BG={};
 function bq(id){const c=BQ[id],m=mesh(id);if(!c)return m;let q=null;m.traverse(o=>{if(o.isMesh)q=q||o;});if(!q)return m;if(!BG[id]){const g0=q.geometry,p=g0.attributes.position,ix=g0.index.array,L=[];for(let i=0;i<ix.length;i+=3)if(min(p.getY(ix[i]),p.getY(ix[i+1]),p.getY(ix[i+2]))>c[1])L.push(ix[i],ix[i+1],ix[i+2]);const g=new T.BufferGeometry();for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setIndex(L);
   const w=fuse([[new T.CylinderGeometry(.092,.016,.19,14,1,true),mx(0,.095,0),c[2]],[new T.CylinderGeometry(.086,.012,.18,14,1,true),mx(0,.097,0),'#6f9a58'],[new T.TorusGeometry(.040,.010,6,14),mx(0,.060,0,PI/2),c[3]],[new T.SphereGeometry(.020,8,6),mx(.022,.062,.040),c[3]],[new T.SphereGeometry(.020,8,6),mx(-.022,.062,.040),c[3]]]);BG[id]={g,w};}
  q.geometry=BG[id].g;q.position.y+=.022;const w=new T.Mesh(BG[id].w,A.plain({vertexColors:true,side:T.DoubleSide}));w.raycast=()=>{};m.add(w);return m;}
 // 고르는 창의 그림도 꽃다발로 바꿈 (한 번만 찍어 둠)
 const BI={},FBG='#faeddc';function snapB(id){if(BI[id])return BI[id];const n=128,t=new T.WebGLRenderTarget(n,n);t.texture.encoding=renderer.outputEncoding;const s=new T.Scene(),m=bq(id),c=new T.OrthographicCamera(-.225,.225,.225,-.225,.1,5),d=new Uint8Array(n*n*4),a=new T.Color(),al=renderer.getClearAlpha(),o=renderer.getRenderTarget(),L=new T.DirectionalLight('#fff',.55);renderer.getClearColor(a);L.position.set(1,2,2);s.add(new T.HemisphereLight('#fff','#e8dccb',.85),L,m);c.position.set(0,.75,1.6);c.lookAt(0,.185,0);
  try{renderer.setRenderTarget(t);renderer.setClearColor('#fff',0);renderer.clear();renderer.render(s,c);renderer.readRenderTargetPixels(t,0,0,n,n,d);}finally{renderer.setRenderTarget(o);renderer.setClearColor(a,al);}t.dispose();const cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),im=g.createImageData(n,n);for(let y=0;y<n;y++)im.data.set(d.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4);g.putImageData(im,0,0);return BI[id]=cv.toDataURL();}
 function trayB(){document.querySelectorAll('.in-tray .in-row button').forEach((b,i)=>{const id=FLW[i],c=BQ[id],q=b.querySelector('i');if(!c||!q)return;b.lastChild.textContent=c[0];try{Object.assign(q.style,{backgroundImage:`url(${snapB(id)})`,backgroundPosition:'center',backgroundSize:'contain',backgroundRepeat:'no-repeat',backgroundColor:FBG});}catch(e){console.warn('꽃다발 그림',e);}});}

 // ════ 4. 음악회장 (들어간 곳) ════
 const W=19,D=17,SZ=-2.5,SR=1.75,SHH=.34,TZ=-6.2,PSC=.62,BS=[-1,1].flatMap(s=>[0,1,2].flatMap(r=>[0,1].map(i=>({s,r,i,x:s*(1.15+i*1.72),z:1.15+r*1.28})))),TOP1=.43,PX=-2.25,PZ=-3.30,PR=1.40,ME={x:.77,z:1.15};
 const FLW=['gd_rose','gd_tulip','gd_sunf','gd_hyd'];
 F.concert=R0=>{const p=Plan(W,D,R0,{door:0,win:{},crowd:9,w:'w0',f:'f0'}),s=C.season();p.max=14;p.t.out=1;p.t.zoom=.50;p.t.zmin=.20;p.t.win={};
  for(const b of BS)p.put('ybench',b.x,b.z,2,0);for(const e of[-1,1]){p.put('chorong',e<0?-4.55:3.0,e<0?-2.0:-2.9,e<0?2:0,0);p.put('chorong',e*5.6,1.2,e<0?2:0,1);p.put('chorong',e*1.9,6.9,e<0?2:0,0);p.put('yflow',e<0?-5.7:4.6,-3.7,0,e<0?0:1);p.put('yflow',e<0?-7.8:6.7,-3.7,0,2);p.put('ytree2',e*8.5,-6.6,0,s);p.put('ytree2',e*8.6,2.6,0,s);p.put('ytree2',e*8.4,7.2,0,s);p.put('ytree2',e*6.0,-7.4,0,s);}
  for(let z=-D/2+1;z<D/2;z+=2){p.put('ddol',-W/2+.3,z,1);p.put('ddol',W/2-.3,z,1);}for(let x=-W/2+1.5;x<W/2;x+=2)if(abs(x)>1.6)p.put('ddol',x,D/2-.3);
  p.spot(-6,4.6).spot(6,4.6).spot(-5.6,-1.2).spot(5.8,-1.2);p.t.obs=[[PX-PR-.2,PZ-PR-.2,PX+PR,PZ+PR+.2,.3],[-SR-.3,SZ-SR-.2,SR+.3,SZ+SR+.2,.3],[-2.6,TZ-2.6,2.6,TZ+2.2,.3],[3.0,-.75,4.1,.05,.3]];p.post(-3.5,-1.35,.5);p.cast=cast;p.build=build;
  const m=C.hooks({fl:[p],fix:1,hi:'첨성대 음악회에 잘 오셨어요!',job:'좋은 연주를 편하게 들으실 수 있게 자리를 안내해요!',talk:['연주를 가까이에서 들을 수 있어서 정말 좋아요!'],need:[...FLW]});m.title=()=>'첨성대 음악회';m.ground=paint;m.light=(X1,q)=>{const g=gameMin;gameMin=hr()*60;try{C.outLight(q,.56);}finally{gameMin=g;}};const cl=m.closed;m.closed=()=>{const q=PL();if(q&&q.off){S().pl=null;try{q.off();}catch(e){console.warn(e);}}document.body.classList.remove('arcplay');G=null;SH.on=null;SH.hold=0;lamp0(0);document.body.classList.remove('con850');cl();};
  m.tick=(X1,dt)=>{dt=min(dt,.1);tick(X1,dt);C.base(X1,dt);Q.floatTick(dt);};
  m.more=(X1,L)=>{if(C.comB(X1,L))return;L.push(['자리에 앉아 듣기',()=>A.fade(()=>sit(),260),1],evB());if(SH.ph!=='play')L.push(['꽃다발 주기',()=>flowers()],['같이 사진 찍기',()=>photo()]);if(hypot(HE.x-3.5,HE.z+.2)<2.2)L.unshift(['포스터 보기',info]);};
  m.sp=()=>2.8;m.bar=(X1,b,bt)=>{bt(b,'오늘의 연주',info);};return m;};
 const paint=()=>C.ground(W,D,'concert',(g,rn)=>{g.fillStyle='#d9cdb6';C.rrect(g,-1.35,-1,2.7,D/2+1,.2);g.fill();g.beginPath();g.ellipse(0,SZ,4.2,3.3,0,0,7);g.fill();g.beginPath();g.ellipse(0,TZ,3.6,2.9,0,0,7);g.fill();C.rrect(g,-4.4,.35,8.8,4.2,.6);g.fill();
  // 돌바닥 결 : 크고 엷게
  g.save();g.beginPath();g.rect(-1.35,-1,2.7,D/2+1);g.ellipse(0,SZ,4.2,3.3,0,0,7);g.rect(-4.4,.35,8.8,4.2);g.clip();g.strokeStyle='rgba(120,100,74,.20)';g.lineWidth=.035;for(let j=-8;j<9;j++){g.beginPath();g.moveTo(-W/2,j*1.05);g.lineTo(W/2,j*1.05);g.stroke();for(let i=-8;i<9;i++){const x=i*1.5+(j&1?.75:0);g.beginPath();g.moveTo(x,j*1.05);g.lineTo(x,j*1.05+1.05);g.stroke();if(rn()<.35){g.fillStyle=rn()<.5?'rgba(255,250,235,.22)':'rgba(140,116,84,.12)';g.fillRect(x+.03,j*1.05+.03,1.44,.99);}}}g.restore();});
 let G=null;
 // 저녁 조명 단추 : 낮에 들어와도 볼 수 있게. 해가 지듯 천천히 바뀜
 const hr=()=>G&&G.mx>0?lerp(hour(),EVH,S01(G.mx)):hour(),evB=()=>[EV?'조명 끄기':'저녁 조명',()=>{EV=EV?0:1;A.key();}];
 // 저녁 무대 조명 : 방 재질에 따뜻한 빛 한 점을 보탬 (낮에는 끔)
 const LU=()=>MYHOME.kit.LU;function lamp0(on){const L=LU();if(!L||!L.uFi||L.fOn===on)return;L.fOn=on;L.uFc.value.setRGB(0,0,0);const sc=MYHOME.kit.sc&&MYHOME.kit.sc();if(sc)sc.traverse(o=>{if(o.material)for(const m of[].concat(o.material))m.needsUpdate=true;});}
 {const s=document.createElement('style');s.textContent='body.con850 .mh-top small{font-size:0!important}body.con850 .mh-say{top:auto!important;bottom:92px!important}@media(max-width:760px){body.con850 .mh-say{bottom:150px!important}}';document.head.append(s);}
 const EX=[['새봄','girl',9],['도담','boy',8],['정숙','woman',43],['영수','man',45],['만복','grandpa',71],['순덕','grandma',69],['보람','girl',11],['한결','boy',12],['지은','woman',31],['가람','man',33],['슬기','girl',10]];
 function cast(X1,V1){const add=(q,i)=>V1.push({id:'음악'+i+X1.s,name:q[0],age:q[2],kind:q[1],res:null,x:0,z:5,y:0,h:PI,sw:0,sm:0,wait:2,st:0,cust:1});let n=V1.filter(p=>!p.staff).length;EX.forEach((q,i)=>{if(n<11){add(q,i);n++;}});C.dress(V1);
  const seat=[];for(const b of BS)for(const d of[-.38,.38]){const q={x:b.x+d,z:b.z};if(hypot(q.x-ME.x,q.z-ME.z)>.2&&!(q.z>1.5&&q.x>-.95&&q.x<2.2))seat.push(q);}seat.sort((a,b)=>abs(a.x)+a.z*.7-abs(b.x)-b.z*.7);const L=V1.filter(p=>!p.staff);L.sort((a,b)=>a.age-b.age);
  L.forEach((p,i)=>{p.sit=null;p.go=null;p.keep=0;const q=seat[(i*3+(i>>2))%seat.length];let s=q,k=0;while(s.on&&k<seat.length)s=seat[(seat.indexOf(q)+ ++k)%seat.length];s.on=1;p.st8=s;p.hard=1;p.hard0=1;p.ro=p.ctl=listen;p.ph8=random()*6;});const t=V1.find(p=>p.staff);if(t)t.role='음악회 안내원';X1.sc=X1.sc||{};X1.scNew=1;}
 // 듣는 주민 : 가만히 앉아 몸을 살짝 흔들고, 끝나면 손뼉 · 만세
 const listen=(p,dt)=>{const s=p.st8;if(p.give8){give8(p,dt);return;}const c=SH.ph==='clap'&&SH.t<CLAP-2.5,t=G?G.t:0;hipKid(p,s.x,TOP1+.075,s.z,PI+sin(t*.4+p.ph8)*.05,SH.ph==='play'?sin(t*1.12+p.ph8*.2)*.035:0);p.sw=c?9+abs(sin(t*8+p.ph8))*.32:2.6;p.sm=c?1:SH.ph==='play'?((t*.1+p.ph8)%1<.4?1:0):p.sm;};
 // 아이 하나가 꽃다발을 들고 나감
 function give8(p,dt){const g=p.give8;g.t+=dt;p.y=0;p.ln=0;if(g.k===0){if(run(p,g.x,SZ+SR+.62,2.3,dt)){g.k=1;g.t=0;}}else if(g.k===1){p.h+=wrap(PI-p.h)*min(1,dt*8);p.sw=6;p.sm=1;if(g.t>.5&&!g.f){g.f=1;fly(g.m,g.id,p.x,.85,p.z-.2);g.m=null;}if(g.t>1.7)g.k=2;}else if(run(p,p.st8.x,p.st8.z+.62,2.1,dt)||g.t>9)p.give8=null;if(g.m)g.m.position.set(p.x+sin(p.h)*.30,.62,p.z+cos(p.h)*.30);}
 function build(X1){const s=C.reset(),root=A.O().root;s.cc=1;G={root,t:0,fly:[],P:null,pile:[],seat:0,at:.55};SH.on=[phase];document.body.classList.add('con850');G.mx=EV;G.lt=0;lamp0(EV||hour()>=16.6||hour()<7.2?1:0);
  const cm=new T.Mesh(MINI300.geo('cheom'),MYHOME.kit.lit(new T.MeshLambertMaterial({map:MINI300.sheet('duty7')})));cm.scale.setScalar(.80);cm.position.set(0,0,TZ);cm.raycast=()=>{};root.add(cm);
  const st=stageG(A.plain,SR,SHH,[PX,PZ-SZ,PR]);st.position.set(0,0,SZ);root.add(st);const e=easel(A.plain,.92);e.position.set(3.5,0,-.35);e.rotation.y=-.42;root.add(e);
  // 줄전구 : 무대 양옆 기둥에서 첨성대 앞으로, 그리고 객석 위로
  const P=[[-3.35,-1.1],[-3.5,-5.0],[2.9,-4.4],[3.0,-1.3]],PB=[[-4.5,5.3],[4.5,5.3]],L=[],B=[],h=2.70;for(const[x,z]of[...P,...PB])L.push([cyl(.035,.045,2.75,10),mx(x,1.375,z),'#8a5a38'],[new T.SphereGeometry(.06,10,8),mx(x,2.77,z),'#f0d9a6']);
  const at=p=>[p[0],h,p[1]];for(let k=0;k<3;k++)wire1(L,B,at(P[k]),at(P[k+1]),9,.34,1.3+k*.5,.055);
  wire1(L,B,at(P[0]),at(PB[0]),11,.36,2.9,.08);wire1(L,B,at(P[3]),at(PB[1]),11,.36,2.9,.08);wire1(L,B,at(PB[0]),at(PB[1]),13,.42,3.8,.05);
  const pm=new T.Mesh(fuse(L),A.plain({vertexColors:true}));pm.raycast=()=>{};root.add(pm);G.B=bulbs(B,.055,root);G.H1=halos(B.slice(0,24),.95,'#ffcf86',root);G.H3=halos(B.slice(24),.5,'#ffcf86',root);
  // 초롱 여섯 : 속에서 번지는 빛 + 바닥에 떨어지는 빛
  const J=[[3.0,-2.9],[5.6,1.2],[1.9,6.9]].flatMap(([x,z],i)=>[-1,1].map(e=>[e*((i||e>0?x:4.55)+.27),1.65,i||e>0?z:-2.0,.2+i*.3]));G.H2=halos(J,1.5,'#ff9f5c',root);G.JP=J.map(p=>pool(p[0],.022,p[2],1.1,'#ffb070',p[3]));
  // 무대 : 바닥 빛 · 둘레 빛 · 빛줄기 둘
  G.SP=[pool(.12,SHH+.012,SZ+.10,1.62,'#ffdfa0',4.6),pool(0,.020,SZ+.5,3.0,'#ffb765',4.4)];G.BE=[-1,1].map(e=>{const a=V(e<0?-3.3:2.96,2.62,-1.25),b=V(.12-e*.10,SHH,SZ+.12),m=new T.Mesh(beamG(),add(null,'#ffe2ac',{side:T.DoubleSide,vertexColors:true}));m.raycast=()=>{};m.visible=false;m.matrixAutoUpdate=false;root.add(m);return{m,a,b};});
  // 첨성대 : 아래에서 올려 비춘 빛 (같은 모양을 한 겹 더해 아래만 밝게)
  {const g0=MINI300.geo('cheom'),g=new T.BufferGeometry(),p=g0.attributes.position,c=new Float32Array(p.count*3);if(g0.index)g.setIndex(g0.index);g.setAttribute('position',p);g.setAttribute('uv',g0.attributes.uv);for(let i=0;i<p.count;i++){const u=clamp(p.getY(i)/4,0,1),k=.95*Math.pow(1-u*.86,1.5);c[i*3]=k;c[i*3+1]=k*lerp(.72,.62,u);c[i*3+2]=k*lerp(.40,.62,u);}g.setAttribute('color',new T.BufferAttribute(c,3));const m=new T.Mesh(g,add(MINI300.sheet('duty7'),'#fff',{vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.scale.setScalar(.80);m.position.set(0,0,TZ);m.raycast=()=>{};m.visible=false;root.add(m);G.CL=m;}
  // 별과 달
  {const n=170,a=new Float32Array(n*3),c=new Float32Array(n*3);let s1=7;const rn=()=>(s1=(s1*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const t=rn()*PI*2,e=.03+rn()*rn()*1.2,k=.35+rn()*.65;a.set([sin(t)*cos(e)*52,sin(e)*52,cos(t)*cos(e)*52],i*3);c.set([k,k*.96,k*(.84+rn()*.16)],i*3);}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('color',new T.BufferAttribute(c,3));G.ST=new T.Points(g,new T.PointsMaterial({size:5,sizeAttenuation:false,map:haloT(),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,toneMapped:false,fog:false}));G.ST.frustumCulled=false;G.ST.visible=false;G.ST.raycast=()=>{};root.add(G.ST);
   const mt=paper('nlmo',128,128,(g,w)=>{const q=g.createRadialGradient(64,64,20,64,64,62);q.addColorStop(0,'rgba(255,240,205,.42)');q.addColorStop(1,'rgba(255,240,205,0)');g.fillStyle=q;g.fillRect(0,0,w,w);g.fillStyle='#fff4d6';g.beginPath();g.arc(64,64,22,0,7);g.fill();g.fillStyle='rgba(226,205,160,.55)';for(const[x,y,r]of[[57,58,5],[70,66,6.5],[62,74,4]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();}});G.MO=new T.Sprite(new T.SpriteMaterial({map:mt,transparent:true,depthWrite:false,opacity:0,toneMapped:false,fog:false}));G.MO.scale.setScalar(9);G.MO.position.set(-16.5,7.3,-44);G.MO.raycast=()=>{};G.MO.visible=false;root.add(G.MO);}
  function pool(x,y,z,r,c,t){const m=new T.Mesh(poolG(r),add(null,c,{vertexColors:true}));m.position.set(x,y,z);m.raycast=()=>{};m.visible=false;m.t0=t;root.add(m);return m;}
  C.treesOut&&0;pile();if(SH.ph==='play'){SH.ph='rest';SH.t=REST-3.2;if(AU){AU.pause();try{AU.currentTime=0;}catch(e){}}}else if(SH.ph==='clap')go1('rest');SH.t=max(SH.t,REST-5.5);}
 // 무대 앞에 쌓인 꽃다발
 const spotOf=i=>{const n=15,r=floor(i/n),a=(i%n-(n-1)/2)*.165+(r%2?.08:0);return[sin(a)*(SR+.18+r*.02),SHH*.45,SZ+cos(a)*(SR+.18)+r*.02,a];};
 function pile(){for(const m of G.pile)G.root.remove(m);G.pile=[];ST.fl.slice(-30).forEach((k,i)=>{const id=FLW[k]||FLW[0],[x,y,z,a]=spotOf(i),m=bq(id);m.position.set(x,y+(i>14?.10:0),z);m.rotation.set(0,a+(i%3-1)*.3,0,'YXZ');m.rotation.x=.35;m.scale.setScalar(.95);G.root.add(m);G.pile.push(m);});}
 function fly(m,id,x,y,z){if(!m){m=bq(id);G.root.add(m);}G.fly.push({m,id,t:0,a:[x,y,z]});}
 function got(id){ST.fl.push(max(0,FLW.indexOf(id)));if(ST.fl.length>30)ST.fl.splice(0,ST.fl.length-30);ST.n++;save();pile();}
 // 받는 자리 : 턱 아래 가슴 앞 (전에는 얼굴 높이였음). 꽃을 안고 있을 때는 고개를 숙이지 않음
 const Y1=()=>SHH+.24,hug=()=>G&&G.fly.some(f=>f.t>0),bow1=()=>{if(G&&G.P&&!hug())G.P.bow();};
 function phase(p){if(!G)return;A.key();if(p==='clap'){G.cl=0;G.kid=1.6;if(G.P)setTimeout(bow1,900);const L=folk();[500,1300,2300].forEach((t,i)=>setTimeout(()=>{if(G&&SH.ph==='clap'){const q=pick(L);if(q)bub(q,['브라보!','와, 정말 멋져요!','최고예요!'][i],2.2);}},t));if(PL()&&PL().k==='hear')say('연주가 끝났어요! 박수를 치거나 꽃다발을 줘 볼까요?');}
  else if(p==='play'){say(`${WHO.name}의 「${SONG.title}」 연주가 시작돼요. 쉿!`);if(PL()&&PL().k==='hear')PL().c0=0;}}
 function tick(X1,dt){if(!G)return;G.t+=dt;if(SH.ph==='rest'&&I8.open(X1.o)===false&&!EV){SH.hold=1;G.shut=1;}else if(G.shut&&(!PL()||PL().k==='hear')){G.shut=0;SH.hold=0;}show(dt,1);
  if(!G.P){if(KIT){G.P=player(A.plain);G.P.G.scale.setScalar(PSC);G.P.G.position.set(.12,SHH,SZ+.10);G.root.add(G.P.G);G.NM=nameTag(2.25);G.NM.position.set(.12,SHH+1.30,SZ+.10);G.root.add(G.NM);}else kit();}else G.P.tick(dt,SH.ph==='play'||SH.ph==='rest'&&SH.t>REST-1.4,SH.ph==='clap'||G.sm);if(PNO&&KIP){if(!G.PN){G.PN=pianist(A.plain);G.PN.G.position.set(PX,SHH,PZ);G.PN.G.rotation.y=-PI/2;G.PN.G.scale.setScalar(.92);G.root.add(G.PN.G);}G.PN.tick(dt,SH.ph==='play'||SH.ph==='rest'&&SH.t>REST-1.4,SH.ph==='clap'||G.sm);}
  if(G.at>0&&(G.at-=dt)<=0&&!PL())sit();
  lights(dt);
  if(SH.ph==='clap'){G.cl=(G.cl||0)-dt;if(G.cl<0&&SH.t<CLAP-2.5){G.cl=.9;clapS(26,1-ez(CLAP-6,CLAP-2,SH.t)*.6);}if(G.kid>0&&(G.kid-=dt)<=0){const L=folk().filter(p=>p.age<14&&!p.give8&&p.st8);if(L.length){const p=pick(L),id=pick(FLW),m=bq(id);G.root.add(m);p.x=p.st8.x;p.z=p.st8.z+.62;p.y=0;p.ln=0;p.pt=null;p.give8={k:0,t:0,m,id,x:p.st8.x<0?-.75:.95};}}}
  for(const f of G.fly){if(!f.t&&G.P&&G.P.b>.12){f.m.position.set(...f.a);continue;}f.t+=dt/.85;const u=min(1,f.t),e=u*u*(3-2*u);f.m.position.set(lerp(f.a[0],.27,e),lerp(f.a[1],Y1(),e)+sin(u*PI)*.16,lerp(f.a[2],SZ+.50,e));f.m.rotation.set(-.22*e,(1-e)*3,-.20*e);if(u>=1&&!f.d){f.d=1;f.w=1.1;SFX.tune([[76],[79],[84]],.08,.3,.09);float('♥',.1,SHH+1.37,SZ+.3,'#ff9fb0',1.3);}if(f.d&&(f.w-=dt)<=0){G.root.remove(f.m);f.x=1;f.t=0;got(f.id);if(SH.ph!=='play')bow1();}}G.fly=G.fly.filter(f=>!f.x);}

 // 저녁 조명을 차례로 켬. n 밤의 정도 · G.lt 켜지기 시작한 뒤 흐른 시간
 const wv8=V(0,0,0);function lights(dt){G.mx=clamp(G.mx+(EV?dt:-dt)/3.6,0,1);const h=hr(),n=clamp(1-(ez(5.6,7.4,h)*(1-ez(17.4,19.2,h))),0,1),late=EV||SH.ph!=='rest'||h<H1&&h>12?1:0;G.nt=n;
  if(n>.45){if(!G.lt&&G.t>.8)say(late?'저녁 조명이 하나씩 켜져요!':'오늘 음악회는 끝났어요. 내일 또 만나요!');if(G.t>.8)G.lt=min(9,G.lt+dt);}else if(n<.05)G.lt=0;G.la=(G.la===undefined?late:G.la+(late-G.la)*min(1,dt*1.2));if(abs(G.la-late)<.01)G.la=late;
  const t=G.lt,la=G.la,k=u=>S01((t-u)/1.4)*n;G.B.set(t,n,1-n);G.H1.set(t,n);G.H3.set(t,n);G.H2.set(t,n);for(const m of G.JP){const o=k(m.t0)*.34;m.visible=o>.004;m.material.opacity=o;}G.SP.forEach((m,i)=>{const o=k(m.t0)*[.42,.36][i]*la;m.visible=o>.004;m.material.opacity=o;});
  {const o=k(5.2)*.80;G.CL.visible=o>.004;G.CL.material.opacity=o;}{const o=S01((n-.5)*2);G.ST.visible=G.MO.visible=o>.01;G.ST.material.opacity=o*.95;G.MO.material.opacity=o;}
  const cam=A.cam?A.cam():null;if(cam&&G.NM){const p=G.NM.position,d=hypot(cam.position.x-p.x,cam.position.y-p.y,cam.position.z-p.z);let w=(d<5?max(.8,d*.27):d<6.6?d*.335:min(3.3,2.2*Math.sqrt(d/6.6)))*(tall()?.76:1);{const q=wv8.copy(p).project(cam),l=.96-abs(q.x),h=w/2*cam.projectionMatrix.elements[0]/d;if(l>.3&&h>l)w=max(.5,w*l/h);}if(abs(G.NM.scale.x-w)>.01)G.NM.scale.set(w,w*400/1024,1);p.y=SHH+(d<5?1.37:1.30);}if(cam)G.H2.position.set(cam.position.x,cam.position.y-1.65,cam.position.z+.8).setLength(.26);for(const q of G.BE){const o=k(4.5)*.26*la;q.m.visible=o>.004;q.m.material.opacity=o;if(!q.m.visible)continue;const c=q.c||(q.c=V(0,0,0)),y=q.y||(q.y=q.a.clone().sub(q.b)),l=y.length();const e=cam?cam.position:V(0,2,5);c.copy(q.a).add(q.b).multiplyScalar(.5);const z=V(e.x-c.x,e.y-c.y,e.z-c.z),x=V(0,0,0).crossVectors(y,z).normalize().multiplyScalar(1.25);z.crossVectors(x,y).normalize();q.m.matrix.makeBasis(x,y,z).setPosition(c);q.m.matrixWorldNeedsUpdate=true;}
  const L=LU();if(L&&L.fOn){L.uFi.value.set(.1,1.75,SZ+1.5,6.6);const u=k(.6)*(.22+.20*S01((t-4.4)/1.6)*la);L.uFc.value.setRGB(u,.74*u,.46*u);}else if(n>.15)lamp0(1);}

 // ── 앉아서 듣기 ──
 let vw=0;
 function sit(){if(!G||PL())return;stop(1);const st=TOP1;let cp=0,br=0,sh=0,c1=0;const pl={k:'hear',at:[.05,ME.z+.45,PI],bye:'',c0:0,
   tick(dt){setHE(ME.x,0,ME.z,PI);HE.gy=.4;cp=max(0,cp-dt);br=max(0,br-dt);this.c0+=dt;hud(SH.ph==='play'?`<b>${SONG.title}</b>`:SH.ph==='rest'?(G.shut&&!EV?'<b>내일 또 만나요</b>':'<b>곧 시작해요</b>'):'<b>짝짝짝!</b>');if(SH.ph!==c1){c1=SH.ph;A.key();}},
   pose(d){const s=HS,u=cp>0?abs(sin(G.t*13)):0,o={sit:1,live:1,h:PI,x:ME.x,y:st+.065-d.hip*s,z:ME.z-.05,nod:SH.ph==='play'?.02+sin(G.t*1.12)*.03:0,tilt:SH.ph==='play'?sin(G.t*1.12)*.03:0};if(br>0)return{...o,hr:[-.46,1.86,.10],hl:[.46,1.86,.10],hs:16,fx:5};if(cp>0)return{...o,hr:[-.06-u*.16,1.06,.50],hl:[.06+u*.16,1.06,.50],hs:34,fx:5};return{...o,hr:[-.20,.74,.34],hl:[.20,.74,.34],hs:10,fx:SH.ph==='play'?1:0};},
   btns(){const L=[];if(SH.ph==='clap'||SH.ph==='rest'&&SH.t<REST-5)L.push(['꽃다발 주기',flowers,1],['같이 사진 찍기',photo]);if(SH.ph!=='play')L.push(['박수 치기',()=>{cp=2.2;clapS(16,1.1);for(const p of folk())if(random()<.4)p.sm=1.4;}],['브라보!',()=>{br=1.6;bub(HE,'브라보!',1.7);C.speak('브라보!',{p:1.25});SFX.tune([[72,76],[79,84]],.1,.3,.08);if(SH.ph!=='play')bow1();}]);L.push([['가까이 보기','옆에서 보기','자리에서 보기'][vw],()=>{vw=(vw+1)%3;A.key();},SH.ph==='play'],evB(),['일어나기',()=>stop()]);return L;},
   cam(a,b){const k=tall()?1.5:1,w=sin(G.t*.10),s=vw;if(s===0){a.set((k>1?-.10:-.30)+w*.22,1.98+.5*(k-1),ME.z+2.75*k);b.set(k>1?.16:-.32,.98,SZ);}else if(s===1){a.set(.95+w*.30,SHH+.98,SZ+3.35);b.set(.12,SHH+.88,SZ);}else{a.set(-4.0*k+w*.3,1.72,SZ+3.15*k);b.set(.24,.98,SZ+.55);}A.O().yaw=atan2(a.x-b.x,a.z-b.z);},
   off(){HE.gy=0;}};Q.begin({...pl,bg:.0,fast:0});HE.h=PI;}
 // ── 꽃다발 : 골라서 들고 나가 건네고 돌아옴 ──
 function flowers(){openTray('꽃 고르기','연주자에게 어떤 꽃을 줄까요?',FLW,id=>{shut();gift(id);});trayB();}
 function gift(id){if(!G)return;const was=PL()&&PL().k==='hear';stop(1);SH.hold=1;let ph=0,t=0,m=bq(id);G.root.add(m);const P=[[was?ME.x:HE.x,was?ME.z+.55:HE.z],[.0,was?ME.z+.55:max(HE.z,SZ+SR+.62)],[.10,SZ+SR+.62]];let i=0,x=P[0][0],z=P[0][1],h=PI,sp=2.2;
  Q.begin({k:'gift',at:[x,z,PI],bye:'',bg:0,
   tick(dt){t+=dt;if(ph===0||ph===3){const g=P[i],dx=g[0]-x,dz=g[1]-z,l=hypot(dx,dz);if(l<.05){i+=ph?-1:1;if(i>=P.length){ph=1;t=0;i=P.length-1;}else if(i<0){end();return;}}else{const v=min(l,sp*dt);x+=dx/l*v;z+=dz/l*v;h+=wrap(atan2(dx,dz)-h)*min(1,dt*9);}}
    else if(ph===1){h+=wrap(PI-h)*min(1,dt*9);if(t>.75){fly(m,id,x,.95,z-.34);m=null;ph=2;t=0;for(const p of folk())p.sm=2;clapS(18,1);}}
    else if(ph===2&&t>1.0&&!this.s){this.s=1;bub({x:.12,z:SZ,y:SHH-.12},pick(['고마워요!','우와, 꽃다발이다!','정말 고맙습니다!']),2.4);SFX.clap(10,.1);}
    if(ph===2&&t>3.2){ph=3;t=0;i=1;}setHE(x,0,z,h);if(m)m.position.set(x+sin(h)*.34,.66,z+cos(h)*.34);hud(ph<2?'<b>꽃다발을 드려요</b>':'<b>짝짝짝!</b>');},
   pose(d){const mv=ph===0||ph===3,hold=!!m,o={x,y:0,z,h,mv,sp:9.4,live:1};return hold?{...o,hr:[-.16,lerp(.92,1.06,ph===1?min(1,t*2):0),.52],hl:[.16,lerp(.92,1.06,ph===1?min(1,t*2):0),.52],hs:16,fx:1}:ph===2?{...o,hr:[-.06-abs(sin(G.t*13))*.16,1.06,.50],hl:[.06+abs(sin(G.t*13))*.16,1.06,.50],hs:34,fx:5}:o;},
   btns(){return[];},cam(a,b){const k=tall()?1.45:1;if(k>1){a.set(1.5,2.05,SZ+6.5);b.set(.10,.78,SZ+1.2);}else{a.set(3.7,1.60,SZ+SR+1.6);b.set(.10,.80,SZ+1.15);}A.O().yaw=atan2(a.x-b.x,a.z-b.z);},off(){if(m)G&&G.root.remove(m);SH.hold=0;}});
  function end(){stop(1);SH.hold=0;if(SH.ph==='clap')go1('rest');SH.t=max(SH.t,REST-7);A.fade(()=>sit(),240);say(ST.n>1?`지금까지 꽃다발 ${ST.n}개를 받았어요!`:'첫 꽃다발을 무대 앞에 놓았어요!');}}
 // ── 연주자와 나란히 기념사진 ── 하나 둘 셋 찰칵 → 액자에 담아 보여 주고, 저장은 눌렀을 때만
 function photo(){if(!G)return;shut();SH.hold=1;A.fade(()=>{if(!G)return;stop(1);let t=0,n=0,done=0;G.sm=1;const x=.80,z=SZ+.16;
  Q.begin({k:'photo',at:[.05,SZ+SR+.7,PI],bye:'',bg:0,
   tick(dt){t+=dt;setHE(x,SHH,z,-.10);hud('<b>여기 보세요!</b>');const k=floor((t-.9)/.85);if(!done&&k>=0&&k<3&&k!==n-1){n=k+1;C.big(['하나','둘','셋'][k]);SFX.tune([[72+k*4]],.1,.25,.09);}if(!done&&t>3.5){done=1;C.big('');SFX.nz(0,.05,.12,3200,1000,1.2);SFX.nz(.07,.05,.10,2400,1000,1.2);const c=snapP();G.sm=0;stop(1);SH.hold=0;if(SH.ph==='clap')go1('rest');SH.t=max(0,REST-15);frame(c);}},
   pose(d){const u=min(1,max(0,(t-.4)*2.2));return{x,y:SHH,z,h:-.10,live:1,hl:[lerp(.40,.56,u),lerp(.70,1.40,u),lerp(.12,.28,u)],hr:[-.36,.66,.16],hs:14,fx:t>.9?5:1,tilt:.04};},btns(){return[];},
   cam(a,b){const k=tall()?1.12:1;a.set(.46,SHH+.92,SZ+3.55*k);b.set(.46,SHH+.80,SZ);A.O().yaw=0;},off(){if(G)G.sm=0;SH.hold=0;C.big('');}});},260);}
 function snapP(){FX.render();const s=canvas,W1=s.width,H1=s.height,h=min(H1,W1*.75),w=h/.75,c=document.createElement('canvas');c.width=1080;c.height=930;const g=c.getContext('2d');g.fillStyle='#fffdf6';g.fillRect(0,0,1080,930);g.drawImage(s,(W1-w)/2,(H1-h)*.55,w,h,36,36,1008,756);const d=new Date();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#4a3a2c';fitT(g,`${WHO.name} · 첨성대 음악회`,540,838,44,980);g.fillStyle='#a08a70';fitT(g,`${d.getFullYear()}. ${d.getMonth()+1}. ${d.getDate()}.`,540,892,28,980);return c;}
 function frame(c){const im=new Image();im.src=c.toDataURL('image/jpeg',.92);im.alt='기념사진';im.style.cssText='display:block;width:min(100%,46vh);margin:4px auto 0;border-radius:4px;box-shadow:0 4px 16px rgba(60,40,20,.28)';const back=()=>{shut();if(G&&!PL())sit();};openCard('찰칵! 잘 나왔어요',im,[['저장하기',()=>c.toBlob(b=>{if(!b)return;const a=el('a');a.href=URL.createObjectURL(b);a.download='GROW_첨성대음악회_'+Date.now()+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);say('사진을 저장했어요!');},'image/jpeg',.94),1],['다시 찍기',photo],['자리로 가기',back]]);}
 const small=t=>`<p style="font-size:17px;color:#8a755c">${t}</p>`;
 function info(){openCard('첨성대 음악회',`<p><b style="font-weight:400;color:#b5603f">${WHO.name}</b><br>${SONG.title}${SONG.by?'<br>'+SONG.by:''}</p>${SONG.about?`<p>${SONG.about}</p>`:''}`+small(`아침 7시부터 밤 9시까지 들을 수 있어요${ST.n?`<br>받은 꽃다발 ${ST.n}개`:''}`),[['클라리넷은 어떤 악기일까?',about,1],['닫기',shut]]);}
 function about(){openCard('클라리넷',`<p>나무로 만든 관악기예요. 입에 무는 곳에 <b style="font-weight:400;color:#b5603f">리드</b>라는 얇은 갈대 조각이 하나 있어서, 숨을 불면 파르르 떨리며 소리가 나요.</p><p>낮은 소리는 부드럽고 깊고, 높은 소리는 맑고 밝아요. 모차르트가 무척 좋아한 악기예요.</p>`,[['잘 봤어요',shut,1]]);}

 // ════ 5. 도시 쪽 : 첨성대 광장 앞 작은 무대 · 들리는 소리 ════
 const CT={o:null,g:null,P:null,at:0,t:0,L:[],r:0},CZ=5.7,CS1=.60,lam=o=>new T.MeshLambertMaterial(o),wm=new T.Matrix4(),wq=new T.Quaternion(),wv=V(0,0,0),ws=V(0,0,0);
 const benchP=[[-1.95,8.95,.10],[-3.95,8.45,.36],[1.95,8.95,-.10],[3.95,8.45,-.36]];
 function place(o){drop();const g=CT.g=new T.Group(),q=typeof MINI300!=='undefined'&&MINI300?MINI300.lot(o,...(()=>{const r=o.m.rotation.y;return[o.g.position.x+CZ*sin(r),o.g.position.z+CZ*cos(r)];})()):null,y=q&&q.in?q.y:o.g.position.y+.06;CT.o=o;CT.r=o.m.rotation.y;g.position.set(o.g.position.x,y,o.g.position.z);g.rotation.y=CT.r;
  const st=stageG(o=>lam({...o,color:'#cfc3b6'}),1.25,.22,[-1.95,-.45,1.22]);st.position.set(0,0,CZ);g.add(st);const e=easel(lam,.86);e.position.set(2.15,0,CZ+.75);e.rotation.y=-.35;g.add(e);
  if(typeof GREEN520!=='undefined'&&GREEN520&&GREEN520.bag){const L=benchP.map(([x,z,a])=>['fsBench',x,0,z,PI-a,.92]);for(const s of[-1,1]){const d=s<0?-1.75:0;L.push(['fsFlower',s*1.75+d*.55,0,CZ+.95+(s<0?.25:0),s,1.5],['fsBush',s*1.95+d,0,CZ-.1,s,.62],['fsFlower',s*2.0+d,0,CZ+.45,s*2,1.3]);}const m=GREEN520.bag(L,'nat');m.raycast=()=>{};g.add(m);}
  CT.sg=new T.Group();const pw=paper('zz',256,128,(g,w,h)=>{g.fillStyle='#fff6df';g.fillRect(0,0,w,h);g.strokeStyle='#a8744a';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);g.fillStyle='#6a4a2c';g.textAlign='center';g.textBaseline='middle';fitT(g,'내일 또 만나요',w/2,h/2+3,38,w-40);});const pm=new T.Mesh(fuse([[cyl(.03,.03,.62,8),mx(0,.31,0),'#9a6a42'],[new T.BoxGeometry(.98,.50,.04),mx(0,.80,0),'#9a6a42']]),lam({vertexColors:true})),pp=new T.Mesh(new T.PlaneGeometry(.92,.45),lam({map:pw}));pp.position.set(0,.80,.024);CT.sg.add(pm,pp);CT.sg.position.set(0,.22,CZ+.1);g.add(CT.sg);
  // 저녁 조명 : 무대를 두른 기둥 넷과 줄전구 · 무대 빛
  {const P=[[-3.0,CZ+1.15],[-3.1,CZ-1.95],[1.55,CZ-1.45],[1.75,CZ+1.05]],L=[],B=[],h=2.15,at=p=>[p[0],h,p[1]];for(const[x,z]of P)L.push([cyl(.03,.04,h+.04,8),mx(x,h/2,z),'#8a5a38'],[new T.SphereGeometry(.05,8,6),mx(x,h+.05,z),'#f0d9a6']);for(let k=0;k<3;k++)wire1(L,B,at(P[k]),at(P[k+1]),7,.26,.2+k*.6,.09,.009);wire1(L,B,at(P[0]),at(P[3]),8,.22,2.0,.09,.009);const m=new T.Mesh(fuse(L),lam({vertexColors:true}));g.add(m);CT.B=bulbs(B,.055,g);CT.H=halos(B,.62,'#ffcf86',g);const po=(r,y,z,c)=>{const q=new T.Mesh(poolG(r),add(null,c,{vertexColors:true}));q.position.set(0,y,z);q.visible=false;g.add(q);return q;};CT.SP=[po(1.22,.235,CZ+.05,'#ffdfa0'),po(3.4,.05,CZ+.9,'#ffb765')];CT.lt=0;CT.w=-1;}
  // 앉아서 듣는 주민 여덟
  const K=[['girl',9],['boy',10],['woman',34],['man',41],['grandma',68],['boy',8],['woman',52],['girl',11]];CT.L=benchP.flatMap(([x,z,a],i)=>[-.36,.36].map((d,j)=>{const k=K[i*2+j];return{r:{id:'광장음악'+i+j+o.i0,age:k[1],place:''},k:k[0],h:-a,x:x+d*cos(a),z:z-.02+d*sin(a),ph:(i*2+j)*1.7,s:k[1]<14?.43:.58};}));
  g.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.raycast=()=>{};}});scene.add(g);g.updateMatrixWorld(true);dirt();}
 const dirt=()=>{const p=CT.g&&CT.g.position;if(p&&window.growDirt275)growDirt275([{x:p.x,y:p.y,z:p.z,r:14}]);};
 function drop(){if(!CT.g)return;dirt();scene.remove(CT.g);CT.g=null;CT.P=null;CT.PN=null;CT.NM=null;CT.o=null;CT.L=[];}
 function city(dt){const now=performance.now();if(MYHOME.on||typeof VOYAGE!=='undefined'&&VOYAGE.on||grow270.active()){if(!MYHOME.on&&AU&&!AU.paused)hushAll();return;}
  const p=typeof PLAY!=='undefined'&&PLAY.on&&hero?hero.position:camera.position;
  if(now>CT.at){CT.at=now+600;let b=null,d=115;for(const o of built)if(o.k==='starPlaza'&&o.t>=.99&&o.g){const e=hypot(o.g.position.x-camera.position.x,o.g.position.y-camera.position.y,o.g.position.z-camera.position.z);if(e<d){d=e;b=o;}}if(CT.o&&!built.includes(CT.o))drop();if(b!==CT.o){if(b)place(b);else drop();}if(CT.g&&!KIT)kit();}
  if(!CT.g){if(vol>.01||duck<1)hushAll();return;}CT.t+=dt;const on=open();if(CT.sg.visible===on){CT.sg.visible=!on;dirt();}
  {const v=typeof grow270!=='undefined'?grow270.visualHour():null,h=v==null?hour():v,n=clamp(1-(ez(5.6,7.4,h)*(1-ez(17.4,19.2,h))),0,1);CT.lt=n>.35?min(6,CT.lt+dt):n<.05?0:CT.lt;const t=CT.lt,o=S01((t-3)/1.4)*n*(on?1:.35),w=round(t*30)+round(n*60)*1e3+(on?1e6:0);if(w!==CT.w){CT.w=w;CT.B.set(t,n,1-n);CT.H.set(t,n);CT.SP.forEach((m,i)=>{m.visible=o>.004;m.material.opacity=o*[.5,.42][i];});}}
  if(!CT.P&&KIT){CT.P=player(lam);CT.P.G.scale.setScalar(CS1);CT.P.G.position.set(.08,.22,CZ+.05);CT.g.add(CT.P.G);CT.NM=nameTag(2.3);CT.NM.position.set(.08,1.50,CZ+.05);CT.g.add(CT.NM);}
  if(!CT.PN&&PNO&&KIP&&CT.P){CT.PN=pianist(lam);CT.PN.G.position.set(-1.95,.22,CZ-.45);CT.PN.G.rotation.y=-PI/2;CT.PN.G.scale.setScalar(.84);CT.g.add(CT.PN.G);CT.g.updateMatrixWorld(true);dirt();}
  wv.set(0,1,CZ).applyMatrix4(CT.g.matrixWorld);const d=hypot(wv.x-p.x,wv.y-p.y,wv.z-p.z),near=on?Math.pow(clamp(1-(d-9)/46,0,1),1.7)*.95:0;
  if(CT.P){const v=on&&hypot(wv.x-camera.position.x,wv.y-camera.position.y,wv.z-camera.position.z)<75;CT.P.G.visible=CT.NM.visible=v;if(v){CT.P.tick(dt,SH.ph==='play',SH.ph==='clap');const e=2.3*clamp(hypot(wv.x-camera.position.x,wv.y-camera.position.y,wv.z-camera.position.z)/17,1,2.3);if(abs(CT.NM.scale.x-e)>.02)CT.NM.scale.set(e,e*400/1024,1);if(CT.PN)CT.PN.tick(dt,SH.ph==='play',SH.ph==='clap');}else if(CT.PN&&!on)CT.PN.tick(dt,0,0);}
  if(on)show(dt,near);else hushAll();if(SH.ph==='clap'&&near>.12){CT.cl=(CT.cl||0)-dt;if(CT.cl<0){CT.cl=1;if(SH.t<1.2&&CT.P)CT.P.bow();if(SH.t<7&&(typeof SND==='undefined'||SND))clapS(14,near*.8);}}}
 {const f=PEOPLE314.finish;PEOPLE314.finish=function(){if(CT.g&&CT.L.length&&open()&&!MYHOME.on)try{const c=SH.ph==='clap',D0=camera.position;for(const q of CT.L){wv.set(q.x,.43-.57*q.s*.62+.02,q.z).applyMatrix4(CT.g.matrixWorld);const e=hypot(wv.x-D0.x,wv.y-D0.y,wv.z-D0.z);if(e>70)continue;wm.compose(wv,wq.setFromAxisAngle(ws.set(0,1,0),CT.r+PI+q.h+sin(CT.t*.4+q.ph)*.05),V(q.s,q.s,q.s));PEOPLE314.put(q.r,q.k,e<26?2:e<50?1:0,wm,c?9+abs(sin(CT.t*8+q.ph))*.32:2.6,c);}}catch(e){console.warn('광장 관객',e);CT.L=[];}return f.apply(this,arguments);};}
 {const f=fxFrame;let er=0;fxFrame=function(dt,now){f(dt,now);try{city(min(.1,max(0,dt||0)));}catch(e){if(er++<2)console.warn('음악회',e);}};}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&AU&&!AU.paused)AU.pause();});

 // ════ 6. 들어가는 길 ════ 광장 가까이 가면 단추 · 지붕 위 이름표 · 힐링 여행 메뉴
 I8.KIND.starPlaza='concert';const GO1={open,t:'🎵 음악회 들어가기',no:'오늘 음악회는 끝났어요',go(o){delete I8.GO.starPlaza;try{I8.go(o);}finally{I8.GO.starPlaza=GO1;}}};I8.GO.starPlaza=GO1;
 GAMEPIN.add('concert',{n:'첨성대 음악회',hi:1,c:'#7a5aa6',p:'M9 4l11-2v13.200a3.300 3.300 0 1 1-2-3V6.400l-7 1.300v9.500a3.300 3.300 0 1 1-2-3z'});
 const visit=()=>{if(!built.some(o=>o.k==='starPlaza'&&o.t>=.99)){toast('첨성대 광장을 지으면 음악회가 열려요');return;}ALLEY510.go('starPlaza');};
 function begin(){const m=document.getElementById('grow271menu');if(!m||!built.some(o=>o.k==='starPlaza'))return;const b=document.createElement('button');b.type='button';b.textContent='🎵 첨성대 음악회';b.onclick=()=>{m.hidden=true;visit();};m.insertBefore(b,m.children[2]||null);}
 return{start:begin,visit,photo,bq,info,SH,WHO,SONG,ST,CT,sit,flowers,gift,open,kit,player,get G(){return G;},get K(){return KIT;},get au(){return AU;},get vol(){return vol;}};
})();
