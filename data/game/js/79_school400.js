// 4.0.0 : 살아 있는 학교 (1) — 장소 짓기 · 놀이 틀 · 아이들 · 운동장 · 놀이터
//   · 학교 하나가 교실 · 운동장 · 체육관으로 이어짐. 동네 놀이터와 운동장도 같은 장치로 들어가 놂
//   · 아이들은 정말 이 동네에 사는 주민. 내가 가만히 있어도 공을 차고 줄을 넘고 미끄럼틀을 탐
//   · 놀이(PL)는 하나씩만 : tick 움직임 · pose 주인공 자세 · btns 단추 · cam 보는 자리
const SCHOOL400=(()=>{
 const I8=INSIDE380,{A,T,PI,F,Plan,reg,say,openCard,shut,beep,noise,jing,pick,V,DD,rng}=I8,{sin,cos,min,max,abs,floor,round,hypot,atan2,sqrt,exp}=Math,{el,btn,HE}=A;
 const HS=.60,R=(a,b)=>a+Math.random()*(b-a),wrap=a=>atan2(sin(a),cos(a)),lerp=(a,b,f)=>a+(b-a)*f,ez=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x);},clamp=(x,a,b)=>max(a,min(b,x));
 const mon=()=>{try{return GD(floor(gameMin/1440)).m;}catch(e){return 5;}},season=()=>{const m=mon();return m>=3&&m<=5?1:m>=6&&m<=8?0:m>=9&&m<=11?2:3;};   // 나무 색 차례 : 여름 0 · 봄 1 · 가을 2 · 겨울 3

 // ════ 1. 화면 글자 : 점수판 · 큰 숫자 · 힘 막대 · 말풍선 ════
 {const s=el('style');s.textContent=`.sc-hud{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:10032;display:flex;gap:16px;align-items:center;padding:9px 22px;border-radius:12px;background:#2f8f86;color:#fff;font:22px Jua,JuaFull,sans-serif;box-shadow:0 5px 16px rgba(20,50,46,.3);white-space:nowrap}.sc-hud b{font-weight:400;font-size:28px;color:#ffe6a0}.sc-hud[hidden],.sc-big[hidden],.sc-bar[hidden]{display:none}
.sc-big{position:fixed;left:50%;top:32%;transform:translate(-50%,-50%);z-index:10033;font:84px Jua,JuaFull,sans-serif;color:#fff;text-shadow:0 0 14px rgba(120,60,20,.55),0 5px 0 rgba(120,60,20,.45);pointer-events:none;white-space:nowrap}
.sc-bar{position:fixed;left:50%;bottom:176px;transform:translateX(-50%);z-index:10032;width:min(430px,84vw);height:30px;border-radius:15px;background:#fff6e4;box-shadow:0 5px 16px rgba(40,24,12,.3);overflow:hidden}.sc-bar i{position:absolute;top:0;bottom:0;background:#8fd07f}.sc-bar u{position:absolute;top:0;bottom:0;width:10px;margin-left:-5px;background:#d9604f;border-radius:5px}
.sc-bub{position:fixed;left:0;top:0;z-index:10021;max-width:250px;padding:7px 13px;border-radius:13px;background:#fffdf6;color:#4a3a2c;font:17px/1.35 Jua,JuaFull,sans-serif;box-shadow:0 3px 10px rgba(60,40,20,.24);pointer-events:none;text-align:center;word-break:keep-all}.sc-bub:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-7px;border:7px solid transparent;border-top-color:#fffdf6;border-bottom:0}.sc-bub.th{left:50%;top:auto;bottom:164px;transform:translateX(-50%)!important;background:#2f8f86;color:#fff;font-size:24px;padding:12px 26px;max-width:min(760px,86vw);box-shadow:0 5px 16px rgba(20,50,46,.3)}.sc-bub.th:after{display:none}
@media(max-height:560px){.sc-hud{top:52px;font-size:18px;padding:6px 16px}.sc-hud b{font-size:22px}.sc-big{font-size:58px}.sc-bar{bottom:118px;height:24px}.sc-bub{font-size:15px}.sc-bub.th{font-size:18px;bottom:108px;padding:8px 18px}}`;document.head.append(s);}
 const hudE=el('div','sc-hud'),bigE=el('div','sc-big'),barE=el('div','sc-bar'),barG=el('i'),barP=el('u');barE.append(barG,barP);for(const e of[hudE,bigE,barE]){e.hidden=true;A.hud.append(e);}
 const hud=h=>{if(!h){hudE.hidden=true;hudE.h='';return;}if(hudE.h!==h){hudE.h=h;hudE.innerHTML=h;}hudE.hidden=false;};let bigT=0;const big=(t,s=1)=>{bigE.textContent=t;bigE.hidden=!t;bigT=s;};
 const gauge=(p,a,b)=>{if(p===undefined){barE.hidden=true;return;}barE.hidden=false;barP.style.left=p*100+'%';barG.style.left=a*100+'%';barG.style.width=(b-a)*100+'%';};
 let BB=[];const w3=V(0,0,0);function bub(p,t,s=2.6,c=''){if(!t)return;const o=BB.find(b=>b.p===p);if(o){o.e.remove();BB=BB.filter(b=>b!==o);}if(BB.length>4){const q=BB.find(b=>!b.c)||BB[0];q.e.remove();BB=BB.filter(b=>b!==q);}const e=el('div','sc-bub '+c,t);if(!c)e.style.display='none';A.hud.append(e);BB.push({p,e,t:s,c});}
 function bubTick(dt){const cam=A.cam();if(!cam)return;for(const b of BB)b.t-=dt;for(const b of BB)if(b.t<=0)b.e.remove();BB=BB.filter(b=>b.t>0);for(const b of BB){if(b.c)continue;const p=b.p===HE?HE:b.p,y=(p.sit?p.sit.top+.72:(p.y||0)+1.40)*1+(b.c?.12:0);w3.set(p.x,y,p.z).project(cam);const see=w3.z<1&&abs(w3.x)<.97&&w3.y>-.95&&w3.y<.86;b.e.style.display=see?'':'none';if(!see)continue;const w=b.e.offsetWidth,h=b.e.offsetHeight,x=clamp((w3.x+1)/2*innerWidth-w/2,6,innerWidth-w-6),z=clamp((1-w3.y)/2*innerHeight-h-10,54,innerHeight-90);b.e.style.transform=`translate(${round(x)}px,${round(z)}px)`;}}
 const bubOff=()=>{for(const b of BB)b.e.remove();BB=[];};

 // ════ 2. 목소리 : 브라우저의 읽어 주기 (말풍선은 늘 함께) ════
 const VO={on:(()=>{try{return localStorage.getItem('grow_voice')!=='0';}catch(e){return true;}})(),bad:new Set()};
 const canV=()=>typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined';
 // 7.4.0 : 사람 목소리에 가까운 「자연스러운 목소리」를 먼저 고름 (엣지에 들어 있음). w : 'sun' 다정한 목소리, 'in' 차분한 목소리
 function koV(w){if(!canV())return null;const L=speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang)&&!VO.bad.has(v.name));if(!L.length)return null;const N=L.filter(v=>/Natural|자연/i.test(v.name)),R=w==='in'?/InJoon|인준|BongJin|봉진|GookMin|국민/i:/SunHi|선희|JiMin|지민|SoonBok|SeoHyeon|서현/i;return N.find(v=>R.test(v.name))||N[0]||L.find(v=>/Heami|Google|Yuna/i.test(v.name))||L[0];}
 // 이야기 읽어 주기 : 문장마다 숨을 쉬고, 물음 앞에서는 한 박자 쉼. o : {v 목소리, r 빠르기, end 끝나면}
 let tk=0;function story(t,o={}){if(!canV())return false;const my=++tk,S=t.replace(/[「」『』]/g,'').replace(/\s*\n+\s*/g,' ').match(/[^.!?…]+[.!?…]*/g)||[];let i=0,tr=0;try{speechSynthesis.cancel();}catch(e){}
  const next=()=>{if(my!==tk)return;const s=(S[i]||'').trim();if(i>=S.length){if(o.end)o.end();return;}if(!s){i++;next();return;}const v=koV(o.v);if(!v){if(o.end)o.end();return;}const u=new SpeechSynthesisUtterance(s);u.voice=v;u.lang='ko-KR';u.pitch=/Natural/i.test(v.name)?1:1.05;u.rate=o.r||.95;let st=0,dn=0;const go=()=>{if(dn||my!==tk)return;dn=1;i++;setTimeout(next,/\?/.test(S[i]||'')?850:360);};u.onstart=()=>{st=1;};u.onend=go;u.onerror=e=>{if(my!==tk||/cancel|interrupt/.test(e.error||''))return;if(!st&&tr<4&&!/not-allowed/.test(e.error||'')){tr++;dn=1;VO.bad.add(v.name);next();}else go();};story.u=u;speechSynthesis.speak(u);};setTimeout(next,60);return true;}
 const storyOff=()=>{tk++;try{speechSynthesis.cancel();}catch(e){}};
 if(canV())try{speechSynthesis.getVoices();}catch(e){}
 function speak(t,o={}){if(!VO.on||!canV()||typeof SND!=='undefined'&&!SND)return;const v=koV(o.v);if(!v)return;tk++;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[「」]/g,''));u.voice=v;u.lang='ko-KR';u.pitch=/Natural/i.test(v.name)?1+((o.p||1.12)-1)*.5:o.p||1.12;u.rate=o.r||.98;u.volume=.95;let st=0;u.onstart=()=>{st=1;};u.onerror=e=>{if(!st&&!/cancel|interrupt|not-allowed/.test(e.error||'')){VO.bad.add(v.name);if(!o.n)speak(t,{...o,n:1});}};speechSynthesis.speak(u);}catch(e){}}
 const hush=()=>{if(canV())try{speechSynthesis.cancel();}catch(e){}},setVoice=b=>{VO.on=b;try{localStorage.setItem('grow_voice',b?'1':'0');}catch(e){}if(!b)hush();};
 const sayLen=t=>max(1.8,t.length*.155+.7);

 // ════ 3. 자리 셈 ════
 const Wq=(q,x,z)=>{const a=-q.r*PI/2,c=cos(a),s=sin(a);return[q.x+x*c+z*s,q.z-x*s+z*c];},Hq=(q,h=0)=>-q.r*PI/2+h;
 // 엉덩이가 (x,y,z) 에 오도록 : 주인공 / 주민
 function hipHero(d,x,y,z,h,rx){const s=(d?d.hip:.5)*HS;return{x:x-sin(h)*sin(rx)*s,y:y-cos(rx)*s,z:z-cos(h)*sin(rx)*s,h,rx:rx||.0001};}
 function hipKid(p,x,y,z,h,ln=0){const s=.235;p.x=x-sin(h)*sin(ln)*s;p.y=y-cos(ln)*s;p.z=z-cos(h)*sin(ln)*s;p.h=h;p.ln=ln;}
 const setHE=(x,y,z,h)=>{HE.x=x;HE.y=y;HE.z=z;if(h!==undefined)HE.h=h;};
 const mesh=(id,c=0)=>{const t=DD().i[id].t;return A.merge([[id,new T.Matrix4(),t?t[c%t.length]:null,1]]);};
 const hold=(id,c,y=0)=>{const g=new T.Group(),m=mesh(id,c);m.position.y=y;g.add(m);g.rotation.order='YXZ';A.O().root.add(g);return g;};
 const S=()=>I8.X&&I8.X.sc;

 // ════ 4. 놀이 틀 ════
 const X=()=>I8.X,PL=()=>S()&&S().pl;
 function start(pl){const s=S();if(!s)return;if(s.pl)stop(1);A.closeChat();shut();if(HE.sit||HE.lie)A.stand();HE.path=null;HE.then=null;HE.gm=0;s.pl=pl;pl.t=0;if(s.yw===undefined)s.yw=A.O().yaw;A.key();}
 function stop(q){const s=S(),p=s&&s.pl;if(!p)return;s.pl=null;gauge();hud('');big('');HE.gm=0;HE.gy=0;if(s.yw!==undefined){A.O().yaw=s.yw;s.yw=undefined;}if(p.off)p.off();free1();if(p.at)setHE(p.at[0],0,p.at[1],p.at[2]===undefined?HE.h:p.at[2]);HE.y=0;const n=A.near(HE.x,HE.z);if(n&&!A.free(HE.x,HE.z)){HE.x=A.cx5(n[0]);HE.z=A.cz5(n[1]);}A.key();if(!q&&p.bye)say(p.bye);}
 // 놀이에 쓸 아이 데려오기 · 돌려보내기
 const kids=()=>(X().vis||[]).filter(p=>!p.staff&&!p.grown),staff=()=>(X().vis||[]).find(p=>p.staff);
 function take(n,x,z){const L=kids().filter(p=>!p.busy).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z)).slice(0,n);for(const p of L){p.busy=1;p.sit=null;p.path=null;p.go=null;p.y=0;p.ln=0;p.gy=0;if(p.leave){p.leave();p.leave=null;}}return L;}
 function free1(){for(const p of kids())if(p.busy){p.busy=0;p.y=0;p.ln=0;p.gy=0;p.hard=0;p.ctl=p.ro||null;p.sm=0;const n=A.near(p.x,p.z);if(n&&!A.free(p.x,p.z)){p.x=A.cx5(n[0]);p.z=A.cz5(n[1]);}}}
 // 아이가 (x,z) 로 달려감 : 다 왔으면 true
 function run(p,x,z,sp,dt){const d=hypot(x-p.x,z-p.z);if(d<.12){p.sw=0;p.pt=null;return true;}p.pw=(p.pw||0)-dt;if(!p.pt||hypot(p.pt.x-x,p.pt.z-z)>.7&&p.pw<0){p.pw=.7+Math.random()*.4;p.pt={x,z,L:A.route(p.x,p.z,x,z)};}let[a,b]=p.pt.L.length?p.pt.L[0]:[x,z];let dx=a-p.x,dz=b-p.z,l=hypot(dx,dz);if(l<.14&&p.pt.L.length){p.pt.L.shift();return false;}l=max(l,1e-4);const s=min(l,sp*dt);p.x+=dx/l*s;p.z+=dz/l*s;p.h+=wrap(atan2(dx,dz)-p.h)*min(1,dt*10);p.st=(p.st||0)+s*(sp>2.2?5.6:7.4);p.sw=sin(p.st)*(sp>2.2?.85:.5);p.y=sp>2.2?abs(cos(p.st))*.05:0;p.ln=sp>2.2?.10:0;return false;}
 const face=(p,x,z,dt)=>{p.h+=wrap(atan2(x-p.x,z-p.z)-p.h)*min(1,dt*7);};
 const cheerK=(p,t=0)=>{p.sw=6+sin((X().t+t)*9)*.5;p.y=abs(sin((X().t+t)*7))*.10;p.sm=1;};
 const HI=['같이 놀자!','안녕! 나랑 놀래?','여기 진짜 재밌어!','이리 와 봐!','우와, 왔구나!'];
 const nm=p=>p.name||'친구',call=(n)=>{const c=n.charCodeAt(n.length-1);return n+((c-0xAC00)%28>0&&c>=0xAC00?'아':'야');},eun=n=>n+I8.josa(n,'은','는'),yi=n=>{const c=n.charCodeAt(n.length-1);return c>=0xAC00&&(c-0xAC00)%28>0?n+'이가':n+'가';};
 const first=p=>{const n=nm(p);return n.length>=3?n.slice(1):n;};
 const whistle=()=>{for(let i=0;i<9;i++)setTimeout(()=>beep(2350+(i%2)*260,.045,.05,'square'),i*38);},clapS=(n=10)=>{for(let i=0;i<n;i++)setTimeout(()=>noise(.035,1500+Math.random()*1400,.09),i*85+Math.random()*50);},boing=(f=300)=>{beep(f,.10,.07,'sine');setTimeout(()=>beep(f*1.5,.12,.05,'sine'),70);};
 const wow=()=>{for(let i=0;i<5;i++)setTimeout(()=>beep(640+Math.random()*520,.16,.022,'triangle'),i*60);clapS(8);};
 // 칭찬 스티커 : 놀이마다 처음 해낸 날을 모아 둠
 const KEYS='grow_school1';let ST={};try{ST=JSON.parse(localStorage.getItem(KEYS)||'{}')||{};}catch(e){}
 const STK={race:'달리기',kick:'공차기',tag:'술래잡기',rope:'줄넘기',swing:'그네',slide:'미끄럼틀',see:'시소',jungle:'정글짐',spin:'뺑뺑이',sand:'모래성',spring:'목마',chin:'철봉',hoop:'농구',dodge:'피구',vault:'뜀틀',roll:'구르기',hula:'훌라후프',quiz:'수업'};
 function best(k,v,low){if(typeof VILLAGE405!=='undefined')VILLAGE405.note('play',{n:STK[k]});const o=ST[k]||{},nw=o.b===undefined||(low?v<o.b:v>o.b),f=!o.n;ST[k]={n:(o.n||0)+1,b:nw?v:o.b};try{localStorage.setItem(KEYS,JSON.stringify(ST));}catch(e){}if(f)setTimeout(()=>{if(X()){toast(`칭찬 스티커 「${STK[k]}」를 받았어요! (${Object.keys(ST).filter(k=>STK[k]).length}/${Object.keys(STK).length})`);}},700);return nw&&!f;}
 function stickers(){const n=Object.keys(STK).filter(k=>ST[k]).length,b=el('div');b.innerHTML=`<p>해 본 놀이마다 스티커가 하나씩 붙어요 (${n}/${Object.keys(STK).length})</p><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">${Object.entries(STK).map(([k,t])=>`<span style="padding:7px 13px;border-radius:9px;background:${ST[k]?'#ffd98a':'#efe6d4'};color:${ST[k]?'#7a4a12':'#a3957e'}">${ST[k]?'★ ':''}${t}</span>`).join('')}</div>`;openCard('칭찬 스티커',b,[['좋아요',shut,1]]);}
 function over(k,title,html,again,o={}){const nb=o.v!==undefined?best(k,o.v,o.low):(best(k,1),0);openCard(title,html+(nb?'<p style="color:#d9604f">새 기록이에요!</p>':''),[['한 번 더',()=>{shut();again();},1],['그만할래요',shut]]);}

 // ════ 5. 땅 그리기 ════ (장소마다 한 장)
 const GT={};function ground(W,D,key,draw,mg=5){const k=key+season(),tw=W+mg*2,td=D+mg*2,px=46;
  if(!GT[k]){const t=A.canvasTex(round(tw*px),round(td*px),(g,w,h)=>{const gr=['#a5cf78','#acd680','#c3bf74','#c6cf9f'][season()];g.fillStyle=gr;g.fillRect(0,0,w,h);const rn=rng(7);for(let i=0;i<260;i++){g.globalAlpha=.10;g.fillStyle=rn()<.5?'#ffffff':'#5f8f4a';g.beginPath();g.ellipse(rn()*w,rn()*h,20+rn()*70,14+rn()*40,rn()*3,0,7);g.fill();}g.globalAlpha=1;g.setTransform(px,0,0,px,w/2,h/2);draw(g,rn);g.setTransform(1,0,0,1,0,0);const c='rgba(214,232,238,';for(const[x0,y0,x1,y1]of[[0,0,mg*px*.95,0],[w,0,w-mg*px*.95,0],[0,0,0,mg*px*.6],[0,h,0,h-mg*px*.95]]){const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,c+'1)');q.addColorStop(1,c+'0)');g.fillStyle=q;g.fillRect(0,0,w,h);}});t.anisotropy=SOFT_GL?1:8;GT[k]=t;}
  const m=new T.Mesh(new T.PlaneGeometry(tw,td).rotateX(-PI/2),A.plain({map:GT[k],color:'#f4f1ea'}));m.position.y=-.004;A.O().root.add(m);const far=new T.Mesh(new T.PlaneGeometry(160,160).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#d6e8ee'}));far.position.y=-.05;far.userData.far=1;A.O().root.add(far);A.O().farM=far.material;return m;}
 const line=(g,x0,z0,x1,z1,w=.07,c='rgba(255,253,246,.92)')=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.beginPath();g.moveTo(x0,z0);g.lineTo(x1,z1);g.stroke();},rrect=(g,x,z,w,h,r)=>{g.beginPath();g.moveTo(x+r,z);g.arcTo(x+w,z,x+w,z+h,r);g.arcTo(x+w,z+h,x,z+h,r);g.arcTo(x,z+h,x,z,r);g.arcTo(x,z,x+w,z,r);g.closePath();};
 // 바깥 빛 : 하늘색이 시각 따라
 const SKY=[new T.Color('#26324c'),new T.Color('#d6e8ee')],cc=new T.Color();
 function outLight(q,lo=.34){const h=(gameMin/60)%24,day=ez(5.6,7.4,h)*(1-ez(17.8,19.8,h));q.hemi.intensity=lerp(lo,.66,day);q.hemi.color.set(day>.5?'#ffffff':'#aebbe8');q.sun.intensity=lerp(.14,.40,day);q.uIn.set(day>.5?'#fffaf0':'#c9d2f0').multiplyScalar(lerp(lo>.4?.24:.16,.32,day));cc.copy(SKY[0]).lerp(SKY[1],day);const dusk=max(0,1-abs(h-18.3)/1.1);if(dusk)cc.lerp(new T.Color('#f3c9a0'),dusk*.6);q.bg.copy(cc);const f=A.O().farM;if(f)f.color.copy(cc);}

 // ════ 6. 놀이터 놓기 ════
 function playArea(p,x,z,k=1){const g={};const P=(id,a,b,r=0,c)=>p.put(id,x+a,z+b,r,c);
  g.swing=P('swingf',-2.6,-3.3);g.slide=P('pslide',2.9,-1.9);g.spin=P('pspin',-2.9,2.6);g.spin.hid=1;g.jungle=P('jungle',3.0,3.0);g.sand=P('sandb',.05,-.35);g.see=P('seesawb',-3.0,-.35,1);g.sp1=P('sduck',.1,2.4);g.sp2=P('shorse',.95,3.3);g.sp1.hid=g.sp2.hid=1;g.chin=P('chinup',.2,-4.1);P('sbuck',1.1,.9);p.pg=g;p.pgo=[x,z];return g;}
 const playPaint=(g,x,z)=>{g.fillStyle='#e9c79a';rrect(g,x-4.9,z-5,9.8,10,1.2);g.fill();g.fillStyle='#8fc7c0';g.beginPath();g.ellipse(x-2.6,z-3.3,2.15,1.35,0,0,7);g.fill();g.fillStyle='#f0a58c';g.beginPath();g.ellipse(x-2.9,z+2.6,1.65,1.65,0,0,7);g.fill();g.fillStyle='#a9d3e8';g.beginPath();g.ellipse(x+2.9,z-1.2,1.35,2.7,0,0,7);g.fill();g.fillStyle='#f3d584';g.beginPath();g.ellipse(x+3,z+3,1.6,1.6,0,0,7);g.fill();g.fillStyle='#b9d99a';g.beginPath();g.ellipse(x+.55,z+2.9,1.1,1.15,0,0,7);g.fill();};
 const NEED=['swings','seesawp','castle1','castle2','castle3','sball','bball','dball','vtop','vbox','sduck','shorse','pspin','hula'];

 // 울타리와 나무 두르기
 function around(p,W,D,back){const s=season();for(let x=-W/2+1;x<W/2;x+=2)p.put('sfence',x,D/2-.12);for(let z=-D/2+1;z<D/2;z+=2){p.put('sfence',-W/2+.12,z,1);p.put('sfence',W/2-.12,z,1);}if(back)for(let x=-W/2+1;x<W/2;x+=2)p.put('sfence',x,-D/2+.12);}
 function treesOut(W,D,L){const M=[];for(const[id,x,z,k,sc]of L){const t=DD().i[id].t;M.push([id,new T.Matrix4().compose(V(x,-.02,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),k*2.1),V(sc,sc,sc)),t[season()],1]);}const g=A.merge(M);A.O().root.add(g);}

 // ── 학교 운동장 ──
 const YW=30,YD=19;
 function yardPlan(R0,o,sch){const p=Plan(YW,YD,R0,{door:0,win:{},crowd:sch?11:8,w:'w0',f:'f0'});p.t.out=1;p.t.zoom=.44;p.t.zmin=.17;p.t.win={};p.sch=sch;p.max=14;p.who=r=>r.age>=7&&r.age<14;
  if(sch){p.put('schc',0,-YD/2+.95);for(const s of[-1,1])for(let i=0;i<3;i++)p.put('schw',s*(3.5+i*4),-YD/2+.75,0,sch-1);p.put('ystage',-7.6,-5.75);p.put('flagp',-10.4,-6.4);p.put('yflow',4.4,-YD/2+1.55);p.put('yflow',6.7,-YD/2+1.55,0,1);p.put('yflow',-3.2,-YD/2+1.55,0,2);p.gate(0,-YD/2+2.6,'교실로 들어가기',0).gate(11.4,-YD/2+1.9,'체육관으로 가기',2);p.put('ytap',13.0,-6.3,1);}
  else p.put('ystage',-2,-YD/2+1.3);
  p.put('goal',-13.2,-.6,3);p.put('goal',3.4,-.6,1);p.put('ybench',-9,5.35,2);p.put('ybench',-5,5.35,2,1);p.put('ybench',-1,5.35,2,2);p.put('ballbx',-13.6,4.9,3);
  playArea(p,9.6,-.5);around(p,YW,YD,!sch);p.put('pcone',-13.2,6.3);p.put('pcone',-13.2,8.6);p.put('pcone',12.6,6.3,0,1);p.put('pcone',12.6,8.6,0,1);p.post(-10.6,5.6,0);p.cast=castYard;p.build=buildYard;return p;}
 function yardGround(){const p=I8.P0();ground(YW,YD,p.sch?'yard':'yard2',g=>{g.fillStyle='#e3c08c';rrect(g,-14.6,-6.2,29.2,15.2,1.4);g.fill();g.fillStyle='#d9b27c';rrect(g,-13.6,-5.0,17.4,8.9,.6);g.fill();for(let i=0;i<7;i++){g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(120,70,20,.045)';g.fillRect(-13.6+i*2.486,-5,2.486,8.9);}
   line(g,-13.1,-4.6,3.3,-4.6);line(g,-13.1,3.4,3.3,3.4);line(g,-13.1,-4.6,-13.1,3.4);line(g,3.3,-4.6,3.3,3.4);line(g,-4.9,-4.6,-4.9,3.4);g.beginPath();g.arc(-4.9,-.6,1.5,0,7);g.stroke();for(const s of[-1,1]){const x=s<0?-13.1:3.3;g.strokeRect(s<0?x:x-2.2,-2.6,2.2,4);}
   g.fillStyle='#d98f6a';rrect(g,-13.8,6.15,27.2,2.7,.4);g.fill();for(let i=0;i<=4;i++)line(g,-13.4,6.3+i*.6,13.0,6.3+i*.6,.055);line(g,-12.4,6.3,-12.4,8.7,.12);for(let i=0;i<8;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fffdf6':'#4a3f3a';g.fillRect(11.6+j*.3,6.3+i*.3,.3,.3);}playPaint(g,9.6,-.5);});}
 // 바깥 놀이터만 있는 곳
 const GW1=16,GD1=13;
 function playgPlan(R0){const p=Plan(GW1,GD1,R0,{door:0,win:{},crowd:7,w:'w0',f:'f0'});p.t.out=1;p.t.zoom=.60;p.t.zmin=.24;p.t.win={};p.who=r=>r.age>=5&&r.age<13;playArea(p,0,-.3);around(p,GW1,GD1,1);p.put('ybench',-6.8,-1.2,3);p.put('ybench',-6.8,1.4,3,1);p.put('ybench',6.8,.2,1,2);p.put('ytap',-5.6,-5.6);p.put('yflow',5.6,-5.7);p.put('ytree2',-6.7,4.6,0,season());p.put('ytree2',6.7,4.9,0,season());p.put('ytree2',6.6,-3.4,0,season());p.spot(-5.7,0).spot(5.6,1.6);p.cast=castYard;p.build=buildYard;return p;}
 function playgGround(){ground(GW1,GD1,'playg',g=>{g.fillStyle='#e6cda0';rrect(g,-1.1,4.2,2.2,2.6,.5);g.fill();playPaint(g,0,-.3);});}

 // ════ 7. 아이들 정하기 ════ 옷차림은 풍선 든 아이 빼고, 저마다 할 놀이를 하나씩
 const BALN=new Set(['nur3','eg6']);const looks=k=>Object.keys(PEOPLE314.D.p).filter(i=>{const d=PEOPLE314.D.p[i];return d.kind===k&&!d.prop&&!d.han&&!d.skirt&&!BALN.has(i);});
 function dress(V1){const used=new Set();for(const p of V1){if(p.staff)continue;const k=p.age<7?'nursery':p.kind==='girl'||p.kind==='boy'?p.kind:p.kind,L=looks(k),M=L.filter(i=>!used.has(i));if(L.length){p.look=pick(M.length?M:L);used.add(p.look);}if(p.age>=19&&!/girl|boy|nursery/.test(p.kind))p.grown=1;}}
 // 동네에 아이가 적으면 이웃 동네 친구가 놀러 옴
 const NK=['하늘','보람','다온','새봄','가람','한결','아름','슬기','도담','나래'];function fill(V1,n){let c=V1.filter(p=>!p.staff&&p.age<14).length,i=0;while(c<n){const g=i%2;V1.push({id:'놀이'+i+X().s,name:NK[(X().s+i)%10],age:9,kind:g?'girl':'boy',res:null,x:0,z:0,y:0,h:0,sw:0,sm:0,wait:2,st:0,cust:1});const q=V1[V1.length-1];const m=A.near(R(-3,3),R(-2,3));if(m){q.x=A.cx5(m[0]);q.z=A.cz5(m[1]);}c++;i++;}}
 function castYard(X1,V1){const W=X1.m.fl[A.fl()].t.W;fill(V1,W>20?9:5);dress(V1);for(const p of V1){p.sit=null;p.go=null;p.keep=0;}const t=V1.find(p=>p.staff);if(t){t.role='체육 선생님';}X1.sc=X1.sc||{};X1.scNew=1;}
 // 장소마다 새로 지을 때
 function reset(){const s=X().sc=X().sc||{};if(s.pl)s.pl=null;for(const k of['sw','see','seeM','spin','sp','ball','castle','rope','co'])delete s[k];s.fl=A.fl();gauge();hud('');big('');bubOff();return s;}
 function buildYard(X1){const p=I8.P0(),g=p.pg,s=reset();s.pg=g;
  if(g){s.sw=[0,1].map(i=>{const m=hold('swings',i*2+X1.s,-1.84),[x,z]=Wq(g.swing,i?.68:-.68,0);m.position.set(x,2.24,z);m.rotation.y=Hq(g.swing);return{m,x,z,h:Hq(g.swing),a:0,w:0,who:null,mx:0};});
   s.see={m:hold('seesawp',X1.s),f:0,v:0,d:1,t:0,a:null,b:null};{const[x,z]=Wq(g.see,0,0);s.see.m.position.set(x,.46,z);s.see.m.rotation.y=Hq(g.see);}
   s.spin={m:hold('pspin',0),a:0,w:.5,L:[]};s.spin.m.position.set(g.spin.x,0,g.spin.z);
   s.sp=[g.sp1,g.sp2].map((q,i)=>{const m=hold(q.id,0,-.10);m.position.set(q.x,.10,q.z);m.rotation.y=Hq(q);return{m,q,a:0,w:0,i,who:null};});
   s.castle={n:0,m:null};}
  if(p.t.W===YW){s.ball=mkBall('sball',-4.9,-.6,.16);if(p.sch)flagUp(-10.4,-6.4);if(p.sch)signUp(p);treesOut(YW,YD,[['ytree2',-YW/2-.9,YD/2+1.5,1,1.15],['ytree2',YW/2+1,YD/2+1.5,2,1.15],...[-7,-3,1,5].flatMap((z,i)=>[['ytree',-YW/2-1.7,z,i,1],['ytree',YW/2+1.7,z+1,i+4,.95]]),...(p.sch?[]:[-12,-8,-4,0,4,8,12].map((x,i)=>['ytree',x,-YD/2-1.5,i,1]))]);}
  else treesOut(GW1,GD1,[...[-6.4,-3.2,.2,3.4,6.6].map((x,i)=>[i%2?'ytree':'ytree2',x,-GD1/2-1.4,i,i%2?1:1.2]),...[-3.4,.6,4.4].flatMap((z,i)=>[['ytree',-GW1/2-1.5,z,i,.95],['ytree2',GW1/2+1.3,z+.8,i,1.2]]),['ytree2',-5,GD1/2+1.3,1,1.1],['ytree2',5,GD1/2+1.3,2,1.1]]);}
 // 학교 이름 : 현관 위
 function signUp(p){const n=I8.label(X().o),t=X().sgT||(X().sgT=A.canvasTex(512,110,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.fillStyle='#3f7f78';g.textAlign='center';g.textBaseline='middle';let s=66;g.font=`${s}px Jua,JuaFull,sans-serif`;const m=g.measureText(n).width;if(m>w-40){s*=(w-40)/m;g.font=`${s}px Jua,JuaFull,sans-serif`;}g.fillText(n,w/2,h/2);})),q=p.it.find(q=>q.id==='schc'),m=new T.Mesh(new T.PlaneGeometry(1.86,.40),new T.MeshBasicMaterial({map:t}));m.position.set(q.x,2.22,q.z+.475);A.O().root.add(m);}
 // 바람에 나부끼는 태극기
 function flagUp(x,z){const c=A.canvasTex(192,128,(g,w,h)=>{g.fillStyle='#fffefb';g.fillRect(0,0,w,h);const cx=w/2,cy=h/2,r=32,a=atan2(2,3);g.save();g.translate(cx,cy);g.rotate(a);g.fillStyle='#cd2e3a';g.beginPath();g.arc(0,0,r,PI,0);g.fill();g.fillStyle='#0047a0';g.beginPath();g.arc(0,0,r,0,PI);g.fill();g.fillStyle='#cd2e3a';g.beginPath();g.arc(-r/2,0,r/2,0,7);g.fill();g.fillStyle='#0047a0';g.beginPath();g.arc(r/2,0,r/2,0,7);g.fill();g.restore();g.fillStyle='#1c1c1c';for(const[sx,sy,B]of[[-1,-1,'111'],[1,-1,'010'],[-1,1,'101'],[1,1,'000']]){g.save();g.translate(cx+sx*57,cy+sy*38);g.rotate(atan2(sy*38,sx*57)+PI/2);for(let i=0;i<3;i++){const y=-8+i*8;if(B[i]==='1')g.fillRect(-13,y-2.6,26,5.2);else{g.fillRect(-13,y-2.6,11.6,5.2);g.fillRect(1.4,y-2.6,11.6,5.2);}}g.restore();}}),g=new T.PlaneGeometry(1.2,.8,10,1),m=new T.Mesh(g,new T.MeshBasicMaterial({map:c,side:T.DoubleSide}));m.position.set(x+.64,3.30,z);A.O().root.add(m);S().flag={m,b:g.attributes.position.array.slice()};}
 function flagTick(t){const f=S().flag;if(!f||!f.m.parent)return;const a=f.m.geometry.attributes.position,b=f.b;for(let i=0;i<a.count;i++){const u=(b[i*3]+.6)/1.2;a.array[i*3+2]=sin(u*6-t*4.2)*.075*u;a.array[i*3+1]=b[i*3+1]-u*.06;}a.needsUpdate=true;}

 // ════ 8. 공 ════
 const Qr=new T.Quaternion(),Ax=V(0,0,0);
 function mkBall(id,x,z,r,c=0){const g=new T.Group(),m=mesh(id,c);m.position.y=-r;g.add(m);A.O().root.add(g);g.position.set(x,r,z);return{g,x,y:r,z,vx:0,vy:0,vz:0,r,own:null};}
 function ballTick(b,dt,B){if(b.own)return;b.vy-=9*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<b.r){b.y=b.r;if(b.vy<-1.1){noise(.05,260,min(.12,-b.vy*.03));b.vy*=-.55;}else b.vy=0;}const f=exp(-dt*(b.y>b.r+.02?.12:1.1));b.vx*=f;b.vz*=f;if(B){if(b.x<B[0]){b.x=B[0];b.vx=abs(b.vx)*.6;}if(b.x>B[2]){b.x=B[2];b.vx=-abs(b.vx)*.6;}if(b.z<B[1]){b.z=B[1];b.vz=abs(b.vz)*.6;}if(b.z>B[3]){b.z=B[3];b.vz=-abs(b.vz)*.6;}}
  const sp=hypot(b.vx,b.vz);if(sp>.02){Ax.set(b.vz/sp,0,-b.vx/sp);b.g.quaternion.premultiply(Qr.setFromAxisAngle(Ax,sp*dt/b.r));}b.g.position.set(b.x,b.y,b.z);}
 const kickB=(b,h,v,up=1.5)=>{b.vx=sin(h)*v;b.vz=cos(h)*v;b.vy=up;noise(.05,420,.16);};

 return{fill,I8,A,T,HS,R,wrap,lerp,ez,clamp,mon,season,hud,big,gauge,bub,bubTick,bubOff,VO,canV,koV,speak,story,storyOff,hush,setVoice,sayLen,Wq,Hq,hipHero,hipKid,setHE,mesh,hold,S,X,PL,start,stop,kids,staff,take,free1,run,face,cheerK,HI,nm,call,eun,yi,first,whistle,clapS,boing,wow,best,stickers,over,ground,line,rrect,outLight,NEED,yardPlan,yardGround,playgPlan,playgGround,YW,YD,dress,reset,flagTick,mkBall,ballTick,kickB,looks,get bigT(){return bigT;},set bigT(v){bigT=v;}};
})();
