// ════════════════════════════════════════════════════════════════
// 79. 카피바라 온천 (7.1.0) — 머리·귀·눈·입이 따로 움직이는 새 카피바라 넷
//   · 손가락이나 마우스로 머리를 쓰다듬으면 머리를 기대고, 눈을 감고 웃고, 볼이 발그레해짐
//   · 단추 하나(쓰다듬기)로도 됨. 넷이 모두 행복해지면 유자가 퐁당퐁당
// ════════════════════════════════════════════════════════════════
const CAPY710=(()=>{if(typeof MINI300==='undefined'||!MINI300.D.cpHead)return null;
 const T=THREE,PI=Math.PI,{sin,cos,min,max,abs,floor,round,hypot,atan2,exp,random}=Math,R=(a,b)=>a+random()*(b-a),cl=(v,a,b)=>max(a,min(b,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},lerp=(a,b,u)=>a+(b-a)*u;
 const AT={"head":[0,0.6,0.06],"ear":[0.19,0.425,-0.1,-0.1,0.25,-0.35],"eye":[0.164,0.342,0.214,-0.1,0.5,0],"blu":[0.236,0.2,0.285,0,0.95,0],"mou":[0,0.104,0.455],"cpHat1":[0,0.448,-0.02],"cpHat2":[0,0.392,-0.035],"cpHat3":[0.13,0.45,0.02]};
 const NM=['귤이','양이','꽃님이','콩이'],HAT=['cpHat1','cpHat2','cpHat3','cpHat1'],SP=[[-1.20,-.20,.50,1.0],[.10,-.62,.02,1.06],[1.26,-.16,-.50,1.0],[.56,.40,-.18,.62]];
 let mat=null,G=null;const M=()=>mat||(mat=MYHOME.kit.lit(new T.MeshLambertMaterial({map:MINI300.sheet('capy')})));
 const part=id=>{const m=new T.Mesh(MINI300.geo(id),M());m.raycast=()=>{};return m;};
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return new T.CanvasTexture(c);};let TX=null;
 const tx=()=>TX||(TX={blu:cv(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,120,110,.95)');q.addColorStop(.5,'rgba(255,130,118,.55)');q.addColorStop(1,'rgba(255,140,126,0)');g.fillStyle=q;g.fillRect(0,0,64,64);}),
  hrt:cv(64,64,g=>{g.fillStyle='#ff7f8f';g.strokeStyle='#fff6ee';g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(32,55);g.bezierCurveTo(4,34,8,9,24,10);g.bezierCurveTo(30,10,32,17,32,20);g.bezierCurveTo(32,17,34,10,40,10);g.bezierCurveTo(56,9,60,34,32,55);g.closePath();g.stroke();g.fill();}),
  wat:(()=>{const t=cv(256,256,g=>{g.clearRect(0,0,256,256);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;g.lineCap='round';for(let i=0;i<46;i++){const x=r()*256,y=r()*256,l=16+r()*34;g.strokeStyle=`rgba(255,255,255,${.10+r()*.26})`;g.lineWidth=1.5+r()*3;for(const a of[-256,0,256])for(const b of[-256,0,256]){g.beginPath();g.moveTo(x+a,y+b);g.quadraticCurveTo(x+a+l*.5,y+b-7+r()*3,x+a+l,y+b);g.stroke();}}});t.wrapS=t.wrapT=T.RepeatWrapping;return t;})(),
  ring:cv(128,128,g=>{for(const[r,a]of[[54,.5],[42,.28]]){g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=5;g.beginPath();g.arc(64,64,r,0,7);g.stroke();}})});
 function one(i,root,W0){const g=new T.Group(),[x,z,ry,sc]=SP[i],hd=new T.Group(),q={i,g,hd,x,z,ry,sc,joy:0,yaw:0,pit:0,rol:0,ty:0,tp:0,tr:0,bl:R(1,4),bk:0,sl:R(6,14),ear:R(1,4),et:9,pt:9,ph:i*1.7,hop:0,full:0};g.position.set(x,W0-.16*sc,z);g.rotation.y=ry;g.scale.setScalar(sc);g.add(part('cpBody'));hd.position.set(...AT.head);hd.rotation.order='YXZ';g.add(hd);hd.add(part('cpHead'));
  const at=(p,o,s)=>{const w=new T.Group();w.scale.x=s;const k=new T.Group();k.position.set(o[0],o[1],o[2]);k.rotation.order='YXZ';k.rotation.set(o[3]||0,o[4]||0,o[5]||0);k.add(p);w.add(k);hd.add(w);return k;};
  // 왼쪽 것은 뒤집어 씀
  q.ears=[1,-1].map(s=>at(part('cpEar'),AT.ear,s));q.eye={};for(const k of['cpEyeO','cpEyeS','cpEyeH'])q.eye[k]=[1,-1].map(s=>at(part(k),AT.eye,s));q.mou={};for(const k of['cpMouN','cpMouS','cpMouO'])q.mou[k]=at(part(k),AT.mou,1);
  q.blu=[1,-1].map(s=>{const m=new T.Mesh(new T.PlaneGeometry(.17,.12),new T.MeshBasicMaterial({map:tx().blu,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));m.renderOrder=2;m.raycast=()=>{};at(m,AT.blu,s);return m.material;});
  q.hat=new T.Group();const h=part(HAT[i]);q.hat.position.set(AT[HAT[i]][0],AT[HAT[i]][1],AT[HAT[i]][2]);if(i===3)q.hat.scale.setScalar(.86);q.hat.add(h);hd.add(q.hat);q.hy=q.hat.position.y;
  q.rg=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:tx().ring,transparent:true,depthWrite:false,opacity:.5}));q.rg.position.set(x,W0+.012,z);q.rg.renderOrder=3;q.rg.raycast=()=>{};root.add(q.rg);face(q,'cpEyeO','cpMouN');root.add(g);return q;}
 function face(q,e,m){if(q.fe===e&&q.fm===m)return;q.fe=e;q.fm=m;for(const k in q.eye)for(const p of q.eye[k])p.visible=k===e;for(const k in q.mou)q.mou[k].visible=k===m;}
 // 온천 하나 짓기 (root : 놓을 묶음, y : 땅)
 function build(root,y=.12){const g=new T.Group();g.position.y=y;root.add(g);g.add(part('capyspa2'));const W0=.17,mk=(o,sc,k)=>{const t=tx().wat.clone();t.needsUpdate=true;t.repeat.set(sc,sc*.62);const m=new T.Mesh(new T.CircleGeometry(1,44).rotateX(-PI/2),new T.MeshBasicMaterial({map:t,color:k,transparent:true,opacity:o,depthWrite:false}));m.scale.set(1.98,1,1.22);m.position.y=W0+.004;m.renderOrder=2;m.raycast=()=>{};g.add(m);return m;};
  const base=new T.Mesh(new T.CircleGeometry(1,44).rotateX(-PI/2),MYHOME.kit.plain({color:'#79c9ca',transparent:true,opacity:.80}));base.scale.set(2.0,1,1.24);base.position.y=W0;base.renderOrder=1;base.raycast=()=>{};g.add(base);
  G={g,W0,t:0,w:[mk(.55,1.5,'#ffffff'),mk(.35,2.3,'#e6fbff')],L:SP.map((_,i)=>one(i,g,W0)),H:[],Y:[],fun:0,on:0,ptr:null,auto:null,snd:0};
  // 홈통에서 떨어지는 물 · 떠 있는 유자와 오리
  const ft=tx().wat.clone();ft.needsUpdate=true;ft.repeat.set(1.2,1);G.fall=new T.Mesh(new T.CylinderGeometry(.055,.085,.66,10,1,true),new T.MeshBasicMaterial({map:ft,color:'#eafcff',transparent:true,opacity:.95,depthWrite:false,side:T.DoubleSide}));G.fall.position.set(-.86,W0+.33,-.74);G.fall.renderOrder=4;const core=new T.Mesh(new T.CylinderGeometry(.045,.070,.66,10,1,true),new T.MeshBasicMaterial({color:'#bfeaf0',transparent:true,opacity:.62,depthWrite:false}));core.position.copy(G.fall.position);core.renderOrder=3;g.add(core,G.fall);
  for(const[k,x,z]of[['cpYuja',-1.45,.52],['cpYuja',-.55,-.62],['cpYuja',1.42,.42],['cpDuck',.02,.78]]){const m=part(k);m.scale.setScalar(k==='cpDuck'?.95:.86);g.add(m);G.Y.push({m,x,z,ph:x*3,y:0,v:0,dk:k==='cpDuck'});}
  for(let i=0;i<14;i++){const s=new T.Sprite(new T.SpriteMaterial({map:tx().hrt,transparent:true,opacity:0,depthWrite:false}));s.renderOrder=6;s.visible=false;g.add(s);G.H.push({s,t:9});}return G;}
 function heart(q,n=1){for(let i=0;i<n;i++){const h=G.H.find(h=>h.t>=1.6);if(!h)return;h.t=0;h.x=q.x+R(-.30,.30)*q.sc;h.z=q.z+.16;h.y=G.W0+(1.02+R(0,.12))*q.sc;h.k=R(.8,1.25);h.ph=R(0,6);}}
 const S=()=>ARCADE500.SFX;
 function purr(q,big){const s=S(),b=q.i===3?1.45:q.i===1?.86:1;s.tn(0,.16,.13,430*b,560*b,'triangle',.02);s.tn(.15,.24,.12,(big?640:560)*b,(big?760:400)*b,'triangle',.02);if(big)s.tn(.42,.20,.10,700*b,900*b,'triangle',.02);}
 // 문지른 만큼 기분이 좋아짐 (d : 문지른 길이, 머리 크기 기준)
 function rub(q,d,dx,dy){q.pt=0;q.joy=min(1,q.joy+d*.055);q.ty=cl(q.ty+dx*.9,-.34,.34);q.tr=cl(q.tr-dx*.7,-.22,.22);q.tp=cl(.10+dy*.5,-.10,.24);if((q.hs=(q.hs||0)+d)>1.5){q.hs=0;heart(q,q.joy>.6?2:1);}if(G.snd<=0){G.snd=R(.85,1.3);purr(q,q.joy>.8);}
  if(q.joy>=1&&!q.full){q.full=1;q.hop=1;heart(q,5);const n=G.L.filter(k=>k.full).length;S().tune([[72+n*2],[76+n*2],[79+n*2]],.09,.35,.10);if(G.say)G.say(n>=4?'모두 행복해졌어요! 유자가 퐁당퐁당!':['','뀨우~ '+NM[q.i]+'가 기분이 최고래요!','뀨우~ '+NM[q.i]+'도 행복해졌어요!','이제 하나 남았어요!'][n]||'');if(n>=4&&!G.party)party();}}
 function party(){G.party=8;S().tune([[72,76],[76,79],[79,84],[84,88]],.14,.6,.11);for(let i=0;i<9;i++){const m=part('cpYuja');m.scale.setScalar(R(.6,.9));G.g.add(m);const a=random()*2*PI,r=.35+random()*.55;G.Y.push({m,x:cos(a)*1.75*r,z:sin(a)*1.05*r+.05,ph:i,y:2.2+i*.42,v:0,fall:1});}for(const q of G.L)q.hop=1;}
 // 쓰다듬기 단추 : 아직 덜 행복한 친구에게 손이 저절로 감
 function pet(){if(!G||G.auto)return;const q=G.L.slice().sort((a,b)=>a.joy-b.joy)[0];G.auto={q,t:0};}
 const v=new T.Vector3(),v2=new T.Vector3(),ray=new T.Raycaster(),nd=new T.Vector2();
 const headAt=(q,o)=>q.hd.localToWorld(o.set(0,.26,.06));
 function pick(x,y){const cam=MYHOME._.cam();nd.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(nd,cam);let b=null,bd=1e9;for(const q of G.L){headAt(q,v);const r=.47*q.sc,d=ray.ray.distanceToPoint(v);if(d<r){const l=v.distanceTo(cam.position);if(l<bd){bd=l;b=q;}}}return b;}
 // 손 모양
 const hand=document.createElement('div');hand.style.cssText='position:fixed;left:0;top:0;z-index:10033;width:64px;height:64px;pointer-events:none;opacity:0;transition:opacity .18s;will-change:transform';hand.innerHTML='<svg viewBox="0 0 64 64" width="64" height="64"><path d="M20 58c-5-5-13-15-15-20-1.500-4 3-6 6-3l7 7V13c0-5.500 7-5.500 7 0v14V8c0-5.500 7.500-5.500 7.500 0v19V11c0-5.500 7-5.500 7 0v18V18c0-5 6.500-5 6.500 0v24c0 8-3 12-6 16z" fill="#ffe2c6" stroke="#6b4634" stroke-width="3" stroke-linejoin="round"/></svg>';document.body.append(hand);
 let hx=0,hy=0;const showH=(on,x,y,a=0)=>{hand.style.opacity=on?1:0;if(on){hx=x;hy=y;hand.style.transform=`translate(${x-30}px,${y-26}px) rotate(${a}deg)`;}};
 // 손길 : 온천에 들어와 있는 동안만. 카피바라 위에서 시작한 손길은 화면을 돌리지 않음
 const px=q=>{const cam=MYHOME._.cam();headAt(q,v);v2.copy(v);v2.y+=.47*q.sc;v.project(cam);v2.project(cam);return max(24,abs(v2.y-v.y)/2*innerHeight);};
 const stopE=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();},inn=e=>G&&G.on&&(e.target===canvas||e.target&&e.target.tagName==='CANVAS');
 addEventListener('pointerdown',e=>{if(!inn(e)||e.button)return;const q=pick(e.clientX,e.clientY);if(!q)return;stopE(e);G.auto=null;G.ptr={q,x:e.clientX,y:e.clientY,id:e.pointerId,p:px(q)};rub(q,.25,0,0);showH(1,e.clientX,e.clientY);canvas.style.cursor='none';},{capture:true});
 addEventListener('pointermove',e=>{if(!G||!G.on)return;const P=G.ptr;if(P&&P.id===e.pointerId){stopE(e);const dx=e.clientX-P.x,dy=e.clientY-P.y;P.x=e.clientX;P.y=e.clientY;const q=pick(e.clientX,e.clientY)||null;if(q&&q!==P.q){P.q=q;P.p=px(q);}if(q)rub(q,hypot(dx,dy)/P.p,dx/P.p*.12,dy/P.p*.10);showH(1,e.clientX,e.clientY,cl(dx*2,-18,18));return;}
  if(e.pointerType!=='mouse'||e.buttons||!inn(e))return;const q=pick(e.clientX,e.clientY),l=G.hov;if(q){if(l&&l.q===q){const p=px(q),dx=e.clientX-l.x,dy=e.clientY-l.y;rub(q,hypot(dx,dy)/p*.8,dx/p*.12,dy/p*.10);}G.hov={q,x:e.clientX,y:e.clientY};showH(1,e.clientX,e.clientY);canvas.style.cursor='none';}else if(l){G.hov=null;showH(0);canvas.style.cursor='';}},{capture:true});
 const up=e=>{if(!G||!G.ptr||G.ptr.id!==e.pointerId)return;if(e.type==='pointerup')stopE(e);G.ptr=null;showH(0);canvas.style.cursor='';};addEventListener('pointerup',up,{capture:true});addEventListener('pointercancel',up,{capture:true});
 {const st=document.createElement('style');st.textContent='body.spa710 .mh-say{top:62px!important;bottom:auto!important}';document.head.append(st);}
 function on(b,say){if(!G)return;document.body.classList.toggle('spa710',!!b);G.on=b?1:0;G.say=b?say:null;G.ptr=G.auto=G.hov=null;showH(0);canvas.style.cursor='';if(b)for(const q of G.L){q.full=0;q.joy=min(q.joy,.1);}if(b&&G.Y.length>4){for(const k of G.Y.splice(4))G.g.remove(k.m);}if(G)G.party=0;}
 function tick(dt){if(!G)return;G.t+=dt;G.snd-=dt;const t=G.t;G.w[0].material.map.offset.set(t*.020,t*.012);G.w[1].material.map.offset.set(-t*.026,t*.018);G.fall.material.map.offset.y=t*1.6;
  if(G.auto){const a=G.auto,q=a.q;a.t+=dt;const u=a.t/1.7;if(u>=1){G.auto=null;showH(0);}else{headAt(q,v);v.y+=.20*q.sc;v.project(MYHOME._.cam());const p=px(q),s=sin(a.t*7.4),X=(v.x+1)/2*innerWidth+s*p*.75,Y=(1-v.y)/2*innerHeight-p*.10+abs(s)*p*.12;showH(1,X,Y,s*12);rub(q,dt*6.0,cos(a.t*7.4)*dt*.7,0);}}
  for(const q of G.L){q.pt+=dt;const pe=q.pt<.35;if(q.pt>2.5&&!q.full)q.joy=max(0,q.joy-dt*.05);if(!pe){q.ty+=((sin(t*.31+q.ph)*.16)-q.ty)*min(1,dt*1.5);q.tp+=((sin(t*.43+q.ph*2)*.045)-q.tp)*min(1,dt*1.5);q.tr+=((sin(t*.27+q.ph)*.04)-q.tr)*min(1,dt*1.5);}
   const k=min(1,dt*7);q.yaw+=(q.ty-q.yaw)*k;q.pit+=(q.tp-q.pit)*k;q.rol+=(q.tr-q.rol)*k;q.hop=max(0,q.hop-dt*1.25);const hp=q.hop>0?abs(sin((1-q.hop)*PI*2)):0,br=sin(t*1.5+q.ph)*.012;q.hd.rotation.set(q.pit+(q.full?sin(t*2.6+q.ph)*.03:0),q.yaw,q.rol+(q.full?sin(t*2.1+q.ph)*.05:0));const sq=pe?.03*sin(t*15):0;q.hd.scale.set(1+sq*.6,1-sq,1+sq*.6);q.hd.position.y=AT.head[1]+br+hp*.05;q.g.position.y=G.W0-.16*q.sc+sin(t*1.1+q.ph)*.012+hp*.05*q.sc;q.g.scale.set(q.sc*(1-br*.5),q.sc*(1+br*.6),q.sc*(1-br*.5));q.hat.position.y=q.hy+hp*.14;q.hat.rotation.z=hp*.12*(q.i%2?1:-1);
   // 귀 쫑긋
   q.ear-=dt;if(q.ear<0){q.ear=R(2.2,6);q.et=0;}q.et+=dt;const ew=q.et<.5?sin(q.et*25)*.22*(1-q.et*2):0;q.ears.forEach((e,i)=>{e.rotation.z=AT.ear[5]+(i?ew:ew*.6)-q.joy*.22-(pe?.18:0);});
   // 눈과 입
   q.bl-=dt;if(q.bl<0){q.bl=R(2.2,5.5);q.bk=.13;}q.bk-=dt;q.sl-=dt;if(q.sl<-4)q.sl=R(9,18);const J=q.joy;let e='cpEyeO',m='cpMouN';if(q.sl<0&&J<.2){e='cpEyeS';}if(q.bk>0&&e==='cpEyeO')e='cpEyeS';if(J>.14)m='cpMouS';if(pe&&J>.05||J>.30)e='cpEyeH';if(J>.82)m=floor(t*1.3+q.ph)%5<3?'cpMouO':'cpMouS';face(q,e,m);q.blu[0].opacity=q.blu[1].opacity=.16+.74*ss(.05,.7,J);
   const rr=(t*.32+q.ph)%1;q.rg.scale.setScalar(q.sc*(.95+rr*.75));q.rg.material.opacity=.42*(1-rr)*(ss(0,.15,rr));}
  for(const h of G.H){h.t+=dt;const s=h.s;s.visible=h.t<1.6;if(!s.visible)continue;const u=h.t/1.6;s.position.set(h.x+sin(u*5+h.ph)*.09,h.y+u*.62,h.z);s.scale.setScalar(.17*h.k*ss(0,.18,u));s.material.opacity=1-ss(.6,1,u);}
  for(const y of G.Y){if(y.fall){y.v-=6*dt;y.y+=y.v*dt;if(y.y<=0){y.y=0;y.fall=0;y.v=0;S().nz(0,.12,.12,900,300,.7,'lowpass');S().tn(0,.10,.10,300,520);}}else{const p=G.L.find(q=>hypot(q.x-y.x,q.z-y.z)<.46*q.sc+.08);if(p){const d=hypot(p.x-y.x,p.z-y.z)||1;y.x-=(p.x-y.x)/d*dt*.3;y.z-=(p.z-y.z)/d*dt*.3;}const e=hypot(y.x/1.72,y.z/1.0);if(e>1){y.x-=y.x*dt*.3;y.z-=y.z*dt*.3;}y.x+=sin(t*.21+y.ph)*dt*.035;y.z+=cos(t*.17+y.ph)*dt*.028;}y.m.position.set(y.x,G.W0+y.y+sin(t*1.6+y.ph)*.012+(y.dk?-.02:.018),y.z);y.m.rotation.set(sin(t*1.2+y.ph)*.08,y.ph+t*.12,cos(t*1.1+y.ph)*.08);}
  if(G.party>0&&(G.party-=dt)<=0)G.party=-1;}
 const drop=()=>{G=null;document.body.classList.remove('spa710');showH(0);};
 return{build,tick,on,pet,rub:(i,d)=>rub(G.L[i],d,0,0),drop,NM,get G(){return G;}};
})();
