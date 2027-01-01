// 3.9.0 : 자연의 소리 — 새(참새·박새·꾀꼬리·휘파람새·뻐꾸기·멧비둘기·까치·갈매기) · 밤새(소쩍새·부엉이) · 개구리 · 풀벌레 · 매미 · 나뭇잎 바람 · 졸졸 물소리 · 물결 · 파도
//   · 달(계절) · 시각 · 날씨 · 물과의 거리에 따라 저절로 바뀜. 모두 그 자리에서 셈해 만든 소리라 받는 파일이 없음
//   · 큰 물고기가 물 위로 뛰어올라 첨벙 (낚시할 때와 물가를 거닐 때) · 건물 안에서는 창밖 소리처럼 작고 둥글게
const NATURE390=(()=>{
 const{sin,cos,PI,min,max,abs,floor,hypot,exp}=Math,TAU=2*PI,rnd=(a,b)=>a+(b-a)*Math.random(),SRt=22050,BF={};
 // ── 소리 만들기 ── f(시각) → 값. 한 번 만들면 다시 씀
 const make=(k,d,f)=>{if(BF[k])return BF[k];const b=AC.createBuffer(1,floor(SRt*d),SRt),x=b.getChannelData(0);f(x,x.length);return BF[k]=b;};
 // 휘파람 한 가락 : P=[[시각,높이,크기]...] 사이를 부드럽게 이음 · hm 겹소리 크기 · vb 떨림
 const whis=(x,t0,P,g=1,hm=.12,vb=0,vr=28)=>{let ph=0;const n0=floor(t0*SRt),d=P[P.length-1][0],N=floor(d*SRt);let i=0;for(let n=0;n<N&&n0+n<x.length;n++){const t=n/SRt;while(i<P.length-2&&t>P[i+1][0])i++;const a=P[i],b=P[i+1],u=(t-a[0])/(b[0]-a[0]),w=u*u*(3-2*u),f=(a[1]+(b[1]-a[1])*w)*(1+vb*sin(TAU*vr*t)),v=a[2]+(b[2]-a[2])*w;ph+=f/SRt;const e=min(1,n/90)*min(1,(N-n)/140);x[n0+n]+=(sin(TAU*ph)+hm*sin(TAU*2*ph)+hm*.4*sin(TAU*3*ph))*v*e*g;}};
 const BIRD={
  참새:()=>make('참새',.95,x=>{let t=.01;for(let i=0;i<5;i++){const f=3500+(i%2)*500;whis(x,t,[[0,f,.2],[.018,f*1.42,1],[.05,f*.92,.7],[.066,f*.8,0]],.5,.3);t+=.10+(i%3)*.05;}}),
  박새:()=>make('박새',1.3,x=>{for(let i=0;i<4;i++){const t=.01+i*.31;whis(x,t,[[0,4300,.2],[.03,4500,1],[.10,4350,0]],.42,.06);whis(x,t+.13,[[0,3250,.3],[.04,3300,1],[.13,3180,0]],.45,.08);}}),
  꾀꼬리:()=>make('꾀꼬리',1.5,x=>{whis(x,.02,[[0,1500,0],[.10,1900,.9],[.24,1650,.7],[.36,2450,1],[.50,2150,.8],[.66,1500,.5],[.76,1400,0]],.55,.16,.006);whis(x,.95,[[0,1700,0],[.08,2300,1],[.22,1900,.8],[.42,1450,0]],.5,.16,.006);}),
  휘파람새:()=>make('휘파람새',2.0,x=>{whis(x,.02,[[0,1950,0],[.35,1960,.45],[.95,1975,.95],[1.02,1980,0]],.5,.05);whis(x,1.10,[[0,2100,.4],[.05,3300,1],[.11,2500,.8],[.17,3700,1],[.30,2600,.7],[.42,2150,0]],.55,.1);}),
  뻐꾸기:()=>make('뻐꾸기',3.4,x=>{for(let i=0;i<3;i++){const t=.02+i*1.12;whis(x,t,[[0,745,.2],[.04,770,1],[.15,755,.8],[.20,740,0]],.55,.20);whis(x,t+.30,[[0,610,.2],[.05,620,1],[.26,612,.8],[.36,600,0]],.6,.20);}}),
  멧비둘기:()=>make('멧비둘기',2.9,x=>{const o=(t,f,d,g)=>whis(x,t,[[0,f*.94,0],[d*.3,f,1],[d*.8,f*.98,.7],[d,f*.92,0]],g,.30,.012,34);for(let i=0;i<2;i++){const t=.02+i*1.42;o(t,430,.24,.55);o(t+.28,455,.22,.55);o(t+.60,400,.34,.6);o(t+.98,385,.30,.5);}}),
  까치:()=>make('까치',.9,(x,N)=>{for(let i=0;i<6;i++){const s=floor((.01+i*.125)*SRt);let p=0;for(let n=0;n<SRt*.075&&s+n<N;n++){const t=n/SRt,f=1500+500*sin(PI*t/.075);p+=f/SRt;const e=sin(PI*t/.075);x[s+n]+=(((p%1)*2-1)*.55+(Math.random()*2-1)*.5)*e*.30*(.6+.4*sin(TAU*150*t));}}for(let k=0;k<2;k++)for(let n=1;n<N;n++)x[n]=x[n]*.55+x[n-1]*.45;}),
  갈매기:()=>make('갈매기',2.3,x=>{for(let i=0;i<3;i++)whis(x,.02+i*.70,[[0,850,.1],[.08,1420,1],[.26,1500,.9],[.42,1080,.6],[.55,820,0]],.36,.75,.012,60);}),
  소쩍새:()=>make('소쩍새',2.6,x=>{for(let i=0;i<2;i++){const t=.02+i*1.30;whis(x,t,[[0,820,.2],[.03,880,1],[.10,850,0]],.55,.10);whis(x,t+.17,[[0,960,.2],[.03,1010,1],[.11,980,0]],.55,.10);whis(x,t+.40,[[0,800,.2],[.06,850,1],[.26,835,.7],[.36,820,0]],.6,.10);}}),
  부엉이:()=>make('부엉이',1.7,x=>{whis(x,.02,[[0,330,0],[.08,360,1],[.24,350,.7],[.32,335,0]],.7,.22);whis(x,.58,[[0,325,0],[.12,350,1],[.60,340,.8],[.80,322,0]],.75,.22,.010,7);})};
 // 개구리 한 마리 : 청개구리(높고 짧게) · 참개구리(낮고 굵게)
 const croak=(x,t0,ty,g)=>{const N=x.length,d=ty?.42:.23,f=ty?rnd(560,760):rnd(1500,2100),r=ty?rnd(30,40):rnd(52,66),s=floor(t0*SRt);for(let n=0;n<d*SRt;n++){const t=n/SRt,u=t/d,e=ty?sin(PI*Math.pow(u,.7))*(u<.42?.8:1):sin(PI*Math.pow(u,.5)),p=(t*r)%1,q=exp(-p*(ty?5:4)),ff=f*(1+(ty?(u<.42?-.12:.14*u):.06*u)),v=(sin(TAU*ff*t)+.6*sin(TAU*ff*2.02*t)+.35*sin(TAU*ff*3.1*t))*q*e;x[(s+n)%N]+=v*g;}};
 const LOOP={
  frogs:()=>make('frogs',9,x=>{for(let k=0;k<7;k++){const ty=k%3===0?1:0,per=ty?rnd(1.5,2.2):rnd(.40,.62),g=rnd(.05,.16),run=rnd(2.5,5),at=rnd(0,9);for(let t=0;t<run;t+=per*rnd(.93,1.07))croak(x,(at+t)%9,ty,g);}}),
  cricket:()=>make('cricket',6,(x,N)=>{for(let k=0;k<3;k++){const f=[4350,4750,3950][k],per=[.92,1.31,.78][k],g=[.16,.09,.11][k],of=rnd(0,1);for(let c=0;c*per<6-.4;c++)for(let q=0;q<4;q++){const s=floor((of*per+c*per+q*.045)*SRt);for(let n=0;n<.030*SRt;n++)x[(s+n)%N]+=sin(TAU*f*n/SRt)*sin(PI*n/(.030*SRt))*g*(.6+q*.14);}}for(let n=0;n<N;n++){const t=n/SRt;x[n]+=sin(TAU*3300*t)*.030*(.5+.5*sin(TAU*t*21))*(.5+.5*sin(TAU*t/3));}}),
  cicada:()=>make('cicada',8,(x,N)=>{let a=0,b=0;for(let n=0;n<N;n++){const t=n/SRt,u=(t%2)/2,e=min(1,u*5)*min(1,(1-u)*2.4),w=Math.random()*2-1;a+=.42*(w-a);b+=.12*(a-b);x[n]=(sin(TAU*3900*t+3*sin(TAU*88*t))*.5+(a-b)*.9)*(.35+.65*abs(sin(PI*88*t)))*(.25+.75*e*(.7+.3*sin(TAU*t*5)))*.35;}}),
// 5.1 : 나뭇잎 바람 — 밀려왔다 빠지는 느낌(파도처럼 들림)을 없애고, 잎이 사각사각 스치는 높고 고른 소리로
  leaf:()=>make('leaf',12,(x,N)=>{let a=0,b=0;for(let n=0;n<N;n++){const t=n/N*TAU,w=Math.random()*2-1;a+=.62*(w-a);b+=.30*(a-b);x[n]=(a-b)*(.20+.02*sin(t*2)+.02*sin(t*5+1));}for(let k=0;k<520;k++){const s=floor(Math.random()*N),d=floor(rnd(.012,.055)*SRt),g=rnd(.03,.16);let p=0;for(let n=0;n<d;n++){const w=Math.random()*2-1,h=w-p;p=w;x[(s+n)%N]+=h*.5*g*sin(PI*n/d);}}}),
  stream:()=>make('stream',7,(x,N)=>{let a=0,b=0;for(let n=0;n<N;n++){const w=Math.random()*2-1;a+=.16*(w-a);b+=.02*(a-b);x[n]=(a-b)*.32*(.8+.2*sin(n/N*TAU*5));}for(let k=0;k<330;k++){const s=floor(Math.random()*N),f=rnd(480,1500),d=rnd(.018,.055),g=rnd(.02,.11);for(let n=0;n<d*SRt*2.4;n++){const t=n/SRt;x[(s+n)%N]+=sin(TAU*(f*t+f*1.6*t*t/d*.18))*exp(-t/d*2.6)*min(1,n/30)*g;}}}),
  lake:()=>make('lake',11,(x,N)=>{let a=0,b=0;for(let n=0;n<N;n++){const t=n/N*TAU,w=Math.random()*2-1;a+=.06*(w-a);b+=.006*(a-b);x[n]=(a-b)*(.34+.30*max(0,sin(t*4))+.24*max(0,sin(t*3+2)))*2.4;}for(let k=0;k<46;k++){const s=floor(Math.random()*N),f=rnd(260,620),d=rnd(.04,.09),g=rnd(.02,.07);for(let n=0;n<d*SRt*2.4;n++){const t=n/SRt;x[(s+n)%N]+=sin(TAU*(f*t+f*t*t/d*.22))*exp(-t/d*2.4)*min(1,n/60)*g;}}}),
  sea:()=>make('sea',15,(x,N)=>{let a=0,b=0,c=0;for(let n=0;n<N;n++){const t=n/N,w=Math.random()*2-1;let e=0;for(const[s,l]of[[.02,.42],[.52,.44]]){const u=((t-s+1)%1)/l;if(u<1)e=max(e,u<.35?Math.pow(u/.35,1.6):Math.pow(1-(u-.35)/.65,1.5));}a+=(.05+.26*e)*(w-a);b+=.01*(a-b);x[n]=(a-b)*(.16+.95*e)*.85;}})};
 // ── 내보내기 ── 
 // 9.2.9 : 만든 소리가 있으면 그 조각을 씀 (없으면 예전처럼 셈해서 만든 소리)
 const OB={참새:'bird_sparrow_',까치:'bird_magpie_',멧비둘기:'bird_dove',휘파람새:'bird_warbler',뻐꾸기:'bird_cuckoo',부엉이:'bird_owl'},OL={cricket:'bug_cricket',cicada:'bug_cicada',leaf:'wind_leaves',stream:'stream',lake:'lake_edge',sea:'sea_wave'},birdB=k=>{const n=OB[k];return n&&OST.cut(n.endsWith('_')?n+(1+Math.floor(Math.random()*(k==='참새'?3:2))):n,{참새:1.3,까치:.3}[k]||3)||BIRD[k]();};
 let bus=null,lp=null,echo=null;const LV={},NOW={};
 function ready(){if(!AC||!SND)return false;if(!bus){bus=AC.createGain();lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9000;lp.Q.value=.3;bus.gain.value=0;bus.connect(lp);lp.connect(master);echo=AC.createGain();echo.gain.value=.22;const d=AC.createDelay(.6),g=AC.createGain(),f=AC.createBiquadFilter();d.delayTime.value=.17;g.gain.value=.34;f.type='lowpass';f.frequency.value=2600;echo.connect(d);d.connect(f);f.connect(g);g.connect(d);f.connect(bus);}return AC.state==='running';}
 function one(b,vol,pan=0,rate=1,far=.4){if(!bus)return;const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;f.type='lowpass';f.frequency.value=9000-6200*far;s.connect(f);f.connect(g);let o=g;if(AC.createStereoPanner){o=AC.createStereoPanner();o.pan.value=max(-1,min(1,pan));g.connect(o);}o.connect(bus);const e=AC.createGain();e.gain.value=.35+far*.9;g.connect(e);e.connect(echo);s.start();s.onended=()=>{try{o.disconnect();g.disconnect();e.disconnect();}catch(e){}};}
 // 바탕에 깔리는 소리 : 크기가 0 이면 멈춰 둠
 function layer(k,v){let L=LV[k];if(!L){if(v<.002)return;const s=AC.createBufferSource(),g=AC.createGain();const c=OST.cut(OL[k],{cricket:.55,lake:3,sea:2}[k]||1);s.buffer=c||LOOP[k]();s.loop=true;g.gain.value=0;s.connect(g);g.connect(bus);s.start(0,Math.random()*s.buffer.duration);L=LV[k]={s,g,z:0};}NOW[k]=v;L.g.gain.setTargetAtTime(v,AC.currentTime,k==='sea'||k==='lake'||k==='stream'?.8:1.6);if(v<.002){if(++L.z>8){L.s.stop();L.g.disconnect();delete LV[k];}}else L.z=0;}
 // ── 둘레 살피기 ──
 const wt={d:99,k:'',x:0,z:0,n:0};let lookT=0,fx0=1e9,fz0=0;
 const kindAt=(x,z)=>{try{return typeof FISHING!=='undefined'&&FISHING.water?FISHING.water(x,z).t:'l';}catch(e){return 'l';}};
 function near(x,z){if(hypot(x-fx0,z-fz0)<1.5&&lookT>0)return;fx0=x;fz0=z;lookT=6;let d=99,k='',wx=0,wz=0,n=0,trees=0;for(let r=0;r<=28;r+=2){const m=r?max(8,floor(r*1.2)):1;for(let i=0;i<m;i++){const a=i/m*TAU,px=x+sin(a)*r,pz=z+cos(a)*r;if(!isWater(px,pz))continue;n++;if(r<d){d=r;wx=px;wz=pz;}}}
  if(d<99&&(k=kindAt(wx,wz)==='s'?'s':'')===''){let w=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7]]){let q=0;for(;q<9&&isWater(wx+a*(q+1)*2,wz+b*(q+1)*2);q++);w=max(w,q);}k=w<=3&&kindAt(wx,wz)!=='p'?'r':'l';}wt.d=d;wt.k=k;wt.x=wx;wt.z=wz;wt.n=n;}
 const pick=L=>{let s=0;for(const q of L)s+=q[1];let r=Math.random()*s;for(const q of L)if((r-=q[1])<=0)return q[0];return L[0]&&L[0][0];};
 const inHome=()=>typeof MYHOME!=='undefined'&&MYHOME.on,fishing=()=>typeof FISHING!=='undefined'&&FISHING.on,voy=()=>typeof VOYAGE!=='undefined'&&VOYAGE.on;
 let T0=0,bird=2,frog=1,jT=6,J=null;
 function tick(dt){lookT-=dt;jumpTick(dt);T0-=dt;bird-=dt;frog-=dt;if(!ready())return;
  if(T0<0){T0=.5;const h=(gameMin/60)%24,m=GD(floor(gameMin/1440)).m,rain=!!WEATHER.rain,snow=!!WEATHER.snow,nt=h<5.2||h>=19.6,dusk=h>=18.6&&h<20.4;let F=hero&&(PLAY.on||fishing())?hero.position:controls.target,vol,cut=9000;
   if(inHome()){const X=typeof INSIDE380!=='undefined'?INSIDE380.X:null,o=X?X.o:null;if(o&&o.g)F=o.g.position;vol=document.body.classList.contains('homelook')?.65:.20;cut=document.body.classList.contains('homelook')?6000:900;if(X&&X.play)vol=0;}
   else if(voy()||typeof TRAVEL!=='undefined'&&TRAVEL.sailing){const sh=typeof TRAVEL!=='undefined'&&TRAVEL.sailing||typeof SHIP!=='undefined'&&SHIP.on;vol=sh?.55:.10;cut=sh?5000:700;}
   else if(fishing()||PLAY.on&&!PLAY.car)vol=1;else if(PLAY.on)vol=.35;else{const d=camera.position.distanceTo(controls.target);vol=max(0,min(.9,1.12-d/190));}
   if(typeof RADIO!=='undefined'&&RADIO.S.on)vol*=.75;if(AWAY())vol=0;
   S.vol=vol;S.nt=nt;S.m=m;S.h=h;S.rain=rain;S.f=F;bus.gain.setTargetAtTime(vol*1.5,AC.currentTime,.7);lp.frequency.setTargetAtTime(cut,AC.currentTime,.5);
   if(vol>.01)near(F.x,F.z);const w=wt.d<30?1-wt.d/30:0,wn=w*w,cold=m===12||m<=2;
   layer('stream',wt.k==='r'?wn*.85:0);layer('lake',wt.k==='l'?wn*.34:0);layer('sea',wt.k==='s'||voy()?max(wn,voy()?.4:0)*.62:0);
   layer('leaf',(snow?.03:rain?.04:.11)*(cold?.35:1)*(nt?.6:1));
   layer('cricket',!rain&&m>=6&&m<=10?(nt?.36:dusk?.16:0)*(m===10?.6:1):0);
   layer('frogs',m>=4&&m<=9&&(nt||dusk||rain)&&wt.k!=='s'?(wt.d<30?.10+wn*.62:0)*(m<=8?1:.4)*(rain?1.15:1):0);
   layer('cicada',!rain&&(m===7||m===8)&&h>=8&&h<18.4?.12:0);}
  if(S.vol<.03)return;
  if(bird<0){const h=S.h,m=S.m,L=[],sea=wt.k==='s'&&wt.d<26;bird=S.rain?rnd(14,26):S.nt?rnd(9,19):rnd(2.4,7.5)*(h<8?.7:1);
   if(S.rain){L.push(['참새',1]);}
   else if(S.nt){if(m>=4&&m<=8)L.push(['소쩍새',3]);L.push(['부엉이',m>=10||m<=3?3:1]);}
   else{L.push(['참새',3],['박새',m<=7?2.4:1.4],['까치',.9]);if(m>=3&&m<=10)L.push(['멧비둘기',1.2]);if(m>=5&&m<=8)L.push(['꾀꼬리',1.8],['뻐꾸기',1.6]);if(m>=3&&m<=6)L.push(['휘파람새',1.8]);if(sea)L.push(['갈매기',7]);}
   const k=pick(L);if(k){const far=rnd(.05,.95),v={참새:.20,박새:.19,꾀꼬리:.24,휘파람새:.22,뻐꾸기:.24,멧비둘기:.26,까치:.13,갈매기:.15,소쩍새:.22,부엉이:.30}[k]*(1.25-far*.8),p=rnd(-.85,.85);one(birdB(k),v,p,rnd(.94,1.06),far);if(/참새|박새/.test(k)&&Math.random()<.45)setTimeout(()=>{if(ready())one(birdB(k),v*.55,-p*.7,rnd(1.02,1.12),min(1,far+.3));},rnd(500,1300));S.last=k;}}
  // 가까운 물가의 개구리 : 한 마리씩 또렷하게
  if(frog<0){frog=rnd(1.6,5);if(wt.d<16&&wt.k!=='s'&&S.m>=4&&S.m<=9&&(S.nt||S.rain||S.h>=18.6)){const ty=Math.random()<.45?1:0,n=ty?1+floor(rnd(0,3)):2+floor(rnd(0,5)),p=rnd(-.8,.8),v=rnd(.10,.26)*(1-wt.d/24),r=rnd(.92,1.1),k='croak'+ty+floor(rnd(0,3)),b=make(k,ty?.46:.27,x=>croak(x,0,ty,.9));for(let i=0;i<n;i++)setTimeout(()=>{if(ready())one(b,v*rnd(.8,1.1),p,r,.15);},i*(ty?rnd(560,700):rnd(270,330)));S.frog=(S.frog||0)+1;}}}
 const S={vol:0,nt:false,m:1,h:12,rain:false,f:null,last:'',frog:0,jump:0};
 // ── 큰 물고기가 첨벙 ──
 function plop(k,pan=0,far=.2){if(!ready())return;const a=AC,t=a.currentTime,g=a.createGain(),nb=make('noise',1.2,x=>{for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;});g.gain.value=min(1,.55*k)*(1-far*.6);let o=g;if(a.createStereoPanner){o=a.createStereoPanner();o.pan.value=max(-1,min(1,pan));g.connect(o);}o.connect(bus);g.connect(echo);
  const nz=(t0,d,v,f,q,f2)=>{const s=a.createBufferSource(),b=a.createBiquadFilter(),e=a.createGain();s.buffer=nb;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t0);b.frequency.exponentialRampToValueAtTime(f2,t0+d);e.gain.setValueAtTime(0,t0);e.gain.linearRampToValueAtTime(v,t0+.012);e.gain.exponentialRampToValueAtTime(.0008,t0+d);s.connect(b);b.connect(e);e.connect(g);s.start(t0,Math.random()*.4,d+.05);},tn=(t0,d,v,f,f2)=>{const s=a.createOscillator(),e=a.createGain();s.frequency.setValueAtTime(f,t0);s.frequency.exponentialRampToValueAtTime(f2,t0+d);e.gain.setValueAtTime(0,t0);e.gain.linearRampToValueAtTime(v,t0+.008);e.gain.exponentialRampToValueAtTime(.0008,t0+d);s.connect(e);e.connect(g);s.start(t0);s.stop(t0+d+.03);};
  tn(t,.16,.9,190,70);nz(t,.09,.8,900,.7,300);nz(t+.02,.42,.75,1500,.6,520);nz(t+.10,.62,.32,3200,.7,1400);for(let i=0;i<5;i++)tn(t+.22+i*rnd(.05,.11),.06,.14,rnd(500,800),rnd(900,1500));}
 const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),E4=new THREE.Euler(),P=new THREE.Vector3(),S3=new THREE.Vector3(),PR=new THREE.Vector3();
 function where(){const f=hero.position;if(fishing()){const O=FISHING._.O();if(!O)return null;for(let i=0;i<26;i++){const a=O.a+rnd(-.75,.75),r=rnd(4.2,11),x=f.x+sin(a)*r,z=f.z+cos(a)*r;if(good(x,z))return[x,z];}return null;}for(let i=0;i<30;i++){const a=rnd(0,TAU),r=rnd(4,14),x=wt.x+sin(a)*r,z=wt.z+cos(a)*r;if(!good(x,z))continue;PR.set(x,groundAt(x,z)+.3,z).project(camera);if(PR.z<1&&abs(PR.x)<.8&&abs(PR.y)<.75)return[x,z];}return null;}
 const good=(x,z)=>isWater(x,z)&&isWater(x+2.2,z)&&isWater(x-2.2,z)&&isWater(x,z+2.2)&&isWater(x,z-2.2);
 function jumpTick(dt){if(J){J.t+=dt;const u=J.t/J.d;if(!J.o){J.o=1;J.ph=0;ring(J.x,J.z,.7*J.k);}J.ph+=dt*20;if(u>=1){spl(J.x+J.dx,J.z+J.dz,J.k);PR.set(J.x,1,J.z).project(camera);const d=hypot(J.x-camera.position.x,J.z-camera.position.z);plop(.55+J.k*.5,PR.x*.8,min(.8,d/60));J.m.drop();J=null;return;}const y=groundAt(J.x,J.z)-.10+J.h*4*u*(1-u);P.set(J.x+J.dx*u,y,J.z+J.dz*u);E4.set(0,Math.atan2(J.dx,J.dz)-PI/2,(1-2*u)*1.05,'YXZ');S3.setScalar(J.s);J.m.at(M4.compose(P,Q4.setFromEuler(E4),S3),J.ph,.34);if(Math.random()<dt*26)drip(P.x,P.y,P.z);return;}
  jT-=dt;if(jT>0)return;jT=2;if(!hero||inHome()||voy()||typeof FISHING==='undefined'||!FISHING.D)return;const fi=fishing();if(!(fi||PLAY.on&&!PLAY.car&&wt.d<14))return;if(fi){const O=FISHING._.O();if(!O||!/idle|float/.test(O.st))return;}
  const q=where();if(!q)return;jT=fi?rnd(7,17):rnd(9,22);let id='ingeo';try{const O=fi&&FISHING._.O(),s=O?O.w.t:wt.k==='s'?'s':wt.k==='r'?'r':'b';for(let i=0;i<14;i++){const r=FISHING._.roll(s),c=FISHING.F[r];if(c&&!FISHING.J[r]&&c[1][1]>=25&&!/sangeo|gorae|haema|muneo|sora|saeu|ge$/.test(r)){id=r;break;}}if(!FISHING.F[id])id=Object.keys(FISHING.F).find(k=>FISHING.F[k][1][1]>=40&&FISHING.F[k][1][1]<90);const cm=min(95,FISHING.F[id][1][1]*rnd(.6,.95)),k=max(.35,min(1.25,cm/62));const a=rnd(0,TAU),r=1.0+k*.9,m=FISHING.fishOf(id);m.userData.move275=1;scene.add(m);J={m,x:q[0],z:q[1],dx:sin(a)*r,dz:cos(a)*r,t:0,d:.72+k*.30,h:.70+k*1.05,s:.44+k*.76,k,o:0};S.jump++;}catch(e){J=null;}}
 const LK=()=>typeof LAKE315!=='undefined'&&LAKE315&&LAKE315.ripple?LAKE315:null;
 function ring(x,z,k){const f=LK();if(f)f.ripple(x,z,groundAt(x,z)+.03,.1,1.1*k+.3,1.3,.6);if(ready())plop(.22*k,0,.35);}
 const DR=[];function drip(x,y,z){DR.push([x,y,z,rnd(-.3,.3),0,rnd(-.3,.3),0]);}
 function spl(x,z,k){const f=LK(),y=groundAt(x,z)+.04;if(f){f.ripple(x,z,y,.1,1.5*k+.4,1.8,.75);setTimeout(()=>LK()&&f.ripple(x,z,y,.05,1.0*k+.3,1.5,.6),180);}for(let i=0;i<16+14*k;i++){const a=rnd(0,TAU),s=rnd(.4,1.7)*Math.sqrt(k);DR.push([x,y,z,cos(a)*s,rnd(1.6,3.8)*Math.sqrt(k),sin(a)*s,0]);}}
 function dripTick(dt){if(!DR.length)return;const f=LK();for(let i=DR.length-1;i>=0;i--){const p=DR[i];p[6]+=dt;p[4]-=9*dt;p[0]+=p[3]*dt;p[1]+=p[4]*dt;p[2]+=p[5]*dt;if(p[6]>1.4||p[1]<groundAt(p[0],p[2])-.05){DR.splice(i,1);continue;}if(f)f.drip(p[0],p[1],p[2],.030);}}
 // 호수에서 혼자 뛰는 작은 물고기(79_lake315)도 소리를 냄
 function little(x,z){if(!S.f)return;const d=hypot(x-S.f.x,z-S.f.z);if(d<45){PR.set(x,1,z).project(camera);plop(.30*(1-d/60),PR.x*.7,min(.9,d/45));}}
 return{LOOP,BIRD,tick:dt=>{tick(dt);dripTick(dt);},little,plop,BIRD,LOOP,S,wt,now:NOW,get J(){return J;},jumpNow(){jT=0;}};
})();
