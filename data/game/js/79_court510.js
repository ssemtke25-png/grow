// 5.1.0 : 족구장 · 테니스장 — 주고받기 한 틀로 둘 다
//   · 받을 자리까지는 저절로 달려감. 동그라미가 다 모일 때 누르면 받아침 (단추 하나 · 화면 아무 데나 · 스페이스)
//   · 화면 왼쪽·오른쪽을 누르면 그쪽으로 보냄. 정확할수록 빠르고 구석으로 감
//   · 공은 셈으로 움직임 : 친 순간에 닿을 자리와 시각이 다 정해져서, 상대도 심판도 같은 값을 씀
const COURT510=(()=>{
 const C=SCHOOL400,Q=ARCADE500,{I8,A,T,HS,R,wrap,lerp,ez,clamp,hud,big,bub,setHE,mesh,S,X,PL,stop,staff,run,first,hipKid}=C,{SFX,BGM,begin,float,folk,look,tall}=Q,{F,Plan,reg,say,openCard,shut,pick,V}=I8,{HE}=A,PI=Math.PI,{sin,cos,min,max,abs,floor,round,hypot,atan2,sqrt,random}=Math;
 const G9=7.2,KD={jokgu:{n:'족구',L:5.0,W:2.75,net:1.02,hit:.36,bn:.74,r:.135,ball:'sball',bs:.82,btn:'차기!',who:'족구장'},tennis:{n:'테니스',L:6.0,W:2.75,net:.92,hit:.62,bn:.80,r:.10,ball:'tball',bs:1.35,btn:'치기!',who:'테니스장'}};
 const LV=[{n:'처음이에요',sp:2.5,ms:.26,q:.12,k:1.22,w:1.4},{n:'보통',sp:3.1,ms:.13,q:.32,k:1.04,w:1.1},{n:'잘해요',sp:3.8,ms:.06,q:.60,k:.94,w:.92}];
 // ════ 소리 ════
 const S5={hit(k,v=1){if(k.n==='족구'){SFX.tn(0,.16,.52*v,190,88);SFX.nz(0,.06,.34*v,1100,420,.7,'lowpass');SFX.modal(0,.10*v,[[430,.09,1],[760,.05,.5]]);}else{SFX.modal(0,.34*v,[[610,.12,1],[1180,.07,.6],[2350,.035,.4]]);SFX.nz(0,.035,.34*v,2600,1300,.8);SFX.tn(0,.09,.26*v,260,160);}},
  bounce(k,v=1){SFX.tn(0,.11,.26*v,k.n==='족구'?150:240,k.n==='족구'?80:140);SFX.nz(0,.05,.16*v,700,300,.7,'lowpass');},whiff(){SFX.nz(0,.16,.14,700,1900,.9);},head(){SFX.tn(0,.12,.40,300,170);SFX.nz(0,.03,.2,1400,700,.8);},
  net(){SFX.nz(0,.22,.24,1500,500,.7);SFX.modal(0,.06,[[900,.1,1]]);},ooh(){SFX.tn(0,.42,.06,330,250,'triangle',.05);SFX.tn(0,.42,.05,415,320,'triangle',.05);}};OST.wrap(S5,'court');

 // ════ 방 ════
 const W=21,D=13;
 const mk=kd=>R0=>{const K=KD[kd],p=Plan(W,D,R0,{door:0,win:{},crowd:6,w:'w0',f:'f0'}),s=C.season();p.max=9;p.t.out=1;p.t.zoom=.52;p.t.zmin=.20;p.t.win={};
  for(let x=-W/2+1.5;x<W/2;x+=2)p.put('sfence',x,-D/2+.12);for(let z=-D/2+1;z<D/2;z+=2){p.put('sfence',-W/2+.12,z,1);p.put('sfence',W/2-.12,z,1);}for(let x=-W/2+1.5;x<W/2;x+=2)if(abs(x)>1.4)p.put('sfence',x,D/2-.12);
  p.put(kd==='tennis'?'tnet':'jnet',0,-.35);[-5.2,-1.9,1.9,5.2].forEach((x,i)=>p.put('ybench',x,-4.95,0,i%3));p.put('ytree2',-9.4,-5.4,0,s);p.put('ytree2',9.4,-5.4,0,s);p.put('ytree2',-9.5,5.2,0,s);p.put('ytree2',9.5,5.2,0,s);p.put('ytap',8.9,.6,1);
  if(kd==='tennis'){p.put('umpire',0,-4.35);p.put('tbasket',-7.6,-3.9);p.put('tbasket',7.6,-3.9);}else{p.put('ballbx',-7.7,-4.6);p.put('pcone',-6.2,3.4);p.put('pcone',6.2,3.4,0,1);p.put('yflow',7.6,-4.9);}
  p.spot(-8,4.6).spot(8,4.4).spot(-7.4,-2.2);p.cast=cast;p.build=X1=>build(X1,kd);
  const m=C.hooks({fl:[p],fix:1,hi:K.who+'이에요! 한 판 할까요?',job:'다치지 않게 몸부터 풀고 놀아요!',need:['sball','tball','racket']});m.ground=()=>paint(kd);m.light=(X1,q)=>C.outLight(q,.52);const cl=m.closed;m.closed=()=>{const q=PL();if(q&&q.off){S().pl=null;try{q.off();}catch(e){console.warn(e);}}BGM.play(0);document.body.classList.remove('arcplay');M=null;cl();};
  m.tick=(X1,dt)=>{dt=min(dt,.1);tick(X1,dt);C.base(X1,dt);BGM.tick();Q.floatTick(dt);};m.more=(X1,L)=>{if(C.comB(X1,L))return;L.push([K.n+' 하기',menu,1]);};m.sp=()=>3.2;m.bar=(X1,b,bt)=>{bt(b,BGM.on?'음악 켜짐':'음악 꺼짐',()=>{BGM.set(!BGM.on);X1.mk=(X1.mk||0)+1;A.key();});};return m;};
 F.jokgu=mk('jokgu');F.tennis=mk('tennis');
 const CZ=-.35;
 function paint(kd){const K=KD[kd],ln=(g,a,b,c,d)=>C.line(g,a,b+CZ,c,d+CZ,.08);C.ground(W,D,'ct'+kd,g=>{const te=kd==='tennis';g.fillStyle=te?'#5fae93':'#e3c08c';C.rrect(g,-W/2+.7,-D/2+.7,W-1.4,D-1.4,.8);g.fill();g.fillStyle=te?'#4f8fbd':'#d8b07a';g.fillRect(-K.L-.2,-K.W-.2+CZ,2*K.L+.4,2*K.W+.4);if(!te){for(let i=0;i<8;i++){g.fillStyle=i%2?'rgba(255,255,255,.06)':'rgba(120,70,20,.045)';g.fillRect(-K.L+i*K.L/4,-K.W+CZ,K.L/4,2*K.W);}}
   ln(g,-K.L,-K.W,K.L,-K.W);ln(g,-K.L,K.W,K.L,K.W);for(const s of[-1,1]){ln(g,s*K.L,-K.W,s*K.L,K.W);if(te){ln(g,s*3.2,-K.W+.45,s*3.2,K.W-.45);}}ln(g,0,-K.W-.35,0,K.W+.35);if(te){for(const s of[-1,1])ln(g,-K.L,s*(K.W-.45),K.L,s*(K.W-.45));ln(g,-3.2,0,3.2,0);}else for(const s of[-1,1])ln(g,s*2.1,-K.W,s*2.1,K.W);g.fillStyle=te?'#6fb99f':'#ead0a2';C.rrect(g,-1.4,D/2-1.4,2.8,1.4,.3);g.fill();});}
 const EX=[['도담','boy',10],['새봄','girl',9],['한결','boy',12],['정숙','woman',36],['영수','man',40],['만복','grandpa',66]];
 function cast(X1,V1){const c=f=>V1.filter(p=>!p.staff&&f(p)).length,add=(q,i)=>{const p={id:'공'+i+X1.s,name:q[0],age:q[2],kind:q[1],res:null,x:0,z:0,y:0,h:0,sw:0,sm:0,wait:2,st:0,cust:1};V1.push(p);const m=A.near(R(-6,6),R(3.6,5));if(m){p.x=A.cx5(m[0]);p.z=A.cz5(m[1]);}};
  EX.forEach((q,i)=>{const n=q[2]<14?3:q[2]>=60?1:2,f=q[2]<14?p=>p.age<14&&p.age>=7:q[2]>=60?p=>p.age>=60:p=>p.age>=19&&p.age<60;if(c(f)<n)add(q,i);});C.dress(V1);for(const p of V1){p.sit=null;p.go=null;p.keep=0;}X1.sc=X1.sc||{};X1.scNew=1;}

 // ════ 공 셈 ════
 let M=null;
 function build(X1,kd){const s=C.reset(),K=KD[kd],root=A.O().root;s.ct=1;const b=mesh(K.ball);b.scale.setScalar(K.bs);root.add(b);const sh=Q.shade(.17);sh.position.y=.012;root.add(sh);
  const rg=(r0,r1,c)=>{const m=new T.Mesh(new T.RingGeometry(r0,r1,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,depthWrite:false}));m.position.y=.02;m.renderOrder=3;m.visible=false;root.add(m);return m;};
  M={kd,K,root,b,sh,x:0,y:K.r,z:CZ,rk:[],P:[],s:null,t:0,ph:'idle',sc:[0,0],w:1,sv:-1,rally:0,mk:[0,1].map(()=>[rg(.36,.43,'#fffaf0'),rg(.92,1,'#ffd24a')])};if(kd==='tennis')M.rk=[0,1].map(i=>{const g=mesh('racket',i);g.rotation.order='YXZ';root.add(g);g.visible=false;return g;});BGM.play(1);}
 const ply=(sd,who)=>({sd,who,x:sd*(M.K.L-1),z:CZ,sw:9,st:0,run:0,h:sd<0?PI/2:-PI/2,hd:0,wt:0,up:0});
 // 한 번 치기 : 닿을 자리(tx,tz) · 나는 시간 t1 · 튄 다음 맞힐 때까지 t2
 function shot(p,ax,q,k){const K=M.K,s=-p.sd,x0=M.x,z0=M.z,y0=max(K.r,M.y),hd=M.kd==='jokgu'&&q<.9&&random()<.28,tz=clamp(CZ+(ax===undefined?R(-1.4,1.4):ax*R(1.35,2.0)),CZ-K.W+.35,CZ+K.W-.35),tx=s*(K.L*(q>.8?R(.66,.86):R(.52,.72)));let t1=(q>.8?1.02:q>.4?1.22:1.42)*k*(M.kd==='tennis'?.96:1);const hn=t=>{const f=abs(x0)/abs(tx-x0)*t,v=(K.r-y0+G9*t*t/2)/t;return y0+v*f-G9*f*f/2;};while(hn(t1)<K.net+K.r+.10&&t1<2.6)t1+=.04;
  const vy=(K.r-y0+G9*t1*t1/2)/t1,vl=abs(vy-G9*t1)*K.bn,ap=vl*vl/(2*G9)+K.r,h=hd&&ap>.95?.98:K.hit,t2=ap>h?vl/G9+sqrt(2*(ap-h)/G9):vl/G9,vx=(tx-x0)/t1,vz=(tz-z0)/t1,u=min(.60,(K.L+.95-abs(tx))/(abs(vx)*t2));
  M.s={x0,y0,z0,tx,tz,t1,t2,vy,vl,vx,vz,u,h:ap>h?h:ap,hx:tx+vx*u*t2,hz:clamp(tz+vz*u*t2,CZ-K.W-.9,CZ+K.W+.9),hd:h>.9&&ap>h,from:p.sd,q,bn:0};M.t=0;M.ph='fly';M.rally++;p.sw=0;p.hdg=0;const r=M.P.find(o=>o.sd!==p.sd);r.plan=null;}
 function ballAt(t){const s=M.s,K=M.K;if(t<s.t1){M.x=s.x0+s.vx*t;M.z=s.z0+s.vz*t;M.y=s.y0+s.vy*t-G9*t*t/2;}else{let e=t-s.t1,v=s.vl,b=0,x=s.tx+s.vx*s.u*min(e,2.2),z=s.tz+s.vz*s.u*min(e,2.2);while(b<5&&e>2*v/G9){e-=2*v/G9;v*=.6;b++;}M.x=x;M.z=z;M.y=K.r+(b<5?max(0,v*e-G9*e*e/2):0);return b+1;}return 0;}
 // ════ 놀이 틀 ════ ps : [왼쪽, 오른쪽] 누가 (HE | 주민), op : 단계
 const HOW=[['딱!','#ffe27a'],['좋아!','#ffffff'],['아슬아슬!','#ffd0b0']];
 function hit(p,e,ax){const K=M.K,two=M.two,q=abs(e)<.10*M.win?1:abs(e)<.21*M.win?.6:.2;const s=M.s;if(s&&s.hd)S5.head();else S5.hit(K,q>.8?1:.75);if(p.man){const h=HOW[q>.8?0:q>.4?1:2];float(h[0],p.x,1.35,p.z,h[1],q>.8?1.15:.9);if(q>.8)SFX.tn(.02,.16,.08,1320,1760,'triangle');}p.hdq=s&&s.hd;if(ax===undefined&&q>.8){const r=M.P.find(o=>o!==p);ax=r.z>CZ?-1:1;}M.x=p.x-p.sd*.24;M.y=s?max(.2,M.y):K.hit;shot(p,ax,q,p.ai?p.ai.k*R(.97,1.06):M.k);p.hd=p.hdq;}
 function swing(p,ax){if(!M||M.ph==='end'||p.cd>0)return;const s=M.s;if(M.ph==='serve'&&M.sv===p.sd){if(M.t<.35)return;const e=M.t-1.05;hit(p,abs(e)<.5?e:.3,ax);return;}p.cd=.42;p.sw=0;p.hd=s&&s.hd&&M.ph==='fly'&&s.from!==p.sd;if(M.ph!=='fly'||s.from===p.sd){S5.whiff();return;}const e=M.t-(s.t1+s.t2),near=hypot(p.x+-p.sd*.24-s.hx,p.z-s.hz)<.95;if(near&&abs(e)<.34*M.win&&e<.42)hit(p,e,ax);else S5.whiff();}
 function point(w,why){if(M.ph==='end')return;M.ph='end';M.t2=0;M.w=w;const i=w<0?0:1;if(M.on){M.sc[i]++;C.whistle();if(why)big(why,1.2);const me=M.P[i].man;setTimeout(()=>{if(!M||!M.on)return;if(me){SFX.tune([76,81],.09,.24,.10);SFX.clap(9,.1);}else S5.ooh();},260);for(const p of folk())if(!p.op&&random()<.55)p.sm=1.5;const L=folk().filter(p=>!p.op);if(L.length&&random()<.7)bub(pick(L),pick(M.rally>8?['와, 엄청 길었다!','손에 땀이 나요!','대단하다!']:me?['나이스!','잘한다!','멋져요!']:['괜찮아, 괜찮아!','다음 공!','아깝다!']));}M.P[i].up=1.2;}
 function serve(sd){const p=M.P[sd<0?0:1];M.sv=sd;M.ph='serve';M.t=0;M.s=null;M.rally=0;p.x=sd*(M.K.L-.35);p.z=CZ+R(-.6,.6);p.h=sd<0?PI/2:-PI/2;p.cd=0;}
 function step(dt){const K=M.K;M.t+=dt;
  for(const p of M.P){p.sw+=dt;p.cd=max(0,(p.cd||0)-dt);p.up=max(0,p.up-dt);let gx=p.sd*(K.L-1.15),gz=CZ+(M.z-CZ)*.25,sp=2.2,want=0;const s=M.s;
   if(M.ph==='fly'&&s.from!==p.sd){gx=s.hx+p.sd*.24;gz=s.hz;want=1;const left=max(.05,s.t1+s.t2-M.t-.10),d=hypot(gx-p.x,gz-p.z);if(p.ai){if(!p.plan)p.plan={ms:random()<p.ai.ms*(s.q>.8?1.7:s.q<.3?.35:1)*(M.on?1:.45),e:(random()-.5)*(.36-p.ai.q*.26),w:random()<.12+M.wind};sp=min(p.ai.sp*(M.on?1:1.2)*(p.plan.ms?.62:1),d/left*1.05);}else sp=min(5.4,max(2.0,d/left*1.15));}
   if(M.ph==='end'){gx=p.x;gz=p.z;}if(M.ph==='serve'&&M.sv===p.sd){gx=p.x;gz=p.z;}const dx=gx-p.x,dz=gz-p.z,l=hypot(dx,dz),v=min(l,sp*dt);p.v=l>.02?v/dt:0;if(l>.02){p.x+=dx/l*v;p.z+=dz/l*v;p.st+=v*6.2;}
   const f=want&&l>.5&&p.v>1?atan2(dx,dz):p.sd<0?PI/2:-PI/2;p.h+=wrap(f-p.h)*min(1,dt*10);
   if(p.ai){if(M.ph==='serve'&&M.sv===p.sd&&M.t>1.05)hit(p,p.ai.q>random()?0:.2);else if(want&&M.ph==='fly'){const tH=s.t1+s.t2+p.plan.e*.5;if(M.t>=tH&&!p.plan.dn){p.plan.dn=1;if(hypot(p.x-p.sd*.24-s.hx,p.z-s.hz)<.55&&!p.plan.ms){hit(p,p.plan.e);}else{p.sw=0;p.hd=s.hd;S5.whiff();}}}}}
  if(M.ph==='serve'){const p=M.P[M.sv<0?0:1],u=min(M.t,1.5),y0=.7,v=3.55;M.x=p.x-p.sd*.26;M.z=p.z;M.y=max(K.hit,y0+(u<.3?0:v*(u-.3)-G9*(u-.3)**2/2));if(p.man&&M.t>1.75)hit(p,.3);}
  else if(M.ph==='fly'){const o=M.s.bn,n=ballAt(M.t);if(n>o){M.s.bn=n;if(n===1){S5.bounce(K,M.on||near0()?.9:0);}else if(n===2)point(M.s.from,'');}}
  else if(M.ph==='end'){M.t2+=dt;if(M.s){const o=M.s.bn,n=ballAt(M.t);if(n>o){M.s.bn=n;if(M.on)S5.bounce(K,.4);}}if(M.t2>1.7){if(M.on&&M.sc.some(v=>v>=M.to))M.over=1;else serve(M.w);}}}
 const near0=()=>hypot(HE.x-M.x,HE.z-M.z)<9;
 function show(dt){const b=M.b;b.visible=1;b.position.set(M.x,M.y,M.z);const v=M.s?hypot(M.s.vx,M.s.vz):0;b.rotation.z-=dt*(M.s?M.s.vx*2.2:0);b.rotation.x+=dt*(M.s?M.s.vz*2.2:0);M.sh.position.set(M.x,.012,M.z);M.sh.scale.setScalar(max(.55,1.1-M.y*.12));
  M.P.forEach((p,i)=>{const r=M.rk[i];if(r){r.visible=true;const u=p.sw<.42?p.sw/.42:1,a=u<1?-1.3+2.9*ez(0,.6,u):.35,sd=.27;const hm=p.who===HE?HS:.5*(p.who&&p.who.grown?1.05:.86),y=p.who===HE?.52:.40;const h=p.h,cx=p.x+cos(h)*-sd+sin(h)*(.14+.12*sin(u*PI)),cz=p.z+sin(h)*sd+cos(h)*(.14+.12*sin(u*PI));r.position.set(cx,(p.who.y||0)+y+.12*sin(u*PI),cz);r.rotation.set(u<1?.75:.35,h+(u<1?-a*.9:.25),u<1?-.9+1.2*u:.55);r.scale.setScalar(.95);}
   const[m0,m1]=M.mk[i],s=M.s,on=p.man&&(M.ph==='fly'&&s.from!==p.sd||M.ph==='serve'&&M.sv===p.sd);m0.visible=m1.visible=!!on;if(on){const sv=M.ph==='serve',x=sv?p.x-p.sd*.26:s.hx,z=sv?p.z:s.hz,tl=(sv?1.05:s.t1+s.t2)-M.t,k=max(0,tl),sc=.40+k*1.25;m0.position.set(x,.022,z);m1.position.set(x,.024,z);m1.scale.set(sc,1,sc);const g=abs(tl)<.13*M.win;m1.material.color.set(g?'#7be08a':'#ffd24a');m0.material.color.set(g?'#7be08a':'#fffaf0');m1.material.opacity=min(1,(1.7-k)*1.2);}});}
 // 주민 몸짓
 const body=(p,q,dt)=>{q.x=p.x;q.z=p.z;q.h=p.h;q.ln=0;q.y=0;const u=p.sw<.42?p.sw/.42:1;if(p.up>0){q.sw=6+sin(X().t*12)*.4;q.y=abs(sin(X().t*8))*.09;return;}if(u<1){if(M.kd==='tennis'){q.sw=4+sin(u*PI)*.9;q.ln=.10*sin(u*PI);}else if(p.hd){q.y=sin(u*PI)*.20;q.sw=0;q.ln=lerp(-.22,.28,u)*sin(u*PI);}else{q.sw=-1.15*sin(u*PI);q.ln=-.24*sin(u*PI);}return;}if(p.v>.3){q.sw=sin(p.st)*min(.9,.3+p.v*.2);q.y=abs(cos(p.st))*.045;q.ln=.07;}else q.sw=0;};
 function play(kd,md){const K=M.K,two=md.two;let op=null;stop(1);
  M.on=1;M.two=two;M.sc=[0,0];M.over=0;M.to=5;M.k=two?1.1:LV[md.lv].k;M.win=two?1.15:LV[md.lv].w;M.wind=0;
  {let i=0;for(const p of folk())if(p.pl1){p.pl1=0;Q.free(p);const k=i++;let ok=0;p.op=0;p.hard=1;p.ro=p.ctl=(q,dt)=>{const x=k?7.6:-6.9,z=k?3.2:-3.0;if(!ok){if(run(q,x,z,2.6,dt))ok=1;return;}q.sw=q.sm>0?6+sin(X().t*11)*.4:0;q.y=0;q.ln=0;if(M)C.face(q,M.x,M.z,dt);};}}
  if(!two||1){const L=folk().filter(p=>two?p.age<14:md.lv===0?p.age<14:md.lv===1?p.age>=19&&p.age<60:p.age>=14);op=(md.lv===2?L.sort((a,b)=>b.age-a.age):L)[0]||folk()[0];}
  const a=ply(-1,HE),b=ply(1,op);a.man=1;if(two)b.man=1;else b.ai=LV[md.lv];M.P=[a,b];Q.free(op);op.busy=1;op.op=1;op.hard=1;let arr=0;op.ctl=(q,dt)=>{if(!arr){if(run(q,K.L-1,CZ,3.6,dt)||M.on&&M.ph!=='wait')arr=1;else return;}body(b,q,dt);};M.ph='wait';M.t=0;M.s=null;let kx=0,kz=0,cd=2.2,v1=0;const vt=two&&tall(),nm=two?(vt?['아래','위']:['왼쪽','오른쪽']):['나',first(op)];
  const ax=()=>two?undefined:abs(kz)>.3?Math.sign(kz):undefined;
  begin({k:'court',fast:1,at:[-K.L+.6,4.0,PI/2],bye:'',see:[],
   tick(dt){if(M.ph==='wait'){const o=Math.ceil(cd);cd-=dt;if(!v1){v1=1;big('준비',1.3);}if(cd<=0){SFX.go();big('시작!',.7);serve(two&&random()<.5?1:-1);}M.x=a.x+.26;M.z=a.z;M.y=.7;}else step(dt);show(dt);setHE(a.x,0,a.z);if(M.over){end();return;}
    hud(two?`${nm[0]} <b>${M.sc[0]} : ${M.sc[1]}</b> ${nm[1]}`:`나 <b>${M.sc[0]} : ${M.sc[1]}</b> ${nm[1]}`);},
   move(x,z){kx=x;kz=z;},
   ptr:{down(e){if(two){swing(M.P[(tall()?e.clientY>innerHeight/2:e.clientX<innerWidth/2)?0:1]);return;}const u=e.clientX/innerWidth;swing(a,u<.36?-1:u>.64?1:undefined);},move(){},up(){}},
   key(c){if(c==='Space')swing(a,ax());else if(c==='Enter'||c==='NumpadEnter')swing(two?b:a,ax());else return false;return true;},
   pose(d){const p=a,t=X().t,u=p.sw<.42?p.sw/.42:1,o={x:p.x,y:0,z:p.z,h:p.h,live:1};if(p.up>0){return{...o,y:abs(sin(t*8))*.12,hr:[-.36,1.78,.05],hl:[.36,1.78,.05],hs:16,fx:1};}
    if(kd==='tennis'){const c=u<1?ez(0,.6,u):0;if(u<1)return{...o,rx:.10*sin(u*PI),h:p.h+lerp(-.5,.5,c)*sin(min(1,u*1.2)*PI),hr:[lerp(-.62,.10,c),.86+.30*sin(u*PI),lerp(-.10,.56,c)],hl:[.40,.80,.20],hs:40,lr:-.35,ll:.25,fx:5};return{...o,mv:p.v>.3?1:0,sp:6+p.v*2.2,hr:[-.44,.80,.26],hs:14,nod:clamp((M.y-1)*-.10,-.2,.1)};}
    if(u<1){if(p.hd)return{...o,y:sin(u*PI)*.26,rx:lerp(-.28,.34,u)*sin(u*PI),nod:lerp(-.3,.25,u),hr:[-.52,.9,-.1],hl:[.52,.9,-.1],hs:20,fx:1};const w=sin(min(1,u*1.15)*PI);return{...o,rx:-.24*w,lr:-1.75*w,ll:.22*w,hr:[-.58,.98,-.12],hl:[.58,.98,.10],hs:22,fx:5};}
    return{...o,mv:p.v>.3?1:0,sp:6+p.v*2.2,nod:clamp((M.y-1)*-.10,-.2,.1)};},
   btns(){return two?[C.stopB()]:[[K.btn,()=>swing(a,ax()),1],C.stopB()];},
   cam(a1,b1){const dt=min(.1,X().dt5||.03);if(two){if(tall())look(a1,b1,0,.4,CZ,K.W+.5,K.L+.9,1.02,-PI/2,1.04);else look(a1,b1,0,.35,CZ+.2,K.L+.9,K.W+.6,.72,0,1.03);return;}
    // 주인공 뒤에서 상대 쪽을 바라봄. 옆으로 조금만 따라감
    const c=this.c||(this.c={z:CZ});c.z+=(lerp(CZ,a.z,.45)-c.z)*(1-Math.exp(-dt*2));const ds=tall()?8.6:6.4,ht=tall()?6.7:4.9;A.O().yaw=-PI/2;a1.set(-K.L-ds+.6,ht,c.z);b1.set(-K.L*(tall()?.40:.30),.30,lerp(c.z,CZ,.4));const s=M&&M.s,L=[[a.x-.15,0,a.z]];if(s&&M.ph==='fly'&&s.from>0)L.push([s.hx-.4,0,s.hz]);C.keepIn(a1,b1,L,.80,.90);},
   off(){if(!M)return;M.on=0;for(const g of M.mk)for(const m of g)m.visible=false;M.P=[];M.ph='idle';for(const r of M.rk)r.visible=false;X().scNew=1;}});
  say(two?TOUCH.t('왼쪽은 스페이스, 오른쪽은 엔터! 동그라미가 다 모일 때 눌러요',`화면 ${nm[0]}쪽과 ${nm[1]}쪽을 한 사람씩! 동그라미가 다 모일 때 눌러요`.replace('쪽쪽','쪽').replace('쪽쪽','쪽')):TOUCH.t('노란 동그라미가 다 모일 때 스페이스나 클릭! 왼쪽·오른쪽을 누르면 그쪽으로 가요','노란 동그라미가 다 모일 때 톡! 화면 왼쪽·오른쪽을 누르면 그쪽으로 가요'));
  function end(){const w=M.sc[0]>M.sc[1]?0:1,sc=M.sc.slice();stop(1);Q.note(K.n,op&&op.res?{rid:op.id,w:w?0:1}:{});if(two){SFX.win();openCard(`${nm[w]} 승리!`,`<p>${sc[0]} 대 ${sc[1]}</p>`,[['한 판 더',()=>{shut();play(kd,md);},1],['그만할래요',shut]]);return;}
   if(!w){SFX.win();I8.gest('cheer');C.best&&C.best(kd,1);}else{SFX.lose();I8.gest('clap');}openCard(w?nm[1]+' 승리':'이겼어요!',`<p>${sc[0]} 대 ${sc[1]} · ${nm[1]} : 「${w?pick(['재밌었어요! 한 판 더 해요!','오늘 몸이 좋네요!']):pick(['와, 정말 잘하네요!','다음엔 안 질 거예요!'])}」</p>`,[['한 판 더',()=>{shut();play(kd,md);},1],...(!w&&md.lv<2?[['더 센 상대와',()=>{shut();play(kd,{lv:md.lv+1});}]]:[]),['그만할래요',shut]]);}}
 addEventListener('keydown',e=>{const p=MYHOME.on&&PL();if(!p||!p.key||e.repeat||document.querySelector('.in-card'))return;if(p.key(e.code)){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
 function menu(){const kd=M.kd,K=M.K;openCard(K.n+' 한 판!','<p>먼저 5점을 내면 이겨요</p>',[...LV.map((l,i)=>[l.n,()=>{shut();A.fade(()=>play(kd,{lv:i}),260);},i===0?1:0]),['둘이서',()=>{shut();A.fade(()=>play(kd,{two:1,lv:1}),260);}],['닫기',shut]]);}
 // ════ 구경꾼 · 연습 경기 ════
 function roles(){const L=folk(),K=M.K,ben=I8.P0().it.filter(q=>q.id==='ybench'),o=L.slice().sort((a,b)=>(a.age<14?1:0)-(b.age<14?1:0)),g=[o[0],o[1]];for(const p of L){p.sit=null;p.pl1=0;}
  if(g[0]&&g[1]){M.on=0;M.win=1;M.k=1;M.wind=0;M.P=[ply(-1,g[0]),ply(1,g[1])];M.sc=[0,0];M.P.forEach((p,i)=>{p.ai=LV[1];const q=g[i];q.pl1=1;q.busy=0;q.hard=1;q.hard0=1;q.ro=(q1,dt)=>{if(M&&M.P[i]===p)body(p,q1,dt);};q.ctl=q.ro;});serve(random()<.5?-1:1);}
  L.filter(p=>!g.includes(p)).forEach((p,i)=>{const b=ben[[1,2,0,3][i%4]],s=i<4?-.36:.36,a=-b.r*PI/2;p.hard=1;p.hard0=1;p.ro=(q,dt)=>{const x=b.x+s*cos(a),z=b.z-s*sin(a);const h=a+clamp(atan2(M?M.x-x:0,M?M.z-z:1),-.7,.7);q.hh=q.hh===undefined?h:q.hh+wrap(h-q.hh)*min(1,dt*3);hipKid(q,x,q.grown?.48:.45,z+.02,q.hh,-.06);q.sw=q.sm>0?9+sin(X().t*12)*.3:3;};p.ctl=p.ro;});}
 function tick(X1,dt){const s=S();if(!s||!s.ct||!M)return;X1.dt5=dt;if(X1.scNew&&!PL()){X1.scNew=0;roles();}if(!M.on&&M.P.length){step(dt);show(dt);if(HE.mv&&hypot(HE.x-M.x,HE.z-M.z)<.4&&0)point(1);}
  if(!PL()&&!A.TP){s.hi=(s.hi===undefined?4:s.hi)-dt;if(s.hi<0){s.hi=R(10,17);const q=folk().find(p=>!p.pl1&&hypot(p.x-HE.x,p.z-HE.z)<4);if(q){q.sm=1.5;bub(q,pick(['같이 한 판 할래요?','공이 통통, 신난다!','누가 이길까?','다음은 내 차례!']));}else s.hi=3;}}}
 reg('jnet',()=>['족구 하기',menu]);reg('tnet',()=>['테니스 하기',menu]);reg('umpire',()=>null);reg('tbasket',()=>['테니스 하기',menu]);
 I8.KIND.jokgu='jokgu';I8.KIND.tennis='tennis';
 GAMEPIN.add('jokgu',{n:'족구장',c:'#d98a3f',p:'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 5.200-3.600 2.600 1.400 4.200h4.400l1.400-4.200z'});GAMEPIN.add('tennis',{n:'테니스장',c:'#5a9f4a',p:'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM5.200 7.500c4 1.600 4 7.400 0 9l1.300 1.600c5.600-2.700 5.600-9.500 0-12.200zm13.600 0-1.300-1.600c-5.600 2.700-5.600 9.500 0 12.200l1.300-1.600c-4-1.600-4-7.400 0-9z'});
 return{play,menu,get M(){return M;},swing,LV,KD};
})();
