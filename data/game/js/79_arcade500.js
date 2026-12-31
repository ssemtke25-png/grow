// 5.0.0 : 오락실 (1) — 소리 · 방 · 놀이 손잡이 · 알까기
//   · 소리는 모두 만들어 냄(녹음 없음). 알까기 돌 소리, 두더지 뿅, 집게 모터, 하키 퍽까지 하나씩 따로 지음
//   · 놀이 틀은 학교(SCHOOL400)와 같은 것. 누르고 끄는 놀이는 ptr 로 손가락을 바로 받음 (에어하키는 두 손가락 함께)
const ARCADE500=(()=>{
 const C=SCHOOL400,{I8,A,T,R,wrap,lerp,ez,clamp,hud,big,bub,bubOff,hipKid,setHE,mesh,S,X,PL,start,stop,kids,staff,run,first,call,yi}=C,{F,Plan,reg,say,openCard,shut,pick,V,DD}=I8,{HE,el,btn}=A,PI=Math.PI,{sin,cos,min,max,abs,floor,round,hypot,atan2,sqrt,exp,random}=Math;

 // ════ 1. 소리 ════
 const SFX=(()=>{let O=null,W=null,NB=null,L={};
  function ac(){if(typeof SND!=='undefined'&&!SND||AWAY())return null;const a=audio();if(!a)return null;if(a.state==='suspended')a.resume();
   if(!O||O.context!==a){O=a.createGain();O.gain.value=1.7;const c=a.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.release.value=.12;O.connect(c);c.connect(a.destination);
    // 작은 방 울림 : 소리마다 살짝
    const n=floor(a.sampleRate*.42),b=a.createBuffer(2,n,a.sampleRate);for(let k=0;k<2;k++){const x=b.getChannelData(k);for(let i=0;i<n;i++)x[i]=(random()*2-1)*Math.pow(1-i/n,3.4)*(i<a.sampleRate*.006?0:1);}const v=a.createConvolver();v.buffer=b;W=a.createGain();W.gain.value=.16;W.connect(v);v.connect(c);
    const m=a.sampleRate;NB=a.createBuffer(1,m,m);const y=NB.getChannelData(0);for(let i=0;i<m;i++)y[i]=random()*2-1;L={};}return a;}
  const out=(k,wet=1)=>{k.connect(O);if(wet)k.connect(W);};
  // 음 하나 : t 늦춤 · l 길이 · g 크기 · f0→f1 · 모양
  function tn(t,l,g,f0,f1=f0,ty='sine',at=.003){const a=ac();if(!a)return;const q=a.createOscillator(),k=a.createGain(),n=a.currentTime+t;q.type=ty;q.frequency.setValueAtTime(f0,n);if(f1!==f0)q.frequency.exponentialRampToValueAtTime(max(20,f1),n+l);k.gain.setValueAtTime(0,n);k.gain.linearRampToValueAtTime(g,n+at);k.gain.exponentialRampToValueAtTime(.0004,n+l);q.connect(k);out(k);q.start(n);q.stop(n+l+.02);}
  function nz(t,l,g,f0,f1=f0,Q=.8,ty='bandpass',at=.002){const a=ac();if(!a)return;const s=a.createBufferSource(),b=a.createBiquadFilter(),k=a.createGain(),n=a.currentTime+t;s.buffer=NB;b.type=ty;b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(max(30,f1),n+l);b.Q.value=Q;k.gain.setValueAtTime(0,n);k.gain.linearRampToValueAtTime(g,n+at);k.gain.exponentialRampToValueAtTime(.0004,n+l);s.connect(b);b.connect(k);out(k);s.start(n,random()*.5,l+.05);}
  // 여러 결이 섞인 딱딱한 소리 (돌·쇠·플라스틱)
  const modal=(t,g,L)=>{for(const[f,l,k]of L)tn(t,l,g*k,f*(1+(random()-.5)*.05),undefined,'sine',.0008);};
  const midi=n=>440*Math.pow(2,(n-69)/12);
  const tune=(L,st,l,g,ty='triangle')=>L.forEach((n,i)=>{if(!n)return;for(const m of[].concat(n)){tn(i*st,l,g,midi(m),undefined,ty,.006);tn(i*st,l*.6,g*.35,midi(m+12),undefined,'sine',.004);}});
  // 이어지는 소리 : 모터 · 바람
  function loop(k,mk){const a=ac();if(!a||L[k])return;L[k]=mk(a);}
  function gainTo(k,g,f){const l=L[k];if(!l||!O)return;const t=O.context.currentTime;l.g.gain.setTargetAtTime(g,t,.05);if(f)l.f(f,t);}
  function end(k){const l=L[k];if(!l)return;delete L[k];try{l.g.gain.setTargetAtTime(0,O.context.currentTime,.06);setTimeout(()=>{for(const n of l.n)try{n.stop();}catch(e){}l.g.disconnect();},500);}catch(e){}}
  return{ac,tn,nz,modal,tune,midi,loop,gainTo,end,get O(){return O;},get L(){return L;},
   // 알까기 : 돌이 부딪히는 딱! · 튕기는 손가락 · 판에서 떨어짐
   stone(v){v=min(1,v);if(v<.03)return;modal(0,.46*Math.pow(v,.8),[[2240,.130,1],[3610,.090,.72],[5480,.055,.50],[8100,.030,.34]]);nz(0,.022,.42*v,6200,5200,.7);tn(.001,.12,.34*v,310,235);},
   flick(p){nz(0,.075,.22+.22*p,1900,700,.9);tn(0,.09,.26,260,170,'triangle');},
   slide(g){loop('sl',a=>{const s=a.createBufferSource(),b=a.createBiquadFilter(),q=a.createGain();s.buffer=NB;s.loop=true;b.type='bandpass';b.frequency.value=950;b.Q.value=.6;q.gain.value=0;s.connect(b);b.connect(q);q.connect(O);s.start();return{g:q,n:[s],f(){}};});gainTo('sl',g);},
   fall(){const h=[0,.13,.22];h.forEach((t,i)=>{const g=[.34,.17,.08][i];tn(t,.085,g,i?250:205,i?190:140);modal(t,g*.34,[[760,.05,1],[1420,.03,.6]]);nz(t,.02,g*.4,1800,900,.8);});},
   peg(v){modal(0,.36*min(1,v),[[1180,.15,1],[1890,.10,.5]]);tn(0,.10,.20*min(1,v),420,330);},
   // 두더지 : 뽁 하고 나오고, 뿅 하고 맞음
   up(){tn(0,.12,.22,300,820);nz(0,.05,.09,900,1700,1.2);},
   down(){tn(0,.13,.07,620,280);},
   pyong(n=0){const k=Math.pow(2,min(12,n)/12*.8);tn(0,.09,.22,1180*k,2150*k,'triangle',.002);tn(.045,.24,.26,1960*k,700*k,'triangle',.002);tn(.045,.18,.06,3920*k,1500*k,'square',.002);nz(0,.09,.36,900,420,.7);tn(0,.16,.42,165,82);},
   kang(){modal(0,.30,[[1240,.46,1],[2710,.34,.6],[4180,.20,.4],[5960,.11,.25]]);tn(0,.13,.30,190,95);nz(0,.04,.28,4200,2600,.8);},
   gold(){pick;[88,92,95,100].forEach((n,i)=>{tn(.05+i*.055,.34,.10,midi(n));tn(.05+i*.055,.16,.04,midi(n+12));});},
   capy(){tn(0,.16,.13,430,560,'triangle',.02);tn(.15,.24,.12,560,400,'triangle',.02);tn(0,.38,.03,860,800);},
   miss(){tn(0,.16,.34,140,78);nz(0,.09,.20,500,260,.7);},
   oops(){tn(0,.16,.14,392,370,'triangle');tn(.17,.30,.14,311,262,'triangle');},
   // 뽑기 : 모터 · 철컥 · 스르르 미끄러짐 · 털썩
   motor(g,f){loop('mo',a=>{const o1=a.createOscillator(),o2=a.createOscillator(),b=a.createBiquadFilter(),q=a.createGain(),lf=a.createOscillator(),lg=a.createGain();o1.type='sawtooth';o2.type='square';o1.frequency.value=104;o2.frequency.value=209;b.type='lowpass';b.frequency.value=720;q.gain.value=0;lf.frequency.value=21;lg.gain.value=5;lf.connect(lg);lg.connect(o1.frequency);const m=a.createGain();m.gain.value=.35;o2.connect(m);m.connect(b);o1.connect(b);b.connect(q);q.connect(O);o1.start();o2.start();lf.start();return{g:q,n:[o1,o2,lf],f(k,t){o1.frequency.setTargetAtTime(104*k,t,.05);o2.frequency.setTargetAtTime(209*k,t,.05);}};});gainTo('mo',g,f);},
   clamp(){modal(0,.22,[[1750,.12,1],[2980,.08,.7]]);nz(0,.03,.16,3200,1800,1);tn(.075,.05,.18,360,240);modal(.075,.10,[[2350,.04,1]]);},
   open(){tn(0,.06,.14,240,360);modal(.01,.10,[[1950,.05,1],[3100,.03,.5]]);},
   slip(){tn(0,.50,.22,980,330,'triangle',.02);},
   plush(g=1){tn(0,.22,.44*g,125,64);nz(0,.16,.42*g,520,220,.6,'lowpass');},
   chute(){for(let i=0;i<4;i++)nz(i*.075,.09,.30-.04*i,700-i*70,400,1.1);tn(.32,.15,.24,115,62);modal(.34,.12,[[880,.07,1],[1310,.05,.6]]);},
   beepT(){tn(0,.05,.05,1320,undefined,'square');},
   // 하키 : 퍽 탁! · 벽 톡 · 바람
   puck(v){v=min(1,v);modal(0,.40*Math.pow(v,.7),[[1020,.14,1],[1760,.10,.6],[2890,.06,.45]]);nz(0,.028,.34*v,4200,3000,.8);tn(0,.11,.32*v,240,170);},
   wall(v){v=min(1,v);modal(0,.27*Math.pow(v,.7),[[640,.13,1],[1130,.09,.6]]);nz(0,.028,.16*v,2400,1500,.8);},
   air(g){loop('air',a=>{const s=a.createBufferSource(),b=a.createBiquadFilter(),q=a.createGain();s.buffer=NB;s.loop=true;b.type='bandpass';b.frequency.value=1250;b.Q.value=.35;q.gain.value=0;s.connect(b);b.connect(q);q.connect(O);s.start();return{g:q,n:[s],f(){}};});gainTo('air',g);},
   goal(me=1){nz(0,.12,.18,500,240,.7);tn(0,.10,.3,150,80);tune(me?[72,76,79,[84,88]]:[67,64,60],me?.085:.13,.32,.12);},
   // 공통 : 셈 · 시작 · 이김 · 짐 · 손뼉
   tick(){tn(0,.14,.12,880,undefined,'triangle');},go(){tn(0,.34,.13,1318,undefined,'triangle');tn(0,.30,.06,1760);},
   win(){tune([67,72,76,79,76,[79,84],0,[84,88]],.105,.34,.12);SFX.clap(12,.35);},lose(){tune([72,71,69,67,0,[60,64]],.16,.34,.10);},
   clap(n=8,t=0){for(let i=0;i<n;i++)nz(t+i*.075+random()*.05,.04,.09,1300+random()*1500,1100,1.2);},
   tap(){tn(0,.07,.09,900,700,'triangle');}};})();

 // 배경 음악 : 여덟 마디를 돌려 가며. 라디오를 켜 두었으면 쉼
 const BGM=(()=>{const K='grow_arcbgm';let on=true,nt=0,i=0,g=null,go=0,lv=.5;try{on=localStorage.getItem(K)!=='0';}catch(e){}
  // 한 칸 = 8분음표. 노래(위) · 받침(아래) — 새로 지은 가락
  const M=[72,0,76,79,0,76,74,0, 72,0,74,76,0,72,69,0, 69,0,72,77,0,76,74,72, 74,0,76,74,0,71,67,0, 72,0,76,79,0,81,79,76, 77,0,76,74,0,72,69,0, 71,74,0,79,0,77,76,74, 72,0,79,76,72,0,0,0],B1=[48,55,45,52,53,57,43,50,48,55,53,57,43,50,48,55],st=.196;
  function v(t,l,vol,n,ty,cut){const a=SFX.O.context,o=a.createOscillator(),k=a.createGain(),b=a.createBiquadFilter();o.type=ty;o.frequency.value=SFX.midi(n);b.type='lowpass';b.frequency.value=cut;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(vol,t+.008);k.gain.exponentialRampToValueAtTime(.0004,t+l);o.connect(b);b.connect(k);k.connect(g);o.start(t);o.stop(t+l+.02);}
  const radio=()=>false;   // 9.2.8 : 오락실에서는 오락실 노래. 마을 노래가 비켜 줌
  function tick(){const w=go&&on&&!radio();if(w)MUSIC.hush('play');const a=w&&SFX.ac();if(!a){if(g&&!w){g.gain.setTargetAtTime(0,SFX.O.context.currentTime,.12);}if(!w)nt=0;return;}if(!g||g.context!==a){g=a.createGain();g.connect(SFX.O);}g.gain.setTargetAtTime(lv*.32,a.currentTime,.2);if(!nt||nt<a.currentTime-.3)nt=a.currentTime+.08;
   while(nt<a.currentTime+.28){const n=M[i%64],b=B1[(i>>2)%16];if(n){v(nt,.24,.060,n,'square',1500);v(nt,.20,.030,n+12,'triangle',3000);}if(i%4===0)v(nt,.30,.14,b,'triangle',900);if(i%4===2)v(nt,.14,.05,b+12,'triangle',1200);if(i%2===1){const s=a.createBufferSource(),q=a.createGain(),h=a.createBiquadFilter();s.buffer=BGM.nb||(BGM.nb=(()=>{const c=a.createBuffer(1,4000,a.sampleRate),x=c.getChannelData(0);for(let j=0;j<4000;j++)x[j]=random()*2-1;return c;})());h.type='highpass';h.frequency.value=6500;q.gain.setValueAtTime(.020,nt);q.gain.exponentialRampToValueAtTime(.0004,nt+.035);s.connect(h);h.connect(q);q.connect(g);s.start(nt);s.stop(nt+.05);}nt+=st*(i%2?.92:1.08);i++;}}
  return{tick,play(b){go=b;if(!b)tick();},vol(x){lv=x;},get on(){return on;},set(b){on=b;try{localStorage.setItem(K,b?'1':'0');}catch(e){}if(b)i=0;tick();}};})();

 // ════ 2. 기록 ════
 const KEY='grow_arc1';let ST={dolls:{},n:0,mole:0,alk:{},hock:{}};try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&q.dolls)ST=Object.assign(ST,q);}catch(e){}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST));}catch(e){}};const note=(n,o)=>{if(typeof VILLAGE405!=='undefined')VILLAGE405.note('play',{n,...o});};

 // ════ 3. 누르고 끌기 · 화면 맞춤 ════
 const ray=new T.Raycaster(),v2=new T.Vector2(),pl=new T.Plane(),hit=V(0,0,0),UPV=V(0,1,0);
 const rayOf=e=>{v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(v2,A.cam());return ray.ray;};
 const onY=(e,y)=>{pl.set(UPV,-y);return rayOf(e).intersectPlane(pl,hit)?hit:null;};
 const P2=()=>{const p=MYHOME.on&&PL();return p&&p.ptr?p:null;};
 TOUCH.raw=()=>!!P2();
 const eat=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();};
 addEventListener('pointerdown',e=>{const p=P2();if(!p||e.target!==canvas)return;eat(e);if(e.button>0)return;try{canvas.setPointerCapture(e.pointerId);}catch(_){}p.ptr.down&&p.ptr.down(e);},{capture:true});
 addEventListener('pointermove',e=>{const p=P2();if(p&&p.ptr.move)p.ptr.move(e);},{capture:true});
 for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{const p=P2();if(p&&p.ptr.up)p.ptr.up(e,k==='pointercancel');},{capture:true});
 // 네모(가로 hw · 세로 hh)가 화면에 꽉 차게 보는 자리. p 내려다보는 기울기, w 도는 각도
 function look(a,b,x,y,z,hw,hh,p,w=0,mg=1.12,up=0){const c=A.cam(),t=Math.tan(c.fov*PI/360),as=c.aspect,d=max(hh/t,hw/(t*as))*mg;A.O().yaw=w;b.set(x,y+up*d*.1,z);a.set(x+sin(w)*cos(p)*d,y+sin(p)*d,z+cos(w)*cos(p)*d);return d;}
 const tall=()=>innerWidth<innerHeight*.95;
 {const s=el('style');s.textContent=`.arc-f{position:fixed;left:0;top:0;z-index:10031;font:30px Jua,JuaFull,sans-serif;color:#fff;text-shadow:0 0 6px rgba(120,60,20,.75),0 3px 0 rgba(120,60,20,.5);pointer-events:none;white-space:nowrap;will-change:transform}.arc-2{position:fixed;left:50%;top:66px;transform:translateX(-50%) rotate(180deg);z-index:10032;padding:9px 22px;border-radius:12px;background:#4a3a34;color:#fff;font:22px Jua,JuaFull,sans-serif;white-space:nowrap}.arc-2[hidden]{display:none}@media(min-width:760px) and (min-aspect-ratio:1/1){body.arcplay .sc-hud{left:16px;top:70px;transform:none}body.arcface .sc-hud{top:auto;bottom:28px}body.arcplay .mh-bot{left:auto;right:16px;transform:none}.arc-2{left:auto;right:16px;top:70px;transform:rotate(180deg)}}@media(max-aspect-ratio:1/1){body.arcface .sc-hud{top:auto!important;bottom:92px}}
.in-card .in-quiz{align-items:center}.in-card .in-quiz small{font-size:18px;color:#8a6a4e;min-width:28px}.arc-g{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-height:46vh;overflow:auto}.arc-g span{width:92px;display:flex;flex-direction:column;align-items:center;font-size:15px;line-height:1.2;color:#6a5644}.arc-g i{width:88px;height:88px;border-radius:9px;background-repeat:no-repeat;background-color:#f3e8d2}.arc-g .no i{background-image:none!important;font-style:normal;font-size:40px;color:#c9b795;display:flex;align-items:center;justify-content:center}.arc-g .no{color:#b3a48e}body.arcplay .mh-say{bottom:auto;top:128px}@media(max-width:600px){.arc-f{font-size:24px}.arc-2{font-size:17px;padding:7px 14px;top:104px}body.arcplay .sc-hud{font-size:16px;padding:7px 14px;gap:10px;top:62px}body.arcplay .sc-hud b{font-size:20px}}`;document.head.append(s);}
 // 떠오르는 글자 (+1, 딱! …)
 let FL=[];const fv=V(0,0,0);function float(t,x,y,z,c='#fff',s=1){const e=el('div','arc-f',t);e.style.color=c;A.hud.append(e);FL.push({e,x,y,z,t:0,s});if(FL.length>9)FL.shift().e.remove();}
 function floatTick(dt){const c=A.cam();if(!c)return;for(const f of FL){f.t+=dt;fv.set(f.x,f.y+f.t*.34,f.z).project(c);f.e.style.transform=`translate(${round((fv.x+1)/2*innerWidth)}px,${round((1-fv.y)/2*innerHeight)}px) translate(-50%,-50%) scale(${(f.s*min(1,f.t*9)).toFixed(2)})`;f.e.style.opacity=clamp((.9-f.t)*4,0,1);if(f.t>.9)f.e.remove();}FL=FL.filter(f=>f.t<=.9);}
 const floatOff=()=>{for(const f of FL)f.e.remove();FL=[];};
 // 놀이 시작 : 조이스틱을 숨기고, 끝나면 되돌림
 function begin(p){const off=p.off;let rt=0;if(SOFT_GL&&p.fast){let k=0;try{k=localStorage.getItem('grow_sharp270')==='1';}catch(e){}if(!k){rt=renderer.getPixelRatio();renderer.setPixelRatio(rt*.75);}}   // 가속이 없는 PC : 빠른 놀이만 그림을 조금 작게 그려 부드럽게 (선명도 고정이면 그대로)
  document.body.classList.toggle('arcplay',!p.joy);p.off=()=>{if(rt)renderer.setPixelRatio(rt);document.body.classList.remove('arcplay');SFX.end('sl');SFX.end('mo');SFX.end('air');floatOff();two('');BGM.vol(.5);if(off)off();for(const q of folk())if(q.op||q.busy){free(q);q.busy=0;q.ctl=q.ro||null;q.hard=q.hard0||0;}};BGM.vol(p.bg===undefined?.34:p.bg);start(p);setHE(p.at[0],0,p.at[1],p.at[2]);}
 const twoE=el('div','arc-2');twoE.hidden=true;A.hud.append(twoE);const two=t=>{twoE.hidden=!t;document.body.classList.toggle('arcface',!!t);if(t&&twoE.h!==t){twoE.h=t;twoE.innerHTML=t;}};
 const drop=g=>{if(!g)return;if(g.parent)g.parent.remove(g);g.traverse(o=>{if(o.geometry&&!o.geometry.keep)o.geometry.dispose();});};
 // 같은 모양을 여러 개 : 모양은 하나만 만들어 나눠 씀
 function clones(id,c,n){const m=mesh(id,c),L=[];m.traverse(o=>{if(o.geometry)o.geometry.keep=0;});for(let i=0;i<n;i++)L.push(i?m.clone():m);return L;}
 const blob=(()=>{let m=null;return()=>{if(!m){const t=A.canvasTex(64,64,(g,w,h)=>{const q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,'rgba(50,30,20,.50)');q.addColorStop(.6,'rgba(50,30,20,.26)');q.addColorStop(1,'rgba(50,30,20,0)');g.fillStyle=q;g.fillRect(0,0,w,h);});m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false});}return m;};})();
 const shade=(r)=>{const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2).rotateX(-PI/2),blob());m.renderOrder=2;return m;};

 // ════ 4. 방 ════
 const W=18,D=12,MX=-1.05,MZ=-4.95,AL=[[-5.2,3.35],[-1.0,3.35]],HK=[[3.4,.2],[6.4,3.6]],CL=[-7.7,-6.15,-4.6],CZ=-5.28;
 F.arcade=(R0,o)=>{const p=Plan(W,D,R0,{w:'w10',f:'f2',win:{l:[2.2],r:[],f:[]},crowd:9,door:W/2-2.0});p.max=11;p.t.zoom=.60;p.t.zmin=.24;p.n0=1;
  CL.forEach((x,i)=>p.put('clawm',x,CZ,0,i));p.put('molem',MX,MZ);p.put('dollsh',2.1,-D/2+.24);p.put('dollsh',4.15,-D/2+.24);
  AL.forEach(([x,z],i)=>{p.put('alkp',x,z,1);});
  p.put('hockt',HK[0][0],HK[0][1],0);p.put('hockt',HK[1][0]-.9,HK[1][1],0);
  p.cash(7.2,-4.0,0);p.put('fr_drink',8.4,-1.7,1);p.put('popcorn',5.9,-5.45);p.put('plant',-W/2+.45,D/2-.45);p.put('plant',W/2-.45,D/2-2.6);for(const[x,z,c]of[[-8.2,-1.9,0],[-8.2,-.9,1],[1.0,-1.9,2]])p.put('arcstool',x,z,0,c);
  for(const f of G.plan)f(p);p.put('mat2',W/2-2.0,D/2-1.0);p.sign('b',-6.15,2.62,'인형 뽑기',{c:'#e07a9b',w:1.7}).sign('b',1.35,2.42,'인형 친구들',{c:'#5b8fd0',w:1.5});
  p.spot(-7.0,-3.4).spot(-3.0,-2.8).spot(1.0,-3.2).spot(.8,2.2).spot(-3.1,1.2).spot(7.6,.9);
  const m=C.hooks({fl:[p],fix:1,hi:'오락실이에요! 놀고 싶은 기계 앞으로 가 보세요',job:'오늘도 신나게 놀다 가세요!',need:NEED});p.cast=cast;p.build=build;m.zoom=.60;
  const cl=m.closed;m.closed=()=>{const q=PL();if(q&&q.off){S().pl=null;try{q.off();}catch(e){console.warn('오락실',e);}}BGM.play(0);SFX.end('sl');SFX.end('mo');SFX.end('air');document.body.classList.remove('arcplay');floatOff();two('');G.off.forEach(f=>f());cl();};
  m.tick=(X1,dt)=>{tick(X1,dt);C.base(X1,dt);BGM.tick();floatTick(dt);};m.more=more;m.sp=()=>3.0;m.bar=(X1,b,bt)=>{bt(b,'내 인형',album);bt(b,BGM.on?'음악 켜짐':'음악 꺼짐',()=>{BGM.set(!BGM.on);X1.mk=(X1.mk||0)+1;A.key();});};return m;};
 const DL='capy capys capyb king rabbit bear cat dog penguin panda ele tiger fox otter pig duck octo seal hedge frog koala'.split(' ').map(k=>'dl_'+k);
 const NEED=[...DL,'clawrail','clawtop','clawhub','clawfin','mole0','mole1','moleg','molec','molehat','mallet','hockm','hockp','alkj','alkb','alkc','stoneb','stonew'];

 // 손님 : 꼬마부터 할아버지까지 골고루
 const EX=[['도담','boy',9],['새봄','girl',8],['한결','boy',11],['보람','girl',10],['정숙','woman',38],['영수','man',41],['순덕','grandma',70],['만복','grandpa',73],['가람','boy',7]];
 function cast(X1,V1){const c=(f)=>V1.filter(p=>!p.staff&&f(p)).length;const add=(q,i)=>{const p={id:'오락'+i+X1.s,name:q[0],age:q[2],kind:q[1],res:null,x:0,z:0,y:0,h:0,sw:0,sm:0,wait:2,st:0,cust:1};V1.push(p);const m=A.near(R(-3,3),R(-2,2));if(m){p.x=A.cx5(m[0]);p.z=A.cz5(m[1]);}};
  EX.forEach((q,i)=>{const n=q[2]<14?5:1,f=q[2]<14?p=>p.age<14:q[2]>=60?p=>p.age>=60:p=>p.age>=19&&p.age<60;if(c(f)<n)add(q,i);});C.dress(V1);for(const p of V1){p.sit=null;p.go=null;p.keep=0;}const t=V1.find(p=>p.staff);if(t)t.role='오락실 사장님';X1.sc=X1.sc||{};X1.scNew=1;}
 const free=q=>{q.op=q.at5=q.at6=q.at7=q.at8=q.at9=0;q.y=0;q.ln=0;q.up5=0;q.sit=null;q.path=null;q.go=null;};
 const G={off:[],build:[],tick:[],plan:[],mr:[]};
 function build(X1){const s=C.reset();s.ar=1;BGM.play(1);for(const f of G.build)f(X1,s);}
 const folk=()=>(X().vis||[]).filter(p=>!p.staff);
 function tick(X1,dt){const s=S();if(!s||!s.ar)return;if(X1.scNew){X1.scNew=0;roles();}for(const f of G.tick)f(X1,s,dt);
  // 인사 · 구경
  s.hi=(s.hi===undefined?3:s.hi)-dt;if(s.hi<0&&!PL()&&!A.TP){const p=folk().filter(p=>!p.busy&&!p.sit).find(p=>hypot(p.x-HE.x,p.z-HE.z)<2.6);if(p){s.hi=R(10,17);p.sm=1.6;bub(p,pick(p.age<14?['나 카피바라 뽑았다!','알까기 할래?','두더지 진짜 빨라!','하키 한 판 하자!','왕 카피바라 갖고 싶다!']:['오랜만에 오락실 오니 좋네요.','알까기라면 자신 있지요.','체스는 왕을 지키는 놀이예요.','아이들이 참 신났네요.','저도 한 판 해 볼까요?']));}else s.hi=1;}}
 // 저마다 할 일 : 하키 둘 · 알까기 둘 · 뽑기 하나 · 나머지는 돌아다님
 const ROLE={};function roles(){const L=folk(),k=L.filter(p=>p.age<14),o=L.filter(p=>p.age>=14),use=(p,f)=>{if(p){p.busy=0;p.ro=f;p.ctl=f;p.hard=1;p.hard0=1;p.done1=1;}};for(const p of L){p.done1=0;p.sit=null;}
  const kk=k.slice(),oo=o.slice().sort((a,b)=>b.age-a.age);const h1=kk.shift(),h2=kk.shift(),a1=oo[1]||kk.pop(),c1=kk.shift();if(ROLE.hock){use(h1,ROLE.hock(0));use(h2,ROLE.hock(1));}if(ROLE.alk&&a1&&kk.length>1){use(a1,ROLE.alk(0));use(kk.shift(),ROLE.alk(1));}if(ROLE.claw)use(c1,ROLE.claw());if(ROLE.chess&&oo[0]&&kk.length){use(oo[0],ROLE.chess(0));use(kk.shift(),ROLE.chess(1));}
  for(const p of L)if(!p.done1){p.ro=stroll();p.ctl=p.ro;p.hard=0;p.hard0=0;}}
 const stroll=()=>{let g=null,w=R(0,3);return(q,dt)=>{w-=dt;const pl=PL();if(pl&&pl.see&&q.age<16&&(q.wt||(q.wt=random()<.55?1:2))===1){const a=pl.see[(q.wi=(q.wi===undefined?floor(random()*9):q.wi))%pl.see.length];if(run(q,a[0],a[1],2.6,dt)){C.face(q,a[2],a[3],dt);q.sw=q.sm>0?6+sin(X().t*11)*.4:0;q.y=0;}return;}if(!pl)q.wt=0;if(!g||run(q,g[0],g[1],1.8,dt)){q.sw=q.sm>0?4+sin(X().t*9)*.3:0;q.y=0;if(w<0){w=R(4,9);g=[R(-8,8),R(-3.2,5)];const n=A.near(...g);if(n)g=[A.cx5(n[0]),A.cz5(n[1])];}}};};
 const cheer=(t=1.6,L=['우와!','잘한다!','최고!','멋지다!'])=>{const p=folk().filter(p=>hypot(p.x-HE.x,p.z-HE.z)<4.5&&!p.op);for(const q of p)q.sm=t;if(p.length&&random()<.7)bub(pick(p),pick(L));};
 function more(X1,L){if(C.comB(X1,L))return;for(const f of G.mr)f(X1,L);L.push(['뭐 하고 놀까?',()=>openCard('뭐 하고 놀까요?','',[...G.menu.map(([t,f])=>[t,()=>{shut();f();}]),['내 인형',album,1],['닫기',shut]])]);}
 G.menu=[];
 // 내 인형 모음
 function album(){const n=DL.filter(k=>ST.dolls[k]).length,b=el('div'),g=el('div','arc-g');b.append(el('p','',`지금까지 ${n}가지를 모았어요 (모두 ${DL.length}가지)`));for(const k of DL){const c=ST.dolls[k]||0,d=DD().i[k],s=el('span',c?'':'no'),i=el('i');Object.assign(i.style,A.cardBg(d));if(!c)i.textContent='?';s.append(i,document.createTextNode(c?d.n.replace(' 인형','')+(c>1?` ${c}`:''):k==='dl_king'?'왕…?':''));g.append(s);}b.append(g,el('p','','뽑은 인형은 우리 집 꾸미기 「얻은 물건」에서 놓을 수 있어요'));openCard('내 인형',b,[['좋아요',shut,1]]);}

 // ════ 5. 알까기 ════
 const BH=.86,SR=.075,SH=.034,BY=.565,LV=[{n:'쉬움',a:.13,p:.22,k:10,who:p=>p.age<14},{n:'보통',a:.045,p:.10,k:26,who:p=>p.age>=19&&p.age<60},{n:'어려움',a:.014,p:.045,k:64,who:p=>p.age>=60}];
 const BD=[{n:'나무 판',mu:1.95,v:3.3},{n:'얼음 판',mu:.62,v:2.35},{n:'기둥 판',mu:1.95,v:3.3,pg:[[-.38,0],[.38,0],[0,.0]]}];
 // 움직임 셈 : 화면과 컴퓨터가 같은 셈을 씀. s = {x,z,vx,vz,on}
 function step(L,dt,B,ev){let mv=0;for(const s of L){if(!s.on)continue;const v=hypot(s.vx,s.vz);if(v>0){const n=max(0,v-B.mu*dt);if(n===0){s.vx=s.vz=0;}else{s.vx*=n/v;s.vz*=n/v;s.x+=s.vx*dt;s.z+=s.vz*dt;mv=1;}if(abs(s.x)>BH||abs(s.z)>BH){s.on=0;if(ev)ev('off',s);}}}
  for(let i=0;i<L.length;i++){const a=L[i];if(!a.on)continue;for(let j=i+1;j<L.length;j++){const b=L[j];if(!b.on||!(a.vx||a.vz||b.vx||b.vz))continue;const dx=b.x-a.x,dz=b.z-a.z,d=dx*dx+dz*dz,rr=a.r+b.r;if(d<rr*rr&&d>1e-9){const l=sqrt(d),nx=dx/l,nz=dz/l,o=(rr-l)/2;a.x-=nx*o;a.z-=nz*o;b.x+=nx*o;b.z+=nz*o;const u=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(u>0){const k=u*1.92*b.w/(a.w+b.w),K=u*1.92*a.w/(a.w+b.w);a.vx-=k*nx;a.vz-=k*nz;b.vx+=K*nx;b.vz+=K*nz;if(ev)ev('hit',a,b,u);}}}
   if(B.pg&&(a.vx||a.vz))for(const[x,z]of B.pg){const dx=a.x-x,dz=a.z-z,l=hypot(dx,dz);if(l<a.r+.045&&l>1e-6){const nx=dx/l,nz=dz/l;a.x=x+nx*(a.r+.046);a.z=z+nz*(a.r+.046);const u=a.vx*nx+a.vz*nz;if(u<0){a.vx-=1.85*u*nx;a.vz-=1.85*u*nz;if(ev)ev('peg',a,null,-u);}}}}
  return mv;}
 const spot0=(n,sd)=>{const L=[],r=n===5?[5]:n===7?[4,3]:[5,5];r.forEach((c,j)=>{for(let i=0;i<c;i++)L.push([(i-(c-1)/2)*(c>4?.32:.38),(.66-j*.22)*sd]);});return L;};
 // 컴퓨터 : 여러 갈래로 미리 쳐 보고 가장 좋은 것을 고름 (여러 화면에 나눠서)
 function* think(L,sd,B,lv){const me=L.filter(s=>s.on&&s.sd===sd),en=L.filter(s=>s.on&&s.sd!==sd),C1=[];for(const m of me)for(const e of en){const a=atan2(e.x-m.x,e.z-m.z),d=hypot(e.x-m.x,e.z-m.z);let bl=0;for(const q of L)if(q.on&&q!==m&&q!==e){const t=((q.x-m.x)*(e.x-m.x)+(q.z-m.z)*(e.z-m.z))/(d*d);if(t>0&&t<1&&hypot(m.x+(e.x-m.x)*t-q.x,m.z+(e.z-m.z)*t-q.z)<(m.r+q.r)*.95)bl=1;}const ed=BH-max(abs(e.x),abs(e.z));C1.push({m,a,d,w:d*.5+bl*.9+ed*.7+random()*.3});}
  C1.sort((a,b)=>a.w-b.w);let best=null,bs=-1e9,n=0;const tr=[];for(let r=0;tr.length<lv.k&&r<5;r++)for(const c of C1.slice(0,max(3,ceil(lv.k/4)))){if(tr.length>=lv.k)break;tr.push({m:c.m,a:c.a+(r?(random()-.5)*.10:0),v:min(B.v,sqrt(2*B.mu*(c.d+[.55,.95,.35,1.4,.75][r])))});}
  for(const c of tr){const q=L.map(s=>({x:s.x,z:s.z,vx:0,vz:0,on:s.on,sd:s.sd,r:s.r,w:s.w})),m=q[L.indexOf(c.m)];m.vx=sin(c.a)*c.v;m.vz=cos(c.a)*c.v;for(let i=0;i<420&&step(q,1/110,B);i++);let s=0;q.forEach((t,i)=>{if(!L[i].on)return;if(!t.on)s+=t.sd===sd?-11:10;else{const e=BH-max(abs(t.x),abs(t.z));if(e<.12)s+=t.sd===sd?-1.2:1.0;if(t.sd!==sd)s-=e*.5;}});if(s>bs){bs=s;best=c;}if(++n%2===0)yield null;}
  return best||{m:me[0],a:random()*6,v:1};}
 const ceil=Math.ceil,gauss=()=>(random()+random()+random()-1.5)/.75;
 // 판 그림
 const BT={};function boardTex(k){return BT[k]||(BT[k]=(()=>{const jg=k>=10,ic=k%10===1,t=A.canvasTex(1024,1024,(g,w)=>{const rn=I8.rng((k%10)*7+3);if(ic){const q=g.createLinearGradient(0,0,w,w);q.addColorStop(0,'#d9f0f7');q.addColorStop(1,'#b5dcea');g.fillStyle=q;g.fillRect(0,0,w,w);for(let i=0;i<46;i++){g.strokeStyle=`rgba(255,255,255,${.12+rn()*.3})`;g.lineWidth=1+rn()*3;const x=rn()*w,y=rn()*w,a=rn()*6;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*(40+rn()*170),y+sin(a)*(40+rn()*170));g.stroke();}}
   else{g.fillStyle='#e8bd79';g.fillRect(0,0,w,w);for(let i=0;i<150;i++){const y=rn()*w,h=1+rn()*5;g.fillStyle=rn()<.5?`rgba(176,118,58,${.05+rn()*.10})`:`rgba(255,232,186,${.06+rn()*.12})`;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=64)g.lineTo(x,y+sin(x*.006+i)*7+rn()*2);for(let x=w;x>=0;x-=64)g.lineTo(x,y+h+sin(x*.006+i)*7);g.fill();}}
   g.strokeStyle=ic?'rgba(64,116,142,.62)':'rgba(74,44,20,.72)';if(jg){const m=62,a=(w-2*m)/8,b=(w-2*m)/9;g.lineWidth=3.4;g.beginPath();for(let i=0;i<9;i++){g.moveTo(m+i*a,m);g.lineTo(m+i*a,w-m);}for(let i=0;i<10;i++){g.moveTo(m,m+i*b);g.lineTo(w-m,m+i*b);}for(const y of[0,7])for(const d of[0,1]){g.moveTo(m+3*a,m+(y+2*d)*b);g.lineTo(m+5*a,m+(y+2-2*d)*b);}g.stroke();g.lineWidth=6;g.strokeRect(m,m,w-2*m,w-2*m);return;}const m=40,s=(w-2*m)/18;g.lineWidth=2.4;g.beginPath();for(let i=0;i<19;i++){g.moveTo(m+i*s,m);g.lineTo(m+i*s,w-m);g.moveTo(m,m+i*s);g.lineTo(w-m,m+i*s);}g.stroke();g.lineWidth=5;g.strokeRect(m,m,w-2*m,w-2*m);g.fillStyle=ic?'#3f738d':'#4a2c14';for(const x of[3,9,15])for(const y of[3,9,15]){g.beginPath();g.arc(m+x*s,m+y*s,7,0,7);g.fill();}});t.anisotropy=SOFT_GL?1:8;return t;})());}
 // 장기알 : 왕은 크고 묵직하게, 졸은 작고 가볍게. 여덟모 나무 알 위에 글씨 그림(janggi.png)
 const JR=[.108,.090,.090,.090,.090,.070,.070],JN=['왕','차','포','마','상','사','졸'],JP={5:[[1,2,0,3,4]],7:[[1,3,0,2],[6,4,6]],10:[[1,3,0,4,2],[6,6,6,6,6]]};let JM=null;const JG={};
 function jgeo(i,row){const k=i+row*7;if(JG[k])return JG[k];const P=[],N=[],U=[],H=.62,b=.09,cu=(i+.5)/7,cv=1-(row+.5)/2,pt=(a,r)=>[Math.cos(a)*r,sin(a)*r],uv=(x,z)=>U.push(cu+x*.43/7,cv-z*.43/2),flat=()=>U.push((i+.02)/7,1-(row+.02)/2);
  const tri=(A1,B1,C1,n,top)=>{for(const p of[A1,B1,C1]){P.push(...p);N.push(...n);top?uv(p[0],p[2]):flat();}};for(let j=0;j<8;j++){const a=PI/8+j*PI/4,c=a+PI/4,m=a+PI/8,[x0,z0]=pt(a,1),[x1,z1]=pt(c,1),[x2,z2]=pt(a,1-b),[x3,z3]=pt(c,1-b),n=[Math.cos(m),0,sin(m)],e=[n[0]*.7,.7,n[2]*.7];tri([0,H,0],[x3,H,z3],[x2,H,z2],[0,1,0],1);tri([x0,0,z0],[x1,H-b,z1],[x1,0,z1],n);tri([x0,0,z0],[x0,H-b,z0],[x1,H-b,z1],n);tri([x0,H-b,z0],[x3,H,z3],[x1,H-b,z1],e);tri([x0,H-b,z0],[x2,H,z2],[x3,H,z3],e);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.keep=1;return JG[k]=g;}
 function jpiece(i,row,r){if(!JM){JM=new T.MeshLambertMaterial({color:'#ffffff',emissive:'#1c160c'});new T.TextureLoader().load(`data/game/chess/janggi.png?v=${GAME_V}`,t=>{t.anisotropy=SOFT_GL?1:8;JM.map=t;JM.needsUpdate=true;});}const m=new T.Mesh(jgeo(i,row),JM);m.scale.setScalar(r);m.position.y=-SH;return m;}
 const jwood=v=>{v=min(1,v);if(v<.03)return;SFX.modal(0,.40*Math.pow(v,.8),[[930,.075,1],[1610,.050,.65],[2740,.030,.4]]);SFX.nz(0,.022,.34*v,3000,1900,.8);SFX.tn(0,.10,.30*v,230,150);};
 const pads=[];G.build.push((X1,s)=>{pads.length=0;{const M=[],q=(r)=>new T.Quaternion().setFromAxisAngle(V(0,1,0),r),o=V(1,1,1),t=k=>{const a=DD().i[k].t;return i=>a[i%a.length];};AL.forEach(([x,z],i)=>{const m=(id,a,y,b,r,c)=>M.push([id,new T.Matrix4().compose(V(x+a,y,z+b),q(r),o),c===undefined?null:t(id)(c),1]);m('alkb',0,.205,0,0);m('alkc',0,.20,1.24,0,i*2);m('alkc',0,.20,-1.24,PI,i*2+1);m('alkj',.98,.20,.62,0,0);m('alkj',-.98,.20,-.62,0,1);});A.O().root.add(A.merge(M));}AL.forEach(([x,z],i)=>{const g=new T.Group(),t=new T.Mesh(new T.PlaneGeometry(BH*2,BH*2).rotateX(-PI/2),new T.MeshBasicMaterial({map:boardTex(0),color:'#f6f1e8'}));t.position.set(x,BY+.002,z);g.add(t);A.O().root.add(g);const P={x,z,g,t,L:[],i};pads.push(P);setup(P,7,0,i);});});
 const E1=new T.Euler();
 function wipe(P){for(const s of P.L){drop(s.m);drop(s.sh);}for(const q of P.pg||[])drop(q);P.pg=null;P.L=[];}
 function setup(P,n,k,j=0){wipe(P);const B=BD[k];P.B=B;P.j=j;P.t.material.map=boardTex((j?10:0)+(k===1?1:0));const b=j?0:clones('stoneb',0,n),w=j?0:clones('stonew',0,n),J=j?JP[n].flat():0;for(const sd of[1,-1])spot0(n,sd).forEach(([x,z],i)=>{const r=j?JR[J[i]]:SR,m=j?jpiece(J[i],sd>0?0:1,r):(sd>0?b:w)[i],g=new T.Group();g.add(m);if(!j)g.scale.setScalar(SR/.30);const sh=shade(r*1.28);P.g.add(g,sh);P.L.push({x:x+(random()-.5)*.012,z:z+(random()-.5)*.012,vx:0,vz:0,on:1,sd,m:g,sh,y:0,ry:j?(sd>0?0:PI)+(random()-.5)*.12:random()*6,tl:0,r,w:(r/SR)*(r/SR),jn:j?JN[J[i]]:''});});
  if(B.pg){P.pg=B.pg.slice(0,2).concat([[0,0]]).map(([x,z])=>{const m=mesh('hockp',0);m.scale.set(.53,5,.53);m.position.set(P.x+x,BY,P.z+z);P.g.add(m);return m;});}place(P);}
 function place(P){for(const s of P.L){s.m.position.set(P.x+s.x,BY+SH+s.y,P.z+s.z);s.m.rotation.set(s.tx||0,s.ry,s.tz||0);const v=s.on?BY+.004:s.gy===undefined?-9:s.gy-SH+.004;s.sh.position.set(P.x+s.x+.008,v,P.z+s.z+.012);s.sh.visible=s.on||s.dn===1;}}
 // 떨어진 돌 : 평상이나 바닥으로
 function fallT(P,dt){for(const s of P.L){if(s.on||s.dn)continue;s.vy=(s.vy||0)-9.5*dt;s.y+=s.vy*dt;s.x+=s.vx*dt;s.z+=s.vz*dt;s.tx=(s.tx||0)+(s.vz*7+.8)*dt;s.tz=(s.tz||0)-(s.vx*7)*dt;const pf=abs(s.x)<1.18&&abs(s.z)<1.62?.205:.004,g=pf-BY;s.gy=pf+SH;if(s.y<g){s.y=g;if(s.vy<-1.0){s.vy*=-.34;s.vx*=.6;s.vz*=.6;}else{s.vy=0;s.vx*=.2;s.vz*=.2;s.dn=1;s.tx=0;s.tz=0;}}}}
 const alive=(P,sd)=>P.L.filter(s=>s.on&&s.sd===sd).length;

 function alkMenu(q){const b=el('div');b.innerHTML='<p>알을 뒤로 당겼다 놓으면 튕겨 나가요. 상대 알을 모두 판 밖으로 밀어내면 이겨요!</p>';const o={n:ST.alk.n||7,k:ST.alk.k||0,j:ST.alk.j||0};const row=(t,L,key)=>{const d=el('div','in-quiz');d.append(el('small','',t+' '));L.forEach(([n,v])=>{const e=btn(d,n,()=>{o[key]=v;ST.alk[key]=v;save();for(const c of d.querySelectorAll('button'))c.classList.toggle('m',c===e);SFX.tap();if(key==='j')noPeg();},o[key]===v?'m':'');});b.append(d);return d;};let bdR=null;
  // 9.2.6 : 장기알은 커서 기둥에 막히므로, 장기알을 고르면 기둥 판을 감춤
  const noPeg=()=>{if(!bdR)return;const L=bdR.querySelectorAll('button');L[2].style.display=o.j?'none':'';if(o.j&&o.k===2){o.k=ST.alk.k=0;save();L.forEach((c,i)=>c.classList.toggle('m',i===0));}};row('알',[['바둑돌',0],['장기알',1]],'j');row('수',[['5개',5],['7개',7],['10개',10]],'n');bdR=row('판',BD.map((B,i)=>[B.n,i]),'k');noPeg();
  openCard('알까기',b,[...LV.map((l,i)=>[`${['꼬마','아저씨 · 아주머니','할아버지 · 할머니'][i]}와 (${l.n})`,()=>{shut();alk(o,{lv:i});},i===0]),['둘이서 마주 앉아',()=>{shut();alk(o,{two:1});},1],['둘이서 나란히',()=>{shut();alk(o,{two:2});}],['닫기',shut]]);}
 function alk(o,md){if(o.j&&o.k===2)o={...o,k:0};const P=pads[0],B=BD[o.k],s0=S();setup(P,o.n,o.k,o.j);const two2=md.two||0,al=o.j?'알':'돌',N1=o.j?'초록 알':'검은 돌',N2=o.j?'빨간 알':'흰 돌',NM=two2?[N1,N2]:['나',''],knock=o.j?jwood:SFX.stone;let op=null;
  if(!two2){const lv=LV[md.lv];op=folk().filter(p=>lv.who(p)).sort((a,b)=>(a.hard?1:0)-(b.hard?1:0))[0]||folk()[0];if(op){free(op);op.busy=1;op.op=1;op.hard=1;op.ctl=(p,dt)=>{if(!p.at5){if(run(p,P.x+.2,P.z-2.1,3.2,dt))p.at5=1;return;}hipKid(p,P.x,.46,P.z-1.20,0);p.sw=p.up5>0?6+sin(X().t*12)*.4:3;if(p.up5>0)p.up5-=dt;p.sm=max(p.sm,p.hp?1:0);};NM[1]=first(op)+(op.age>=60?(op.kind==='grandma'?' 할머니':' 할아버지'):op.age>=19?' 님':'');}}
  let turn=random()<.5||two2?1:-1,ph='wait',t=0,sel=null,ax=0,az=0,pw=0,gen=null,shot=null,lost=0,cy=two2===2&&turn<0?PI:0,dead=[0,0],acc=0,frst=1,quietT=0;const pid={id:null};let held=null,rel=0,gx0=0,gy0=0;const sp=V(0,0,0),onS=s=>{sp.set(P.x+s.x,BY+SH,P.z+s.z).project(A.cam());return[(sp.x+1)/2*innerWidth,(1-sp.y)/2*innerHeight];};
  // 화살표 · 고리
  const AM=new T.MeshBasicMaterial({color:'#e8685a',transparent:true,opacity:.92,depthTest:false}),ar=new T.Mesh(new T.BufferGeometry(),AM);ar.renderOrder=8;ar.frustumCulled=false;P.g.add(ar);const RM=new T.MeshBasicMaterial({color:'#ffd84a',transparent:true,opacity:.85,depthWrite:false}),rg=[];for(let i=0;i<o.n;i++){const m=new T.Mesh(new T.RingGeometry(SR*1.06,SR*1.32,28).rotateX(-PI/2),RM);m.renderOrder=3;P.g.add(m);rg.push(m);}
  const arrow=()=>{if(!sel||pw<.06){ar.visible=false;return;}ar.visible=true;const l=.16+pw*.62,h=.075+.03*pw,w=.022+.014*pw,nx=ax,nz=az,px=-nz,pz=nx,x=P.x+sel.x+nx*sel.r*1.2,z=P.z+sel.z+nz*sel.r*1.2,y=BY+.05,q=(a,b)=>[x+nx*a+px*b,y,z+nz*a+pz*b];const v=[q(0,-w),q(l,-w),q(l,w),q(0,-w),q(l,w),q(0,w),q(l,-h),q(l+h*1.7,0),q(l,h)].flat();ar.geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));AM.color.setRGB(.93,lerp(.74,.30,pw),lerp(.26,.24,pw));AM.side=T.DoubleSide;};
  const mine=()=>two2||turn===1;
  const next=()=>{sel=null;held=null;pw=0;arrow();const a=alive(P,1),b=alive(P,-1);if(!a||!b){ph='end';t=0;return;}turn=-turn;ph='wait';t=0;};
  const shoot=(s,dx,dz,v)=>{shot=s;dead=[alive(P,1),alive(P,-1)];s.vx=dx*v;s.vz=dz*v;ph='go';t=0;quietT=0;SFX.flick(v/B.v);};
  const ev=(k,a,b,u)=>{if(k==='hit'){knock(u/2.6);if(o.j){a.wr=(random()-.5)*u*7;b.wr=(random()-.5)*u*9;}if(u>1.5)float('딱!',P.x+(a.x+b.x)/2,BY+.16,P.z+(a.z+b.z)/2,'#fff6d8',.8);}else if(k==='peg')SFX.peg(u/2);else if(k==='off'){a.fw=1;setTimeout(()=>SFX.fall(),150);}};
  begin({k:'alk',at:[P.x+1.9,P.z+1.2,-PI/2],see:[[P.x+1.75,P.z+.6,P.x,P.z],[P.x+1.75,P.z-.5,P.x,P.z],[P.x-1.75,P.z+.3,P.x,P.z]],
   off(){for(const m of[ar,...rg]){P.g.remove(m);m.geometry.dispose();}if(op){op.x=P.x;op.z=P.z-2.1;op.y=0;}},
   tick(dt){t+=dt;const a=alive(P,1),b=alive(P,-1);
    if(two2===1){hud(`<span>${N1} <b>${a}</b></span><span>${turn>0&&ph!=='end'?'내 차례!':''}</span>`);two(`${N2} <b style="color:#ffe6a0;font-weight:400">${b}</b>${turn<0&&ph!=='end'?' · 내 차례!':''}`);}else hud(`<span>${NM[0]} <b>${a}</b></span><span>${ph==='end'?'':frst?'곧 시작해요':turn>0?(two2?N1+' 차례':'내 차례')+(sel&&sel.jn?' · '+sel.jn:''):(two2?N2+' 차례':NM[1]+' 차례')}</span><span><b>${b}</b> ${NM[1]}</span>`);
    if(two2===2)cy+=wrap((turn<0?PI:0)-cy)*min(1,dt*4.5);
    if(ph==='wait'){if(op&&!op.at5&&t<6){}else if(t>(frst?1.0:.45)){frst=0;if(mine()){ph='aim';if(!two2)SFX.tn(0,.10,.06,988);}else{ph='think';gen=think(P.L,-1,B,LV[md.lv]);t=0;}}}
    else if(ph==='think'){const e=performance.now()+(SOFT_GL?9:5);if(gen){let r;do{r=gen.next();}while(!r.done&&performance.now()<e);if(r.done){gen=null;const c=r.value,l=LV[md.lv];shot={c,a:c.a+gauss()*l.a,v:clamp(c.v*(1+gauss()*l.p),.4,B.v)};}}else if(t>.95){sel=shot.c.m;const u=ez(.95,1.75,t);ax=sin(shot.a);az=cos(shot.a);pw=shot.v/B.v*u;arrow();if(t>2.0){const q=shot,s=sel;sel=null;pw=0;arrow();shoot(s,sin(q.a),cos(q.a),q.v);}}}
    else if(ph==='go'){acc=min(.05,acc+dt);let mv=0,vm=0;while(acc>1/240){acc-=1/240;mv=step(P.L,1/240,B,ev)||mv;}for(const s of P.L)if(s.wr){s.ry+=s.wr*dt;s.wr*=exp(-dt*3.2);if(!mv&&abs(s.wr)<.1)s.wr=0;}for(const s of P.L)if(s.on)vm=max(vm,hypot(s.vx,s.vz));SFX.slide(vm*(o.k===1?.010:.020));if(!mv){quietT+=dt;if(quietT>.35){SFX.slide(0);const d1=dead[0]-a,d2=dead[1]-b,my=turn>0?d2:d1,ow=turn>0?d1:d2;
      if(my>=2){big(`한 번에 ${my}개!`,1);SFX.gold();cheer();if(op&&turn<0){op.up5=1.4;bub(op,'봤지? 두 개!');}}else if(my===1&&op){if(turn>0){cheer();if(random()<.6)bub(op,pick([`앗, 내 ${al}!`,'제법인데?','이런!','우와, 정확하다!']));}else{op.up5=1;bub(op,pick(['좋았어!','하하, 하나 잡았다!','어때요?']));}}if(ow>=1&&!my){SFX.oops();if(op)bub(op,turn>0?pick([`어이쿠, 내 ${al}이 아니네?`,'하하하!','괜찮아요, 다시!']):pick([`아이고, 내 ${al}이 떨어졌네!`,'앗, 너무 셌다!']));}next();}}}
    else if(ph==='end'&&t>1.1){const w=a>0,nm=two2?(a===b?'':a>0?N1:N2):'';const lvn=md.lv;stop(1);if(two2){SFX.win();cheer(3);openCard(a===b?'비겼어요!':`${nm} 승리!`,'<p>손에 땀을 쥐는 한 판이었어요.</p>',[['한 판 더',()=>{shut();alk(o,md);},1],['바꾸기',()=>{shut();alkMenu();}],['그만할래요',shut]]);note('알까기');}
     else{if(a===b){}if(w){SFX.win();I8.gest('cheer');cheer(3);ST.alk['w'+lvn]=(ST.alk['w'+lvn]||0)+1;}else{SFX.lose();I8.gest('clap');if(op)op.up5=2.4;}save();note('알까기',op&&op.res?{rid:op.id,w:w?1:0}:{});openCard(w?(b===0&&a>=o.n?'하나도 안 잃고 이겼어요!':'이겼어요!'):a===b?'비겼어요!':`${NM[1]} 승리`,`<p>${op?`${NM[1]} : 「${w?pick(['졌다! 정말 잘하네요.','다음에는 안 질 거예요!','대단해요. 한 수 배웠어요!']):pick(['하하, 재밌었어요!','한 판 더 할래요?','조금만 더 하면 이기겠는데요?'])}」`:''}</p><p>${w?`${LV[lvn].n} 상대를 ${ST.alk['w'+lvn]}번 이겼어요`:'살살 치는 것도 좋은 방법이에요. 내 ${al}이 같이 떨어지지 않게요'}</p>`,[['한 판 더',()=>{shut();alk(o,md);},1],...(w&&lvn<2?[['더 센 상대와',()=>{shut();alk(o,{lv:lvn+1});}]]:[]),['바꾸기',()=>{shut();alkMenu();}],['그만할래요',shut]]);}return;}
    fallT(P,dt);place(P);let i=0;const pu=.62+.30*sin(this.t*5);RM.opacity=pu;if(ph==='aim')for(const s of P.L)if(s.on&&s.sd===turn&&(sel?s===sel:!held||!held.on||s===held)){const m=rg[i++];if(m){m.visible=true;m.scale.setScalar(s.r/SR);m.position.set(P.x+s.x,BY+.005,P.z+s.z);}}for(;i<rg.length;i++)rg[i].visible=false;},
   // 돌을 누른 채 당기거나, 돌을 한 번 누르고 아무 데나 끌어서 당김 (돌이 화면 끝에 있을 때)
   ptr:{down(e){if(ph!=='aim'||pid.id!==null)return;const h=onY(e,BY+SH);if(!h)return;let b=null,bd=e.pointerType==='touch'?2.6:1.8;for(const s of P.L)if(s.on&&s.sd===turn){const d=hypot(P.x+s.x-h.x,P.z+s.z-h.z)/max(s.r,SR);if(d<bd){bd=d;b=s;}}rel=0;if(!b){if(!held||!held.on||held.sd!==turn)return;b=held;rel=1;}sel=b;held=b;gx0=e.clientX;gy0=e.clientY;pid.id=e.pointerId;pw=0;SFX.tap();},
    move(e){if(e.pointerId!==pid.id||!sel||ph!=='aim')return;const o=onS(sel),bx=rel?gx0:o[0],by=rel?gy0:o[1],mx=e.clientX-bx,my=e.clientY-by,ml=hypot(mx,my),h=onY({clientX:o[0]+mx,clientY:o[1]+my},BY+SH);if(!h)return;const dx=P.x+sel.x-h.x,dz=P.z+sel.z-h.z,d=hypot(dx,dz);if(d>1e-4){ax=dx/d;az=dz/d;}
     // 화면 끝까지 남은 길이가 짧으면 그만큼만 당겨도 끝까지 세게
     const pu=ml/max(d,1e-4),d0=sel.r*.7*pu,ux=mx/max(ml,1),uy=my/max(ml,1),rm=max(46,min(ux>.02?(innerWidth-10-bx)/ux:ux<-.02?(bx-10)/-ux:1e9,uy>.02?(innerHeight-10-by)/uy:uy<-.02?(by-10)/-uy:1e9)),q=clamp((ml-d0)/max(20,min(.62*pu,rm-d0)),0,1);const o1=floor(pw*8);pw=q;if(floor(q*8)!==o1&&q>.06)SFX.tn(0,.03,.045,420+q*520,undefined,'triangle');arrow();},
    up(e,c){if(e.pointerId!==pid.id)return;pid.id=null;if(!sel||ph!=='aim')return;const s=sel,q=pw;sel=null;pw=0;arrow();if(c||q<.06){if(!c&&!rel&&!md.tip){md.tip=1;say(`이 ${al}을 골랐어요. 아무 데나 누르고 뒤로 당겨도 돼요`);}return;}held=null;shoot(s,ax,az,lerp(.42,1,q)*B.v*(q<.35?lerp(.55,1,q/.35):1));}},
   pose(){return{x:P.x+1.9,y:-6,z:P.z,h:0};},btns(){return[C.stopB()];},
   cam(a,b){const fl=two2===1;look(a,b,P.x,BY,P.z-(op?.17:0),BH*1.16,BH*(fl?1.06:op?1.22:1.12),fl?1.45:tall()?1.18:.98,cy,fl?1.04:1.12,fl?0:.05);if(two2===2){const m=abs(sin(cy));a.y+=m*.5;}}});
  say(two2===1?`태블릿을 가운데 놓고 마주 앉아요. ${N1}부터!`:o.j?'내 알을 누른 채 뒤로 당겼다가 놓아요. 왕은 묵직하고 졸은 가벼워요':'내 돌을 누른 채 뒤로 당겼다가 놓아요');}
 reg('alkp',()=>['알까기',()=>alkMenu()]);G.menu.push(['알까기',()=>alkMenu()]);
 // 옆 판에서 두는 사람들
 ROLE.alk=i=>(p,dt)=>{const P=pads[1];if(!P)return;if(!p.at6){if(run(p,P.x+(i?.2:-.2),P.z+(i?2.0:-2.1),2.2,dt))p.at6=1;return;}hipKid(p,P.x,.46,P.z+(i?1.20:-1.20),i?PI:0);p.sw=p.up5>0?6+sin(X().t*12)*.3:3;if(p.up5>0)p.up5-=dt;};
 G.tick.push((X1,s,dt)=>{const P=pads[1];if(!P)return;const near=!PL()&&hypot(HE.x-P.x,HE.z-P.z)<7;P.w=(P.w===undefined?4:P.w)-dt;if(P.mv){let m=0;P.ac=min(.05,(P.ac||0)+dt);while(P.ac>1/120){P.ac-=1/120;m=step(P.L,1/120,P.B,(k,a,b,u)=>{if(near){if(k==='hit')(P.j?jwood:SFX.stone)(u/2.6*.28);else if(k==='off')setTimeout(()=>SFX.tn(0,.08,.08,205,140),150);}})||m;}fallT(P,dt);place(P);if(!m&&!P.L.some(s=>!s.on&&!s.dn))P.mv=0;}
  else if(P.w<0&&folk().some(p=>p.at6)){P.w=R(3.4,6);P.tn=-(P.tn||1);if(!alive(P,1)||!alive(P,-1)){const w=alive(P,1)?1:-1,q=folk().find(p=>p.at6&&(p.z>P.z?1:-1)===w);if(q){q.up5=2;q.sm=2;if(near)bub(q,'이겼다!');}setup(P,7,floor(random()*2),random()<.5?1:0);P.w=5;return;}const m=P.L.filter(s=>s.on&&s.sd===P.tn),e=P.L.filter(s=>s.on&&s.sd!==P.tn),a=pick(m),b=e.sort((p,q)=>hypot(p.x-a.x,p.z-a.z)-hypot(q.x-a.x,q.z-a.z))[0],h=atan2(b.x-a.x,b.z-a.z)+gauss()*.07,v=min(P.B.v,sqrt(2*P.B.mu*(hypot(b.x-a.x,b.z-a.z)+.7)));a.vx=sin(h)*v;a.vz=cos(h)*v;P.mv=1;if(near)SFX.flick(.2);}});
 return{floatTick,floatOff,free,C,SFX,BGM,ST,save,note,ray,rayOf,onY,look,tall,float,begin,two,drop,clones,shade,G,ROLE,folk,cheer,DL,CL,CZ,MX,MZ,HK,gauss,album,pads,step,think,BD,LV,alk,alkMenu,setup};
})();
